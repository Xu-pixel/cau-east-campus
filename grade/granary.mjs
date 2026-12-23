// The granary is an open court. Its ring and the straight, steel-railed
// bridge are supported on individual columns, not a solid raised footprint.
import {garden,stair,railWidth,bridgeLevel} from './northGardenPlan.mjs';

const {cos,sin,PI}=Math,tau=2*PI;
const {x,court:z,deck:h,steps,floor,segments:n,radius:r,half}=garden;
const outer=r+half,inner=r-half,angle=tau/n;
const bronze=0x554b41,metal=0x49443f,edging=0x827461;
const brick=0xba7958,seat=0x904832,pale=0xc9b296;

export function granary(s,rnd){
 const {K,group,band,polar,block,post,rod,glow,box,quad}=s;
 const circle=(c,k,a,y,b,t)=>band(c,k,x,z,a,y,b,t,n);
 group('谷仓 · 环廊与双柱');
 // A split edge channel leaves a dark recess below the sill. Openings
 // face the two straight runs, at the east and south cardinal points.
 circle(0x957359,K.wood,outer,h,inner,h);
 circle(0x867665,K.plain,inner,h-.326,outer,h-.326);
 circle(0xf3cc8b,K.glow,r-.037,h-.331,r+.037,h-.331);
 const glass=[];
 for(const size of [inner,outer]){
  const dir=size===outer?1:-1;
  const at=(i,y,dr=0)=>polar(x,z,size+dir*dr,h+y,i*angle);
  circle(bronze,K.plain,size,h-.33,size,h-.055);
  circle(0x736554,K.metal,size,h-.056,size,h);
  for(let i=0;i<n;i++){
   const gap=size===outer&&(i===0||i===n-1||i===n/4-1||i===n/4);
   if(!gap){
    const a=at(i,.094),b=at(i+1,.094),u=at(i,1.128),v=at(i+1,1.128);
    glass.push([a,b,v,u]);
    rod(0xcdd3be,K.metal,u,v,.026,.026,6);
    rod(0x86a09a,K.metal,at(i,.13),at(i+1,.13),.015,.015,4);
    rod(0xa7b2a1,K.metal,a,u,.012,.012,4);
    quad(0x443d34,K.metal,at(i,0),a,b,at(i+1,0));
    for(const k of [.12,.86])rod(edging,K.metal,at(i+k,.03,.016),at(i+k,.18,.016),.019,.019,4);
    if(i%7===1)rod(metal,K.metal,at(i,.005),at(i,1.125),.033,.033,6)
   }
   rod(0x675445,K.plain,at(i,-.291,.008),at(i+1,-.291,.008),.021,.021,4);
   rod(0x433830,K.plain,at(i,-.065,.01),at(i+1,-.065,.01),.023,.023,4);
   if(i%4===0)rod(0x372e27,K.metal,at(i,-.296,.012),at(i,-.071,.012),.012,.012,4)
  }
 }
 function pillar(u,v,y,d=.119){
  post(0x4e4235,K.plain,u,-.105,v,d,y+.105,10);
  post(0x3f3831,K.plain,u,y-.218,v,d+.035,.214,10);
  post(edging,K.metal,u,.025,v,d+.03,.295,9);
  block(u,v,2*d,2*d,.46)
 }
 for(let i=0;i<n;i+=4){
  for(const sign of [-1,1]){
   const [u,,v]=polar(x,z,r+sign*.836,0,(i+1.76)*angle);
   pillar(u,v,h-.322,.096)
  }
  const [u,,v]=polar(x,z,r,0,(i+1.76)*angle);
  glow(u,v,3.5,3.5,.27)
 }
 group('谷仓 · 东侧开敞梯');
 const {head,foot,join,begin,end}=stair,w=railWidth;
 const step=(foot-head)/steps,rise=(h-floor)/steps;
 // Leave an approach outside the bottom riser for ground routing.
 block((join+foot-.39)/2,z,foot-join-.39,2*w,.33);
 box(0x786453,K.wood,(head+join)/2,h-.218,z,head-join,.218,2*w);
 for(let i=0;i<steps;i++){
  const u=foot-(i+.5)*step,y=floor+rise*(i+1);
  box(0x685443,K.wood,u,y-.065,z,step+.014,.065,2*w);
  box(0x9f8568,K.metal,u+step*.5,y-.06,z,.028,.061,2*w)
 }
 for(const side of [-1,1]){
  const at=(u,y,b=w)=>[u,y,z+b*side];
  for(const [a,b,c,d] of [[join,h,head,h],[head,h,foot,floor+.085]]){
   const A=at(a,b+.076),B=at(c,d+.076),C=at(c,d+1.135),D=at(a,b+1.135);
   quad(bronze,K.plain,at(a,b-.24),at(c,d-.24),B,A);
   rod(0x786654,K.metal,A,B,.042,.042,6);
   rod(0xa09079,K.metal,D,C,.036,.036,7);
   rod(metal,K.metal,at(a,b-.163,w-.17),at(c,d-.163,w-.17),.112,.112,6);
   glass.push([A,B,C,D])
  }
  for(let i=0;i<=steps;i+=2){
   const u=foot-i*step,y=h-(steps-i)*(h-floor-.085)/steps;
   rod(i%6?0x98b4ac:edging,K.metal,at(u,y+.057),at(u,y+1.138),i%6?.012:.027,undefined,5)
  }
  pillar(head-.317,z+side*(w-.28),h-.195,.082)
 }
 group('水塔 · 架空步道与格栅');
 const span=end-begin;
 const at=(v,u,dh)=>[x+u,bridgeLevel(v)+dh,v];
 // Short spans track the change in grade on both sides of the open lane.
 for(let i=0;i<8;i++){
  const a=begin+span*i/8,b=begin+span*(i+1)/8;
  quad(0x946c4a,K.wood,at(a,-w,0),at(b,-w,0),at(b,w,0),at(a,w,0));
  quad(0xb4a994,K.metal,at(a,-w,-.353),at(a,w,-.353),at(b,w,-.353),at(b,-w,-.353));
  for(const side of [-1,1]){
   const u=side*w;
   quad(0x703f2a,K.plain,at(a,u,-.353),at(b,u,-.353),at(b,u,.047),at(a,u,.047));
   for(const t of [.087,1.185])rod(0x553529,K.plain,at(a,u,t),at(b,u,t),.032,.032,5);
   for(let k=0;k<20;k++){
    const v=a+(b-a)*k/20;
    rod(k%5?0x73402c:0x522c21,K.plain,at(v,u,.003),at(v,u,1.181),k%5?.017:.027,undefined,4)
   }
   if(i%2===0)rod(0xffd5a2,K.glow,at(a+.37,u*.79,-.365),at(b-.37,u*.79,-.365),.03,.03,5)
  }
 }
 for(const v of [begin+2.15,249.75,256.84]){
  pillar(x,v,bridgeLevel(v)-.336,.178);
  for(const side of [-1,1]){
   box(metal,K.metal,x+.208*side,bridgeLevel(v)-.69,v,.176,.243,.148);
   box(0xffe3a7,K.light,x+.208*side,bridgeLevel(v)-.704,v,.137,.015,.12)
  }
  glow(x,v,4.7,4.45,.46)
 }
 group('环廊玻璃',false);
 for(const panel of glass)quad(0x9db8b9,K.plain,...panel);
 court(s,rnd);
 silo(s);festival(s,rnd)
}

