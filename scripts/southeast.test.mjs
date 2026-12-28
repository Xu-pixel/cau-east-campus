import {test} from 'bun:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {createParking} from '../seasons/parking.mjs';
import {releaseLayout as data} from './release-layout.mjs';
import {navigation} from '../grade/nav.mjs';
import {altitude} from '../grade/relief.mjs';
import {minzhu,parkingAprons,bayRows,lotHeight,bayWidth,bayDepth} from '../grade/southeastPlan.mjs';
import {makeWalkMesh} from '../grade/walkMesh.mjs';
import {withRideParking} from '../seasons/rideCourse.mjs';
import {parkingSpaces,parkingBounds} from '../seasons/parkingPlan.mjs';
import {mapPins} from '../seasons/placeSearch.mjs';
import grid from '../assets/walk-grid.json' with {type:'json'};
import overview from '../seasons/overview.json' with {type:'json'};

const map=makeWalkMesh(grid),nav=navigation(withRideParking(data));
const inside=([l,n,r,b],x,z)=>x>=l&&x<=r&&z>=n&&z<=b;

// Test manual motion, not just two reachable endpoints. A path around the
// building or a fallback to grass in a seam must not count as a crossing.
function traverse(a,b,stepLimit=.16){
 assert(nav.clear(a,b,.366),'blocked '+a+' to '+b);
 const count=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])*10);
 const p=a.slice(),step=b.map((v,j)=>(v-a[j])/count);
 for(let i=0;i<count;i++){
  const h=nav.height(...p);
  nav.move(p,...step);
  assert(Math.abs(nav.height(...p)-h)<stepLimit,'step at '+p);
  assert(Number.isFinite(data.surface.sample(...p)),'uncovered surface at '+p);
  assert(map.has(p),'missing from walk grid at '+p)
 }
 assert(Math.hypot(b[0]-p[0],b[1]-p[1])<.001,'stopped at '+p)
}

test('Minzhu crossing connects the avenue and the east lane without opening up either wing',()=>{
 const {west,east,z,half}=minzhu,mid=(west+east)/2;
 for(const d of [-1.15,0,1.15]){
  const a=[-55,z+d],b=[0,z+d];
  traverse(a,b);traverse(b,a)
 }
 for(const [a,b] of [[[-55,z],[0,z]],[[0,z],[-55,z]]]){
  assert.deepEqual(nav.route(a,b),[b]);
  assert.deepEqual(map.route(a,b),[b])
 }
 for(const layout of [data.layout,overview]){
  assert(!layout.buildings.some(box=>inside(box,mid,z)));
  for(const side of [-1,1]){
   const v=z+side*(half+2);
   assert(layout.buildings.some(box=>inside(box,mid,v)));
   assert(!nav.open(mid,v)&&!map.has([mid,v]))
  }
 }
});

test('Southeast car bays face clear graded aisles, away from the two east courts',()=>{
 const cars=parkingSpaces.filter(p=>p.area==='southeast');
 assert(cars.length>0);
 const occupied=new Set();
 for(const p of cars){
  const {x,z}=p,[l,n,r,b]=parkingBounds(p);
  assert(parkingAprons.some(q=>inside(q,l,n)&&inside(q,r,b)&&q[2]<-55));
  const row=bayRows.find(([u,v,k])=>x===u&&z>=v&&z<v+k*bayWidth);
  assert(row,'unmarked bay '+[x,z]);
  const [u,v]=row,slot=Math.floor((z-v)/bayWidth);
  assert(l>=u-bayDepth/2&&r<=u+bayDepth/2&&n>=v+slot*bayWidth&&b<=v+(slot+1)*bayWidth);
  occupied.add([u,v,slot].join('/'));
  assert(!nav.open(x,z)&&!map.has([x,z]));
  assert(Math.abs(nav.height(x,z)-altitude(x,z)-lotHeight)<.02)
 }
 assert.equal(occupied.size,cars.length);
 for(const x of [-148.76,-129.02,-108.85,-88.68]){
  const a=[x,417.6],b=[x,x< -120?355.6:388.1];
  traverse(a,b,.03);traverse(b,a,.03)
 }
 traverse([-55,387.8],[-164,387.8]);
 traverse([-55,410.17],[-88.68,410.17]);
 for(const x of [35,119])assert(overview.courts.some(q=>inside(q,x,300)))
});

test('The cars across the first aisle stay detailed within a tier-specific instance limit',()=>{
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(),matrix=new T.Matrix4();
 const lot=parkingSpaces.filter(p=>p.area==='southeast');
 const parking=createParking({T,scene,cam},nav);
 function detailed(x,z,quality){
  parking.update({x,z,y:nav.height(x,z)+1.67,quality});
  const seen=[];
  for(const mesh of scene.children[0].children){
   if(mesh.name.endsWith('/far')||mesh.name.endsWith('/contact'))continue;
   for(let i=0;i<mesh.count;i++){
    mesh.getMatrixAt(i,matrix);
    const u=matrix.elements[12],v=matrix.elements[14];
    const car=lot.find(p=>Math.hypot(p.x-u,p.z-v)<.001);
    if(car)seen.push(car)
   }
  }
  assert(parking.stats.triangles<40000&&parking.stats.calls<=12);
  return seen
 }
 try{
  for(const quality of [1,2,3]){
   const limit=quality+1;
   const atGate=detailed(-73.52,409.91,quality);
   assert(atGate.some(p=>p.x===-82.38&&p.z>405));
   assert(atGate.length<=limit);
   const cluster=detailed(-148.76,372.6,quality);
   assert.equal(cluster.length,limit);
   assert.deepEqual(detailed(-148.65,372.6,quality),cluster)
  }
  assert.equal(detailed(-148.76,372.6,0).length,0)
 }finally{parking.dispose()}
});

test('Routes from Southeast Gate still reach landmarks on both sides of the avenue',()=>{
 const origin=[-54.99,415],pins=mapPins(data.layout);
 traverse(origin,[-54.99,292]);
 for(const name of ['一号公寓','人发学院','兴农园','主楼','体育馆','第一教学楼','国际学院']){
  const p=pins.find(t=>t[0]===name).slice(3,5);
  assert(nav.open(...p)&&nav.route(origin,p).length,name);
  assert(map.has(p)&&map.route(origin,p)?.length,name)
 }
});
