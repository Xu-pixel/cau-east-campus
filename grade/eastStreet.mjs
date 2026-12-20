// All dimensions are in survey metres. A local bay crosses several changes
// of scale in the block grid, especially on the way past the bell.
import {siteTools} from './siteTools.mjs';
import {addProps} from './props.mjs';
import {stripe} from './lanes.mjs';

export function eastStreet(api,plan){
 const s=siteTools(api,plan,'东南路');
 const fleet=addProps({...api,...s,face:s.quad,
  tube:(c,k,a,b,r,t,n,cap)=>api.tube(c,k,a,b,r,t,n,cap,s.quad)
 },{fleetOnly:true});
 return {...s,...fleet}
}

// A short line of scooters, with breaks between bays. Keep the same model
// and collision dimensions as the cycles beside the west gate.
export function bikes(s,api,x,z,n,dir,gap=.89,y=.032,empty=[]){
 const {flat,K,cycle}=s,alongX=dir%2;
 const line=(a,b,w,d)=>flat(0xdad6c7,K.plain,x+(alongX?a:b),y+.007,z+(alongX?b:a),alongX?w:d,alongX?d:w);
 for(const d of [-1,1]){
  line((n-1)*gap*.5,d*1.127,n*gap,.045);
  line(((n-1)+d*n)*gap*.5,0,.052,2.29)
 }
 for(let i=0;i<n;i++){
  if(empty.includes(i))continue;
  const u=i*gap+api.R(-.047,.047),v=api.R(-.116,.116);
  cycle(x+(alongX?u:v),z+(alongX?v:u),y,dir,api.rnd()<.57)
 }
}

export function lampPost(s,x,z,dx,dz,h=4.6){
 const {box,post,glow,K,block}=s;
 const dark=0x444d50;
 post(0x454946,K.metal,x,.018,z,.124,.23,8);
 box(dark,K.frame,x,.181,z,.134,h-.18,.134);
 box(0x797c75,K.metal,x+.45*dx,h-.061,z+.45*dz,Math.abs(dx)*1.18+.142,.113,Math.abs(dz)*1.18+.142);
 const X=x+dx*.83,Z=z+dz*.83;
 box(0xfff1ce,K.light,X,h-.11,Z,dx?.62:.142,.058,dx?.142:.62);
 box(0xbbb8ac,K.metal,x,h-.42,z,.142,.038,.142);
 block(x,z,.23,.23,.28);glow(X,Z,h*1.03,h*1.26,.65)
}

// Whitewashed plane trees and a flush, slotted cast-iron tree guard.
export function verge(s,x,z,h=10.8,r=3.52,existing=false,y=.026){
 const {K,post,box,tree,flat}=s;
 if(!existing)tree(x,z,h,r);
 flat(0x494b42,K.plain,x,y+.013,z,1.38,1.32);
 for(const d of [-1,1]){
  box(0xaaa591,K.stone,x+d*.711,y-.028,z,.077,.058,1.5);
  box(0xb4afa4,K.stone,x,y-.028,z+d*.692,1.37,.058,.075);
  for(let i=-4;i<=4;i++)flat(0x676d62,K.metal,x+d*.46,y+.021,z+i*.139,.337,.056)
 }
 post(0xcec9b7,K.plaster,x,y+.018,z,.191,1.12,10,.159);
 post(0x938572,K.bark,x,y+1.133,z,.163,.32,10,.128)
}

export function hedge(s,api,x,z,w,d,h=.62,y=.03){
 const {K,box,block}=s;
 box(0x928c80,K.stone,x,y-.18,z,w,.344,d);
 box(0xb3ad99,K.stone,x,y+.154,z,w+.045,.056,d+.045);
 box(0x495834,K.hedge,x,y+.207,z,w-.13,h*.72,d-.13);
 const n=Math.ceil(Math.max(w,d)/.67);
 for(let j=0;j<n;j++){
  const t=(j+.5)/n-.5;
  box(api.pick([0x4c623a,0x556f3d,0x586e3c,0x47613c]),K.hedge,
   x+(w>d?t*(w-.19):0),y+.19+.47*h,z+(w>d?0:t*(d-.19)),
   w>d?(w-.154)/n:w-.162,api.R(.4,.59)*h,w>d?d-.162:(d-.154)/n)
 }
 block(x,z,w,d,.46)
}

// A waist-high slatted planter, used in short, separated groups at the
// mouth of the residential walk. The pavement between them stays open.
export function planter(s,api,x,z,w=1.9,d=.78){
 const {K,box,block}=s;
 box(0x373b38,K.frame,x,-.012,z,w-.05,.493,d-.05);
 for(let j=0;j<4;j++)box(j%2?0x9f7654:0x886246,K.wood,x,.046+j*.104,z,w,.086,d);
 for(const u of [-1,1])box(0x484740,K.metal,x+u*w*.451,.02,z,.046,.48,d+.023);
 for(let j=0;j<6;j++)box(api.pick([0x597145,0x59713e,0x435940]),K.hedge,
  x+w*((j+.5)/6-.5),.463,z+api.R(-.08,.08),w/6+.017,api.R(.128,.346),d*.68);
 block(x,z,w,d,.54)
}

export function crossing(s,x,z,n,alongX=true,y=-.095){
 for(let j=0;j<n;j++){
  const off=(j-(n-1)/2)*.687;
  s.flat(0xdfded3,s.K.plain,x+(alongX?off:0),y,z+(alongX?0:off),alongX?.332:3.04,alongX?3.04:.332)
 }
}

export function drain(s,x,z,y=-.103,side=false){
 const {K,flat}=s;
 flat(0x434746,K.metal,x,y,z,side?.82:.34,side?.34:.82);
 for(let k=-4;k<=4;k++)flat(0x222622,K.plain,x+(side?k*.079:0),y+.006,z+(side?0:k*.079),side?.039:.246,side?.246:.039)
}
export function cover(s,x,z,y=-.115){
 const {K,post,flat}=s;
 post(0x35383a,K.metal,x,y-.01,z,.352,.023,16);
 post(0x535651,K.metal,x,y+.012,z,.31,.006,16);
 for(let i=-3;i<=3;i++)flat(0x343a38,K.plain,x,y+.019,z+i*.063,.44-Math.abs(i)*.038,.018)
}

export function speedMark(s,x,z,y=-.106){
 for(const a of [-1,1])for(const b of [-1,1])stripe(s,x+a*.62,z,x,z+1.14*b,.081,y);
}

export function rail(s,x,z,len,alongX=false){
 const {box,K,block}=s,steel=0xc3cac6;
 const element=(u,y,w,h,d)=>box(steel,K.metal,x+(alongX?u:0),y,z+(alongX?0:u),alongX?w:d,h,alongX?d:w);
 const n=Math.ceil(len/2.8);
 for(let j=0;j<=n;j++){
  const t=len*(j/n-.5);
  element(t,.014,.084,.91,.09);element(t,.012,.231,.075,.31)
 }
 for(const y of [.21,.822])element(0,y,len,.047,.049);
 const m=Math.ceil(len/.236);
 for(let i=0;i<m;i++)element(len*((i+.5)/m-.5),.249,.024,.581,.022);
 block(x,z,alongX?len:.12,alongX?.12:len,.22)
}
