// Offline radiosity. Bake a diffuse volume for each supported solar angle,
// season and weather. The scene contains no online services or captured frames.
import {readFileSync,existsSync,readdirSync} from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {root,writeAtomic} from './asset-lib.mjs';
import {build} from '../grade/site.mjs';
import {campusMeshes} from '../grade/visibility.mjs';
import {bakeLamps} from '../seasons/lampField.mjs';
import {voxelize} from '../seasons/voxel.mjs';
import {lightSlots,bakeRecipes,regularCount} from '../seasons/lightSlots.mjs';
import * as T from 'three';

const {sin,cos,abs,sqrt,round,floor,max,min}=Math;
const W=144,H=152,L=12,plane=W*H,count=plane*L,dirs=32;
const asset=join(root,'seasons/assets/irradiance.bin');
// Hash all geometry sources, the actual prepared mesh inputs and every recipe.
const hash=createHash('sha256');
for(const dir of ['grade','grade/generated'])for(const file of readdirSync(join(root,dir)).sort()){
 if(file.endsWith('.mjs'))hash.update(readFileSync(join(root,dir,file)))
}
for(const f of ['scripts/bake-light.mjs','seasons/lampField.mjs','seasons/lampLayout.mjs','seasons/voxel.mjs','seasons/lightSlots.mjs','seasons/daylight.mjs'])hash.update(readFileSync(join(root,f)));
const digest=hash.digest();
if(!process.argv.includes('--force')&&existsSync(asset)){
 const bytes=readFileSync(asset);
 if(bytes.subarray(8,40).equals(digest)&&bytes.readUInt32LE(40+4*(lightSlots.length+1))===bytes.length){
  console.log('复用已烘焙的 '+lightSlots.length+' 组光照');process.exit(0)
 }
}
const t=performance.now();
const {parts,emit}=campusMeshes(new T.Scene(),new T.MeshBasicMaterial());
const data=build({emit,filteredJoints:true});
const {grid,width,height,depth}=voxelize(parts);
const idx=(x,y,z)=>4*(x+width*(y+height*z));
const level=l=>.65+l*(1.06+.19*l);
const sky=new Float32Array(count*4),lamp=new Float32Array(count*3);
const trees=new Uint8Array(width*depth);
for(const [x,z,h,r,kind] of data.plants){
 if(kind===2)continue;
 const radius=r*.87;
 for(let X=max(0,floor(x+204-radius));X<=min(width-1,x+204+radius);X++)
  for(let Z=max(0,floor(z+176-radius));Z<=min(depth-1,z+176+radius);Z++){
   const a=((X-203.5-x)**2+(Z-175.5-z)**2)/(radius*radius);
   const k=X+width*Z;
   if(a<1)trees[k]=max(trees[k],round((1-a)*min(255,42*h)))
  }
}
const shade=new Float32Array(count);
const solids=[];
for(let z=0;z<depth;z++)for(let y=0;y<height;y++)for(let x=0;x<width;x++)
 if(grid[idx(x,y,z)+3])solids.push(idx(x,y,z)>>>2);
