// Derive boot and mobile assets from the very same verified scans and bake.
// Only the selected volume and the small starter file are needed to walk.
import {surfaceFiles,barkFiles} from './atlas-files.mjs';
import {prepareBark,prepareTatami} from './tatami.mjs';
import {join} from 'node:path';
import {readFileSync} from 'node:fs';
import {DataUtils,FloatType} from 'three';
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js';
import {root,scans,targets,writeAtomic} from './asset-lib.mjs';

const dir=join(root,'seasons/assets');
const write=(name,bytes)=>writeAtomic(join(dir,name),bytes);
const read=name=>readFileSync(join(dir,name));
const relative=key=>targets[key].split('/').at(-1);
// Box-filter in linear radiance to preserve the energy of bright cloud edges.
function sky(key){
 const src=read(relative(key));
 const {data,width,height}=new HDRLoader().setDataType(FloatType).parse(src.buffer.slice(src.byteOffset,src.byteOffset+src.length));
 const step=width/256;
 if(!Number.isInteger(step)||height!==128*step)throw Error('Unexpected sky dimensions');
 const half=new Uint16Array(256*128*4);
 for(let y=0;y<128;y++)for(let x=0;x<256;x++){
  const i=4*(y*256+x);
  for(let c=0;c<3;c++){
   let sum=0;
   for(let j=0;j<step;j++)for(let k=0;k<step;k++)sum+=data[4*((y*step+j)*width+x*step+k)+c];
   half[i+c]=DataUtils.toHalfFloat(Math.min(65504,sum/(step*step)))
  }
  half[i+3]=0x3c00
 }
 return Bun.gzipSync(new Uint8Array(half.buffer),{level:5})
}

export async function streamAssets(pinned=false){
 const bake=read('irradiance.bin'),count=bake.readUInt16LE(6);
 const offset=i=>bake.readUInt32LE(40+4*i);
 const chunk=i=>bake.subarray(offset(i),offset(i+1));
 const imports=[],names=new Map();
 function ref(name){
  if(!names.has(name)){
   const id='asset'+names.size;
   names.set(name,id);
   imports.push("import "+id+" from './"+name+"';")
  }
  return names.get(name)
 }
 const slots=Array.from({length:count},(_,i)=>{
  const name='gi'+String(i).padStart(3,'0')+'.bin';
  write(name,chunk(i));return ref(name)
 });
 write('lamps1024.bin',chunk(count));
 const packed=pinned?surfaceFiles:process.env.CI?null:prepareTatami(dir);
 const images=[...(packed??[]),...scans.slice(packed?9:0).map(id=>id+'.jpg'),relative('asphalt')];
 const previews=[];
 for(const name of images)previews.push(await new Bun.Image(read(name)).resize(512).jpeg({quality:86}).bytes());
 const parts=[...previews,chunk(count),sky('skyDay'),sky('skySunset')];
 const header=Buffer.alloc(4+4*parts.length);
 header.write('CAU1');
 parts.forEach((p,i)=>header.writeUInt32LE(p.length,4+i*4));
 const startup=Buffer.concat([header,...parts]);
 write('starter.bin',startup);
 // A separate preview keeps CAU1 and the WebGL load path unchanged.
 const bark=pinned?barkFiles:process.env.CI?[]:prepareBark(dir);
 if(bark.length){
  const header=Buffer.alloc(4*bark.length),small=[];
  for(const [i,file] of bark.entries()){
   const bytes=await new Bun.Image(read(file)).resize(256).jpeg({quality:85}).bytes();
   header.writeUInt32LE(bytes.length,4*i);small.push(bytes)
  }
  write('bark-start.bin',Buffer.concat([header,...small]))
 }
 const exports=[
  'export const barkFiles=['+bark.map(ref).join(',')+'];',
  'export const barkPreview='+(bark.length?ref('bark-start.bin'):'null')+';',
  'export const tatami='+!!packed+';',
  'export const lightFiles=['+slots.join(',')+'];',
  'export const textures=['+[...images,'lamps1024.bin'].map(ref).join(',')+'];'
 ];
 write('streams.mjs',Buffer.from([...imports,...exports,''].join('\n')));
 console.log(packed?'Tatami':'标准材质','首屏素材',startup.length,'字节，按需光照',count,'组')
}
