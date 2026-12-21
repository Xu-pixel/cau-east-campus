// North lobby of International College Beijing, west return and the path
// between the running track and residence 2. Sizes inferred from the survey
// bounds, successive night shots and the school's daylight photograph.
// https://icb.cau.edu.cn/art/2023/10/14/art_48443_983367.html
// https://news.cau.edu.cn/art/2021/7/9/art_10867_770901.html
import {lamp,parking,stripe,roadHump} from './lanes.mjs';
import {DX,DZ,SX,SZ} from './survey.mjs';
import {icb,landingHeight,rampLevel} from './icbAccess.mjs';
const {abs,sin,cos,PI}=Math;
const west=SX(176),east=SX(238),north=SZ(251),south=SZ(263);
const C=icb.x,ivory=0xd9d7cd,pearl=0xe1e0d9,coal=0x31373b;
const blue=0x202e60,rust=0x91564a,steel=0x959d9c;
const grey=0x625d56,chocolate=0x654f47;

export function international(s,api){
 facade(s);
 northHall(s);
 access(s);
 westReturn(s);
 approach(s,api);
 trackCorner(s,api)
}
function facade({box,group,block,K}){
 group('国际学院 · 褐砖墙和银白石材框架');
 const w=east-west,d=south-north,Z=(north+south)/2;
 box(chocolate,K.brick,C,-1.31,Z,w,20.39,d);
 box(0x55514c,K.stone,C,-.41,Z,w+.17,.98,d+.16);
 box(0x9c9d96,K.frame,C,18.81,Z,w+.51,.22,d+.48);
 box(pearl,K.panel,C,19,Z,w+.66,.71,d+.83);
 box(grey,K.metal,C,19.69,Z,w-.14,.16,d-.19);
 for(const f of [-1,1]){
  const x=C+f*16.15;
  box(0xc5c1b4,K.stone,x,19.63,Z+.76,7.34,1.78,4.35);
  box(0xd2d2c9,K.panel,x,21.39,Z+.76,7.67,.25,4.76);
  for(let j=0;j<3;j++)box(0x505556,K.slat,x+2*j-2,20.18,Z-1.45,1.67,.83,.12)
 }
 // Recessed windows have pale reveals and a darker sill. The low lecture
 // rooms use vertical guard bars. The sheltered south bays have cooling units.
 for(const f of [-1,1]){
  const z=f<0?north:south;
  const band=(c,k,x,y,o,w,h,d)=>box(c,k,x,y,z+f*o,w,h,d);
  const dx=w/15;
  for(let j=0;j<=15;j++){
   const x=west+j*dx;
   const pier=j===0||j===15||j===5||j===10;
   if(f<0&&j>=6&&j<=9)continue;
   band(pier?pearl:ivory,K.panel,x,.02,.21,pier?.76:.56,19.17,.49)
  }
  for(let i=0;i<5;i++){
   const y=.13+i*3.74;
   band(ivory,K.panel,C,y+3.25,.19,w,.67,.37);
   for(let j=-7;j<=7;j++){
    if(f<0&&abs(j)<=2)continue;
    const x=C+dx*j,wy=y+1.09,lit=((j+12)*7+i*11+(f>0?1:0))%9<3;
    band(0x383e41,K.frame,x,wy-.17,.084,2.32,2.18,.196);
    band(0xd5d5ca,K.metal,x,wy-.048,.189,2.16,1.993,.094);
    band(lit?0x819799:0x384c54,lit?K.lit:K.glass,x,wy+.027,.23,2.033,1.832,.052);
    band(0xadafa9,K.metal,x-.31,wy+.02,.279,.069,1.862,.069);
    band(0xadafa9,K.metal,x,wy+1.385,.274,2.059,.075,.068);
    band(0xbcbab0,K.stone,x,wy-.133,.239,2.33,.103,.31);
    if(!i)for(let a=-6;a<=6;a++)band(0x6d7070,K.metal,x+a*.155,wy+.022,.303,.025,1.85,.044);
    if(f>0&&i>0&&(j-i)%3!==0){
     band(0xb7b6ab,K.frame,x+1.19,wy-.68,.31,.88,.59,.51);
     band(0x727875,K.slat,x+1.16,wy-.581,.582,.63,.39,.034)
    }
   }
  }
  if(f>0){
   band(0x3e5259,K.entry,C,.12,.42,7.2,3.1,.24);
   for(let j=-3;j<=3;j++)band(0xa1a8a7,K.metal,C+j*1.03,.05,.56,.123,3.2,.21);
   band(ivory,K.stone,C,3.24,1.19,8.14,.35,2.8);
   block(C,south+.38,7.28,.56,.21)
  }
 }
 // The short upper wing steps out above a double-height convex shopfront.
 box(0x5e5147,K.brick,C,7.98,north-1.49,19.54,11.26,3.09);
 box(0x3e4549,K.frame,C,7.89,north-1.49,19.61,.19,3.23);
 for(let i=0;i<3;i++){
  const y=8.89+3.39*i;
  for(let j=-2;j<=2;j++){
   const x=C+j*3.81;
   box(0x302e2d,K.frame,x,y-.13,north-3.11,2.33,2.29,.22);
   box(0xc6c4ba,K.metal,x,y-.024,north-3.218,2.18,2.11,.092);
   box(0x5c737d,(j+2*i)%4===1?K.lit:K.glass,x,y+.036,north-3.27,2.057,1.955,.057);
   box(steel,K.metal,x-.3,y+.011,north-3.32,.076,2.021,.07);
   box(steel,K.metal,x,y+1.51,north-3.32,2.142,.074,.07)
  }
 }
 box(pearl,K.panel,C,19.14,north-1.29,21.31,.57,4.09);
 box(0x64605d,K.metal,C,19.7,north-1.29,20.82,.14,3.59);
 for(const f of [-1,1]){
  const x=C+f*10.13;
  box(0xb6b5ad,K.frame,x,3.95,north-3.17,4.47,16.46,6.58);
  box(0xcac7bf,K.panel,x,-.14,260.83,4.47,4.17,1.08);
  box(0xbfbeb6,K.panel,x,-.17,265.41,4.47,4.17,2.81);
  box(0xfff4d3,K.glow,x,3.909,262.74,1.32,.062,.17);
  // Thin forward screen. The ramp runs behind it rather than through it.
  for(let i=0;i<3;i++)for(let j=0;j<14;j++){
   box((i+j)%5===0?0xdddcd6:ivory,K.panel,x+1.487*(i-1),-.014+j*1.46,north-6.52,1.469,1.441,.136)
  }
  box(pearl,K.panel,x,20.4,north-3.01,4.54,.143,6.99);
  box(ivory,K.panel,x+f*2.24,7.9,north-3.19,.16,12.52,6.62);
  box(0x343b43,K.frame,x+f*2.475,0,north-1.07,.46,19.58,2.16);
  for(let i=0;i<6;i++)box(0x8d9391,K.metal,x+f*2.48,1+i*3.06,north-2.18,.38,1.61,.072);
  block(x,260.773,4.54,1.26,.28);
  block(x,265.14,4.53,2.27,.27)
 }
}

