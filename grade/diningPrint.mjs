import {SX,SZ} from './survey.mjs';
import {frontage,roofEdge} from './marketFront.mjs';

// Site metres. The surveyed rectangle and its main collision stay in grounds.
// The shop looks west across the forecourt. Its sign projects past the corner,
// but the red steel stair is on the south gable, behind the sign in this view.
const l=SX(302),r=SX(310),n=SZ(204),b=SZ(226);
const mid=(l+r)/2,z=(n+b)/2,door=b-2.2;
const ivory=0xe5e4dd,panel=0xd1d0cb,trim=0x9a9996,ink=0x4c5052;
// Matte red paint on the columns avoids silver sky reflections at dusk.
const oxide=0xa23840,rail=0x81353b,iron=0x5c2d34;

export function printHouse(s){
 const {box,K,group}=s,f=frontage(s,'w',l);
 group('图文店 · 浅灰板墙与沿巷窗列');
 // Set back the entrance, leaving room behind the outer door for the curtain.
 box(panel,K.plaster,mid+.22,-.45,z,r-l-.44,3.57,b-n);
 for(const [a,c] of [[n,door-1.13],[door+1.13,b]])
  box(panel,K.plaster,l+.22,-.36,(a+c)/2,.44,3.48,c-a);
 box(panel,K.plaster,mid,3.12,z,r-l,8.26,b-n);
 box(0x989795,K.zinc,mid,11.38,z,r-l+.08,.094,b-n+.08);
 roofEdge(s,{l,r,n,s:b},11.474);
 for(const [dir,v] of [['w',l],['e',r]]){
  const face=dir==='w'?f:frontage(s,'e',v);
  const segments=dir==='w'?[[n,door-1.13],[door+1.13,b]]:[[n,b]];
  for(const [a,c] of segments){
   face.pane(0x928f8e,K.stone,(a+c)/2,.009,.012,c-a,1.469);
   face.slab(trim,K.metal,(a+c)/2,1.402,.081,c-a,.141,.162);
   face.pane(0x807d78,K.frame,(a+c)/2,2.943,.012,c-a,.022)
  }
  face.slab(trim,K.frame,z,3.739,.0785,b-n,.155,.157);
  for(const h of [5.343,6.693,8.875,10.35])
   face.pane(0x858482,K.plain,z,h,.011,b-n,.022);
  const step=(b-n)/7;
  for(let i=0;i<7;i++){
   const u=n+(i+.5)*step;
   for(const a of [-.82,.82]){
    face.pane(0x93918e,K.plain,u+a,3.906,.016,.022,7.47);
    if(dir==='w'&&i<6)face.pane(0x999893,K.plain,u+a,1.545,.018,.022,2.187)
   }
   if(i<6||dir==='e'){
    const high=i===4&&dir==='w';
    face.window(u,high?2.026:1.632,high? .99:1.307,high?1.097:1.275,2,10+i)
   }
   face.window(u,5.341,1.345,1.352,2,11+i*2);
   face.window(u,8.879,1.402,1.457,2,21+i);
   if(dir==='w'){
    const a=u-1.285;
    if(i!==1&&i!==3)face.condenser(a,5.043);
    if(i!==2)face.condenser(a,8.477);
    if(i>3)s.rod(ivory,K.metal,face.point(a,8.95,.14),face.point(u-.78,9.976,.055),.026)
   }
  }
 }
 const back=frontage(s,'n',n);
 for(const x of [mid-1.6,mid+1.6])
  for(const y of [1.633,5.341,8.879])back.window(x,y,1.325,1.373,2,7);
 for(const u of [n+2.62,n+8.82,n+11.91,b-.389]){
  const base=u>b-1?3.99:.623;
  s.rod(ivory,K.metal,f.point(u,base,.213),f.point(u,11.036,.213),.064);
  for(const h of [4.03,7.53,10.944])f.slab(trim,K.metal,u,h,.108,.158,.065,.269);
  if(base<1)f.slab(ivory,K.metal,u,.555,.127,.129,.136,.269)
 }
 // Low branch of the drain disappears into the service well.
 s.rod(ivory,K.metal,f.point(n+8.82,.623,.213),f.point(b-8.327,.623,.213),.06);
 // The low service well under the west sill is a physical obstruction.
 const well=b-6.757;
 f.slab(trim,K.stone,well,-.117,.295,3.33,.858,.631);
 f.slab(0xbebbb5,K.stone,well,.741,.31,3.375,.099,.673);
 f.pane(ink,K.grille,well,.109,.628,2.693,.422);
 f.condenser(well-.769,.968,.168);
 s.block(l-.323,well,.646,3.375,.36);
 entrance(s,f);
 stairs(s)
}

