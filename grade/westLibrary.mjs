import {SX,SZ} from './survey.mjs';
import {frontage,roofEdge} from './marketFront.mjs';
import {academicDoors} from './westAcademicPlan.mjs';

// Only the ground footprints use the original survey grid. Keep the passage
// under the link clear and the separate courtyard to the east untouched.
export const libraryPlots=[
 [-351,309,-334,367,3,0],
 [-266,143,-245,187,4,0],[-288,147,-266,161,4,0],[-245,139,-220,154,4,0],
 [-296,208,-245,222,4,0],[-245,200,-238,222,4,0]
];
const [econ,main,west,north,south,corner]=libraryPlots.map(([l,n,r,b])=>({l:SX(l),n:SZ(n),r:SX(r),s:SZ(b)}));
const {libraryZ,econZ}=academicDoors;

function shell(s,b,h,c){
 const {K}=s,x=(b.l+b.r)/2,z=(b.n+b.s)/2,w=b.r-b.l,d=b.s-b.n;
 s.box(c,K.brick,x,-.4,z,w,h+.4,d);
 s.box(0xaaa095,K.stone,x,-.33,z,w+.074,1.02,d+.074);
 s.box(0xbcb0a0,K.stone,x,h-.33,z,w+.39,.19,d+.39);
 s.box(0x827f79,K.zinc,x,h-.04,z,w-.14,.086,d-.14);
 roofEdge(s,b,h)
}

// Both buildings have deeply shaded, dark-frame glazing. Keep repetitive
// panes on one-sided surfaces and reserve thickness for projecting masonry.
function lights(f,K,u,y,w,h,n,id,o=.032){
 const pitch=(w-.066)/n;
 f.pane(0x34383a,K.frame,u,y,o,w,h);
 for(let i=0;i<n;i++){
  const j=(id*7+i*13)%23,m=u+(i-(n-1)/2)*pitch;
  const c=[0x587181,0x506574,0x465960,0x6a7f88,0x536a74,0x74888f][j%6];
  f.pane(c,id%11===5?K.lit:K.window,m,y+.063,o+.022,pitch-.056,h-.121);
  if(j===4||j===17)f.pane(0xa19f92,K.blind,m,y+h*.36,o+.04,pitch-.061,h*.583)
 }
 f.pane(0x41484b,K.frame,u,y+h*.738,o+.058,w,.055)
}

function steps(s,x,z,w,depth,rise,run){
 const {K}=s;
 for(let i=0;i<4;i++){
  const d=depth+(3-i)*run;
  s.box(0xd1cabd,K.stone,x+d/2,-.27,z,d,.27+rise*(i+1),w-i*.21);
  s.box(0xe1dbcf,K.stone,x+d-.071,rise*(i+1)-.038,z,.181,.041,w+.028-i*.21)
 }
 const reach=depth+3*run;
 s.block(x+reach/2,z,reach,w,.49)
}

