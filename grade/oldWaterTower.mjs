import {garden} from './northGardenPlan.mjs';

const {PI,sin,cos,max,abs}=Math,tau=2*PI;
const {x,tower:z,floor}=garden;
const radius=h=>4.10-.076*h;
const face=(a,d,u,h)=>[x+cos(a)*d+sin(a)*u,h,z+sin(a)*d-cos(a)*u];
const iron=0x453731;

// The former waterworks. A tapered brick shaft, recessed lights, and
// corbelled courses under the projecting tank. No interior is modelled.
export function waterTower(s,rnd){
 const {K,band,solid,block,group}=s;
 group('老水塔 · 收分砖筒与挑檐');
 solid(x,z,4.07,14);block(x,z,5.78,5.78,.93);
 const shell=(c,k,r,y,d,h,n=72)=>band(c,k,x,z,r,y,d,h,n);
 shell(0x725444,K.worn,4.17,-.11,4.17,.215);
 shell(0x9b7962,K.stone,4.17,.215,radius(.224),.224);
 shaft(s,rnd);tank(s,shell);
 entrance(s);bridgeDoor(s);medallion(s);vines(s,rnd)
}

// https://myjxzx.cau.edu.cn/art/2024/6/19/art_52036_25.html
// Opening widths, number of straps and hidden elevations are estimates.
// Unwrap a few courses around each aperture. Tangential distances are
// in metres and depth follows the taper, so no rectangular backplate
// projects through the cylindrical surface.
const pitch=tau/72;
const recess=(axis,h,u,d=0)=>face(axis-u/radius(h),radius(h)+d,0,h);
function slit({K,quad,rod},angle,lo,hi){
 const jamb=(s,h,depth=0)=>recess(angle,h,s*pitch*radius(h),depth);
 const arc=t=>hi-.154*t*t;
 const glass=(u,h)=>jamb(u,h,-.205);
 const top=arc(1);
 for(const side of [-1,1]){
  const f=(h,d)=>jamb(side,h,d);
  quad(0x492d26,K.worn,f(lo,0),f(top,0),f(top,-.208),f(lo,-.208));
  rod(iron,K.frame,jamb(.938*side,lo,-.17),jamb(.938*side,top,-.17),.027,.027,5)
 }
 quad(0x2a3336,K.plain,glass(-1,lo),glass(1,lo),glass(1,top),glass(-1,top));
 const sill=jamb;
 quad(0x5e4d45,K.worn,sill(-1,lo,-.21),sill(1,lo,-.21),sill(1.21,lo,.082),sill(-1.21,lo,.082));
 quad(0x8d7766,K.worn,sill(-1.21,lo-.061,.078),sill(1.21,lo-.061,.078),sill(1.21,lo,.082),sill(-1.21,lo,.082));
 const brick=[0x6d4034,0x593326,0x613b30,0x785142];
 for(let i=0;i<9;i++){
  const a=i*2/9-1,b=(i+1)*2/9-1;
  const base=t=>jamb(t,arc(t)),inside=t=>jamb(t,arc(t),-.206);
  const rim=(t,k)=>jamb(t*(1.036+.37*k),arc(t)+.148*k,.043-.009*k);
  quad(brick[i%4],K.plain,rim(a,0),rim(b,0),rim(b,1),rim(a,1));
  quad(0x412c23,K.plain,inside(a),inside(b),rim(b,0),rim(a,0));
  quad(0x232d31,K.plain,glass(0,top-.01),inside(b),inside(a));
  // Fill the corners above the arch without a coplanar face across the light.
  quad(0x6c4137,K.worn,base(a),base(b),jamb(b,hi),jamb(a,hi))
 }
 for(const h of [lo+.035,lo+(hi-lo)*.678,top])
  rod(iron,K.frame,jamb(-1,h,-.165),jamb(1,h,-.165),.022,.022,5);
 rod(0x68544b,K.frame,jamb(0,lo,-.164),jamb(0,hi,-.164),.019,.019,5)
}

