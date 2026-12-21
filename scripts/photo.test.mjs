import {test} from 'bun:test';
import assert from 'node:assert/strict';
import {build,K} from '../grade/site.mjs';
import {navigation} from '../grade/nav.mjs';
import {altitude} from '../grade/relief.mjs';
import {stepEdge,terrace,southRoad} from '../grade/streetProfile.mjs';
import {photoViews} from '../grade/photoViews.mjs';
import {campusMeshes} from '../grade/visibility.mjs';
import {bridge,hall,entranceRamp} from '../grade/hallPlan.mjs';
import {roofGrid} from '../grade/flight.mjs';
import * as T from 'three';

const names=new Set(),materials=new Set(),scene=new T.Scene();
const meshes=campusMeshes(scene,new T.MeshBasicMaterial());
const data=build({filteredJoints:true,emit:b=>{
 names.add(b.name);
 if(b.name.startsWith('20 信电学院/')||b.name.startsWith('20 曾宪梓报告厅/')){
  meshes.emit(b);
  for(let i=3;i<b.color.length;i+=4)materials.add(b.color[i])
 }
}});
const nav=navigation(data);
const pos=i=>{const [x,,z]=photoViews[i-1].pose;return [x,z]};
test('All 22 photo and 17 video poses start on open ground',()=>{
 assert.equal(photoViews.length,39);
 assert.deepEqual(data.surface.missing,[]);
 for(const shot of photoViews){
  const point=pos(shot.number);
  assert(shot.pose.every(Number.isFinite),shot.label);
  assert(nav.open(...point),shot.label);
  assert.deepEqual(nav.spawn(...point),point,shot.label);
  assert(Number.isFinite(nav.height(...point)))
 }
 for(const [id,count,duration] of [['083334',3,5.108],['084819',5,3.706],['122048',9,22.618]]){
  const path=photoViews.filter(p=>p.clip===id);
  assert.equal(path.length,count);
  assert(path.every((p,i)=>p.time>=0&&p.time<duration&&(!i||p.time>path[i-1].time)))
 }
 for(const [a,b] of [[1,16],[16,18],[3,5],[5,6],[12,18],[20,21],[27,21],[23,25],[31,34]]){
  const route=nav.route(pos(a),pos(b));assert(route.length,[a,b].join(' → '));
  assert(Math.hypot(route.at(-1)[0]-pos(b)[0],route.at(-1)[1]-pos(b)[1])<.48)
 }
});
test('South steps, yellow curb and road stay parallel through the former kink',()=>{
 const grade=(stepEdge(127)-stepEdge(77))/50;
 for(const x of [79,86,96,106,107.256,112,124]){
  const z=stepEdge(x);
  assert(Math.abs(z-stepEdge(77)-grade*(x-77))<1e-6);
  assert(Math.abs(southRoad(x)-z-4.502)<.0001);
  for(let j=0;j<3;j++){
   const Z=z-(j+.5)*terrace.depth;
   assert(Math.abs(nav.height(x,Z)-altitude(x,Z)-terrace.levels[j])<.002)
  }
  assert.equal(data.surface.material(x,z+.333),K.road)
 }
});
test('An uphill path beside the engineering wing, uninterrupted asphalt to its south',()=>{
 let last=-Infinity;
 for(let z=-3.744;z>=-7.881;z-=.099){
  const h=nav.height(-147.72,z);
  assert(nav.open(-147.72,z)&&h>=last-.001);last=h
 }
 assert(last-nav.height(-147.72,-3.74)>.71);
 for(let x=-156;x<-119;x+=1.25)assert.equal(data.surface.material(x,1.49),K.road);
 assert(![...names].some(s=>/车行\/|挡风被|停靠车辆|校道车辆|农机与罩布|北路盖板/.test(s)))
});
test('The passage stays open for walking, with a solid bridge overhead for flight',()=>{
 const roof=roofGrid(data.bounds,scene.children);
 const {z,west,east,depth}=bridge,mid=(east+west)*.5;
 const road=data.layout.ways.find(w=>w.kind==='road'&&w.points[0][1]<z&&w.points.some(([x,b])=>Math.abs(x+157.3)<.1&&b>z));
 assert(road);
 const lane=road.points[0][0];
 assert(west<lane-road.width/2&&east>lane+road.width/2);
 assert.equal(east,hall.west);
 assert(z>hall.north&&z<hall.south);
 assert(data.layout.pins.some(([label])=>label==='曾宪梓报告厅'));
 assert(data.layout.buildings.some(([l,n,r,b])=>l<west&&Math.abs(r-west)<.002&&n<z&&b>z));
 for(const offset of [-2.6,0,2.6]){
  assert(nav.clear([lane+offset,-147],[lane+offset,-96],.36));
 }
 assert.equal(data.surface.material(lane,z),K.road);
 // The conservative flight grid includes the parapets at each bearing.
 for(let x=west;x<=east;x+=.31)assert(roof(x,z)>=bridge.roof);
 for(let x=lane-road.width/2;x<lane+road.width/2;x+=.25)assert(roof(x,z)<10);
 for(const side of [-1,1])assert(roof(mid,z+side*(depth*.5+1.1))<2);
 assert(data.lights.some(([x,b])=>Math.abs(x-mid)<.01&&Math.abs(b-z)<.01));
 const ramp=entranceRamp,u=(ramp.west+ramp.east)/2;
 assert(nav.clear([u,ramp.south+.36],[u,ramp.north-.36]));
 const base=nav.height(u,ramp.south);
 assert(Math.abs(nav.height(u,ramp.north)-base-.622)<.01);
 assert(Math.abs(nav.height(u,ramp.south+.01)-base)<.002);
 assert(Math.abs(nav.height(u,ramp.north-.01)-nav.height(u,ramp.north))<.002);
 assert(roof(-176,-145)>26);
 assert(!nav.open(-174,-143));
 assert(!nav.open(-171,-118));
 assert(nav.open(-164.23,-147.35));
 for(let id of [K.led,K.steel,K.marble,K.perforation,K.foyer])assert(materials.has(id));
 assert(data.signs.some(s=>s.text==='信息与电气工程学院'))
});
