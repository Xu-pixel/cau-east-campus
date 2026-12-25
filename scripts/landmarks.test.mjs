// Run with bun test scripts/landmarks.test.mjs. Exercise the shipped
// geometry and navigator, including the original pre-cut road surface.
import {test} from 'bun:test';
import assert from 'node:assert/strict';
import {build,K} from '../grade/site.mjs';
import {Box3,PerspectiveCamera,Scene,Vector3} from 'three';
import {campusMeshes,viewFilter} from '../grade/visibility.mjs';
import {closePavingGaps,plazaRuns} from '../seasons/paving.mjs';
import {navigation} from '../grade/nav.mjs';
import {labelSlots} from '../seasons/labels.mjs';
import {icb,landingHeight} from '../grade/icbAccess.mjs';
import {altitude} from '../grade/relief.mjs';
import {firstHallPlan,firstDoor,firstForecourt,firstGaze,firstViews} from '../grade/firstHallPlan.mjs';
import {secondHallPlan,secondDoor,secondForecourt,secondGaze,secondViews,secondCourse} from '../grade/secondHallPlan.mjs';
import {facultyCourse,facultyGaze,facultyForecourts,facultyTargets,facultyViews,foodPorch,foodX,hallPorch,hallX,landingTop,linkX,monument,tractor} from '../grade/facultyPlan.mjs';
import {marketViews,marketTargets,marketCourse,marketGaze,marketForecourts,shopfrontTitle,stalls,workshop,service,residence,
 waterHall,waterWing,waterAxis,porch,sideDoor,curb} from '../grade/marketPlan.mjs';
import {diningViews,diningTargets,diningCourse,diningGaze,diningForecourts,diningTitle,diningName,
 hallDoor,dormDoor,printDoor,courtLevel,landing,rampEnd,southWing} from '../grade/diningPlan.mjs';
import {weepingPagoda} from '../grade/treeForms.mjs';
import {SX,SZ} from '../grade/survey.mjs';
import {garden,gardenCourse,gardenPose,gardenViews,gardenTargets,stair,stairEntry,railWidth,ringPoint,galleryLevel,galleryPick} from '../grade/northGardenPlan.mjs';

const meshes=new Map(),plazaBands=[],paving=[];
const data=build({webLOD:true,filteredJoints:true,plazaBands,emit(part){
 if(part.name.startsWith('29 地形/')&&part.color.some((v,i)=>i%4===3&&v===5))paving.push(part);
 if(/主楼前石雕|主楼前雕塑|主楼北门|一教|二教|馆前|南站|国际学院|操场东|食品学院|圆弧门厅|食院与三教|商业街|二号公寓/.test(part.name))meshes.set(part.name,part)
}});
const nav=navigation(data);
const entrance=name=>data.layout.pins.find(([label])=>label===name).slice(3,5);

