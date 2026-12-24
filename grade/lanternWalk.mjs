// Winding paths on the west lawn. Use one curve for the seat, the shade
// timbers, the brick border, the pedestrian mask and the camera rail.
import {DX,DZ} from './survey.mjs';
import {siteTools} from './siteTools.mjs';
import {arcPoint,atBend,eastPath,westPath,fencePath,forkPath,gardenIn,gardenOut,lanternPins,courtSign} from './lanternWalkPlan.mjs';
import {alumniLane} from './alumniLane.mjs';
import {gymApproach} from './gymApproach.mjs';

const dark=0x463d31,oak=0xad783a,honey=0xc3944e,metal=0x3f4245;
const both=[-1,1];
const xyz=([x,z],y)=>[x,y,z];
function beam(s,color,k,[u,v],[x,z],y,w,h,cap=true){
 const d=Math.hypot(x-u,z-v),a=w*(z-v)/(d*2),b=w*(u-x)/(d*2);
 const p=[[u-a,y,v-b],[x-a,y,z-b],[x+a,y,z+b],[u+a,y,v+b]];
 const q=p.map(([i,j,m])=>[i,j+h,m]);
 s.quad(color,k,...q);
 s.quad(color,k,p[3],p[2],p[1],p[0]);
 for(let i=0;i<4;i++){
  if(!cap&&i%2)continue;
  const j=(i+1)%4;
  s.quad(color,k,p[i],p[j],q[j],q[i])
 }
}
function brickWalk(s,point,n,width,y){
 const {K}=s;
 s.group('弧形砖径',false);
 let prev;
 for(let j=0;j<=n;j++){
  const t=j/n,[x,z]=point(t);
  const [a,b]=point(t-.0001),[u,v]=point(t+.0001);
  const q=width/(2*Math.hypot(u-a,v-b));
  const cuts=[-1,-.91,.91,1].map(h=>[x+(v-b)*q*h,y,z-(u-a)*q*h]);
  if(prev){
   for(let i=0;i<3;i++)s.quad(i===1?0xb6a18d:0xd4c5ac,i===1?K.pave:K.stone,prev[i],cuts[i],cuts[i+1],prev[i+1]);
   for(const k of [0,3]){
    const left=k===0?prev[k]:cuts[k],right=k===0?cuts[k]:prev[k];
    s.quad(0x9c8e7e,K.stone,[left[0],-.19,left[2]],[right[0],-.19,right[2]],right,left)
   }
  }
  const d=width*.421;
  s.pad(x-d,z-d,x+d,z+d);
  prev=cuts
 }
}
// Frosted panes between metal end caps. Offset the glow from the post so
// the cone falls on the walk instead of the grass outside the bench.
function lantern(s,api,[x,z],[u,v],height=2.012){
 const {box,K}=s;
 box(0xffe2ad,K.light,x,height,z,.192,.347,.192);
 for(const f of both){
  box(dark,K.metal,x,height+.16+f*.197,z,.259,.046,.259);
  for(const k of both)box(0x544230,K.metal,x+f*.098,height-.019,z+k*.098,.017,.379,.017)
 }
 box(0x4b4237,K.frame,x,height+.372,z,.188,.05,.188);
 box(0x534b3d,K.metal,x,height+.418,z,.038,2.67-height-.418,.038);
 s.glow(u,v,3.14,3.34,.94);
 api.info.push([DX(x),height+.174,DZ(z),.44])
}
function windingShoot(s,api,x,z,j){
 const {K,rod}=s;
 let p=[x+.39*Math.cos(j),-.037,z+.44*Math.sin(j)];
 s.block(p[0],p[2],.127,.127,.12);
 for(let k=1;k<=13;k++){
  const t=k/13,a=j+6*t+.64*Math.sin(7*t);
  const r=.18+Math.max(0,.26-t*.5);
  const q=[x+r*Math.cos(a),2.88*t,z+r*Math.sin(a)];
  rod(k<6?0x544b39:0x675744,K.bark,p,q,.052-.037*t,.049-.036*t,5);
  if(k===8||k===11){
   let u=p;
   const f=k===8?1:-1;
   for(let m=1;m<=5;m++){
    const v=[u[0]+f*api.R(.023,.255),u[1]+api.R(.068,.217),u[2]+api.R(-.186,.219)];
    rod(0x65513d,K.bark,u,v,.019-m*.002,.017-m*.002,4);
    if(m%2===0)rod(0x77634d,K.bark,v,[v[0]+.178*f,v[1]-.167,v[2]+.144],.008,.0026,4);
    u=v
   }
  }
  p=q
 }
}
function curvedSeat(s,api){
 const {K}=s;
 s.group('竹影弯廊 · 悬臂廊架');
 const bays=10,count=bays*4;
 for(let j=0;j<=count;j++){
  const t=j/count,prev=(j-1)/count;
  if(j%4===0){
   const [x,z]=arcPoint(t,1.33),[u,v]=arcPoint(t,1.349);
   beam(s,metal,K.metal,arcPoint(t,.84),arcPoint(t,1.63),-.124,.219,.525);
   beam(s,dark,K.wood,arcPoint(t,1.258),arcPoint(t,1.445),.394,.114,2.329);
   for(const f of both){
    const d=f*.00325;
    beam(s,honey,K.wood,arcPoint(t+d,1.218),arcPoint(t+d,1.458),.54,.092,2.19);
    for(const h of [.735,2.407])s.rod(0x655039,K.metal,xyz(arcPoint(t+d,1.202),h),xyz(arcPoint(t+d,1.232),h),.021,.021,6,true)
   }
   const over=arcPoint(t,-.134);
   beam(s,oak,K.wood,arcPoint(t,1.698),arcPoint(t,-.765),2.657,.166,.17);
   s.rod(0x68573c,K.metal,[x,2.37,z],xyz(over,2.709),.025,.026,5);
   s.block(x,z,.26,.26,.35);
   if(j%8===0)lantern(s,api,arcPoint(t,.886),arcPoint(t,.17));
   if(j%12!==4)windingShoot(s,api,u,v,1.08+.927*j)
  }
  if(j===0)continue;
  for(let m=0;m<5;m++){
   const r=.821+.164*m;
   beam(s,m%2===1?0xa87d42:0xb88b4e,K.wood,arcPoint(prev,r),arcPoint(t,r),.424,.157,.072,false)
  }
  for(const r of [1.254,1.449])beam(s,0x845b32,K.wood,arcPoint(prev,r),arcPoint(t,r),2.568,.091,.214,false);
  beam(s,0x77623b,K.metal,arcPoint(prev,.87),arcPoint(t,.87),.36,.072,.065,false);
  for(let n=0;n<2;n++){
   const [x,z]=arcPoint(t-(n+.5)/(2*count),1.153);
   s.block(x,z,.618,.618,0)
  }
  beam(s,j%3?0xc0924c:0xb88848,K.wood,arcPoint(t,1.823),arcPoint(t,-.921),2.794,.11,.108);
  if(j%3===0){
   const a=arcPoint(t,1.472),b=arcPoint(t-.04,.702),c=arcPoint(t-.061,.22);
   s.rod(0x614c35,K.bark,xyz(a,2.717),xyz(b,2.497),.018,.012,5);
   s.rod(0x80654b,K.bark,xyz(b,2.497),xyz(c,2.8),.012,.006,5)
  }
 }
}
function bamboo(s,api,x,z,r,h){
 const {K,quad,rod}=s;
 const {R}=api;
 for(let j=0;j<9;j++){
  const a=j*2.39996,d=r*Math.sqrt((j+.5)/9);
  const u=x+Math.sin(a)*d,v=z+Math.cos(a)*d,top=h*R(.63,1.16);
  const dx=R(-.31,.31),dz=R(-.27,.27);
  const pt=t=>[u+dx*t,t*top-.12,v+dz*t];
  rod(api.pick([0x73814c,0x858753,0x536b3e]),K.wood,pt(0),pt(1),.031,.014,5);
  for(let k=2;k<=8;k++){
   const t=k*.119;
   if(j%2===0)rod(0x454f2e,K.bark,pt(t),pt(t+.0042),.038-.018*t,.037-.018*t,5);
   if(k<4)continue;
   const p=pt(t),b=a+k*2.4;
   const q=[p[0]+.466*Math.cos(b),p[1]+R(.08,.37),p[2]+.466*Math.sin(b)];
   rod(0x53663d,K.bark,p,q,.013,.006,4);
   for(let m=0;m<5;m++){
    const e=b+(m-2)*.714,L=R(.19,.53),l=Math.sin(e),w=Math.cos(e),U=q[0]+w*L*.52,V=q[2]+l*L*.52;
    const tip=[q[0]+w*L,q[1]-L*R(.14,.88),q[2]+l*L];
    const A=[U-l*.052,q[1]+.036,V+w*.052],B=[U+l*.052,q[1]-.013,V-w*.052];
    const c=api.pick([0x405f34,0x536a37,0x658542,0x78914d]);
    quad(c,K.hedge,q,A,tip,B);
    if(m%2===0)quad(c,K.hedge,q,B,tip,A)
   }
  }
 }
 s.block(x,z,r*1.3,r*1.3,.27)
}
function planting(s,api){
 s.group('弯廊外侧 · 竹丛和小径');
 for(let j=0;j<9;j++){
  if(j===3||j===4)continue;
  bamboo(s,api,...arcPoint((j+.4)/9,2.935),.78,api.R(3.1,5.05))
 }
 for(const [x,z] of [[-317.22,401.75],[-315.73,399.46],[-314.86,397.29],[-314.93,395.53],[-315.95,393.85]]){
  bamboo(s,api,x,z,.82,api.R(3.32,4.16))
 }
 for(const [x,z,h,r,k] of [
  [-344.18,408.15,8.6,3.9,6],[-340.51,398.38,7.48,3.62,1],[-345.52,393,9.55,4.33,0],[-331.68,411.91,5.24,2.16,1],
  [-327.75,392.64,7.68,3.55,0],[-321.86,402.37,7.85,3.76,6],[-307.35,404.91,9.18,3.72,0],[-304.41,391.36,9.3,3.697,0],
  [-314.54,411.9,8.6,3.83,6],[-318.9,391.08,7.94,3.69,0],[-305.15,410.61,6.23,2.41,1],
  [-329.17,376.93,8.83,3.41,0],[-318.19,374.14,9.03,3.59,6],[-309.08,376.43,6.25,2.66,0]
 ])s.tree(x,z,h,r,k);
 for(const [u,v] of [
  [-312.06,405.96],[-308.84,397.91],[-312.84,389.81],[-339.37,407.8],[-341.96,391.89],[-319.1,409.2],[-335.88,394.39],
  [-306.91,373.49],[-314.53,367.52],[-321.55,357.41],[-323.03,347.46],[-333.03,344.15],
  [-334.01,364.7],[-325.43,371.61],[-317.63,370.51],[-310.18,379.12]
 ]){
  s.post(0x384137,s.K.metal,u,-.136,v,.062,.642,7);
  s.post(0xffecbf,s.K.light,u,.494,v,.076,.126,7);
  s.post(0x454830,s.K.metal,u,.62,v,.091,.034,7);
  s.glow(u,v,3.17,2.52,.79);s.block(u,v,.161,.161,.24)
 }
}
function straightLanterns(s,api){
 s.group('直藤架 · 灯笼与攀藤');
 const {box,K}=s;
 for(const f of both){
  const x=-338.3+f*1.59;
  for(let j=-2;j<=2;j++){
   const z=354.42+j*2.61;
   box(0xd9cbb6,K.stone,x,.083,z,.427,.119,.427);
   box(0xb19f86,K.stone,x,.327,z,.402,.064,.402);
   box(0x503e2e,K.metal,x,.352,z,.275,.169,.275);
   for(const k of both)box(0x9a714c,K.wood,x+k*.089,.437,z,.084,2.052,.248);
   if(j===0||Math.abs(j)===2||f===1)windingShoot(s,api,x+.137*f,z,j+f*.89);
   if((j+2)%2===(f===1?1:0)){
    const u=x-f*.325;
    lantern(s,api,[u,z],[x-.892*f,z]);
    box(0x765738,K.wood,x-f*.303,2.55,z,.84,.105,.15)
   }
  }
 }
}
function college(s,api){
 const {K,box,sign}=s,{x,z}=courtSign;
 s.group('经管院 · 东侧发光院牌');
 const plinth=(c,k,y,w,h,d)=>box(c,k,x,y,z,d,h,w);
 plinth(0x9a958d,K.granite,-.16,7.86,.302,.956);
 plinth(0xd1c7b2,K.stone,.113,7.72,.32,.84);
 plinth(0xf0e2c9,K.stone,.415,7.81,.085,.886);
 plinth(0x736755,K.frame,.502,7.29,.122,.32);
 box(0x55483a,K.frame,x,.615,z-.645,.144,1.396,5.83);
 box(0x544937,K.frame,x+.087,.72,z-.645,.033,.042,5.84);
 sign('经济管理学院',x+.108,1.51,z-.644,5.67,1.106,'e','#fff4de','lit');
 sign('COLLEGE OF ECONOMICS AND MANAGEMENT',x+.109,.937,z-.644,5.53,.293,'e','#fff0d8','lit');
 const U=z+2.97;
 // Pale shield and open pages on the south end, looking west from the lane.
 const line=(a,b,r=.025)=>s.rod(0xffeed0,K.light,[x+.095,a[1],U-a[0]],[x+.095,b[1],U-b[0]],r,r,6,true);
 const half=[[0,2.314],[.091,2.263],[.207,2.222],[.328,2.215],[.441,2.24],[.551,2.295],[.551,1.274]];
 for(let j=1;j<=9;j++){
  const a=j*Math.PI/18;
  half.push([.551*Math.cos(a),1.274-.64*Math.sin(a)])
 }
 const border=[...half,...half.slice(0,-1).reverse().map(([u,v])=>[-u,v])];
 const mid=[x+.023,1.467,U];
 for(let i=1;i<border.length;i++){
  const [a,b]=border.slice(i-1,i+1);
  line(a,b);
  s.quad(0x55483a,K.frame,mid,[x+.023,b[1],U-b[0]],[x+.023,a[1],U-a[0]])
 }
 sign('CEM',x+.119,1.972,U,.815,.277,'e','#fff1d5','lit');
 for(const f of both)for(const y of [1.671,1.302]){
  let prev=[0,y-.246];
  for(let j=1;j<=8;j++){
   const t=j/8,next=[f*.536*t*t,y-.246*(1-t)**3];
   line(prev,next,.022);prev=next
  }
 }
 line([0,1.437],[0,.64],.023);
 s.block(x,z,.941,7.87,.48);s.glow(x+1.12,z,3.62,6.24,1.01);
 for(const v of [-2.51,0,2.51])api.info.push([DX(x+.125),1.4,DZ(z+v),.315])
}
export function lanternWalk(api,layout){
 const s=siteTools(api,layout,'主楼西园');
 // Overlap just the ends of the paved ribbons, at separate grades. Keep the
 // asphalt visible at both approaches and leave the lane open to through traffic.
 brickWalk(s,t=>arcPoint(t),42,2.24,.034);
 for(const [path,n,w,y] of [
  [eastPath,29,1.93,.028],[westPath,22,1.96,.027],[forkPath,34,1.82,.022],
  [fencePath,30,1.77,.023],[gardenIn,64,1.97,.024],[gardenOut,48,1.88,.025]
 ]){
  brickWalk(s,t=>atBend(path,t),n,w,y)
 }
 curvedSeat(s,api);
 planting(s,api);
 straightLanterns(s,api);
 college(s,api);
 alumniLane(api,layout);
 gymApproach(api,layout);
 for(const [name,[x,z],[u,v]] of lanternPins)layout.pins.push([name,DX(x),DZ(z),DX(u),DZ(v),1])
}
