// BLD-02 · 一教南面。按主楼东侧北行的冬季实拍估算开间和高度。
// 2:13–2:19 中部五开间、两肩、三层侧翼。2:35–2:59 门廊与凸砖细部。
// 北面与端墙未拍全，按原测绘边界和可见的层高、窗距补齐。
import {siteTools} from './siteTools.mjs';
import {firstHallPlan} from './firstHallPlan.mjs';

const {axis:X,south:F,west:W,east:E,north:N}=firstHallPlan;
const bay=2.44,tower=6.10,shoulder=10.18,step=3.97;
const brick=0xb57f54,honey=0xbf8d60,umber=0x82563c,lintel=0x8c6348;
const stone=0xc7b498,edge=0xe2d2b5,base=0xaaa9a3,bronze=0x493f34,dark=0x302d29;

export function firstHall(api,plan){
 const s=siteTools(api,plan,'一教'),{box,block,K}=s;
 const group=name=>api.group('25 校园/单栋 · 一教'+name+'@'+X+','+F);
 group('塔楼与两翼');
 // A continuous footprint, with separate returns up to each projecting shoulder.
 function body(l,r,z,h,c){
  const x=(l+r)/2,w=r-l,d=z-N,m=(N+z)/2;
  box(c,K.brick,x,-.77,m,w,h+.77,d);
  box(base,K.stone,x,-.48,m,w+.04,1.14,d+.17);
  box(0xc4c2b9,K.stone,x,.65,z+.061,w,.087,.136);
  box(lintel,K.brick,x,h-.34,z+.165,w,.23,.36);
  box(0xbcb09d,K.stone,x,h-.128,m,w+.39,.181,d+.79);
  box(0x635e54,K.frame,x,h+.055,m,w-.11,.054,d-.11);
  for(const a of [-1,1]){
   box(c,K.brick,x,h+.05,m+a*(d*.5-.123),w,.379,.226);
   box(0xc0b3a2,K.stone,x,h+.428,m+a*(d*.5-.123),w+.017,.068,.255);
   box(lintel,K.brick,x+a*(w/2-.11),h+.05,m,.216,.39,d-.42)
  }
 }
 for(const dir of [-1,1]){
  const a=X+dir*shoulder,b=dir===1?E:W,u=X+dir*tower;
  body(Math.min(a,b),Math.max(a,b),F,12.16,brick);
  body(Math.min(a,u),Math.max(a,u),F+.36,16.03,honey)
 }
 body(X-tower,X+tower,F+.82,16.97,0xb38156);
 block(X,F+.41,2*tower,.82);
 for(const d of [-1,1])block(X+d*(tower+shoulder)/2,F+.18,shoulder-tower,.36);
 box(0xbca683,K.stone,X,16.42,F+1.046,12.5,.28,.504);
 box(edge,K.stone,X,16.72,F+1.12,13.15,.255,.89);
 box(stone,K.stone,X,16.968,F+.878,12.71,.39,.487);
 box(0xdac9a9,K.stone,X,17.32,F+.777,8.82,1.43,.575);
 box(edge,K.stone,X,18.744,F+.78,8.96,.097,.65);
 star(s,X,18.014,F+1.082,.674);

 group('中轴窗带');
 for(let i=-2;i<=2;i++){
  const x=X+i*bay,z=F+.82;
  for(let j=Math.abs(i)===2?0:1;j<4;j++){
   const y=.916+step*j+(j===3?.04:0);
   windowBay(s,x,y,z,1.518,j===3?3.25:2.43,j*7+i+2);
   if(j===2)cooler(s,x,y-.804,z,Math.abs(i)===1);
   if(j===1&&Math.abs(i)===2)cooler(s,x,y-.792,z);
  }
 }
 for(let i=-3;i<3;i++){
  const x=X+(i+.5)*bay;
  box(0x936440,K.brick,x,.675,F+1.008,.55,15.915,.40);
  box(0xc29167,K.brick,x,.68,F+1.222,.342,15.89,.086);
  box(0x917358,K.stone,x,16.042,F+1.138,.62,.217,.45);
  box(stone,K.stone,x,16.243,F+1.17,.789,.144,.54)
 }
 for(const d of [-1,1]){
  group(d===1?'东翼窗列':'西翼窗列');
  const x=X+d*8.05;
  for(let j=0;j<4;j++){
   const y=.905+j*step;
   windowBay(s,x,y,F+.36,1.91,2.48,j+10+d);
   if(j===1||j===2)cooler(s,x-d*.531,y-.8,F+.36)
  }
  reliefPier(s,X+d*6.74,F+.36,15.69,.78);
  reliefPier(s,X+d*9.656,F+.36,15.69,.94);
  box(0x674639,K.metal,X+d*5.8,.18,F+1.025,.112,16.48,.131);
  wing(s,d)
 }
 group('背面与端墙');
 returns(s);
 group('柱廊');
 portico(s);
}