// Curved glazing follows a circular segment in plan. Individual mullions
// change direction round the arc so highlights move as the viewer walks.
function northHall({K,box,group,sign,rod,block,quad,glow,post}){
 group('国际学院 · 北厅弧形幕墙与悬挑雨檐');
 const panels=14,radius=16.44,angle=Math.asin(7.84/radius),centre=279.31;
 const at=(i,y,r=0)=>[C+(radius+r)*sin(i*angle*2/panels),y,centre-(radius+r)*cos(i*angle*2/panels)];
 const arc=(t,h,r,w,k,c)=>{
  for(let i=-panels/2;i<panels/2;i++){
   const a=(y,o)=>at(i,y,o),b=(y,o)=>at(i+1,y,o);
   quad(c,k,b(t,r),a(t,r),a(t+h,r),b(t+h,r));
   quad(c,k,a(t+h,r-w),b(t+h,r-w),b(t+h,r),a(t+h,r));
   quad(c,k,b(t,r-w),a(t,r-w),a(t,r),b(t,r))
  }
 };
 arc(.944,6.82,0,.04,K.lit,0x6c8591);
 for(let i=-panels/2;i<=panels/2;i++){
  const [x,y,z]=at(i,.981,.042);
  box(coal,K.frame,x,y,z,.077,6.89,.113);
  box(0x7c8181,K.metal,x-.014,y,z-.068,.024,6.81,.035);
  if(i<panels/2){
   // Cover this pane all the way to the building. A hollow collision
   // shell would let map clicks put the walker behind the glazing.
   const [x0,,z0]=at(i,0),[x1,,z1]=at(i+1,0);
   const front=Math.min(z0,z1)-.103,back=north+.044;
   block((x0+x1)/2,(front+back)/2,x1-x0,back-front,.24)
  }
 }
 for(let [y,h] of [[.974,.127],[3.43,.174],[4.02,.075],[5.74,.072],[7.615,.19]])arc(y,h,.095,.14,K.frame,0x373e43);
 arc(.924,.106,.11,.163,K.metal,0xc4c0ae);
 arc(7.753,.43,.74,.92,K.frame,0x4b4f50);
 arc(8.149,.096,.78,.83,K.panel,0xd5d2cb);
 arc(7.66,.11,.707,.79,K.metal,0xacb4b4);
 for(let j=-panels/2;j<=panels/2;j++){
  const [x,,z]=at(j,0,.36);
  rod(0x777d80,K.metal,at(j,7.72,.01),at(j,7.72,.652),.046,.046,6);
  if(j%2===0)post(0xfff6dc,K.glow,x,7.604,z,.08,.036,9)
 }
 for(const j of [-4,-1,1,4]){
  const [x,,z]=at(j,0,.091),m=j>0?-1:1;
  const [a,,b]=at(j+m*.123,0,.209);
  rod(0xcbd0ca,K.metal,[a,1.9,b],[a,2.76,b],.028,.028,8);
  for(const y of [1.95,2.71])rod(0xbfc0b6,K.metal,[a,y,b],[x,y,z],.024);
  rod(0xd5d5c7,K.metal,at(j,1,.122),at(j,3.43,.122),.044,.044,7)
 }
 for(let i=-6;i<6;i++){
  const a=(y)=>at(i,y,.087),b=(y)=>at(i+1,y,.087);
  quad(0xc8c7bb,K.metal,b(1.946),a(1.946),a(2.013),b(2.013))
 }
 // Raised lettering spans the two central panes, with the long interior
 // inscription traced along the separate panels below it.
 for(const y of [5.976,6.497])box(coal,K.frame,C,y,262.614,3.28,.054,.052);
 for(let i=0;i<4;i++){
  const x=C+(1.5-i)*.844;
  box(coal,K.frame,x,5.945,262.594,.146,.615,.108);
  sign('国际学院'[i],x,6.284,262.497,.782,.878,'n','#fffdf0','lit')
 }
 const words=[['INTERNATIONAL',2.187,4.11],['COLLEGE',-1.071,2.117],['BEIJING',-3.234,1.964]];
 for(const [word,u,w] of words)sign(word,C+u,4.918,262.696+Math.max(0,abs(u)-w/2)**2*.029,w,.813,'n','#656e7c','strong');
 box(0xbbaa83,K.metal,C-2.361,3.061,262.849,1.019,.541,.098);
 sign('国际学院',C-2.361,3.366,262.793,.861,.206,'n','#344d41','strong');
 glow(C,260.51,11.84,5.49,.26)
}

