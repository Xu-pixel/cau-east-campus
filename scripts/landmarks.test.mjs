// Run with bun test scripts/landmarks.test.mjs. Exercise the shipped
// geometry and navigator, including the original pre-cut road surface.
import {test} from 'bun:test';
import assert from 'node:assert/strict';
import {build} from '../grade/site.mjs';
import {closePavingGaps,plazaRuns} from '../seasons/paving.mjs';
import {navigation} from '../grade/nav.mjs';
import {icb,landingHeight} from '../grade/icbAccess.mjs';
import {altitude} from '../grade/relief.mjs';
import {firstHallPlan,firstDoor,firstForecourt,firstGaze,firstViews} from '../grade/firstHallPlan.mjs';

const meshes=new Map(),plazaBands=[],paving=[];
const data=build({webLOD:true,filteredJoints:true,plazaBands,emit(part){
 if(part.name.startsWith('29 地形/')&&part.color.some((v,i)=>i%4===3&&v===5))paving.push(part);
 if(/主楼前石雕|一教|馆前|南站|国际学院|操场东/.test(part.name))meshes.set(part.name,part)
}});
const nav=navigation(data);
const entrance=name=>data.layout.pins.find(([label])=>label===name).slice(3,5);

test('local landmark meshes have valid vertices and nonzero triangles',()=>{
 for(const token of ['主楼前石雕','一教塔楼','一教柱廊','馆前体育群雕','国际学院','南站','操场东']){
  assert([...meshes.keys()].some(key=>key.includes(token)),token)
 }
 for(const [name,{position:p,normal,color,index}] of meshes){
  assert.equal(normal.length,p.length,name);
  assert.equal(color.length,p.length/3*4,name);
  assert(p.every(Number.isFinite),name);
  for(let i=0;i<index.length;i+=3){
   const a=index[i]*3,b=index[i+1]*3,c=index[i+2]*3;
   const u=p[b]-p[a],v=p[b+1]-p[a+1],w=p[b+2]-p[a+2];
   const x=p[c]-p[a],y=p[c+1]-p[a+1],z=p[c+2]-p[a+2];
   assert(Math.hypot(v*z-w*y,w*x-u*z,u*y-v*x)>1e-10,name)
  }
 }
 assert.deepEqual(data.surface.missing,[])
});

function walk(a,b,direct=false){
 assert(nav.open(...a)&&nav.open(...b));
 const pts=direct?[b]:nav.route(a,b);
 let p=[...a],y=nav.height(...p);
 for(const q of pts){
  assert(nav.clear(p,q,.285));
  const x=q[0]-p[0],z=q[1]-p[1],n=Math.ceil(Math.hypot(x,z)/.095);
  for(let i=0;i<n;i++){
   nav.move(p,x/n,z/n);
   const level=nav.height(...p);
   assert(Math.abs(y-level)<.202,'step at '+p);
   y=level
  }
 }
 assert(Math.hypot(p[0]-b[0],p[1]-b[1])<.04,'arrival at '+b)
}

test('BLD-02 first hall approach, covered entry and the two independent school entrances',()=>{
 const {axis:x,north,south,west,east,lane}=firstHallPlan;
 const a=entrance('第一教学楼'),b=entrance('第二教学楼');
 assert(data.layout.buildings.some(([l,n,r,f])=>Math.hypot(l-west,n-north,r-east,f-south)<.002));
 assert(Math.hypot(a[0]-firstDoor[0],a[1]-firstDoor[1])<.002);
 assert(b[0]<west&&nav.open(...b));
 const court=firstForecourt.slice(0,2);
 assert.deepEqual(nav.landing(...court),court);
 for(const [, ,pose] of firstViews){
  const p=[pose[0],pose[2]];
  assert.deepEqual(nav.spawn(...p),p);
  const path=nav.route(p,a),[yaw,pitch]=firstGaze(path,p);
  assert(Math.abs(p[0]+Math.tan(yaw)*(p[1]-south-1.42)-x)<.05,'centre entry stays in view');
  assert(pitch>0&&pitch<.25);
  assert.equal(firstGaze([p],a),null,'return trip follows the path');
  walk(p,a)
 }
 assert.equal(firstGaze([b],a),null);
 assert(Math.abs(firstGaze([a],a)[0])<.001);
 // Between the drums from the main hall. Cross the road and walk beneath the canopy.
 walk([x,355.8],a,true);walk(a,[x,355.8],true);
 assert(a[1]>south+5.5&&a[1]<lane-4.164,'stop between the pillars and curb');
 walk(a,[x,south+2.28],true);
 const flank=[x-5.03,south+2.28];
 walk(flank,[x+5.03,south+2.28],true);
 assert(!nav.clear(a,[x,south-1]));
 for(const d of [-1,1]){
  assert(!nav.open(x+d*1.2675,south+3.836),'column');
  assert(!nav.open(x+d*5.846,south+4.235),'planter')
 }
 const behindMain=[-223.31,322.74];
 walk(behindMain,a);walk(behindMain,b);walk(a,b);
 walk(entrance('主楼'),a);
 walk([west,lane],[east,lane],true)
});