// The star is a shallow, folded metal relief. Alternating facets catch the sun.
function star({K,quad},x,y,z,r){
 const p=Array.from({length:10},(_,i)=>{
  const a=Math.PI*(.5+i/5),t=i%2?r*.403:r;
  return [x+Math.cos(a)*t,y+Math.sin(a)*t,z+(i%2?.024:.086)]
 });
 for(let i=0;i<10;i++){
  const a=p[i],b=p[(i+1)%10];
  quad(i%2?0xc1241c:0xe23b25,K.plain,[x,y,z+.189],a,b);
  quad(0x812821,K.metal,b,a,[a[0],a[1],z-.023],[b[0],b[1],z-.023])
 }
}

function plane(s,c,k,x,y,z,w,h){
 const l=x-w/2,r=x+w/2;
 s.quad(c,k,[l,y,z],[r,y,z],[r,y+h,z],[l,y+h,z])
}

function windowBay(s,x,y,z,w,h,seed){
 const {K,box}=s;
 // Windows sit back from the pilasters. Use flat glazing and just the visible
 // sash edges, so the tall repeated bays do not become rows of full boxes.
 const tint=[0x3d5153,0x465758,0x45575a,0x465554,0x526769,0x38474a][seed%6];
 box(bronze,K.frame,x,y-.038,z+.026,w+.099,h+.112,.115);
 plane(s,seed%11===5?0x92a69f:tint,seed%11===5?K.lit:K.window,x,y,z+.091,w,h);
 const offset=seed%3===1?.206:.165;
 for(const d of [-1,1]){
  const x1=x+d*w*offset;
  plane(s,dark,K.frame,x1,y,z+.108,.045,h);
  plane(s,bronze,K.frame,x+d*w*.331,y+h*(seed%4===1?.425:.611),z+.112,w*.342,.046)
 }
 if(h>3)plane(s,bronze,K.frame,x,y+h*.392,z+.119,w,.078);
 box(0x88755d,K.stone,x,y-.074,z+.091,w+.17,.079,.207)
}

function cooler(s,x,y,z,pair=false){
 const {K,box}=s,h=pair?1.25:.632;
 if(pair)y-=.589;
 box(0x766b5e,K.metal,x,y-.037,z+.189,.829,.081,.481);
 box(0xd9d3c4,K.metal,x,y,z+.238,.913,h,.421);
 for(let i=0;i<(pair?2:1);i++){
  const u=x-.073,v=y+.316+i*.604;
  const point=j=>[u+.239*Math.cos(j*Math.PI/7),v+.239*Math.sin(j*Math.PI/7),z+.457];
  for(let j=0;j<14;j++)s.quad(0x554f45,K.frame,[u,v,z+.457],point(j),point(j+1));
  for(let j=-4;j<=4;j++){
   const h=j*.049;
   plane(s,0xb4b0a2,K.metal,u,v+h-.01,z+.466,2*Math.sqrt(.058-h*h),.023)
  }
  plane(s,0xa9a497,K.metal,u,v-.05,z+.47,.105,.1)
 }
 plane(s,0x9f9c8b,K.metal,x+.305,y+.061,z+.453,.074,h-.127)
}