test('local landmark meshes have valid vertices and nonzero triangles',()=>{
 for(const token of ['主楼前石雕','主楼北门','一教塔楼','一教柱廊','二教西楼','二教门廊','两教之间的宣传栏','馆前体育群雕','国际学院','南站','操场东','圆弧门厅','三教西庭','东区报告厅南门','履带拖拉机','五四楼','88号楼','蓝白求助柱','沿街店面','留学生公寓','公主楼东入口','街尾 · 暖灰矮楼','铜色双行门牌','公寓南门','红钢折梯','长车棚','南侧白房']){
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

test('stone and bronze figures select one complete range, including after a reflection',()=>{
 for(const [name,material] of [['主楼前石雕',K.plain],['馆前体育群雕',K.bronze]]){
  const [b,...extra]=[...meshes.values()].filter(m=>m.name.includes(name));
  assert(b&&extra.length===0,name);
  assert(b.index instanceof Uint16Array&&b.distantIndex instanceof Uint16Array);
  assert(b.distantIndex.length<b.index.length/2);
  assert(b.color.every((c,i)=>i%4!==3||c===material));
  const {emit,parts}=campusMeshes(new Scene(),null);
  emit(b);assert.equal(parts.length,1);
  const [{geometry:g,userData:{box}}]=parts,view=viewFilter(parts);
  const cam=new PerspectiveCamera(72,1,.1,500),center=box.getCenter(new Vector3());
  const check=near=>{
   const {start,count}=g.drawRange;
   const slice=g.index.array.subarray(start,start+count);
   assert.deepEqual(slice,near?b.index:b.distantIndex);
  };
  const draw=(distance,pass=0)=>{
   cam.position.copy(center);cam.position.y+=distance;cam.position.z+=1;
   cam.lookAt(center);cam.updateMatrixWorld();
   view.select(cam,cam.position,true,pass);
   assert(parts[0].visible,name)
  };
  view.restore(()=>true);check(true);
  draw(10);check(true);
  draw(33,1);check(false);
  draw(33);check(true);
  draw(100);check(false);
  view.restore(()=>true);check(true);
  const p=b.position,index=b.distantIndex,coarse=new Box3();
  for(let i=0;i<index.length;i+=3){
   const triangle=[0,1,2].map(k=>new Vector3().fromArray(p,3*index[i+k]));
   const [a,b,c]=triangle;
   for(const v of triangle)coarse.expandByPoint(v);
   assert(b.sub(a).cross(c.sub(a)).length()>1e-10,name)
  }
  // A coarser surface must keep the crown, the toes and both outer edges.
  assert(coarse.min.distanceTo(box.min)<.045&&coarse.max.distanceTo(box.max)<.045);
  g.dispose()
 }
});

test('water tower ivy reaches the tank but leaves the garden medallion and bridge door clear',()=>{
 const parts=[...meshes.values()].filter(m=>m.name.endsWith('水塔攀藤叶'));
 assert.equal(parts.length,1);
 const [{position:p,index,color,shadow}]=parts;
 assert(index instanceof Uint16Array&&!shadow);
 assert(color.every((c,i)=>i%4!==3||c===K.ivy));
 let west=0,east=0,top=0;
 for(let i=0;i<p.length;i+=3){
  const dx=p[i]-garden.x,y=p[i+1],dz=p[i+2]-garden.tower;
  const r=Math.hypot(dx,dz);
  assert(r>2.55&&r<4.66);
  if(dx<0)west++;else east++;
  if(y>20)top++;
  if(dz< -3&&y>garden.top+.1&&y<garden.top+2.55)assert(Math.abs(dx)>.78);
  if(Math.abs(y-4.39)<.65)assert(Math.abs(Math.atan2(dz,dx)-.687)>.16)
 }
 assert(top>0&&west>east*2)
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

test('food college, west teaching court and engineering court are connected on foot',()=>{
 const near=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])<.04;
 for(const [i,[name,,[x,,z]]] of facultyViews.entries()){
  const start=[x,z],goal=facultyTargets[i];
  assert.deepEqual(nav.spawn(x,z),start,name);
  const tour=facultyCourse(nav,start,goal);
  if([0,3,6].includes(i))assert(tour?.length,name+' must follow the walk');
  if(i===0){
   const at=q=>tour.findIndex(p=>near(p,q));
   assert(at(facultyTargets[3])>=0,'walk beneath the west colonnade');
   assert(at(entrance('履带拖拉机'))>at(facultyTargets[3]),'continue to the engineering courtyard')
  }
  const path=tour??nav.route(start,goal);
  assert(path.length&&near(path.at(-1),goal),name);
  let p=start;
  for(const [j,q] of path.entries()){
   assert(facultyGaze(path.slice(j),p).every(Number.isFinite),name);
   walk(p,q,true);
   p=q
  }
 }
 for(const [label,[x,z]] of facultyForecourts)assert.deepEqual(nav.landing(x,z),[x,z],label);
 for(const place of ['食品学院','第三教学楼','三教西庭','工学院庭院','履带拖拉机','曾宪梓报告厅'])
  walk(entrance('工学院庭院'),entrance(place));
 assert(!nav.open(...monument)&&!nav.open(...tractor),'landmarks block the player');
 assert(!nav.open(foodX-11.27,106.46),'freestanding letters are solid');
 // The passage opens beside the raised planting strip beyond the north wing.
 for(const x of [linkX-1,linkX,linkX+1])walk([x,-89],[x,-115],true);
 for(const x of [linkX-2,linkX-1,linkX])walk([x,-115],[x,-121],true);
 for(const [u,porch] of [[foodX,foodPorch],[hallX,hallPorch]]){
  const top=[u,porch.start-porch.count*porch.run-.53];
  walk([u,porch.start+.5],top,true);
  assert(Math.abs(nav.height(...top)-altitude(...top)-landingTop(porch))<.002)
 }
});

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

test('the teaching avenues share only identical sign rasters within one atlas',()=>{
 const slots=labelSlots(data.signs);
 assert.equal(slots.length,data.signs.length);
 assert(slots.every(s=>s.col+s.dw<=4096&&s.row+s.dh<=4096));
 const flag={text:'育',color:'#f8e6cb',style:'serif',w:.211};
 const [a,b,...variants]=labelSlots([flag,{...flag,dir:'n',x:13},
  {...flag,color:'#452e22'},{...flag,style:''},{...flag,w:3.4}]);
 assert.equal(a,b);
 assert.equal(new Set([a,...variants]).size,4)
});

test('BLD-02 west hall has a clear entrance and two paved approaches from the main hall',()=>{
 const {axis:x,north,west,east,south,wing,shoulder,lane,backLane}=secondHallPlan;
 const b=entrance('第二教学楼'),a=entrance('第一教学楼');
 const footprint=rect=>data.layout.buildings.some(p=>rect.every((v,i)=>Math.abs(v-p[i])<.002));
 assert(footprint([west,north,east,wing])&&footprint([x-shoulder,wing,x+shoulder,south]));
 assert(east<firstHallPlan.west&&wing<south);
 assert(Math.hypot(b[0]-secondDoor[0],b[1]-secondDoor[1])<.002);
 assert(data.signs.some(t=>t.text==='第二教学楼'&&t.dir==='s'&&Math.abs(t.x-x)<.002));
 const court=secondForecourt.slice(0,2);
 assert.deepEqual(nav.landing(...court),court);
 assert(b[1]>south+5&&b[1]<lane-4.15);
 for(const [label,,v] of secondViews){
  const p=[v[0],v[2]];
  assert.deepEqual(nav.spawn(...p),p,label);
  const course=secondCourse(nav,p,b)??nav.route(p,b);
  assert(course.length,label);
  let u=p;
  for(const q of course){
   walk(u,q,true);
   const n=Math.ceil(Math.hypot(q[0]-u[0],q[1]-u[1])/.17);
   for(let i=0;i<=n;i++){
    const k=i/n,mat=data.surface.material(u[0]*(1-k)+q[0]*k,u[1]*(1-k)+q[1]*k);
    assert(mat>=0&&mat!==8,label+' leaves paving at '+i)
   }
   u=q
  }
  assert(Math.hypot(u[0]-b[0],u[1]-b[1])<.002);
  const [yaw,pitch]=secondGaze(course,p);
  assert(Number.isFinite(yaw)&&pitch>0&&pitch<.26);
  assert.equal(secondGaze([p],b),null);
  walk(b,p)
 }
 const turn=[x,backLane],behind=[x+45.25,backLane];
 assert.deepEqual(secondCourse(nav,behind,b),[turn,b]);
 assert.equal(secondCourse(nav,b,behind),undefined);
 assert.equal(secondGaze([a],b),null);
 assert(Math.abs(secondGaze([turn,b],behind)[0]+Math.PI/2)<.001);
 assert(Math.abs(secondGaze([b],turn)[0])<.001);
 walk([-223.31,backLane],turn,true);walk(turn,b,true);
 walk([x,367],b,true);walk([west,lane],[firstHallPlan.east,lane],true);
 walk(entrance('主楼'),b);walk(b,a);
 // Reach all three door leaves on foot. No walking through a pier, a bed
 // or the facade, including when approaching the portico from the side.
 walk(b,[x,south+1.92],true);
 walk([x-6.12,south+1.92],[x+6.12,south+1.92],true);
 for(const d of [-1,1]){
  walk([x+d*2.572,south+5.77],[x+d*2.572,south+1.18],true);
  assert(!nav.open(x+d*1.286,south+3.339));
  assert(!nav.open(x+d*5.11,south+3.628))
 }
 assert(!nav.clear(b,[x,south-.05]));
});

test('west hall tree rings, stone drums and both stair returns preserve walking clearances',()=>{
 const {axis:x,south:z,lane}=secondHallPlan;
 const pair=data.plants.filter(([u,v,,,kind])=>kind===weepingPagoda&&Math.abs(u-x)<7&&Math.abs(v-lane)<4);
 assert.equal(pair.length,2);
 for(const [u,v] of pair)assert(!nav.open(u,v));
 for(const d of [-1,1]){
  assert(!nav.open(x+9.727,lane+1.127*d));
  walk([x+d*6.25,z+2.36],[x,z+2.36],true);
  walk([x,z+6.49],[x+d*7.11,z+6.49],true);
  walk([x+d*6.25,z+6.49],[x+d*6.25,lane],true)
 }
 assert(nav.height(x,z+2)-altitude(x,z+2)>.4);
 walk([x+21,lane],[x-21,lane],true)
});

test('north door and bulletin corridor remain connected without covering the road',()=>{
 const {lane}=secondHallPlan,x=SX(-216),at=SZ(318);
 const letters=data.signs.filter(t=>t.dir==='n'&&Math.abs(t.z-at)<1.3&&Math.abs(t.x-x)<4);
 assert.equal(letters.sort((a,b)=>b.x-a.x).map(t=>t.text).join(''),'马锦明大楼');
 walk([x,lane],[x,at-2.47],true);
 assert(!nav.open(x,at-1.15));
 walk([-285.1,314.39],[-224.25,314.39],true);
 assert(!nav.open(-251,317));
 for(const u of [-222.8,-218.36,-213.99])walk([u,304.42],[u,276.16],true);
 for(let z=279;z<lane;z+=.29)assert.equal(data.surface.material(-218.36,z),14);
 for(const u of [-227.447,-211.402])assert(!nav.open(u,288.5));
 assert(!nav.open(-235,298.805))
});

function walkGarden(start,goal,scenic=false){
 const p=start.slice();if(start.deck)p.deck=true;
 const route=scenic?gardenCourse(nav,p,goal):nav.route(p,goal);
 assert(route?.length,'no path '+start+' to '+goal);
 let flips=0;
 for(const [u,v] of route){
  for(let i=0;;i++){
   const d=Math.hypot(u-p[0],v-p[1]);
   if(d<.045)break;
   assert(i<1600,'blocked '+p+' towards '+[u,v]);
   const y=nav.footHeight(p),upper=!!p.deck,k=Math.min(.154/d,1);
   nav.move(p,(u-p[0])*k,(v-p[1])*k);
   if(!!p.deck!==upper){
    flips++;
    assert(Math.abs(p[0]-stair.foot)<.16&&Math.abs(p[1]-garden.court)<railWidth)
   }
   assert(Math.abs(nav.footHeight(p)-y)<.208,'level change at '+p)
  }
 }
 assert(Math.hypot(p[0]-goal[0],p[1]-goal[1])<.06,'wrong approach '+p+' to '+goal);
 assert.equal(flips,Number(!!start.deck!==!!goal.deck));
 assert.equal(!!p.deck,!!goal.deck)
}

test('north garden entrances, tour and walking bookmarks work in both directions',()=>{
 assert.equal(gardenViews.length,gardenTargets.length);
 for(const name of ['老水塔','环廊玻璃','东侧开敞梯','红砖庭院','牡丹花冠'])
  assert([...meshes.keys()].some(key=>key.includes(name)),name);
 const {x,court,tower}=garden;
 assert(!nav.open(x,tower));
 assert(!nav.open(x,court+5.37));
 for(const name of ['月迹','谷仓']){
  const dest=entrance(name);
  assert(nav.open(...dest));
  for(const source of ['第一教学楼','第二教学楼','主楼','体育馆'])
   walkGarden(entrance(source),dest)
 }
 for(const [i,goal] of gardenTargets.entries()){
  const p=gardenPose(i);
  if(p.deck)assert(Number.isFinite(galleryLevel(...p)));
  else assert(nav.open(...p),gardenViews[i][0]);
  walkGarden(p,goal,i===0);
  walkGarden(goal,p)
 }
});

test('the gallery and underpass share a plan without exchanging levels through the floor',()=>{
 const {x,court:z,deck,radius,half}=garden;
 const upper=a=>Object.assign(ringPoint(a),{deck:true});
 for(let i=0;i<16;i++)walkGarden(upper(i*Math.PI/8),upper((i+1)*Math.PI/8));
 walkGarden(stairEntry,upper(0));walkGarden(upper(0),stairEntry);
 walkGarden([-149,261.95],[-61,261.95]);
 walkGarden([-107.9,254],[-107.9,244.1]);
 const below=[x,261.95],above=Object.assign([...below],{deck:true});
 assert(nav.open(...below));assert(nav.footHeight(above)-nav.footHeight(below)>deck);
 const p=stairEntry.slice();
 nav.move(p,-(p[0]-x-radius),0);
 assert(p.deck);assert(Math.abs(nav.footHeight(p)-altitude(...p)-deck)<.01);
 nav.move(p,-5,0);assert(p[0]>x+radius-half&&p.deck);
 nav.move(p,6,0);assert(p[0]>stair.head&&p.deck);
 nav.move(p,7,0);assert(!p.deck&&p[0]>stair.foot);
 const edge=[stair.foot-.06,z+railWidth-.16];
 assert(nav.open(...edge));
 nav.move(edge,-.17,-.26);assert(edge.deck);
 nav.move(edge,.71,0);assert(!edge.deck);
 walkGarden([-93.25,272.65],[-83.63,277.8]);
 const q=upper(Math.PI/2);
 nav.move(q,0,34);assert(q.deck&&q[1]<stair.end-.45&&q[1]>stair.end-.65);
 nav.move(q,10,0);assert(q.deck&&q[0]<x+railWidth);
 const eye={x,y:nav.footHeight(above)+1.67,z:below[1]},down={x:0,y:-1,z:0};
 assert(galleryPick(above,eye,down).deck);
 assert.equal(galleryPick(below,eye,down),undefined);
 const [u,v]=stairEntry;
 const step=galleryPick(stairEntry,{x:u,y:nav.height(u,v)+1.67,z:v},{x:-1,y:0,z:0});
 assert(step.deck&&step[0]<stair.foot&&step[0]>stair.head);
 assert(nav.open(x,z))
});

test('the market walk follows both bends and returns along the same street',()=>{
 assert.equal(marketTargets.length,marketViews.length);
 const near=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])<.051;
 for(const [i,[name,,[x,,z]]] of marketViews.entries()){
  const start=[x,z],goal=marketTargets[i];
  assert.deepEqual(nav.spawn(x,z),start,name);
  for(const [a,b] of [[start,goal],[goal,start]]){
   const line=marketCourse(nav,a,b);
   assert(line?.length&&near(line.at(-1),b),name+' missing route');
   let p=a;
   for(let j=0;j<line.length;j++){
    const q=line[j],n=Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/.18);
    assert(marketGaze(line.slice(j),p).every(Number.isFinite),name);
    walk(p,q,true);
    for(let k=0;k<n;k++){
     const t=k/n,m=data.surface.material(p[0]*(1-t)+q[0]*t,p[1]*(1-t)+q[1]*t);
     assert(m>=0&&m!==8,name+' leaves paving on '+p+' to '+q)
    }
    p=q
   }
   if(i<2){
    const stops=[2,4,6,9,10].map(id=>marketViews[id][2]).map(([u,,v])=>line.findIndex(t=>near(t,[u,v])));
    if(a===goal)stops.reverse();
    assert(stops.every((at,j)=>at>=0&&(!j||at>stops[j-1])),name+' missed a turn')
   }
  }
 }
 for(const [name,[x,z]] of marketForecourts){
  assert.deepEqual(nav.landing(x,z),[x,z],name);
  walk([x,z],entrance(name))
 }
 assert.equal(marketCourse(nav,[165,290],entrance('商业街')),undefined);
 assert.equal(marketCourse({route:()=>[]},[marketViews[0][2][0],marketViews[0][2][2]],marketTargets[0]),undefined)
});

