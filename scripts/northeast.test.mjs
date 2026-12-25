// bun test scripts/northeast.test.mjs
import {test} from 'bun:test';
import assert from 'node:assert/strict';
import {build,K} from '../grade/site.mjs';
import {partitionMesh} from '../grade/partition.mjs';
import {navigation} from '../grade/nav.mjs';
import {neWalls,neGates} from '../grade/neBoundary.mjs';
import {neViews} from '../grade/neViews.mjs';
import {northernTrail} from '../grade/northernYardPlan.mjs';
import {gateWalkRoute} from '../grade/gateWalkPlan.mjs';

const match=/^(?:23 冬季|25 校园)\/(?:东北街巷|东北校界|沿河路 · 临水|公三东路 · (?:长扶手|伸缩栅栏)|河畔 · 对岸住宅|北区家属院 · 灰砖|石板房南路 · 石基|教学区北界)/;
const groups=new Map(),errors=[],foot=[],islandLamp=[];
const bankSeam=[[83,-144.72],[107,-144.72],[164,-144.69],[232,-144.66],[315,-144.62]];
function checkGrass(b){
 const {index:I,position:p,color:C}=b;
 for(let i=0;i<I.length&&bankSeam.length;i+=3){
  if(C[4*I[i]+3]!==K.grass)continue;
  const a=I[i]*3,t=I[i+1]*3,r=I[i+2]*3;
  const u=p[t]-p[a],v=p[t+2]-p[a+2],w=p[r]-p[a],d=p[r+2]-p[a+2],det=u*d-v*w;
  if(Math.abs(det)<1e-9)continue;
  for(let j=bankSeam.length-1;j>=0;j--){
   const [x,z]=bankSeam[j],X=x-p[a],Z=z-p[a+2];
   const s=(X*d-Z*w)/det,k=(Z*u-X*v)/det;
   if(s>=0&&k>=0&&s+k<=1)bankSeam.splice(j,1)
  }
 }
}
let count=0;
function emit(b){
 if(b.name==='29 地形/场地、草坪和铺地')checkGrass(b);
 if(b.name==='22 北门/路灯和行道树'){
  for(let i=0;i<b.position.length;i+=3){
   const x=b.position[i],z=b.position[i+2];
   if(x> -110&&x< -86&&z> -316.6&&z< -316.1&&b.color[i/3*4+3]===K.metal)
    islandLamp.push([x,z])
  }
 }
 if(!match.test(b.name))return;
 const {position:p,index:I,color:C}=b,{season}=partitionMesh(b);
 const record=groups.get(b.name)??{season,kinds:new Set()};
 groups.set(b.name,record);
 for(let i=0;i<C.length;i+=4)record.kinds.add(C[i+3]);
 for(let i=0;i<I.length;i+=3){
  const a=I[i]*3,d=I[i+1]*3,e=I[i+2]*3;
  const u=p[d]-p[a],v=p[d+1]-p[a+1],w=p[d+2]-p[a+2];
  const x=p[e]-p[a],y=p[e+1]-p[a+1],z=p[e+2]-p[a+2];
  const area=Math.hypot(v*z-w*y,w*x-u*z,u*y-v*x);
  if(!(area>1e-7&&Number.isFinite(area)))errors.push([b.name,i]);
  count++
 }
 // Both ends of every solid plinth have vertices close to its axis.
 // Test after survey fitting, including the special dormitory Z grid.
 if(/灰砖短墙|石基绿栏|透空栏杆|临水围栏|长扶手/.test(b.name)){
  for(let i=0;i<C.length;i+=4)if(C[i+3]===K.stone)
   foot.push([p[i*3/4],p[i*3/4+2]])
 }
}
const data=build({filteredJoints:true,emit}),nav=navigation(data);
const distance=([x,z],[u,v])=>Math.hypot(x-u,z-v);

test('northeast spans reach their survey coordinates and seasonal layers stay separate',()=>{
 assert.deepEqual(errors,[]);
 assert.deepEqual(bankSeam,[],'a gap is visible between the riverside grass panels');
 assert.deepEqual(data.surface.missing,[]);
 assert(count>1000&&count<85000,'northeast triangles '+count);
 assert(groups.size>=11);
 for(const [name,{season,kinds}] of groups){
  assert.equal(season,name.startsWith('23 ')?1:0,name);
  assert.equal(kinds.has(K.snow),season===1,name)
 }
 for(const {id,a,b,style,radius} of neWalls){
  assert(distance(a,b)>.3&&radius>0,id);
  if(style==='existing')continue;
  for(const p of [a,b])assert(foot.some(q=>distance(p,q)<.17),id+' at '+p)
 }
 const words=new Set(data.signs.map(s=>s.text));
 for(const word of ['教学区','家属区','北区家属院','41号楼','42号楼'])assert(words.has(word),word)
});

