// Static downward shadow projectors for street luminaires. Rebuild from the
// current surveyed meshes, after terrain displacement. The red channel is the
// asphalt scan. The unused green channel holds integer data (base mip only).
// This keeps the WebGL fragment stage within 16 texture units.
const {min,max,ceil,floor,round,abs}=Math;
const GRID=160, HEAD=162, SIDE=12, SLOTS=6, NEAR=.12;
export function streetFixtures({info}){
 return info.filter(([x,y,z,power])=>y>3.1&&power>.48&&x>=-288&&x<352&&z>=-352&&z<288)
}

// Perspective-correct reciprocal depth, clipped to a single tile. The light
// looks down, X and Z increase across the atlas. Full cone tangent is 4.4.
function projector(bytes,width,id,light){
 const [lx,ly,lz]=light,side=floor((width-HEAD)/SIDE);
 const origin=(HEAD+side*floor(id/SIDE))*width+side*(id%SIDE);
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
 if(width<1024||lights.length>SIDE*SIDE)throw Error('Street light atlas capacity exceeded');
 const put=(i,n)=>bytes[2*i+1]=n;
 for(let j=HEAD*width*2+1;j<bytes.length;j+=2)bytes[j]=255;
 const cells=Array.from({length:GRID*GRID},()=>[]);
 for(const [id,light] of lights.entries()){
  const [x,y,z,power,arm=0]=light;
  const offset=(GRID+(id>>7))*width+8*(id%128);
  const coord=(j,q)=>{const n=round(q);put(offset+j,n>>8);put(offset+j+1,n&255)};
  coord(0,(x+288)*100);coord(2,(z+352)*100);coord(4,y*4096);
  put(offset+6,min(255,round(power*128)));put(offset+7,arm);
  const u=(x+288)/4,v=(z+352)/4;
  for(let j=max(0,floor(v-4));j<=min(159,floor(v+4));j++)
   for(let i=max(0,floor(u-4));i<=min(159,floor(u+4));i++){
    const d2=(i+.5-u)**2+(j+.5-v)**2;
    if(d2<20)cells[j*GRID+i].push({id,d2})
   }
  const draw=projector(bytes,width,id,light);
  for(const obj of parts){
   if(!obj.castShadow||obj.userData.snow||obj.userData.cover||obj.userData.land)continue;
   const {min:l,max:h}=obj.geometry.boundingBox;
   if(l.x>x+15||h.x<x-15||l.z>z+15||h.z<z-15||l.y>y-NEAR||h.y<y-15)continue;
   draw(obj)
  }
 }
 for(const [i,cell] of cells.entries()){
  const index=floor(i/GRID)*width+(i%GRID)*SLOTS;
  cell.sort((a,b)=>a.d2-b.d2);
  for(let j=0;j<SLOTS;j++)put(index+j,cell[j]?1+cell[j].id:0)
 }
 tex.needsUpdate=true;
 return lights.length
}