test('market walks end with shop signs, entrances and steps in view',()=>{
 const framing=(label,u,h,v,w)=>{
  const i=marketViews.findIndex(t=>t[0]===label);
  const [x,z]=marketTargets[i],[a,,b,,,,fov]=marketViews[i][2];
  assert.deepEqual(nav.spawn(x,z),[x,z],label);
  const path=marketCourse(nav,[a,b],[x,z]);
  // Sample just before the walker brakes at the final waypoint.
  const [s,t]=path.at(-2)??[a,b],d=Math.hypot(x-s,z-t);
  const p=[x+(s-x)*.05/d,z+(t-z)*.05/d];
  const [yaw,pitch]=marketGaze([path.at(-1)],p);
  const range=Math.hypot(u-p[0],v-p[1]);
  const delta=yaw-Math.atan2(u-p[0],p[1]-v);
  // Keep both ends of the sign inside the narrow walking view, plus
  // a little space for the pan to settle. Check height in landscape.
  const aspect=390/844,portrait=(fov+18*(1.49-aspect))*Math.PI/360;
  const width=Math.atan(aspect*Math.tan(portrait)),half=28*Math.PI/180;
  assert(range>5.6,label+' too close');
  assert(Math.abs(Math.atan2(Math.sin(delta),Math.cos(delta)))+Math.atan2(w/2,range)<width*.96,label+' off centre');
  assert(pitch+half>Math.atan2(h+.47-1.67,range)&&pitch-half<Math.atan2(-1.67,range),label+' cropped')
 };
 for(const name of ['从五四楼前看街口','书店与街尾小巷'])framing(name,stalls.l-1.706,3.664,400.54,3.876);
 for(const name of ['球场转角往88号楼','88号楼蓝色竖牌','雪松旁的院门'])framing(name,waterHall.l-2.601,3.966,waterAxis,7.914);
 for(const name of ['留学生公寓楼前','留学生公寓正门','生活区上空'])framing(name,porch.x,4.586,residence.n-2.227,5.615);
 framing('公主楼东入口',sideDoor.x-3.17,4.393,sideDoor.z,6.44);
 for(const [name,view] of [['88号楼','球场转角往88号楼'],['留学生公寓','留学生公寓楼前'],['公主楼东侧','公主楼东入口']]){
  const stop=marketTargets[marketViews.findIndex(t=>t[0]===view)];
  walk(stop,entrance(name))
 }
});

