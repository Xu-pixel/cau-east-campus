// December street survey. East is +X, south is +Z, all distances below in site metres.
// Convert once at the API boundary so roads, obstacles, map and trees stay aligned.
import {terrace,stepEdge,southRoad} from './streetProfile.mjs';
import {DX,DZ} from './survey.mjs';
import {decemberRoute} from './decemberRoute.mjs';
import {informationHall} from './information.mjs';
import {serviceCourt} from './serviceCourt.mjs';

function streetTools(api,layout){
 const {group,K}=api;
 const at=([x,y,z])=>[DX(x),y,DZ(z)];
 function span(x,z,w,d){
  const l=DX(x-w/2),r=DX(x+w/2),n=DZ(z-d/2),s=DZ(z+d/2);
  return [(l+r)/2,(n+s)/2,r-l,s-n]
 }
 function box(c,k,x,y,z,w,h,d){
  const [a,b,W,D]=span(x,z,w,d);api.box(c,k,a,y,b,W,h,D)
 }
 const face=(c,k,...p)=>api.face(c,k,...p.map(at));
 const flat=(c,k,x,y,z,w,d)=>face(c,k,[x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2]);
 const block=(x,z,w,d,...rest)=>api.block(...span(x,z,w,d),...rest);
 const tube=(c,k,a,b,r,t=r,n=7,cap=false)=>api.tube(c,k,at(a),at(b),r,t,n,cap);
 const post=(c,k,x,y,z,r,h,t=r,n=10)=>tube(c,k,[x,y,z],[x,y+h,z],r,t,n,true);
 const mark=(l,n,r,s)=>layout.buildings.push([DX(l),DZ(n),DX(r),DZ(s),1]);
 const tree=(x,z,h,r,t=1)=>{
  api.tree(DX(x),DZ(z),h,r,t);
  if(DX(x)>69||DX(x)<-68)block(x,z,.346,.346,.87,.5)
 };
 function panel(c,k,x,y,z,w,h,side){
  const [a,b]=({e:[0,-1],s:[1,0],w:[0,1],n:[-1,0]})[side];
  const p=(u,H)=>[x+a*u,y+H,z+b*u];
  face(c,k,p(-w/2,0),p(w/2,0),p(w/2,h),p(-w/2,h))
 }
 return {span,box,block,face,flat,post,tube,mark,tree,panel,K,group}
}

