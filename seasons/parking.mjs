// Supplemental fixed vehicles only. The playable models and the pink-bike
// stations live in ride.mjs. No textures, network requests or point lights.
import {parkingSpaces} from './parkingPlan.mjs';
import {shell,coat,TAU} from './rideMesh.mjs';
import {fleetCar,fleetPaint} from './rideCar.mjs';
import {altitude} from '../grade/relief.mjs';

const {sin,cos,PI,min,max}=Math;
const layer=22;
const carLimit=[0,75,105,139],bikeLimit=[0,48,70,91];
const carDetail=[0,12,22,31],bikeDetail=[0,9,16,23];
// At the gate, a small radius alone leaves the cars facing the camera
// across an aisle in silhouette. Rank nearby cars, with a fixed cap on
// full-detail instances instead of upgrading a complete row at once.
const lotDetail=[0,12,15,18],lotLimit=[0,66,79,94],lotCapacity=[0,2,3,4];
const byDistance=(a,b)=>a.rank-b.rank;
const black=coat(0x242932,.11),steel=coat(0xadb5ba,.54),tire=coat(0x22252c,.035);
function stationaryCycle(scooter,far){
 const m=shell(),{quad,box,rod,patch,ring}=m,c=fleetPaint;
 const tube=(a,b,r,k=c,t=r)=>rod(k,a,b,r,t,far?3:5,false);
 const axle=scooter?.536:.527,r=scooter?.221:.306;
 for(const s of [-1,1]){
  const z=s*axle;
  if(far){
   // A double-sided annulus still leaves a hole between the spokes.
   const p=(i,radius)=>[0,r+radius*cos(i*TAU/14),z+radius*sin(i*TAU/14)];
   const t=r-(scooter?.07:.041);
   for(let i=0;i<14;i++)quad(tire,p(i,t),p(i,r),p(i+1,r),p(i+1,t))
  }else{
   const d=scooter?.051:.024;
   ring(tire,0,r,z,r-d,d,d*1.31,15,4);
   if(scooter){
    rod(steel,[-.045,r,z],[.045,r,z],.144,.144,10);
    rod(black,[-.056,r,z],[.056,r,z],.083,.083,8)
   }else{
    for(let j=0;j<5;j++){
     const step=a=>[0,r+(r-d)*cos(a),z+(r-d)*sin(a)];
     tube(step(PI*j/5),step(PI+PI*j/5),.0042,steel)
    }
   }
   ring(c,0,r,z,r+.016,.008,scooter?.081:.034,8,3,-1.23,1.25);
   rod(black,[-.049,r,z],[.049,r,z],.041,.041,6)
  }
 }
 const front=[0,r,-axle],rear=[0,r,axle],stem=[0,.918,-.337];
 if(scooter){
  tube(front,[0,.757,-.416],.026,steel);
  tube([0,.173,-.304],[0,.817,-.413],.067,c,.092);
  if(far){
   box(black,0,.192,-.015,.302,.077,.683);
   box(c,0,.314,.213,.273,.291,.218);
   box(c,0,.514,.373,.32,.224,.596);
   box(black,0,.667,.334,.341,.095,.532)
  }else{
   // Rounded under-seat battery case and a padded rear bench.
   const round=(color,y,z,w,h,d)=>m.ell(color,0,y,z,w,h,d,9,5);
   round(black,.193,-.063,.165,.042,.364);
   round(c,.389,.259,.162,.234,.183);
   round(c,.505,.363,.185,.153,.329);
   round(black,.622,.36,.183,.063,.298);
   round(0x34343a,.665,.363,.169,.064,.281);
   round(c,.453,-.356,.179,.261,.099);
   for(const s of [-1,1]){
    tube([s*.173,.484,.292],[s*.137,.542,.586],.012,steel);
    tube([s*.132,.225,-.302],[s*.124,.364,-.383],.022,black);
    tube([s*.117,.642,.546],[s*.145,.638,.694],.014,steel);
    m.ell(black,s*.112,.217,-.091,.028,.015,.152,6,4)
   }
   tube([-.145,.638,.694],[.145,.638,.694],.013,steel)
  }
  tube([0,.27,.171],rear,.069,black);
  if(far)box(c,0,.821,-.406,.313,.171,.218);
  else{
   m.ell(c,0,.838,-.388,.185,.096,.121,10,5);
   m.ell(steel,0,.843,-.484,.129,.068,.046,9,5);
   m.ell(0xf9ecce,0,.843,-.513,.107,.051,.027,9,5)
  }
  patch(0xd03736,[0,.543,.673],[.24,0,0],[0,.065,0]);
  if(!far){
   tube([0,.71,-.389],stem,.026,black);
   for(const side of [-1,1]){
    tube([side*.161,.832,-.386],[side*.232,1.062,-.412],.009,steel);
    m.ell(black,side*.245,1.071,-.42,.053,.041,.021,7,4);
    m.ell(steel,side*.245,1.071,-.409,.048,.035,.017,7,4);
    tube([side*.138,.415,.436],[side*.063,r,axle],.017,steel)
   }
   box(0x467890,0,.444,.677,.18,.075,.013)
  }
 }else{
  const crank=[0,.271,.073],seat=[0,.823,.18],fork=[0,.683,-.426];
  tube(front,fork,.018);tube(fork,stem,.019,steel);
  tube(crank,seat,.023);tube(crank,rear,.019,black);
  tube(rear,[0,.691,.146],.015);tube(crank,fork,.032);
  tube([0,.498,.115],fork,.015);
  if(far)box(black,0,.848,.178,.167,.055,.206);
  else m.ell(black,0,.848,.178,.098,.043,.124,8,4);
  if(!far){
   tube([-.065,.26,.06],[.065,.26,.06],.095,c);
   box(steel,0,.666,.488,.146,.021,.249);
   tube([0,.637,.582],rear,.011,steel);
   box(0xbf3538,0,.67,.611,.079,.046,.019);
   box(black,0,.714,-.551,.281,.017,.194);
   for(const s of [-1,1]){
    tube([.144*s,.714,-.621],[.165*s,.90,-.673],.011,black);
    tube([.144*s,.714,-.451],[.165*s,.90,-.437],.009,black);
    tube([.165*s,.90,-.673],[.165*s,.90,-.437],.012,black);
    tube([-.166,.90,-.555+.118*s],[.166,.90,-.555+.118*s],.012,black);
    tube([.059*s,.263,.076],[.071*s,.263,.077+.125*s],.011,steel);
    box(black,.114*s,.269,.072+.125*s,.093,.025,.064)
   }
   patch(c,[0,.824,-.673],[-.243,0,0],[0,.073,0]);
   tube([0,.279,.231],[-.166,.008,.307],.01,black)
  }
 }
 tube([-.268,.917,-.337],[.268,.917,-.337],.016,black);
 if(!far)for(const s of [-1,1])tube([s*.196,.917,-.337],[s*.263,.913,-.216],.019,black);
 return m
}

