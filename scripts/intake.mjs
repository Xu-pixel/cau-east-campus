// Only reviewed, hash-pinned declarations can replace runtime data.
// Only process explicit registrations. Never scrape PR bodies, issues or comments.
import {existsSync,readdirSync,lstatSync,readFileSync} from 'node:fs';
import {join} from 'node:path';
import {root,candidate,verify,buildInput,unpackScans} from './asset-lib.mjs';

const attachment=/^https:\/\/github\.com\/user-attachments\/assets\/[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i;
const limit=100*1024*1024;
const sources={
 ref:/\.(jpg|jpeg|png|webp)$/i,
 model:/\.(blend|glb|zip)$/i,
 material:/\.(jpg|jpeg|png|webp|hdr|exr|ktx2)$/i
};
export const isSource=id=>Object.hasOwn(sources,id);

function checkSource(a){
 if(a.public!==false||!sources[a.id].test(a.file))
  throw Error('仅接收明确标注的实拍照片、白模或材质源文件，禁止视频和公开发布源文件');
}

async function checkModel(file,bytes){
 if(/\.zip$/i.test(file)){
  // A single Blender or GLB file can be wrapped for GitHub attachment transport.
  // Reject multi-entry archives and large or nested packages before decoding.
  const end=bytes.length-22;
  if(end<30||bytes.readUInt32LE(0)!==0x04034b50||bytes.readUInt32LE(end)!==0x06054b50||
     bytes.readUInt16LE(end+10)!==1)throw Error('白模 ZIP 只允许一个模型文件');
  const dir=bytes.readUInt32LE(end+16);
  if(dir+46>end||bytes.readUInt32LE(dir)!==0x02014b50||bytes.readUInt32LE(dir+24)>limit)
   throw Error('白模 ZIP 目录无效或模型超过 100 MiB');
  const files=await new Bun.Archive(bytes,{format:'zip'}).files();
  const [entry]=files;
  if(files.size!==1||!/^[-\w. ]+\.(blend|glb)$/i.test(entry[0])||entry[1].size>limit)
   throw Error('白模 ZIP 内仅可放单个 .blend 或 .glb');
  return checkModel(entry[0],Buffer.from(await entry[1].arrayBuffer()))
 }
 if(bytes.length>=20){
  if(/\.blend$/i.test(file)&&bytes.toString('latin1',0,7)==='BLENDER')return;
  if(/\.glb$/i.test(file)&&bytes.toString('latin1',0,4)==='glTF'&&bytes.readUInt32LE(4)===2&&
     bytes.readUInt32LE(8)===bytes.length&&bytes.toString('latin1',16,20)==='JSON')return;
 }
 throw Error('请提供未压缩的 Blender 白模或有效的 GLB 模型')
}

async function checkSourceBytes(a,bytes){
 checkSource(a);
 if(a.id==='model')return checkModel(a.file,bytes);
 const ext=a.file.split('.').pop().toLowerCase();
 if(['hdr','exr','ktx2'].includes(ext)){
  const signature={hdr:'233f52414449414e4345',exr:'762f3101',ktx2:'ab4b5458203230bb0d0a1a0a'}[ext];
  if(!bytes.toString('hex',0,12).startsWith(signature))throw Error('材质文件头不匹配');
  return
 }
 const img=new Bun.Image(bytes);
 const {format,width,height}=await img.metadata();
 if(!width||!height||format.replace('jpeg','jpg')!==ext.replace('jpeg','jpg'))
  throw Error('图片格式与扩展名不一致');
 await img.resize(8).jpeg().bytes()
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
  if(isSource(a.id))checkSource(a);
  else{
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
 if(isSource(a.id))return checkSourceBytes(a,bytes);
 if(!['surfaces','asphalt','skyDay','skySunset','insignia','roadMesh'].includes(a.id))throw Error('未知的素材类型');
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