export function fieldWalk(api,layout){
 const tools=streetTools(api,layout);
 const {box,block,face,flat,tube,post,tree,panel,K,group}=tools;
 const {frame,metal,plain,worn,stone,granite,litter,paint}=K;
 const nickel=0xb3b8b7,iron=0x41484a,lead=0x686b6b,cream=0xe9e6da;
 let seed=20261217;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
 function shrub(x,y,z,h=1,draw=rand){
  for(let j=0;j<7;j++){
   const a=j*2.4+draw(),w=h*(.17+.29*draw()),H=h*(.56+.58*draw());
   const p=[x+Math.cos(a)*w,y+H,z+Math.sin(a)*w];
   const m=[x+(p[0]-x)*.69,y+H*.42,z+(p[2]-z)*.75];
   tube(0x50402f,plain,[x,y,z],m,.018*h,.011*h,4);
   tube(0x5c4435,plain,m,p,.012*h,.003*h,4);
   for(let s of [-1,1]){
    const end=[p[0]+s*h*.119,p[1]-draw()*.23*h,p[2]+h*.127*Math.sin(a+s)];
    tube(0x493b31,plain,m,end,.008*h,.002*h,3)
   }
  }
 }
 // Scalloped, low snow islands instead of a white overlay on roads or paths.
 function snow(x,y,z,w,d){
  const at=(j,r,h)=>{
   const t=j*Math.PI/7,s=r*(1+.157*Math.sin(t*3+x)+.132*Math.cos(7*t+z));
   return [x+Math.cos(t)*s*w/2,y+h,z+Math.sin(t)*s*d/2]
  };
  for(let j=0;j<14;j++){
   face(0xe6e6de,K.thaw,[x,y+.063,z],at(j+1,.846,.034),at(j,.846,.034));
   face(0xc7c9c8,K.snow,at(j,.846,.034),at(j+1,.846,.034),at(j+1,1,-.006),at(j,1,-.006))
  }
 }
 function bollard(x,z,y){
  const profile=[[0,.142],[.043,.17],[.066,.159],[.2,.182],[.331,.164],[.353,.182],[.379,.181],[.39,.154],[.44,.139]];
  for(let i=1;i<profile.length;i++){
   const [a,r]=profile[i-1],[b,t]=profile[i];
   tube(i===3||i===6?0x999a96:0xc7c7c1,granite,[x,y+a,z],[x,y+b,z],r,t,12,i===8)
  }
  block(x,z,.337,.337,.28,.49)
 }
 function drain(x,z,y){
  box(iron,frame,x,y,z,.396,.011,.664);
  for(let i=-9;i<=9;i++)box(0x77736e,metal,x,y+.011,z+i*.034,.373,.008,.013);
  box(lead,metal,x,y+.014,z,.025,.008,.64)
 }
 function cable(points){
  for(let i=1;i<points.length;i++)tube(0x222628,frame,points[i-1],points[i],.016,.016,5)
 }
 function postSign(x,z,k,w,h,s='e'){
  post(nickel,metal,x,0,z,.046,2+h,.04);
  box(0x929da0,metal,x,1.987,z,.054,h+.026,w+.026);
  panel(0x234d68,k,x+(s==='e'?.031:-.031),2,z,w,h,s);
  block(x,z,.16,.16,.265)
 }

 // The entrance to the sloping forecourt cuts between two planted islands.
 // Make the curb follow the grade at both faces, including the rounded end.
 function island(left,right,front,back,r){
  const points=[];
  for(const [x,z,start] of [[right-r,front-r,0],[left+r,front-r,1],[left+r,back+r,2],[right-r,back+r,3]]){
   for(let i=0;i<=7;i++){
    const a=(start+i/7)*Math.PI/2;
    points.push((w,h)=>[x+(r-w)*Math.cos(a),h,z+(r-w)*Math.sin(a)])
   }
  }
  const cx=(left+right)/2,cz=(front+back)/2;
  for(let i=0;i<points.length;i++){
   const p=points[i],q=points[(i+1)%points.length];
   face(0x8b8884,granite,p(0,-.141),q(0,-.141),q(0,.139),p(0,.139));
   face(0xbcb7a9,granite,p(0,.139),q(0,.139),q(.116,.139),p(.116,.139));
   face(0x786040,litter,[cx,.132,cz],q(.116,.127),p(.116,.127))
  }
  block(cx,cz,right-left-r*.64,front-back-r*.31,.285,.3)
 }
 group('28 三教室外/上坡入口 · 圆角树池和石质收边');
 island(-163.52,-151.38,-3.974,-6.804,.967);
 island(-140.41,-117.51,-4.197,-5.713,.564);
 api.planting(true);
 tree(-153.56,-4.95,15.24,4.88,0);
 tree(-161.949,-5.526,12.606,4.254,0);
 api.planting(false);
 // Photographs 03–07. The charging line stays to the west of the junction.
 group('15 交通/三教北路 · 充电桩、线缆和机柜');
 for(let j=0;j<4;j++){
  const x=-151.471-2.676*j,z=-7.117;
  flat(cream,paint,x-1.236,-.012,-9.301,.063,4.93);
  box(0x99938b,worn,x,-.041,z,.455,.173,.463);
  box(0x313235,metal,x,.125,z,.111,.894,.105);
  box(0x23282b,frame,x,1.009,z,.199,.376,.184);
  box(0x55929d,metal,x,1.119,z+.095,.144,.111,.016);
  block(x,z,.48,.49,.33);
  cable([[x,1.031,z],[x+.184,.968,z],[x+.244,.253,z],[x+.181,.23,z-.06],[x+.132,.36,z-.123],[x+.14,.884,z-.106],[x+.048,1.009,z-.081]]);
 }
 // Photo 04 places the cabinet behind the kerb, beside the first tree.
 // Keep the folded sheet level on the inclined apron.
 const px=-155.42,pz=-5.844;
 group('15 交通/三教北路 · 机柜@'+px+','+pz);
 const part=(c,k,x,y,z,w,h,d)=>box(c,k,px+x*.774,y*.925,pz+z*.79,w*.774,h*.925,d*.79);
 part(0x998f80,worn,0,-.16,0,1.223,.558,.786);
 part(0x7d776f,granite,0,.398,0,1.228,.036,.791);
 part(0x575c5e,frame,0,.431,0,1.074,1.082,.646);
 for(const s of [-1,1]){
  part(0x949998,metal,s*.53,.442,0,.035,1.054,.644);
  part(0x9ba0a1,metal,s*.261,.453,.325,.507,1.035,.046);
  for(const y of [.572,1.319])part(0x767b7c,metal,s*.499,y,.357,.021,.096,.027);
  for(let i=0;i<7;i++){
   const y=.566+i*.042;
   part(0x414546,frame,s*.551,y,-.055,.012,.017,.331);
   part(0x939695,metal,s*.562,y+.012,-.055,.028,.015,.354)
  }
 }
 part(iron,frame,-.065,.955,.354,.054,.136,.021);
 part(nickel,metal,-.066,.972,.369,.021,.094,.023);
 part(0x969a99,metal,0,.451,-.321,1.078,1.045,.043);
 part(0x484b4b,frame,0,1.486,0,1.157,.041,.716);
 part(0x76797b,metal,0,1.523,0,1.168,.036,.729);
 block(px,pz,.947,.621,.45);
 // Continuous asphalt through the apron. Preserve the drain at the curb.
 group('28 三教室外/北路井篦及落叶带');
 drain(-154.04,-2.892,-.119);
 for(let i=0;i<35;i++)shrub(-139.7+.627*i,.129,-4.991+.18*Math.sin(i),1.28+rand()*.787);
 for(let j=0;j<7;j++){
  const x=-159.11+6.77*j;
  flat(0x674a36,litter,x,.033,4.645,6.72,1.107)
 }
 group('23 冬季/三教北路残雪');
 for(let j=0;j<58;j++){
  const x=-160+rand()*40;
  snow(x,.131,4.652+rand()*.682-.29,.52+rand()*1.15,.22+.48*rand())
 }
 for(let j=0;j<45;j++){
  const x=-162.37+j*.223,z=-6.033+rand()*1.594;
  snow(x,.133,z,x< -156.2?.817:.347,x< -156.2?.642:.243)
 }
 for(let i=0;i<12;i++)snow(-157.38+i*.347,.136,-5.16+rand()*.878,.51,.624);
 // Open soil under the old trees. The pruned shrubs stand beside the
 // classroom plinth, clear of the stair landing and the walking strip.
 const saved=seed;
 for(const [x,z,h] of [[-155.28,10.66,1.5],[-153.86,10.77,1.29],[-145.58,10.36,1.62],[-130.18,12.65,1.24]]){
  for(let j=0;j<3;j++)shrub(x+rand()*.41-.2,.025,z+rand()*.27,h*(.8+.23*rand()))
 }
 seed=saved;
 // Photograph 08. Leave the full middle of the access walk open.
 group('15 交通/工院东门 · 黑黄路锥');
 for(const [x,z] of [[-76.47,-56.98],[-77.11,-63.163]]){
  post(iron,frame,x,-.03,z,.175,.042,.173,8);
  for(let j=0;j<7;j++)post(j%2?0xe7b525:0x363430,plain,x,.008+j*.075,z,.121-j*.012,.075,.109-j*.012);
  block(x,z,.27,.27,.32)
 }
 informationHall(api,tools,layout);
 serviceCourt(tools,shrub,snow);
 decemberRoute(api,tools,layout,shrub,snow);
 plazaAndRoad(tools,api,layout,{shrub,snow,bollard,drain,postSign,rand});
}

