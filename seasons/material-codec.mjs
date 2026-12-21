import {unpack} from './inflate.mjs';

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

export function unpackAtlas(out,src,width){
 if(src.length!==16*width*width||out.length!==4*width*width)throw Error('Tatami 通道尺寸不符');
 const row=width*8,lower=row*width;
 for(let y=0;y<width;y++)for(let x=0;x<width;x++){
  const i=row*y+4*x,j=4*(width*y+x);
  out[j]=src[i];
  out[j+1]=src[i+4*width];
  out[j+2]=src[i+lower];
  out[j+3]=src[i+lower+4*width]
 }
}

export function barkParts(data){
 const view=new DataView(data.buffer,data.byteOffset,data.byteLength);
 const parts=[];
 let offset=32;
 for(let i=0;i<8;i++){
  const n=view.getUint32(i*4,true);
  if(!n||offset+n>data.byteLength)throw Error('树皮预览数据不完整');
  parts.push(data.subarray(offset,offset+n));offset+=n
 }
 if(offset!==data.byteLength)throw Error('树皮预览长度异常');
 return parts
}

export async function decodeBank({inputs,preview,tatami,withBark}){
 const width=preview?(tatami?256:512):1024,stride=width*width*4,layers=tatami?11:5;
 const bytes=new Uint8Array(stride*layers);
 const sheet=typeof OffscreenCanvas==='function'?new OffscreenCanvas(width,width):document.createElement('canvas');
 sheet.width=sheet.height=width;
 const ctx=sheet.getContext('2d',{alpha:false,willReadFrequently:true});
 async function paint(i,expected,dest=expected){
  if(sheet.width!==dest)sheet.width=sheet.height=dest;
  const blob=new Blob([inputs[i]],{type:'image/jpeg'});
  inputs[i]=null;
  const bitmap=await createImageBitmap(blob,{colorSpaceConversion:'none'});
  try{
   if(bitmap.width!==expected||bitmap.height!==expected)throw Error('材质分辨率异常');
   ctx.drawImage(bitmap,0,0,sheet.width,sheet.height)
  }finally{bitmap.close()}
  return ctx.getImageData(0,0,sheet.width,sheet.height).data
 }
 const pause=async()=>{if(typeof document!=='undefined')await new Promise(resolve=>setTimeout(resolve,0))};
 // Slots 0..8 are four-plane atlases only in the Tatami bank. The
 // starter uses 256² maps, the deferred bank uses full 1024² maps.
 if(tatami){
  for(const [i,layer] of [0,1,2,5,6,7,8,9,10].entries()){
   unpackAtlas(bytes.subarray(stride*layer,stride*(layer+1)),await paint(i,2*width),width);
   await pause()
  }
 }
 for(let layer=tatami?3:0;layer<5;layer++){
  const out=bytes.subarray(stride*layer,stride*(layer+1));
  for(let channel=0;channel<3;channel++){
   packChannel(out,await paint(3*layer+channel,preview?512:width,width),channel);
   await pause()
  }
 }
 const size=1024;
 const gray=await paint(15,preview?512:size,size);
 const lamps=unpack(inputs[16],size*size);
 const luminance=new Uint8Array(size*size*2);
 for(let i=0;i<size*size;i++){
  luminance[2*i]=gray[i*4+1];
  luminance[2*i+1]=lamps[i]
 }
 const barkWidth=preview?128:1024;
 let bark=null;
 if(withBark){
  const layerSize=4*barkWidth*barkWidth;
  bark=new Uint8Array(layerSize*8);
  for(let i=0;i<8;i++){
   const pixels=await paint(17+i,2*barkWidth);
   unpackAtlas(bark.subarray(layerSize*i,layerSize*(i+1)),pixels,barkWidth);
   await pause()
  }
 }
 sheet.width=sheet.height=1;
 return {width,layers,bytes,luminance,barkWidth,bark}
}