// An extruded ICB logotype. The C and the two bowls of the B have separate
// inner and outer arcs. The same outline is visible from the ramp and track.
function emblem(s,x,y,z,scale,wall=false){
 const {box,quad,K}=s;
 const pt=(u,v,d)=>wall?[x-d*scale,y+v*scale,z+u*scale]:[x-u*scale,y+v*scale,z-d*scale];
 function rect(u,v,w,h,c=blue,d=.191){
  const [px,py,pz]=pt(u+w/2,v,d/2);
  box(c,K.frame,px,py,pz,(wall?d:w)*scale,h*scale,(wall?w:d)*scale)
 }
 function bend(u,v,r0,r1,a,b,n){
  const p=(i,r,d)=>pt(u+r*cos(a+(b-a)*i/n),v+r*sin(a+(b-a)*i/n),d);
  for(let i=0;i<n;i++){
   const A=(r,d)=>p(i,r,d),B=(r,d)=>p(i+1,r,d);
   for(const [r,h] of [[r0,r1],[r1,r0]]){
    const t=r===r0?.191:0;
    quad(blue,K.frame,A(r,t),A(h,t),B(h,t),B(r,t));
    const e=r===r1?i:i+1,f=r===r1?i+1:i;
    quad(0x19294f,K.frame,p(e,r,0),p(f,r,0),p(f,r,.191),p(e,r,.191))
   }
  }
 }
 rect(0,.015,.239,.985);bend(.805,.5,.274,.499,PI*.5,PI*1.5,22);
 rect(.803,.001,.583,.224);rect(.803,.776,.583,.223);
 rect(1.476,.002,.201,.405);rect(1.476,.621,.201,.378);
 for(let j=0;j<3;j++)rect(1.478,.002+j*.389,.841,.218);
 for(let j=0;j<2;j++)bend(2.312,.305+j*.389,.092,.305,-PI*.5,PI*.5,13);
 rect(1.216,.39,.399,.223,0xb23738,.224)
}

