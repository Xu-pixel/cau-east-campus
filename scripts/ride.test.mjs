import {test} from 'bun:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {releaseLayout as data} from './release-layout.mjs';
import {navigation} from '../grade/nav.mjs';
import {mapPins} from '../seasons/placeSearch.mjs';
import {fieldRoutes} from '../seasons/fieldRoutes.mjs';
import {rideNetwork,withRideParking,advanceRide,rideStations,parking,chassis} from '../seasons/rideCourse.mjs';
import {createRide} from '../seasons/ride.mjs';

const added=withRideParking(data),nav=navigation(added),lanes=rideNetwork(data,nav);
const pins=mapPins(data.layout),pin=name=>pins.find(p=>p[0]===name);
const dist=([a,b],[x,z])=>Math.hypot(x-a,z-b);
const dorms=['一号公寓','二号公寓','三号公寓'],gates=data.layout.gates.map(([name])=>name);
const pose=(kind,spot)=>({kind,...spot,velocity:0,steer:0,spin:0,pedal:0,roll:0,blocked:false});

test('Parked vehicles block their footprints, leaving map pins and welcome walks open',()=>{
 assert.equal(withRideParking(added),added);
 assert.equal(added.obstacles.length,data.obstacles.length+parking.length);
 assert.notEqual(added.obstacles,data.obstacles);
 for(const {x,z} of parking)assert(!nav.open(x,z));
 for(const [name,,,x,z] of pins)assert(nav.open(x,z),name);
 assert(pin('校医院'));
 const route=(from,to)=>{
  const p=pin(from).slice(3,5),q=pin(to).slice(3,5);
  const way=nav.route(p,q);
  assert(way?.length&&dist(way.at(-1),q)<.06,from+' → '+to)
 };
 for(const gate of gates)route(gate,'体育馆');
 for(const home of dorms){
  route('体育馆',home);
  for(const to of ['公寓一食堂','公寓二食堂','公寓三食堂','风味餐厅','第一教学楼'])route(home,to)
 }
},30000);

test('Existing field walks still pass parked rows in both directions, including deck transitions',()=>{
 const views=[],field=fieldRoutes(views);
 for(const [id,b] of field.targets){
  const a=field.pose(id)??[views[id][2][0],views[id][2][2]];
  for(const [start,end] of [[a,b],[b,a]]){
   const p=Object.assign([],start),label=views[id][0];
   const path=field.course(id,nav,p,end)??nav.route(p,end);
   assert(path?.length&&dist(path.at(-1),end)<.06,label);
   for(const q of path){
    if(!p.deck&&!q.deck)assert(nav.clear(p,q,.286),label);
    const n=Math.max(1,Math.ceil(dist(p,q)/.072)),dx=(q[0]-p[0])/n,dz=(q[1]-p[1])/n;
    for(let i=0;i<n;i++)nav.move(p,dx,dz);
    assert(dist(p,q)<.025&&!!p.deck===!!q.deck,label)
   }
  }
 }
},30000);

test('Every gate and residence has a ride preview with a reachable dismount',()=>{
 for(const name of [...gates,...dorms]){
  const [,x,z,a,b]=pin(name);
  for(const kind of ['bike','car']){
   const p=[a,b],spot=lanes.find(kind,p,Math.atan2(a-x,z-b));
   assert(spot&&lanes.fits(kind,spot.x,spot.z,spot.yaw),name+' '+kind);
   assert.deepEqual(p,[a,b]);
   assert.equal(spot.distance,dist(p,[spot.x,spot.z]));
   assert(spot.distance<=(kind==='bike'?1:30),name);
   const s=pose(kind,spot);
   for(let i=0;i<90;i++)advanceRide(s,lanes,1/60,{throttle:1});
   assert(!s.blocked&&dist([s.x,s.z],[spot.x,spot.z])>2,name);
   assert(nav.open(...lanes.exit(kind,[s.x,s.z],s.yaw)),name)
  }
 }
 assert.equal(lanes.find('car',[0,0],0,'arena'),null);
 assert.equal(lanes.find('bike',[0,0],0,'invalid'),null);
 assert.equal(lanes.find('bike',[0,NaN]),null)
});

test('Every marked station starts on the advertised spot with room to pull away',()=>{
 assert.equal(new Set(rideStations.map(r=>r.id)).size,rideStations.length);
 for(const {kinds,id,x,z,yaw} of rideStations)for(const kind of kinds){
  const at=lanes.find(kind,[0,0],0,id);
  assert(at&&dist([x,z],[at.x,at.z])<.01,id);
  assert(lanes.boom(x,z,yaw,6)>5,id);
  const s=pose(kind,at);
  for(let i=0;i<90;i++)advanceRide(s,lanes,1/30,{throttle:1});
  assert(!s.blocked&&dist([s.x,s.z],[x,z])>(kind==='car'?11:8),id);
  for(let i=0;i<40;i++)advanceRide(s,lanes,1/30,{brake:true});
  assert.equal(s.velocity,0)
 }
});