test('the shopfront keeps its name up to the fruit shop turn and the last bay',()=>{
 for(const z of [346,367,389,396,403.6])assert.equal(shopfrontTitle(210,z),'商业街');
 for(const [x,z] of [[201,390],[209,341],[205,401],[208,409]])assert.equal(shopfrontTitle(x,z),undefined)
});

test('from the court seats the camera turns north and fits the full blue sign',()=>{
 const id=marketViews.findIndex(v=>v[0]==='球场转角往88号楼');
 const [x,,z]=marketViews[id][2];
 const path=marketCourse(nav,[x,z],marketTargets[id]);
 const look=(u,v)=>{
  const i=path.findIndex(([a,b])=>Math.hypot(a-u,b-v)<.05);
  assert(i>=0,'missing approach waypoint');
  return marketGaze(path.slice(i+1),path[i])
 };
 const [yaw]=look(158.34,353.75);
 assert(Math.cos(yaw)>.05,'do not pan south before the left turn');
 const [pan,pitch]=look(164.36,339.135);
 const dx=waterWing.l-164.36,dz=339.135-waterWing.n-1.62;
 assert(Math.abs(pan-Math.atan2(dx,dz))<.16);
 const range=Math.hypot(dx,dz),half=28*Math.PI/180;
 assert(pitch+half>Math.atan2(14.97-1.67,range));
 assert(pitch-half<Math.atan2(4.76-1.67,range))
});

