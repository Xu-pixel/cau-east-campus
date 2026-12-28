// A sightseeing loop on the existing road surfaces, not a campus bus timetable.
// All points are in site metres. Positive yaw faces east from north.
// Keep to the right of the centre line, especially around the south platform.
const controls=[
 [2,62.5,'图书馆'],[69,62.5],[176,60.22,'东门'],[205.04,59.13],
 [207.05,88.4],[207.05,152,'东操场'],[207.05,242.22],[202.15,250.3],
 // 在南站让两侧车轮都落在同一段路面。进西南弯前向北收 20 cm，
 // 转弯时给车尾和路口立柱留出间距。
 [183,250.3,'国际学院'],[-20.81,250.4,'体育馆南公交站'],[-52.84,250.2],
 [-53.26,171,'体育馆'],[-53.26,62.5]
];
const {hypot,min,sqrt,atan2,sin,cos}=Math;
const distance=(a,b)=>hypot(b[0]-a[0],b[1]-a[1]);
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const far=5.1,acceleration=1.16;
export const dwell=6;
// Keep map keys separate from roadside stop names. The main doors of
// these two buildings lie well beyond their plazas.
const forecourt={图书馆:'图书馆南广场',体育馆:'奥运体育馆西侧'};
export const stops=controls.filter(p=>p[2]).map(([x,z,name])=>({x,z,name,label:forecourt[name]||name}));
const between=(a,b,k)=>a+(b-a)*k;
export function createLoop(){
 const nodes=[],n=controls.length;
 const append=(p,stop=null)=>{
  const prev=nodes.at(-1),ds=prev?distance([prev.x,prev.z],p):0;
  nodes.push({x:p[0],z:p[1],ds,s:(prev?.s??0)+ds,v:stop?0:far,stop})
 };
 append(controls[0],stops[0]);
 let station=1;
 // Quadratic corners are tangent to both incoming and outgoing streets.
 for(let i=1;i<=n;i++){
  const a=controls[i-1],p=controls[i%n],b=controls[(i+1)%n];
  const r=p[2]?0:min(7.3,distance(p,a)*.39,distance(p,b)*.39);
  const u=mix(p,a,r/distance(p,a)),v=mix(p,b,r/distance(p,b));
  const src=nodes.at(-1),from=[src.x,src.z],steps=Math.ceil(distance(from,u)/.7);
  for(let j=1;j<=steps;j++){
   append(mix(from,u,j/steps),j===steps&&p[2]?stops[station++%stops.length]:null)
  }
  if(r)for(let j=1;j<=28;j++){
   const t=j/28;
   append(mix(mix(u,p,t),mix(p,v,t),t))
  }
 }
 for(let i=1;i<nodes.length-1;i++){
  const a=nodes[i-1],p=nodes[i],b=nodes[i+1];
  p.yaw=atan2(b.x-a.x,a.z-b.z);
  const turn=atan2(b.x-p.x,p.z-b.z)-atan2(p.x-a.x,a.z-p.z);
  // Limit lateral acceleration to about 1.5 m/s², then work backwards
  // from every bend and stop to get finite braking distances.
  const curvature=2*Math.abs(atan2(sin(turn),cos(turn)))/(p.ds+b.ds);
  p.v=min(p.v,sqrt(1.48/Math.max(curvature,.001)))
 }
 nodes[0].yaw=nodes.at(-1).yaw=Math.PI/2;
 for(let i=nodes.length-2;i>=0;i--){
  const a=nodes[i],b=nodes[i+1];
  a.v=min(a.v,sqrt(b.v*b.v+2*acceleration*b.ds))
 }
 let time=0,nextStop=stops[0];
 const timetable=[];
 for(let i=0;i<nodes.length;i++){
  const a=nodes[i],b=nodes[i+1];
  a.time=time;
  if(!b)break;
  if(a.stop){
   timetable.push({...a.stop,time,yaw:a.yaw});
   time+=dwell
  }
  b.v=min(b.v,sqrt(a.v*a.v+2*acceleration*b.ds));
  a.leave=time;a.dt=2*b.ds/(a.v+b.v);
  time+=a.dt
 }
 for(let i=nodes.length-2;i>=0;i--){
  const p=nodes[i];
  p.next=nextStop;
  if(p.stop)nextStop=p.stop
 }
 function at(t,out={}){
  t%=time;
  if(t<0)t+=time;
  let i=0,h=nodes.length-1;
  while(h>i+1){const m=(h+i)>>1;if(nodes[m].time<=t)i=m;else h=m}
  const a=nodes[i],b=nodes[i+1],dt=Math.max(0,t-a.leave);
  const speed=between(a.v,b.v,dt/a.dt),ds=dt*(a.v+speed)*.5,k=ds/b.ds;
  out.x=between(a.x,b.x,k);out.z=between(a.z,b.z,k);
  out.yaw=a.yaw+atan2(sin(b.yaw-a.yaw),cos(b.yaw-a.yaw))*k;
  out.speed=speed;out.s=a.s+ds;out.stop=t<a.leave?a.stop:null;out.next=a.next;
  out.wait=Math.max(0,a.leave-t);
  return out
 }
 function nearest(x,z){
  return timetable.reduce((a,b)=>hypot(x-a.x,z-a.z)<hypot(x-b.x,z-b.z)?a:b)
 }
 return {at,nearest,timetable,duration:time,length:nodes.at(-1).s}
}
// Step down toward the kerb. Never drop a passenger inside a parked vehicle
// or across a fence, even when alighting midway through a bend.
export function alight(p,nav){
 const a=cos(p.yaw),b=sin(p.yaw),from=[p.x,p.z];
 for(const side of [1,-1])for(const d of [2.5,1.9,1.46])for(const s of [0,-1,1]){
  const dest=[p.x+a*d*side+b*s,p.z+b*d*side-a*s];
  if(nav.open(...dest,.36)&&nav.clear(from,dest))return dest
 }
 return nav.spawn(...from)
}
