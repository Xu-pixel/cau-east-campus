import {gunzipSync} from 'three/addons/libs/fflate.module.js';

export function unpack(data,size){
 if(data.length<18||new DataView(data.buffer,data.byteOffset,data.length).getUint32(data.length-4,true)!==size)
  throw Error('光照数据尺寸不符');
 const out=new Uint8Array(size);
 if(gunzipSync(data,{out}).length!==size)throw Error('光照数据不完整');
 return out
}
