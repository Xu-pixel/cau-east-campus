// Static downward shadow projectors for street luminaires. Rebuild from the
// current surveyed meshes, after terrain displacement. The red channel is the
// asphalt scan. The unused green channel holds integer data (base mip only).
// This keeps the WebGL fragment stage within 16 texture units.
import {lampLayout,meta,records,isLampMap,checkLampMap} from './lampLayout.mjs';
const {grid,cell,bucket,stride,coord,vertical,reach,minSide,maxSide,version}=lampLayout;
const {min,max,ceil,floor,round,abs}=Math;
const NEAR=.12;
export function streetFixtures({info}){
 return info.filter(([,y,,power])=>y>3.1&&power>.48)
}

// Each 8 m cell points to a compact variable-length list. Exact circle-to-
// rectangle distance covers every possible receiver, including cell corners.
// Use quantised centres, as seen by the shaders, to avoid boundary seams.
function indexLight(bins,id,x,z){
 const mask=grid-1;
 for(let j=floor((z-reach)/cell);j<=floor((z+reach)/cell);j++){
  const dz=max(0,j*cell-z,z-(j+1)*cell);
  for(let i=floor((x-reach)/cell);i<=floor((x+reach)/cell);i++){
   const dx=max(0,i*cell-x,x-(i+1)*cell);
   if(dx*dx+dz*dz>=reach*reach)continue;
   const k=(j&mask)*grid+(i&mask);
   (bins[k]??=[]).push(id)
  }
 }
}
function source(q){
 const v=round(q*coord);
 if(!Number.isFinite(v)||v< -8388608||v>8388607)throw RangeError('路灯坐标超出定点格式');
 return v
}
function projectionSide(width,used,count){
 for(let side=maxSide;side>=minSide;side--){
  const rows=ceil(count/floor(width/side));
  if((width-rows*side)*width>=used)return side
 }
 throw RangeError('路灯阴影图集空间不足，请调整纹理布局。需要投影 '+count+' 盏')
}

