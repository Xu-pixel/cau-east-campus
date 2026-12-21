import {DX,DZ} from './survey.mjs';

// Three continuous pans, Dec 15. Building and site details stay in world
// coordinates across the cuts. Only the remnant snow uses a season layer.
export function decemberRoute(api,t,layout,shrub,snow){
 const {K,group,box,flat,face,panel,post,tube,block,tree}=t;
 const {metal,stone,glass,frame,granite,marble,steel,window,plain}=K;
 const graphite=0x404b51,pale=0xbdbfb9,silver=0x999d9c;
 let seed=281033;
 const r=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 // 08:33, from the SE bend. The roof lights and grilles behind the net
 // belong to the low hall in front of the west-side grandstand.
 group('12 附馆/东侧高窗与场边检修门');
 // Gable facing the south-east bend. Leave the existing clerestory
 // glazing clear and cap each standing seam with a shallow drip.
 const edgeX=90.38,northZ=79.34,step=4.398,depth=step*12;
 const ridge=z=>11.757-.117*Math.abs(z-northZ-depth/2);
 for(let i=0;i<12;i++){
  const a=northZ+i*step,b=a+step;
  const p=(z,x)=>[x,ridge(z)+.014*(x-edgeX),z];
  face(0x596266,K.zinc,p(a,edgeX+.51),p(b,edgeX+.51),p(b,77.14),p(a,77.14));
  face(0x494d51,frame,[edgeX,8.45,a],[edgeX,8.45,b],p(b,edgeX),p(a,edgeX));
  tube(0x3d3e3c,metal,p(a,edgeX+.52),p(b,edgeX+.52),.132,.132,6);
  for(let j=0;j<5;j++){
   const z=a+step*j/5;
   tube(silver,metal,p(z,edgeX+.51),p(z,77.14),.027,.027,5);
   const q=z+step/10;
   panel(0x434a50,window,edgeX+.022,8.422,q,step/5-.071,ridge(q)-8.608,'e')
  }
 }
 const mid=northZ+depth*.5;
 for(const z of [northZ,northZ+depth]){
  const cap=(x,y)=>[x,y,z];
  face(0x777875,metal,cap(77.14,8.33),cap(edgeX,8.33),cap(edgeX,ridge(z)),cap(77.14,ridge(z)-.185));
  tube(graphite,metal,cap(77.14,ridge(z)-.185),cap(edgeX+.5,ridge(z)),.104,.104,6)
 }
 box(0x787571,K.plaster,87.55,-.114,mid,5.62,8.582,depth);
 for(let j=0;j<12;j++){
  const z=northZ+(j+.5)*step;
  box(graphite,frame,edgeX+.03,4.061,z,.164,4.436,4.355);
  for(let i=-2;i<=2;i++)panel(0x435561,window,edgeX+.12,4.173,z+i*.849,.792,4.251,'e');
  for(const h of [4.136,6.187,8.412])box(0x858681,metal,edgeX+.164,h,z,.084,.079,4.386);
  box(0x747576,metal,edgeX+.132,.002,z+step*.5,.361,ridge(z+step*.5)-.128,.166);
  if(j===4||j===10){
   for(let s of [-1,1]){
    box(0x465258,metal,edgeX+.045,-.013,z+s*.586,.172,2.662,1.118);
    panel(0x4e6470,window,edgeX+.145,.428,z+s*.586,.94,2.11,'e')
   }
  }
 }
 block(87.653,mid,5.991,depth,.77);
 layout.buildings.push([DX(84.86),DZ(northZ),DX(edgeX+.3),DZ(northZ+depth),1]);
 group('23 冬季/东操场 · 草皮覆雪与散雪堆');
 for(let i=0;i<74;i++){
  const x=125+55*r(),z=109+89*r();
  const h=.157+Math.pow(r(),2)*1.12;
  const w=.535+1.615*r();
  // Irregular mesh clusters, with buried bases so there are no open edges.
  for(let j=0;j<3;j++)api.oval(0xdfe3e6,K.snow,DX(x+r()*w*.537),.001,DZ(z+r()*w*.39),
   w*(.366+.51*r()),h*(.391+.689*r()),w*(.341+.371*r()),9,5,.185);
  snow(x,.028,z,w*1.651,w*.918);
  for(let t=0;t<4;t++){
   const a=i*2.372+t*1.418,q=.942+.643*Math.sin(13*a);
   snow(x+Math.cos(a)*w*q,.014,z+Math.sin(a)*w*.813,.33+.182*Math.sin(a),.173+.09*Math.cos(a))
  }
 }
 // 08:48, lab, north street and the covered utility strip on its south side.
 group('20 北街/实验室 · 钢窗节点、屋檐和外置落水管');
 for(let j=0;j<6;j++){
  const z=-179.469+j*5.101;
  box(0xcab396,stone,-111.673,2.159,z,.26,8.667,.155);
  for(const y of [2.36,7.262,10.576]){
   box(silver,metal,-111.589,y,z,.217,.057,.617)
  }
 }
 for(const z of [-179.446,-154.213]){
  post(pale,metal,-111.54,-.06,z,.072,13.537);
  for(let j=0;j<7;j++)post(graphite,metal,-111.54,.441+j*1.866,z,.087,.047);
  block(-111.57,z,.23,.24,.21)
 }
 for(let j=0;j<2;j++){
  const z=-170.818-j*2.66;
  box(0x645743,frame,-111.572,.039,z,.127,1.207,2.516);
  for(let i=0;i<9;i++)box(0x8e8172,metal,-111.446,.103+i*.117,z,.128,.065,2.401)
 }
 for(let x of [-86.62,-104.47]){
  const z=-152.91;
  post(0xb0b6b9,plain,x,.034,z,.091,6.23,.058);
  post(0x7a8282,metal,x,6.261,z,.069,.113);
  post(0xb9bfba,metal,x,.029,z,.153,.275);
  let prev=[x,5.118,z];
  for(let i=1;i<=7;i++){
   const s=i/7,next=[x,5.118+.56*s*(2.-s),z+1.729*s];
   tube(pale,metal,prev,next,.037,.037,6);prev=next
  }
  tube(silver,metal,[x,5.566,z],[x,5.678,z+1.443],.021,.021,5);
  box(graphite,metal,x,5.617,z+1.871,.331,.133,.782);
  box(0xd5d4c9,metal,x,5.594,z+1.871,.295,.026,.706);
  block(x,z,.275,.275,.31)
 }
 group('23 冬季/实验室前雪地');
 // Follow each change of grade. One large coplanar quad would cut through
 // the lawn at the north street's cross slope.
 for(let i=0;i<24;i++){
  const n=-177.076+i*.989;
  flat(0xe4e6ed,K.thaw,-86.124,.138,n+.495,44.182,.994)
 }
 for(let j=0;j<56;j++)snow(-107.88+43.208*r(),.091,-153.632-r()*.699,1.318,.619);
 // Tips of straw and irregular melt pockets near the walkway. Draw each
 // patch on a single short strip so it follows the existing ground grade.
 let grassSeed=94701;
 const jitter=()=>((grassSeed=(Math.imul(1664525,grassSeed)+1013904223)>>>0)/4294967296);
 for(let i=0;i<1817;i++){
  const x=-107.55+42.4*jitter();
  const z=-153.54-21.93*jitter();
  const w=.017+.143*jitter();
  const c=i%3?0x87795c:0x555644;
  for(let n=0;n<3;n++){
   const a=i*2.714+n*1.568,si=Math.sin(a)*w,co=Math.cos(a)*w;
   const pt=(u,v,h)=>[x+co*u+si*v,h,z+si*u-co*v];
   face(c,plain,pt(-.44,0,.145),pt(.09,.27,.151),pt(1.,-.13,.15),pt(.21,-.31,.149));
   face(0x938368,plain,pt(0,0,.147),pt(.27,.03,.147),pt(.53,.21,.187))
  }
 }
 // The auditorium is modelled with the connected CIEE elevation.
 group('20 北街/工院北墙 · 弧形雨棚及散热机架');
 const edge=-116.804;
 for(let i=0;i<11;i++){
  const x=-119.72+i*3.247;
  box(0x706b65,granite,x,-.131,edge-1.603,3.258,.992,2.633);
  for(const y of [.267,.537,.814])box(0x504f48,frame,x,y,edge-2.923,3.242,.027,.021);
  box(0x767562,plain,x,.839,edge-2.84,3.238,1.694,.167);
  post(silver,metal,x-1.603,.517,edge-2.953,.048,2.107);
  box(0x535952,frame,x,2.517,edge-2.957,3.255,.058,.072);
  for(let j=0;j<8;j++){
   const p=(s,a)=>[x+s*1.625,2.55+1.36*Math.sin(a*Math.PI/16),edge-1.594-1.364*Math.cos(a*Math.PI/16)];
   face(0x8d8f82,plain,p(-1,j),p(1,j),p(1,j+1),p(-1,j+1));
   tube(0x656a65,metal,p(-1,j),p(-1,j+1),.031,.031,5);
   if(i===10){
    tube(0x737676,metal,p(1,j),p(1,j+1),.043,.043,6);
    face(0x858476,plain,p(1,j),p(1,j+1),[x+1.625,2.55,edge-1.594])
   }
  }
  if(i%2===1)for(let j=0;j<5;j++){
   const y=4.331+3.748*j;
   box(0xb4b6b5,metal,x,y,-117.229,1.043,.707,.672);
   panel(0xc4c3c1,K.grille,x,y+.017,-117.575,.992,.672,'n')
  }
 }
 block(-103.486,edge-1.57,35.72,2.753,.67);
 group('20 北街/工院北墙 · 值班亭、折叠门与路牌');
 const gx=-78.61,gz=-119.49;
 box(0x787874,frame,gx,-.08,gz,1.81,2.853,1.59);
 box(silver,metal,gx,2.743,gz,2.082,.131,1.872);
 for(const s of [-1,1]){
  const x=gx+.433*s;
  panel(0x53636b,window,x,1.145,gz-.802,.813,1.199,'n');
  panel(0xb2b2ad,plain,x,1.393,gz-.812,.448,.308,'n');
  box(0x99998f,metal,x,.028,gz-.803,.83,1.078,.042)
 }
 block(gx,gz,1.855,1.643,.41);
 for(let i=0;i<46;i++){
  const x=-85.66+.133*i;
  box(0xa7aaa6,metal,x,.051,-119.71,.026,2.67-.047*(i%2),.027);
  if(i%2===0)box(0x787b75,metal,x+.057,.003,-119.71,.261,1.074,.074)
 }
 for(const y of [.049,1.073,2.376])box(0x5e625e,metal,-82.63,y,-119.71,6.06,.048,.065);
 block(-82.63,-119.71,6.06,.139,.372);
 for(const x of [-73.43,-64.09]){
  const z=x< -72?-126.735:-137.151;
  post(pale,metal,x,-.069,z,.048,2.481,.042);
  box(graphite,frame,x,1.145,z,.095,1.33,.751);
  panel(x< -72?0x949490:0x317856,plain,x-.057,1.184,z,.668,1.246,'w');
  for(let i=0;i<4;i++)panel(x< -72?0x797b78:0xc8d3c8,plain,x-.062,1.357+.184*i,z,.24+.063*i,.021,'w');
  block(x,z,.158,.267,.219)
 }
 group('23 冬季/工院北墙 · 树下残雪');
 for(let i=0;i<115;i++){
  const x=-118.18+(i*2.617)%47.29;
  snow(x,.049,-134.231+2.476*Math.sin(i*4.137),.627+.582*Math.cos(i*11.39),.631+.39*Math.sin(i))
 }
 // Leafless shoots are grouped along the snow, leaving the parking aisle clear.
 for(let i=0;i<94;i++){
  const x=-118.04+i*.538,z=-133.56+1.311*Math.sin(i*1.91);
  for(let j=0;j<5;j++){
   const a=i*2.17+j*1.931,h=.47+.917*(.5+.5*Math.cos(a*5.313));
   const pt=(t,s)=>[x+Math.cos(a)*t*.476+s,t*h-.115,z+Math.sin(a)*t*.574];
   tube(0x574a39,plain,pt(0,0),pt(1.,.025),.016,.006,4);
   tube(0x614d3d,plain,pt(.53,.014),pt(.89,-.176),.009,.003,4)
  }
 }
 group('20 北街/工院北墙 · 沿路树列');
 for(let i=0;i<6;i++)tree(-118.167+i*6.86,-128.464,(i>=4?8.12:12.312)+r()*2.287,3.911+r(),0);
 // 12:20, station roof and light rail at the playing fields. Keep the gap
 // between the two courts open. Mesh uses a world-space woven cutout.
 group('16 校园设施/体育馆南 · 照明塔和球场围网');
 // First stretch of the west access lane, with a narrow tree strip.
 flat(0x565758,K.road,.285,-.022,288.74,7.38,68.21);
 layout.pads.push([DX(-3.51),DZ(253.68),DX(3.971),DZ(322.85),'pave']);
 for(let s of [-1,1]){
  box(0xaba69d,stone,.285+s*3.758,-.065,288.75,.153,.126,68.25);
  for(let j=0;j<11;j++)flat(0xece9e2,plain,.285+s*3.402,-.014,258+j*5.881,.09,5.797)
 }
 const fence=(x,z,X,Z)=>{
  const count=Math.ceil(Math.hypot(X-x,Z-z)/3.19);
  const p=(i,y)=>[x+(X-x)*i/count,y,z+(Z-z)*i/count];
  for(let j=0;j<=count;j++){
   const [a,,b]=p(j,0);
   post(0x454847,metal,a,-.146,b,.067,5.013,.055,9);
   if(j===count)continue;
   face(0x373d3a,K.chain,p(j,.036),p(j+1,.036),p(j+1,4.753),p(j,4.753));
   for(let h of [.111,4.749])tube(graphite,metal,p(j,h),p(j+1,h),.04,.04,6)
  }
  block((x+X)/2,(z+Z)/2,Math.abs(X-x)+.121,Math.abs(Z-z)+.121,.28)
 };
 for(let [l,right] of [[6,71.62],[84.88,157.56]]){
  const n=264.36;
  fence(l,n,right-4.221,n);fence(right-2.311,n,right,n);
  fence(l,n,l,n+38);fence(right,n,right,n+38);
  for(let x=l+2;x<right;x+=14.636){
   const corner=x===8,X=corner?9.347:x,H=corner?9.97:12.898;
   post(graphite,metal,X,-.148,n+.491,.108,H+.548,.069);
   for(let j=-1;j<=1;j++){
    box(0x545b5f,metal,X+j*.511,H,n+.497,.481,.371,.284);
    panel(0xeeeeda,K.flood,X+j*.511,H+.065,n+.341,.426,.269,'n')
   }
  }
  if(l===6){
   // Paired fixtures and camera support beside the end post of the court.
   post(pale,metal,7.63,-.137,n-.19,.051,5.59,.046);
   tube(silver,metal,[7.63,4.47,n-.19],[6.12,4.47,n-.19],.038);
   box(graphite,metal,6.991,4.521,n-.19,.278,.201,.198);
   block(7.63,n-.19,.119,.125,.42);
   flat(0xaa6958,K.tartan,36.41,-.039,n+1.015,60.54,1.982)
  }
  for(let x=l+.41;x<right-5.31;x+=.77)shrub(x,-.094,n-.951,1.23+r()*.861);
  layout.pads.push([DX(right-4.221),DZ(254.4),DX(right-2.311),DZ(n+1),'pave']);
  flat(0xaaa39d,K.pave,right-3.266,-.027,259.481,1.907,10.37)
 }
 group('23 冬季/南球场围网边残雪');
 for(let i=0;i<74;i++)snow(6.818+i*.852,.031,263.118-r()*.841,.862+.53*Math.cos(i*3.037),.69);
 group('16 校园设施/南站台 · 树池、广场旗杆与路灯');
 function treeWell(x,z,w=2.77,d=2.28){
  // Real opening for the trunk and a continuous overhanging stone lip.
  for(const s of [-1,1]){
   box(0x999385,granite,x,-.191,z+s*(d/2-.12),w,.624,.24);
   box(0xbdb5a7,marble,x,.431,z+s*(d/2-.12),w+.124,.072,.351);
   box(0x999385,granite,x+s*(w/2-.12),-.191,z,.24,.624,d-.48);
   box(0xbdb5a7,marble,x+s*(w/2-.12),.431,z,.351,.072,d-.591)
  }
  flat(0x77563c,K.litter,x,.343,z,w-.427,d-.427);
  block(x,z,w+.12,d+.12,.53)
 }
 for(let x=-42.534;x<8.5;x+=8.106){
  // Keep the measured station platform and painted exit lane clear.
  if(x> -33&&x<5){r();continue}
  tree(x,243.914,10.336+r()*1.971,3.98,0);
  treeWell(x,243.914)
 }
 for(const x of [-18.67,-16.34,-14.01]){
  post(0x727778,steel,x,-.081,242.126,.112,13.77,.083,14);
  post(0x989893,metal,x,-.089,242.126,.186,.364,.176,12);
  block(x,242.126,.344,.344,.46)
 }
 for(let x of [-34.3,71.694,94.73]){
  post(graphite,steel,x,.013,243.65,.091,13.44,.078,12);
  for(let s of [-1,1])for(let t of [-1,1]){
   box(graphite,metal,x+s*.306,12.71+t*.214,243.61,.553,.368,.292);
   panel(0xe9eee8,K.flood,x+s*.306,12.754+t*.214,243.771,.485,.282,'s')
  }
  block(x,243.65,.26,.26,.44)
 }
 for(const [x,z] of [[-24.27,244.618],[-5.369,239.16]]){
  post(0xd4d6d1,metal,x,-.066,z,.092,9.65,.053,10);
  for(let s of [-1,1]){
   const X=x+s*.317;
   box(0x565e60,metal,X,9.054,z,.54,.379,.48);
   box(0xa3aca8,metal,X,9.394,z,.564,.118,.49);
   if(x< -20){
    box(0x7a3340,plain,x+s*.314,2.361,z,.52,1.736,.043);
    for(let j=0;j<5;j++)box(0xc09991,plain,x+s*.314,2.66+j*.208,z+.027,.109,.104,.018)
   }
  }
  block(x,z,.219,.219,.42)
 }
 for(const x of [-5.818,-3.801,2.465,4.225]){
  post(0xa3a29d,stone,x,-.06,246.128,.215,.472,.274,12);
  post(0xbfbbb0,stone,x,.412,246.128,.278,.158,.226,12);
  block(x,246.128,.535,.535,.45)
 }
 // Tall red end walls and projecting dormitory bays behind the mesh.
 group('25 校园/一号公寓 · 北向阳台与楼梯间');
 const dorm=388.545;
 for(let j=0;j<5;j++){
  const x=18.98+j*31.735;
  box(0xa04b39,K.brick,x,-1,dorm,7.124,56.329,2.695);
  block(x,dorm-.681,7.124,1.38,.24);
  box(pale,K.plaster,x,55.137,dorm,7.354,.611,3.036);
  for(let q=0;q<18;q++)panel(0x46576a,window,x+2.115,q*3.086+.843,dorm-1.388,1.185,1.939,'n')
 }
 for(let j=0;j<4;j++){
  const x=34.786+j*31.735;
  box(0x767374,frame,x,-.714,dorm,24.792,55.849,1.517);
  block(x,dorm-.681,24.78,1.386,.28);
  for(let q=0;q<18;q++){
   const y=q*3.083;
   box(0xd2c7b2,K.plaster,x,y,dorm-.758,24.784,.44,1.07);
   for(let i=0;i<8;i++){
    const a=x+(i-3.5)*3.086;
    panel(0x434e5c,window,a,y+.496,dorm-.829,2.752,2.567,'n');
    box(0xbeb6ad,metal,a,y+.463,dorm-1.191,2.936,.657,.126)
   }
  }
 }
 // The return at the west end is almost solid brick. The stair windows
 // belong to the narrow, recessed light-coloured spine between the walls.
 for(let i=0;i<18;i++){
  const y=i*3.087;
  box(0x984b3e,K.brick,24.263,y-.042,dorm-1.545,19.828,3.051,.42);
  box(0xcec4b7,K.plaster,24.263,y-.048,dorm-1.781,19.835,.067,.092);
  box(0xcac5bb,K.plaster,23.971,y,dorm-1.892,4.284,3.087,.399);
  panel(0x40515e,window,23.971,y+.637,dorm-2.103,3.218,1.738,'n');
  box(0xabadac,metal,23.971,y+1.25,dorm-2.153,3.225,.119,.077)
 }
 box(0x9d5148,K.brick,24.263,55.478,dorm-1.058,19.832,2.31,2.145);
 block(24.263,dorm-1.514,19.832,1.341,.36);
 for(let i=0;i<16;i++){
  const z=267.143+5.023*i;
  tree(-5.316,z,12.32+r()*2.119,4.765,0);
  if(i%3===0)tree(4.654,z+(i===0?5.65:0),10.112+r(),3.286,0)
 }
 for(let i=0;i<9;i++){
  const x=16.17+i*9.823;
  tree(x,245.525,10.36+r()*3.439,3.651,0);
  if(i<2)treeWell(x,245.525)
 }
 for(let i=0;i<12;i++)tree(41.64+6.198*i+(i===6?1.24:0),256.941+Math.sin(i*2.059)*.184,9.45+1.23*Math.cos(i*2.28),2.53,0);
 group('15 交通/体育馆南路 · 网格标线');
 // Clip the diagonal strokes against each side of the actual T junction.
 // The two pieces follow the different street heights at the transition.
 function hatch(l,r,n,s,y){
  for(let side of [-1,1])for(let a=l-(s-n);a<r;a+=1.923){
   const start=Math.max(0,l-a),end=Math.min(s-n,r-a);
   if(end<start+.18)continue;
   const strip=(u,w)=>[a+u+w,y+(side<0?.0007:0),side<0?s-u:n+u];
   face(0xb88c60,K.paint,strip(start,0),strip(start,.111),strip(end,.111),strip(end,0))
  }
 }
 hatch(-3.03,4.89,247.9,254.47,-.112);
 hatch(-3.044,3.562,254.779,265.29,-.011);
 // The yellow curb follows the straight edge of the existing road.
 for(let i=0;i<54;i++){
  const x=-32.1+i*1.115;
  box(0xe2a331,plain,x,-.121,247.524,1.107,.144,.204)
 }
 for(const z of [248.019,254.201])flat(0xe2dfcf,plain,4.79,-.114,z,55.73,.093);
 for(let i=0;i<8;i++){
  const z=248.226+i*.354;
  box(0x484744,frame,13.382,-.118,z,.438,.037,.35);
  for(const s of [-1,1])box(0xd5a449,plain,13.382+s*.112,-.079,z,.15,.009,.218)
 }
 for(let i=0;i<19;i++)flat(0xe8e6db,plain,33.627+i*4.826,-.112,254.086,4.798,.119)
}
