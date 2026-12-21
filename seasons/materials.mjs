// Material layers are stored separately from text, illustrations and decals.
// A single array binding fits the main pass with both mirror maps active.
// Each layer has a complete periodic mip chain, including for grazing angles.
import {textures} from './assets/streams.mjs';
import {unpack} from './bakedLight.mjs';
import {download} from './download.mjs';

// Leave bandwidth available for a change of sky, even on HTTP/1.1.
async function detail(inputs,notify){
 const result=[];
 let completed=0,index=0,stopped=false;
 async function worker(){
  while(!stopped&&index<inputs.length){
   const i=index++;
   try{
    result[i]=await download(inputs[i]);
    notify?.(++completed,inputs.length)
   }catch(error){stopped=true;throw error}
  }
 }
 await Promise.all([worker(),worker(),worker()]);
 return result
}

// Diffuse microcontrast is independent of the surveyed pigment of the
// mesh. Store its luminance alongside two tangent slopes and roughness.
// Never premultiply or gamma-decode the normal or roughness channels.
export function packChannel(bytes,src,map){
 if(map===0){
  for(let i=0;i<src.length;i+=4)bytes[i]=(54*src[i]+183*src[i+1]+19*src[i+2]+128)>>8
 }else if(map===1){
  // OpenGL normals point up, decoded JPG rows go down.
  for(let i=0;i<src.length;i+=4){bytes[i+1]=src[i];bytes[i+2]=255-src[i+1]}
 }else{
  for(let i=0;i<src.length;i+=4)bytes[i+3]=src[i]
 }
}

function repeat(T,tex){
 tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;
 tex.wrapS=tex.wrapT=T.RepeatWrapping;
 tex.generateMipmaps=true;tex.anisotropy=8;tex.needsUpdate=true;
 return tex
}

export async function materialBank(T,starter,notify){
 const width=starter?512:1024,stride=width*width*4;
 const inputs=starter?starter.slice(0,17):await detail(textures,notify);
 const layers=5;
 const bytes=new Uint8Array(stride*layers);
 const sheet=document.createElement('canvas');
 sheet.width=sheet.height=width;
 const ctx=sheet.getContext('2d',{alpha:false,willReadFrequently:true});
 async function paint(i,expected){
  const blob=new Blob([inputs[i]],{type:'image/jpeg'});
  inputs[i]=null;
  const bitmap=await createImageBitmap(blob,{colorSpaceConversion:'none'});
  try{
   if(bitmap.width!==expected||bitmap.height!==expected)throw Error('材质分辨率异常');
   ctx.drawImage(bitmap,0,0,sheet.width,sheet.height)
  }finally{bitmap.close()}
  return ctx.getImageData(0,0,sheet.width,sheet.height).data
 }
 // One decoded bitmap at a time. Give control back to input and rendering
 // between large layers, including on a warm browser cache.
 for(let layer=0;layer<layers;layer++){
  const out=bytes.subarray(stride*layer,stride*(layer+1));
  for(let channel=0;channel<3;channel++){
   packChannel(out,await paint(3*layer+channel,width),channel);
   if(notify)await new Promise(resolve=>setTimeout(resolve,0))
  }
 }
 const size=1024;
 sheet.width=sheet.height=size;
 const gray=await paint(15,starter?512:size);
 const lamps=unpack(inputs[16],size*size);
 const luminance=new Uint8Array(size*size*2);
 for(let i=0;i<size*size;i++){
  luminance[2*i]=gray[i*4+1];
  luminance[2*i+1]=lamps[i]
 }
 sheet.width=sheet.height=1;
 const tex=new T.DataArrayTexture(bytes,width,width,layers);
 tex.name='表面材质 · 沥青、混凝土、灰泥、木纹、草地';
 const cracks=new T.DataTexture(luminance,size,size,T.RGFormat);
 cracks.name='沥青裂隙与路灯深度';
 return {surfaces:repeat(T,tex),cracks:repeat(T,cracks)}
}