function court({group,band,K,polar,quad,block,tree,post,tone},rnd){
 group('谷仓 · 红砖庭院与弧形坐凳');
 const ring=(k,c,a,y,b,t)=>band(c,k,x,z,a,y,b,t,n);
 const level=floor+.212;
 ring(K.pave,0x977d68,15,.024,13.2,level);
 ring(K.pave,0xb7ac99,13.2,level,8.82,level);
 ring(K.stone,0x937354,8.82,level,8.82,floor+.106);
 ring(K.stone,pale,8.82,floor+.106,8.52,floor+.106);
 ring(K.stone,0xac8367,8.52,floor+.106,8.52,floor);
 ring(K.plain,0x9f755d,8.52,floor,0,floor);
 // Narrow radial paving courses and contrasting mortar. Number of blocks
 // grows with circumference, without stretched wedges near the centre.
 for(let j=0;j<33;j++){
  const inner=1.26+j*.22,outer=inner+.212,m=Math.round(inner*tau/.385);
  for(let i=0;i<m;i++){
   const a=(i+.5*(j%2))*tau/m;
   band(tone(brick,rnd(.868,1.096)),K.stone,x,z,outer,.067,inner,.067,1,a,a+tau/m-.008/inner)
  }
 }
 ring(K.metal,0x9c723d,1.267,.078,1.168,.078);
 ring(K.plain,0xd3bb97,1.168,.079,0,.079);
 for(let i=0;i<12;i++){
  const at=(d,w)=>polar(x,z,d,.086,i*tau/12+w);
  quad(0x826749,K.metal,at(1.14,0),at(.82,.043),at(.83,-.043))
 }
 post(0xae8044,K.metal,x,floor,z,.243,.042,24);
 const seatLevel=.512;
 for(const [a,b] of [[.31,.98],[2.04,2.84],[3.42,4.08],[4.53,5.28],[5.59,6.01]]){
  const count=Math.ceil(42*(b-a));
  const arc=(c,k,inner,y,outer,t)=>band(c,k,x,z,inner,y,outer,t,count,a,b);
  arc(seat,K.plain,7.93,floor,7.93,seatLevel);
  arc(0x904124,K.plain,9.03,.245,9.03,seatLevel);
  arc(0x784333,K.wood,9.03,seatLevel,7.93,seatLevel);
  for(const t of [a,b]){
   const p=(d,y)=>polar(x,z,d,y,t);
   quad(seat,K.plain,p(7.93,.053),p(9.03,.053),p(9.03,seatLevel),p(7.93,seatLevel))
  }
  for(let i=0;i<count;i++){
   const t=a+(b-a)*i/count;
   band(tone(0xa46641,rnd(.88,1.072)),K.wood,x,z,9.03,.528,7.92,.528,1,t,t+(b-a)/count-.0015);
   if(i%3===0){
    const [u,,v]=polar(x,z,8.48,0,t+.034);
    block(u,v,1.08,1.08,.49)
   }
  }
 }
 for(const t of [.376,3.76,4.95]){
  const a=t-.291,b=t+.291;
  for(const d of [4.57,7.07]){
   band(seat,K.plain,x,z,d,floor,d,.444,14,a,b);
   band(0xb66f4b,K.plain,x,z,d+.044,.445,d-.043,.445,14,a,b)
  }
  for(const f of [a,b]){
   const p=(d,y)=>polar(x,z,d,y,f);
   quad(seat,K.plain,p(4.57,floor),p(7.07,floor),p(7.07,.445),p(4.57,.445))
  }
  band(0x736341,K.hedge,x,z,7.04,.383,4.58,.383,14,a,b);
  for(let i=0;i<6;i++)for(const d of [5,5.8,6.64]){
   const [u,,v]=polar(x,z,d,0,a+.05+(b-a-.1)*i/5);
   block(u,v,.88,.88)
  }
  const [u,,v]=polar(x,z,5.83,0,t);
  tree(u,v,t<2?15.7:17.3,2.68,0)
 }
}

