import {rideNetwork,rideStations,advanceRide,bearing,clamp,chassis} from './rideCourse.mjs';
import {ridePaint} from './ridePaint.mjs';
import {footprint} from './rideMesh.mjs';
import {cycle,parkedCycle,crank,hub,pivot} from './rideBike.mjs';
import {rider} from './ridePerson.mjs';
import {hatch,parkedCar,hubPoint} from './rideCar.mjs';

const {sin,cos,abs,exp,max,min,atan2,tan,hypot}=Math;
const layer=18;
function showInMainCamera(group){
 group.traverse(item=>item.layers.set(layer));
 group.userData.dynamicRide=true;
 return group
}
function join(T,parent,shape,mat,at){
 const mesh=new T.Mesh(shape.finish(T),mat);
 if(at)mesh.position.set(...at);
 parent.add(mesh);
 return mesh
}

function shadow(kind){
 const bike=kind==='bike';
 const shade=bike?footprint(.99,.32,.32):footprint(2.58,1.258,.61);
 const spot=footprint(bike?.149:.261,bike?.061:.189,.68);
 for(const dir of [-1,1]){
  if(bike)shade.append(spot,0,.001,dir*.558);
  else for(const x of [-.79,.79])shade.append(spot,x,.001,dir*1.31)
 }
 return shade
}

function bicycle(T,root,paint,initial){
 const shape=cycle(),rack=new T.Group(),fork=new T.Group();
 root.add(rack);rack.add(fork);
 join(T,rack,shape.body,paint.body);
 const caster=new T.Vector3(0,.909,.417).normalize(),origin=new T.Vector3(...pivot);
 fork.position.copy(origin);
 join(T,fork,shape.fork,paint.body).position.copy(origin).multiplyScalar(-1);
 const tyre=shape.tire.finish(T),front=new T.Mesh(tyre,paint.body),rear=front.clone();
 fork.add(front);rack.add(rear);
 front.position.set(...hub).sub(origin);
 rear.position.set(0,.309,.558);
 const pedals=shape.drives.map(s=>join(T,rack,s,paint.body,crank));
 const steerPoint=p=>new T.Vector3(...p).sub(origin).applyQuaternion(fork.quaternion).add(origin).toArray();
 const student=rider(T,rack,paint.body,initial);
 let last=null;
 return (s,pov,gender)=>{
  rack.rotation.z=s.roll;
  fork.quaternion.setFromAxisAngle(caster,-s.steer);
  if(s!==last)front.rotation.x=rear.rotation.x=0;
  front.rotation.x+=(s.spin-rear.rotation.x)/cos(s.steer);
  rear.rotation.x=s.spin;last=s;
  for(const crank of pedals)crank.rotation.x=s.pedal;
  student(s,steerPoint,pov,gender)
 }
}
function automobile(T,root,paint){
 const {body,tire}=hatch();
 const shell=join(T,root,body,paint.body);
 const geo=tire.finish(T),parts=[];
 for(const k of [-1,1])for(const sign of [-1,1]){
  const tread=new T.Mesh(geo,paint.body);root.add(tread);
  tread.position.set(...hubPoint(sign,k));
  parts.push(tread)
 }
 let last=null,phase=0;
 return s=>{
  shell.rotation.z=s.roll;
  const t=tan(s.steer),ds=s.spin-(s===last?phase:0);
  // Ackermann geometry. The wheels share a turning centre and travel
  // different distances along their circular tracks.
  for(const tire of parts){
   const scale=1-tire.position.x*t/chassis.car.axle;
   const lateral=tire.position.z<0?t:0;
   const roll=(s===last?tire.rotation.x:0)+ds*hypot(scale,lateral);
   tire.rotation.set(roll,-atan2(lateral,scale),0,'YXZ')
  }
  last=s;phase=s.spin;
  paint.brake.value=Number(s.braking)
 }
}
function roadPlane(nav,x,z,yaw,kind){
 const d=chassis[kind].axle*.5;
 const u=sin(yaw)*d,v=cos(yaw)*d;
 const a=nav.height(x+u,z-v),b=nav.height(x-u,z+v);
 return {y:(a+b)*.5,grade:clamp(atan2(a-b,d*2),-.178,.178)}
}

