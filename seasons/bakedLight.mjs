import {lightFiles} from './assets/streams.mjs';
import {gunzipSync} from 'three/addons/libs/fflate.module.js';
import {slotIndex} from './lightSlots.mjs';
import {download} from './download.mjs';

export function unpack(data,size){
 if(data.length<18||new DataView(data.buffer,data.byteOffset,data.length).getUint32(data.length-4,true)!==size)
  throw Error('光照数据尺寸不符');
 const out=new Uint8Array(size);
 if(gunzipSync(data,{out}).length!==size)throw Error('光照数据不完整');
 return out
}

// Keep only a few recent compressed fields. A slow reply for a previous sky
// can populate the cache, but must never replace the visitor's current one.
export function bakedLight(T,redraw=()=>{}){
 const pixels=new Uint8Array(144*152*12*4);
 const volume=new T.DataTexture(pixels,144,152*12,T.RGBAFormat,T.UnsignedByteType);
 volume.name='预烘焙漫反射和天空遮蔽';
 volume.minFilter=volume.magFilter=T.LinearFilter;
 const cache=new Map(),pending=new Map();
 let current=-1,ready;
 function ambient(){
  pixels.fill(0);
  for(let i=3;i<pixels.length;i+=4)pixels[i]=255;
  volume.needsUpdate=true
 }
 function apply(id,bytes){
  if(id!==current)return;
  pixels.set(unpack(bytes,pixels.length));
  volume.needsUpdate=true;
  redraw('ready',id)
 }
 function select(calendar){
  const id=slotIndex(calendar);
  if(id===undefined)throw Error('无匹配的光照组合');
  if(id===current)return;
  current=id;
  const input=lightFiles[id];
  const cached=typeof input==='string'?cache.get(id):input;
  if(cached){
   apply(id,cached);ready=Promise.resolve();return
  }
  // Direct light, lamp shadows and horizon shading work independently.
  ambient();redraw('loading',id);
  if(!pending.has(id)){
   // Season and weather can be changed by the same UI action.
   // Discard transient selections before opening a network request.
   const request=Promise.resolve().then(async()=>{
    if(id!==current)return;
    const bytes=await download(input,'high',15000);
    apply(id,bytes);
    cache.set(id,bytes);
    if(cache.size>8)cache.delete(cache.keys().next().value)
   }).catch(error=>{
    cache.delete(id);
    if(id===current){
     current=-1;
     redraw('failed',id);
     console.warn('预烘焙光照暂不可用，保留直接光照',error)
    }
   }).finally(()=>pending.delete(id));
   pending.set(id,request)
  }
  ready=pending.get(id)
 }
 return {volume,select,ready:()=>ready}
}