// Perspective-correct reciprocal depth, clipped to a single tile. The light
// looks down, X and Z increase across the atlas. Full cone tangent is 4.4.
function projector(bytes,width,origin,side,light){
 const [lx,ly,lz]=light;
 const focal=side/4.4,mid=side*.5-.5;
 function raster(ax,ay,az,bx,by,bz,cx,cy,cz){
  const ia=1/ay,ib=1/by,ic=1/cy;
  ax=mid+ax*focal*ia;az=mid+az*focal*ia;
  bx=mid+bx*focal*ib;bz=mid+bz*focal*ib;
  cx=mid+cx*focal*ic;cz=mid+cz*focal*ic;
  const l=max(0,ceil(min(ax,bx,cx))),r=min(side-1,floor(max(ax,bx,cx)));
  const n=max(0,ceil(min(az,bz,cz))),s=min(side-1,floor(max(az,bz,cz)));
  if(l>r||n>s)return;
  const den=(bx-ax)*(cz-az)-(cx-ax)*(bz-az);
  if(abs(den)<1e-7)return;
  const du=(cz-az)/den,dv=(az-bz)/den,eu=(ax-cx)/den,ev=(bx-ax)/den;
  for(let z=n;z<=s;z++){
   let u=(l-ax)*du+(z-az)*eu,v=(l-ax)*dv+(z-az)*ev;
   let index=2*(origin+z*width+l)+1;
   for(let x=l;x<=r;x++,index+=2,u+=du,v+=dv){
    if(u<0||v<0||u+v>1)continue;
    const depth=round(16/(ia+u*(ib-ia)+v*(ic-ia)));
    if(depth<bytes[index])bytes[index]=depth
   }
  }
 }
 // Clip only the triangles that actually cross the lens (e.g. tree trunks).
 function clipped(x,y,z,X,Y,Z,a,b,c){
  const p=[[x,y,z],[X,Y,Z],[a,b,c]],out=[];
  let u=p[2];
  for(const v of p){
   if((u[1]>NEAR)!==(v[1]>NEAR)){
    const f=(NEAR-u[1])/(v[1]-u[1]);
    out.push([u[0]+f*(v[0]-u[0]),NEAR,u[2]+f*(v[2]-u[2])])
   }
   if(v[1]>NEAR)out.push(v);
   u=v
  }
  for(let i=2;i<out.length;i++)raster(...out[0],...out[i-1],...out[i])
 }
 return ({geometry:g})=>{
  const xyz=g.attributes.position.array,tint=g.attributes.tint.array,idx=g.index.array;
  for(let i=0;i<idx.length;i+=3){
   const k=tint[4*idx[i]+3];
   // Exclude transparent leaf quads, emissions and wire mesh. The solid
   // trunk, substantial limbs, railings and planted beds remain occluders.
   if(k===9||k===11||k===22||k===30||k===36||k===37||k===39||k===65||k===66||k===98)continue;
   const a=3*idx[i],b=3*idx[i+1],c=3*idx[i+2];
   const ay=ly-xyz[a+1],by=ly-xyz[b+1],cy=ly-xyz[c+1];
   const reach=min(15,max(ay,by,cy)*2.2);
   if(reach<NEAR*2.2||min(ay,by,cy)>15)continue;
   const ax=xyz[a]-lx,bx=xyz[b]-lx,cx=xyz[c]-lx;
   if(min(ax,bx,cx)>reach||max(ax,bx,cx)<-reach)continue;
   const az=xyz[a+2]-lz,bz=xyz[b+2]-lz,cz=xyz[c+2]-lz;
   if(min(az,bz,cz)>reach||max(az,bz,cz)<-reach)continue;
   if(min(ay,by,cy)<=NEAR)clipped(ax,ay,az,bx,by,bz,cx,cy,cz);
   else raster(ax,ay,az,bx,by,bz,cx,cy,cz)
  }
 }
}
export function bakeLamps(tex,data,parts){
 const lights=streetFixtures(data),{width,data:bytes}=tex.image;
 if(width<lampLayout.width)throw Error('Street light atlas too small');
 if(width!==lampLayout.width||bytes.length!==width*width*2)throw Error('Invalid lamp texture dimensions');
 const bins=new Array(grid*grid),points=[];
 for(const [id,[x,y,z,watt,arm=0]] of lights.entries()){
  const u=source(x),v=source(z),h=round(y*vertical);
  if(!Number.isFinite(h)||h<0||h>65535)throw RangeError('路灯高度超出定点格式');
  points.push([u/coord,h/vertical,v/coord,watt,arm]);
  indexLight(bins,id,u/coord,v/coord)
 }
 const lists=records+stride*lights.length;
 const used=bins.reduce((n,ids)=>n+2*ids.length,lists);
 // Grow across the full texture width before reducing depth resolution.
 // At 163 surveyed lamps, this gives 72² per light, up from 71².
 const side=projectionSide(width,used,lights.length),columns=floor(width/side);
 const put=(i,n)=>bytes[2*i+1]=n;
 const word=(i,n)=>{put(i,n>>>8);put(i+1,n)};
 const tri=(i,n)=>{put(i,n>>>16);word(i+1,n)};
 for(let i=0;i<width*width;i++)put(i,i<used?0:255);
 put(meta,76);put(meta+1,80);put(meta+2,66);put(meta+3,version);
 put(meta+4,side);word(meta+5,lights.length);tri(meta+7,used);
 let cursor=lists;
 bins.forEach((ids,k)=>{
  const q=k*bucket;
  word(q,ids.length);tri(q+2,cursor);
  for(const id of ids){word(cursor,id);cursor+=2}
 });
 for(const [id,light] of points.entries()){
  const [x,y,z,power,arm]=light;
  const offset=records+id*stride,col=id%columns,row=floor(id/columns);
  tri(offset,x*coord+8388608);tri(offset+3,z*coord+8388608);
  word(offset+6,y*vertical);
  put(offset+8,min(255,round(power*128)));put(offset+9,arm);
  put(offset+10,col);put(offset+11,row);
  const origin=(width-side*(1+row))*width+side*col;
  const draw=projector(bytes,width,origin,side,light);
  for(const obj of parts){
   if(!obj.castShadow||obj.userData.snow||obj.userData.cover||obj.userData.land)continue;
   const {min:l,max:h}=obj.geometry.boundingBox;
   if(l.x>x+reach||h.x<x-reach||l.z>z+reach||h.z<z-reach||l.y>y-NEAR||h.y<y-reach)continue;
   draw(obj)
  }
 }
 tex.needsUpdate=true;
 return lights.length
}

// An older public stream may still supply the previous 6-slot grid. Its
// green plane is never decoded with the new ABI. Regenerate once from the
// same geometry that is about to render. The detailed material can reuse
// that plane while retaining the independent asphalt scan in red.
export function prepareLampMap(map,data,parts,previous){
 if(isLampMap(map))return map;
 const {width,height,data:bytes}=map.image;
 if(width!==lampLayout.width||height!==width||bytes.length!==2*width*width)
  throw Error('路灯阴影图集尺寸不符');
 if(previous){
  const green=checkLampMap(previous).image.data;
  for(let i=1;i<bytes.length;i+=2)bytes[i]=green[i];
  map.needsUpdate=true
 }else bakeLamps(map,data,parts);
 return checkLampMap(map)
}