function silo({K,group,band,solid,block,box,rod,post,glow,sign,info}){
 group('谷仓 · 清水混凝土圆筒与红色邮亭');
 const c=z+5.37;
 solid(x,c,1.966);
 const skin=(color,k,a,y,b,t)=>band(color,k,x,c,a,y,b,t,48);
 skin(0x877c70,K.worn,1.987,-.075,1.987,.27);
 skin(0xb7ab9d,K.plaster,1.935,.27,1.935,7.67);
 for(const y of [.297,1.12,3.635,5.702,7.63])skin(0x918475,K.stone,1.949,y,1.949,y+.016);
 skin(0x544d44,K.metal,1.92,7.67,1.92,7.925);
 skin(0xa19381,K.stone,1.92,7.925,2.41,7.943);
 skin(0xb8afa2,K.stone,2.41,7.943,2.41,8.097);
 skin(0x928572,K.zinc,2.41,8.097,0,8.195);
 for(let i=0;i<4;i++){
  const a=i*PI/2;
  band(0x494744,K.frame,x,c,1.951,1.602,1.951,7.64,1,a-.034,a+.034);
  const u=x+1.961*cos(a),v=c+1.961*sin(a);
  rod(0xd8bd8c,K.glow,[u,1.648,v],[u,7.624,v],.014,.014,4)
 }
 box(0x544c46,K.metal,x-.092,.086,c+1.921,1.145,2.287,.169);
 box(0x645b51,K.wood,x-.092,.116,c+2.018,.98,2.166,.064);
 box(0xd3c1a4,K.metal,x+.218,.979,c+2.082,.042,.351,.08);
 // White enamel disc on the cylinder, facing the east approach.
 rod(0xe9dcb8,K.stone,[x+1.916,1.616,c-.537],[x+1.992,1.616,c-.537],.275,.275,24,true);
 sign('谷仓',x+2.003,1.613,c-.537,.426,.187,'e','#475f40');
 const u=x+2.35,v=c-1.829,red=0xc92320,mullion=0xb72221;
 block(u,v,.956,.945,.64);
 box(0x6b3127,K.frame,u,.024,v,.995,.128,.988);
 box(0x253734,K.plain,u,.147,v,.81,1.722,.812);
 for(const i of [-1,1]){
  for(const j of [-1,1])box(red,K.plain,u+i*.435,.112,v+j*.435,.104,1.954,.104);
  for(let k=-1;k<=1;k++){
   box(mullion,K.plain,u+.194*k,.295,v+.438*i,.025,1.526,.038);
   box(mullion,K.plain,u+.438*i,.295,v+.194*k,.038,1.526,.025)
  }
  for(let k=0;k<8;k++){
   box(mullion,K.plain,u,.284+k*.218,v+.438*i,.805,.028,.04);
   box(mullion,K.plain,u+.438*i,.284+k*.218,v,.04,.028,.805)
  }
 }
 box(red,K.plain,u,.134,v,.938,.163,.939);
 box(red,K.plain,u,1.824,v,.991,.384,.989);
 for(let k=0;k<5;k++)box(red,K.plain,u,2.203+k*.043,v,.962-.029*k*k,.049,.954);
 box(0xffecbb,K.light,u,1.911,v-.503,.78,.215,.026);
 sign('TELEPHONE',u,2.018,v-.525,.684,.152,'n','#682d28');
 box(0xffecbb,K.light,u+.505,1.911,v,.024,.215,.785);
 sign('TELEPHONE',u+.523,2.018,v,.69,.151,'e','#682d28');
 box(0xc5a071,K.plain,u+.337,.897,v-.486,.03,.189,.06);
 const a=x+2.74,b=c+1.77;
 block(a,b,.642,.643,.56);
 for(const [d,y,t] of [[.324,.03,.15],[.256,.18,1.253],[.29,.927,.045],[.279,1.379,.105],[.355,1.47,.107]])
  post(y<.15?metal:red,K.plain,a,y,b,d,t,20);
 post(mullion,K.plain,a,1.573,b,.359,.097,20,.082);
 box(0x211716,K.plain,a+.255,1.211,b,.045,.078,.351);
 box(0x9a1d1f,K.plain,a+.259,1.315,b,.118,.045,.414);
 box(0x9d201f,K.plain,a+.239,1.004,b,.067,.186,.435);
 sign('寄往远方',a+.282,1.098,b,.369,.123,'e','#fff4e0');
 box(0xf0dfba,K.stone,a+.254,.551,b,.028,.277,.192);
 for(const y of [.217,.867,.921,1.426,1.481])post(0x841d20,K.plain,a,y,b,.27,.024,24);
 for(let i=0;i<6;i++)box(0x725a44,K.plain,a+.272,.579+i*.037,b,.008,.008,.136);
 for(let i=0;i<3;i++){
  const y=2.162-i*.042;
  box(0x9d1c1a,K.plain,u,y,v-.492,.904,.013,.03);
  box(0x9d1c1a,K.plain,u+.492,y,v,.03,.013,.904)
 }
 box(0xd4aa5a,K.metal,u+.491,.863,v-.338,.067,.198,.033);
 info(u,2.027,v-.556,.14);glow(u,v-1.09,2.75,2.73,.32)
}

