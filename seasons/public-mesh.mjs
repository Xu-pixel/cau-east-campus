import {download} from './download.mjs';
import {meshSections} from '../grade/mesh-sections.mjs';

export async function loadMesh(url,hash){
 if(!/^[a-f0-9]{64}$/.test(hash))throw Error('几何数据摘要无效');
 const subtle=globalThis.crypto?.subtle;
 // HTTP LAN previews may lack SubtleCrypto. Use Fetch's native integrity
 // check there, and never decode an unverified road or shield.
 if(!subtle&&!('integrity' in Request.prototype))throw Error('请使用 HTTPS 打开校园以校验几何数据');
 const integrity=subtle?undefined:'sha256-'+btoa(String.fromCharCode(...hash.match(/../g).map(v=>parseInt(v,16))));
 let bytes;
 try{
  bytes=await download(url,'high',35000,undefined,integrity)
 }catch(cause){
  // Browsers deliberately use the same fetch error for a network failure
  // and a rejected integrity check. Keep both possibilities visible.
  throw Error('校园模型下载或校验失败，请检查网络后重试。',{cause})
 }
 if(subtle){
  const digest=await subtle.digest('SHA-256',bytes);
  const actual=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('');
  if(actual!==hash)throw Error('几何数据校验失败')
 }
 return meshSections(bytes)
}