// CAU alumni photo 1506110944337865180 and the east entrance in the walking video.
// Three central bays, air-conditioner cages, bronze columns and fretwork.
function economics(s){
 const {K}=s,{l,n,r,s:b}=econ,c=econZ,x=(l+r)/2,brick=0x997157;
 s.group('经济管理学院 · 褐砖立面');
 shell(s,econ,12.98,brick);
 const front=frontage(s,'e',r),rear=frontage(s,'w',l);
 function bay(f,u,i,street){
  for(let j=0;j<3;j++){
   const y=1.27+j*3.96,id=i+17*j;
   lights(f,K,u,y,1.65,2.31,2,id);
   if(!street){f.pane(0xb8aca0,K.stone,u,y-.091,.057,1.79,.095);continue}
   f.slab(0xb8aca0,K.stone,u,y-.091,.046,1.79,.095,.203);
   f.pane(0x76513d,K.brick,u,y+2.32,.048,1.78,.185);
   if(j===0){
    for(let k=-3;k<=3;k++)f.pane(0x474443,K.metal,u+.201*k,y,.13,.027,2.29);
    f.pane(0x4e4c4a,K.metal,u,y+1.19,.14,1.67,.04)
   }
   if((i+2*j)%3===1||j>0&&(i+j)%5===2){
    const m=u+(i%2?-.48:.48),v=y-.894;
    f.condenser(m,v,.119);
    for(const a of [-1,1])f.slab(0x454241,K.metal,m+.49*a,v-.04,.306,.038,.729,.526);
    for(let k=0;k<3;k++)f.pane(0x38393a,K.metal,m,v+.312*k,.582,1.019,.034)
   }
  }
 }
 for(let i=0;i<19;i++)bay(rear,n+(i+.5)*(b-n)/19,i,false);
 for(const side of [-1,1]){
  for(let i=0;i<8;i++)bay(front,c+side*(5.49+2.843*i),i+(side+1)*5,true);
  for(let i=0;i<5;i++){
   const u=c+side*(4.03+5.693*i);
   front.slab(0x916a50,K.brick,u,.42,.068,.654,12.15,.208);
   front.slab(0x92735e,K.stone,u,12.086,.235,.27,.587,.46)
  }
  const u=c+side*15.41;
  front.slab(0xbca998,K.stone,u,3.91,.534,3.32,.226,1.163);
  front.slab(0xb6a18c,K.stone,u,4.12,1.009,3.326,.751,.232);
  for(const a of [-1,1])front.slab(0xb6a18c,K.stone,u+1.56*a,4.114,.454,.196,.732,.912);
  for(const m of [9.721,21.04])s.post(0x95877a,K.zinc,r+.228,.183,c+side*m,.058,12.43,6)
 }
 for(const side of ['n','s']){
  const f=frontage(s,side,side==='n'?n:b);
  for(const i of [-2,-1,1,2])bay(f,x+i*2.413,3+i,false);
  for(let j=0;j<3;j++){
   const entrance=side==='n'&&!j;
   lights(f,K,x,entrance?.12:1.25+3.96*j,2.14,entrance?3.04:2.31,2,entrance?0:5+j,entrance?.057:.032)
  }
  if(side==='n'){
   // Short white-framed door below the solid return on the north elevation.
   f.slab(0xb9aa97,K.stone,x,3.226,.631,3.186,.241,1.44);
   f.slab(0xb19e89,K.stone,x,3.458,1.246,3.19,.71,.214);
   for(const a of [-1,1]){
    f.slab(0xb19e89,K.stone,x+a*1.492,3.457,.581,.2,.68,1.181);
    f.slab(0xc8c7ba,K.frame,x+a*1.066,.114,.121,.079,3.097,.136)
   }
   f.pane(0xc8c7ba,K.frame,x,.125,.201,.068,3.008);
   for(const y of [.82,2.374])f.pane(0xc8c7ba,K.frame,x,y,.22,2.14,.092)
  }
 }
 s.group('经济管理学院 · 东门');
 const f=front;
 f.slab(0x987058,K.brick,c,.46,.14,7.655,12.824,.333);
 f.slab(0xae937e,K.stone,c,12.835,.286,7.92,.347,.863);
 for(const d of [-2.183,-1.448,0,1.448,2.183]){
  f.slab(0x947865,K.stone,c+d,12.482,.503,.185,.385,.337)
 }
 for(const d of [-2.641,-1.223,1.223,2.641])f.slab(0x9f8370,K.stone,c+d,4.76,.355,.31,8.121,.27);
 for(let j=0;j<2;j++){
  const y=5.29+3.87*j;
  for(const d of [-1,0,1])lights(f,K,c+d*1.943,y,d?1.08:2.168,2.429,d?1:2,3+j,.333);
  if(j)f.condenser(c,y-.525,.427)
 }
 steps(s,r,c,8.84,2.08,.12,.446);
 f.slab(0xa59d91,K.stone,c,.465,.323,5.49,3.854,.297);
 for(const a of [-1,0,1]){
  const u=c+a*1.977,w=a?1.061:1.958;
  lights(f,K,u,.497,w,3.443,a?1:2,0,.49);
  f.pane(0xbaa998,K.metal,u,1.465,.589,w,.12);
  if(!a)for(const m of [-1,1])f.slab(0xc4b7a1,K.metal,u+m*.128,1.247,.636,.034,.81,.065)
 }
 for(const a of [-1,1]){
  const u=c+a*3.079;
  s.post(0x694731,K.wood,r+1.753,.471,u,.199,3.551,12);
  for(const h of [.486,3.871])s.post(0xb89870,K.metal,r+1.753,h,u,.21,.126,12);
  for(let i=0;i<(a>0?3:1);i++){
   const v=c+a*3.426,h=2.51-.755*i;
   f.slab(0x584337,K.frame,v,h,.361,.783,.506,.083);
   f.pane(i===2?0x7d3e31:0xb88950,K.plain,v,h+.023,.412,.741,.46);
   for(let j=0;j<3;j++)f.pane(i===2?0xcd9a69:0x805833,K.plain,v,h+.126+j*.081,.419,j===2?.416:.564,.029)
  }
 }
 for(const dz of [3.44,3.72]){
  const X=r+1.42,Z=c+dz;
  s.post(0xb93426,K.plain,X,.477,Z,.115,.397,9);
  s.post(0xa7261e,K.plain,X,.872,Z,.115,.074,9,.053);
  s.post(0x383231,K.metal,X,.945,Z,.035,.08,7);
  s.box(0x332d2a,K.frame,X,.996,Z,.048,.046,.165);
  f.pane(0xe8dfbd,K.plain,Z,.605,1.543,.116,.184)
 }
 f.slab(0xc2b8aa,K.stone,c,3.972,1.058,6.822,.323,2.131);
 f.slab(0xb07b58,K.brick,c,4.287,1.036,6.71,1.098,2.091);
 f.slab(0x8c6046,K.brick,c,4.267,1.126,6.999,.173,2.331);
 for(let i=-8;i<=8;i++){
  const u=c+i*.335;
  f.pane(0x573728,K.plain,u,4.078,2.138,.181,.037);
  for(const a of [-1,1])f.pane(0x573728,K.plain,u+a*.083,4.081,2.139,.036,.115);
  f.pane(0x573728,K.plain,u+.168,4.161,2.142,.182,.035)
 }
 f.slab(0x805540,K.wood,c,4.424,2.101,4.236,.936,.172);
 f.pane(0xac855b,K.plain,c,4.484,2.197,4.086,.816);
 f.pane(0x242425,K.plain,c,4.517,2.205,4.01,.759);
 f.label('经济管理学院',c,4.905,2.244,3.654,.502,'#eac681','serif');
 s.glow(r+1.363,c,2.61,5.835,.59)
}