test('pending dining locations leave the ICB approach unmarked and passable',()=>{
 const dining=/风味餐厅|公寓四食堂/;
 assert(!data.signs.some(({text})=>dining.test(text)));
 assert(!data.layout.pins.some(([name])=>dining.test(name)));
 const gate=entrance('国际学院');
 assert(Math.hypot(gate[0]-206.62,gate[1]-262.03)<.001);
 // A guessed two-storey extension once blocked this strip beside residence 2.
 assert(!data.layout.buildings.some(([l,n,r,s])=>l<231&&r>231&&n<225&&s>225));
 assert(!data.obstacles.some(([l,n,r,s])=>l<244&&r>223&&n<229&&s>221));
 // The footpath stops at x=223.92. The rest is outside the walking grid.
 walk([218,225],[223.7,225],true);
 assert(!nav.open(256,225),'keep residence 2 solid')
});

test('ICB ramp, landing and stairs are continuous in both directions',()=>{
 const z=(icb.rampN+icb.rampS)/2;
 const gate=entrance('国际学院');
 const path=[[icb.rampX-1.2,z],[icb.x-icb.half+1,z],gate,[icb.x,icb.stepZ-1]];
 for(let i=1;i<path.length;i++){
  walk(path[i-1],path[i],true);
  walk(path[i],path[i-1],true)
 }
 assert(Math.abs(nav.height(...gate)-altitude(...gate)-landingHeight)<.001);
 assert(!nav.clear(gate,[icb.x,268]))
});

test('ICB glazing is solid up to both returns, with an open approach',()=>{
 // In particular, the last west pane used to admit a walker at x=199.32.
 for(let i=-76;i<=76;i++){
  const dx=i/10,x=icb.x+dx,face=279.31-Math.sqrt(16.44**2-dx**2);
  if(Math.abs(dx)<7.1)assert(nav.open(x,face-1.1),'landing '+x);
  assert(!nav.open(x,face),'glazing '+x);
  assert(!nav.open(x,266.19),'behind glazing '+x)
 }
});

test('station signs, plaza bypasses and gym paths lead to open ground',()=>{
 const stop=entrance('体育馆南公交站');
 const route=[[-222.1,391.54],entrance('主楼'),[-2.1,193.8],stop,[.99,350.2],entrance('国际学院'),[208.68,174.21]];
 for(let i=1;i<route.length;i++)walk(route[i-1],route[i]);
 for(const p of [[-223.31,381.15],[1.36,187.31],[-20.81,243.27],[-25.3,230.32]]){
  assert(!nav.open(...p),'occupied '+p)
 }
});

test('the plaza retains half-bond tiles across contrasting bands and clipped terrain',()=>{
 const runs=plazaRuns(plazaBands);
 assert.equal(runs.length,5);
 const row=runs.find(r=>r.north<31&&r.south>31);
 const tint=(x,z)=>{
  const shift=Math.floor(z/.314)%2*.5;
  const center=(Math.floor(x/.594+shift)+.5-shift)*.594;
  return row.stones.find(s=>center<s.until).color
 };
 // The authored gap around x=.07 cuts the middle of an odd-course
 // stone. On the next course the joint lies at zero.
 assert.equal(tint(-.15,.42),tint(.15,.42));
 assert.notEqual(tint(-.15,.74),tint(.15,.74));
 let moved=0;
 for(const mesh of paving){
  const original=mesh.position.slice();
  closePavingGaps(mesh,plazaBands);
  for(let i=0;i<original.length;i++)if(original[i]!==mesh.position[i]){
   assert.equal(i%3,0);
   assert(Math.abs(original[i]-mesh.position[i])<.01);
   moved++
  }
 }
 assert(moved>100)
});