function porthole({K,quad,rod},axis,y){
 // A circular opening inside a four-bay square. The masonry spokes
 // meet the square exactly. Its second ring is the shadowed reveal.
 const p=(u,v,d=0)=>recess(axis,y+v,u,d);
 const n=32;
 const ring=(a,r,d)=>p(cos(a)*r,sin(a)*r,d);
 const outer=a=>{
  const c=cos(a),s=sin(a),k=1/max(abs(c),abs(s)),v=.579*s*k;
  return p(2*pitch*radius(y+v)*c*k,v)
 };
 for(let i=0;i<n;i++){
  const a=i*tau/n,b=(i+1)*tau/n;
  const rim=(c,k,r,d,s,t)=>quad(c,k,ring(a,r,d),ring(b,r,d),ring(b,s,t),ring(a,s,t));
  quad(0x724339,K.towerBrick,outer(a),outer(b),ring(b,.526,0),ring(a,.526,0));
  rim(0x492e27,K.worn,.526,0,.513,.026);
  rim([0x7d483b,0x754038,0x623e38,0x704035][i%4],K.plain,.513,.026,.39,.06);
  rim(0x38241f,K.worn,.39,.06,.373,-.178);
  rim(0x625047,K.frame,.373,-.178,.327,-.153);
  quad(0x283337,K.plain,p(0,0,-.179),ring(a,.337,-.169),ring(b,.337,-.169))
 }
 for(const t of [-.178,0,.178]){
  const reach=Math.sqrt(.342**2-t*t);
  rod(iron,K.frame,p(t,-reach,-.151),p(t,reach,-.151),.013,.013,5);
  rod(iron,K.frame,p(-reach,t,-.145),p(reach,t,-.145),.013,.013,5)
 }
}

function shaft(s,rnd){
 const {K,quad,polar,tone}=s;
 const point=(j,h)=>polar(x,z,radius(h),h,j*pitch);
 // The central course has round lights. The other two tiers have
 // smaller, shallow segmental arches with a stone sill.
 for(const [lo,hi,kind=0] of [[.224,5.78],[5.78,6.73,1],[6.73,10.391],
  [10.391,11.549,2],[11.549,15.27],[15.27,16.4,1],[16.4,18.64]]){
  for(let j=0;j<72;j++){
   if(kind&&j%18===(kind===1?3:4)){
    if(kind===1)slit(s,(j+1)*pitch,lo,hi);
    else porthole(s,(j+2)*pitch,(lo+hi)/2);
    j+=kind*2-1;continue
   }
   quad(tone(0x764238,rnd(.956,1.036)),K.towerBrick,
    point(j+1,lo),point(j,lo),point(j,hi),point(j+1,hi))
  }
 }
}

function tank(s,shell){
 const {K,quad,rod}=s;
 const skirt=[[radius(18.64),18.64],[2.75,18.69],[2.75,18.84],[2.88,18.87],[2.88,18.98],
  [3.02,19.04],[3.12,19.26],[3.39,19.49],[3.56,19.52],[3.56,19.73],
  [3.48,19.78],[3.48,22.8],[3.54,22.87],[3.54,23.02],[3.69,23.07],[3.69,23.22],
  [3.65,23.26],[3.43,23.29],[.35,23.68],[0,23.68]];
 for(let i=1;i<skirt.length;i++){
  const body=i===11,roof=i>16;
  shell(roof?0x56504c:body?0x704339:i%3?0x72493a:0x563b32,roof?K.zinc:body?K.towerBrick:K.clay,...skirt[i-1],...skirt[i])
 }
 // Brick corbels under the overhang. Leave gaps so the undersides
 // silhouette against the sky in the approach from the teaching hall.
 for(let i=0;i<48;i++){
  const a=(i+.5)*tau/48,p=(u,h,d)=>face(a,d,u,h);
  const A=p(-.143,19.43,3.397),B=p(.143,19.43,3.397),C=p(.137,19.09,3.14),D=p(-.137,19.09,3.14);
  const E=p(-.143,19.43,3.27),F=p(.143,19.43,3.27),G=p(.137,19.09,3.009),H=p(-.137,19.09,3.009);
  quad(i%3?0x694137:0x775046,K.worn,D,C,B,A);
  quad(0x49332b,K.plain,A,E,H,D);quad(0x553a30,K.plain,C,G,F,B);
  quad(0x46342d,K.worn,D,H,G,C);
  quad(0x755146,K.plain,B,F,E,A)
 }
 // Straps are continuous over the head of the tank, with a small
 // folded return on each hoop. There is no regular row of silver vents.
 for(const y of [19.91,22.67]){
  shell(0x443932,K.plain,3.48,y-.019,3.524,y);
  shell(0x473f39,K.plain,3.524,y,3.524,y+.065);
  shell(0x6e5b4b,K.metal,3.524,y+.065,3.48,y+.078)
 }
 for(let j=0;j<6;j++){
  const a=.373+j*tau/6,p=(u,h,d=3.545)=>face(a,d,u,h);
  quad(0x342e2b,K.plain,p(-.068,19.781),p(.068,19.781),p(.068,22.84),p(-.068,22.84));
  for(const f of [-1,1])quad(0x4b3a32,K.plain,p(f*.068,19.781),p(f*.068,22.84),p(f*.067,22.84,3.47),p(f*.067,19.781,3.47));
  for(const h of [19.94,22.71]){
   quad(0x50453e,K.plain,p(-.102,h-.084,3.554),p(.102,h-.084,3.554),p(.102,h+.084,3.554),p(-.102,h+.084,3.554));
   rod(0x756353,K.metal,p(0,h,3.55),p(0,h,3.586),.034,.031,6,true)
  }
 }
 s.post(0x625c53,K.metal,x,23.59,z,.36,.28,20);
 s.post(0x565755,K.metal,x,23.86,z,.018,1.24,7,.009)
}

