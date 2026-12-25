// Recover the actual top of the planted soil. The navigation surface index
// deliberately omits grass, and a raised lawn can sit above a paved slab.
import {altitude} from '../grade/relief.mjs';

const {floor,min,max,abs,sin,cos,sqrt,PI}=Math;
const key=(i,j)=>i+4096*j,cell=8;
const at=(x,z)=>key(floor(x/cell),floor(z/cell));
function append(map,k,v){
 const row=map.get(k);
 if(row)row.push(v);else map.set(k,[v])
}
function span(map,x,z,r,b,v){
 for(let j=floor(z/cell);j<=floor(b/cell);j++)
  for(let i=floor(x/cell);i<=floor(r/cell);i++)append(map,key(i,j),v)
}

function plantedFaces(meshes){
 const tiles=new Map();
 let count=0;
 for(const m of meshes){
  const zone=m.userData?.zone;
  if(![7,8,20,22,25,28,29].includes(zone)||m.name.includes('地被细节'))continue;
  const g=m.userData.full||m.geometry;
  if(!g?.index||!g.attributes.tint)continue;
  const p=g.attributes.position.array,k=g.attributes.tint.array,index=g.index.array;
  // Indexed meshes are partitioned by cell. Ignore drawRange, which can
  // change every frame when a distant part changes LOD.
  for(let n=0;n<index.length;n+=3){
   const id=index[n],kind=k[4*id+3],stone=kind!==8;
   // Terrain paving is already indexed by surfaceLookup. Smaller covers,
   // tree grates and isolated curbs remain in their original mesh groups.
   if(stone&&(zone===29||kind!==0&&kind!==1&&kind!==4||p[3*id+1]>5.2))continue;
   const a=3*id,b=3*index[n+1],c=3*index[n+2];
   const x=p[a],y=p[a+1],z=p[a+2],dx=p[b]-x,dz=p[b+2]-z,ex=p[c]-x,ez=p[c+2]-z;
   const det=dx*ez-dz*ex;
   // +Y normals have negative signed area in the XZ plane.
   if(det>=(stone?-.002:-.0001))continue;
   if(stone&&abs(y-altitude(x,z)-.2)>.52)continue;
   const dy=p[b+1]-y,ey=p[c+1]-y,sx=(dy*ez-ey*dz)/det,sz=(ey*dx-dy*ex)/det;
   if(abs(sx)+abs(sz)>.42)continue;
   const face={x,y,z,sx,sz,stone,a:ez/det,b:-ex/det,c:-dz/det,d:dx/det};
   span(tiles,min(x,p[b],p[c]),min(z,p[b+2],p[c+2]),max(x,p[b],p[c]),max(z,p[b+2],p[c+2]),face);
   if(!stone)count++
  }
 }
 return {tiles,count}
}
function forbidden(data){
 const map=new Map();
 function rectangle(l,t,r,b,edge=0){
  const v=[l-edge,t-edge,r+edge,b+edge];
  span(map,v[0],v[1],v[2],v[3],v)
 }
 // Some bed curbs are a single collision box around the entire lawn.
 // Keep the stems blocked and make the planted interior available.
 const beds=new Map();
 for(const bed of data.map)if(bed[4]===1)append(beds,at(bed[0],bed[1]),bed)
 for(const [l,t,r,b] of data.obstacles){
  if(r-l>.8&&b-t>.8&&beds.get(at((l+r)/2,(t+b)/2))?.some(([x,z,w,d])=>
   abs((l+r)/2-x)<.07&&abs((t+b)/2-z)<.07&&abs(r-l-w)<.12&&abs(b-t-d)<.12))continue;
  rectangle(l,t,r,b,.025)
 }
 for(const [l,t,r,b] of data.layout.courts)rectangle(l,t,r,b,.08);
 for(const [l,t,r,b] of data.layout.buildings)rectangle(l,t,r,b);
 for(const [x,z,w,d,kind] of data.map){
  if(kind===1)continue;
  rectangle(x-w/2,z-d/2,x+w/2,z+d/2,.04)
 }
 // The main track and artificial pitch are independent of the court list.
 rectangle(100,43,209,244);
 return map
}

