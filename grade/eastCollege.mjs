import {SX,SZ} from './survey.mjs';
import {waterHall,waterAxis} from './marketPlan.mjs';
import {bikes,cover,drain,hedge,lampPost,planter,verge} from './eastStreet.mjs';

const ivory=0xd9d6ca,cream=0xbdbbb0,frame=0x474a4b,slate=0x444a51;
const {l:a,r:b,n,s:v}=waterHall,cx=(a+b)/2,cz=waterAxis;
export function college(s,api){
 redWing(s,api);
 residentialWalk(s,api);
 southCourt(s,api);
 laneEdge(s,api);
 northFront(s,api)
}

// The north-south wing terminates at the east-west return, leaving
// a real courtyard west of its entrance. See marketCollege.mjs for the
// connecting wing, the blue lettering and the four-storey block opposite.
function redWing(s,api){
 const {K,box,block,glow}=s,w=b-a,d=v-n;
 api.group('25 校园/单栋 · 东南路 红砖楼与楼梯间@'+cx+','+v);
 box(0x754337,K.brick,cx,-.7,cz,w,16.42,d);
 box(0x898680,K.stone,cx,-.14,cz,w+.18,.838,d+.18);
 box(cream,K.stone,cx,15.709,cz,w+.57,.493,d+.6);
 box(0x655c52,K.frame,cx,16.202,cz,w-.094,.054,d-.136);
 box(0x744737,K.brick,cx+.714,16.234,cz+8.1,6.43,1.214,3.95);
 box(0xafa898,K.stone,cx+.714,17.448,cz+8.1,6.81,.211,4.34);
 for(const e of [-1,1]){
  const x=cx+e*w/2,z=cz+e*d/2;
  for(const f of [-1,1])box(ivory,K.stone,x-e*.428,-.098,cz+f*d/2,1.011,16.13,.276);
  box(0x9a998e,K.stone,cx,.017,z,w,.38,.374);
  box(ivory,K.panel,cx+e*1.389,.021,z+e*.108,.324,15.859,.134);
  for(const j of [-1,1])box(ivory,K.stone,x,.033,cz+j*(d/2-.381),.338,15.729,.986);
  for(let i=0;i<5;i++){
   const h=i*3.116;
   box(0xbab7ab,K.frame,cx,h+.381,z+e*.118,w,.173,.235);
   box(0xc6c2b7,K.frame,cx,h+.651,z+e*.103,w,.064,.18);
   const X=cx+.264;
   box(0xa8a99e,K.stone,X,h+.671,z+e*.132,1.792,2.006,.148);
   box(0x494c50,K.frame,X,h+.757,z+e*.219,1.577,1.847,.071);
   box(0x62838e,e===1&&i!==3||i===2?K.lit:K.glass,X,h+.817,z+e*.273,1.452,1.742,.063);
   box(cream,K.frame,X,h+.759,z+e*.336,.058,1.84,.073);
   box(cream,K.frame,X,h+2.107,z+e*.341,1.481,.047,.039);
   box(0xaea99a,K.stone,X,h+.68,z+e*.271,1.887,.065,.421);
   for(let j=0;j<2;j++)box(cream,K.stone,x+e*.129,h+.373+j*.344,cz,.279,j?.105:.214,d+.17)
  }
  for(let j=0;j<=10;j++){
   const Z=n+j*d/10;
   if(j%5===0)box(ivory,K.stone,x+.111*e,-.042,Z,.28,15.882,.312);
   if(j===10)break;
   const t=Z+d*.05;
   for(let i=0;i<5;i++){
    if(i===0&&j>3&&j<6)continue;
    const h=i*3.116+1.062,lit=(i*7+j*3+e)%9===1||(i===0&&j===1);
    const panel=(c,k,u,y,o,q,r,m)=>box(c,k,x+e*o,h+y,t+u,m,r,q);
    panel(0x544e46,K.frame,0,-.103,.117,2.159,1.896,.135);
    panel(0xd3d2c9,K.metal,0,-.041,.19,2.018,1.792,.123);
    panel(lit?0x7c938e:0x364851,lit?K.lit:K.glass,0,.019,.265,1.88,1.657,.064);
    panel(0xc5c7bc,K.frame,.274,.015,.322,.059,1.718,.054);
    panel(0xbdbeb6,K.frame,0,1.112,.332,1.96,.057,.058);
    panel(0xc1baac,K.stone,0,-.161,.256,2.223,.098,.433);
    if(!i)for(let t=-5;t<=5;t++)panel(0x77736c,K.metal,t*.173,.01,.393,.026,1.7,.046);
    if(i&&(j*3+i)%5!==0){
     panel(0xbabdb2,K.frame,-1.365,-.213,.327,.833,.552,.49);
     panel(0x696e69,K.slat,-1.365,-.122,.594,.613,.373,.063);
     panel(0x868986,K.metal,-1.365,-.294,.313,.92,.082,.56)
    }
   }
  }
  for(const t of [n+7.54,v-4.97])box(0xc2bfb4,K.metal,x+e*.323,.081,t,.119,15.661,.107);
  const X=x+e*.267;
  box(0x4e5052,K.frame,X,-.018,cz,.378,3.21,6.74);
  for(let j=-2;j<=2;j++){
   box(0x566f73,j===0?K.entry:K.glass,X+e*.216,.178,cz+1.237*j,.082,2.637,1.113);
   box(0xacaea6,K.metal,X+e*.283,.091,cz+1.237*j+.569,.087,2.816,.074)
  }
  box(0xb8b3a6,K.stone,x+e*1.135,3.04,cz,2.43,.274,8.341);
  box(0x4f514d,K.frame,x+e*2.285,3.167,cz,.189,.175,8.44);
  box(0xffedd3,K.glow,x+e*1.291,2.988,cz,.093,.056,5.32);
  block(x+e*.268,cz,.567,6.75,.29);
  glow(x+e*1.817,cz,3.68,6.14,.485)
 }
 // Vertical downpipes at the shared ends, rather than large blank sides.
 for(let j of [-1,1])box(0x968874,K.metal,cx+j*5.687,.025,n-.118,.185,15.728,.136);
}