// The overhead walk reaches the north portal. Its double doors remain
// closed at the existing walking limit, with the arch set above the deck.
function bridgeDoor({box,K,quad,rod}){
 const base=garden.top,spring=base+1.998,back=z-3.792,front=z-4.194;
 const arch=(t,r,d)=>[x+r*cos(t),spring+r*sin(t),d];
 const steel=0x62392d,reveal=0x34221f;
 const panel=(c,k,u,y,d,w,h,f)=>box(c,k,x+u,base+y,z-d,w,h,f);
 panel(0x4d372e,K.worn,0,-.08,3.91,1.956,.089,.625);
 panel(0x241d19,K.plain,0,0,3.736,1.71,1.996,.137);
 for(const f of [-1,1]){
  panel(steel,K.plain,f*.919,0,3.74,.116,1.998,.902);
  panel(0x492c23,K.worn,f*.855,0,3.91,.058,1.996,.523);
  panel(iron,K.wood,f*.404,.03,3.817,.768,1.932,.071);
  panel(0x253335,K.glass,f*.405,.414,3.864,.631,1.445,.038);
  for(const h of [.35,1.524,1.918])panel(0x47372c,K.wood,f*.401,h,3.888,.747,.053,.062);
  panel(0x332d29,K.frame,f*.404,.419,3.897,.023,1.481,.041);
  panel(0xb08d61,K.metal,f*.118,.748,3.956,.03,.505,.029)
 }
 panel(iron,K.frame,0,1.952,3.829,1.71,.084,.133);
 for(let i=0;i<28;i++){
  const a=i*PI/28,b=(i+1)*PI/28;
  const band=(c,k,r,d,s,t)=>quad(c,k,arch(a,r,d),arch(b,r,d),arch(b,s,t),arch(a,s,t));
  band(steel,K.plain,.977,z-3.233,.977,front);
  band(reveal,K.plain,.847,front,.847,z-3.682);
  band(0x764837,K.plain,.847,front,.977,front);
  band(0x3a2e27,K.frame,.769,back-.067,.85,back-.067);
  quad(0x243032,K.plain,[x,spring,back],arch(a,.798,back),arch(b,.798,back));
  if(i&&i%4===0)rod(0x584338,K.frame,[x,spring,back-.071],arch(a,.783,back-.071),.021,.018,5)
 }
}

