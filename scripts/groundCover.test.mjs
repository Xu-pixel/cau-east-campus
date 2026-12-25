import assert from 'node:assert/strict';
import {test} from 'bun:test';
import * as T from 'three';
import {createGroundCover} from '../seasons/groundCover.mjs';
import {coverPatches,coverSoil} from '../seasons/groundCoverIndex.mjs';
import {coverShape} from '../seasons/groundCoverShape.mjs';
import {withRideParking} from '../seasons/rideCourse.mjs';
import {altitude} from '../grade/relief.mjs';

const empty=()=>-Infinity;
const nav={height:()=>0,open:()=>false};
function garden(){
 return {map:[],obstacles:[],plants:[[0,0,9,2.8,1],[2,2,8,2.5,1]],info:[[1,3,0,.7]],
  layout:{buildings:[],courts:[]},surface:{sample:empty}}
}
function plot(y=.12,dx=0,dz=0,material=8,x=0,z=0,size=9){
 const geometry=new T.BufferGeometry(),positions=[],tints=[];
 for(const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1]]){
  positions.push(x+a*size,y+size*(a*dx+b*dz),z+b*size);
  tints.push(120,140,60,material)
 }
 geometry.setIndex([0,2,1,1,2,3]);
 geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 geometry.setAttribute('tint',new T.Uint8BufferAttribute(tints,4));
 const m=new T.Mesh(geometry);m.userData.zone=29;
 return m
}
test('Root slopes follow the highest rendered garden face, including LOD changes',()=>{
 const data=garden(),land=plot(.11,.018,-.029);
 const blocks=coverSoil(data,[plot(-.17),land,plot(.9,0,0,4)],nav);
 assert.equal(blocks.count,4);
 land.geometry.setDrawRange(0,0);
 const p=blocks.patch(1,2,.18);
 assert(p&&Math.abs(p.y-.07)<1e-6);
 assert(Math.abs(p.sx-.018)<1e-6&&Math.abs(p.sz+.029)<1e-6);
 assert(!blocks.patch(8.95,2,.18));
 assert(!coverSoil(data,[plot(.7)],nav).patch(0,0,.18));
 assert(!coverSoil(data,[plot(0,.6)],nav).patch(0,0,.18))
});
test('Check the entire footprint against paving, steps, beds, structures and vehicles',()=>{
 const data=garden(),mesh=plot(.13);
 data.surface.sample=x=>x>2?.13:.02;
 data.map.push([0,0,4,4,1,.13],[1.15,0,.4,.4,3]);
 data.obstacles.push([-2,-2,2,2],[-.25,-.25,.25,.25]);
 data.layout.courts.push([-4,0,-3,2]);
 data.layout.buildings.push([-4,-2,-3,-.1]);
 const soil=coverSoil(data,[mesh],{open:()=>true,height:(x,z)=>z>2?.19:.02});
 assert(soil.patch(.6,-1,.16),'raised grass can cover lower paving');
 for(const [x,z] of [[.39,0],[0,0],[1.15,0],[1.89,-1],[3,0],[1,3],[-3.5,1],[-3.5,-1]]){
  assert(!soil.patch(x,z,.2),'outside garden at '+x+','+z)
 }
 const parked=withRideParking(garden());
 assert(parked.obstacles.length>0);
 const [l,t,r,b]=parked.obstacles[0],x=(l+r)/2,z=(t+b)/2;
 const lot=plot(altitude(x,z)+.1,0,0,8,x,z);
 assert(!coverSoil(parked,[lot],nav).faceAt(x,z));
 assert(!coverSoil(garden(),[plot(0,0,0,8,160,110)],nav).faceAt(160,110))
});
test('Physical curb stones and grates outside the navigation index block planting',()=>{
 for(const [zone,material] of [[7,1],[25,0],[8,4]]){
  const cap=plot(.036,0,0,material,1,2,.8);
  cap.userData.zone=zone;
  const soil=coverSoil(garden(),[plot(-.17),cap],nav);
  assert(!soil.patch(1,2,.19));
  assert(!soil.patch(1.94,2,.19));
  assert(soil.patch(2.1,2,.19))
 }
});
test('A walkable field can be lower than navigation datum, a physical step still blocks roots',()=>{
 const g=garden(),field=plot(-.17);
 const soil=coverSoil(g,[field],{open:()=>true,height:x=>x>0?.09:-.045});
 assert(soil.patch(-1,0,.2)?.bare);
 assert(!soil.patch(1,0,.2));
 g.surface.sample=()=>-.055;
 assert(!soil.patch(-1,0,.2))
});
test('Planting order, plot eviction and camera direction do not change the seed',()=>{
 const meshes=[plot(-.17)],data=garden(),idx=coverPatches(data,meshes,nav);
 function collect(index){
  const roots=[];
  index.nearby(0,0,6,p=>roots.push([p.x,p.y,p.z,p.scale,p.rank,p.leaf,p.tone]));
  return roots
 }
 const first=collect(idx);
 assert(first.length>50);
 for(let n=1;n<17;n++)idx.nearby(n*31,n*24,9,()=>{});
 assert(idx.stats.plots<=144);
 assert.deepEqual(collect(idx),first);
 assert.deepEqual(collect(coverPatches(data,meshes,nav)),first);
 const full=idx.stats.roots;
 collect(idx);
 assert.equal(idx.stats.roots,full)
});
test('Each folded silhouette fits its placement radius, including full winter size',()=>{
 for(const leaf of [false,true]){
  const g=coverShape(T,leaf),a=g.attributes.position;
  assert(g.isInstancedBufferGeometry);
  assert.equal(a.count,g.attributes.bladeTone.count);
  assert(g.index.array.every(x=>x<a.count));
  assert(a.array.every(Number.isFinite));
  for(let i=0;i<a.count;i++){
   const r=Math.hypot(a.getX(i),a.getZ(i));
   // Eight placement samples form an inscribed octagon around the root.
   assert((leaf?r:r*1.1*1.23)<(leaf?.231:.21)*Math.cos(Math.PI/8))
  }
  g.dispose()
 }
});
test('Cached instancing, draw budget, camera layer, seasons and teardown',()=>{
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(),data=garden();
 scene.add(plot());cam.layers.enable(18);
 const cover=createGroundCover({scene,cam,data,T},nav),{stats}=cover;
 const layers=scene.children.filter(m=>m.layers.isEnabled(21));
 assert.equal(layers.length,2);
 assert(cam.layers.isEnabled(21));
 assert(layers.every(m=>!m.layers.isEnabled(0)&&!m.castShadow&&!m.visible));
 const run=patch=>cover.update({x:1,y:1.65,z:.3,season:3,minutes:720,weather:0,quality:2,active:true,...patch});
 run({quality:0});
 assert.equal(stats.faces,0);
 run({quality:1});const low=stats.tufts;
 run({});const normal=stats.tufts,leaves=stats.leafGroups;
 assert(low>0&&normal>low&&leaves>0);
 assert.equal(stats.drawCalls,2);
 const grass=layers[0].geometry,positions=grass.attributes.socket;
 const version=positions.version,original=positions.array.slice();
 assert.equal(run({x:1.35}),false);
 assert.equal(positions.version,version);
 const before=new Map();
 for(let i=0;i<normal;i++)before.set(positions.getX(i),positions.getW(i));
 run({quality:3});assert(stats.tufts>normal);
 for(let i=0;i<stats.tufts;i++){
  const previous=before.get(positions.getX(i));
  if(previous)assert(Math.abs(positions.getW(i)/previous-1.23)<1e-6)
 }
 run({});assert.deepEqual(positions.array.subarray(0,4*normal),original.subarray(0,4*normal));
 const bright=grass.attributes.colourReach.array[0];
 run({lamp:1});assert(grass.attributes.colourReach.array[0]<bright);
 run({weather:3});assert(stats.tufts>0&&stats.tufts<normal);
 assert.equal(stats.drawCalls,1);assert.equal(stats.leafGroups,0);
 run({season:1});assert(stats.leafGroups<leaves);
 run({season:2});assert(stats.leafGroups>=leaves);
 assert.equal(grass.attributes.socket,positions);
 for(const patch of [{mode:2},{quality:0},{y:100},{x:Infinity}]){
  run({});run(patch);assert.equal(stats.drawCalls,0);assert.equal(stats.triangles,0)
 }
 cover.dispose();
 assert.equal(scene.children.length,1);
 assert(cam.layers.isEnabled(18)&&!cam.layers.isEnabled(21))
});