// Staggered headers, one then two, along the narrow projecting brick piers.
// Only the exposed face, upper bed and a return are needed for each header.
function reliefPier(s,x,z,top,w){
 const {K,box,quad}=s;
 box(0xaf7c55,K.brick,x,.695,z+.124,w,top-.695,.278);
 const front=z+.263;
 for(let j=0;j<(top-1.16)/.346;j++){
  const y=.961+j*.346;
  for(const sign of j%2?[-1,1]:[0]){
   const a=x+sign*w*.228,l=a-.067,r=a+.067,b=front+.046;
   plane(s,j%3===1?0x75482d:0x865638,K.brick,a,y,b,.134,.082);
   quad(0xd7a16c,K.brick,[l,y+.082,b],[r,y+.082,b],[r,y+.082,front],[l,y+.082,front]);
   quad(0x7d4b34,K.brick,[l,y,front],[l,y,b],[l,y+.082,b],[l,y+.082,front])
  }
 }
}

function wing(s,d){
 const {box,K}=s;
 const start=X+shoulder*d,end=d<0?W:E,count=d<0?12:13;
 const dw=(end-start)/count;
 for(let i=0;i<count;i++){
  const x=start+(i+.5)*dw,balcony=i===3||i===count-4;
  for(let j=0;j<3;j++){
   const y=.908+step*j;
   windowBay(s,x,y,F,Math.abs(dw)-1.113,2.426,i*3+j+Number(d>0));
   if(!balcony&&(j===2||(j===1&&i%3!==1)))cooler(s,x-d*.468,y-.801,F)
  }
  if(i<7||i===count-1)reliefPier(s,x+dw*.5-d*.034,F,11.94,.91);
  else box(0xb4855b,K.brick,x+dw*.5,.69,F+.088,.86,11.11,.225);
  if(i===0||i===6||i===count-1){
   const u=x-d*1.166;
   box(0x76503b,K.metal,u,.24,F+.175,.111,11.71,.141);
   for(let j=0;j<3;j++)box(0x6c6253,K.metal,u,1.49+j*3.956,F+.164,.164,.063,.212)
  }
  // Narrow service balconies visible from the junction.
  if(balcony)for(const y of [3.986,7.956]){
   box(0x997b5e,K.stone,x,y,F+.492,2.78,.204,1.06);
   box(0xbda17f,K.stone,x,y+.179,F+.928,2.77,.423,.175);
   for(const a of [-1,1])box(0xa28a6f,K.stone,x+1.303*a,y+.18,F+.452,.144,.426,.783);
   for(let j=-5;j<=5;j++)box(0x554537,K.metal,x+j*.248,y+.584,F+.917,.034,.41,.036);
   box(0x5c4e3e,K.metal,x,y+.989,F+.917,2.71,.052,.063)
  }
 }
}

function returns(s){
 const {K,box,quad}=s;
 // The side and north elevations have a lighter mesh budget than the court.
 function panel(x,z,d,n,y,w,h,lit){
  const at=(u,v,t)=>[x+n*u+d*t,v,z-d*u+n*t];
  const q=(c,k,u,v,b,a,t)=>quad(c,k,at(u-b/2,v,t),at(u+b/2,v,t),at(u+b/2,v+a,t),at(u-b/2,v+a,t));
  q(bronze,K.frame,0,y-.047,w+.121,h+.115,.047);
  q(lit?0x94a89a:0x485861,lit?K.lit:K.window,0,y,w,h,.062);
  q(0x4a3b32,K.metal,0,y,.047,h,.087);
  q(0x463e38,K.metal,0,y+h*.688,w,.06,.085);
  q(0xbaa78b,K.stone,0,y-.134,w+.192,.103,.08)
 }
 for(const d of [-1,1]){
  const a=d<0?W:E,b=X+d*shoulder,count=d<0?12:13;
  for(let i=0;i<count;i++){
   const x=b+(a-b)*(i+.5)/count;
   for(let j=0;j<3;j++)panel(x,N,0,-1,.92+j*step,1.88,2.34,(j+2*i)%11===3)
  }
  for(let i=0;i<6;i++){
   const z=N+(F-N)*(i+.5)/6;
   for(let j=0;j<3;j++)panel(a,z,d,0,.925+j*step,1.66,2.33,(j+i)%7===4);
   box(0x9b724f,K.brick,a+d*.085,.41,z+1.68,.203,11.57,.543)
  }
  box(0xb2a698,K.stone,a+d*.062,-.29,(F+N)/2,.188,.97,F-N);
  box(stone,K.stone,X+shoulder*d,15.69,(N+F)/2,.53,.248,F-N+.8)
 }
 for(let i=-3;i<=3;i++)for(let j=0;j<4;j++)
  panel(X+i*2.81,N,0,-1,.92+j*step,1.74,2.36,(j+2*i+8)%8===2)
}

