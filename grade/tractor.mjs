// Parked crawler tractor in the engineering court. +Z faces the numbered
// rear tank. All parts share a single local origin and one solid footprint.
import {tractor} from './facultyPlan.mjs';

const {PI,cos,sin}=Math;
const oxblood=0x682d24,scarlet=0xae302d,red=0x951c1f,vermillion=0xc14b40;
const rust=0x704538,iron=0x3d3833,coal=0x262825,steel=0x9b9180,trim=0x4f2825;

function track(g,side){
 const {K,box,rod,quad}=g;
 const x=.823*side,span=1.398,y=.529;
 const disc=(color,cy,z,r,l,h,n=15)=>rod(color,K.metal,[x+side*l,cy,z],[x+side*h,cy,z],r,r,n,true);
 const ring=(color,cy,z,r,b,t,n=18)=>{
  const at=(i,R)=>[x+side*b,cy+R*cos(i*PI*2/n),z+R*sin(i*PI*2/n)];
  for(let i=0;i<n;i++){
   const pts=[at(i,r),at(i+1,r),at(i+1,r-t),at(i,r-t)];
   if(side<0)pts.reverse();
   quad(color,K.plain,...pts)
  }
 };
 box(iron,K.frame,x,.278,0,.26,.276,3.317);
 box(oxblood,K.plain,x,.505,.007,.235,.115,2.796);
 for(const dir of [-1,1]){
  const z=dir*span,r=dir>0?.397:.36;
  disc(iron,y,z,r,-.19,.156,22);
  disc(dir>0?rust:oxblood,y,z,r-.037,.158,.18,22);
  ring(dir>0?0xa96444:0x964134,y,z,r-.018,.19,.041,22);
  for(let j=0;j<10;j++){
   const pt=(u,d)=>[x+side*u,y+d*cos(j*PI/5),z+d*sin(j*PI/5)];
   rod(dir>0?0x945035:red,K.plain,pt(.178,.081),pt(.18,.92*r),.049,.029,5);
   rod(steel,K.metal,pt(.211,.199),pt(.223,.199),.015,.016,5,true)
  }
  disc(dir>0?0x8c4c38:scarlet,y,z,.132,.172,.224);
  disc(oxblood,y,z,.092,.224,.245);
  disc(rust,y,z,.052,.245,.268,8)
 }
 for(const v of [-.906,-.394,.394,.906]){
  const cy=.312;
  disc(iron,cy,v,.222,-.166,.124);
  disc(oxblood,cy,v,.212,.124,.161);
  ring(vermillion,cy,v,.21,.164,.031);
  for(let i=0;i<6;i++){
   const a=i*PI/3;
   rod(scarlet,K.plain,[x+side*.162,cy,v],[x+side*.161,cy+.187*cos(a),v+.187*sin(a)],.035,.023,5)
  }
  disc(red,cy,v,.085,.151,.208,9);
  disc(steel,cy,v,.037,.209,.222,7);
  const z=v+(Math.abs(v)>.6?-1:1)*Math.sign(v)*.214;
  rod(0x912f29,K.frame,[x+side*.135,cy,v],[x+side*.13,.621,z],.064,.09,7,true)
 }
 for(const v of [-.689,.689]){
  disc(iron,.764,v,.13,-.14,.163,12);
  disc(0x913d2c,.764,v,.096,.163,.185,10);
  disc(steel,.764,v,.041,.185,.201,8)
 }
 // Move along the two straights and semicircular ends of the track.
 // Every shoe has a raised transverse grouser, dark return and exposed pin.
 const belt=[];
 for(const dir of [1,-1]){
  for(let i=0;i<15;i++)belt.push([dir,0,dir*span*(2*i/15-1)]);
  for(let i=0;i<8;i++)belt.push([dir*cos(i*PI/8),dir*sin(i*PI/8),dir*span])
 }
 const colors=[0x4c443c,0x483d36,0x554c41,0x4d423b,0x433b33];
 for(let i=0;i<belt.length;i++){
  const a=belt[i],b=belt[(i+1)%belt.length];
  const point=(l,t,r)=>{
   const at=(k,d)=>a[k]*(1-t)*d+b[k]*t*d;
   return [x+l,y+at(0,r),at(2,1)+at(1,r)]
  };
  const c=colors[i%5];
  for(const [from,to,r,shade] of [[.01,.99,.451,c],[.355,.556,.477,0x726356]]){
   const A=(t,l)=>point(l,t,r);
   quad(shade,K.metal,A(from,-.236),A(to,-.236),A(to,.236),A(from,.236));
   for(const sign of [-1,1]){
    const e=.236*sign,low=r-.039;
    const pts=[A(from,e),A(to,e),point(e,to,low),point(e,from,low)];
    if(sign<0)pts.reverse();
    quad(c,K.metal,...pts);
    const t=sign===1?to:from;
    const lip=[A(t,.236),A(t,-.236),point(-.236,t,low),point(.236,t,low)];
    if(sign<0)lip.reverse();
    quad(iron,K.metal,...lip)
   }
  }
  quad(coal,K.frame,point(.231,0,.412),point(.231,1,.412),point(-.231,1,.412),point(-.231,0,.412));
  rod(i%3?rust:iron,K.metal,point(side*.219,.5,.415),point(side*.247,.5,.415),.029,.027,6,true)
 }
}

