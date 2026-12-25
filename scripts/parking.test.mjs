import {test} from 'bun:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {releaseLayout as data} from './release-layout.mjs';
import {mapPins} from '../seasons/placeSearch.mjs';
import {parking} from '../seasons/rideCourse.mjs';
import {parkingBounds,parkingSpaces} from '../seasons/parkingPlan.mjs';
import {createParking} from '../seasons/parking.mjs';

const {hypot,min,max}=Math;
const distance=([l,n,r,b],x,z)=>hypot(max(0,l-x,x-r),max(0,n-z,z-b));
const overlaps=([l,n,r,b],[x,z,u,v])=>l<u&&r>x&&n<v&&b>z;
const label=p=>p.area+' '+p.shape+' '+p.x+', '+p.z;

test('Film parking leaves mapped walks, tree trunks, lanes, pins and original vehicles clear',()=>{
 const pins=mapPins(data.layout);
 const rows=parking.map(parkingBounds);
 const roads=[];
 for(const {points,width,kind} of data.layout.ways){
  if(kind==='street')continue; // External avenue includes the parking shoulder.
  for(let i=1;i<points.length;i++){
   const [x,z]=points[i-1],dx=points[i][0]-x,dz=points[i][1]-z;
   if(dx||dz)roads.push({x,z,dx,dz,width})
  }
 }
 for(const p of parkingSpaces){
  const {x,z}=p,box=parkingBounds(p),id=label(p);
  assert(rows.every((q,j)=>parking[j]===p||!overlaps(box,q)),id+' overlapping vehicle');
  assert(pins.every(([,,,u,v])=>distance(box,u,v)>.82),id+' at entrance');
  assert(data.plants.every(([u,v])=>distance(box,u,v)>.5),id+' through tree');
  if(p.kind==='car')assert(data.obstacles.every(q=>!overlaps(box,q)),id+' on fixture');
  if(p.area==='bridge')assert(box[0]>-514.978&&box[2]<-510.516,id+' outside shoulder');
  if(p.area==='fence')assert(box[0]>-504.1&&box[2]<-501.45,id+' outside rack');
  // Even the circumscribed circle must be clear of every inner road/path.
  const radius=hypot(x-box[0],z-box[1]);
  for(const {x:u,z:v,dx,dz,width} of roads){
   const t=min(1,max(0,((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz)));
   assert(hypot(x-u-t*dx,z-v-t*dz)>width*.5+radius,id+' within mapped way')
  }
 }
});

function setup(){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera();
 const parking=createParking({T,scene,cam});
 return {...parking,root:scene.children[0],cam,scene}
}
test('Every LOD fits its collider and touches the ground, including all low-quality close-ups',()=>{
 const {root,cam,update,stats,dispose,scene}=setup();
 assert.equal(stats.total,parkingSpaces.length);
 assert.equal(root.children.length,13); // 6 shapes × 2 LODs, one shared contact mesh.
 assert.equal(root.userData.dynamicRide,true);
 for(const mesh of root.children){
  assert(mesh.isInstancedMesh&&mesh.layers.test(cam.layers));
  assert.equal(mesh.layers.mask,1<<22);
  const shape=mesh.name.split('/')[1],g=mesh.geometry;
  if(shape==='contact'){assert.equal(g.index.count,6);continue}
  for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite));
  const p=parkingSpaces.find(t=>t.shape===shape);
  const [,,w,d]=parkingBounds({...p,x:0,z:0,yaw:0});
  const {min:lo,max:hi}=g.boundingBox;
  assert(max(-lo.x,hi.x)<=w+.0001&&max(-lo.z,hi.z)<=d+.0001,mesh.name);
  assert(Math.abs(lo.y)<.008,mesh.name);
  if(mesh.name.endsWith('/far'))assert(g.index.count/3<=480,mesh.name)
 }
 const m=new T.Matrix4();
 for(const {shape,x,z} of parkingSpaces){
  update({quality:1,x,z,y:2});
  const mesh=root.getObjectByName('parking/'+shape);
  let visible=false;
  for(let i=0;i<mesh.count;i++){
   mesh.getMatrixAt(i,m);
   if(hypot(x-m.elements[12],z-m.elements[14])<.001)visible=true
  }
  assert(visible,shape+' hidden at minimum quality')
 }
 dispose();
 assert.equal(scene.children.length,0)
});
test('Distance, altitude and quality changes reuse instance buffers, stationary frames do not upload',()=>{
 const {root,update,stats,dispose}=setup();
 const anchor={x:-94,z:-177,y:2,mode:3,quality:2,season:3,weather:0,lamp:.3};
 assert(update(anchor));assert(stats.near>0&&stats.far>0);
 const version=()=>root.children.map(m=>[m.instanceMatrix.version,m.geometry.attributes.vehicleTint.version]);
 const before=version();
 assert(!update(anchor));
 assert(update({...anchor,weather:3}));
 assert.deepEqual(version(),before);
 for(const quality of [1,2,3]){
  for(const {x,z} of parkingSpaces){
   update({x,z,y:2,quality});
   assert(stats.calls<=12&&stats.triangles<40000,JSON.stringify(stats));
   assert.equal(stats.near+stats.far,stats.visible);
   assert.equal(root.children.filter(t=>t.visible).length,stats.calls)
  }
 }
 update({...anchor,y:260});
 assert.equal(stats.visible,0);
 update({...anchor,quality:0});
 assert.equal(stats.calls,0);
 assert.equal(stats.triangles,0);
 assert(!root.visible);
 update(anchor);
 assert(root.visible);
 dispose()
});