function entrance(s,f){
 const {K,group}=s;
 group('图文店 · 西向招牌与灯箱');
 // Broad steps return around the outside corner. The door is display-only.
 const landing=b-1.9;
 for(let i=0;i<3;i++){
  const w=5.7-.546*i,d=2.024-.304*i,h=.193+.158*i;
  f.slab(0x928d89,K.stone,landing,h-(i? .158:.202),d/2-.144,w-.036,i? .13:.175,d-.049);
  f.slab(0xd0cbc1,K.stone,landing,h-.034,d/2-.144,w,.034,d)
 }
 s.block(l-.868,landing,2.024,5.7,.42);
 f.slab(0xbebbb3,K.stone,door,.334,-.28,2.261,.171,.324);
 f.pane(0x393737,K.entry,door,.503,-.417,2.264,2.61);
 for(let i=0;i<6;i++)f.pane(i%2?0x573f3b:0x6b5049,K.fabric,door+.092+i*.169,.547,-.38,.169,2.038);
 for(const a of [-1,1])f.slab(ivory,K.metal,door+a*1.07,.513,-.111,.103,2.609,.178);
 for(const h of [.521,2.536,2.975])f.slab(ivory,K.metal,door,h,-.142,2.064,.091,.151);
 f.slab(ivory,K.metal,door,.581,-.113,.072,1.973,.13);
 f.pane(0xc6d4ce,K.lit,door,2.611,-.068,2.056,.361);
 for(const side of [-1,1]){
  const u=door+side*.512;
  if(side<0)f.pane(0x85969b,K.entry,u,.607,-.051,.948,1.924);
  else f.pane(0x687578,K.entry,u+.374,.607,-.054,.234,1.924);
  f.slab(0xb6b2aa,K.metal,door+(side<0?-.14:.805),1.171,.031,.036,.891,.055);
  for(const y of [1.183,2.012])f.slab(0x908e89,K.metal,door+(side<0?-.14:.805),y,-.009,.038,.03,.114)
 }
 f.slab(0x7f807d,K.frame,door-.865,2.476,-.014,.268,.076,.085);
 // Keep the small plaque on the pier between the window reveal and the door.
 f.slab(0x43413d,K.plain,door-1.457,2.117,.055,.463,.322,.082);
 f.pane(0xad9c81,K.plain,door-1.457,2.279,.105,.317,.032);
 const centre=b-2.31;
 f.slab(0xc2c0be,K.metal,centre,3.901,.907,5.248,.297,1.997);
 f.slab(0x8b8787,K.zinc,centre,4.196,.936,5.204,.036,1.853);
 f.slab(0xfff8ea,K.plain,centre,4.187,1.792,5.229,1.186,.162);
 f.slab(0xaca9a4,K.frame,centre,5.365,1.781,5.273,.043,.211);
 for(const side of [-1,1]){
  const u=centre+side*2.568;
  f.slab(ink,K.metal,u,5.31,.842,.051,.044,1.776);
  for(let j=0;j<10;j++)f.slab(ink,K.metal,u,4.221,.064+j*.175,.033,1.096,.035)
 }
 // Two curved stripes and a grid of small, schematic paper marks reproduce
 // the colour break on the left without copying personal contact details.
 const red=0x993848;
 const edge=t=>centre-.257-t*t*.377;
 const pt=(u,t,o)=>f.point(u,4.193+t*1.167,o);
 for(let i=0;i<5;i++){
  const a=i/5,c=a+.2;
  for(const band of [false,true]){
   const lo=t=>pt(band?edge(t)+.046:centre-2.609,t,1.892);
   const hi=t=>pt(edge(t)+(band?.095:0),t,1.892);
   s.quad(red,K.plain,lo(a),hi(a),hi(c),lo(c))
  }
 }
 for(let i=0;i<3;i++)for(let j=0;j<2;j++){
  const u=centre-2.418+i*.628,h=4.437+j*.412;
  f.pane(ivory,K.plain,u,h,1.903,.132,.162);
  if((i+j)%2)f.pane(red,K.plain,u,h+.044,1.908,.078,.079);
  f.pane(ivory,K.plain,u+.245,h+.093,1.903,.277,.048);
  f.pane(0xe5bdb4,K.plain,u+.207,h+.023,1.903,.199,.023)
 }
 f.label('壹品图文广告',centre+1.155,4.914,1.913,2.729,.615,'#a33645');
 f.label('YIPIN GRAPHICS & ADVERTISING',centre+1.141,4.506,1.915,2.675,.165,'#885346');
 const tab=b-.643,gold=0xffb523;
 f.slab(0x4f373b,K.frame,tab,1.622,.114,1.018,1.426,.181);
 f.pane(0x382e31,K.plain,tab,1.669,.215,.921,1.324);
 // The glow pass uses fixed warm white. Keep some non-emitting gold
 // exposed around the thin light strips, including in the evening.
 for(const a of [-1,1]){
  f.pane(gold,K.plain,tab+a*.452,1.737,.223,.077,1.18);
  f.pane(gold,K.plain,tab,2.289+a*.632,.223,.981,.076);
  f.pane(gold,K.glow,tab+a*.461,1.705,.233,.016,1.26);
  f.pane(gold,K.glow,tab,2.327+a*.638,.233,.939,.016);
  f.pane(gold,K.plain,tab+a*.322,2.296,.226,.074,.119)
 }
 // Backlit gold emblem in the dark panel and a narrow projecting return.
 for(const [h,w] of [[1.821,.679],[1.91,.499],[2.199,.555],[2.49,.387]])
  f.pane(gold,K.glow,tab,h,.235,w,.038);
 f.pane(gold,K.plain,tab,1.935,.231,.119,.266);
 for(const a of [-1,1])f.pane(gold,K.glow,tab+a*.115,2.231,.232,.053,.284);
 s.quad(gold,K.plain,f.point(tab-.174,2.584,.23),f.point(tab+.174,2.584,.23),f.point(tab,2.843,.23));
 f.slab(0xe3d1ff,K.glow,tab+.533,1.915,.23,.041,.778,.29);
 f.slab(0xffe9ba,K.glow,tab,3.048,.141,1.121,.036,.197);
 f.slab(0xfff4dd,K.light,door,3.852,1.283,1.104,.055,.186);
 s.glow(l-1.648,door,5.9,5.04,.78);
 s.glow(l-.402,tab,2.73,2.325,.37)
}