function plazaAndRoad(tools,api,layout,details){
 const {box,block,face,flat,tube,post,tree,panel,K,group}=tools;
 const {shrub,snow,bollard,drain,postSign,rand}=details;
 const {stone,metal,plain,granite,litter,paint}=K;
 const steel=0xb3b8bb,iron=0x363a41,cream=0xe4dfd2;
 // Fallen blades lie just above the bed and have a folded, curled rim.
 // This stream must not change the surveyed tree or snow distribution.
 let state=174198;
 const scatter=()=>((state=Math.imul(1664525,state)+1013904223)>>>0)/4294967296;
 function fallen(x,y,z,count,w,d){
  const colors=[0x74563b,0x6a543d,0x917457,0x917968,0x534432,0x9c7950,0xb49064];
  for(let i=0;i<count;i++){
   const X=x+(scatter()-.5)*w,Z=z+(scatter()-.5)*d,Y=y+scatter()*.011;
   const a=scatter()*6.283,r=.029+.052*scatter(),b=r*(.34+.44*scatter());
   const pt=(u,v,h)=>[X+Math.cos(a)*u*r+Math.sin(a)*v*b,Y+h,Z+Math.sin(a)*u*r-Math.cos(a)*v*b];
   const c=colors[Math.floor(scatter()*colors.length)];
   for(const s of [-1,1])face(c,plain,pt(-1,0,.003),pt(-.36,s,.009),pt(.54,s*.71,r*.215),pt(1,0,.002))
  }
 }
 // 01 and 16. Two exposed risers, a yellow bottom edge and a continuous
 // parking landing. Every cap is a separate slab with a projecting nose.
 group('28 公三南路/沿街花岗岩台阶与停车平台');
 const {start,end,levels,depth,north,plateau}=terrace,kerb=x=>stepEdge(x)-1.447;
 layout.pads.push([DX(start),DZ(north),DX(end),DZ(56.04),'pave']);
 const edge=(x,d,y)=>[x,y,stepEdge(x)-d];
 for(let j=0;j<56;j++){
  const a=start+j*.908,b=a+.908;
  for(let i=0;i<3;i++){
   const d=i*depth,y=levels[i],u=i?levels[i-1]-.013:-.162;
   const cap=j%5===1?0xb3afa7:j%3===1?0x9d9993:0xaba59b;
   const slab=(c,k,n,s,h)=>face(c,k,edge(a,n,h),edge(b,n,h),edge(b,s,h),edge(a,s,h));
   const riser=(c,k,n,h,H)=>face(c,k,edge(a,n,h),edge(b,n,h),edge(b,n,H),edge(a,n,H));
   riser(i?0x928d85:0xcb8b31,i?K.riser:plain,d+.014,u,y-.024);
   riser(i?cap:0xe59c31,granite,d,y-.024,y);
   slab(i?cap:0xe3a039,i?granite:plain,d,d+.133,y);
   slab(cap,granite,d+.133,d+depth+.014,y);
   face(0x716e67,plain,edge(a,d,y+.001),edge(a+.004,d,y+.001),edge(a+.004,d+depth,y+.001),edge(a,d+depth,y+.001));
   if(!j||j===55){
    const x=j?b:a;
    face(cap,granite,edge(x,d,u),edge(x,d+depth,u),edge(x,d+depth,y),edge(x,d,y))
   }
  }
  const n=levels[2],tile=0x9c958a;
  face(tile,K.pave,edge(a,3*depth,n),edge(b,3*depth,n),[b,n,plateau],[a,n,plateau]);
  face(tile,K.pave,[a,n,plateau],[b,n,plateau],[b,0,north],[a,0,north]);
  if(j===0||j===55){
   const x=j?b:a;
   face(tile,stone,edge(x,3*depth,-.124),edge(x,3*depth,n),[x,n,plateau],[x,-.124,plateau]);
   face(tile,stone,[x,-.124,plateau],[x,n,plateau],[x,0,north],[x,-.124,north])
  }
 }
 group('28 公三南路/反光栏和导览牌');
 for(let j=2;j<28;j++){
  const x=start+.908+1.816*j,z=kerb(x);
  box(steel,metal,x,.32,z,.057,.918,.059);
  box(0x7f8387,metal,x,.326,z,.145,.038,.133);
  const p=(u,y,d=0)=>[x+u,y+.295,kerb(x+u)+d];
  for(const h of [.773,.937])tube(steel,metal,p(-.911,h),p(.911,h),.022,.022,5);
  for(let i=0;i<10;i++){
   const u=-.909+i*.1818;
   face(i%2?0xc74338:0xf5f4e7,plain,p(u,.778),p(u+.1818,.778),p(u+.278,.929),p(u+.097,.929))
  }
  block(x,z,1.816,.122,.21);
 }
 for(let j=0;j<10;j++){
  const x=80.728+5.143*j,z=kerb(x)-.506;
  flat(0x766253,litter,x,.334,z,.854,.774);
  tree(x,z,(j?1:.798)*(10.51+2.625*rand()),3.735+rand()*.884,0)
 }
 for(const x of [81.446,113.093,124.586]){
  const z=stepEdge(x)-.735;
  post(steel,metal,x,.024,z,.083,6.375,.057);
  box(0xb3aea7,granite,x,.016,z,.566,.34,1.216);
  box(0xd2d0c9,metal,x,.356,z,.287,.022,.265);
  for(const s of [-1,1])for(const t of [-1,1])post(iron,metal,x+s*.111,.378,z+t*.099,.014,.028);
  tube(steel,metal,[x,6.23,z],[x,6.65,z+1.753],.054,.033);
  box(iron,metal,x,6.611,z+1.725,.384,.095,.854);
  if(x!==81.446)for(const d of [-1,1]){
   const b=z+d*.39;
   box(0xbc5546,metal,x,2.077,b,.053,2.035,.652);
   panel(0xac4737,d<0?K.flagA:K.flagB,x-.031,2.077,b,.649,2.031,'w');
   panel(0xac4737,d<0?K.flagB:K.flagA,x+.031,2.077,b,.649,2.031,'e')
  }
  block(x,z,.566,1.216,.48)
 }
 // Back of the supplementary road sign seen above the first light base.
 box(0xa5a6a2,metal,81.54,2.316,stepEdge(81.446)-.735,.048,.66,.722);
 for(const h of [2.43,2.849])box(0x7d8083,metal,81.488,h,stepEdge(81.446)-.735,.074,.04,.62);
 postSign(88.23,stepEdge(88.23)-.914,K.slow,.551,.791);
 // A two-sided wayfinding pylon viewed from the southwest.
 const x=79.209,z=kerb(x)-.846;
 box(0x8a8f8f,metal,x,.326,z,.194,2.49,1.292);
 box(0xb9a078,stone,x,.362,z+.555,.223,2.45,.193);
 box(0xd8d4c8,stone,x,.326,z,.247,.112,1.307);
 panel(0x535e60,K.directory,x-.115,.446,z,1.273,2.334,'w');
 panel(0x535e60,K.directory,x+.115,.446,z,1.273,2.334,'e');
 block(x,z,.272,1.307,.383);
 group('15 交通/公寓南路 · 减速带');
 for(const x of [93.29,142.3]){
  const z=southRoad(x);
  for(let i=0;i<20;i++){
   const b=z+(i-9.5)*.356;
   box(0x333234,plain,x,-.125,b,.326,.044,.35);
   box(0x3c3c40,plain,x,-.087,b,.237,.022,.35);
   flat(0xd3a552,paint,x,-.064,b,.159,.178)
  }
 }
 group('15 交通/图书馆南路 · 石鼓、排水口与斑马线');
 bollard(71.918,52.318,-.12);bollard(69.737,52.318,-.12);
 drain(72.759,53.844,-.116);
 // Traffic sign on the rounded corner. Its foot is set back from the
 // yellow kerb and the mounting plate follows the level pavement.
 const cornerX=75.21,cornerZ=55.078;
 post(steel,metal,cornerX,.024,cornerZ,.063,3.46,.046);
 post(0xacaca5,metal,cornerX,.02,cornerZ,.142,.026,.142,16);
 post(0xd2d1cb,metal,cornerX,.046,cornerZ,.098,.212,.074,16);
 for(const s of [-1,1])for(const t of [-1,1])post(iron,metal,cornerX+s*.079,.042,cornerZ+t*.079,.016,.027);
 box(0x878f95,metal,cornerX-.086,2.774,cornerZ,.051,.707,.537);
 panel(0x284970,K.slow,cornerX-.118,2.79,cornerZ,.517,.677,'w');
 block(cornerX,cornerZ,.252,.252,.267);
 for(const x of [57.053,62.795,65.98]){
  tree(x,49.776,10.84,3.04,1)
 }
 group('08 景观/南路树池、灯旗与观赏草');
 for(let j=0;j<19;j++){
  const x=j===12?24.58:j===14?40.54:-43.862+5.973*j,z=54.94;
  if(Math.abs(x-43)<1.03||Math.abs(x-22.5)<1.8||Math.abs(x-46)<1.4||Math.abs(x-58)<1)continue;
  flat(0x71675c,litter,x,.033,z,1.247,1.218);
  for(const t of [-1,1]){
   box(0xb2b0a8,granite,x+t*.649,.018,z,.068,.046,1.367);
   box(0xacada6,granite,x,.018,z+t*.641,1.229,.048,.066)
  }
  tree(x,z,9.758+rand()*2.798,3.025+rand()*.921,0)
 }
 for(const x of [9.52,32.98,50.22]){
  post(iron,metal,x,.022,44.025,.076,2.822,.05);
  post(0x7d807c,metal,x,2.833,44.025,.126,.368,.132);
  post(iron,metal,x,3.183,44.025,.296,.076,.082,18);
  block(x,44.025,.186,.176,.29)
 }
 for(const [x,z] of [[24.21,47.792],[36.28,47.204],[47.77,47.204]]){
  flat(0x9c765d,litter,x,.036,z,1.457,6.765);
  api.planter(DX(x),DZ(z),.731,5.383,.523)
 }
 group('23 冬季/求是园 · 覆叶与残雪');
 for(const x of [12.35,25.4,42.98,47.6,59.74]){
  flat(0x807055,litter,x,.188,47.11,1.445,6.503);
  for(let j=0;j<10;j++)snow(x+rand()*.832-.48,.191,44.427+j*.621,.732,.959)
 }
 // Layered beds between the path, seats and the three reading walls.
 group('08 景观/图书馆南广场 · 低篱、铺叶地被与树干');
 for(const [x,z,w,d] of [[44.355,48.601,2.773,8.673],[52.973,48.242,2.093,8.33],[55.32,47.389,1.46,9.133],[15.93,46.928,2.155,9.128]]){
  flat(0x946949,litter,x,.189,z,w,d);
  for(let j=0;j<4;j++){
   const u=x+rand()*.581-.23,v=z+(j-1.47)*d*.237;
   for(let i=0;i<4;i++)shrub(u+(rand()-.5)*.61,.189,v+rand()*.322,.106+rand()*.086)
  }
  tree(x,z+.818,10.39,2.54,1);
  tree(x+.114,z-2.504,9.17,2.43,1)
 }
 api.planter(DX(51.43),DZ(48.31),.917,6.652,.582);
 api.planter(DX(56.62),DZ(49.26),.983,4.53,.466);
 group('23 冬季/求是园 · 绿篱下残雪');
 for(const [x,z,w,d] of [[44.355,48.601,2.72,8.63],[52.973,48.242,2.07,8.28],[55.32,47.389,1.42,9.1],[15.93,46.928,2.12,9.06]]){
  fallen(x,.196,z,Math.round(w*d*52),w,d)
 }
 for(let j=0;j<24;j++){
  const x=[43.83,52.707,55.142][j%3];
  snow(x+rand()*.697,.193,45+7*rand(),.238+.58*rand(),.346+.963*rand())
 }
 // 09. Stone drums on the west edge of the paved car park, with gaps for crossings.
 group('28 主路/车场接坡和车位划线');
 layout.pads.push([DX(-49.7),DZ(66.68),DX(-19.93),DZ(141),'pave']);
 for(let j=0;j<16;j++){
  const z=67.1+j*4.61;
  flat(0x99978e,K.pave,-38.82,.022,z,20.94,4.611);
  if(j>6&&j<15){
   flat(0xd6d4c9,paint,-36.391,.051,z,19.94,.146);
   flat(0xd1d1c3,paint,-46.005,.051,z,.123,1.14)
  }
 }
 group('15 交通/主路停车区 · 石鼓和限速牌');
 for(let j=0;j<29;j++){
  const z=68.682+j*2.35;
  if(Math.abs(z-118.9)<4||Math.abs(z-79.4)<2)continue;
  bollard(-48.936,z,.023)
 }
 for(let i=0;i<13;i++){
  const x=-42.58+2.78*i;
  flat(cream,plain,x,.041,89.669,.071,5.328);
 }
 for(let i=0;i<7;i++){
  const z=83.381+i*7.59;
  if(Math.abs(z-109.2)<5.8)continue;
  tree(-62.347,z,12.411+i%3,4.26,0)
 }
 tree(-61.687,102.06,16.661,5.72,0);
 const limitZ=88.72;
 post(0xe1e1d9,metal,-61.46,-.122,limitZ,.061,4.59,.047);
 box(steel,metal,-59.31,4.528,limitZ,4.376,.056,.068);
 box(0x155478,metal,-58.473,3.557,limitZ,2.86,1.119,.122);
 api.sign('行人和非机动车',DX(-58.981),4.123,DZ(limitZ+.082),1.657,.242,'s','#ffffff');
 for(const [r,c,d] of [[.401,0xab2827,.143],[.34,cream,.161]])tube(c,plain,[-57.566,4.119,limitZ+.123],[-57.566,4.119,limitZ+d],r,r,32,true);
 api.sign('15',DX(-57.566),4.12,DZ(limitZ+.182),.386,.305,'s','#171b1a');
 block(-61.46,limitZ,.167,.167,.281);
 // A close crop with no unique landmark. Place it in the planted strip
 // across from the arena, based on the route, without implying a survey fix.
 group('08 景观/主路东缘 · 宿根花圃');
 const px=-45.821,pz=212.279;
 box(0xb6afa9,granite,px,-.126,pz,5.069,.187,8.82);
 box(0x77644f,litter,px,.061,pz,4.883,.025,8.67);
 block(px,pz,5.069,8.82,.29,.23);
 // Dormant canes are woody at the base, with staggered side shoots,
 // a few seed heads and bare patches where the snow has thawed at the root.
 function clump(x,z,h,n){
  for(let j=0;j<n;j++){
   let a=scatter()*6.283,v=[x,.086,z];
   const lean=h*(.093+.454*scatter()),rise=h*(.59+.58*scatter());
   for(let k=1;k<=4;k++){
    a+=(scatter()-.5)*.839;
    const t=k/4,col=j%3?0x514634:0x6c6044;
    const q=[v[0]+lean*Math.cos(a)*.25,.086+rise*t,v[2]+lean*Math.sin(a)*.25];
    const r=(.019-.012*t)*h;
    tube(col,plain,v,q,r,r*.71,3);
    if(k>=2){
     const b=a+(k%2?1:-1)*1.31,l=h*(.117+scatter()*.224);
     const tip=[q[0]+Math.cos(b)*l,q[1]+l*.46,q[2]+Math.sin(b)*l];
     tube(col,plain,q,tip,r*.68,r*.19,3);
     if(scatter()<.26)tube(0x765035,plain,tip,[tip[0]+.004,tip[1]+.016,tip[2]-.008],.009,.004,5,true)
    }
    v=q
   }
  }
 }
 for(let i=0;i<6;i++)for(let j=0;j<10;j++){
  const x=px-2.04+i*.76+rand()*.42,z=pz-3.89+j*.824+rand()*.32;
  clump(x,z,.322+rand()*.412,7);
  fallen(x,.193,z,26,.387,.431)
 }
 group('23 冬季/主路花圃 · 残雪和枯茎');
 for(let i=0;i<107;i++)clump(px-2.376+rand()*.543,pz-2.71+rand()*5.11,.443+rand()*.44,5);
 fallen(px,.177,pz,945,4.46,8.23);
 // One continuous snow surface sinks below the mulch near the perimeter
 // and in the small thawed hollows between stems.
 let row;
 for(let j=0;j<=92;j++){
  const next=[];
  for(let i=0;i<=54;i++){
   const x=px+(i/54-.5)*4.86,z=pz+(j/92-.5)*8.61;
   const bank=Math.min(1,i*.36,(54-i)*.36,j*.4,(92-j)*.4);
   const ripple=.027*Math.sin(i*.875+j*.391)+.019*Math.cos(j*.716-i*.396);
   const hollow=Math.sin(i*.38)*Math.cos(j*.294)+.39*Math.sin(i*.935-j*.722);
   const y=.069+bank*(.135+.53*ripple-.062*Math.max(0,hollow)+.016*(scatter()-.5));
   next.push([x,y,z]);
   if(!i||!j)continue;
   face(0xd9d8d4,K.thaw,row[i-1],next[i-1],next[i]);
   face(0xd9d8d4,K.thaw,row[i-1],next[i],row[i])
  }
  row=next
 }
}
