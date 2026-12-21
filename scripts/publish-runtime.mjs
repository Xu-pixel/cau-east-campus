// Only publish the pinned runtime inputs and a fixed list of generated files.
// No directory enumeration of the private store, refs, models or PR sources.
import {list,put} from '@vercel/blob';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {readManifest,root,publicOrigin,cacheFile,sha256,verify,writeAtomic} from './asset-lib.mjs';
import {blobClient} from './blob.mjs';
import {checkInput} from './intake.mjs';
import {runtimeBank,streamPath,runtimeURLs} from './runtime-files.mjs';
import {readAtlasPins,checkAtlas} from './atlas-files.mjs';

const token=process.env.PUBLIC_BLOB_READ_WRITE_TOKEN;
if(!token||process.env.GITHUB_REPOSITORY!=='Xu-pixel/cau-east-campus'||process.env.GITHUB_REF!=='refs/heads/main')
 throw Error('仅限 main 上的发布工作流');
const source=blobClient(process.env.BLOB_READ_WRITE_TOKEN);
const doc=readManifest(),index={inputs:{},files:{},tatami:readAtlasPins()};
const {inputs,derived}=runtimeBank(index);
const known=new Set();
let cursor;
do{
 const page=await list({token,cursor,limit:1000});
 for(const item of page.blobs){
  if(new URL(item.url).origin!==publicOrigin)throw Error('公开库地址不匹配');
  known.add(item.pathname)
 }
 cursor=page.cursor
}while(cursor);

let uploaded=0;
async function publish(path,data,hash){
 const url=publicOrigin+'/'+path;
 if(!known.has(path)){
  const result=await put(path,data,{token,access:'public',addRandomSuffix:false,allowOverwrite:false,
   cacheControlMaxAge:31536000,multipart:data.length>5*1024*1024});
  if(result.url!==url)throw Error('公开库 URL 不匹配');
  uploaded++
 }
 for(let attempt=0;attempt<4;attempt++){
  try{
   const res=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(45000)});
   if(!res.ok)throw Error('HTTP '+res.status);
   verify({file:path,bytes:data.length,sha256:hash},Buffer.from(await res.arrayBuffer()));
   return
  }catch(e){
   if(attempt===3)throw e;
   await Bun.sleep(500*2**attempt)
  }
 }
}
for(const a of doc.assets){
 const bytes=await source.get(a);
 await checkInput(a,bytes);
 writeAtomic(cacheFile(a),bytes);
 await publish(a.blobPath,bytes,a.sha256);
 index.inputs[a.id]=a.sha256
}
// Verify the complete material set before publishing any of its members.
for(const a of inputs){
 const data=await source.get(a);
 await checkAtlas(a,data);
 writeAtomic(cacheFile(a),data)
}
for(const a of inputs)await publish(a.blobPath,readFileSync(cacheFile(a)),a.sha256);
console.log('Verified public runtime inputs:',doc.assets.length,'and Tatami atlases:',inputs.length);
const env={...process.env,CAU_PUBLISH_TATAMI:'1'};
delete env.BLOB_READ_WRITE_TOKEN;
delete env.PUBLIC_BLOB_READ_WRITE_TOKEN;
const build=Bun.spawn([process.execPath,'scripts/assets.mjs','prepare'],{cwd:root,stdout:'inherit',stderr:'inherit',env});
if(await build.exited)throw Error('运行素材构建失败');
let current=0;
async function worker(){
 while(current<derived.length){
  const file=derived[current++],data=readFileSync(join(root,'seasons/assets',file));
  const hash=sha256(data);
  index.files[file]=hash;
  await publish(streamPath(file,hash),data,hash)
 }
}
await Promise.all(Array.from({length:6},worker));
runtimeURLs(doc,index);
writeAtomic(join(root,'assets/runtime.json'),Buffer.from(JSON.stringify(index,null,2)+'\n'));
console.log('Verified derived files:',derived.length,'New uploads:',uploaded)
