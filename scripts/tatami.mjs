// Local Comfy Tatami export to scalar atlases. One JPEG stores four
// independent planes, without chroma subsampling of tangent or AO data.
// Slots 9..14 (wood and grass), asphalt fissures and lamp depth stay intact.
import {execFileSync} from 'node:child_process';
import {existsSync,readFileSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {root,sha256,writeAtomic} from './asset-lib.mjs';

export const barkNames=['bark-ridged','bark-plates','bark-plane','bark-furrows'];
export const barkIds=barkNames.flatMap(name=>['tatami-'+name,'tatami-'+name+'-color']);
const materials=['asphalt','concrete','plaster','worn','facade','brick'];
export const tatamiIds=[...materials,'occlusion','facade-color','brick-color'].map(id=>'tatami-'+id);
const size=1024,area=size*size;
const channels={basecolor:'rgb24',normal:'rgb24',height:'gray16le',roughness:'gray',ao:'gray'};
const clamp=v=>Math.min(255,Math.max(0,Math.round(v)));
function ffmpeg(args,input){
 return execFileSync('ffmpeg',['-v','error','-threads','1',...args,'-threads','1','pipe:1'],{input,maxBuffer:8*area});
}
function readMaps(dir,id){
 const doc=JSON.parse(readFileSync(join(dir,id,'source.json'),'utf8'));
 return Object.entries(channels).map(([name,format])=>{
  const file=join(dir,id,name+'.png'),bytes=readFileSync(file);
  if(bytes.toString('ascii',1,4)!=='PNG'||bytes.readUInt32BE(16)!==size||bytes.readUInt32BE(20)!==size||
     bytes[24]!== (name==='height'?16:8)||sha256(bytes)!==doc.maps[name].sha256)
   throw Error('Tatami 素材尺寸、位深或校验码不匹配 '+file);
  return {name,format,bytes,hash:doc.maps[name].sha256}
 });
}
function encode(data){
 return ffmpeg(['-f','rawvideo','-pixel_format','gray','-video_size','2048x2048','-i','pipe:0',
  '-frames:v','1','-c:v','mjpeg','-q:v','3','-f','image2pipe'],data)
}

// Height derivatives wrap at both edges. Combine them with the OpenGL
// normal once, in the downward row direction of the texture array.
export function planes({basecolor,normal,height,roughness,ao},slot,occ,size=1024){
 const area=size*size;
 const out=Buffer.alloc(4*area),color=slot>=4?Buffer.alloc(4*area):null;
 const scale=[4.04,1.23,1,3,1.95,1.4][slot];
 const relief=.004*size/(2*scale*65535);
 const row=2*size,low=2*area;
 const H=(x,y)=>height.readUInt16LE(2*(((y+size)%size)*size+(x+size)%size));
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const p=y*size+x,i=y*row+x,j=p*3;
  const r=basecolor[j],g=basecolor[j+1],b=basecolor[j+2];
  out[i]=(54*r+183*g+19*b+128)>>8;
  out[i+size]=clamp(normal[j]+127.5*relief*(H(x-1,y)-H(x+1,y)));
  out[i+low]=clamp(255-normal[j+1]+127.5*relief*(H(x,y-1)-H(x,y+1)));
  out[i+low+size]=roughness[p];
  if(color){
   color[i]=r;color[i+size]=g;color[i+low]=b;color[i+low+size]=ao[p]
  }else occ[i+(slot%2)*size+(slot>>1)*low]=ao[p]
 }
 return {out,color}
}

function decodeMaps(maps){
 const raw={};
 for(const {name,format,bytes} of maps){
  const data=ffmpeg(['-i','pipe:0','-pix_fmt',format,'-f','rawvideo'],bytes);
  if(data.length!==area*(format==='rgb24'?3:format==='gray'?1:2))throw Error('Tatami 解码失败 '+name);
  raw[name]=data
 }
 return raw
}

// Two RGBA layers per bark type. The full 16-bit source contributes to
// tangent slopes before quantization. Keep relief for the woody silhouette
// and parallax, and AO separate from both sRGB pigment and direct light.
export function barkPlanes({basecolor,normal,height,roughness,ao},size=1024){
 const out=Buffer.alloc(4*size*size),color=Buffer.alloc(out.length);
 const row=2*size,low=row*size,relief=.008*size/(2*65535);
 const H=(x,y)=>height.readUInt16LE(2*(((y+size)%size)*size+(x+size)%size));
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const p=y*size+x,i=y*row+x,j=3*p;
  out[i]=clamp(H(x,y)/257);
  out[i+size]=clamp(normal[j]+127.5*relief*(H(x-1,y)-H(x+1,y)));
  out[i+low]=clamp(255-normal[j+1]+127.5*relief*(H(x,y-1)-H(x,y+1)));
  out[i+low+size]=roughness[p];
  color[i]=basecolor[j];color[i+size]=basecolor[j+1];
  color[i+low]=basecolor[j+2];color[i+low+size]=ao[p]
 }
 return [out,color]
}

function sourceDir(){
 return resolve(process.env.CAU_PBR_DIR||join(root,'../campus-pbr'))
}

function cachedAtlases(dest,stampName,inputs,ids,pack){
 const files=ids.map(id=>id+'.jpg'),stamp=join(dest,stampName+'-cache.json');
 const key=sha256(readFileSync(import.meta.filename))+inputs.flat().map(m=>m.hash).join('');
 if(existsSync(stamp)){
  const cache=JSON.parse(readFileSync(stamp,'utf8'));
  if(cache.key===key&&files.every((file,i)=>existsSync(join(dest,file))&&sha256(readFileSync(join(dest,file)))===cache.hashes[i]))
   return files
 }
 const packed=pack();
 files.forEach((name,i)=>writeAtomic(join(dest,name),packed[i]));
 writeAtomic(stamp,Buffer.from(JSON.stringify({key,hashes:packed.map(sha256)})));
 console.log('Tatami ·',stampName,inputs.length,'套 1024²，已打包',packed.reduce((n,b)=>n+b.length,0),'字节');
 return files
}

const present=(dir,names)=>names.some(id=>existsSync(join(dir,id,'source.json')));
export function prepareBark(dest){
 const dir=sourceDir();
 if(process.env.CAU_PBR_DIR==='off'||!present(dir,barkNames))return [];
 const inputs=barkNames.map(id=>readMaps(dir,id));
 return cachedAtlases(dest,'bark',inputs,barkIds,()=>
  inputs.flatMap(maps=>barkPlanes(decodeMaps(maps)).map(encode)))
}

export function prepareTatami(dest){
 const dir=sourceDir();
 if(process.env.CAU_PBR_DIR==='off'||(!process.env.CAU_PBR_DIR&&!existsSync(dir)))return null;
 if(!present(dir,materials)&&present(dir,barkNames))return null;
 const inputs=materials.map(id=>readMaps(dir,id));
 return cachedAtlases(dest,'tatami',inputs,tatamiIds,()=>{
  const occ=Buffer.alloc(4*area),packed=[];
  for(const [slot,maps] of inputs.entries()){
   const {out,color}=planes(decodeMaps(maps),slot,occ);
   packed[slot]=encode(out);
   if(color)packed[slot+3]=encode(color)
  }
  packed[6]=encode(occ);
  return packed
 })
}
