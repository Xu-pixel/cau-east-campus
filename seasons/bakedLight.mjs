import {lightFiles} from './assets/streams.mjs';
export {unpack} from './inflate.mjs';
import {slotIndex} from './lightSlots.mjs';
import {lightCache} from './lightCache.mjs';
import {makeNightField} from './nightField.mjs';

export function bakedLight(T,redraw=()=>{},data){
 const atlas=new Uint8Array(144*2048*4);
 const pixels=atlas.subarray(0,144*152*12*4);
 atlas.set(makeNightField(data),pixels.length);
 const volume=new T.DataTexture(atlas,144,2048,T.RGBAFormat,T.UnsignedByteType);
 volume.name='预烘焙漫反射和天空遮蔽';
 volume.minFilter=volume.magFilter=T.LinearFilter;
 const cache=lightCache(lightFiles,pixels,(state,id)=>{
  volume.needsUpdate=true;
  redraw(state,id)
 });
 function select(calendar){
  const id=slotIndex(calendar);
  if(id===undefined)throw Error('无匹配的光照组合');
  cache.select(id)
 }
 return {volume,select,ready:cache.ready}
}
