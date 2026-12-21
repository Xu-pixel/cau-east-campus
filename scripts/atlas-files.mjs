import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {downloadURL,root,runtimePath,verify} from './asset-lib.mjs';
import {tatamiIds,barkIds} from './tatami.mjs';

export const surfaceFiles=tatamiIds.map(id=>id+'.jpg');
export const barkFiles=barkIds.map(id=>id+'.jpg');
const names=[...surfaceFiles,...barkFiles];
export const readAtlasPins=()=>JSON.parse(readFileSync(join(root,'assets/tatami.json'),'utf8'));

// Only these packed runtime channels can be copied out of the private store.
// Neither object keys in a submission nor their order define decoder slots.
export function atlasInputs(pins){
 if(!/^\d+\.\d+\.\d+$/.test(pins?.version)||Object.keys(pins.files).length!==names.length)
  throw Error('Tatami 图集清单不完整');
 return names.map(file=>{
  const pin=pins.files[file];
  if(!Number.isSafeInteger(pin?.bytes)||pin.bytes<4||pin.bytes>4*1024*1024||!/^[a-f0-9]{64}$/.test(pin.sha256))
   throw Error('Tatami 图集未登记或摘要无效 '+file);
  const a={file,version:pins.version,bytes:pin.bytes,sha256:pin.sha256};
  return {...a,blobPath:runtimePath(a),url:downloadURL(a)}
 })
}

export async function checkAtlas(a,bytes){
 verify(a,bytes);
 const {width,height}=await new Bun.Image(bytes).metadata();
 if(width!==2048||height!==2048||bytes.readUInt16BE(0)!==0xffd8||bytes.readUInt16BE(bytes.length-2)!==0xffd9)
  throw Error('Tatami 图集需要四通道拼版 JPEG '+a.file)
}