test('the street stays outside the shops, the dormitory and both wings of 88',()=>{
 for(const {l,r,n,s} of [stalls,workshop,service,residence,waterHall,waterWing]){
  assert(!nav.open((l+r)/2,(n+s)/2));
  assert(data.layout.buildings.some(([a,b,c,d])=>Math.hypot(a-l,b-n,c-r,d-s)<.002))
 }
 assert(nav.open(179.1,waterAxis),'west court');
 assert(!nav.open(157.848,349.863),'help column');
 assert(data.signs.some(t=>t.text==='SOS'&&t.dir==='w'&&Math.abs(t.z-349.863)<.01));
 walk([155.52,350.464],[159.02,350.464],true); // tactile paving
 walk([151.8,352.69],[163.13,352.69],true);
 for(const [x,z] of [[porch.x,porch.z+1.74],[sideDoor.x-2.13,sideDoor.z]]){
  const rise=x>170?porch:sideDoor;
  assert(Math.abs(nav.height(x,z)-altitude(x,z)-curb-rise.rise*rise.count)<.002)
 }
 walk([porch.x,393.31],entrance('留学生公寓'),true);
 walk([sideDoor.x+1.76,sideDoor.z],entrance('公主楼东侧'),true);
 walk([sideDoor.x-2.571,sideDoor.z-11.6],entrance('公主楼东侧'),true);
 walk([210.27,388.81],[210.27,407.95],true);
 for(const label of ['金仁亮眼镜店','博雅信诚超市','金光红文体店','晨梦园超市','农泽学优商贸中心','电脑维修','水果店','益达通图书','腾飞科技','女生公寓'])
  assert(data.signs.some(({text})=>label===text),label)
});

