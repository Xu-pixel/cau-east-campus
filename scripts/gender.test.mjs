import {test} from 'bun:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {campus,spawnNames} from '../seasons/campus.mjs';
import {choose,characterPreferences,welcomeRoute} from '../seasons/welcomePlan.mjs';
import {rider} from '../seasons/ridePerson.mjs';
import {createRide} from '../seasons/ride.mjs';
import {pedal,hand} from '../seasons/rideBike.mjs';

test('Character choice never filters gates, residence halls, alumni landmarks or meal choices',()=>{
 for(const gender of ['male','female']){
  for(const role of ['fresh','student','alum'])for(const start of spawnNames(role)){
   const plan=choose(role,start,null,null,gender);
   assert.equal(plan.gender,gender);
   assert.equal(plan.spawn,start);
   if(role!=='fresh')assert.deepEqual(welcomeRoute(plan),[])
  }
  for(const [room] of campus.dorms)for(const meal of campus.meals){
   const plan=choose('fresh','西北门',room,meal,gender);
   assert.deepEqual(welcomeRoute(plan).map(t=>t.target),[campus.checkIn,room,meal])
  }
 }
 assert.equal(choose('fresh',null,null,null,'unknown').gender,'male');
 assert.equal(choose('unknown'),null)
});
test('Recommendations follow the character until the first explicit dorm selection',()=>{
 for(const [room] of campus.dorms){
  const pref=characterPreferences(),fresh=pref.choose('fresh');
  assert.equal(fresh.dorm,'三号公寓');
  pref.setGender(fresh,'female');assert.equal(fresh.dorm,'一号公寓');
  pref.setGender(fresh,'male');assert.equal(fresh.dorm,'三号公寓');
  pref.setDorm(fresh,room);pref.setGender(fresh,'female');
  assert.equal(fresh.dorm,room);
  for(const role of ['alum','student','fresh']){
   const plan=pref.choose(role);assert.equal(plan.gender,'female');
   pref.setGender(plan,'male');assert.equal(pref.choose('fresh').dorm,room);
   pref.setGender(plan,'female')
  }
  pref.setDorm(fresh,'unknown');pref.setGender(fresh,'unknown');
  assert.equal(pref.gender,'female');assert.equal(pref.choose('fresh').dorm,room);
  assert.equal(characterPreferences().choose('fresh').gender,'male')
 }
});

test('Both rider outfits share the same mesh count, contact points and first-person hiding rules',()=>{
 const rig=new T.Group(),material=new T.MeshBasicMaterial();
 const pose=rider(T,rig,material);
 const meshes=rig.children[0].children;
 assert.equal(meshes.length,15);
 const cache=new Map();
 for(let k=0;k<24;k++){
  const state={pedal:k*Math.PI/12,steer:Math.sin(k*.5)*.32};
  const steer=p=>new T.Vector3(...p).applyAxisAngle(new T.Vector3(0,1,0),-state.steer).toArray();
  for(const pov of [false,true])for(const gender of ['male','female']){
   pose(state,steer,pov,gender);
   if(!cache.has(gender))cache.set(gender,meshes.map(o=>o.geometry));
   const stored=cache.get(gender);
   meshes.forEach((o,i)=>{
    assert.equal(o.geometry,stored[i]);assert.equal(o.material,material);
    assert.equal(o.visible,!pov||![0,2,9,10].includes(i))
   });
   for(const [i,side] of [-1,1].entries()){
    const contact=meshes[7+i].position.clone().add(new T.Vector3(0,-.083,-.039));
    assert(contact.distanceTo(new T.Vector3(...pedal(side,state.pedal)))<1e-10);
    assert.deepEqual(meshes[13+i].position.toArray(),steer(hand(side)))
   }
  }
 }
 const m=cache.get('male'),f=cache.get('female');
 for(const i of [0,1,2,7,8,9,10,11,12])assert.notEqual(m[i],f[i]);
 for(const i of [3,4,5,6,13,14])assert.equal(m[i],f[i]);
 const verts=gs=>gs.reduce((n,g)=>n+g.attributes.position.count,0);
 assert(verts(f)-verts(m)<400);
 for(const g of new Set([...m,...f])){
  for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite));
  assert(g.index.array.every(i=>i<g.attributes.position.count))
 }
});

test('Changing avatars during a turn, in a car and between rides preserves state',()=>{
 const cam=new T.PerspectiveCamera(62,1.5,.04,300),scene=new T.Scene();
 const data={obstacles:[],layout:{ways:[{width:16,points:[[0,-100],[0,100]],kind:'road'}]}};
 const nav={open:()=>true,height:()=>0,clear:()=>true},p=[0,0];
 const ride=createRide({T,cam,scene,data},nav);
 assert.equal(ride.setGender('female'),'female');
 assert.equal(ride.setGender(undefined),'female');
 assert(ride.mount('bike',p,0));
 const owner=scene.children.find(o=>o.userData.dynamicRide);
 const bike=owner.children.at(-1);
 const visibleMeshes=()=>{const ids=[];bike.traverseVisible(m=>{if(m.isMesh)ids.push(m.uuid)});return ids};
 for(let k=0;k<24;k++)ride.update(1/60,p,{throttle:.96,steer:-.4});
 const held=[...p,ride.yaw,ride.speed];
 for(const mode of [false,true]){
  ride.setPOV(mode);
  const ids=visibleMeshes();
  for(let i=0;i<30;i++){
   ride.setGender(i%2?'female':'male');
   assert.equal(ride.pov,mode);assert.deepEqual(visibleMeshes(),ids);
   assert.deepEqual([...p,ride.yaw,ride.speed],held)
  }
 }
 assert(ride.mount('car',p,0));const count=owner.children.length;
 ride.setGender('male');assert.equal(ride.kind,'car');assert(!ride.pov);
 assert(ride.mount('bike',p,0));assert.equal(ride.gender,'male');
 assert.equal(owner.children.length,count);assert(bike.visible)
});