function residentialWalk(s,api){
 const {K,box,flat,pad,group,block,post,glow,tree}=s;
 group('球场东巷 · 树列、花箱和停车位');
 pad(157.31,252.34,174.11,354.08);
 pad(157.46,336.52,193.47,352.19);
 pad(158.34,353.08,172.94,385.99);
 flat(0xb7b2a8,K.pave,159.972,.024,306.27,4.14,82.79);
 flat(0xb5aea2,K.pave,170.69,.025,321.35,4.59,65.27);
 flat(0xbcb7ac,K.pave,178.19,.026,346.211,19.58,10.407);
 // A shallow tabletop threshold with planters either side of a clear
 // centre lane. Only the planted boxes have collision.
 flat(0xaba499,K.pave,165.334,.031,346.364,6.478,4.968);
 for(let i=-3;i<=3;i++)flat(0x837f73,K.plain,165.31,.039,346.37+i*.63,6.43,.032);
 for(const [x,z,w] of [[159.17,346.32,2.31],[162.22,346.19,2.07],[168.59,346.26,2.06],[171.81,346.27,2.55],[175.79,346.31,2.41]])planter(s,api,x,z,w);
 for(let i=0;i<10;i++)flat(0xe0dccc,K.plain,165.32,-.098,351.89+i*.603,6.43,.26);
 for(const z of [312.83,340.72])cover(s,165.446,z);
 for(const z of [310.64,322.41,337.34])drain(s,162.628,z);
 // A line of old plane trees on both sides of the walk. Keep the gates
 // into the courts and the alley immediately behind ICB free of trunks.
 for(const z of [266.4,283.86,301.93,334.44])verge(s,160.05,z,0,0,true);
 for(const z of [274.68,293.267,310.56,318.511,326.246,342.186]){
  verge(s,159.954,z,11.91+1.41*Math.sin(z),4.422)
 }
 for(const z of [291.1,298.82,305.2,319.76,328.17])verge(s,171.4,z,0,0,true);
 for(const z of [309.12,341.527,348.92])verge(s,171.292,z,12.02,4.311);
 for(let i=0;i<8;i++){
  const z=268.881+10.173*i;
  if(i!==4&&i!==7)hedge(s,api,158.432,z,1.034,6.975,.32)
 }
 for(const z of [270.29,292.965,312.24,325.57,341.812])lampPost(s,161.78,z,.965,0,5.461);
 for(const z of [307.34,323.72,331.94])lampPost(s,169.013,z,-1.2,0,5.13);
 bikes(s,api,170.923,306.776,6,2,.861,.032,[3]);
 bikes(s,api,179.73,329.69,8,1,.89,.042,[4]);
 bikes(s,api,178.826,343.952,10,3,.926,.042,[3,7]);
 // Raised yellow-and-black pins protect only the near side of the door.
 for(let i=0;i<8;i++){
  if(i===3||i===4)continue;
  const z=317.534+i*1.213;
  post(0x353635,K.frame,169.989,.032,z,.062,.765,8);
  for(const y of [.265,.65])post(0xefc240,K.plain,169.989,y,z,.067,.114,8);
  block(169.989,z,.143,.143,.184)
 }
 for(const [x,z] of [[178.667,359.606],[189.891,360.54],[171.296,361.241]]){
  tree(x,z,10.43,3.526);glow(x,z+.53,4.922,4.654,.338)
 }
 // North side of 五四楼. Keep the lower door at the service apron.
 const x=SX(172),z=SZ(344),w=SX(204)-x;
 flat(0x9d998e,K.pave,x+w/2,.022,z-3.364,w+6.434,6.579);
 pad(x-3.64,z-12.36,x+w+.54,z+.14);
 for(const [i,c] of [0x784033,0x743a2f,0x753e35,0x713a2f].entries()){
  const Y=3.1*i;
  box(c,K.brick,x+w/2,Y,z-.172,w,3.11,.244);
  box(0xddd5c1,K.stone,x+w/2,Y+2.858,z-.278,w+.12,.198,.247);
  for(let j=0;j<9;j++){
   const X=x+1.833+j*3.56;
   if(!i&&Math.abs(X-(x+10.93))<2.55)continue;
   box(0xbcbab1,K.frame,X,Y+.83,z-.329,2.081,1.858,.188);
   box(0x425962,(i+3*j)%7===2?K.lit:K.window,X,Y+.926,z-.449,1.916,1.651,.078);
   box(0xbfc1bc,K.metal,X,Y+.93,z-.507,.063,1.67,.057)
  }
 }
 for(const t of [x+.21,x+5.28,x+16.093,x+w-.212])box(0xc9c2b2,K.stone,t,-.029,z-.371,.23,12.448,.286);
 box(0x334350,K.frame,x+10.93,.027,z-.601,4.733,2.792,.49);
 for(let i=0;i<4;i++)box(0x697a7c,K.entry,x+9.327+i*1.054,.125,z-.882,1.008,2.544,.121);
 box(cream,K.stone,x+10.996,2.791,z-1.394,5.733,.288,2.841);
 box(0xfff4d7,K.glow,x+10.996,2.741,z-2.611,4.981,.061,.063);
 block(x+w/2,z-.201,w,.45,.29);block(x+10.93,z-.694,4.74,.546,.389);
 glow(x+10.996,z-1.857,6.76,5.16,.67);
 hedge(s,api,176.79,365.872,6.94,1.76,.654);
 bikes(s,api,189.376,365.482,10,3,.917,.028,[2,6]);
 lampPost(s,174.624,362.472,0,-1.13,5.199)
}

