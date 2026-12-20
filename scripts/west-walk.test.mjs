// Run with node --test scripts/west-walk.test.mjs. Test the same geometry,
// surfaces and collision routines that are used by the campus viewer.
import test from 'node:test';
import assert from 'node:assert/strict';
import {build} from '../grade/site.mjs';
import {navigation} from '../grade/nav.mjs';
import {westViews,westTrail,westCourse} from '../grade/westRoute.mjs';

const meshes=[];
const data=build({webLOD:true,filteredJoints:true,emit(part){
 if(part.name.includes('/西路'))meshes.push(part)
}});
const nav=navigation(data);
const pin=name=>data.layout.pins.find(p=>p[0]===name).slice(3,5);
const origin=([,,[x,,z]])=>[x,z];
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);

function walk(start,path,space=.304){
 assert(path?.length,'missing route from '+start);
 const p=start.slice();
 assert(nav.open(...p,space),'spawn '+p);
 let h=nav.height(...p),length=0;
 for(const dest of path){
  assert(nav.clear(p,dest,space),'blocked '+p+' → '+dest);
  const d=distance(p,dest),n=Math.max(1,Math.ceil(d/.081));
  const dx=(dest[0]-p[0])/n,dz=(dest[1]-p[1])/n;
  for(let j=0;j<n;j++){
   nav.move(p,dx,dz);
   assert(Number.isFinite(data.surface.sample(...p)),'unmeshed surface '+p);
   const y=nav.height(...p);
   assert(Math.abs(y-h)<.19,'step '+p);h=y
  }
  assert(distance(p,dest)<.02,'missed '+dest);
  length+=d
 }
 return length
}

test('the west scenery has solid, finite triangles and no missing terrain cuts',()=>{
 assert.deepEqual(data.surface.missing,[]);
 for(const name of ['体育馆路口','中段十字路口','圆弧门厅','石球前庭','门岗','临街楼洞'])
  assert(meshes.some(m=>m.name.includes(name)),name);
 for(const {name,position:p,normal,color,index} of meshes){
  assert.equal(p.length,normal.length,name);
  assert.equal(color.length,p.length/3*4,name);
  assert(p.every(Number.isFinite),name);
  for(let j=0;j<index.length;j+=3){
   const a=index[j]*3,b=index[j+1]*3,c=index[j+2]*3;
   const u=p[b]-p[a],v=p[b+1]-p[a+1],w=p[b+2]-p[a+2];
   const x=p[c]-p[a],y=p[c+1]-p[a+1],z=p[c+2]-p[a+2];
   assert(Math.hypot(v*z-w*y,w*x-u*z,u*y-v*x)>1e-10,name+' triangle '+j/3)
  }
 }
});

test('gym to street, and back, with the original west gate pin still reachable',()=>{
 const a=westTrail[0],b=westTrail.at(-1);
 assert.deepEqual(origin(westViews[0]),a);
 assert.deepEqual(origin(westViews.at(-1)),b);
 const length=walk(a,westCourse(nav,a,b),.37);
 assert(length>470&&length<511);
 assert(Math.abs(walk(b,westCourse(nav,b,a),.37)-length)<.01);
 for(const start of [a,b])walk(start,nav.route(start,pin('西门')));
 for(const [title,goal] of [['斑马线转角',b],['西门门岗',b],['回望门岗',a]]){
  const start=origin(westViews.find(v=>v[0]===title));
  const path=westCourse(nav,start,goal);
  assert(path?.some(([x,z])=>x===-428&&z===122.1),title+' through lodge');
  walk(start,path,.37)
 }
 for(const z of [121.39,122.81])walk([-413,z],[[-504,z]],.347);
 for(const p of [[-428,126.36],[-428,120.81],[-428,123.39],[-496.8,114.3],[-496.8,130.33]])
  assert(!nav.open(...p),'walked through gate solid '+p);
 assert(!westCourse(nav,[-150,122.1],b),'must not override an ordinary map trip')
});

test('the north footway runs continuously past parking, trees and side roads',()=>{
 for(const z of [115.24,115.43])walk([-74,z],[[-485,z]],.38);
 const start=origin(westViews.find(v=>v[0]==='树池步道'));
 const route=westCourse(nav,start,westTrail.at(-1));
 assert(route?.length&&route[0][1]<117);
 walk(start,route,.37);
 for(const x of [-218.35,-274,-352.7,-406.8,-489.6])walk([x,104],[[x,122.1]],.42);
 for(const x of [-218.35,-356.97,-488.33])walk([x,122.1],[[x,143]],.42)
});

test('viewpoints, map arrivals and both forecourts stay accessible',()=>{
 for(const row of westViews){
  const p=origin(row);
  assert(nav.open(...p,.376),row[0]);
  assert.deepEqual(nav.spawn(...p),p,row[0])
 }
 for(const [name,,,x,z] of data.layout.pins)assert(nav.open(x,z),name);
 for(const name of ['食品学院','理学院']){
  const gate=pin(name),axis=[gate[0],122.1];
  walk(axis,[gate]);walk(gate,[axis])
 }
 assert(!nav.open(-140.21,81.6));
 assert(!nav.open(-391.54,135.74));
 assert(!nav.open(-372.66,126.61))
});

test('parked cars keep metric lengths across changes in survey scale',()=>{
 const bays=data.obstacles.filter(([l,n,r,b])=>l< -225&&l> -346&&n>118&&n<120&&b>119&&r-l>3);
 assert(bays.length>=7);
 for(const [l,n,r,b] of bays){
  assert(r-l>4.5&&r-l<4.8,'car length '+(r-l));
  assert(b-n>1.81&&b-n<2.06,'car width '+(b-n));
  assert(!nav.open((l+r)/2,(b+n)/2))
 }
});