function entrance({K,quad,box,rod,block,glow,info}){
 const front=z+5.07,spring=2.19;
 block(x,z+4.22,2.23,1.71,.81);
 const arch=(a,r,d)=>[x+r*cos(a),spring+r*sin(a),d];
 // A folded, weathering-steel hood, with an actual shadowed soffit.
 for(const side of [-1,1]){
  box(0x663225,K.plain,x+side*1.041,-.045,z+4.27,.096,spring+.045,1.6);
  box(0x8a3d2b,K.plain,x+side*1.041,floor,front,.124,spring-floor,.071);
  box(iron,K.wood,x+side*.878,.12,z+4.173,.108,2.08,.135);
  box(0x372921,K.wood,x+side*.435,.12,z+4.142,.818,2.08,.087);
  box(0x333935,K.glass,x+side*.444,.79,z+4.194,.675,1.245,.024);
  for(const y of [.35,.673,1.765,2.101])box(0x5e3825,K.wood,x+side*.43,y,z+4.201,.806,.061,.054);
  rod(0xb8985b,K.metal,[x+.125*side,.835,z+4.253],[x+.125*side,1.385,z+4.253],.024);
  box(0x393531,K.metal,x+side*1.33,1.73,z+3.804,.139,.245,.225);
  box(0xf7c587,K.light,x+side*1.33,1.765,z+3.922,.105,.158,.024)
 }
 for(let i=0;i<24;i++){
  const a=i*PI/24,b=a+PI/24;
  const shell=(c,k,r,d,t,h)=>quad(c,k,arch(a,r,d),arch(b,r,d),arch(b,t,h),arch(a,t,h));
  shell(0x81402e,K.plain,1.09,z+3.44,1.09,front);
  shell(0x40241b,K.plain,.985,front,.985,z+3.62);
  shell(0x80402c,K.plain,.985,front,1.09,front);
  shell(0x422b20,K.wood,.89,z+4.202,1.01,z+4.202);
  quad(0x252e2c,K.glass,[x,spring,z+4.176],arch(a,.9,z+4.176),arch(b,.9,z+4.176));
  if(i%4===0)rod(0x603629,K.wood,[x,spring,z+4.207],arch(a,.914,z+4.207),.023)
 }
 box(0x492919,K.wood,x,2.14,z+4.2,1.96,.106,.072);
 box(0x9b7a5d,K.stone,x,.042,z+4.57,2.05,.119,.975);
 box(0xffda95,K.light,x,3.068,z+4.726,.407,.048,.106);
 info(x,2.98,z+4.92,.33);glow(x,z+5.12,3.7,3.25,.76)
}

function medallion({quad,K,sign,rod}){
 const a=.687,y=4.39;
 const p=(r,v,d)=>face(a,d,r*cos(v),y+r*sin(v));
 const disc=(c,r,d,t,f)=>{
  for(let i=0;i<40;i++){
   const u=i*tau/40,v=(i+1)*tau/40;
   if(t)quad(c,K.plain,p(r,u,d),p(r,v,d),p(t,v,f),p(t,u,f));
   else quad(c,K.plain,p(r,u,d),p(r,v,d),p(0,0,f))
  }
 };
 disc(0x775744,.765,3.645,.765,3.944);
 disc(0xe2bb8e,.765,3.944,.73,3.981);
 disc(0xa42b30,.73,3.981,0,3.981);
 disc(0xf7deb6,.702,3.987,.689,3.987);
 disc(0xb83232,.644,3.987,.593,4.034);
 disc(0xeabf99,.595,4.035,.573,4.035);
 disc(0xb5272d,.573,4.034,0,4.034);
 const letter=(w,h,label,dy)=>{
  const [u,b,v]=face(a,4.05,0,y+dy);
  sign(label,u,b,v,w,h,a,'#fff1d9')
 };
 letter(.703,.334,'Cafe',-.032);
 letter(.41,.093,'1952',-.335);
 for(const u of [-1,1])rod(0xecc6a3,K.plain,face(a,4.05,.081*u,y+.242),face(a,4.05,.116*u,y+.352),.013)
}