function cab(g){
 const {K,box,rod,quad,post}=g;
 // Curved corners of the pressed steel fuel tank, with two retaining bands.
 const outline=[];
 for(let k=0;k<4;k++){
  const a=k*PI/2;
  for(let i=0;i<=3;i++){
   const b=a+i*PI/6;
   outline.push([.627*Math.sign(cos(a+.79))+.136*cos(b),1.513+.214*Math.sign(sin(a+.79))+.136*sin(b)])
  }
 }
 const at=([u,h],z,f=1)=>[u*f,1.513+(h-1.513)*f,z-(h-1.513)*.108];
 for(let i=0;i<outline.length;i++){
  const a=outline[i],b=outline[(i+1)%outline.length];
  quad(red,K.plain,at(a,1.26),at(b,1.26),at(b,1.641),at(a,1.641));
  quad(scarlet,K.plain,at(a,1.641),at(b,1.641),at(b,1.722,.952),at(a,1.722,.952));
  quad(0x9d2824,K.plain,at(a,1.722,.952),at(b,1.722,.952),[0,1.513,1.722])
 }
 // Small scuffs in the enamel catch light on the straps and tank.
 for(const [u,h,r] of [[.138,1.727,.028],[.623,1.526,.014],[-.397,1.622,.02],[-.517,1.348,.026],[.404,1.239,.015],[-.044,1.792,.033]]){
  const P=(dx,dy)=>at([u+dx*r,h+dy*r],1.729);
  quad(0x734831,K.frame,P(-1,-1),P(.81,-.39),P(1,.79),P(-.86,.43))
 }
 box(0x603026,K.frame,0,1.682,1.726,.116,.201,.037);
 box(0x85513b,K.plain,0,1.685,1.753,.076,.103,.026);
 for(const side of [-1,1]){
  // Dark lower lip and small riveting strips on the rear.
  box(oxblood,K.frame,side*.543,1.106,1.509,.439,.056,.434);
  for(let i=0;i<4;i++){
   const h=1.34+i*.114;
   rod(i%2?0x623325:rust,K.frame,at([side*.52,h],1.719),at([side*.52,h],1.734),.015,.014,6,true)
  }
  box(trim,K.frame,side*.486,1.141,1.555,.093,.054,.437);
  quad(red,K.plain,...[[-1,-1],[1,-1],[1,1],[-1,1]].map(([sign,d])=>at([side*.473+sign*.036,1.513+d*.323],1.74)));
  box(red,K.plain,side*.474,1.842,1.468,.067,.028,.401);
  box(red,K.plain,side*.859,1.029,.71,.589,.061,2.046);
  box(oxblood,K.plain,side*1.131,1.018,.71,.047,.059,2.047);
  box(scarlet,K.plain,side*.758,1.069,.874,.098,1.195,.889);
  box(trim,K.frame,side*.817,1.734,.863,.037,.476,.684);
  box(0x414d4e,K.glass,side*.841,1.758,.866,.03,.422,.621);
  box(0x822325,K.plain,side*.833,1.106,.837,.056,.552,.782);
  box(scarlet,K.plain,side*.862,1.129,.837,.019,.506,.735);
  box(steel,K.metal,side*.875,1.605,.612,.031,.036,.166);
  for(const v of [-.097,.398,1.277])box(red,K.plain,side*.746,1.06,v,.118,1.256,.071);
  rod(iron,K.metal,[side*.744,1.72,1.23],[side*1.022,1.903,1.07],.022);
  rod(iron,K.metal,[side*1.012,1.905,1.072],[side*1.015,1.905,1.118],.109,.11,13,true);
  rod(0xaba699,K.gymBadge,[side*1.015,1.905,1.118],[side*1.016,1.906,1.128],.096,.095,13,true);
  const u=side*.372;
  box(trim,K.frame,u,1.871,1.338,.63,.365,.038);
  box(0x343b39,K.glass,u,1.898,1.364,.579,.301,.027);
  box(0x452f23,K.frame,u,2.216,1.373,.673,.029,.051);
  box(0x324045,K.glass,u,1.648,-.118,.678,.588,.047);
  post(iron,K.metal,side*.325,1.12,.417,.018,.486,7);
  post(coal,K.frame,side*.325,1.604,.417,.035,.069,7)
 }
 box(oxblood,K.plain,0,1.148,1.284,1.562,1.172,.087);
 box(red,K.plain,0,1.017,-.086,1.514,.63,.103);
 box(red,K.plain,0,1.604,-.117,.06,.71,.06);
 box(iron,K.frame,0,1.09,.696,.335,.261,.392);
 box(0x362824,K.frame,0,1.35,.696,.641,.13,.472);
 box(0x432d24,K.frame,0,1.449,.925,.64,.46,.102);
 box(0x533732,K.plain,0,2.255,.591,1.735,.104,1.603);
 box(0x45322f,K.plain,0,2.31,.59,1.911,.062,1.745);
 box(0x4e3d37,K.plain,0,2.369,.589,1.667,.032,1.569);
 box(0x45332a,K.frame,0,2.206,1.374,1.489,.052,.157);
 post(0x603429,K.plain,0,1.858,1.523,.092,.048,12);
}