function southCourt(s,api){
 const {K,box,quad,block,group,glow,pad,flat,post,rod}=s;
 group('国际学院 · 后院雪松弯道与碎石绿地');
 pad(169.19,280.86,235.64,290.648);
 pad(191.567,260.5,239.2,292.55);
 flat(0x838280,K.road,219.84,.017,286.034,46.41,5.03);
 flat(0xaaa798,K.pave,216.543,.027,282.645,39.687,2.211);
 flat(0xaaa693,K.pave,217.18,.03,290.6,36.84,3.533);
 // Brick edging bends around the cedars. Build the soil and the low rim
 // from the same arc so there is no exposed square corner on approach.
 const edge=[[172.446,302.256],[172.446,295.31]];
 for(let i=1;i<=11;i++){
  const a=Math.PI+i*Math.PI/22;
  edge.push([178.231+5.785*Math.cos(a),295.31+5.785*Math.sin(a)])
 }
 edge.push([193.827,289.525],[193.827,302.431]);
 const pt=([x,z],y)=>[x,y,z],origin=[184.19,.217,296.28];
 for(let i=0;i<edge.length;i++){
  const a=edge[i],b=edge[(i+1)%edge.length];
  quad(i%3===1?0x82604a:0x905e43,K.brick,pt(b,-.183),pt(a,-.183),pt(a,.244),pt(b,.244));
  quad(0x74804a,K.grass,origin,pt(b,.217),pt(a,.217));
  rod(0xb4a489,K.stone,pt(a,.242),pt(b,.242),.053,.054,6);
  if(i<edge.length-2)rod(0xc2a27f,K.frame,pt(a,.106),pt(b,.106),.013,.014,4)
 }
 for(const [j,[x,z]] of [[173.06,297.41],[174.663,292.248],[176.26,290.938],[178.82,290.09],[182.36,290.328],[187.96,290.193],[193.01,290.621]].entries()){
  for(let t=0;t<4;t++){
   const X=x+api.R(.073,.627),Z=z+api.R(.038,.813);
   post(api.pick([0x726c56,0x697b4c,0x67694d]),K.hedge,X,.18,Z,.471,.311+api.rnd()*.443,7,.254);
   for(let d=0;d<3;d++)rod(0x806445,K.bark,[X,.198,Z],[X+api.R(-.423,.453),api.R(.633,1.42),Z+api.R(-.244,.274)],.022,.006,4)
  }
  if(j%2===1)glow(x,z-.081,3.85,4.28,.389)
 }
 // Use stepped collision proxies behind the rounded face. The stone
 // spheres in the existing scene are deliberately not connected by a wall.
 glow(178.27,287.915,6.046,5.997,.734);
 for(const [l,t,r] of [[172.42,294.771,173.49],[173.49,292.121,175.33],[175.33,290.384,177.484],[177.484,289.543,193.79]]){
  block((l+r)*.5,(302.36+t)*.5,r-l,302.36-t,.198)
 }
 group('国际学院 · 后门雨棚和非机动车');
 const x=206.62,z=281.985;
 box(0x43504f,K.frame,x,3.537,z,9.762,.693,.514);
 box(0x736b5c,K.metal,x,3.388,z+.424,9.866,.178,1.876);
 box(0xfff1c4,K.light,x,3.338,z+.928,7.572,.058,.045);
 for(const d of [-1,1]){
  const X=x+d*4.229;
  box(0xb7b0a1,K.panel,X,-.03,z+.967,.331,3.409,.256);
  block(X,z+.967,.335,.265,.536);
  for(let j=0;j<3;j++){
   const u=x+d*(.588+j*1.21);
   box(0x465055,K.frame,u,.12,z-.036,1.205,2.926,.236);
   box(0x869493,(!j||d===1&&j===2)?K.entry:K.glass,u,.148,z+.105,1.101,2.797,.064);
   box(0xa1a7a2,K.metal,u,1.468,z+.16,1.176,.081,.059);
   box(0xb9b8a9,K.metal,u+d*.377,.839,z+.225,.043,.474,.072)
  }
 }
 block(x,z+.047,7.31,.282,.187);
 flat(0x675f53,K.plain,x,.051,z+.645,5.926,1.337);
 glow(x,z+1.471,8.66,5.74,.776);
 for(const X of [191.754,198.01,214.157,231.12])lampPost(s,X,283.252,0,1.139,4.43);
 bikes(s,api,188.252,282.71,8,1,.869,.046,[4]);
 bikes(s,api,218.296,282.702,9,1,.924,.038,[2,5]);
 for(let i=0;i<4;i++){
  const X=202.391+i*8.58;
  hedge(s,api,X,290.69,7.56,1.66,.52);
  s.tree(X+1.46,290.69,10.48+.61*Math.sin(X),3.534,i%2===0?4:0)
 }
 cover(s,189.56,286.674,.023);cover(s,213.818,285.291,.026);
 // An open path on the far side of the college, connected to the north.
 flat(0x86847e,K.road,238.063,.041,271.071,2.918,29.976);
 pad(235.71,254.86,239.586,289.89);
 for(let j=0;j<4;j++)lampPost(s,239.121,264.971+j*6.47,-.822,0,4.021)
}