const size=width*height*depth;
const hitIndex=new Int32Array(count*dirs),hitWeight=new Float32Array(count*dirs);
const offsets=new Int32Array(count+1);
const ground=new Uint8Array(width*depth);
for(let z=0;z<depth;z++)for(let x=0;x<width;x++){
 const m=data.surface.material(x-203.5,z-175.5);
 ground[x+width*z]=m===14?89:m===8||m===28?95:139
}
// Fixed Fibonacci quadrature. Save the sparse form factors and first-hit
// indices so no rays have to be traced again when sunlight or weather changes.
const rays=Array.from({length:dirs},(_,j)=>{
 const y=(j+.5)*2/dirs-1,r=sqrt(1-y*y),a=j*2.399963;
 return [r*cos(a),y,r*sin(a)]
});
let hits=0;
for(let l=0;l<L;l++)for(let j=0;j<H;j++)for(let i=0;i<W;i++){
 const x=i*3+1.5,z=j*3+1.5,y=level(l)+2;
 const u=l*plane+j*W+i;
 offsets[u]=hits;
 let darkness=0;
 shade[u]=trees[floor(x)+width*floor(z)]/255*max(0,1.-(y-2)*.108);
 for(const [dx,dy,dz] of rays){
  let t=.96;
  for(let k=0;k<17;k++){
   const X=floor(x+dx*t),Z=floor(z+dz*t),Y=floor(y+dy*t);
   if(X<0||X>=width||Z<0||Z>=depth||Y>=height)break;
   const base=Y<2;
   const v=base?-1:idx(X,Y,Z),a=base?3:grid[v+3];
   if(a){
    const d=max(0,1-t/19);
    if(dy>0)darkness+=d*(.8+.4*dy);
    const axis=(a-1)>>1;
    const w=2.3*d*d/dirs*max(.12,abs(axis===0?dx:axis===1?dy:dz));
    if(a>=7){
     lamp[3*u]+=w*(a===8?3.82:.7);
     lamp[3*u+1]+=w*(a===8?.032:.84);
     lamp[3*u+2]+=w*(a===8?.012:.92)
    }else{
     const b=X+Z*width,amt=base?ground[b]:0;
     const diffuse=w*(axis===1?.465:.305)/(255*255);
     for(let ch=0;ch<3;ch++){
      const c=base?amt:grid[v+ch];
      sky[4*u+ch]+=diffuse*c*c
     }
     hitIndex[hits]=base?size+b:v>>>2;hitWeight[hits++]=w
    }
    break
   }
   t+=.74+.038*k
  }
 }
 sky[4*u+3]=max(.04,1-darkness*2/dirs)
}
offsets[count]=hits;
// Incident area lighting from actual fixtures, scattered by the pavement.
for(const [x,y,z,power] of data.info){
 for(let l=0;l<8;l++)for(let j=max(0,floor((z+176)/3)-4);j<=min(H-1,(z+176)/3+4);j++)
  for(let i=max(0,floor((x+204)/3)-4);i<=min(W-1,(x+204)/3+4);i++){
   const r2=(x+202.5-3*i)**2+(z+174.5-3*j)**2+(y-level(l))**2;
   const f=power*.572*max(0,1-r2/115)**2/(4+r2);
   const u=(l*plane+j*W+i)*3;
   lamp[u]+=f;lamp[u+1]+=f*.764;lamp[u+2]+=f*.497
  }
}
console.log('离线射线',dirs*count,'探针',count,'漫反射采样',hits);
const cache=new Map();
function sunshine([dx,dy,dz]){
 const key=[dx,dy,dz].join(',');
 if(cache.has(key))return cache.get(key);
 const flux=new Float32Array(count*3);
 const table=new Float32Array(size+width*depth);
 // Splat opaque voxels into a light-space depth buffer. Depth grows toward the sun.
 const inv=1/Math.hypot(dx,dz),a=dz*inv,b=-dx*inv,c=b*dy,e=-a*dy,f=1/inv;
 const w=832,map=new Float32Array(w*w).fill(-1e4);
 function depthIndex(x,y,z){
  return round(x*a+z*b+416)+w*round(x*c+z*e+y*f+416)
 }
 for(const index of solids){
  const x=index%width-width/2,z=floor(index/(width*height))-depth/2,y=floor(index/width)%height;
  const pixel=depthIndex(x,y,z),d=x*dx+y*dy+z*dz;
  map[pixel]=max(map[pixel],d)
 }
 function lit(x,y,z){
  const u=depthIndex(x,y,z),v=x*dx+y*dy+z*dz+.89;
  return (+(map[u]<v)*4+ +(map[u+1]<v)+ +(map[u-1]<v)+ +(map[u+w]<v)+ +(map[u-w]<v))*.125
 }
 for(const index of solids){
  const x=index%width-width/2,z=floor(index/(width*height))-depth/2,y=floor(index/width)%height;
  const n=grid[4*index+3];
  const cosine=(n<3?dx:n<5?dy:dz)*(n%2?1:-1);
  if(cosine>0)table[index]=cosine*lit(x,y,z)
 }
 for(let z=0;z<depth;z++)for(let x=0;x<width;x++)
  table[size+x+width*z]=dy*lit(x-width/2,2,z-depth/2);
 for(let u=0;u<count;u++){
  let r=0,g=0,b=0;
  for(let h=offsets[u];h<offsets[u+1];h++){
   const v=hitIndex[h],power=table[v]*hitWeight[h];
   if(!power)continue;
   if(v>=size){const gray=ground[v-size],lit=gray*gray*power;r+=lit;g+=lit;b+=lit}
   else{r+=grid[4*v]**2*power;g+=grid[4*v+1]**2*power;b+=grid[4*v+2]**2*power}
  }
  flux[3*u]=r/65025;flux[3*u+1]=g/65025;flux[3*u+2]=b/65025
 }
 cache.set(key,flux);
 return flux
}
const header=Buffer.alloc(40+4*(lightSlots.length+2)),chunks=[header];
header.write('CAUL');header.writeUInt16LE(1,4);header.writeUInt16LE(lightSlots.length,6);
digest.copy(header,8);
let length=header.length;
const outgoing=new Float32Array(count*3);
const output=new Uint8Array(count*4);
for(const [id,rig] of bakeRecipes.entries()){
 const [year,,weather]=lightSlots[id],canopy=[.48,.69,.42,.11][year];
 const flux=rig.altitude>0?sunshine(rig.dir):null;
 const groundScale=weather===3?1.52:weather===2?.76:1.;
 for(let u=0;u<count;u++){
  const factor=1-shade[u]*canopy;
  for(let k=0;k<3;k++){
   const diffuse=flux?flux[3*u+k]*rig.key[k]:0;
   outgoing[3*u+k]=factor*((sky[4*u+k]*rig.sky[k]+diffuse)*groundScale+lamp[3*u+k]*rig.lamp)
  }
 }
 // Short-range, low-frequency second diffuse bounce. Use the openness of
 // both probes so the filter does not bleed through occupied building cores.
 for(let u=0;u<count;u++){
  const open=sky[4*u+3],i=u%W,j=floor(u/W)%H;
  const l=i?u-1:u,r=i+1<W?u+1:u,n=j?u-W:u,s=j+1<H?u+W:u;
  const out=4*u;
  for(let k=0;k<3;k++){
   const around=outgoing[l*3+k]+outgoing[r*3+k]+outgoing[n*3+k]+outgoing[s*3+k];
   const spread=sky[4*l+3]*outgoing[l*3+k]+sky[4*r+3]*outgoing[r*3+k]+sky[4*n+3]*outgoing[n*3+k]+sky[4*s+3]*outgoing[s*3+k];
   const bounced=.808*outgoing[3*u+k]+.048*around+.097*open*spread;
   output[out+k]=min(255,round(124*sqrt(bounced))*2)
  }
  output[out+3]=min(255,4*round(63.75*open*(1-shade[u]*canopy*.48)))
 }
 header.writeUInt32LE(length,40+4*id);
 const packed=Bun.gzipSync(output,{level:3});
 length+=packed.byteLength;chunks.push(packed)
}
{
 const width=1024;
 const bytes=new Uint8Array(width*width*2);
 const n=bakeLamps({image:{width,data:bytes}},data,parts);
 const shadows=new Uint8Array(width*width);
 for(let i=0;i<shadows.length;i++)shadows[i]=bytes[2*i+1];
 header.writeUInt32LE(length,40+4*(lightSlots.length));
 const block=Bun.gzipSync(shadows,{level:6});
 chunks.push(block);length+=block.length;
 console.log(n,'盏路灯深度',width,block.length)
}
header.writeUInt32LE(length,40+4*(lightSlots.length+1));
writeAtomic(asset,Buffer.concat(chunks));
console.log('烘焙完成',regularCount,'个日历组合，合计',lightSlots.length,'组',Math.round(length/1048576)+' MiB',((performance.now()-t)/1000).toFixed(1)+'s')