test('the bookshop walk reaches the end of the row without turning towards the dorm',()=>{
 const start=name=>{
  const [x,,z]=marketViews.find(v=>v[0]===name)[2];
  return [x,z]
 };
 const origin=start('从五四楼前看街口'),shelf=start('书店与街尾小巷');
 const goal=marketTargets[marketViews.findIndex(v=>v[0]==='书店与街尾小巷')];
 const route=marketCourse(nav,origin,goal);
 assert(route.some(([x,z])=>Math.hypot(x-shelf[0],z-shelf[1])<.05));
 assert(goal[1]>residence.n&&goal[1]<workshop.n);
 assert(!nav.open(stalls.l+.1,goal[1]));
 assert(!nav.open(goal[0],workshop.n+.2));
 assert(nav.open(goal[0],goal[1]));
 assert(!nav.open(service.r+.96,(service.n+service.s)/2),'projecting east wall');
 const end=marketCourse(nav,shelf,goal);
 assert.deepEqual(route.slice(-end.length),end)
});

test('wide and narrow signs share free space without overlapping or downscaling',()=>{
 // Repeated unbalanced pairs overflow in insertion order but fit in one
 // sheet when the widest pieces are placed first.
 const labels=Array.from({length:40},(_,i)=>({w:10.8,text:'sign'+i}));
 const slots=labelSlots(labels.flatMap((label,i)=>[label,{w:1,text:String(i)}]));
 assert.equal(slots[0].dw,2009);
 const allocated=[...new Set(slots)];
 for(const [i,a] of allocated.entries())for(const b of allocated.slice(i+1)){
  assert(a.row!==b.row||a.col+a.dw<=b.col||b.col+b.dw<=a.col)
 }
});