// The contact is one quad, including the soft body silhouette and the
// two or four tyre contacts. Local xz and axle spacing survive instancing.
function contact(){
 const g=shell();
 g.quad(0,[-1,0,-1],[-1,0,1],[1,0,1],[1,0,-1]);
 for(let i=0;i<4;i++){
  g.paint[i*4]=g.positions[i*3];
  g.paint[i*4+1]=g.positions[i*3+2]
 }
 return g
}

// The campus uses different packed outputs on the two renderers. Do not
// render these with a forward material: fog/occlusion need camera distance.
const vertex=/* glsl */`
in vec4 paint;
in vec3 vehicleTint;
out vec4 finish;
out vec3 surfacePoint,worldN,bodyTint;
void main(){
 mat4 m=modelMatrix*instanceMatrix;
 vec4 p=m*vec4(position,1.);
 surfacePoint=p.xyz;
 worldN=mat3(m)*normal;
 finish=paint;
 bodyTint=vehicleTint;
 gl_Position=projectionMatrix*viewMatrix*p;
}
`;
const fragment=/* glsl */`
in vec4 finish;
in vec3 surfacePoint,worldN,bodyTint;
uniform vec3 sun,weatherLight;
layout(location=0)out vec4 pixel;
layout(location=1)out vec4 gbuffer;
void main(){
#ifdef GROUND
 vec2 p=abs(finish.xy),q=p*p,hub=(p-bodyTint.yz)*vec2(4.2,6.);
 float body=1.-smoothstep(.081,1.,length(q));
 float tyre=1.-smoothstep(.02,.98,dot(hub,hub));
 pixel=vec4(.006,.007,.010,min(.924,bodyTint.x*body+.524*tyre));
 gbuffer=vec4(0.);
#else
 vec3 n=normalize(worldN),v=cameraPosition-surfacePoint;
 float car=step(3.5,finish.w),dark=weatherLight.x;
 float snow=smoothstep(.65,.93,n.y)*weatherLight.y;
 vec3 base=mix(finish.rgb,bodyTint,car);
 float glass=step(1.9,finish.w)-car;
 vec3 env=mix(vec3(.021,.039,.061),vec3(.187,.31,.431),smoothstep(-.05,.83,reflect(-normalize(v),n).y));
 base=mix(base,env,glass);
 base=mix(mix(base,vec3(.829,.869,.918),.88*snow),vec3(.81,.81,.77),weatherLight.z);
 vec3 sky=mix(vec3(.51,.575,.668),vec3(.141,.16,.204),dark);
 vec3 beam=mix(vec3(1.03,.914,.749),vec3(.13,.12,.085),dark);
 float gloss=mix(min(finish.w,.713),.499,car)*(1.-snow)*(1.-weatherLight.z);
 vec3 eye=normalize(v);
 float edge=pow(max(1.-abs(dot(n,eye)),0.),3.);
 float shine=pow(max(0.,dot(n,normalize(sun+eye))),48.);
 vec3 c=base*(sky*(.785+.297*n.y)+beam*max(0.,dot(n,sun)));
 c+=gloss*(sky*(.271*edge+.092*max(0.,n.y))+beam*shine*.864);
 pixel=vec4(c,log(.0001+dot(c,vec3(.2126,.7152,.0722))));
 gbuffer=vec4(mat3(viewMatrix)*n,length(v));
#endif
}
`;
function paints({T,N,cam,rideLights}){
 const gpu=!!N&&!!cam.reversedDepth;
 const parameter=x=>gpu?N.uniform(x):{value:x};
 const sun=rideLights?.sun??parameter(new T.Vector3(-.68,.64,.36));
 const weatherLight=parameter(new T.Vector3());
 function make(ground){
  let mat;
  if(gpu){
   mat=new T.NodeMaterial();
   mat.depthFunc=T.GreaterEqualDepth;
   mat.fragmentNode=N.Fn(()=>{
    const {vec3,vec4,attribute,mix,positionWorld,cameraPosition,normalWorld}=N;
    const finish=attribute('paint','vec4');
    if(ground){
     const info=attribute('vehicleTint','vec3'),p=finish.xy.abs();
     const hub=p.sub(info.yz).mul(N.vec2(4.2,6));
     const body=N.float(1).sub(N.smoothstep(.081,1,p.mul(p).length()));
     const tyre=N.float(1).sub(N.smoothstep(.02,.98,hub.dot(hub)));
     return vec4(.006,.007,.010,N.min(.924,body.mul(info.x).add(tyre.mul(.524))))
    }
    const n=normalWorld.normalize(),v=cameraPosition.sub(positionWorld),eye=v.normalize();
    const car=N.step(3.5,finish.w),dark=weatherLight.x;
    const snow=N.smoothstep(.65,.93,n.y).mul(weatherLight.y);
    const glass=N.step(1.9,finish.w).sub(car);
    const env=mix(vec3(.021,.039,.061),vec3(.187,.31,.431),
     N.smoothstep(-.05,.83,N.reflect(eye.negate(),n).y));
    const tint=mix(mix(finish.rgb,attribute('vehicleTint','vec3'),car),env,glass);
    const snowy=mix(tint,vec3(.829,.869,.918),snow.mul(.88));
    const base=mix(snowy,vec3(.81,.81,.77),weatherLight.z);
    const sky=mix(vec3(.51,.575,.668),vec3(.141,.16,.204),dark);
    const beam=mix(vec3(1.03,.914,.749),vec3(.13,.12,.085),dark);
    const gloss=mix(N.min(finish.w,.713),.499,car).mul(N.float(1).sub(snow)).mul(N.float(1).sub(weatherLight.z));
    const edge=N.max(N.float(1).sub(n.dot(eye).abs()),0).pow(3);
    const shine=N.max(n.dot(sun.add(eye).normalize()),0).pow(48);
    const diffuse=sky.mul(n.y.mul(.297).add(.785)).add(beam.mul(N.max(n.dot(sun),0)));
    const reflected=sky.mul(edge.mul(.271).add(N.max(n.y,0).mul(.092))).add(beam.mul(shine.mul(.864)));
    return vec4(base.mul(diffuse).add(reflected.mul(gloss)),v.length())
   })()
  }else{
   mat=new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:vertex,fragmentShader:fragment,
    uniforms:{sun,weatherLight},defines:ground?{GROUND:1}:{}})
  }
  mat.toneMapped=false;mat.side=T.DoubleSide;
  if(ground){
   mat.depthWrite=false;mat.transparent=true;mat.forceSinglePass=true;
   mat.blending=T.CustomBlending;
   mat.blendSrc=T.SrcAlphaFactor;mat.blendDst=T.OneMinusSrcAlphaFactor;
   mat.blendSrcAlpha=T.ZeroFactor;mat.blendDstAlpha=T.OneFactor
  }
  return mat
 }
 return {surface:make(false),shadow:make(true),weatherLight:weatherLight.value}
}