// Paired carved stones. A small set of offset elliptical sections gives
// the sitting stance, chest, cheeks and mane distinct silhouettes in profile.
function guardian(s,x,z,side){
 const {K}=s,stone=0x989593,light=0xb1ada7,shade=0x7d7b79;
 s.box(0x85817f,K.granite,x,-.22,z,1.274,.408,1.239);
 s.box(stone,K.granite,x,.174,z,1.143,.452,1.071);
 s.box(light,K.granite,x,.547,z,1.258,.11,1.176);
 s.box(shade,K.stone,x,.299,z,1.156,.074,1.087);
 s.block(x,z,1.285,1.24,.73);
 function rings(c,dx,dz,levels,n=8){
  let prev;
  for(const [y,rx,rz,shift=0] of levels){
   const row=Array.from({length:n},(_,i)=>{
    const a=(i+.5)*2*Math.PI/n;
    return [x+dx+shift+rx*Math.cos(a),y,z+dz+rz*Math.sin(a)]
   });
   for(let i=0;i<n;i++){
    const j=(i+1)%n;
    if(prev)s.quad(c,K.stone,prev[i],row[i],row[j],prev[j]);
    else s.quad(c,K.stone,[x+dx+shift,y,z+dz],row[i],row[j]);
    if(y===levels[levels.length-1][0])s.quad(c,K.stone,[x+dx+shift,y,z+dz],row[j],row[i])
   }
   prev=row
  }
 }
 rings(stone,0,0,[[.637,.446,.406,-.075],[.899,.5,.435,-.064],[1.18,.379,.366,-.069],
  [1.489,.413,.488,.023],[1.723,.351,.399,.044]]);
 rings(shade,.023,0,[[1.466,.338,.431],[1.799,.47,.529],[2.085,.453,.524],[2.275,.312,.335]],10);
 rings(stone,.218,0,[[1.576,.29,.327],[1.798,.344,.445],[2.104,.325,.432],[2.294,.151,.25]]);
 rings(light,.516,0,[[1.599,.097,.149],[1.698,.178,.282],[1.829,.168,.267],[1.879,.078,.139]]);
 rings(shade,.648,0,[[1.774,.053,.133],[1.859,.103,.137],[1.901,.04,.055]],6);
 for(const a of [-1,1]){
  rings(stone,-.277,a*.296,[[.63,.206,.169],[.85,.24,.231],[1.091,.185,.193],[1.222,.086,.078]],6);
  const ball=a===side;
  rings(light,.284,a*.273,[[ball?.895:.642,.173,.133],[1.238,.122,.134],[1.42,.155,.176,-.046],
   [1.541,.083,.109,-.131]],6);
  rings(stone,.346,a*.27,[[ball?.819:.638,.155,.165],[ball?.939:.781,.213,.156],[ball?1.016:.872,.115,.084]],6);
  if(ball)rings(shade,.416,a*.287,[[.64,.112,.105],[.796,.187,.18],[.918,.102,.094]],6);
  rings(shade,.219,a*.379,[[2.002,.107,.117],[2.147,.159,.141],[2.266,.045,.034]],6);
  rings(light,.445,a*.189,[[1.958,.059,.114],[2.053,.117,.197],[2.107,.042,.092]],6);
  rings(0x575657,.512,a*.173,[[1.884,.033,.053],[1.942,.067,.064],[1.99,.025,.038]],5);
  for(let i=0;i<3;i++){
   const h=1.514+.206*i;
   rings(i===1?light:stone,.061-.045*i,a*.444,[[h,.054,.052],[h+.114,.158,.146],[h+.247,.071,.052]],6)
  }
 }
}