test('the two dining names share one west entrance northeast of the college',()=>{
 const gate=entrance('国际学院');
 assert(Math.hypot(gate[0]-206.62,gate[1]-262.03)<.001);
 const rows=data.signs.filter(o=>/风味餐厅|公寓四食堂/.test(o.text));
 assert.equal(rows.length,2);
 const [upper,lower]=rows;
 assert(upper.text==='风味餐厅'&&lower.text==='公寓四食堂'&&upper.y>lower.y);
 assert(upper.dir==='w'&&lower.dir==='w'&&upper.x===lower.x&&upper.z===lower.z);
 assert.equal(data.layout.pins.filter(([name])=>/风味餐厅|公寓四食堂/.test(name)).length,1);
 const door=entrance('风味餐厅');
 assert(Math.hypot(door[0]-hallDoor[0],door[1]-hallDoor[1])<.01);
 const bearing=Math.atan2(upper.x-gate[0],gate[1]-upper.z);
 assert(bearing>Math.PI/6&&bearing<Math.PI/3);
 assert.equal(diningTitle(...door),diningName);
 assert.equal(diningTitle(...gate),undefined);
 // Keep the middle of the apron open, with the vestibule as a hard stop.
 walk([218,225],[223.7,225],true);
 walk([223.7,225],door,true);
 walk(gate,door);
 assert(nav.open(231,225)&&!nav.open(234.42,door[1])&&!nav.open(256,225));
 assert(!nav.open(303,printDoor[1])&&!nav.open(306,241));
 for(const [name,[x,z]] of diningForecourts){
  assert.deepEqual(nav.landing(x,z),[x,z],name);
  walk([x,z],entrance(name))
 }
});