function access(s){
 const {K,box,quad,rod,block,glow,pad,flat,group,sign}=s;
 const {half,stepZ,steps,tread,rise,rampX,rampN,rampS,landingX}=icb;
 const left=C-half,right=C+half,start=stepZ+steps*tread;
 group('国际学院 · 北厅入口与西侧坡道');
 pad(169.31,253.24,236.9,267.3);
 for(let j=0;j<steps;j++){
  const z=stepZ+tread*j,t=icb.base+(j+1)*rise;
  box(0xc8c4b9,K.stone,C,-.29,z+tread*.5,2*half,t+.29,tread);
  box(0xe3dfd3,K.stone,C,t-.039,z,2*half+.018,.038,.062);
  for(const d of [-1,1]){
   box(0x9e9c95,K.metal,C+d*3.574,t+.002,z+.096,7.139,.006,.033)
  }
 }
 box(0xbdbcb3,K.pave,C,-.311,(start+266.83)/2,2*half,landingHeight+.311,266.83-start);
 for(const t of [-3.99,0,3.99]){
  box(0x46464b,K.fabric,C+t,landingHeight+.008,262.075,2.537,.021,.985)
 }
 const slope=(x,z,dy=0)=>[x,rampLevel(x)+dy,z];
 for(let [a,b] of [[rampX,landingX],[landingX,left]]){
  quad(0xbab8af,K.pave,slope(a,rampS),slope(b,rampS),slope(b,rampN),slope(a,rampN));
  for(const z of [rampN,rampS]){
   const n=z===rampN;
   const u=n?b:a,v=n?a:b;
   quad(0xb4ae9f,K.stone,[u,-.22,z],[v,-.22,z],slope(v,z),slope(u,z));
   for(const k of [.11,.36,.65,.93])rod(steel,K.metal,slope(a,z,k),slope(b,z,k),k>.9?.038:.023);
   block((a+b)/2,z,b-a,.084,0)
  }
  const count=Math.ceil((b-a)/1.32);
  for(let j=0;j<count;j++){
   const u=a+j/count*(b-a);
   for(let z of [rampN,rampS])rod(steel,K.metal,slope(u,z,.02),slope(u,z,.95),.034)
  }
 }
 for(let f of [-1,1]){
  const x=C+f*half;
  block(x,260.39,.107,2.79,0);
  for(const [a,b] of (f>0?[[start,265.32]]:[[start,rampN],[rampS,265.32]])){
   for(const y of [.16,.42,.67,.94])rod(steel,K.metal,[x,landingHeight+y,a],[x,landingHeight+y,b],.03);
   for(let i=0;i<=3;i++)rod(steel,K.metal,[x,landingHeight,a+(b-a)*i/3],[x,landingHeight+.96,a+(b-a)*i/3],.031);
   block(x,(a+b)/2,.111,b-a,0)
  }
 }
 // The western portico opens to the ramp under the wing.
 block(right+2.24,262.74,4.45,2.68,.14);
 block(192.39,264.41,12.46,1.1,0);
 flat(0xbdbab1,K.pave,183.9,.022,262.83,3.77,2.37);
 box(0xdad7ce,K.stone,196.43,-.14,259.756,4.39,.329,.772);
 emblem(s,198.33,.187,259.79,1.453);
 block(196.43,259.76,4.37,.79,.73);
 for(let i=0;i<4;i++){
  const x=194.61+i*1.18;
  box(0xfff4ce,K.glow,x,.189,259.423,.193,.019,.043)
 }
 glow(196.14,258.81,5.68,2.7,.37);
 for(const x of [193.48,199.46,213.82,219.62])cone(s,x,258.74);
 const sx=191.43;
 box(0x656f70,K.metal,sx,.032,259.61,.086,2.758,.083);
 box(0xf0ede6,K.frame,sx,1.904,259.61,.899,1.001,.087);
 box(0x154675,K.frame,sx,1.943,259.55,.83,.921,.065);
 sign('减速慢行',sx,2.04,259.509,.717,.214,'n','#fffbdf','strong');
 const front=(a,b)=>[sx+a,b,259.508];
 quad(0xf8d46c,K.plain,front(.326,2.219),front(-.326,2.219),front(-.014,2.765),front(.014,2.765));
 rod(0x34434a,K.frame,front(0,2.377),front(0,2.595),.038,.041,8);
 box(0x343d43,K.frame,sx,2.264,259.497,.077,.066,.025);
 block(sx,259.6,.22,.24,.33)
}
function cone(s,x,z){
 const {post,box,K,block}=s;
 box(0x272b2b,K.frame,x,.009,z,.413,.065,.396);
 for(let i=0;i<5;i++)post(i%2?0xf0c441:0x333632,K.plain,x,.073+.118*i,z,.181-.024*i,.119,8,.157-.024*i);
 block(x,z,.336,.325,.46)
}
function westReturn(s){
 const {box,group,sign,K,quad,block}=s;
 group('国际学院 · 西山墙、弧檐与院名');
 const slab=(c,k,o,z,y,w,h,d)=>box(c,k,west-o,y,z,d,h,w);
 for(const f of [-1,1]){
  const x=f===1?east:west;
  for(let i=0;i<6;i++)box(ivory,K.panel,x+f*.29,.015,north+3.75+2.04*i,.714,18.73,.793);
  for(let j=0;j<15;j++)box(j%4===0?pearl:ivory,K.panel,x+f*.163,.231+1.22*j,(north+south)/2,.516,.151,14.43);
  for(let j=0;j<5;j++){
   box(0xd0d1cb,K.frame,x+f*.261,1.25+j*3.74,north+7.85,.15,2.14,1.28);
   box(0x536168,j===1?K.lit:K.glass,x+f*.351,1.331+j*3.74,north+7.85,.07,1.98,1.093)
  }
  block(x,(north+south)/2,1.03,14.44,.3)
 }
 slab(rust,K.brick,.454,279.93,-.16,2.51,18.85,.804);
 slab(pearl,K.panel,.534,280.98,-.16,.88,19.84,1.03);
 slab(pearl,K.panel,.53,279.22,5.28,3.77,1.04,1.154);
 slab(pearl,K.panel,.53,279.22,12.27,3.77,.89,1.154);
 for(let j=0;j<39;j++)slab(0xbfbeb2,K.metal,.914,279.03,.027+.117*j,2.89,.041,.107);
 for(let i=0;i<2;i++)for(let j=0;j<15;j++){
  slab((i+j)%3?pearl:ivory,K.panel,.651,north+.57+i*1.456,.012+j*1.315,1.437,1.294,.278)
 }
 const Z=north+1.479;
 slab(0x294e83,K.frame,.832,Z,8.83,1.366,7.34,.096);
 slab(0xe8e5d8,K.frame,.883,Z,8.913,1.246,7.178,.034);
 for(let i=0;i<4;i++)sign('国际学院'[i],west-.973,15.047-i*1.712,Z,1.194,1.663,'w','#223884','strong');
 sign('INTERNATIONAL COLLEGE BEIJING',west-.963,12.45,Z-.936,7.49,.354,'westDown','#213779','strong');
 slab(0xb13c37,K.frame,.811,Z+.063,16.73,1.537,1.283,.128);
 slab(0xf4f0dc,K.frame,.899,Z,17.013,2.37,.827,.084);
 emblem(s,west-.953,17.053,Z-1.066,.789,true);
 for(let i=0;i<16;i++){
  const piece=(j,y,inner)=>[west-(inner?.36:2.1*sin(PI*j/16)+.65),y,269.61+8.31*j/16];
  const A=(y,t)=>piece(i,y,t),B=(y,t)=>piece(i+1,y,t);
  quad(ivory,K.stone,A(13.283),B(13.283),B(13.61),A(13.61));
  quad(0xafa593,K.stone,A(13.283,true),B(13.283,true),B(13.283),A(13.283));
  quad(0xd4d3cb,K.panel,A(13.61),B(13.61),B(13.61,true),A(13.61,true))
 }
}