function libraryDoor(s){
 const {K}=s,c=libraryZ,x=main.r,f=frontage(s,'e',x),stone=0xd6c2a7;
 s.group('老图书馆 · 东门及双狮');
 steps(s,x,c,12.73,2.38,.14,.56);
 f.slab(0xab9b85,K.stone,c,.481,.24,10.48,4.073,.493);
 f.pane(0x2b2c2b,K.frame,c,.553,.501,8.915,3.434);
 for(let i=-4;i<=4;i++){
  const u=c+i*.97;
  f.pane(i===0?0x837f74:0x394747,i===0?K.metal:K.window,u,.592,.54,.916,2.828);
  f.pane(0x617273,K.glazing,u,3.49,.55,.916,.43);
  if(i!==0)f.pane(0xa69e8c,K.frame,u,1.57,.581,.914,.069)
 }
 for(const a of [-1,1]){
  f.slab(stone,K.stone,c+a*5.113,.55,1.013,1.195,4.067,2.024);
  for(let i=1;i<5;i++)f.pane(0xb09f8a,K.stone,c+a*5.113,.56+i*.786,2.033,1.187,.022);
  f.slab(0x3a3c3a,K.frame,c+a*2.424,.594,.587,3.845,.082,.129);
  for(const b of [-1,1])f.slab(0xa3a197,K.metal,c+a*2.426+b*.116,1.16,.657,.043,1.475,.088);
  guardian(s,x+3.636,c+a*5.969,a)
 }
 f.slab(stone,K.stone,c,3.958,1.071,9.077,.721,2.137);
 f.slab(stone,K.stone,c,4.452,1.493,12.345,2.036,3.01);
 f.slab(0x938576,K.metal,c,6.464,1.487,12.438,.072,3.071);
 f.pane(0xb49882,K.stone,c,5.287,3.012,12.31,.023);
 for(let i=-8;i<=8;i++)f.pane(0xb89f8c,K.stone,c+.683*i,4.46,3.024,.019,1.99);
 // The projecting stone lip has a recessed soffit. Keep the original wall,
 // guardians and door locations, with subtle pools under the canopy.
 f.slab(0x716253,K.metal,c,4.364,2.807,12.051,.093,.242);
 for(let i=-1;i<=1;i++){
  const u=c+i*3.313;
  f.slab(0x514c44,K.frame,u,4.39,1.847,1.617,.074,.226);
  f.slab(0xffe3bb,K.light,u,4.346,1.847,1.49,.055,.158);
  s.fixture(x+1.847,4.287,u,.575)
 }
 for(const a of [-1,1]){
  const u=c+a*5.113;
  f.slab(0x645747,K.metal,u,2.122,2.08,.247,.952,.161);
  f.slab(0xffdeaa,K.light,u,2.217,2.179,.116,.754,.063);
  // A wall sconce throws a narrower pool than the freestanding plaza posts.
  s.glow(x+2.541,u,2.924,1.872,.56)
 }
 s.glow(x+1.843,c,3.321,8.427,.55)
}