// Kept outside the masonry batch. In winter the engine hides the leaf
// layer and retains the bare climbing stems. The garden supplies a local
// random stream so neither the ivy nor a window edit can move other trees.
function vines({group,quad,K,rod,tone},rnd){
 const axis=1.186*PI;
 const dist=(a,b)=>abs(Math.atan2(sin(a-b),cos(a-b)));
 const skin=h=>h<18.64?radius(h):h<19.53?2.694+.972*(h-18.64):h<19.78?3.56:h<22.84?3.48:h<23.04?3.54:3.69;
 const at=(a,h,d)=>face(a,skin(h)+d,0,h);
 function clear(a,h,pad){
  // Leave the fanlights, crests and the view through every reveal clear.
  if(h<3.43+pad&&dist(a,PI/2)*skin(h)<1.11+pad)return false;
  if(h>5.02-pad&&h<8.32+pad&&dist(a,PI*1.5)*skin(h)<1.01+pad)return false;
  if(abs(h-4.39)<.84+pad&&dist(a,.687)*skin(h)<.82+pad)return false;
  const bay=dist(4*a,4*4*pitch)*skin(h)/4,round=dist(4*a,4*6*pitch)*skin(h)/4;
  if((abs(h-6.255)<.61+pad||abs(h-15.83)<.732+pad)&&bay<.376+pad)return false;
  if(Math.hypot(round,h-10.97)<.544+pad)return false;
  return true
 }
 const growth=(a,h)=>{
  const wave=.119*sin(8*a+.38*h)+.064*cos(3.1*h-4*a)+.049*sin(2.8*h+23*a);
  const width=1.042+.137*sin(.41*h+.28);
  const crown=h<19.58?0:.205+.24*sin(9*a-.87*h)+.329*(h-19.58)/3.65;
  return width+wave-crown-dist(a,axis+.087*sin(h*.47))
 };
 const tips=[];
 group('老水塔 · 攀缘枝条',false);
 // Vines fork as they climb. Run fewer shoots across the sunlit face.
 for(const [j,root] of [1.964,2.474,2.976,3.398,3.854,4.105,4.562,4.874,5.55,.115].entries()){
  let a=root,last=at(a,.31,.025);
  const limit=j>7?21:j===0?29:41;
  for(let i=1;i<=limit;i++){
   const h=.31+i*.551,t=root+.104*sin(.46*i+j*.82)+.083*sin(.27*i+.86*j)+rnd(-.027,.027);
   const p=at(t,h,.047);
   if(clear(a,h-.55,.064)&&clear(t,h,.064))rod(0x4e3928,K.bark,last,p,.025-i*.00039,.023-i*.00039,4);
   if(i>2&&rnd()<.55){
    const step=(rnd()<.5?-1:1)*rnd(.06,.12);
    let from=p;
    for(let k=1;k<=3;k++){
     const y=h+.268*k+rnd(-.091,.102),b=t+k*step;
     if(!clear(b,y,.09)||!clear(t,h,.068)||y>23.18)break;
     const q=at(b,y,.066);
     rod(0x604432,K.bark,from,q,.011,.007,4);from=q;
     if(growth(b,y)>-.35||rnd()<.23)tips.push([b,y])
    }
   }
   last=p;a=t
  }
 }
 group('水塔攀藤叶',false);
 // A thin, uneven mat gives the west and north sides their characteristic
 // silhouette from the bridge. Use actual folded leaves along the margin.
 const leaf=(a,h,size,depth)=>{
  if(!clear(a,h,size))return;
  const twist=rnd(-.66,.66),s=sin(twist),c=cos(twist);
  const p=(u,v,d)=>face(a,skin(h)+depth+d*size,size*(c*u-s*v),h+size*(s*u+c*v));
  const color=tone(rnd()<.17?0x819534:0x637d2c,rnd(.717,1.229));
  const A=p(0,.37,0),B=p(0,-1.17,.46);
  for(const side of [-1,1]){
   const C=p(.638*side,.694,.212),D=p(.91*side,-.053,.144);
   if(side===1)quad(color,K.ivy,A,B,D,C);
   else quad(tone(color,.844),K.ivy,A,C,D,B)
  }
 };
 const cols=52,rows=99;
 const patches=Array.from({length:rows+1},(_,i)=>Array.from({length:cols+1},(_,j)=>{
  const a=axis+(j-cols/2+rnd(-.246,.246))*.059;
  const h=.413+(i+rnd(-.262,.262))*.23;
  const cover=growth(a,h),d=.057+.045*sin(11.73*a+1.445*h)+rnd(.01,.102);
  return {a,h,cover,pt:at(a,h,d)}
 }));
 for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
  const A=patches[i][j],B=patches[i][j+1],C=patches[i+1][j+1],D=patches[i+1][j];
  const a=(A.a+C.a)/2,h=(A.h+C.h)/2,w=(A.cover+B.cover+C.cover+D.cover)*.25;
  if(!clear(a,h,.17))continue;
  const patch=sin(9.21*a+1.84*h)+.76*cos(24.6*a-.656*h)+.61*sin(1.8*h-3*a);
  const dense=w>rnd(-.057,.046)&&patch>(h>19.6?-.41:-1.85);
  if(dense){
   const tint=tone(0x607926,rnd(.781,1.142)+.087*patch);
   quad(tint,K.ivy,B.pt,A.pt,D.pt,C.pt)
  }
  const fringe=abs(w)<.174||patch< -1.17;
  if(w>-.17&&rnd()<(fringe?.79:dense?.242:.105)){
   const count=fringe?2:1;
   for(let k=0;k<count;k++)leaf(a+rnd(-.032,.032),h+rnd(-.097,.11),rnd(.075,.163),dense?.156:.079)
  }
 }
 for(const [a,h] of tips)for(let i=0;i<3;i++)
  leaf(a+rnd(-.052,.052),h+rnd(-.099,.179),rnd(.068,.139),rnd(.069,.145))
}
