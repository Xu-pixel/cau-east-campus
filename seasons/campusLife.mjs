import {lifeGeometry} from './lifeMesh.mjs';
import {lifePaint} from './lifePaint.mjs';
import {alight,createLoop} from './shuttleRoute.mjs';
import {cameraBoom} from './rideCourse.mjs';

const {min,max,hypot,sin,cos}=Math;
const pref='cau.life.v1',layer=23;
export function initialMotion(env=globalThis){
 const query=new URLSearchParams(env.location?.search).get('life');
 if(query==='0'||query==='1')return query==='1';
 try{
  const stored=env.localStorage?.getItem(pref);
  if(stored==='0'||stored==='1')return stored==='1'
 }catch{}
 return !env.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
}
export function createCampusLife(engine,nav,compact=false){
 const {T,scene,cam,data}=engine;
 const loop=createLoop(),cart=loop.at(0),look=new T.Vector3();
 const delta=compact?1000/12:1000/24;
 let enabled=initialMotion(),riding=false,firstPerson=false,temporary=false;
 let t=0,travel=0,last=-Infinity,mesh,paint,visible=false,bearing=0,tilt=0;
 let boom,arm=8.6,lastCamera=0;
 const frustum=new T.Frustum(),pv=new T.Matrix4(),sphere=new T.Sphere();
 let x0=Infinity,z0=Infinity,trees=[],treeSeason=false;
 const crossing={id:-1,x:0,z:0,fx:0,fz:0};
 const stats={instances:0,draws:0};
 function build(){
  const shape=lifeGeometry(T,compact);
  paint=lifePaint(engine);
  mesh=new T.InstancedMesh(shape.g,paint.mat,shape.size);
  shape.fill(mesh);
  mesh.name='四时 · 校园观光车、旗面、飞鸟和落叶';
  mesh.userData.dynamicRide=true;
  mesh.layers.set(layer);cam.layers.enable(layer);
  // These vertices move in world space on the GPU. Test the four small
  // envelopes here instead of using a campus-sized static bounding sphere.
  mesh.frustumCulled=false;scene.add(mesh);stats.instances=shape.size
 }
 function check(x,y,z,r){
  sphere.center.set(x,y,z);sphere.radius=r;
  return frustum.intersectsSphere(sphere)
 }
 function advance(dt){
  if(!enabled)return;
  t+=dt;travel+=dt;
  loop.at(travel,cart)
 }
 function surface(x,z,yaw){
  // Average tyre contacts where the crown of the road meets a ramp.
  const u=sin(yaw)*1.2,v=cos(yaw)*1.2;
  return (nav.height(x+u,z-v)+nav.height(x-u,z+v))*.5+.009
 }
 function crowns(x,z,active){
  if(!active){treeSeason=false;return}
  if(treeSeason&&(x-x0)**2+(z-z0)**2<64)return;
  x0=x;z0=z;treeSeason=true;
  const choices=[];
  for(const [a,b,h,r] of data.plants){
   if(!(h>=4&&r>1.3))continue;
   const d=(a-x)**2+(b-z)**2;
   if(d<625)choices.push({x:a,z:b,y:nav.height(a,b)+.07,h:min(6.4,h*.67),d})
  }
  choices.sort((a,b)=>a.d-b.d);trees=choices.slice(0,3)
 }
 function flock(day){
  const id=Math.floor(t/56),progress=t%56;
  if(!day||progress>22)return 0;
  if(crossing.id!==id){
   cam.getWorldDirection(look);
   const r=hypot(look.x,look.z)||1;
   const fx=look.x/r,fz=look.z/r;
   Object.assign(crossing,{id,x:cam.position.x+fx*123,z:cam.position.z+fz*123,
    y:max(cam.position.y+16,48+id%3*4),fx:-fz,fz:fx,angle:Math.atan2(fx,-fz)})
  }
  const s=(progress-11)*10.5;
  crossing.a=crossing.x+crossing.fx*s;crossing.b=crossing.z+crossing.fz*s;
  return Math.max(0,min(1,progress*.5,(22-progress)*.5))
 }
 function test(area){
  const {x,y,z}=cam.position;
  cam.updateMatrixWorld();cam.updateProjectionMatrix();
  frustum.setFromProjectionMatrix(pv.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse),cam.coordinateSystem,cam.reversedDepth);
  const snow=area.weather===3||area.season===3;
  crowns(x,z,y<10&&(snow||area.season===2));
  const wing=flock(area.lamp<.65&&area.weather!==2);
  const dx=x-cart.x,dz=z-cart.z,near=dx*dx+dz*dz;
  const c=cos(cart.yaw),s=sin(cart.yaw);
  // Avoid clipping through the cabin without hiding the shuttle when a
  // passenger steps onto the kerb alongside it.
  const inside=near<9&&Math.abs(dx*c+dz*s)<1.18&&Math.abs(dx*s-dz*c)<2.2&&y<surface(cart.x,cart.z,cart.yaw)+2.42;
  const showCart=riding?!firstPerson:near<225**2&&!inside&&check(cart.x,1.3,cart.z,3);
  const showFlag=(x+23.66)**2+(z-230.32)**2<220**2&&check(-23.66,15.87,230.32,2.24);
  const flying=wing>0&&check(crossing.a,crossing.y,crossing.b,27);
  const drift=treeSeason&&trees.some(q=>check(q.x,q.y+q.h*.5,q.z,5));
  if(!(showCart||showFlag||flying||drift))return false;
  if(!mesh)build();
  paint.bus.set(cart.x,surface(cart.x,cart.z,cart.yaw),cart.z,cart.yaw);
  paint.env.set(t,cart.s/.29,Number(showCart),Number(snow));
  paint.sky.set(area.lamp,t,Number(snow),crossing.angle||0);
  if(flying)paint.flock.set(crossing.a,crossing.y,crossing.b,wing);
  else paint.flock.set(0,0,0,0);
  for(let i=0;i<3;i++){
   const q=drift&&trees[i];
   if(q)paint.trees[i].set(q.x,q.y,q.z,q.h);
   else paint.trees[i].set(0,0,0,0)
  }
  return true
 }
 let previous=false;
 function draw(area){
  visible=enabled&&test(area);
  if(mesh)mesh.visible=visible;
  stats.draws=Number(visible);
  const motion=previous||visible;previous=visible;
  return motion
 }
 function due(now,area){
  if(!enabled||now-last<(visible?delta:285))return false;
  last=now;
  // Never wake an idle renderer for an off-screen bird or a distant vehicle.
  return visible||test(area)
 }
 function toggle(value,remember=true){
  enabled=value;
  if(!enabled&&mesh)mesh.visible=false;
  if(remember)try{localStorage.setItem(pref,enabled?'1':'0')}catch{}
 }
 function board(x,z){
  temporary=!enabled;
  if(temporary)toggle(true,false);
  if(hypot(cart.x-x,cart.z-z)>18)travel=loop.nearest(x,z).time;
  loop.at(travel,cart);
  riding=true;firstPerson=false;bearing=tilt=0;arm=8.6
 }
 function dismount(){
  riding=false;
  if(temporary){toggle(false,false);temporary=false}
  return alight(cart,nav)
 }
 function camera(){
  const {x,z,yaw}=cart;
  const ground=surface(x,z,yaw);
  const f=firstPerson;
  const angle=f?yaw:yaw+bearing-.23;
  let d=-2.11,h=1.76,pitch=-.026;
  if(!f){
   // Retract before the near plane crosses a wall. Restore the arm gently
   // using elapsed simulation time, even when the renderer skips frames.
   boom??=cameraBoom(data.layout?.buildings);
   const full=cam.aspect<.9?8.6:7.85,limit=boom(x,z,angle,full);
   d=arm=min(limit,arm+(full-arm)*(1-Math.exp(-8*(t-lastCamera))));
   const lift=2.2*(1-d/full);
   h=3.63+lift;
   pitch=-Math.atan2(full*Math.tan(.206)+lift,d)
  }
  lastCamera=t;
  cam.position.set(x-sin(angle)*d,ground+h,z+cos(angle)*d);
  cam.rotation.set(pitch+tilt,f?-yaw-bearing:-angle,0,'YXZ');
  cam.near=.065;cam.fov=cam.aspect<.9?77:58;
  cam.updateProjectionMatrix()
 }
 function pan(dx,dy){
  bearing=max(-Math.PI,min(Math.PI,bearing+dx));
  tilt=max(-.52,min(.9,tilt+dy))
 }
 function pov(){firstPerson=!firstPerson;tilt=bearing=0}
 function dispose(){
  if(!mesh)return;
  cam.layers.disable(layer);scene.remove(mesh);mesh.dispose();mesh.geometry.dispose();paint.mat.dispose();
  mesh=paint=null;visible=previous=false;
  stats.instances=stats.draws=0
 }
 return {advance,due,draw,toggle,board,dismount,camera,pan,pov,dispose,stats,cart,
  get enabled(){return enabled},get riding(){return riding},get firstPerson(){return firstPerson}}
}
