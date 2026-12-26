// BLD-02 · 第二教学楼（西楼）。School gallery and architectural survey:
// https://myjxzx.cau.edu.cn/art/2024/6/19/art_52036_23.html
// https://news.cau.edu.cn/mtndnew/d4810130efa6422a972dec05e67c674c.htm
// The building is modelled in site metres. Bay counts and the less visible
// sides are estimates. The plan owns the footprint and the walkable apron.
import {siteTools} from './siteTools.mjs';
import {secondHallPlan} from './secondHallPlan.mjs';
import {star,plane,windowBay,cooler} from './teachingDetails.mjs';

const {axis:X,west:W,east:E,north:N,south:F,wing:Z,shoulder:A}=secondHallPlan;
const both=[-1,1],bay=2.29,core=bay*2.5,storey=3.94;
const brick=0xa58260,ochre=0xb38f69,header=0x866446,cap=0xcfc4ac;
const stone=0xb5aa94,cream=0xe1d8c3,base=0xa39e92,iron=0x3f4039;
const top=16.62,low=12.16;
export function secondHall(api,plan){
 const s=siteTools(api,plan,'二教');
 const part=name=>api.group('25 校园/单栋 · 二教'+name+'@'+X+','+F);
 part('西楼与叠檐');
 masses(s);
 part('中轴与红星');
 tower(s);
 for(const d of both){
  part(d<0?'西翼凸砖与挑台':'东翼凸砖与挑台');
  wing(s,d)
 }
 part('端墙与北立面');
 rear(s);
 part('门廊与木匾');
 portico(s)
}

function masses({K,box}){
 function shell(l,r,z,h,c){
  const w=r-l,x=(l+r)*.5,d=z-N,m=(z+N)*.5;
  box(c,K.brick,x,-.83,m,w,h+.83,d);
  box(base,K.stone,x,-.46,m,w+.095,1.17,d+.14);
  box(0xcac6ba,K.stone,x,.689,z+.058,w,.095,.136);
  box(header,K.brick,x,h-.337,z+.109,w,.191,.34);
  box(stone,K.stone,x,h-.19,m,w+.38,.174,d+.68);
  box(cap,K.stone,x,h-.024,m,w+.72,.14,d+.972);
  box(0x645e52,K.frame,x,h+.108,m,w,.074,d);
  for(const a of both){
   box(c,K.brick,x,h+.17,m+a*(d*.5-.112),w,.32,.224);
   box(stone,K.stone,x,h+.482,m+a*(d*.5-.112),w+.053,.089,.303);
   box(header,K.brick,x+a*(w*.5-.12),h+.169,m,.216,.347,d-.45)
  }
 }
 shell(W,X-A,Z,low,brick);
 shell(X+A,E,Z,low,brick);
 for(const d of both){
  const a=X+d*core,b=X+d*A;
  shell(Math.min(a,b),Math.max(a,b),F,15.99,ochre);
  box(stone,K.stone,b+d*.012,15.52,(F+N)*.5,.32,.175,F-N+.537)
 }
 shell(X-core,X+core,F,top,brick)
}

// Alternating projecting headers trace open diamonds on the wide pilasters.
// Keep the ends sparse, but close the returns on both sides of the masonry:
// walkers can look along the facade from either direction or up from below.
function pier(s,x,z,h,w,full=true){
 const {K,box,quad}=s;
 box(ochre,K.brick,x,.711,z+.105,w,h-1.047,.261);
 const f=z+.2355,b=f+(full?.055:.032);
 for(let row=0;row<Math.floor((h-1.49)/.294);row++){
  const v=1.016+row*.294,span=[0,.17,.325,.17][row%4];
  if(!full&&row%2===1)continue;
  for(const a of span?both:[0]){
   const u=x+a*w*span,l=u-.07,r=u+.07,t=v+.086;
   plane(s,row%3?0x836246:0x976f50,K.brick,u,v,b,.14,.086);
   quad(0xcda47a,K.brick,[l,t,b],[r,t,b],[r,t,f],[l,t,f]);
   quad(0x765539,K.brick,[l,v,f],[l,v,b],[l,t,b],[l,t,f]);
   quad(0x8a6948,K.brick,[r,v,b],[r,v,f],[r,t,f],[r,t,b]);
   quad(0x765539,K.brick,[l,v,f],[r,v,f],[r,v,b],[l,v,b])
  }
 }
 box(stone,K.stone,x,h-.62,z+.161,w*.61,.19,.451);
 box(cap,K.stone,x,h-.45,z+.176,w*.856,.163,.515)
}