function portico(s){
 const {K,box,block,flat,sign,glow,post}=s;
 const rear=F+1.11,front=F+3.836;
 const cream=0xd3b988,door=0x4d3024;
 // Three deep glazed doorways with a broad, level, open-sided porch.
 box(0x9f835e,K.stone,X,-.24,F+1.009,8.48,3.95,.441);
 block(X,F+1.035,8.48,.504);
 flat(0xc1ad93,K.stone,X,.062,F+2.604,8.827,3.716);
 box(cream,K.stone,X,3.596,F+2.438,8.989,.458,3.765);
 box(0xe1caaa,K.stone,X,3.997,F+2.44,9.28,.163,4.02);
 box(0xb4966a,K.stone,X,4.142,F+2.31,8.942,.762,3.736);
 box(edge,K.stone,X,4.863,F+2.31,9.165,.154,3.964);
 box(0x786347,K.metal,X,5.011,F+2.29,8.88,.067,3.693);
 // Widely spaced metal characters on the parapet, not an oversized nameplate.
 for(const [i,ch] of [...'第一教学楼'].entries())
  sign(ch,X+(i-2)*1.19,4.491,F+4.208,.483,.535,'s','#513926','serif');
 for(const i of [-1.5,-.5,.5,1.5]){
  const x=X+i*2.535;
  box(cream,K.plaster,x,.036,front,.622,3.619,.644);
  box(0xdac29b,K.stone,x,3.382,front,.76,.192,.787);
  box(0xc3ae8a,K.plaster,x,.038,rear+.187,.785,3.621,.322);
  box(0xc6ab81,K.plaster,x,3.356,F+2.445,.4,.283,2.87);
  box(0xaa916a,K.stone,x,.049,front,.699,.229,.707);
  block(x,front,.695,.701,.285);
  block(x,rear+.205,.777,.323)
 }
 for(const i of [-1,0,1]){
  const x=X+i*2.535;
  box(door,K.frame,x,.041,rear+.196,1.79,3.164,.179);
  for(const d of [-1,1]){
   const a=x+.409*d;
   box(0x283331,K.glass,a,.229,rear+.299,.758,2.309,.04);
   box(0x382922,K.frame,a,1.04,rear+.328,.782,.092,.041);
   box(0xb79c6b,K.metal,x+.113*d,.884,rear+.383,.035,.631,.061)
  }
  box(0x323735,K.glass,x,2.65,rear+.294,1.61,.42,.07);
  post(0xffebc4,K.light,x,3.555,F+2.579,.119,.05,10)
 }
 box(0x916137,K.frame,X,2.986,F+3.73,1.787,.537,.082);
 box(0xc68139,K.plain,X,3.038,F+3.777,1.687,.422,.024);
 for(const d of [-1,1]){
  const x=X+d*3.805;
  box(0x927e62,K.metal,x,1.672,front+.343,.507,.35,.056);
  box(0xe5dabc,K.stone,x,1.688,front+.379,.468,.312,.026);
  box(0x517d88,K.metal,x,1.947,front+.397,.466,.046,.026);
  cooler(s,X+4.92*d,.214,F+.82)
 }
 glow(X,F+3.59,9.21,6.43,.48)
}
