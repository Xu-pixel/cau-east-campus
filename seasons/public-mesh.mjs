import {download} from './download.mjs';
import {meshSections} from '../grade/mesh-sections.mjs';

export async function loadMesh(url,hash){
 const bytes=await download(url,'high',35000);
 const digest=await crypto.subtle.digest('SHA-256',bytes);
 const actual=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('');
 if(actual!==hash)throw Error('几何数据校验失败');
 return meshSections(bytes)
}
