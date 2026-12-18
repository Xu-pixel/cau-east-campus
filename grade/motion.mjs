// Metric head-mounted rig. One phase cycle = one left + right stride.
// Gait follows displacement after collision, never the state of the movement keys.
const {PI,exp,sin,cos,atan2,hypot,min,max,abs}=Math;
const clip=(v,a,b)=>min(b,max(v,a)),ease=(k,dt)=>-Math.expm1(-k*dt);
const wrap=v=>atan2(sin(v),cos(v));
const blend=(a,b,t)=>a+(b-a)*t;
export function handheld(){
 const optics={height:1.67,fov:73,sway:1,sensitivity:1,grain:1,ev:0,lock:false};
 let yaw=0,pitch=0,tilt=0,speed=0,time=0,phase=0,surge=0,lateral=0,run=0,shake=0;
 let phaseOffset=0;
 function snap(a,b){
  yaw=a;pitch=b;tilt=speed=time=phase=surge=lateral=run=shake=phaseOffset=0
 }
 function tick(dt,x,z,a,b){
  const pace=hypot(x,z)/dt,prev=speed,sw=sin(a),cw=cos(a);
  // Time-invariant damping avoids exaggerated turns at low frame rates.
  const da=wrap(a-yaw),db=b-pitch;
  yaw+=da*ease(32,dt); pitch+=db*ease(32,dt);
  let lean=clip(da,-.15,.15)*-.087-(cw*x+sw*z)/dt*.0024;
  tilt=blend(tilt,lean,ease(8.5,dt));
  speed=blend(speed,pace,ease(13,dt));
  const sprint=clip((speed-1.7)/1.85,0,1);
  run=blend(run,sprint,ease(6.7,dt));
  surge=surge*exp(-7.8*dt)+(speed-prev)*.0037;
  lateral=blend(lateral,(cw*x+sw*z)/max(dt*.1,pace*dt),ease(7,dt));
  shake=blend(shake,clip(speed/1.42,0,1),ease(12,dt));
  // Walk about 1.9 footfalls per second, jogging about 2.75. Vary stance
  // duration and impact slightly between the two feet, including at a curb.
  const hz=(1.28+.62*min(speed/1.53,1)+run*.84)*min(1,speed/.98);
  time+=dt;
  phase+=PI*hz*dt*(1+.026*sin(phase)+.016*cos(time*2.53));
  phaseOffset+=dt*min(speed,2.1);
  if(shake<.0009&&speed<.003&&abs(da)+abs(db)<.00002&&abs(tilt)+abs(surge)<.00003){
   yaw=a;pitch=b;tilt=surge=shake=speed=run=0;return false
  }
  return true
 }
 function place(cam,p,ground){
  const a=phase,t=2*a,amp=optics.sway*shake,s=sin(yaw),c=cos(yaw);
  const side=(.025+.011*run)*sin(a-.22)*(1-.38*abs(lateral));
  const fore=.009*cos(t-.78)+lateral*.014*sin(a);
  const lift=(.022+.017*run)*(sin(t-.15)-.16*cos(2*t+.23)+.105*sin(a+.43));
  const drift=.58*sin(phaseOffset*1.77)+.27*sin(time*5.13)+.15*sin(phaseOffset*8.8);
  const nod=(.0026+.0024*run)*cos(t+.55)+.00069*sin(2*t-.25)+.0024*drift;
  const roll=(.0042+.0019*run)*sin(a+.37)+.0011*sin(3*a+.3)+.0017*drift;
  const glance=.0037*sin(a-.97)+.0014*cos(a*2.77)+.0031*drift;
  cam.position.set(p[0]+amp*(side*c+fore*s),ground-.015+optics.height+lift*amp,p[1]+amp*(side*s-fore*c));
  cam.rotation.set(pitch+amp*nod-surge*optics.sway,-yaw+amp*glance,amp*roll+tilt*optics.sway,'YXZ')
 }
 return {tick,place,snap,aim(a,b){yaw=a;pitch=b},optics,get footfall(){return Math.floor(phase/PI+.25)}}
}
// Correct the ground-picking ray with the exact radial warp used for the image.
export function sensor(x,y,aspect,walk){
 if(!walk)return [x,y];
 let rr=(aspect*aspect*x*x+y*y)/(aspect*aspect+1);
 let f=1+(rr-1)*(.048+.013*rr);
 return [x*f,y*f]
}
// A continuous route, with the gaze independent from the direction of travel.
// Distance and times are derived from real displacements, including on slower frames.
export const traverse=[17,2,-.45,-38.07];
export function trailView(t){
 const stops=[[0,-.723,.188],[.074,-.99,.124],[.23,-.46,.157],[.395,-.359,.29],[.54,-.331,.2],[.71,-.373,.056],[.83,-.353,.223],[1,-.009,.179]];
 for(let i=1;i<stops.length;i++){
  const [u,a,b]=stops[i-1],[v,c,d]=stops[i];
  if(t<=v){
   let q=clip((t-u)/(v-u),0,1);q=q*q*(3-2*q);
   return [blend(a,c,q),blend(b,d,q)]
  }
 }
 return stops.at(-1).slice(1)
}
