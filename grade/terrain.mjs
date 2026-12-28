import {packGrid,surfaceLookup} from './surfaceIndex.mjs';
import {alignSouthRoad,rampX,rampZ} from './streetProfile.mjs';
import {SX,ZAt} from './survey.mjs';
import {firstHallPlan} from './firstHallPlan.mjs';
import {secondHallPlan} from './secondHallPlan.mjs';
import {lotHeight,parkingCrossings} from './southeastPlan.mjs';
import {altitude,planeGrid,sampleKey} from './relief.mjs';
import {omitted,chunks} from './generated/roadMesh.mjs';
const {min,max,abs,floor,fround}=Math;
const {ax,az,table}=planeGrid();
// Cut every road triangle and overlapping stripe on exactly the same creases.
// Adjacent paved areas and grass are cut here too, even for tall orthographic
// views. No deformation or road lookup is performed in the render loop.
function divide(parts,nx,nz,c){
 const count=parts.length;
 for(let k=0;k<count;k++){
  const poly=parts[k],d=poly.map(p=>nx*p[0]+nz*p[2]-c);
  if(Math.min(...d)>-1e-6||Math.max(...d)<1e-6)continue;
  const a=[],b=[];
  for(let j=0;j<poly.length;j++){
   const i=(j+1)%poly.length,p=poly[j],q=poly[i],l=d[j],r=d[i];
   if(l<=1e-9)a.push(p);
   if(l>=-1e-9)b.push(p);
   if((l< -1e-9&&r>1e-9)||(l>1e-9&&r< -1e-9)){
    const t=l/(l-r),v=[p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1]),p[2]+t*(q[2]-p[2])];
    a.push(v);b.push(v)
   }
  }
  if(a.length>=3&&b.length>=3){parts[k]=a;parts.push(b)}
 }
}
// Lower only the existing kerbstones and footpath at the former court.
// Split the flares, including their side faces, before indexing the surface
// so a walking avatar and the rendered tyres follow exactly the same ramp.
function parkingKerbs(points,west,north,east,south){
 const pieces=[points];
 for(const [edge,dir,axes] of parkingCrossings){
  const d0=(north-edge)*dir,d1=(south-edge)*dir;
  if(min(d0,d1)<-.01||max(d0,d1)>1.6)continue;
  for(const x of axes){
   if(east<x-3.18||west>x+3.18)continue;
   for(const offset of [-3.18,-2.44,2.44,3.18])divide(pieces,1,0,x+offset)
  }
  return pieces.map(poly=>poly.map(([x,y,z])=>{
   if(!axes.some(center=>abs(x-center)<2.45))return [x,y,z];
   const t=max(0,min(1,(z-edge)*dir/1.59));
   return [x,min(y,-.121+(lotHeight+.121)*t),z]
  }))
 }
 return pieces
}
function cell(axis,x){let j=0;while(j+2<axis.length&&x>axis[j+1])j++;return j}
export function installGrade(){
 const extra=[],grid=new Map(),dropped=new Set();
 const key=(i,j)=>i+j*4096;
 const rows=[];
 function index(a,b,c,kind){
  const x=a[0],z=a[2],dx=b[0]-x,dz=b[2]-z,ux=c[0]-x,uz=c[2]-z;
  const det=dx*uz-dz*ux;if(abs(det)<1e-7)return;
  const row=rows.length;
  rows.push(x,z,a[1],uz/det,-ux/det,-dz/det,dx/det,b[1]-a[1],c[1]-a[1],kind);
  const r=floor(max(x,b[0],c[0])/6),s=floor(max(z,b[2],c[2])/6);
  for(let j=floor(min(z,b[2],c[2])/6);j<=s;j++)
   for(let i=floor(min(x,b[0],c[0])/6);i<=r;i++){
    const id=key(i,j);
    if(!grid.has(id))grid.set(id,[]);
    grid.get(id).push(row)
   }
 }
 // Extract only broad, horizontal source panels. Small thresholds, covers and
 // vertical details remain in their own material groups.
 function reserve(name,c,k,a,b,d,e){
  if(a[1]>.081||a[1]<-.255||abs(b[1]-a[1])>.00009||abs(d[1]-a[1])>.00009||(e&&abs(e[1]-a[1])>.00009))return false;
  if(k!==4&&k!==1&&k!==0&&k!==5&&k!==8&&k!==14&&k!==23&&k!==29&&k!==42)return false;
  if(name.startsWith('11 ')||name.startsWith('15 ')||name.startsWith('14 ')||name.startsWith('23 ')||name.startsWith('24 ')||name.startsWith('12 体育馆/西立面 · 金属五环'))return false;
  if(max(abs(b[0]-a[0]),abs(d[0]-a[0]),abs(b[2]-a[2]),abs(d[2]-a[2]))<.16)return false;
  const points=(e?[a,b,d,e]:[a,b,d]).map(p=>{
   const x=fround(p[0]),z=fround(p[2]);
   return [fround(SX(x)),fround(p[1]),fround(ZAt(x,z))]
  });
  const id=sampleKey(points.flat(),0,points.length,k);
  if(omitted.has(id)){dropped.add(id);return true}
  const size=max(...points.map(p=>max(abs(p[0]-points[0][0]),abs(p[2]-points[0][2]))));
  // Narrow curving paths use short strips to follow the centreline. They
  // are walking surfaces even when an entire segment is shorter than a slab.
  const pathStrip=name==='25 校园/西部教学区 · 弧形步道'||name==='25 校园/主楼西园 · 弧形砖径';
  if((size<2.4&&!pathStrip)||name.startsWith('25 校园/简化建筑')||name.startsWith('25 校园/南区与东区楼体'))return false;
  // Do not turn an underside of a plinth into a walking surface.
  if((points[1][0]-points[0][0])*(points[2][2]-points[0][2])>(points[1][2]-points[0][2])*(points[2][0]-points[0][0]))return false;
  extra.push([c,k,points]);return true
 }
 function finish(face,group){
  function draw(c,k,points,walk,kerb=false){
   let x=1e8,z=1e8,r=-1e8,s=-1e8;
   for(const p of points){x=min(x,p[0]);r=max(r,p[0]);z=min(z,p[2]);s=max(s,p[2])}
   const pieces=kerb&&z>359&&s<415&&x< -85&&r> -153?parkingKerbs(points,x,z,r,s):[points];
   for(const u of ax)if(u>x+.00001&&u<r-.00001)divide(pieces,1,0,u);
   for(const v of az)if(v>z+.00001&&v<s-.00001)divide(pieces,0,1,v);
   if(x<rampX[3]&&r>rampX[0]&&z<rampZ[3]&&s>rampZ[0]){
    for(const u of rampX)divide(pieces,1,0,u);
    for(const v of rampZ)divide(pieces,0,1,v);
    // Split the four mitres where the long and cross slopes meet.
    for(const i of [0,3])for(const j of [0,3]){
     const dx=rampX[i===0?1:2]-rampX[i],dz=rampZ[j===0?1:2]-rampZ[j];
     divide(pieces,dz,-dx,rampX[i]*dz-rampZ[j]*dx)
    }
   }
   for(const poly of pieces){
    let u=0,v=0;for(const p of poly){u+=p[0];v+=p[2]}
    const i=cell(ax,u/poly.length),j=cell(az,v/poly.length),out=[poly];
    if(abs(table[j][i]+table[j+1][i+1]-table[j][i+1]-table[j+1][i])>1e-7){
     const a=az[j+1]-az[j],b=ax[i+1]-ax[i];
     divide(out,a,b,ax[i+1]*a+az[j]*b)
    }
    for(const patch of out){
     const p=patch.map(([x,y,z])=>[x,y+altitude(x,z),z]);
     for(let j=1;j<p.length-1;j++){
      const a=p[0],b=p[j],d=p[j+1];
      const X=b[0]-a[0],Y=b[1]-a[1],Z=b[2]-a[2],U=d[0]-a[0],V=d[1]-a[1],W=d[2]-a[2];
      if(max(abs(X*W-Z*U),abs(X*V-Y*U),abs(Y*W-Z*V))<.0000003)continue;
      face(c,k,a,b,d);
      if(walk)index(a,b,d,k)
     }
    }
   }
  }
  group('29 地形/场地、草坪和铺地',false);
  for(let [c,k,v] of extra)draw(c,k,v,k!==8);
  extra.length=0;
  for(const name in chunks){
   group('29 地形/'+name,false);
   const bytes=typeof chunks[name]==='string'?Uint8Array.from(atob(chunks[name]),x=>x.charCodeAt(0)):chunks[name];
   const d=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
   const walk=!['步道侧壁','车道路缘立面','行人过街带','黄色缘石','车道边线','中心虚线'].includes(name);
   const kerb=['花岗岩缘石','人行道和下沉坡口','步道侧壁','车道路缘立面'].includes(name);
   let pos=0;
   while(pos<bytes.length){
    const c=d.getUint32(pos,true),k=d.getUint8(pos+4),n=d.getUint8(pos+5),p=[];
    pos+=6;
    for(let i=0;i<n;i++){
      p.push([d.getInt32(pos,true)*1e-4,d.getInt16(pos+4,true)*1e-4,d.getInt32(pos+6,true)*1e-4]);pos+=10
    }
    // The crossing in photo 18 meets the south path, just beyond the two drums.
    if(name==='行人过街带'&&p.every(([x,,z])=>x>67&&x<74&&z>48&&z<52)){
     for(const v of p)v[2]+=3.8
    }
    // The painted edge on the dormitory straight stops before the
    // rounded corner. Keep both pedestrian crossings and the stone kerb.
    if((name==='车道边线'||name==='黄色缘石')&&p.every(([x,,z])=>x>73.2&&x<76.62&&z>51.8&&z<56.4))continue;
    if(name==='中心虚线'&&p.every(([x,,z])=>x> -216&&x< -60&&Math.abs(z)<1))continue;
    if(name==='中心虚线'&&p.every(([x,,z])=>x> -157&&x< -65&&Math.abs(z+148.55)<1))continue;
    // The two teaching buildings open onto one unmarked cross street.
    if(name==='中心虚线'&&p.every(([x,,z])=>abs(x-firstHallPlan.axis)<.6&&z>307&&z<354))continue;
    if(name==='中心虚线'&&p.every(([x,,z])=>abs(x-secondHallPlan.axis)<.6&&z>307&&z<371))continue;
    if(name==='中心虚线'&&p.every(([x,,z])=>x>secondHallPlan.west-3&&x< -113&&abs(z-firstHallPlan.lane)<.6))continue;
    for(const v of p)v[2]=alignSouthRoad(v[0],v[2]);
    // The west lane uses curb paint and short white dashes only beyond the lodge.
    if(name==='中心虚线'&&p.every(([x,,z])=>x< -71&&x> -506&&abs(z-122.1)<.92))continue;
    draw(c,k,p,walk&&k!==8,kerb)
   }
  }
  return surfaceLookup({...packGrid(grid,rows),triangles:rows.length/10,recut:dropped.size,missing:[...omitted].filter(id=>!dropped.has(id))})
 }
 function lift(b){
  const p=b.position,name=b.name;
  if(name.startsWith('29 地形'))return b;
  let h=NaN;
  if(name.startsWith('11 ')&&!name.includes('院前')||name.includes('三号公寓 · '))h=.34;
  if(name.startsWith('12 体育馆/'))h=0;
  if(name.startsWith('25 校园/单栋')||name.startsWith('15 交通/三教北路 · 机柜@')){
   const v=name.split('@')[1].split(',');h=altitude(+v[0],+v[1])
  }
  if(Number.isFinite(h)){
   if(h)for(let i=1;i<p.length;i+=3)p[i]+=h
  }else for(let i=0;i<p.length;i+=3){
    const x=p[i],z=p[i+2];
    p[i+1]+=altitude(x,name.startsWith('10 西街/工学院')&&z> -16?-16:z)
  }
  return b
 }
 return {reserve,lift,finish}
}
