// Runs only from trusted main. OAuth is never made available to a PR build.
import {verify} from './asset-lib.mjs';
const parent='1SQIn6b5Y0aCTxcEZwUX9AI-9gI1McrYX';
const base='https://www.googleapis.com/drive/v3/files';
const fields='id,name,parents,trashed,size,sha256Checksum,mimeType';
const folderType='application/vnd.google-apps.folder';

export async function driveClient(credentials,request=fetch){
 if(!credentials)throw Error('未配置 CAU_DRIVE_OAUTH。请在 Actions Secrets 配置后重跑归档。');
 let config;
 try{config=JSON.parse(credentials)}catch{throw Error('CAU_DRIVE_OAUTH 必须是 JSON')}
 const {client_id,client_secret,refresh_token}=config;
 if(!client_id||!client_secret||!refresh_token)throw Error('Google OAuth 配置不完整');
 async function send(url,options){
  const res=await request(url,{...options,signal:AbortSignal.timeout(180000),redirect:'error'});
  if(!res.ok)throw Error('Google API HTTP '+res.status);
  return res
 }
 const auth=await send('https://oauth2.googleapis.com/token',{
  method:'POST',body:new URLSearchParams({client_id,client_secret,refresh_token,grant_type:'refresh_token'})
 });
 const {access_token}=await auth.json();
 if(!access_token)throw Error('Drive 授权失败');
 const call=(url,method='GET',body,mime='application/json')=>{
  const u=new URL(url);
  if(u.origin!=='https://www.googleapis.com'||u.username||u.password)throw Error('无效上传地址');
  return send(u,{method,body,headers:{Authorization:'Bearer '+access_token,'Content-Type':mime}})
 };
 async function find(dir,name){
  if(!/^[\w.-]+$/.test(name)||!/^[\w-]+$/.test(dir))throw Error('不允许的 Drive 路径');
  const q="'"+dir+"' in parents and trashed=false and name='"+name+"'";
  const result=await (await call(base+'?'+new URLSearchParams({q,fields:'nextPageToken,files('+fields+')',pageSize:2}))).json();
  if(result.nextPageToken||result.files.length>1)throw Error('Drive 同名冲突 '+name);
  return result.files[0]
 }
 async function directory(name,create){
  let dir=await find(parent,name);
  if(!dir&&create)dir=await (await call(base+'?fields='+fields,'POST',JSON.stringify({parents:[parent],name,mimeType:folderType}))).json();
  if(dir?.mimeType!==folderType)throw Error('Drive 目录缺失或类型错误 '+name);
  return dir.id
 }
 async function read(dir,a,id){
  const meta=await (await call(base+'/'+id+'?fields='+fields)).json();
  if(meta.trashed||meta.name!==a.file||!meta.parents?.includes(dir)||Number(meta.size)!==a.bytes||meta.sha256Checksum!==a.sha256)
   throw Error('Drive 版本冲突或完整性检查失败 '+a.file);
  const file=await call(base+'/'+id+'?alt=media');
  return verify(a,Buffer.from(await file.arrayBuffer()))
 }
 async function put(folder,a,bytes){
  verify(a,bytes);
  const dir=await directory(folder,true);
  let file=await find(dir,a.file);
  if(!file){
   const start=await call('https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable','POST',
    JSON.stringify({name:a.file,parents:[dir]}));
   file=await (await call(start.headers.get('location'),'PUT',bytes,'application/octet-stream')).json()
  }
  const verified=await read(dir,a,file.id);
  return {driveId:file.id,bytes:verified}
 }
 return {put,async get(a){return read(await directory('v'+a.version,false),a,a.driveId)}}
}