export function crawler(s){
 const [x,z]=tractor,{K}=s;
 const P=([a,y,b])=>[x+a,y+.035,z+b];
 const g={
  K,box:(c,k,a,h,b,...d)=>s.box(c,k,...P([a,h,b]),...d),
  quad:(c,k,...p)=>s.quad(c,k,...p.map(P)),
  rod:(c,k,a,b,...d)=>s.rod(c,k,P(a),P(b),...d),
  post:(c,k,a,h,b,...d)=>s.post(c,k,...P([a,h,b]),...d)
 };
 const {box,rod,post}=g;
 s.group('工院内院 · 履带拖拉机与配重');
 s.block(x,z,2.263,3.918,1.39);
 box(iron,K.frame,0,.426,0,1.312,.53,3.174);
 box(trim,K.frame,0,.884,1.427,1.415,.241,.546);
 box(oxblood,K.plain,0,.728,.04,1.582,.32,3.436);
 box(red,K.plain,0,.946,-.883,1.274,.594,1.603);
 box(0xac3933,K.plain,0,1.532,-.893,1.212,.056,1.552);
 box(iron,K.frame,0,.98,-1.702,1.028,.526,.071);
 for(let i=-8;i<=8;i++)box(0x833630,K.plain,i*.058,.992,-1.756,.024,.489,.042);
 box(rust,K.metal,0,.661,-1.792,1.414,.213,.282);
 post(iron,K.metal,.339,1.575,-1.127,.061,.966,10);
 post(0x524839,K.metal,.339,1.74,-1.127,.09,.526,10);
 post(iron,K.metal,.339,2.532,-1.127,.093,.041,10);
 post(iron,K.metal,-.317,1.557,-.428,.046,.251,9);
 post(0x665543,K.metal,-.317,1.802,-.428,.129,.131,11);
 for(const side of [-1,1]){
  track(g,side);
  box(oxblood,K.plain,side*.654,.93,-.884,.083,.122,1.584);
  for(let i=0;i<9;i++)box(0x712c29,K.frame,side*.641,1.236,-1.404+i*.103,.023,.168,.041);
  rod(iron,K.metal,[side*.673,1.415,-1.428],[side*.794,1.477,-1.51],.033);
  rod(iron,K.metal,[side*.794,1.477,-1.45],[side*.794,1.477,-1.602],.076,.117,12,true);
  rod(0xe5d5ae,K.glass,[side*.794,1.477,-1.602],[side*.794,1.477,-1.62],.101,.099,12,true);
  rod(0x6d3427,K.plain,[side*.518,.838,1.627],[side*.31,.361,1.838],.05,.068,8,true);
  rod(0x70362b,K.plain,[side*.51,.54,1.419],[side*.37,.344,1.881],.055,.055,7,true)
 }
 box(rust,K.metal,0,.294,1.842,.894,.11,.187);
 box(oxblood,K.plain,0,.485,1.62,.697,.389,.298);
 rod(0x7d3b34,K.plain,[0,.624,1.768],[0,.624,1.838],.149,.123,9,true);
 post(steel,K.metal,0,.364,1.863,.044,.136,8);
 cab(g);
 s.sign('22',x,1.515,z+1.755,.558,.31,'s','#ffebc7','serif')
}