// Along the north wall the landings alternate between the doors and the
// far end of the stair. Give the iron rails a real profile against the sky.
function escapeStair(s){
 const {K}=s,z=north.n,x=north.r-8.322,half=1.977,run=3.606;
 const f=frontage(s,'n',z),iron=0x52585a,stone=0xb7ab97;
 s.group('老图书馆 · 北外梯');
 const landing=1.563,w=1.333;
 function railing(u,y,o,v,h,p,count){
  for(const lift of [.816,1.034])s.rod(iron,K.metal,f.point(u,y+lift,o),f.point(v,h+lift,p),.033,.033,5);
  for(let i=0;i<=count;i++){
   const t=i/count,m=u+(v-u)*t,b=y+(h-y)*t-.028,d=o+(p-o)*t;
   s.rod(iron,K.metal,f.point(m,b,d),f.point(m,b+1.055,d),.019,.019,4)
  }
 }
 for(let i=0;i<=6;i++){
  const outward=i%2===1,y=.29+half*i;
  const u=x+(outward?run+landing:0);
  f.slab(stone,K.stone,u,y-.265,w+.053,landing,.265,2*w+.092);
  if(!outward){
   f.slab(0x56595a,K.frame,u,y,.059,1.224,2.406,.119);
   f.pane(0xc0bdb2,K.panel,u,y+.012,.13,1.084,2.319);
   f.pane(0x565957,K.metal,u-.351,y+.935,.15,.18,.037)
  }
  const end=u+(outward?1:-1)*landing/2;
  railing(end,y,.075,end,y,2*w+.05,9);
  railing(u-landing/2,y,2*w+.05,u+landing/2,y,2*w+.05,5);
  if(i===6)break;
  const dir=outward?-1:1,edge=u+dir*landing/2,depth=outward?1.5*w+.041:.5*w+.041;
  const n=11,rise=half/n,tread=run/n;
  for(let j=0;j<n;j++)f.slab(stone,K.stone,edge+dir*(j+.5)*tread,y+j*rise-.191,depth,tread,rise+.191,w-.029);
  const outer=depth-dir*w*.5;
  railing(edge,y+.112,outer,edge+dir*run,y+half+.022,outer,n);
  s.rod(iron,K.metal,f.point(edge,y+1.132,w),f.point(edge+dir*run,y+half+1.031,w),.038,.038,6);
  for(const q of [.018,.5,.982]){
   const m=edge+q*dir*run,h=y+q*half;
   s.rod(iron,K.metal,f.point(m,h-.028,w),f.point(m,h+1.118-.093*q,w),.021,.021,4)
  }
  const a=f.point(edge,y-.203,depth-w/2),b=f.point(edge+dir*run,y+half-.203,depth-w/2);
  const d=f.point(edge+dir*run,y+half-.203,depth+w/2),e=f.point(edge,y-.203,depth+w/2);
  if(dir>0)s.quad(stone,K.stone,a,e,d,b);else s.quad(stone,K.stone,a,b,d,e)
 }
 s.block(x+(run+landing)/2,z-w-.063,run+2*landing,2*w+.126,.524);
 f.condenser(x+2.794,.737,.062)
}

// The renovated library has horizontal ribbon windows and dark, projecting
// louvres. The rear bays and the upper link over the existing lane are inferred.
function ribbons(s,dir,v,l,r,count,floors=4,base=0,screen=false){
 const {K}=s,f=frontage(s,dir,v),pitch=(r-l)/count,gap=screen?.957:.659;
 for(let j=0;j<floors;j++){
  const y=base+1.526+j*3.954;
  f.slab(0xd1bba0,K.stone,(l+r)/2,y+1.825,.102,r-l-.061,.298,.298);
  for(let i=0;i<count;i++){
   const u=l+(i+.5)*pitch;
   lights(f,K,u,y,pitch-gap,1.813,Math.max(3,Math.round((pitch-gap)/.952)),i+j*7,.044);
   f.pane(0xd4c1a7,K.stone,u,y-.095,.068,pitch-gap+.128,.107)
  }
 }
 if(!screen)return;
 for(let i=1;i<count;i++){
  const u=l+i*pitch,h=floors*3.954+.243;
  f.slab(0x494749,K.metal,u,base+.618,.325,.869,h,.344);
  // The grille atlas spans one face, so repeat it vertically at its own scale.
  const rows=3*floors,unit=(h-.041)/rows;
  for(let j=0;j<rows;j++)f.pane(0x767270,K.grille,u,base+.649+j*unit,.526,.866,unit);
  for(const a of [-1,1])f.slab(0x605d5e,K.zinc,u+a*.434,base+.64,.36,.052,h,.667);
  for(let j=0;j<floors;j++)f.slab(0x555459,K.metal,u,base+1.026+j*3.954,.211,.774,.074,.398)
 }
}

