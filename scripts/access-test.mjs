import {build,K} from '../grade/site.mjs';
import {navigation} from '../grade/nav.mjs';
import {rideNetwork,withRideParking} from '../seasons/rideCourse.mjs';
import {alight,createLoop} from '../seasons/shuttleRoute.mjs';
import {checkSurveySeam} from './survey-seam.mjs';
import assert from 'node:assert/strict';
const parts=new Map(),min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
let vertices=0,indices=0,degenerate=0;
const data=build({emit:b=>{
 if(!b.name.includes('公三攀岩场'))return;
 const p=b.position;
 assert.equal(b.normal.length,p.length);assert.equal(b.color.length,p.length*4/3);
 for(let i=0;i<p.length;i++){
  const a=p[i];assert(Number.isFinite(a));const j=i%3;
  min[j]=Math.min(a,min[j]);max[j]=Math.max(a,max[j]);
 }
 const tri=b.index;
 for(let i=0;i<tri.length;i+=3){
  const a=tri[i]*3,q=tri[i+1]*3,c=tri[i+2]*3;
  assert(a<p.length&&q<p.length&&c<p.length);
  const u=p[q]-p[a],v=p[q+1]-p[a+1],w=p[q+2]-p[a+2],x=p[c]-p[a],y=p[c+1]-p[a+1],z=p[c+2]-p[a+2];
  if(Math.hypot(v*z-y*w,w*x-z*u,u*y-x*v)<1e-9)degenerate++;
 }
 vertices+=p.length/3;indices+=b.index.length;
 parts.set(b.name,(parts.get(b.name)||0)+b.index.length/3);
}});
console.log('bounds',min,max,vertices,indices/3,'degenerate',degenerate);
console.log(Object.fromEntries(parts));
checkSurveySeam(data.layout.ways);
const nav=navigation(data);
const tests=[[[176.18,61.95],[169.57,46.94]],[[169.46,46.78],[163.41,46.19]],[[172.87,46.2],[172.1,35.65]],[[186.33,46.7],[174.04,44.35]],[[160.74,60.32],[168.02,46.21]],[[113,46.05],[175,46.05]],[[153,57.2],[191,57.2]],[[68.95,60.24],[168.4,46.12]]];
let fails=0;
for(const [a,b] of tests){
 let start=nav.spawn(...a),route=nav.route(start,b);
 const end=route.at(-1)||[0,0],delta=Math.hypot(end[0]-b[0],end[1]-b[1]);
 let pt=start,clear=true;
 for(const next of route){if(!nav.clear(pt,next,.285))clear=false;pt=next}
 console.log(a,start,'to',b,nav.open(...b),route.length,delta.toFixed(2),clear);if(!clear||delta>1.12)fails++;
}
for(const p of [[166.5,40.7],[168.4,37],[165.1,42.81],[170.31,35.04],[173.44,41.29]])assert(!nav.open(...p));
assert(parts.size>=7);assert.equal(degenerate,0);assert.equal(fails,0);

// 与漫游使用同一份路面和停车碰撞。行人可走的路肩未必是车道，
// 因此先检查行车规则，再检查转动中的车身和下车路径。
function checkShuttle(scene){
 const site=withRideParking(scene),walk=navigation(site),drive=rideNetwork(site,walk);
 const loop=createLoop(),seen=new Set();
 assert(Number.isFinite(loop.duration)&&loop.duration>0);
 const steps=Math.ceil(loop.duration/.04);
 // lifeMesh.mjs 的车头灯前沿 2.0225 m，后视镜外沿 1.069 m。
 // 11 × 7 个圆心均布到四角，网格半对角小于碰撞探针的 29 cm 半径。
 const halfLength=2.03,halfWidth=1.07,radius=.29,reach=Math.hypot(halfLength,halfWidth);
 // 取各段道路的并集，转角可同时落在两条路上。斑马线等材质会覆盖沥青，
 // 车道宽度仍由测绘中心线给出。道路两端均保留圆角。
 const margins=[];
 for(const {kind,points,width} of site.layout.ways){
  if(kind!=='road')continue;
  for(let i=1;i<points.length;i++){
   const [u,v]=points[i-1],dx=points[i][0]-u,dz=points[i][1]-v,len2=dx*dx+dz*dz;
   if(!len2)continue;
   margins.push((x,z)=>{
    const t=Math.max(0,Math.min(1,((x-u)*dx+(z-v)*dz)/len2));
    return width/2-Math.hypot(x-u-dx*t,z-v-dz*t)
   })
  }
 }
 let previous,maxStep=0,minMargin=Infinity;
 for(let i=0;i<=steps;i++){
  const t=i*loop.duration/steps,p=loop.at(t),from=[p.x,p.z];
  const c=Math.cos(p.yaw),s=Math.sin(p.yaw);
  function fail(reason,x=p.x,z=p.z){
   assert.fail(`观光车 ${t.toFixed(3)} s · ${reason} (${x.toFixed(3)}, ${z.toFixed(3)})`)
  }
  if(p.stop)seen.add(p.stop.name);
  if(!drive.fits('car',p.x,p.z,p.yaw))fail('偏出车道或车道受阻');
  const near=margins.filter(margin=>margin(p.x,p.z)>=-reach);
  for(let a=-5;a<=5;a++)for(let b=-3;b<=3;b++){
   const u=a*halfLength/5,v=b*halfWidth/3,x=p.x+s*u+c*v,z=p.z-c*u+s*v;
   let margin=-Infinity;
   for(const measure of near)margin=Math.max(margin,measure(x,z));
   if(margin<radius)fail('车身外廓过于接近车道边界',x,z);
   minMargin=Math.min(minMargin,margin);
   if(!walk.open(x,z,radius))fail('车身碰撞',x,z);
   const k=site.surface.material(x,z);
   if(k===K.grass||k===K.water||!Number.isFinite(site.surface.sample(x,z)))
    fail('车身下方缺少可行驶路面',x,z)
  }
  // 与 campusLife.mjs 的行驶高度一致，取前、后轴下方路面均值。
  const y=(walk.height(p.x+s*1.2,p.z-c*1.2)+walk.height(p.x-s*1.2,p.z+c*1.2))*.5;
  const delta=previous==null?0:Math.abs(y-previous);
  if(!Number.isFinite(y)||delta>.08)fail('车身高度突变');
  previous=y;maxStep=Math.max(maxStep,delta);
  // 弯中也可以下车。用横向净距判断是否离开车身，排除原地回退和隔栏落点。
  const to=alight(p,walk),dx=to[0]-p.x,dz=to[1]-p.z;
  if(Math.abs(dx*c+dz*s)<halfWidth+.36||Math.hypot(dx,dz)>3||
     !walk.open(...to,.36)||!walk.clear(from,to)||!Number.isFinite(site.surface.sample(...to)))
   fail('下车落点不可达',...to)
 }
 assert.equal(seen.size,6);
 console.log('观光车',loop.length.toFixed(2),'m',loop.duration.toFixed(2),'s',
  seen.size,'站',steps+1,'次车身和下车检查，车道最小余量',minMargin.toFixed(3),
  'm，最大车身高度变化',maxStep.toFixed(3),'m')
}
checkShuttle(data);