test('the short dining walk frames both the plaque and the foot of the doors',()=>{
 const [x,z]=diningTargets[0],[a,,b,,,,fov]=diningViews[0][2];
 const path=diningCourse(nav,[a,b],[x,z]);
 const [yaw,pitch]=diningGaze([path.at(-1)],[x-.12,z]);
 const sign=data.signs.find(o=>o.text==='风味餐厅');
 const h=fov*Math.PI/360,eye=nav.height(x,z)+1.67;
 const halfWidth=Math.atan(390/844*Math.tan(h+18*(1.49-390/844)*Math.PI/360));
 assert(Math.abs(yaw-Math.PI/2)<.01);
 assert(pitch-h<Math.atan2(altitude(233.78,z)-eye,233.78-x));
 assert(pitch+h>Math.atan2(sign.y+1-eye,sign.x-x));
 assert(halfWidth>Math.atan2(3.37,sign.x-x))
});

test('the filmed loop looks towards the gym then finishes facing the restaurant',()=>{
 const [x,,z]=diningViews[2][2],end=diningTargets[2];
 const approach=diningCourse(nav,[x,z],end);
 // Within one crossing but outside the automatic return tolerance.
 const gap=Math.hypot(x-end[0],z-end[1]);
 assert(gap>1.25&&gap<4);
 const i=approach.findIndex(([u,v])=>u<170&&v>254&&v<263);
 assert(i>0);
 const [west]=diningGaze(approach.slice(i+1),approach[i]);
 assert(Math.sin(west)<-.65);
 const p=approach.at(-2),[yaw]=diningGaze([end],p);
 const bearing=Math.atan2(hallDoor[0]-p[0],p[1]-hallDoor[1]);
 assert(Math.cos(yaw-bearing)>.985);
 assert(diningTargets.at(-1)[0]<160)
});

test('the apartment landing is reachable from both the steps and the ramp',()=>{
 const {x,z,count,run,rise}=landing;
 for(let i=0;i<count;i++){
  const a=z-(.5+i)*run;
  assert(Math.abs(nav.height(x,a)-altitude(x,a)-courtLevel-(1+i)*rise)<.001)
 }
 const ramp=[rampEnd+.723,dormDoor[1]];
 for(const a of [[x,248.14],ramp]){
  walk(a,dormDoor,true);walk(dormDoor,a,true)
 }
 assert(!nav.open(x,southWing.s-.1));
 walk([224,286.46],[224,291.65],true);
 walk([203.81,286.46],[203.81,292.55],true);
 walk([196,286.46],[196,292.55],true)
});

test('the filmed south loop and the shorter stops work in both directions',()=>{
 for(const [i,[name,,[x,,z]]] of diningViews.entries()){
  const start=[x,z],goal=diningTargets[i];
  assert.deepEqual(nav.spawn(x,z),start,name);
  for(const [a,b] of [[start,goal],[goal,start]]){
   const line=diningCourse(nav,a,b);
   assert(line?.length&&Math.hypot(line.at(-1)[0]-b[0],line.at(-1)[1]-b[1])<.05,name+' missing route');
   let p=a,lastYaw;
   for(let j=0;j<line.length;j++){
    const tail=line.slice(j);
    const q=line[j],n=Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/.057);
    walk(p,q,true);
    for(let k=0;k<n;k++){
     const t=k/n,pos=[p[0]*(1-t)+q[0]*t,p[1]*(1-t)+q[1]*t],m=data.surface.material(...pos);
     const [yaw,pitch]=diningGaze(tail,pos);
     assert(Number.isFinite(yaw)&&Number.isFinite(pitch),name);
     if(lastYaw!==undefined){
      const d=yaw-lastYaw;
      assert(Math.abs(Math.atan2(Math.sin(d),Math.cos(d)))<.31,name+' sharp turn at '+pos)
     }
     lastYaw=yaw;
     assert(m>=0&&m!==8,name+' leaves paving on '+p+' to '+q)
    }
    p=q
   }
   if(name==='沿实拍路线逛南区'){
    const stops=[diningViews[0],diningViews[4],diningViews[6],diningViews[7],diningViews[8],
     diningViews[9],marketViews[0],marketViews[6],marketViews[9],diningViews[10]];
    const order=stops.map(([,,[u,,v]])=>line.findIndex(([l,r])=>Math.hypot(l-u,r-v)<.05));
    if(a===goal)order.reverse();
    assert(order.every((at,j)=>at>=0&&(!j||at>order[j-1])),name+' missed a turn')
   }
  }
 }
 assert.equal(diningCourse(nav,[208,225],printDoor),undefined);
 assert.equal(diningCourse({route:()=>[]},[diningViews[0][2][0],diningViews[0][2][2]],diningTargets[0]),undefined)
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
