import {test} from 'bun:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {initialMotion,createCampusLife} from '../seasons/campusLife.mjs';
import {dwell,stops,createLoop,alight} from '../seasons/shuttleRoute.mjs';
import {lifeGeometry} from '../seasons/lifeMesh.mjs';
import {cinemaFrame,cinemaDuration,reelSeconds,reels} from '../seasons/cinema.mjs';

const flat={height:()=>0,open:()=>true,clear:()=>true};
test('six distinct stops, finite acceleration and a continuous circuit even across the seam',()=>{
 const loop=createLoop();
 assert.deepEqual(loop.timetable.map(v=>v.name),['图书馆','东门','东操场','国际学院','体育馆南公交站','体育馆']);
 assert(loop.length>870&&loop.length<902&&loop.duration>220&&loop.duration<260);
 assert.deepEqual(loop.at(0),loop.at(loop.duration));
 assert.equal(dwell,6);
 for(const [i,stop] of loop.timetable.entries()){
  const start=loop.at(stop.time),near=loop.nearest(stop.x+.1,stop.z);
  assert.equal(near,stop);assert.equal(start.stop,stops[i]);assert.equal(start.next,stops[(i+1)%stops.length]);
  assert.equal(start.speed,0);assert.equal(loop.at(stop.time+dwell-.01).wait.toFixed(2),'0.01');
  assert.equal(loop.at(stop.time+dwell+.1).stop,null);
  const off=alight(start,flat);assert(Math.abs(Math.hypot(off[0]-start.x,off[1]-start.z)-2.5)<1e-4)
 }
 const step=.025;
 let previous=loop.at(-step),travelled=0;
 for(let t=0;t<loop.duration;t+=step){
  const current=loop.at(t);
  const ds=Math.hypot(current.x-previous.x,current.z-previous.z);
  travelled+=ds;
  assert(ds<=5.11*step);
  assert(Math.abs(current.speed-previous.speed)<1.17*step);
  const angle=current.yaw-previous.yaw;
  assert(Math.abs(Math.atan2(Math.sin(angle),Math.cos(angle)))<.56*step);
  previous=current
 }
 assert(Math.abs(travelled-loop.length)<.1);
 assert.deepEqual(alight(loop.at(0),{open:()=>false,spawn:()=>[1,2]}),[1,2])
});

test('one instanced triangle stream covers cart, wheels, flag, flock and three tree groups',()=>{
 let large;
 for(const compact of [false,true]){
  const bundle=lifeGeometry(T,compact);
  const mesh=new T.InstancedMesh(bundle.g,new T.MeshBasicMaterial(),bundle.size);
  bundle.fill(mesh);
  assert(mesh.isInstancedMesh);
  assert.equal(mesh.geometry.attributes.position.count,3);
  assert(mesh.count<=(compact?3400:4150));
  if(compact)assert(mesh.count<large);else large=mesh.count;
  const types=new Set(),matrix=mesh.instanceMatrix.array;
  const {lifePaint,lifePart}=mesh.geometry.attributes;
  assert.equal(lifePaint.count,mesh.count);assert.equal(lifePart.count,mesh.count);
  for(let i=0;i<mesh.count;i++){
   types.add(lifePart.getX(i));
   const base=16*i;
   assert(Math.abs(Math.hypot(matrix[base+8],matrix[base+9],matrix[base+10])-1)<.001)
  }
  assert(matrix.every(Number.isFinite)&&lifePart.array.every(Number.isFinite)&&lifePaint.array.every(Number.isFinite));
  assert.deepEqual([...types].sort(),[0,1,2,3,4,5,6]);
  mesh.dispose();mesh.geometry.dispose();mesh.material.dispose()
 }
});

test('reduced motion, storage blocked and explicit query override',()=>{
 const env={matchMedia:()=>({matches:true}),get localStorage(){throw Error('storage blocked')}};
 assert.equal(initialMotion(env),false);
 env.location={search:'?life=1'};assert.equal(initialMotion(env),true);
 assert.equal(initialMotion({localStorage:{getItem:()=>'0'}}),false);
 assert.equal(initialMotion({location:{search:'?life=0'},localStorage:{getItem:()=>'1'}}),false);
 assert.equal(initialMotion({}),true)
});

test('a voluntary ride can temporarily enable motion and disembark into a static campus',()=>{
 const cam=new T.PerspectiveCamera(63,1,.064,800),scene=new T.Scene();
 const life=createCampusLife({cam,T,scene,data:{plants:[]},rideLights:{sun:{value:new T.Vector3(0,1,0)}}},flat,true);
 const sky={lamp:1,season:1,weather:0};
 life.toggle(false,false);life.advance(30);assert.equal(life.cart.s,0);
 assert.equal(life.draw(sky),false);assert.equal(scene.children.length,0);
 life.board(178,61);life.camera();life.draw(sky);
 assert.equal(life.cart.stop.name,'东门');assert.equal(life.stats.draws,1);
 assert.equal(scene.children.length,1);
 life.pov();life.camera();assert(life.firstPerson);
 life.dismount();life.draw(sky);assert(!life.enabled);assert(!life.riding);
 assert.equal(life.stats.draws,0);assert(!scene.children[0].visible);
 life.toggle(true,false);
 const {x,z}=life.cart,[u,v]=alight(life.cart,flat);
 cam.position.set(u,1.6,v);cam.lookAt(x,1,z);life.draw(sky);
 assert.equal(life.stats.draws,1,'the parked cart is visible from the roadside');
 assert.equal(life.due(120,sky),true);assert.equal(life.due(121,sky),false);
 cam.position.set(x,1.6,z);life.draw(sky);assert.equal(life.stats.draws,0);
 life.dispose();assert.equal(scene.children.length,0);assert.equal(life.stats.instances,0)
});

test('two-minute reel has bounded street and aerial rails and all four seasons',()=>{
 assert.equal(cinemaDuration,120);
 assert.deepEqual([...new Set(reels.map(shot=>shot.sky[0]))],[0,1,2,3]);
 assert.deepEqual(cinemaFrame(0,flat),cinemaFrame(cinemaDuration,flat));
 assert.equal(cinemaFrame(-.01,flat).k,reels.length-1);
 for(const [i,shot] of reels.entries()){
  const first=cinemaFrame(i*reelSeconds,flat);
  assert.equal(first.k,i);assert.deepEqual(first.pose,shot.a);
  let prev=first.pose;
  for(let n=1;n<100;n++){
   const {k,pose}=cinemaFrame((i+n/100)*reelSeconds,flat);
   assert.equal(k,i);assert(pose.every(Number.isFinite));
   const [x,y,z,u,v,w,fov]=pose;
   assert(y>1.4&&fov>=32&&fov<=95&&Math.hypot(x-u,y-v,z-w)>1);
   assert(Math.hypot(prev[0]-x,prev[1]-y,prev[2]-z)<1.4);
   prev=pose
  }
 }
});