export function coverSoil(data,meshes,nav){
 const {tiles,count}=plantedFaces(meshes),blocked=forbidden(data);
 const paving=data.surface;
 function faceAt(x,z){
  const k=at(x,z),list=tiles.get(k);
  if(!list)return null;
  const boxes=blocked.get(k);
  if(boxes)for(const b of boxes)if(x>=b[0]&&x<=b[2]&&z>=b[1]&&z<=b[3])return null;
  let best=null,y=-Infinity,cap=-Infinity;
  for(const f of list){
   const u=x-f.x,v=z-f.z;
   const a=f.a*u+f.b*v,b=f.c*u+f.d*v;
   if(a<-.000001||b<-.000001||a+b>1.000001)continue;
   const h=f.y+f.sx*u+f.sz*v;
   if(f.stone){cap=max(cap,h);continue}
   if(h>y){best=f;y=h}
  }
  if(!best||cap>=y-.009||paving.sample(x,z)>=y-.009)return null;
  return best
 }
 function patch(x,z,r){
  const f=faceAt(x,z);
  if(!f)return null;
  const y=f.y+f.sx*(x-f.x)+f.sz*(z-f.z);
  const level=altitude(x,z);
  if(y<level-.26||y>level+.39)return null;
  // Exclude unindexed thresholds, ramps and steps on walkable ground.
  // A tree pit above the actual walkway can still carry vegetation.
  if(nav.open(x,z,.08)){
   const path=nav.height(x,z);
   // Walkable neighbourhoods also include unpaved fields. There the
   // navigation fallback is below datum but above the actual low grass.
   if(path>y+.007&&!(y<level-.135&&path<level-.035&&!Number.isFinite(paving.sample(x,z))))return null
  }
  for(let j=0;j<8;j++){
   const a=j*PI/4,u=x+r*cos(a),v=z+r*sin(a);
   const edge=faceAt(u,v);
   if(!edge)return null;
   if(f===edge)continue;
   const h=edge.y+edge.sx*(u-edge.x)+edge.sz*(v-edge.z);
   if(abs(h-y-f.sx*(u-x)-f.sz*(v-z))>.012)return null
  }
  return {x,y,z,sx:f.sx,sz:f.sz,bare:y<level-.135}
 }
 return {patch,faceAt,count}
}

function sourceSeed(x,z){
 return (Math.imul(Math.round(x*100),73856093)^Math.imul(Math.round(z*100),19349663)^0x1626b541)>>>0
}
export function coverRandom(seed){
 return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
}

