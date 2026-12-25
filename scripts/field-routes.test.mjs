// bun test scripts/field-routes.test.mjs
import {test} from 'bun:test';
import assert from 'node:assert/strict';
import {build} from '../grade/site.mjs';
import {navigation} from '../grade/nav.mjs';
import {fieldRoutes} from '../seasons/fieldRoutes.mjs';
import {labelSlots} from '../seasons/labels.mjs';
import {atBend,eastPath,westPath,forkPath,fencePath,gardenIn,gardenOut,nightCircuit} from '../grade/lanternWalkPlan.mjs';
import {avenueLevel,avenueStairs,avenueBridge,avenueBelow,avenueMap,avenueStep} from '../grade/outerAvenuePlan.mjs';
import {altitude} from '../grade/relief.mjs';

const prefix=/^(?:25 校园\/(?:主楼西园|老图书馆后街|学源步道|老校门|图书馆北路|沿河路|沿河车场|学清路)|22 北门\/(?:水院东侧|内闸|家属区步道|41 号楼|社区告示栏|西岗亭|石板房南路)) · /;
const triangles=new Map(),bad=new Map();
function mesh({name,position:p,index}){
 if(!prefix.test(name))return;
 triangles.set(name,(triangles.get(name)||0)+index.length/3);
 for(let i=0;i<index.length;i+=3){
  const a=index[i]*3,b=index[i+1]*3,c=index[i+2]*3;
  const u=p[b]-p[a],v=p[b+1]-p[a+1],w=p[b+2]-p[a+2];
  const x=p[c]-p[a],y=p[c+1]-p[a+1],z=p[c+2]-p[a+2];
  const area=(v*z-w*y)**2+(w*x-u*z)**2+(u*y-v*x)**2;
  if(!(area>1e-19&&Number.isFinite(area)))bad.set(name,(bad.get(name)||0)+1)
 }
}
const data=build({webLOD:true,filteredJoints:true,emit:mesh});
const nav=navigation(data);
const stations=[['existing']],field=fieldRoutes(stations);
const distance=([x,z],[u,v])=>Math.hypot(x-u,z-v);
const copy=p=>p.deck?Object.assign([...p],{deck:true}):[...p];
const first=id=>field.pose(id)??[stations[id][2][0],stations[id][2][2]];
const end=new Map(field.targets);

test('walks are appended and route shortcuts identify the same camera and light',()=>{
 assert.deepEqual(stations[0],['existing']);
 assert.equal(field.has(0),false);
 assert.deepEqual(field.groups.flatMap(([,ids])=>ids),stations.slice(1).map((_,i)=>i+2));
 assert.equal(new Set(field.starts.map(([k])=>k)).size,field.trips.length);
 assert.deepEqual(field.starts,field.trips.map(([key,,settings])=>[key,settings]));
 for(const [key,[id,season,time,weather,mode]] of field.starts){
  assert(field.has(id)&&end.has(id),key);
  assert([season,time,weather,mode].every(Number.isInteger),key)
 }
 assert.deepEqual(first(new Map(field.starts).get('loop')[0]),nightCircuit[0]);
 assert.equal(stations.length-1,end.size)
});

test('new batches have finite, non-degenerate triangles and a complete sign sheet',()=>{
 assert(triangles.size>28);
 assert.deepEqual([...bad],[]);
 assert.deepEqual(data.surface.missing,[]);
 const names=new Set(data.signs.map(s=>s.text));
 for(const word of ['校友之家','你我的农大','共同的家园','CEM','COLLEGE OF ECONOMICS AND MANAGEMENT','味多美','酒美汇','水利与智能工程学院'])
  assert(names.has(word),word);
 const slots=labelSlots(data.signs);
 assert.equal(slots.length,data.signs.length);
 for(const {row,col,dw,dh} of slots)assert(row>=0&&col>=0&&row+dh<=4096&&col+dw<=4096&&dh>=82)
});

