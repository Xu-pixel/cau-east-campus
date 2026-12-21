import {get,put} from '@vercel/blob';
import {verify} from './asset-lib.mjs';

// Only the trusted intake job has this store's read-write token.
// Route every object through the SDK by pathname, never by a supplied URL.
export function blobClient(token, sdk={get,put}){
 if(!token)throw Error('请在 Actions Secrets 配置 BLOB_READ_WRITE_TOKEN');
 const options={access:'private',token};

 async function read(path,a){
  if(!/^(?:runtime\/v\d+\.\d+\.\d+|PR-[1-9]\d*|source-[a-f0-9]{16})\/[a-zA-Z0-9][a-zA-Z0-9_.-]{0,115}$/.test(path)
    ||!path.endsWith('/'+a.file))throw Error('非法 Blob 路径');
  const result=await sdk.get(path,{...options,useCache:false});
  if(result===null)return null;
  if(result.statusCode!==200||result.blob.pathname!==path||result.blob.size!==a.bytes){
   await result.stream?.cancel();
   throw Error('Blob 路径或长度不匹配 '+path)
  }
  return verify(a,Buffer.from(await new Response(result.stream).arrayBuffer()))
 }
 return {
  async get(a){
   const data=await read(a.blobPath,a);
   if(!data)throw Error('Blob 缺失 '+a.blobPath);
   return data
  },
  async put(path,a,bytes){
   verify(a,bytes);
   const existing=await read(path,a);
   if(existing)return {bytes:existing,created:false};
   // A concurrent run might finish between get and put. In that case
   // accept only an independently verified, byte-identical object.
   try{
    await sdk.put(path,bytes,{...options,addRandomSuffix:false,allowOverwrite:false,
     multipart:bytes.length>5*1024*1024});
   }catch(err){
    const raced=await read(path,a);
    if(!raced)throw err;
    return {bytes:raced,created:false}
   }
   const saved=await read(path,a);
   if(!saved)throw Error('Blob 回读失败 '+path);
   return {bytes:saved,created:true}
  }
 }
}