function northFront(s,api){
 const {group,box,flat,post,block,pad,glow,rod,quad,K}=s;
 group('国际学院 · 西山墙的院灯与北侧缓坡');
 pad(162,253.719,177.131,259.29);
 // Close the triangular walk around the west end and give the landing
 // a substrate. The actual step and ramp profiles come from icbAccess.
 flat(0xb1ac9e,K.pave,180.97,.019,263.075,10.31,6.899);
 flat(0xaaa89d,K.pave,175.983,.015,273.735,.349,14.52);
 flat(0xaaa599,K.pave,200.034,.005,263.291,28.345,7.025);
 flat(0xa3a198,K.pave,220.04,.007,263.12,12.41,6.73);
 flat(0x72736e,K.road,172.641,.016,257.396,9.381,4.664);
 flat(0xb7b4ab,K.pave,172.44,.028,255.331,8.351,1.201);
 for(const z of [264.929,272.028,278.621]){
  const X=175.719;
  box(0x3e4242,K.frame,X,.042,z,.176,.191,.471);
  box(0xffdda1,K.glow,X,.232,z,.118,.047,.348);
  glow(X,z,2.226,3.647,.577);block(X,z,.222,.481,.21)
 }
 // Deeper end returns on the vertical fins around the west letter board.
 for(let j=0;j<5;j++){
  const z=270.51+2.04*j;
  box(0xaaa59a,K.frame,176.234,.166,z,.079,12.755,.669);
  box(0xd8d5c7,K.panel,176.162,.169,z,.114,12.846,.621);
  for(let i=0;i<8;i++)box(0x918f88,K.frame,176.091,1.379+i*1.457,z,.035,.017,.629)
 }
 hedge(s,api,172.553,259.674,4.972,.759,.438);
 // Masked curb breaks at the foot of the accessibility ramp. Nothing
 // protrudes into the turning area or the six treads of the north hall.
 for(const [l,r] of [[170.4,175.856],[176,183.1],[186.25,191.64],[192.81,198.51],[215.14,218.94],[220.01,235.763]]){
  flat(0xdcb041,K.plain,(l+r)/2,.049,259.604,r-l,.118)
 }
 for(const x of [179.81,190.82,215.77,227.49])drain(s,x,259.265,.032,true);
 cover(s,193.57,257.36,.024);cover(s,208.493,258.03,.021);
 for(let j=0;j<3;j++)flat(0xc8b680,K.frame,191.844,.037,254.919+j*.084,43.27,.038);
 // A few highlights on the actual glass plane: separate notice frames,
 // the entry rail, and a small folding board at either end of the landing.
 group('国际学院 · 北厅门扇与门外展架');
 for(let d of [-1,1]){
  const u=206.62+d*7.327,z=264.008;
  for(let a of [-1,1]){
   rod(frame,K.metal,[u+a*.356,.994,z-.273],[u+a*.356,2.291,z],.025);
   rod(frame,K.metal,[u+a*.356,.994,z+.415],[u+a*.356,2.291,z],.024)
  }
  const sheet=(c,k,left,right,y,h,o)=>quad(c,k,[u+right,y,z+(y-2.29)*.21-o],[u+left,y,z+(y-2.29)*.21-o],
   [u+left,y+h,z+(y+h-2.29)*.21-o],[u+right,y+h,z+(y+h-2.29)*.21-o]);
  sheet(0x45616e,K.frame,-.407,.407,1.168,1.122,.006);
  sheet(0xe5ddbe,K.frame,-.37,.37,1.207,1.044,.022);
  sheet(0x1d3f67,K.frame,-.33,.33,1.923,.264,.033);
  for(let j=0;j<5;j++)sheet(0x7c8e94,K.frame,-.301,.254-(j%3)*.085,1.771-j*.086,.043,.036);
  block(u,z,.825,.593,.318);
  const f=206.62+d*2.95;
  for(let a of [-1,1]){
   const x=f+a*.09,Z=279.31-Math.sqrt(16.44**2-(x-206.62)**2)-.215;
   rod(0xc6b491,K.metal,[x,1.64,Z],[x,2.475,Z],.033,.033,9);
   for(const y of [1.69,2.441])rod(0x66696a,K.metal,[x,y,Z],[x,y,Z+.193],.026)
  }
  for(let j=0;j<2;j++){
   const x=206.62+d*(4.219+j*.91);
   const Z=279.31-Math.sqrt(16.44**2-(x-206.62)**2)-.269;
   box(0x2e4243,K.frame,x,2.074,Z,.64,.239,.038);
   box(0xc8c7bc,K.metal,x,2.093,Z-.029,.59,.171,.022)
  }
 }
 // Chevrons lie on the conical surface, rather than floating traffic icons.
 for(const x of [193.48,199.46,213.82,219.62]){
  for(let j=0;j<2;j++)for(const d of [-1,1]){
   const point=(u,h)=>[x+u*d,h,258.74-.2+.218*(h-.07)+u*.34];
   const h=.152+j*.206;
   quad(0xf2ce39,K.frame,point(0,h),point(.112,h+.126),point(.112,h+.226),point(0,h+.093))
  }
 }
 for(let k=0;k<5;k++){
  const x=197.834-1.095*k;
  post(0x777772,K.frame,x,.194,259.312,.078,.125,9);
  post(0xffe8b4,K.glow,x,.319,259.312,.062,.011,9)
 }
 // Drainage, yellow edge, and a narrow pull-in by the cycle racks.
 bikes(s,api,226.834,255.934,7,1,.959,.033,[3]);
 for(let i=0;i<7;i++){
  const x=180.51+1.526*i;
  box(0xb1ac98,K.stone,x,.057,265.761,1.484,.188,.147)
 }
 for(const [x,z] of [[169.684,255.413],[232.388,253.788]])glow(x,z,5.518,4.572,.288)
}

