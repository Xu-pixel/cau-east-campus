// Only reviewed, hash-pinned declarations can replace runtime data.
// URLs posted in PR prose are evidence only. Never extract user archives.
import {existsSync,readdirSync,lstatSync,readFileSync} from 'node:fs';
import {join} from 'node:path';
import {root,candidate,verify,sha256,buildInput,unpackScans} from './asset-lib.mjs';

const attachment=/^https:\/\/github\.com\/user-attachments\/assets\/[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i;
const limit=100*1024*1024;
export function evidence(body='',used=[]){
 const links=(body??'').match(/https:\/\/github\.com\/user-attachments\/assets\/[a-f0-9-]+/ig)||[];
 return [...new Set(links)].filter(url=>attachment.test(url)&&!used.includes(url))
}

export function declarations(doc,dir=join(root,'assets/incoming')){
 if(!existsSync(dir))return [];
 if(!lstatSync(dir).isDirectory())throw Error('素材目录不能是符号链接');
 const seen=new Set();
 return readdirSync(dir).sort().map(name=>{
  if(!/^[a-zA-Z0-9_-]+\.json$/.test(name))throw Error('仅接收 JSON 登记文件');
  const path=join(dir,name),stat=lstatSync(path);
  if(!stat.isFile()||stat.size>8192)throw Error('登记文件过大或为符号链接');
  const a=JSON.parse(readFileSync(path,'utf8'));
  if(![a.id,a.file,a.url,a.source,a.license,a.sha256].every(s=>typeof s==='string'&&s.trim())||
     !attachment.test(a.url)||!/^[a-f0-9]{64}$/.test(a.sha256)||
     !Number.isSafeInteger(a.bytes)||a.bytes<=0||a.bytes>limit||
     !/^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,115}$/.test(a.file)||seen.has(a.file)||seen.has(a.url))
   throw Error('素材登记缺少合法附件、来源、授权、长度或 SHA-256，或重复登记');
  seen.add(a.file);seen.add(a.url);
  if(a.id!=='archive'){
   const old=doc.assets.find(t=>t.id===a.id);
   if(!old||seen.has(a.id)||a.public!==true)throw Error('未知或重复素材，或未授权公开');
   candidate(old,a.file,Buffer.from('check'));seen.add(a.id)
  }
  return {path,name,a}
 })
}

export async function attachmentBytes(url,expected=limit,request=fetch){
 if(!attachment.test(url))throw Error('仅接收 GitHub 附件');
 const first=await request(url,{redirect:'manual',signal:AbortSignal.timeout(30000)});
 let response=first;
 if([301,302,303,307,308].includes(first.status)){
  const next=new URL(first.headers.get('location'),url);
  if(next.protocol!=='https:'||!['github-production-user-asset-6210df.s3.amazonaws.com','user-attachments.githubusercontent.com','private-user-images.githubusercontent.com'].includes(next.hostname)||next.port||next.username||next.password)
   throw Error('附件重定向目标不在 GitHub 白名单内');
  response=await request(next,{redirect:'error',signal:AbortSignal.timeout(120000)})
 }
 if(!response.ok||!response.body||Number(response.headers.get('content-length'))>expected)throw Error('附件不可用或超过大小限制');
 let size=0;const parts=[];
 for await(const chunk of response.body){
  size+=chunk.length;
  if(size>expected)throw Error('附件超过大小限制');
  parts.push(chunk)
 }
 if(!size)throw Error('空附件');
 return Buffer.concat(parts)
}

export async function checkInput(a,bytes){
 verify(a,bytes);
 if(a.id==='archive')return;
 buildInput(a,bytes);
 if(a.id==='surfaces'||a.id==='asphalt'){
  const items=a.id==='surfaces'?unpackScans(bytes):[['asphalt',bytes]];
  for(const [id,data] of items){
   const img=new Bun.Image(data);
   const {width,height,format}=await img.metadata();
   if(width!==1024||height!==1024||!['jpg','jpeg'].includes(format))throw Error('需要 1024² JPEG '+id);
   await img.resize(8).jpeg().bytes()
  }
 }
 if(a.id==='skyDay'||a.id==='skySunset'){
  const [w,h]=a.id==='skyDay'?[2048,1024]:[1024,512];
  const head=bytes.subarray(0,512).toString('ascii');
  if(!head.startsWith('#?RADIANCE')||!head.includes('-Y '+h+' +X '+w+'\n'))throw Error('无效的 HDR 尺寸')
 }
}

export async function incoming(doc){
 const rows=declarations(doc);
 for(const row of rows){
  row.bytes=await attachmentBytes(row.a.url,row.a.bytes);
  await checkInput(row.a,row.bytes)
 }
 return rows
}

export async function proof(url){
 const bytes=await attachmentBytes(url);
 const ext=bytes.toString('ascii',4,8)==='ftyp'?'mp4':bytes[0]===0xff&&bytes[1]===0xd8?'jpg':bytes.subarray(1,4).toString('ascii')==='PNG'?'png':'bin';
 return {a:{file:url.split('/').pop()+'.'+ext,sha256:sha256(bytes),bytes:bytes.length},bytes}
}
