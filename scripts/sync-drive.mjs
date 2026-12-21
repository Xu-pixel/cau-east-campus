import {execFileSync} from 'node:child_process';
import {mkdtempSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {driveClient} from './drive.mjs';
import {readManifest,manifestPath,candidate,downloadURL,download,validateManifest,writeAtomic} from './asset-lib.mjs';
import {incoming,proof,evidence,checkInput} from './intake.mjs';

const repo='Xu-pixel/cau-east-campus';
const gh=(...args)=>execFileSync('gh',args,{encoding:'utf8',env:{
 PATH:process.env.PATH,HOME:process.env.HOME,GH_TOKEN:process.env.GH_TOKEN,GH_REPO:repo
}});
const api=path=>JSON.parse(gh('api','repos/'+repo+'/'+path));
const doc=readManifest();
const archive=process.argv[2]==='archive';
if(!archive&&process.argv[2]!=='audit')throw Error('使用 archive 或 audit');
if(archive&&(process.env.GITHUB_REPOSITORY!==repo||process.env.GITHUB_REF!=='refs/heads/main'||
 !['push','workflow_dispatch'].includes(process.env.GITHUB_EVENT_NAME)))throw Error('只允许 main 上的合并后任务发布');
const pr=process.env.PR_NUMBER;
if(pr&&!/^[1-9]\d*$/.test(pr))throw Error('PR 编号无效');
const prs=pr?[api('pulls/'+pr)]:archive?api('commits/'+process.env.GITHUB_SHA+'/pulls'):[];
const merged=prs.filter(p=>p.merged_at&&p.base.ref==='main'&&p.base.repo.full_name===repo);
if(pr&&!merged.length)throw Error('仅可补录已合入 main 的 PR');
const rows=archive?await incoming(doc):[];
const links=merged.flatMap(p=>evidence(p.body,rows.map(r=>r.a.url)).map(url=>({url,number:p.number})));
if(links.length>12)throw Error('附件过多，请人工核实后再归档');
if(archive&&!rows.length&&!links.length){
 console.log('本次无新附件或待发布素材');
 process.exit(0)
}
const drive=await driveClient(process.env.CAU_DRIVE_OAUTH);
if(!archive){
 for(const a of doc.assets){
  await checkInput(a,await drive.get(a));
  await download(a);
  console.log('Drive 和分发副本一致',a.file)
 }
 process.exit(0)
}

// Use public releases only for explicitly licensed runtime assets read back from Drive.
async function publish(a,bytes){
 const tag='campus-assets-v'+a.version;
 const dir=mkdtempSync(join(tmpdir(),'campus-'));
 try{
  const path=join(dir,a.file);writeFileSync(path,bytes);
  const releases=JSON.parse(gh('api','--paginate','--slurp','repos/'+repo+'/releases?per_page=100')).flat();
  const release=releases.find(r=>r.tag_name===tag);
  if(!release)gh('release','create',tag,path,'--target',process.env.GITHUB_SHA,'--latest=false',
   '--title','校园运行素材 v'+a.version,'--notes','Google Drive 已核验分发副本，来源和授权见 assets/archive。');
  else if(!release.assets.some(f=>f.name===a.file))gh('release','upload',tag,path);
  await download(a)
 }finally{rmSync(dir,{recursive:true,force:true})}
}

for(const {url,number} of links){
 const {a,bytes}=await proof(url);
 await drive.put('PR-'+number,a,bytes);
 console.log('已归档 PR 演示或参考附件',number,a.sha256)
}
const receipts=[];
for(const {a,bytes,path,name} of rows){
 if(a.id==='archive'){
  const saved=await drive.put('source-'+a.sha256.slice(0,16),a,bytes);
  receipts.push({path,name,a,driveId:saved.driveId});
  continue
 }
 const index=doc.assets.findIndex(old=>old.id===a.id);
 const entry=candidate(doc.assets[index],a.file,bytes);
 const saved=await drive.put('v'+entry.version,entry,bytes);
 Object.assign(entry,{driveId:saved.driveId,url:downloadURL(entry)});
 doc.assets[index]=entry;
 validateManifest(doc);
 await publish(entry,saved.bytes);
 receipts.push({path,name,a,driveId:entry.driveId})
}
for(const {path,a,driveId} of receipts){
 const receipt={...a,driveId,commit:process.env.GITHUB_SHA};
 const dest='assets/archive/'+a.sha256+'-'+a.file+'.json';
 writeAtomic(dest,Buffer.from(JSON.stringify(receipt,null,2)+'\n'));
 rmSync(path)
}
if(rows.length)writeAtomic(manifestPath,Buffer.from(JSON.stringify(doc,null,2)+'\n'));
console.log('已校验并归档',rows.length,'份登记素材和',links.length,'份演示附件')