// The secondary lane runs east of the old red building. Preserve the
// existing through-walk on both sides rather than placing a solid backdrop.
function laneEdge(s,api){
 const {group,box,quad,rod,post,tree,block,pad,flat,glow,K}=s;
 group('学院侧巷 · 自行车棚与路边树篱');
 pad(191.31,286.228,209.446,349.276);
 flat(0xa9a69b,K.pave,192.244,.025,321.673,1.27,42.94);
 flat(0xb4b09e,K.pave,203.128,.021,322.12,10.27,53.37);
 const roofX=204.96,near=331.89,L=14.055,r=2.378;
 function canopy(t,z){
  return [roofX-r*Math.cos(t),2.326+.756*Math.sin(t),z]
 }
 for(let j=0;j<8;j++){
  const t=j*Math.PI/8,u=(j+1)*Math.PI/8;
  quad(0x6d8386,K.spandrel,canopy(t,near+L),canopy(u,near+L),canopy(u,near),canopy(t,near))
 }
 for(let j=0;j<=5;j++){
  const Z=near+L*j/5;
  for(const d of [-1,1])post(0xb7b7ae,K.metal,roofX+d*r,.018,Z,.053,2.32,7);
  for(let i=0;i<8;i++)rod(0xaebeaf,K.metal,canopy(i*Math.PI/8,Z),canopy((i+1)*Math.PI/8,Z),.046);
  if(j>0&&j<5)box(0xffedcc,K.glow,roofX,2.229,Z,1.93,.053,.061);
  if(j%2)glow(roofX,Z,3.85,5.63,.445)
 }
 for(let d of [-1,1]){
  box(0x586563,K.frame,roofX+d*r,2.225,near+L/2,.117,.126,L+.063);
  block(roofX+d*r,near+L/2,.1,L+.1,.21)
 }
 bikes(s,api,205.863,332.721,14,2,.913,.029,[5,7,11]);
 for(const z of [301.165,312.37,323.66,334.71,346.54])
  lampPost(s,z<303||z>342?198.994:209.487,z,-1.374,0,5.278);
 for(const [x,z,step,count] of [[206.381,296.931,6.16,4],[219.346,295.884,7.267,10],[206.64,350.827,7.964,2]]){
  for(let i=0;i<count;i++){
   const Z=z+step*i;
   // The hedge used to close the street. Move the last runs behind
   // the row of shops, retaining their original lengths and plant slots.
   const u=Z>335?(x>219?225.95:231.32):x;
   tree(u,Z,api.R(8.83,13.78),3.782,i%3===2?0:4);
   hedge(s,api,u-.136,Z,2.744,step-.069,.921)
  }
 }
 for(let i=0;i<6;i++){
  const X=242.73+5.22*i;
  tree(X,274.452,api.R(9.5,13.42),3.359,i%2===0?4:0);
  hedge(s,api,X,274.426,5.13,1.93,.628)
 }
 for(const x of [240.414,247.43,254.46]){
  tree(x,290.256,11.76,3.42,4);
  hedge(s,api,x,290.26,6.94,1.891,.67)
 }
 // Fill the opposite edge of the parking court, away from the service path.
 for(let i=0;i<6;i++){
  const z=301.36+i*2.882;
  flat(0xe7dfcf,K.plain,200.803,.033,z-1.448,5.383,.061);
  if(i===2||i===4)continue;
  s.sedan(201.461,z,.026,2,api.pick([0xc2c3be,0xe9e6dc,0x323c4a]),false,0,.013)
 }
}