function approach(s,api){
 const {K,box,flat,group,pad,tree,glow,block,post}=s;
 group('国际学院 · 北侧楼前路与入口绿地');
 flat(0x67696a,K.road,C,.014,257.48,61.09,4.71);
 flat(0xb4b1a8,K.pave,C,.011,255.19,62.26,2.06);
 for(const [x,w] of [[179.34,6.99],[187.94,7.64],[226.14,13.56]]){
  box(0xaeaaa1,K.stone,x,-.128,259.881,w,.237,.198);
  box(0xf0c048,K.frame,x,.099,259.85,w,.033,.181)
 }
 for(const [x,z,w,d] of [[180.3,261.24,6.33,2.51],[188.15,260.74,5.33,1.45],[222.91,262.37,5.24,4.29],[229.93,262.37,7.55,4.27]]){
  box(0x848472,K.stone,x,-.141,z,w,.297,d);
  box(0x7c944c,K.grass,x,.156,z,w-.19,.073,d-.19);
  box(0x526b39,K.hedge,x,.208,z+.053,w-.49,.523,d-.78);
  tree(x-.16,z,8.46+1.06*cos(z),3.07);block(x,z,w,d,.44);
  for(let dir of [-1,1]){
   const X=x+dir*(w*.5-.411),Z=z-d*.5+.27;
   post(0x444f55,K.metal,X,.17,Z,.071,.46,8);
   post(0xfff4c8,K.glow,X,.618,Z,.08,.144,8);
   post(0x444d4c,K.metal,X,.76,Z,.091,.048,8);
   glow(X,Z,2.38,2.72,.598)
  }
 }
 for(const x of [175.16,217.59,235.3])lamp(s,x,255.67,-.83,0,5.98);
 for(let j=0;j<6;j++)flat(0xe0ded2,K.plain,214.2+j*.574,-.096,251.1,.319,6.73);
 // Sweep around the west gable into the service lane.
 group('国际学院 · 西侧树池、支路及后院入口');
 pad(162.74,248.97,175.7,301.63);pad(173.2,281.65,222.1,290.96);
 flat(0xaba99f,K.pave,172.9,.009,269.4,6.17,29.19);
 flat(0x868887,K.road,192,.013,286.12,42.1,5.32);
 flat(0xa6a59c,K.pave,188.43,.011,283.88,28.74,4.78);
 for(let j=0;j<3;j++){
  const z=263.47+j*7.5;
  box(0x915d4b,K.brick,173.74,-.17,z,3.092,.491,5.18);
  box(0x969185,K.stone,173.74,.312,z,3.22,.102,5.32);
  box(0x87995e,K.grass,173.74,.412,z,2.982,.073,5.13);
  block(173.74,z,3.191,5.28,.512);
  tree(173.91,z+.393,j===1?12.36:8.77,3.24);
  for(let i=0;i<3;i++){
   box(0x587244,K.hedge,173.26+i*.384,.448,z-1.394+i*.52,1.25,.544+.21*sin(i+j),1.54)
  }
  post(0xfff3d6,K.glow,172.48,.425,z-1.73,.146,.064,8);
  glow(172.48,z-1.73,3.87,4.28,.76)
 }
 for(let z of [265.8,282.4,297.45])lamp(s,169.8,z,-.98,0,4.84);
 for(let j=0;j<6;j++)api.cycle(DX(180.24+j*.968),DZ(282.97),.015,j===4?1:3,j%3===0);
 // Retain the gap across the side road beside the ball courts.
 for(const z of [266.4,283.86,301.93,334.44]){
  tree(160.05,z,12.41+cos(z),3.61);
  lamp(s,161.87,z-1.8,.93,0,5.73)
 }
 for(let z of [291.1,298.82,305.2,319.76,328.17]){
  tree(171.4,z,10.8+1.93*sin(z),3.52)
 }
 group('国际学院 · 后院雪松与石球');
 // The brick-bordered island and walking boundary are in eastCollege.
 for(let [x,z,h] of [[176.52,294.11,11.5],[182.14,295.21,14.2],[186.52,299.86,13.1],[191.92,293.63,9.63]]){
  tree(x,z,h,3.015,4);box(0x618345,K.hedge,x-.37,.16,z+.16,2.01,.75,1.45)
 }
 for(let x of [176.24,179.06,181.88,184.7]){
  post(0xb6b4ab,K.stone,x,.016,288.26,.264,.147,12,.19);
  for(let k=0;k<6;k++){
   const a=PI*k/6,b=PI*(k+1)/6;
   post(0xc6c2b3,K.stone,x,.44-.332*cos(a),288.26,.023+.328*sin(a),.332*(cos(a)-cos(b)),11,.023+.328*sin(b))
  }
  block(x,288.26,.578,.578,.58)
 }
}

