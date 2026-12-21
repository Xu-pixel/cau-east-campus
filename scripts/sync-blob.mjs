import {rmSync,appendFileSync,readFileSync} from 'node:fs';
import {runtimeBank} from './runtime-files.mjs';
import {checkAtlas} from './atlas-files.mjs';
import {blobClient} from './blob.mjs';
import {readManifest,manifestPath,candidate,runtimePath,downloadURL,download,validateManifest,writeAtomic} from './asset-lib.mjs';
import {incoming,isSource,checkInput} from './intake.mjs';

const repo='Xu-pixel/cau-east-campus';
const doc=readManifest();
const op=process.argv[2];
const archive=op==='archive';
if(!['archive','audit'].includes(op))throw Error('使用 archive 或 audit');
if(op!=='audit'&&(process.env.GITHUB_REPOSITORY!==repo||process.env.GITHUB_REF!=='refs/heads/main'||
 !['push','workflow_dispatch'].includes(process.env.GITHUB_EVENT_NAME)))throw Error('只允许 main 上的合并后任务发布');
const rows=archive?await incoming(doc):[];
const blob=(!archive||rows.length)?blobClient(process.env.BLOB_READ_WRITE_TOKEN):null;
if(!archive){
 const index=JSON.parse(readFileSync(new URL('../assets/runtime.json',import.meta.url),'utf8'));
 for(const a of runtimeBank(index).inputs){
  await checkAtlas(a,await blob.get(a));
  await checkAtlas(a,await download(a));
  console.log('已核验 Tatami 私有和公开图集',a.file)
 }
 for(const a of doc.assets){
  const released=await download(a);
  await checkInput(a,released);
  await checkInput(a,await blob.get(a));
  console.log('私有 Blob 和公开副本一致',a.blobPath)
 }
 process.exit(0)
}

const receipts=[];
for(const {a,bytes,path} of rows){
 let blobPath;
 if(isSource(a.id)){
  blobPath=a.id+'/'+a.sha256+'/'+a.file;
  await blob.put(blobPath,a,bytes);
 }else{
  const index=doc.assets.findIndex(old=>old.id===a.id);
  const entry=candidate(doc.assets[index],a.file,bytes);
  blobPath=runtimePath(entry);
  doc.assets[index]={...entry,blobPath,url:downloadURL(entry)};
  validateManifest(doc);
  await blob.put(blobPath,a,bytes);
 }
 receipts.push({path,a,blobPath})
}
for(const {path,a,blobPath} of receipts){
 const receipt={...a,blobPath,commit:process.env.GITHUB_SHA};
 const dest='assets/archive/'+a.sha256+'-'+a.file+'.json';
 writeAtomic(dest,Buffer.from(JSON.stringify(receipt,null,2)+'\n'));
 rmSync(path)
}
if(rows.some(r=>!isSource(r.a.id))){
 writeAtomic(manifestPath,Buffer.from(JSON.stringify(doc,null,2)+'\n'));
 if(process.env.GITHUB_OUTPUT)appendFileSync(process.env.GITHUB_OUTPUT,'runtime=true\n')
}
console.log('已校验并归档',rows.length,'份登记素材')