function tower(s){
 const {K,box}=s;
 for(let i=-2;i<=2;i++)for(let j=Math.abs(i)===2?0:1;j<4;j++){
  const x=X+i*bay,y=1.01+j*storey;
  windowBay(s,x,y,F,1.526,j===3?3.037:2.51,21+i+j*5);
  if(j<3)grille(s,x,y,F,1.526,2.51);
  if(j===2||j===3&&i%2===0)cooler(s,x+(i%2?.285:-.292),y-.804,F)
 }
 // Five tall windows framed by pale, uninterrupted ribs above the porch.
 for(let i=-3;i<3;i++){
  const x=X+(i+.5)*bay;
  box(0x8d735a,K.brick,x,.74,F+.12,.598,15.561,.32);
  box(0xb3a88e,K.plaster,x,.748,F+.303,.426,15.29,.154);
  box(0xa69375,K.stone,x,15.873,F+.272,.523,.241,.436);
  box(cream,K.stone,x,16.073,F+.285,.683,.22,.578)
 }
 for(const d of both){
  const x=X+d*(A+core)*.5;
  for(let j=0;j<4;j++){
   const y=.982+j*storey;
   windowBay(s,x,y,F,1.764,2.471,19+d+j);
   if(j<2)grille(s,x,y,F,1.764,2.471);
   if(j===1||j===3)cooler(s,x-d*.418,y-.819,F)
  }
  pier(s,X+d*(core+.428),F,15.93,.934);
  pier(s,X+d*(A-.492),F,15.93,.972);
  box(0x625746,K.metal,X+d*5.401,.29,F+.198,.11,15.83,.142)
 }
 // Recessed brick panel, stepped coping and a folded metal star.
 box(0xa28c6c,K.stone,X,16.262,F+.266,11.93,.281,.563);
 box(cream,K.stone,X,16.519,F+.314,12.323,.168,.848);
 box(cap,K.stone,X,16.661,F+.117,11.951,.466,.521);
 box(stone,K.stone,X,17.098,F+.056,9.21,.177,.461);
 box(0xd9c9ac,K.stone,X,17.26,F+.025,7.815,1.346,.47);
 box(cream,K.stone,X,18.589,F+.037,8.037,.121,.636);
 star(s,X,17.961,F+.272,.659)
}

// The upper windows above the porch and the ground floor have pale iron
// guards in front of the dark sashes. Keep the grilles coplanar.
function grille(s,x,y,z,w,h){
 const line=(u,v,a,b)=>plane(s,0x8e8e85,s.K.plain,x+u,y+v,z+.169,a,b);
 for(let i=-4;i<=4;i++)line(i*w/9,.016,.032,h-.032);
 for(const v of [.11,.716,h-.692,h-.146])line(0,v,w,.037)
}

// Repeated rectilinear fretwork. The strokes are flat, with depth only on
// the rails framing them, to remain readable as the viewer moves past.
function lattice(s,x,y,z,w,h,count){
 const {K}=s,t=.041,p=w/count,paint=0x544b3d;
 const line=(u,v,a,b)=>plane(s,paint,K.plain,u,v,z,a,b);
 line(x,y,w,t);
 line(x,y+h-t,w,t);
 for(let i=0;i<count;i++){
  const u=x+(i+.5-count*.5)*p,d=i%2===0?1:-1;
  line(u-p*.5,y+t,t,h-2*t);
  line(u,y+h*.33,p*.51,t);
  line(u,y+h*.68,p*.51,t);
  line(u-d*p*.24,y+h*.35,t,h*.33);
  line(u+d*p*.24,y+t,t,h*.33-t);
  line(u+d*p*.24,y+h*.68+t,t,h*.32-2*t)
 }
 line(x+w*.5,y+t,t,h-2*t)
}