// One shared shape and a soft contact patch per visible parking row. Parking
// positions and the navigation obstacles both originate from rideStations.
function addParking(T,nav,owner,paint){
 for(const kind of ['bike','car']){
  const car=kind==='car',shape=(car?parkedCar():parkedCycle()).finish(T);
  const distant=car?null:parkedCycle(true).finish(T);
  const shade=shadow(kind).finish(T),tmp=new T.Object3D();
  const soft=car?null:footprint(.98,.31,.32).finish(T);
  for(const station of rideStations){
   const row=station.parked.filter(p=>p.kind===kind);
   if(!row.length)continue;
   const lod=new T.LOD();
   for(const {x,z} of row){lod.position.x+=x;lod.position.z+=z}
   lod.position.multiplyScalar(1/row.length);
   owner.add(lod);
   const level=(geometry,ground,distance)=>{
    const group=new T.Group();
    const items=new T.InstancedMesh(geometry,paint.body,row.length);
    const shadows=new T.InstancedMesh(ground,paint.shadow,row.length);
    group.add(items,shadows);lod.addLevel(group,distance,.12);
    row.forEach(({x,z,yaw},i)=>{
     const {grade,y}=roadPlane(nav,x,z,yaw,kind);
     tmp.rotation.set(grade,-yaw,0,'YXZ');tmp.position.set(x-lod.position.x,y+.006,z-lod.position.z);tmp.updateMatrix();
     items.setMatrixAt(i,tmp.matrix);
     tmp.position.y+=.014;tmp.updateMatrix();shadows.setMatrixAt(i,tmp.matrix)
    });
    items.computeBoundingSphere();shadows.computeBoundingSphere()
   };
   level(shape,shade,0);
   if(!car)level(distant,soft,17);
   lod.addLevel(new T.Group(),car?125:96,.12)
  }
 }
}