test('search markers have open approaches and the garden links clear the trunks',()=>{
 const unique=new Map(field.forecourts);
 assert.equal(unique.size,field.forecourts.length);
 for(const [name,[x,z,tilt]] of unique){
  const pins=data.layout.pins.filter(([label])=>label===name);
  assert.equal(pins.length,1,name);
  const [,u,v,a,b]=pins[0];
  assert([x,z,tilt,u,v,a,b].every(Number.isFinite),name);
  assert(nav.open(x,z)&&nav.open(a,b),name)
 }
 for(const curve of [eastPath,westPath,forkPath,fencePath,gardenIn,gardenOut])
  for(let j=0;j<=100;j++)assert(nav.open(...atBend(curve,j/100),.388),'garden centre '+atBend(curve,j/100))
});

function walk(id,a,b){
 const label=stations[id][0];
 const p=copy(a);
 const planned=field.course(id,nav,p,b);
 const custom=field.pose(id)===undefined||id===new Map(field.starts).get('streetnight')[0];
 if(custom)assert(planned?.length,label+' missing guided route');
 const path=planned??nav.route(p,b);
 assert(path?.length&&distance(path.at(-1),b)<.06,label+' unreachable');
 assert(p.deck||nav.open(...p),label+' start blocked');
 assert(b.deck||nav.open(...b),label+' goal blocked');
 let height=nav.footHeight(p),total=0;
 for(const [i,q] of path.entries()){
  if(!p.deck&&!q.deck)assert(nav.clear(p,q,.286),label+' blocked '+p+' → '+q);
  const gaze=field.gaze(id,path.slice(i),p);
  if(gaze)assert(gaze.length===2&&gaze.every(Number.isFinite),label+' bad camera');
  const d=distance(p,q),steps=Math.max(1,Math.ceil(d/.072));
  total+=d;
  const dx=(q[0]-p[0])/steps,dz=(q[1]-p[1])/steps;
  for(let j=0;j<steps;j++){
   nav.move(p,dx,dz);
   const y=nav.footHeight(p);
   assert(Number.isFinite(y)&&Math.abs(y-height)<.21,label+' height '+p);
   height=y
  }
  assert(distance(p,q)<.025&&!!p.deck===!!q.deck,label+' missed '+q)
 }
 return total
}
test('walk every camera route both ways, including the return path to the gym',()=>{
 const loop=new Map(field.starts).get('loop')[0];
 for(const [id,b] of field.targets){
  const a=first(id),out=walk(id,a,b),back=walk(id,b,a);
  assert(Math.abs(out-back)<Math.max(1.2,out*.025),stations[id][0]);
  if(id===loop)assert(out>1400&&out<1550,'gym path detour '+out)
 }
},30000);

test('the continuing pavement at the northern crossroads has an accessible landing',()=>{
 const x=-505.67;
 assert(nav.clear([x,-274],[x,-419],.32));
 assert(!nav.open(x+4,-295)&&!nav.open(x-5,-295));
 for(const [u,v] of [[-478.75,-380.19],[-465.62,-426.42],[-551,-391.74]]){
  const road=nav.landing(u,v);
  assert(road&&nav.open(...road)&&distance([u,v],road)<80)
 }
});
test('all four stairs, both sidewalks and the gate under the span stay distinct',()=>{
 const {east,z,deck}=avenueBridge;
 const goal=avenueBelow(east,122.1);
 assert(goal.deck&&nav.open(...goal));
 assert(!avenueMap(...goal));
 assert(avenueMap(east,z).deck);
 assert.equal(avenueLevel(east,122.1),deck);
 assert(Math.abs(nav.footHeight(goal)-altitude(...goal)-deck)<1e-6);
 assert(nav.footHeight([...goal])<nav.footHeight(goal)-5);
 for(const {entry,x,dir,head} of avenueStairs){
  const p=[...entry];
  assert(nav.open(...p));
  const d=Math.abs(head-entry[1]),n=Math.ceil(d/.064);
  for(let j=0;j<n;j++)nav.move(p,0,-dir*d/n);
  assert(p.deck&&distance(p,[x,head])<.01);
  assert(Math.abs(avenueLevel(...p)-deck)<.001);
  for(let j=0;j<n;j++)nav.move(p,0,dir*d/n);
  assert(!p.deck&&distance(p,entry)<.01)
 }
 const ground=[east,122.1];
 assert.equal(avenueStep(ground,.075,0),false);
 assert(!ground.deck)
});