// The temporary pink floral display in the walking footage belongs to
// the flowering season. A fan of folded fabric peeks through the blooms.
function festival({group,quad,K,tone},rnd){
 group('谷仓花瀑',false);
 const spine=(u,t,d=0)=>[x+1.97+.66*t**4-.177*u+d-.063*cos(u*19),
   .155+3.241*(1-t),z+6.34+u*(.53+.25*t)+.13*sin(t*4)];
 for(let i=0;i<20;i++){
  const u=i*.1-1;
  for(let j=0;j<12;j++){
   const t=j/12;
   quad(i%3?0xd8aaa8:0xf1d2cd,K.plain,spine(u,t),spine(u+.1,t),spine(u+.1,t+1/12),spine(u,t+1/12))
  }
 }
 for(let j=0;j<26;j++)for(let i=0;i<7;i++){
  const u=(i-3)*.22+rnd(-.06,.06),t=(j+rnd(.1,.88))/26;
  const [a,b,c]=spine(u,t,rnd(.034,.148));
  const r=rnd(.074,.132),phase=rnd(0,tau);
  const color=[0xffd7dc,0xdf8695,0xedb5bc,0xeaa4b3,0xc66778,0xf1d5d0][Math.floor(rnd(0,6))];
  const point=(f,w,h)=>[a+r*h,b+r*w*cos(f),c+r*w*sin(f)];
  for(let l=0;l<6;l++){
   const f=phase+l*tau/6;
   quad(tone(color,rnd(.787,1.14)),K.plain,point(f-.74,.41,.71),point(f-.68,1,.256),point(f+.08,1.05,.488),point(f+.78,.46,.982));
   quad(tone(color,rnd(.825,1.04)),K.plain,point(f-.74,.508,.721),point(f+.78,.493,.954),point(f,0,.68))
  }
 }
}
