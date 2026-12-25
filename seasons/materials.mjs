// Material layers are stored separately from text, illustrations and decals.
// A single array binding fits the main pass with both mirror maps active.
// Each layer has a complete periodic mip chain, including for grazing angles.
import {textures,tatami,barkFiles,barkPreview} from './assets/streams.mjs';
import {decodeInWorker} from './decode-worker.mjs';
import {barkParts,decodeBank} from './material-codec.mjs';
import {download} from './download.mjs';
import {completeBatch} from './renderResources.mjs';

// Leave bandwidth available for a change of sky, even on HTTP/1.1.
async function detail(inputs,notify){
 const result=[];
 let completed=0,index=0,stopped=false;
 async function worker(){
  while(!stopped&&index<inputs.length){
   const i=index++;
   try{
    result[i]=await download(inputs[i]);
    // Late siblings must not overwrite the failure or a newer retry.
    if(!stopped)notify?.(++completed,inputs.length)
   }catch(error){stopped=true;throw error}
  }
 }
 await completeBatch([worker(),worker(),worker()]);
 return result
}

function decode(request){
 if(typeof OffscreenCanvas!=='function')return decodeBank(request);
 return decodeInWorker(()=>new Worker(new URL('./material-worker.mjs',import.meta.url),{type:'module'}),request,decodeBank)
}

function repeat(T,tex){
 tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;
 tex.wrapS=tex.wrapT=T.RepeatWrapping;
 tex.generateMipmaps=true;tex.anisotropy=4;tex.needsUpdate=true;
 return tex
}

export async function materialBank(T,starter,notify,trees=false){
 let withBark=trees&&barkFiles.length===8;
 const inputs=starter?starter.slice(0,17):await detail(withBark?[...textures,...barkFiles]:textures,notify);
 if(starter&&withBark){
  try{inputs.push(...barkParts(await download(barkPreview,'high',3200)))}
  catch(error){withBark=false;console.warn('树皮预览不可用，保留基础树皮',error)}
 }
 const {bytes,width,layers,luminance,barkWidth,bark}=await decode({inputs,preview:!!starter,tatami,withBark});
 const size=1024;
 const tex=new T.DataArrayTexture(bytes,width,width,layers);
 tex.name=tatami?'Tatami · 沥青、旧路、墙砖、灰泥、混凝土、木纹、草地':'表面材质 · 沥青、混凝土、灰泥、木纹、草地';
 const cracks=new T.DataTexture(luminance,size,size,T.RGFormat);
 cracks.name='沥青裂隙与路灯深度';
 const wood=bark?repeat(T,new T.DataArrayTexture(bark,barkWidth,barkWidth,8)):null;
 if(wood)wood.name='Tatami · 纵裂、鳞片、斑驳、深沟树皮';
 return {surfaces:repeat(T,tex),cracks:repeat(T,cracks),wood}
}