// Build a fixed tangent frame through the two axles. Averaging at the
// contacts helps on sloped paving. Do not sample a stand or a nearby step.
function parkedPose(T,nav,p){
 const {x,z,yaw,kind,base,shape}=p,car=kind==='car',c=cos(yaw),s=sin(yaw);
 const ground=(u,v)=>base===undefined?nav.height(u,v):altitude(u,v)+base;
 const a=car?.79:.13,b=car?1.32:.54;
 const right=new T.Vector3(c,(ground(x+c*a,z+s*a)-ground(x-c*a,z-s*a))/(2*a),s).normalize();
 const fore=ground(x+s*b,z-c*b),rear=ground(x-s*b,z+c*b);
 const back=new T.Vector3(-s,(rear-fore)/(2*b),c).normalize();
 const up=back.clone().cross(right).normalize();
 right.crossVectors(up,back);
 const y=(fore+rear)/2-(car?.003:.004);
 const pose=new T.Matrix4().makeBasis(right,up,back).setPosition(x,y,z);
 const shadow=pose.clone().scale(new T.Vector3(car?1.426:shape==='scooter'?.372:.234,1,
   car?(shape==='compact'?2.595:2.836):1.091)).setPosition(x,y+.023,z);
 const lot=p.area==='southeast';
 const detail=lot?lotDetail:car?carDetail:bikeDetail;
 const limit=lot?lotLimit:car?carLimit:bikeLimit;
 return {x,y,z,car,shape,pose,shadow,lot,detail,limit,tint:new T.Color(p.color),lod:0,next:0,rank:0}
}