test('all seven existing and planned openings stay navigable across their thresholds',()=>{
 assert.equal(new Set(neWalls.map(w=>w.id)).size,neWalls.length);
 assert.equal(new Set(neGates.map(g=>g.id)).size,7);
 for(const {id,a,b,center:p} of neGates){
  const u=(b[1]-a[1])/distance(a,b),v=(a[0]-b[0])/distance(a,b);
  const at=t=>[p[0]+u*t,p[1]+v*t];
  assert(nav.open(...p,.366),id);
  assert(nav.clear(at(-1.72),at(1.72),.303),id);
  assert(nav.clear(at(1.72),at(-1.72),.303),id+' return')
 }
 for(const trail of [gateWalkRoute,northernTrail]){
  for(let i=1;i<trail.length;i++)assert(nav.clear(trail[i-1],trail[i],.286),trail[i].join())
 }
 for(const [name,,,x,z] of data.layout.pins)assert(nav.open(x,z),name)
});

test('walls block a free crossing even without buildings, trees or the road mask',()=>{
 // A grass-only test could pass when the fence itself has no collision.
 // Use a fully paved empty scene, retaining only the shared wall segments.
 const [l,r,n,s]=data.bounds;
 const plain=navigation({bounds:data.bounds,map:[],obstacles:[],
  layout:{ways:[],pads:[[l,n,r,s]]}});
 for(const {id,a,b} of neWalls){
  const L=distance(a,b),x=(a[0]+b[0])/2,z=(a[1]+b[1])/2;
  const at=t=>[x+(a[1]-b[1])*t/L,z+(b[0]-a[0])*t/L];
  for(const q of [a,[x,z],b])assert(!plain.open(...q),id+' seam');
  if(L<5)continue; // short returns terminate against the building
  for(const t of [-1.07,1.07]){
   const start=at(t),end=at(-t);
   assert(plain.open(...start)&&plain.open(...end),id+' overwide');
   assert(!plain.clear(start,end),id+' tunnel');
   plain.move(start,end[0]-start[0],end[1]-start[1]);
   assert(distance(start,end)>1,id+' crossed')
  }
 }
});

test('the planting beds and gate markers leave both original footways clear',()=>{
 // Validate the lamp geometry itself. The old pole was absent from
 // the walking mask, so routing alone would miss the visual obstruction.
 assert(islandLamp.length>0);
 assert(islandLamp.every(([x,z])=>!nav.open(x,z)&&x< -103&&x> -105));
 assert(nav.clear([-94.0352,-313.8],[-94.0352,-318.2],.366));
 // Cover the actual side paths as well as the fastest centreline.
 // A pathfinder by itself would silently detour around a misplaced bed.
 const streets=[[-157.3,-215.1,-157.3,-184.5,3.73],
  [-171.5,-215.1,-142.8,-215.1,5.22],
  [-235.258357,-586.891765,-253.241238,-624.811261,3.22]];
 for(const [x,z,X,Z,w] of streets){
  const len=distance([x,z],[X,Z]);
  for(const t of [-w,0,w]){
   const u=t*(z-Z)/len,v=t*(X-x)/len;
   const a=[x+u,z+v],b=[X+u,Z+v];
   assert(nav.clear(a,b,.366),a+' to '+b);
   assert(nav.clear(b,a,.366),b+' to '+a)
  }
 }
});

function walk(name,a,b){
 const p=[...a],path=nav.route(a,b);
 assert(nav.open(...a)&&nav.open(...b)&&path.length,name+' start or destination');
 for(const q of path){
  assert(nav.clear(p,q,.286),name+' line '+p+' to '+q);
  const n=Math.ceil(distance(p,q)/.082)||1,dx=(q[0]-p[0])/n,dz=(q[1]-p[1])/n;
  for(let j=0;j<n;j++)nav.move(p,dx,dz);
  assert(distance(p,q)<.024,name+' missed '+q)
 }
 assert(distance(p,b)<.06,name+' destination')
}
test('walk every preview in both directions, including both new apartment approaches',()=>{
 assert.equal(new Set(neViews.map(([s])=>s)).size,8);
 for(const [name,eye,b] of neViews){
  assert(eye.length===7&&eye.every(Number.isFinite)&&eye[1]===1.67);
  const a=[eye[0],eye[2]];
  assert(distance(a,b)>10,name+' is too short');
  walk(name,a,b);walk(name+' return',b,a)
 }
 for(const [num,x,z] of [[41,-142.21,-243.51],[42,-46.8,-233.67]]){
  const [name,,,u,v]=data.layout.pins.find(([t])=>t===num+'号楼');
  walk(name,[u,v],[x,z]);walk(name+' return',[x,z],[u,v])
 }
},15000);
