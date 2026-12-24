// bun test scripts/west-academic.test.mjs
import {test} from 'bun:test';
import assert from 'node:assert/strict';
import {build} from '../grade/site.mjs';
import {navigation} from '../grade/nav.mjs';
import {
 academicStops,academicForecourts,academicViews,academicTargets,
 academicCourse,academicGaze,academicTitle
} from '../grade/westAcademicPlan.mjs';

const data=build({webLOD:true,filteredJoints:true,emit(){}});
const nav=navigation(data);
const distance=([x,z],[u,v])=>Math.hypot(x-u,z-v);
function place(name){
 const rows=data.layout.pins.filter(row=>row[0]===name);
 assert.equal(rows.length,1,'unique map entry for '+name);
 const [,x,z,u,v]=rows[0];
 return {pin:[x,z],door:[u,v]}
}

// A route can end on the nearest open grid cell when a destination is
// blocked. Require arrival on the actual apron and walk each leg in steps.
function walk(label,start,goal,path){
 assert(path?.length,label+' missing route '+start+' → '+goal);
 assert(distance(path.at(-1),goal)<.06,label+' stopped short of '+goal);
 const p=start.slice();
 assert(nav.open(...p),label+' blocked start '+p);
 let h=nav.height(...p);
 for(const dest of path){
  assert(nav.clear(p,dest,.286),label+' blocked leg '+p+' → '+dest);
  const steps=Math.max(1,Math.ceil(distance(p,dest)/.09));
  const dx=(dest[0]-p[0])/steps,dz=(dest[1]-p[1])/steps;
  for(let i=0;i<steps;i++){
   nav.move(p,dx,dz);
   const y=nav.height(...p);
   assert(Number.isFinite(data.surface.sample(...p)),label+' missing surface '+p);
   assert(Math.abs(y-h)<.19,label+' height jump '+p);
   h=y
  }
  assert(distance(p,dest)<.02,label+' missed waypoint '+dest)
 }
}

test('map markers, walk-up doors and direct camera arrivals remain distinct',()=>{
 const eyes=new Map(academicForecourts);
 for(const name of ['经管院','老图书馆','理学院','金工楼']){
  const stop=academicStops.find(s=>s.name===name);
  assert(stop,name);
  const {pin,door}=place(name),[x,z]=pin;
  assert(distance(pin,stop.pin)<.001&&distance(door,stop.door)<.001,name+' survey conversion');
  assert(data.layout.buildings.some(([l,n,r,b])=>x>l&&x<r&&z>n&&z<b),name+' pin off building');
  assert(distance(pin,door)>1&&distance(door,stop.eye)>1,name+' collapsed arrivals');
  assert.deepEqual(eyes.get(name),[...stop.eye,stop.pitch],name);
  assert.deepEqual(nav.spawn(...stop.eye),stop.eye,name+' arrival moved');
  assert(nav.open(...door),name+' blocked entrance')
 }
});

test('economics is west of the main hall and the old library has its own destination',()=>{
 const econ=place('经管院'),main=place('主楼'),old=place('老图书馆'),library=place('图书馆');
 assert(econ.pin[0]<main.pin[0]&&Math.abs(econ.pin[1]-main.pin[1])<50,'economics on wrong block');
 assert.equal(academicTitle(...econ.door),'经济管理学院');
 assert.equal(academicTitle(...old.door),'老图书馆');
 assert.notEqual(academicTitle(...library.door),'老图书馆');
 assert(old.pin[0]<library.pin[0]&&old.pin[1]>library.pin[1],'old library must be southwest');
 assert(!academicCourse(nav,old.door,library.door),'ordinary map trips must use normal routing')
});

test('public walks have matching destinations and existing map arrivals stay open',()=>{
 assert(academicViews.length);
 assert.equal(academicViews.length,academicTargets.length);
 for(const [name,,,x,z] of data.layout.pins)assert(nav.open(x,z),name+' blocked map arrival '+[x,z])
});

for(const [i,[label,,[x,,z]]] of academicViews.entries()){
 test('public walk in both directions: '+label,()=>{
  const start=[x,z],goal=academicTargets[i];
  assert.deepEqual(nav.spawn(...start),start,label);
  for(const [a,b] of [[start,goal],[goal,start]]){
   const path=academicCourse(nav,a,b);
   walk(label,a,b,path);
   for(let j=0;j<path.length;j++){
    const [yaw,pitch]=academicGaze(path.slice(j),j?path[j-1]:a);
    assert(Number.isFinite(yaw)&&Number.isFinite(pitch),label+' invalid camera at '+j)
   }
  }
 })
}

for(const {name} of academicStops){
 test('reachable from the west gate: '+name,()=>{
  const start=place('西门').door,goal=place(name).door;
  walk('西门 → '+name,start,goal,nav.route(start,goal))
 })
}