// Each crown owns a few uneven drifts. Locations and order are independent
// of camera heading, traversal order and quality. Cache each reached crown.
export function coverPatches(data,meshes,nav,stats={}){
 const soil=coverSoil(data,meshes,nav),stands=new Map(),lamps=new Map();
 Object.assign(stats,{faces:soil.count,trees:0,visited:0,roots:0,plots:0});
 for(const [x,z,h,r,style] of data.plants){
  if(!Number.isFinite(r)||h<1)continue;
  append(stands,at(x,z),{x,z,h,r,style,patches:null});
  stats.trees++
 }
 // The long strips between tree pits carry a few sparse tufts even
 // where the planting plan has a gap. A geometric test still applies.
 stats.beds=0;
 for(const [x,z,w,d,kind] of data.map){
  if(kind!==1||min(w,d)<.8)continue;
  const n=min(12,Math.ceil(max(w,d)/3.6));
  for(let j=0;j<n;j++){
   const s=(j+.5)/n-.5;
   const u=w>d?x+s*w:x,v=w>d?z:z+s*d;
   append(stands,at(u,v),{x:u,z:v,r:1.38,bed:true,patches:null});stats.beds++
  }
 }
 for(const light of data.info){
  const [x,y,z,p]=light;
  if(p>.24&&y>.35)append(lamps,at(x,z),light)
 }
 function lightAt(x,z){
  let best=0;
  const i=floor(x/cell),j=floor(z/cell);
  for(let v=j-1;v<=j+1;v++)for(let u=i-1;u<=i+1;u++){
   const group=lamps.get(key(u,v));if(!group)continue;
   for(const l of group){
    const d=(l[0]-x)**2+(l[2]-z)**2;
    best=max(best,l[3]*max(0,1-d/65)**2)
   }
  }
  return min(1,best)
 }
 function grow(t){
  const rand=coverRandom(sourceSeed(t.x,t.z)),patches=[];
  const ray=rand()*2*PI,spread=min(2.45,max(1,t.r*.85)),bulks=t.bed?4:8+floor(rand()*5);
  for(let j=0;j<bulks;j++){
   const a=ray+2.39996*j+.54*rand();
   const d=j<3?.3+.37*rand():.34+spread*sqrt(rand());
   const cx=t.x+cos(a)*d,cz=t.z+sin(a)*d;
   const size=.21+.53*rand(),mass=.72+.53*rand(),neighbours=5+floor(5*rand());
   const hue=rand();
   for(let m=0;m<neighbours;m++){
    const phi=rand()*PI*2,s=m===0?0:size*sqrt(rand());
    const x=cx+cos(phi)*s,z=cz+.74*sin(phi)*s;
    const leaf=rand()<(j<3?.42:.25),scale=(.6+rand()*.65)*mass;
    const theta=rand()*PI*2,shade=(.67+.36*rand())*(j<3?.75:1),rank=rand(),tone=.61*hue+.39*rand();
    const radius=scale*(leaf?.231:.21);
    const point=soil.patch(x,z,radius);
    if(!point)continue;
    patches.push({...point,scale,leaf,radius,rank,tone,shade,light:lightAt(x,z),cos:cos(theta),sin:sin(theta)})
   }
  }
  stats.visited++;stats.roots+=patches.length;
  return t.patches=patches
 }
 // The large open plots between the tree lines often have only a few
 // centimetres of stubble. Leave gaps in the straw and keep these shorter
 // than the tufts at a tree's base. Evict old cells after long bike rides.
 const plots=new Map();
 function scatter(i,j){
  const id=key(i,j);
  let points=plots.get(id);
  if(points)return points;
  const rand=coverRandom(sourceSeed(i*cell,j*cell)^0x63c1e343);
  points=[];
  for(let k=0;k<7;k++){
   const cx=(i+rand())*cell,cz=(j+rand())*cell;
   const size=.38+.84*rand(),mass=.34+.61*rand(),hue=rand(),count=4+floor(5*rand());
   // A sample on the raised garden soil is already served by its bed.
   const f=soil.faceAt(cx,cz);
   if(!f||f.y+f.sx*(cx-f.x)+f.sz*(cz-f.z)>altitude(cx,cz)-.135)continue;
   for(let q=0;q<count;q++){
    const a=rand()*PI*2,d=q?size*sqrt(rand()):0;
    const x=cx+cos(a)*d,z=cz+.73*sin(a)*d;
    const scale=mass*(.65+.48*rand())*(1-.38*d);
    const theta=rand()*PI*2,shade=.67+.39*rand(),rank=rand(),tone=.71*hue+.29*rand();
    const radius=scale*.21;
    const point=soil.patch(x,z,radius);
    if(!point?.bare)continue;
    points.push({...point,scale,field:true,leaf:false,radius,rank,tone,shade,light:lightAt(x,z),cos:cos(theta),sin:sin(theta)})
   }
  }
  if(plots.size>=144)plots.delete(plots.keys().next().value);
  plots.set(id,points);stats.plots=plots.size;
  return points
 }
 function nearby(x,z,r,visit,openLand=r){
  const d=r+3.6;
  for(let j=floor((z-d)/cell);j<=floor((z+d)/cell);j++)
   for(let i=floor((x-d)/cell);i<=floor((x+d)/cell);i++){
    // Round down the centre-to-cell distance before asking for new soil.
    const u=max(0,abs(x-(i+.5)*cell)-cell*.5),v=max(0,abs(z-(j+.5)*cell)-cell*.5);
    if(openLand>0&&u*u+v*v<(openLand+1.3)**2)for(const p of scatter(i,j))visit(p);
    const trees=stands.get(key(i,j));if(!trees)continue;
    for(const t of trees){
     if((t.x-x)**2+(t.z-z)**2>d*d)continue;
     const points=t.patches||grow(t);
     for(const p of points)visit(p)
    }
   }
 }
 return {stats,nearby,soil}
}