export function createRide(engine,nav){
 const {T,scene,cam,data}=engine;
 const network=rideNetwork(data,nav),models=new Map();
 const container=new T.Group();
 container.name='校园交通 · 纪念单车与汽车';
 const paint=ridePaint(engine);
 addParking(T,nav,container,paint);
 scene.add(showInMainCamera(container));cam.layers.enable(layer);
 let state=null,model=null,pov=false,catchingUp=false,interval=1/60;
 let gender='male';
 function setGender(next){
  if((next==='female'||next==='male')&&gender!==next){
   gender=next;
   if(state?.kind==='bike')model.pose(state,pov,gender)
  }
  return gender
 }
 let offset=0,tilt=0,delay=0,heading=0,arm=0,ground=0,gazeY=0;
 function actor(kind){
  if(models.has(kind))return models.get(kind);
  const group=new T.Group();
  group.name=kind==='bike'?'中国农业大学 · 建校 120 周年单车':'校园小汽车';
  const pose=kind==='bike'?bicycle(T,group,paint,gender):automobile(T,group,paint);
  const shade=join(T,group,shadow(kind),paint.shadow);
  shade.position.y=.013;
  container.add(showInMainCamera(group));
  const result={group,pose};
  models.set(kind,result);return result
 }
 function place(){
  const {x,z,yaw,kind}=state;
  const {grade,y}=roadPlane(nav,x,z,yaw,kind);
  model.group.position.set(x,y+.005,z);
  model.group.rotation.set(grade,-yaw,0,'YXZ');
  model.pose(state,pov,gender);
  ground=y
 }
 function stop(){
  if(!state)return;
  model.group.visible=false;model=null;state=null;pov=false;
  offset=tilt=delay=arm=0;catchingUp=false;paint.brake.value=0
 }
 function mount(kind,p,yaw,id){
  const found=network.find(kind,p,yaw,id);
  if(!found)return false;
  stop();
  model=actor(kind);model.group.visible=true;
  state={kind,...found,velocity:0,roll:0,steer:0,pedal:.46,spin:0,braking:false,blocked:false};
  p[0]=state.x;p[1]=state.z;delete p.deck;
  heading=state.yaw;arm=8.2;catchingUp=false;
  place();gazeY=ground;return true
 }
 function exit(p){
  if(!state)return false;
  const [x,z]=network.exit(state.kind,p,state.yaw);
  stop();p[0]=x;p[1]=z;delete p.deck;return true
 }
 function look(dx,dy){
  if(!state)return;
  offset=pov?clamp(offset+dx,-1.30,1.30):bearing(offset+dx);
  tilt=pov?clamp(tilt+dy,-.371,.98):clamp(tilt+dy,-.84,.51);
  delay=1.62
 }
 function setPOV(next){
  pov=state?.kind==='bike'&&!!next;
  offset=tilt=delay=0;catchingUp=false;
  if(state){heading=state.yaw;model.pose(state,pov)}
  return pov
 }
 function update(dt,p,control={}){
  if(!state||!(dt>0))return false;
  dt=min(dt,.132);interval=dt;
  const steer=state.steer,roll=state.roll,brake=state.braking,blocked=state.blocked;
  const moved=advanceRide(state,network,dt,control);
  p[0]=state.x;p[1]=state.z;
  const changed=moved||roll!==state.roll||steer!==state.steer||brake!==state.braking||blocked!==state.blocked;
  if(changed)place();
  const before=heading,prev=gazeY,dx=offset,dy=tilt;
  delay=max(0,delay-dt);
  if(delay===0&&abs(state.velocity)>.1){
   const k=exp(-dt*2.26);
   offset*=k;tilt*=k
  }
  heading+=bearing(state.yaw-heading)*(1-exp(-dt*(pov?14:8.26)));
  gazeY+=(ground-gazeY)*(1-exp(-dt*12));
  return changed||catchingUp||abs(before-heading)+abs(prev-gazeY)+abs(dx-offset)+abs(dy-tilt)>1e-5
 }
 function camera(camera=cam){
  if(!state)return;
  const {x,z,kind,yaw}=state,bike=kind==='bike';
  const theta=heading+offset;
  const portrait=clamp(1-camera.aspect,0,.62);
  if(camera.view?.enabled)camera.clearViewOffset();
  camera.near=.054;
  if(pov){
   const back=.12+portrait*.374;
   camera.position.set(x-sin(yaw)*back,gazeY+1.505,z+cos(yaw)*back);
   camera.rotation.set(-.421+portrait*.164+max(tilt,-.371+portrait*.213),-theta,state.roll*.117,'YXZ');
   return
  }
  const desire=(bike?3.49:5.84)+portrait*(bike?.81:3.22);
  const lift=(bike?.307:.281)-tilt;
  const limit=network.boom(x,z,theta,desire);
  // Shorten instantly on an obstruction. If the bumper is already at a
  // wall, move above the roof rather than through either object.
  arm=min(limit,arm+(limit-arm)*(1-exp(-interval*8.8)));
  catchingUp=limit-arm>.002;
  const blend=clamp(1-arm/desire,0,1);
  const target=gazeY+(bike?1.31:1.42)-blend*.52;
  const h=max(gazeY+.61,target+arm*Math.tan(lift)+blend*(bike?2.97:4.97));
  camera.position.set(x-arm*sin(theta),h,z+arm*cos(theta));
  camera.rotation.set(atan2(target-h,arm),-theta,0,'YXZ')
 }
 function fov(aspect){
  return pov?84+clamp(1-aspect,0,.66)*23:62+clamp(1-aspect,0,.64)*27
 }
 function light(value){
  paint.evening.value=value?1:0
 }
 return {
  get active(){return !!state},get kind(){return state?.kind??null},get pov(){return pov},
  get speed(){return state?abs(state.velocity)*3.6:0},get yaw(){return state?.yaw??heading},
  get blocked(){return !!state?.blocked},get stations(){return rideStations},
  get gender(){return gender},
  find:network.find,mount,exit,stop,update,look,camera,fov,light,setPOV,setGender
 }
}