// 位置待核实：风味餐厅与公寓四食堂在国际学院东北方向，约一点至两点钟。
// 待确认楼体轮廓及入口后再标注。保留二号公寓原有占地和国际学院北厅定位。
function trackCorner(s,api){
 const {K,box,flat,quad,post,rod,block,pad,tree,group}=s;
 group('操场东南角 · 二号公寓立面');
 const Z=SZ(177),A=SX(230);
 box(0x646764,K.slat,265.63,-.36,243.14,42.06,9.81,.41);
 for(let j=0;j<4;j++){
  const h=10.21+j*3.17;
  box(0xc5c2b6,K.panel,A+7.98,h,Z+7.36,18,.818,15.94);
  box(0x484b47,K.frame,A+8,h-.166,Z+7.36,17.91,.162,15.78)
 }
 for(let i=0;i<11;i++){
  const h=9.287+3.099*i;
  box(0xe0dfd5,K.panel,265.38,h,243.27,42.113,.329,.425);
  box(0xd5d5c9,K.stone,244.65,h,224.479,.454,.338,37.95);
  box(0xcebeb3,K.stone,257.62,h,Z-.08,57.22,.381,.251);
  box(0xdfdbce,K.panel,A-.053,h,Z+6.72,.219,.342,13.7)
 }
 for(let j=0;j<8;j++){
  box(0xbdbbb5,K.stone,244.91+5.89*j,9.27,243.35,.289,34.48,.325);
  box(0x9e9f9f,K.metal,244.62,9.49,207.16+4.87*j,.378,34.47,.128)
 }
 approachGable(s);
 group('操场东南角 · 拱形车棚');
 const bx=220.423,top=1.977,first=189.65,end=214.61,w=2.81;
 const edge=(i,z,r=0)=>[bx+(w+r)*cos(PI*i/16),top+(.943+r)*sin(PI*i/16),z];
 for(let j=0;j<16;j++){
  quad(0x808a86,K.metal,edge(j,first),edge(j,end),edge(j+1,end),edge(j+1,first));
  for(let Z of [first,end]){
   const a=edge(j,Z),b=edge(j+1,Z);
   // At a springing point the end panel has exactly three corners.
   if(j===0||j===15){
    const roof=j===0?b:a;
    api.face(0xaeb8ac,K.frame,[DX(a[0]),top,DZ(Z)],[DX(b[0]),top,DZ(Z)],[DX(roof[0]),roof[1],DZ(Z)])
   }else quad(0xaeb8ac,K.frame,[a[0],top,Z],[b[0],top,Z],b,a)
  }
  for(let i=0;i<7;i++){
   const Z=first+(end-first)*i/6;
   rod(0xccccbe,K.metal,edge(j,Z,.018),edge(j+1,Z,.018),.05)
  }
 }
 for(let j=0;j<7;j++){
  const Z=first+(end-first)*j/6;
  for(let x of [bx-w,bx+w])post(0xa2a49e,K.metal,x,0,Z,.066,top+.057);
  if(j===3)continue;
  api.cycle(DX(bx+1.52),DZ(Z+.99),.006,2,j%3===2);
  api.cycle(DX(bx+1.52),DZ(Z+1.92),.006,2,j%3===0)
 }
 for(let Z of [first,end]){
  box(0x96a79d,K.spandrel,bx,.072,Z,2*w,top-.08,.057);
  for(let j=0;j<9;j++)box(0xd8d6c7,K.metal,bx-w+j*.7025,.012,Z,.064,top+.872*sin(j*PI/8),.116);
  box(0xe0ded2,K.metal,bx,1.892,Z,2*w,.096,.13);
  block(bx,Z,w*2,.21,.24)
 }
 block(bx+1.51,(first+end)/2,2.56,end-first,.052);
 block(bx-w,(first+end)/2,.122,end-first,.11);
 group('操场东南角 · 停车位和人行道');
 flat(0x707578,K.road,218.13,.003,215.94,12.061,58.74);
 pad(210.73,185.54,223.92,248.69);
 parking(s,api,214.916,188.91,11,2,2.869,.006,[5]);
 parking(s,api,215.12,229.67,4,2,2.86,.006,[1]);
 flat(0xb0aea6,K.pave,221.62,.011,228.86,7.98,28.29);
 flat(0x9f9e94,K.pave,217.21,.013,224.89,11.38,8.749);
 for(let j=0;j<9;j++){
  flat(0xe0dfd4,K.plain,208.73,-.097,222.48+j*.584,6.86,.319);
  flat(0xa9a69b,K.pave,213+j*1.13,.027,225.24,.067,8.36)
 }
 for(let k=0;k<4;k++){
  const x=212.08+k*2.19;
  post(0x575d59,K.metal,x,.007,229.3,.08,.732,9);
  post(0xe1cf83,K.metal,x,.581,229.3,.083,.102,9);
  block(x,229.3,.17,.17,.33)
 }
 for(let i=0;i<8;i++)api.cycle(DX(220.61),DZ(231.37+.927*i),.021,2,i%3===1);
 group('操场东南角 · 运动场边网和健身区');
 pad(153.5,235.2,206.89,249.3);
 const mesh=0x2c5948;
 for(let [lo,hi] of [[153.32,181.04],[185.51,218.68],[231.6,240.13]]){
  const count=Math.ceil((hi-lo)/2.798);
  for(let i=0;i<=count;i++){
   const z=lo+i*(hi-lo)/count;
   post(0x305249,K.metal,204.17,-.047,z,.063,3.52,7)
  }
  const z=(lo+hi)*.5;
  for(let y of [.065,1.19,3.37])box(mesh,K.frame,204.17,y,z,.075,.083,hi-lo);
  // Sparse steel mesh above the low wind screen. Keep the stadium visible
  // through the fence from street level in both renderers.
  const low=lo>230?1.153:.49;
  box(0x315047,K.frame,204.17,.088,z,.056,low,hi-lo);
  for(let j=0;j<count*13;j++){
   const u=lo+(j+.5)*(hi-lo)/(count*13);
   box(mesh,K.frame,204.168,low+.08,u,.017,3.29-low,.019)
  }
  for(let y=low+.14;y<3.35;y+=.234)box(mesh,K.frame,204.162,y,z,.022,.019,hi-lo);
  block(204.17,z,.153,hi-lo,.103)
 }
 for(let i=0;i<5;i++){
  const z=159+i*16.37;
  tree(203.07,z,10.9+.89*sin(i),3.16);
  lamp(s,204.61,z+1.044,1.398,0,6.89)
 }
 for(let x of [174.56,183.47,199.64]){
  box(0xc6bfb2,K.stone,x,-.17,244.14,3.615,.248,2.83);
  box(0x6f8751,K.grass,x,.064,244.14,3.428,.074,2.618);
  tree(x,244.14,8.76,2.8);block(x,244.14,3.58,2.78,.083)
 }
 for(let i=0;i<5;i++){
  const x=183.41+3.47*i;
  for(let d of [-1,1]){
   post(0x344c83,K.metal,x+d*.97,0,238.11,.077,1.06,8);
   post(0x434659,K.frame,x+d*.97,.973,238.11,.096,.081,7);
   post(0x4b565d,K.metal,x+d*.97,0,238.11,.145,.11,8)
  }
  rod(0xe7c53e,K.metal,[x-.969,.899,238.11],[x+.969,.899,238.11],.047);
  block(x,238.11,2.1,.27,.27)
 }
 for(let z of [182.18,240.94])roadHump(s,208.7,z,6.87,-.118);
 for(const z of [207.63,235.69])stripe(s,205.83,z,211.82,z,.094,-.104);
 lamp(s,201.29,244.53,1.3,0,6.92);
 lamp(s,219.91,241.22,-1.1,0,6.42);
 for(let j=0;j<3;j++)lamp(s,218.13,175.26+j*18.82,-1.31,0,6.63);
 for(let i=0;i<8;i++)flat(0xe0c785,K.plain,208.7,-.093,186.62+4.64*i,.106,1.71)
}