test('The car respects road edges and both vehicles stop before a thin wall, even at low FPS',()=>{
 const ways=[{kind:'road',width:6,points:[[0,-25],[0,25]]}];
 const wall=[-3,-9,3,-8.98];
 const slab={bounds:[-25,25,-25,25],layout:{ways,pads:[[-25,-25,25,25]]},obstacles:[wall]};
 const net=rideNetwork(slab,{...navigation(slab),height:()=>0});
 assert(!net.fits('car',4,0,0));
 assert(net.fits('bike',4,0,0));
 assert(net.boom(0,-6,Math.PI,6)<3);
 for(const kind of ['bike','car']){
  const s=pose(kind,{x:0,z:0,yaw:0});
  advanceRide(s,net,.001,{throttle:1});
  assert(s.velocity>0);
  for(let i=0;i<36;i++)advanceRide(s,net,.13,{throttle:1,boost:true});
  const front=s.z-chassis[kind].length;
  assert(s.blocked&&s.velocity===0&&front>-8.98&&front<-8.5);
  const stop=s.z;
  for(let i=0;i<10;i++)advanceRide(s,net,.13,{throttle:-1});
  assert(!s.blocked&&s.z>stop+1);
  const spin=s.spin;
  for(let i=0;i<8;i++)advanceRide(s,net,.1,{throttle:-1,steer:1});
  assert(s.spin>spin&&s.yaw<0&&s.roll!==0)
 }
});

test('The third-person camera follows actual geometry, rider POV toggles safely and meshes are reused',()=>{
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(60,1.6,.1,300),p=[0,0];
 const ride=createRide({T,cam,scene,data},nav);
 assert(!ride.active&&cam.layers.isEnabled(18));
 const root=scene.children.find(c=>c.userData.dynamicRide);
 assert(root);
 assert(ride.mount('bike',p,0,'arena'));
 const bike=root.children.at(-1);
 ride.camera();const chase=cam.position.clone();
 assert(chase.y>nav.height(...p)+2);
 assert(ride.setPOV(true));ride.camera();
 assert(ride.pov&&chase.distanceTo(cam.position)>3);
 assert(ride.fov(.5)>ride.fov(1.6));
 assert(!ride.setPOV(false));ride.camera();
 assert(cam.position.distanceTo(chase)<1e-6);
 const yaw=ride.yaw;
 for(let i=0;i<48;i++)ride.update(1/60,p,{steer:.24,throttle:1});
 assert(ride.yaw>yaw&&ride.speed>1);
 ride.look(.4,.3);ride.camera();
 assert(cam.position.toArray().every(Number.isFinite));
 assert(ride.mount('car',p,0,'avenue'));
 assert(!bike.visible&&!ride.setPOV(true));
 assert(ride.exit(p)&&nav.open(...p)&&!ride.active);
 const count=root.children.length;
 assert(ride.mount('bike',p,0,'arena'));
 assert(bike.visible&&root.children.length===count);
 ride.stop();assert(!bike.visible);
 // At a distance the 21-bike row remains two draws with cheaper geometry.
 const rack=root.children.find(c=>c.isLOD&&c.levels[0].object.children[0].count>=20);
 assert(rack);
 const [near,far,hidden]=rack.levels;
 const cost=level=>level.object.children.reduce((n,m)=>n+m.geometry.index.count/3,0);
 assert(near.object.children.length===2&&far.object.children.length===2);
 assert(cost(far)<cost(near)/4&&cost(hidden)===0);
 const checked=new Set();
 root.traverse(object=>{
  assert(object.layers.isEnabled(18)&&!object.layers.isEnabled(0));
  if(!object.isMesh||checked.has(object.geometry))return;
  checked.add(object.geometry);
  const {attributes,index}=object.geometry,verts=attributes.position.count;
  for(const key of ['position','normal','uv','paint']){
   assert.equal(attributes[key].count,verts);
   assert(attributes[key].array.every(Number.isFinite))
  }
  assert(index.count%3===0&&index.array.every(i=>i<verts));
  const p=attributes.position.array;
  for(let i=0;i<index.count;i+=3){
   const a=index.array[i]*3,b=index.array[i+1]*3,c=index.array[i+2]*3;
   const x=p[b]-p[a],y=p[b+1]-p[a+1],z=p[b+2]-p[a+2];
   const u=p[c]-p[a],v=p[c+1]-p[a+1],w=p[c+2]-p[a+2];
   assert((y*w-z*v)**2+(z*u-x*w)**2+(x*v-y*u)**2>1e-19)
  }
 });
 assert(checked.size<30)
});