function balcony(s,x,y){
 const {K,box}=s;
 // Corbels under the slab taper back to the piers in three courses.
 for(const d of both){
  const a=x+1.084*d;
  box(0x967c5c,K.stone,a,y-.553,Z+.182,.259,.58,.396);
  box(stone,K.stone,a,y-.357,Z+.337,.315,.207,.748);
  box(cap,K.stone,a,y-.192,Z+.463,.366,.193,.968);
  box(stone,K.stone,x+1.31*d,y+.163,Z+.51,.141,.58,1);
  box(iron,K.metal,x+1.31*d,y+.744,Z+.526,.061,.323,.965)
 }
 box(stone,K.stone,x,y,Z+.563,2.868,.198,1.21);
 box(cap,K.stone,x,y+.189,Z+1.067,2.775,.391,.152);
 box(0xa99374,K.stone,x,y+.563,Z+1.072,2.853,.092,.217);
 lattice(s,x,y+.649,Z+1.089,2.649,.393,5);
 box(iron,K.metal,x,y+1.032,Z+1.095,2.783,.065,.095)
}

function wing(s,d){
 const {K,box}=s,n=14,start=X+A*d,end=d<0?W:E,pitch=(end-start)/n;
 for(let i=0;i<n;i++){
  const x=start+pitch*(i+.5),deck=i===2||i===n-4;
  for(let j=0;j<3;j++){
   const y=.959+j*storey,bal=deck&&j>0;
   windowBay(s,x,y-(bal?.65:0),Z,Math.abs(pitch)-1.137,bal?3.107:2.457,14+3*i+j+d);
   if(!j)grille(s,x,y,Z,Math.abs(pitch)-1.137,2.457);
   if(bal)balcony(s,x,y-.937);
   else if(j>0&&(i*5+2*j+d+2)%4!==0)cooler(s,x+d*.342,y-.812,Z)
  }
  if(i===0||i===7||i===n-1){
   const u=x-d*(Math.abs(pitch)*.5-.318);
   box(0x766046,K.metal,u,.223,Z+.305,.107,11.53,.139);
   for(let j=0;j<3;j++)box(iron,K.metal,u,1.573+j*storey,Z+.269,.143,.075,.25)
  }
  const offset=i===n-1?.446:.012;
  pier(s,x+pitch*.5-d*offset,Z,low-.06,.856,i<8||i===n-1)
 }
}

function rear(s){
 const {K,box,quad}=s;
 // Flat reveals on the north wall and end bays keep their triangle count low.
 function panel(x,z,dx,dz,y,w,h,lit){
  const at=(a,b,t)=>[x+dz*a+dx*t,b,z-dx*a+dz*t];
  const face=(c,k,v,r,q,t)=>quad(c,k,at(-r/2,v,t),at(r/2,v,t),at(r/2,v+q,t),at(-r/2,v+q,t));
  face(iron,K.frame,y-.066,w+.162,h+.133,.042);
  face(lit?0x91a3a1:0x48595a,lit?K.lit:K.window,y,w,h,.062);
  face(iron,K.frame,y,.06,h,.084);
  face(iron,K.frame,y+h*.64,w,.074,.097);
  face(stone,K.stone,y-.114,w+.221,.073,.092)
 }
 for(const d of both){
  const b=d<0?W:E,a=X+d*A;
  for(let i=0;i<14;i++){
   const x=a+(b-a)*(i+.5)/14;
   for(let j=0;j<3;j++)panel(x,N,0,-1,.98+j*storey,1.765,2.367,(i+j*5)%9===6);
   box(brick,K.brick,x+(b-a)/28,.718,N-.061,.61,11.24,.174)
  }
  for(let i=0;i<5;i++){
   const z=N+(Z-N)*(i+.5)/5;
   for(let j=0;j<3;j++)panel(b,z,d,0,.965+j*storey,1.772,2.36,(i+2*j)%7===5);
   box(ochre,K.brick,b+d*.058,.722,z-1.387,.206,11.106,.693)
  }
  // Windows in the high return walls of the central volume.
  for(let i=0;i<5;i++)panel(a,N+1.956+3.32*i,d,0,12.82,1.74,2.195,i===2)
 }
 for(let i=-3;i<=3;i++){
  const x=X+2.563*i;
  for(let j=0;j<4;j++)panel(x,N,0,-1,.979+j*storey,1.628,2.46,(i+3*j)%7===3);
  box(ochre,K.brick,x+1.156,.7,N-.139,.461,15.071,.294)
 }
}