// This opt-in pass builds the full static campus. Check the original triangle
// stream separately to catch small stone panels absent from navigation data.
if(process.env.CAU_GROUND_COVER_SCENE==='1')test('Campus grates, small paving and the moving grass budget',async()=>{
 const {build}=await import('../grade/site.mjs');
 const {campusMeshes}=await import('../grade/visibility.mjs');
 const {navigation}=await import('../grade/nav.mjs');
 const scene=new T.Scene(),cam=new T.PerspectiveCamera();
 const {parts,emit}=campusMeshes(scene,new T.MeshBasicMaterial());
 const data=withRideParking(build({filteredJoints:true,emit})),walk=navigation(data);
 const idx=coverPatches(data,parts,walk),cells=new Map();
 const key=(u,v)=>u+4096*v;
 let count=0;
 function record(p){
  const k=key(Math.floor(p.x/2),Math.floor(p.z/2));
  if(!cells.has(k))cells.set(k,[]);
  cells.get(k).push(p);count++;
  assert(data.surface.sample(p.x,p.z)<p.y-.009);
  assert(idx.soil.patch(p.x,p.z,p.radius))
 }
 idx.nearby(0,0,1000,record,0);
 for(let i=-528;i<286;i+=40)for(let j=-432;j<460;j+=40){
  idx.nearby(i,j,29,p=>{
   if(p.field&&p.x>=i-20&&p.x<i+20&&p.z>=j-20&&p.z<j+20)record(p)
  })
 }
 assert(idx.stats.trees>1000&&idx.stats.roots>10000&&count>idx.stats.roots);
 const hard=new Set([0,1,4,5,14,23,29,42]);
 for(const m of parts){
  if([14,23].includes(m.userData.zone)||m.name.includes('地被细节'))continue;
  const g=m.userData.full||m.geometry;
  if(!g?.index||!g.attributes.tint)continue;
  const p=g.attributes.position.array,k=g.attributes.tint.array,index=g.index.array;
  for(let n=0;n<index.length;n+=3){
   const id=index[n];
   if(!hard.has(k[4*id+3]))continue;
   const a=3*id,b=3*index[n+1],c=3*index[n+2];
   const x=p[a],y=p[a+1],z=p[a+2],dx=p[b]-x,dz=p[b+2]-z,ex=p[c]-x,ez=p[c+2]-z;
   const det=dx*ez-dz*ex;
   if(det>=-.0003||y>5)continue;
   const dy=p[b+1]-y,ey=p[c+1]-y,sx=(dy*ez-ey*dz)/det,sz=(ey*dx-dy*ex)/det;
   if(Math.abs(sx)+Math.abs(sz)>.42)continue;
   const l=Math.floor(Math.min(x,p[b],p[c])/2),r=Math.floor(Math.max(x,p[b],p[c])/2);
   const t=Math.floor(Math.min(z,p[b+2],p[c+2])/2),bottom=Math.floor(Math.max(z,p[b+2],p[c+2])/2);
   for(let j=t;j<=bottom;j++)for(let i=l;i<=r;i++){
    const row=cells.get(key(i,j));
    if(!row)continue;
    for(const q of row){
     const u=q.x-x,v=q.z-z;
     const da=(ez*u-ex*v)/det,db=(dx*v-dz*u)/det;
     if(da<-.000001||db<-.000001||da+db>1.000001)continue;
     const height=y+u*sx+v*sz-q.y;
     if(height>=-.008&&height<=(q.leaf?.055:.502)*q.scale)
      assert.fail('Unexpected cover on '+m.name+' at '+q.x+', '+q.z)
    }
   }
  }
 }
 console.log({roots:idx.stats.roots,checked:count});
 const cover=createGroundCover({data,scene,T,cam},walk);
 const routes=[[-410,271],[-420,116],[-193,269],[-21,261],[-222,135],[-491,110],[-333,260],
  [-112,-366],[-206,7],[80,354],[-100,-297],[-225,130],[-355,236]];
 cover.update({x:-18.99,y:1.59,z:261.3,quality:2,active:true});
 for(const quality of [1,2,3]){
  const samples=[];
  let peak=0;
  for(const [a,z] of routes)for(let i=0;i<320;i++){
   const x=a+(i-160)*.24,y=walk.height(x,z)+1.65,t=performance.now();
   cover.update({x,z,y,season:3,weather:0,quality,active:true});
   samples.push(performance.now()-t);
   const stats=cover.stats;
   assert(stats.drawCalls<=2&&stats.plots<=144);
   assert(stats.tufts<=[0,255,620,1080][quality]&&stats.leafGroups<=[0,180,520,900][quality]);
   peak=Math.max(peak,stats.triangles)
  }
  samples.sort((a,b)=>a-b);
  const meanMs=samples.reduce((a,b)=>a+b)/samples.length;
  console.log({quality,steps:samples.length,peak,meanMs,p99Ms:samples[Math.floor(.99*samples.length)],maxMs:samples.at(-1)})
 }
 cover.dispose()
},120000);