// The red gable with white sills ends the view beyond the bike canopy.
function approachGable({K,box,group,block}){
 group('操场东路 · 车棚北端的红砖楼和外机架');
 const west=SX(226),southern=SZ(155),w=SX(277)-west,d=SZ(155)-SZ(141);
 const x=west+w/2,z=southern-d/2;
 box(0x8d5140,K.brick,x,-.14,southern+.065,w,15.63,.179);
 box(0x985a46,K.brick,west-.098,-.14,z,.236,15.63,d);
 for(const t of [west+.48,west+w-.48])box(0xb7aca3,K.stone,t,.11,southern+.164,.297,15.25,.085);
 for(let j=0;j<5;j++){
  const h=.86+j*3.1;
  box(0xc4bdb1,K.stone,x,h-.573,southern+.157,w,.091,.094);
  for(let i=0;i<12;i++){
   const X=west+(i+.5)*w/12;
   box(0xc3bdb1,K.metal,X,h,southern+.164,2.339,1.658,.182);
   box(0x51626a,(i+j*5)%8===1?K.lit:K.glass,X,h+.072,southern+.266,2.21,1.522,.046);
   for(let g of [-1,1])box(0xacb1a8,K.metal,X+.603*g,h+.051,southern+.295,.044,1.566,.049);
   box(0xb9b4aa,K.metal,X,h+1.081,southern+.296,2.241,.043,.04);
   box(0xe2d7bf,K.stone,X,h-.037,southern+.289,2.469,.093,.392);
   if(i<6&&(i+2*j)%5!==0){
    box(0xb5b3a5,K.frame,X+1.588,h+.118,southern+.396,.753,.554,.404);
    box(0x4d5151,K.slat,X+1.512,h+.172,southern+.614,.49,.424,.082)
   }
  }
  box(0xbfbbb2,K.stone,west-.212,h-.567,z,.176,.103,d);
  for(let i of [-1,0,1]){
   const Z=z+i*2.116;
   box(0xd4cdc0,K.frame,west-.187,h-.04,Z,.13,1.877,1.134);
   box(0x4f6774,K.glass,west-.281,h+.023,Z,.083,1.743,.982)
  }
 }
 for(let j=0;j<2;j++){
  const t=193.99+6.82*j;
  block(226.47,t,6.84,6.84,.13);
  box(0x444746,K.frame,226.47,-.83,t,6.84,10.21,6.84);
  for(let i=0;i<10;i++)box(0x838886,K.metal,223.02,4.52+.114*i,t,.155,.057,5.49);
  for(let i=-2;i<=2;i++)box(0x747877,K.metal,223.019,4.521,t+i*1.109,.17,1.12,.067)
 }
}