export function createParking(engine,nav){
 const {T,scene,cam}=engine;
 const root=new T.Group(),paint=paints(engine);
 root.name='实拍 · 停车带';root.userData.dynamicRide=true;root.layers.set(layer);
 cam.layers.enable(layer);scene.add(root);
 const fleet=parkingSpaces.map(p=>parkedPose(T,nav,p)),batches=[],nearby=[];
 function batch(shape,far,capacity){
  const ground=shape==='contact';
  const meshData=ground?contact():shape==='bike'||shape==='scooter'?
   stationaryCycle(shape==='scooter',far):fleetCar(shape,far);
  const geometry=meshData.finish(T);
  geometry.deleteAttribute('uv');
  const colors=new T.InstancedBufferAttribute(new Float32Array(capacity*3),3);
  geometry.setAttribute('vehicleTint',colors);
  const mesh=new T.InstancedMesh(geometry,ground?paint.shadow:paint.surface,capacity);
  mesh.name='parking/'+shape+(far?'/far':'');mesh.layers.set(layer);
  mesh.visible=false;mesh.count=0;root.add(mesh);
  const triangles=geometry.index.count/3;
  const dst={mesh,colors,triangles};
  batches.push(dst);
  return dst
 }
 const shadows=batch('contact',false,fleet.length);
 for(const shape of new Set(fleet.map(p=>p.shape))){
  const members=fleet.filter(p=>p.shape===shape);
  const near=batch(shape,false,members.length),far=batch(shape,true,members.length);
  for(const p of members){p.near=near;p.far=far}
 }
 const total=fleet.length,cars=fleet.filter(p=>p.car).length;
 const stats={total,cars,bikes:total-cars,visible:0,near:0,far:0,calls:0,triangles:0,quality:-1};
 const last=new T.Vector3(1e4,1e4,1e4);
 function upload(){
  stats.near=stats.far=stats.calls=stats.triangles=0;
  for(const b of batches)b.mesh.count=0;
  for(const p of fleet)if(p.lod){
   const b=p.lod===2?p.near:p.far,index=b.mesh.count++;
   b.mesh.setMatrixAt(index,p.pose);
   p.tint.toArray(b.colors.array,index*3);
   shadows.colors.setXYZ(shadows.mesh.count,p.car?.867:.412,p.car?.565:0,
    p.shape==='van'?.502:p.car?.469:.486);
   shadows.mesh.setMatrixAt(shadows.mesh.count++,p.shadow);
   if(p.lod===2)stats.near++;else stats.far++
  }
  for(const {mesh,colors,triangles} of batches){
   mesh.visible=mesh.count>0;
   if(!mesh.visible)continue;
   colors.needsUpdate=true;
   mesh.instanceMatrix.needsUpdate=true;
   // The buffer is shared by distant parts of campus. Drop the sphere
   // computed for the previous visible subset before the next cull.
   mesh.computeBoundingSphere();
   stats.calls++;
   stats.triangles+=mesh.count*triangles
  }
  stats.visible=stats.near+stats.far;
  root.visible=stats.visible>0
 }
 function update({x=cam.position.x,y=cam.position.y,z=cam.position.z,mode,weather,season,lamp=0,quality=2}={}){
  const q=min(3,max(0,quality|0)),light=paint.weatherLight;
  const dark=mode===2?0:min(1,max(0,lamp)),snow=season===3&&weather===3?1:0,clay=+(mode===2);
  const relight=light.x!==dark||light.y!==snow||light.z!==clay;
  if(relight)light.set(dark,snow,clay);
  const switched=stats.quality!==q;
  if(!switched&&(q===0||(last.x-x)**2+(last.z-z)**2+(last.y-y)**2<1.44))return relight&&stats.visible>0;
  stats.quality=q;last.set(x,y,z);
  // Hysteresis avoids thrashing both GPU buffers on small head motions.
  let dirty=switched;
  nearby.length=0;
  for(const p of fleet){
   const d2=(x-p.x)**2+(z-p.z)**2+(y-p.y)**2;
   const far=p.limit[q]+(p.lod?4:0);
   const near=p.detail[q]+(p.lod===2?2:0);
   p.next=!q||d2>far*far?0:d2>near*near?1:2;
   if(p.lot&&p.next===2){
    // Keep the current model through small changes in the distance order.
    p.rank=p.lod===2?d2*.8:d2;
    nearby.push(p)
   }
  }
  if(nearby.length>lotCapacity[q]){
   nearby.sort(byDistance);
   for(let i=lotCapacity[q];i<nearby.length;i++)nearby[i].next=1
  }
  for(const p of fleet)if(p.lod!==p.next){p.lod=p.next;dirty=true}
  if(dirty)upload();
  return dirty||relight&&stats.visible>0
 }
 function dispose(){
  scene.remove(root);
  for(const {mesh} of batches){mesh.dispose();mesh.geometry.dispose()}
  paint.surface.dispose();paint.shadow.dispose()
 }
 return {stats,update,dispose}
}