function portico(s){
 const {K,box,block,sign,post,glow}=s;
 const line=F+3.339,pitch=2.572,wood=0x592b21;
 box(0xa49b86,K.stone,X,-.192,F+.237,8.597,3.98,.584);
 block(X,F+.27,8.597,.54);
 // The roof steps out over four square pillars. The plinth and capital
 // extend only a little beyond their shafts to keep the openings clear.
 box(stone,K.stone,X,3.622,F+1.969,8.954,.426,3.957);
 box(cream,K.stone,X,3.946,F+2.007,9.133,.164,4.063);
 box(cap,K.stone,X,4.104,F+1.886,9.076,.086,3.943);
 box(0xaca38f,K.plaster,X,4.182,F+1.758,8.163,.468,3.498);
 box(cream,K.stone,X,4.629,F+1.779,8.32,.113,3.567);
 box(0x6e6b60,K.frame,X,4.727,F+1.77,8.063,.057,3.405);
 for(const i of [-1.5,-.5,.5,1.5]){
  const x=X+pitch*i;
  box(0xcac1ad,K.plaster,x,.472,line,.621,3.164,.666);
  box(0x453d36,K.stone,x,.367,line,.681,.287,.724);
  box(cap,K.stone,x,3.408,line,.773,.227,.798);
  box(stone,K.stone,x,3.363,line+.324,.256,.311,.255);
  box(0xb8aa92,K.plaster,x,-.07,F+.541,.708,3.724,.321);
  box(0xb8ae9b,K.plaster,x,3.483,F+1.951,.36,.186,2.683);
  block(x,line,.683,.73,.277);
  block(x,F+.546,.725,.314)
 }
 for(const i of [-1,0,1]){
  const x=X+i*pitch;
  box(0x3f2921,K.frame,x,.341,F+.604,1.841,2.917,.193);
  box(0x283032,K.window,x,2.716,F+.712,1.622,.417,.054);
  for(const d of both){
   const u=x+d*.423;
   box(wood,K.wood,u,.423,F+.729,.809,2.198,.052);
   box(0x44231b,K.wood,u,.594,F+.764,.626,.719,.031);
   box(0x242a28,K.window,u,1.464,F+.764,.626,1.03,.035);
   box(0xb19a6d,K.metal,x+d*.121,1.143,F+.868,.038,.662,.047);
   for(const y of [1.174,1.764])box(0x907e60,K.metal,x+d*.121,y,F+.8,.043,.041,.115)
  }
  // A recessed lintel carries the fretwork. With a large depth gap to the
  // glass, the gaps in the relief would sparkle from the opposite pavement.
  box(0xb1a78e,K.plaster,x,3.121,line-.113,2.013,.537,.432);
  lattice(s,x,3.147,line+.128,1.956,.394,4);
  post(0xffebc4,K.light,x,3.555,F+2.12,.144,.081,10);
  s.fixture(x,3.487,F+2.12,.584)
 }
 // Keep the timber plaque at eye level from the junction. The lettering
 // sits on the plaque rather than on the high parapet of the east building.
 box(0x693c22,K.frame,X,2.975,line+.214,1.934,.583,.107);
 box(0xb8753a,K.wood,X,3.014,line+.28,1.855,.507,.062);
 sign('第二教学楼',X,3.279,line+.323,1.552,.375,'s','#332119','serif');
 for(const d of both){
  const x=X+pitch*1.5*d;
  box(0x806a45,K.frame,x,1.917,line+.349,.514,.319,.058);
  box(0xd3b67e,K.metal,x,1.933,line+.385,.478,.278,.026);
  for(let i=0;i<3;i++)plane(s,0x735e3d,K.plain,x,2.012+i*.054,line+.408,i===2?.251:.356,.018);
  box(0x8f897c,K.metal,X+d*.743,4.313,F+3.568,.126,.434,.177)
 }
 glow(X,F+3.404,8.87,6.62,.591)
}