function stairs(s){
 const {box,rod,K}=s,g=frontage(s,'s',b);
 s.group('图文店 · 南端高台和红钢折梯');
 const west=l+.11,east=r-.16,x=(west+east)/2,span=east-west;
 const base=b+1.807,front=b+3.373,rear=b+.245;
 const a=west+.185,c=east-.198,runA=a+1.315,runB=c-1.349;
 const set=[2.049,4.061,6.073,8.085];
 box(0xb7aea1,K.stone,x,-.28,base,span,1.861,3.627);
 box(0xd1c8b7,K.stone,x,1.571,base,span+.107,.127,3.68);
 s.block(x,base,span+.107,3.68,.61);
 // The doors open onto the two east landings. Keep the western return
 // landings clear of the gable so the first and third runs read separately.
 for(const h of [set[1],set[3]]){
  const u=c-.675;
  g.slab(0x5a5350,K.frame,u,h,.051,1.304,2.493,.143);
  g.slab(0xc6bfb3,K.stone,u,h-.085,.121,1.287,.096,.204);
  g.pane(0xabb0af,K.entry,u,h+.079,.139,1.172,2.277);
  g.pane(0x7d8e98,K.window,u,h+.549,.161,.89,1.363);
  g.slab(ivory,K.metal,u-.51,h+.96,.19,.031,.387,.051);
  g.slab(0xc1b9ac,K.metal,u,h+2.619,.313,1.569,.105,.734);
  g.slab(0xffefc8,K.light,u,h+2.548,.487,.53,.074,.135)
 }
 for(const y of [2.052,4.911,8.968])g.window(a+.829,y,1.173,1.33,2,13);
 for(const y of [3.787,7.704,10.929])g.slab(trim,K.frame,mid,y,.0635,r-l,.103,.127);
 for(const [u,h] of [[a,set[2]],[c,set[3]]]){
  for(const v of [rear,front]){
   box(iron,K.metal,u-.013,1.696,v,.318,.097,.307);
   box(oxide,K.plain,u,1.772,v,.206,h-1.844,.197)
  }
  box(oxide,K.plain,u,1.724,base,.179,.198,front-rear+.213)
 }
 // Closed decks only at the turns. Tubular rails and separate open treads
 // keep the triangular gaps under the flights visible from the west lane.
 const posts=new Set();
 function guard(p,q){
  const [x0,h0,z0]=p,[x1,h1,z1]=q;
  const endpoint=(t,v)=>[x0+t*(x1-x0),h0+t*(h1-h0)+v,z0+t*(z1-z0)];
  const count=Math.ceil(Math.hypot(x1-x0,z1-z0)/1.358);
  for(let j=0;j<=count;j++){
   const foot=endpoint(j/count,-.038),key=foot.map(v=>v.toFixed(4)).join();
   if(posts.has(key))continue;
   posts.add(key);
   rod(rail,K.plain,foot,endpoint(j/count,1.022),.027,.027,4)
  }
  for(let j=0;j<6;j++){
   const radius=j===5? .031:.014;
   rod(rail,K.plain,endpoint(0,.16+j*.173),endpoint(1,.16+j*.173),radius,radius,4)
  }
 }
 for(const [i,h] of set.entries()){
  const eastEnd=i%2===1,u=eastEnd?c:a,v=eastEnd?runB:runA;
  const centre=(u+v)/2,width=Math.abs(v-u);
  box(oxide,K.plain,u,h-.288,base,.19,.229,front-rear+.219);
  box(iron,K.metal,v,h-.245,base,.111,.178,front-rear+.147);
  box(0x78383e,K.plain,centre,h-.086,base,width+.121,.086,front-rear+.154);
  for(const p of [rear,front])box(oxide,K.plain,centre,h-.215,p,width+.12,.14,.114);
  guard([u,h,rear],[u,h,front]);
  guard([u,h,front],[v,h,front]);
  if(i===0||i===3)guard([v,h,base],[v,h,front]);
  if(i===3)break;
  const end=eastEnd?runA:runB,z0=eastEnd?base+.059:rear,z1=eastEnd?front:base-.059;
  const climb=set[i+1]-h,steps=12,tread=(end-v)/steps;
  for(const edge of [z0,z1]){
   rod(oxide,K.plain,[v,h-.078,edge],[end,set[i+1]-.078,edge],.113,.113,4);
   guard([v,h,edge],[end,set[i+1],edge])
  }
  for(let j=0;j<steps;j++){
   const y=h+(j+.59)*climb/steps;
   box(0x6e3a3d,K.plain,v+(j+.5)*tread,y-.055,(z0+z1)/2,Math.abs(tread)-.012,.055,z1-z0+.018)
  }
 }
}