// Chamfered end of the south reading wing. The roof covers the same polygon
// as the walls so there is no floating rectangular edge visible from above.
function cornerBay(s){
 const {K}=s,{l,n,r,s:b}=corner,top=9.261;
 const path=[[l,n],[r-2.273,n],[r,n+2.273],[r,b-3.18],[r-3.18,b],[l,b]];
 const center=[(l+r)/2,top,(n+b)/2];
 for(let i=0;i<path.length;i++){
  const [x,z]=path[i],[u,v]=path[(i+1)%path.length];
  const at=(q,y)=>[x+(u-x)*q,y,z+(v-z)*q];
  s.quad(0xb99b7e,K.brick,at(0,-.46),at(0,top),at(1,top),at(1,-.46));
  s.quad(0x8c8983,K.zinc,center,at(1,top),at(0,top));
  const dx=u-x,dz=v-z,len=Math.hypot(dx,dz);
  const point=(q,y,o)=>[x+dx*q+dz/len*o,y,z+dz*q-dx/len*o];
  function panel(c,k,a,b,y,h,o){
   s.quad(c,k,point(a,y,o),point(a,y+h,o),point(b,y+h,o),point(b,y,o))
  }
  panel(0xd0bfa8,K.stone,0,1,top-.367,.273,.033);
  if(i===5)continue;
  for(let j=0;j<2;j++){
   const y=1.457+4.014*j,number=Math.round(len/.944);
   panel(0x414849,K.frame,.026,.974,y,2.328,.05);
   for(let k=0;k<number;k++){
    const q=.026+.948*k/number;
    panel(0x58707a,K.window,q+.031/len,q+.948/number-.031/len,y+.072,2.185,.08)
   }
   panel(0x424748,K.frame,.026,.974,y+1.59,.068,.098)
  }
 }
}

function oldLibrary(s){
 const {K}=s,c=0xb69b81;
 s.group('老图书馆 · 阅览主楼');
 shell(s,main,16.434,c);
 ribbons(s,'e',main.r,north.s,187.733,4,4,0,true);
 ribbons(s,'e',main.r,187.733,main.s,1,3,3.954);
 ribbons(s,'n',main.n,main.l,main.r,4);
 ribbons(s,'w',main.l,main.n,west.n,1);
 ribbons(s,'w',main.l,west.s,main.s,4);
 ribbons(s,'s',main.s,main.l,main.r,4,2,7.908);
 s.group('老图书馆 · 西翼');
 shell(s,west,15.958,0xb19b84);
 ribbons(s,'w',west.l,west.n,west.s,2);
 for(const dir of ['n','s'])ribbons(s,dir,west[dir],west.l,west.r,4);
 s.group('老图书馆 · 北翼');
 shell(s,north,16.28,c);
 ribbons(s,'n',north.n,north.l,north.r-9.817,3);
 ribbons(s,'s',north.s,north.l,north.r,5);
 ribbons(s,'e',north.r,north.n,north.s,2,4,0,true);
 escapeStair(s);
 libraryDoor(s);
 s.group('老图书馆 · 南翼');
 shell(s,south,15.798,0xb8a088);
 for(const dir of ['n','s'])ribbons(s,dir,south[dir],south.l,south.r,9);
 ribbons(s,'w',south.l,south.n,south.s,2);
 ribbons(s,'e',south.r,south.n,south.s,2,2,7.908);
 cornerBay(s);
 const l=main.r-11.419,r=main.r,n=main.s,b=south.n;
 s.group('老图书馆 · 架空连廊');
 s.box(c,K.brick,(l+r)/2,4.573,(n+b)/2,r-l,4.447,b-n);
 s.box(0xd8c5ac,K.stone,(l+r)/2,4.473,(n+b)/2,r-l+.174,.298,b-n);
 s.box(0x88837b,K.zinc,(l+r)/2,8.914,(n+b)/2,r-l+.217,.168,b-n);
 ribbons(s,'e',r,n,corner.n,2,1,3.954,true);
 ribbons(s,'w',l,n,b,3,1,3.954)
}

export function westLibrary(s,api,plan){
 economics(s);
 oldLibrary(s)
}
