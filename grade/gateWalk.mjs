// Fourth December walk. +x east, +z south, in the same local grid as
// north.mjs and videoSite.mjs. Heights, camera points and ranges are
// estimates from the filmed sequence, not a second survey of the campus.
import {portico,ramp41,turnstile,lawnEdge,gateWalkPins} from './gateWalkPlan.mjs';
import {planeGrid} from './relief.mjs';
import {DX,DZ} from './survey.mjs';

export function gateWalk(api,layout){
 layout.pins.push(...gateWalkPins.map(row=>[...row]));
 const {box,flat,face,tube,post,block,group,sign,tree,halo,info,K,tone}=api;
 const {metal,plain,stone,granite,steel,glass,frame,lit,lantern,paint,plaster,pave,strip}=K;
 const iron=0x404546,graphite=0x292e32,steelGrey=0x959e9f,silver=0xc5c8c4;
 const ivory=0xe5e3da,cream=0xd4c9b2,blue=0x202e5f,green=0x17503b;
 const sides=[-1,1],{PI,sin,cos,ceil}=Math;
 let seed=814425;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
 const pad=(l,n,r,s)=>layout.pads.push([l,n,r,s,'pave']);
 const entry=(x,z,w,d)=>layout.buildings.push([x-w/2,z-d/2,x+w/2,z+d/2,1]);
 const light=(x,y,z,r,strength=.56)=>{
  halo(x,z,r,r,strength,true);info.push([x,y,z,Math.min(.7,r*.091)])
 };
 function plate(c,k,x,y,z,w,h,dir='s'){
  const [u,v]=({e:[0,-1],s:[1,0],w:[0,1],n:[-1,0]})[dir];
  const p=(s,t)=>[x+u*s,y+t,z+v*s];
  face(c,k,p(-w/2,0),p(w/2,0),p(w/2,h),p(-w/2,h))
 }
 function line(c,a,b,r=.022,n=6){tube(c,metal,a,b,r,r,n,false)}
 function cover(x,z,y,r=.379){
  post(0x464644,frame,x,y,z,r,.012,22);
  post(0x87857b,metal,x,y+.011,z,r*.925,.006,22);
  for(let i=-4;i<=4;i++){
   const w=r*1.49*Math.sqrt(1-i*i*.038);
   flat(0x615f59,metal,x,y+.019,z+i*r*.164,w,.015)
  }
  for(const s of sides)flat(graphite,frame,x+s*r*.67,y+.021,z,.029,.09)
 }
 function extinguisher(x,z,y){
  post(iron,frame,x,y,z,.086,.036,8);
  post(0xbb2821,metal,x,y+.029,z,.083,.409,9);
  post(0x9f2016,metal,x,y+.438,z,.082,.058,9,.033);
  post(iron,metal,x,y+.498,z,.024,.057,7);
  box(iron,metal,x+.023,y+.542,z,.103,.025,.029);
  box(0xe3d9c5,plain,x-.008,y+.21,z+.078,.078,.158,.01);
  box(green,plain,x-.01,y+.332,z+.086,.064,.014,.007);
  line(graphite,[x-.026,y+.536,z],[x-.104,y+.471,z+.011],.011,4);
  line(graphite,[x-.104,y+.471,z+.011],[x-.099,y+.216,z+.037],.011,4)
 }
 function bollard(x,z,y=.039){
  box(0x595749,frame,x,y,z,.24,.058,.228);
  post(graphite,metal,x,y+.05,z,.072,.417,10,.068);
  for(const h of [.129,.315])post(0xe3af43,metal,x,y+h,z,.074,.073,10);
  post(graphite,metal,x,y+.464,z,.068,.038,10,.035);
  block(x,z,.213,.216,.35,.24)
 }
 // Half-round white arms along the lawn give way to the red caps of the
 // residential road. The illuminated aperture is separate from the shade.
 function lamp(x,z,h=5.7,side=1,red=false){
  const reach=red?.724:1.403;
  post(ivory,metal,x,-.106,z,.114,1.012,10,.096);
  post(0xb0aea6,metal,x,.9,z,.097,.105,10,.067);
  post(0xdddcd3,metal,x,1,z,.064,h-.798,10,.047);
  for(const k of [.24,.518])post(silver,metal,x,h-k,z,.078,.041,8);
  const curve=t=>[x+side*t*reach,h-.29+.687*t*(2-t),z];
  for(let i=1;i<=7;i++)line(ivory,curve((i-1)/7),curve(i/7),.026);
  line(ivory,[x,h+.093,z],curve(.439),.022);
  const u=x+reach*side;
  line(steelGrey,curve(1),[u,h+.163,z],.036);
  if(red){
   post(0x9a493b,metal,u,h-.022,z,.264,.199,12,.07);
   post(0x6e3e35,metal,u,h-.034,z,.275,.027,12);
   post(0xfff3d3,lantern,u,h-.146,z,.122,.114,12,.241)
  }else{
   box(iron,metal,u,h+.064,z,.553,.111,.266);
   box(0xffecd4,lantern,u,h+.043,z,.49,.031,.227)
  }
  light(u,h-.022,z,h*1.4,.63);
  block(x,z,.225,.225,.4,.28)
 }
 function racks(x,z,n,alongX){
  // The existing campus leaves vehicles out. Model the individual parking
  // hoops with open centres and put collision only on their bolted bases.
  const pitch=.765,L=n*pitch;
  const p=(u,y,v)=>[x+(alongX?u:v),y,z+(alongX?v:u)];
  for(let i=0;i<n;i++){
   const u=(i-(n-1)/2)*pitch;
   for(const s of sides){
    const v=.303*s;
    box(steelGrey,metal,...p(u,.043,v),.119,.025,.117);
    line(steelGrey,p(u,.053,v),p(u,.502,v),.024);
    line(silver,p(u,.502,v),p(u,.59,v*.72),.024);
    flat(0xbfbca8,paint,...p(u,.048,.925*s),alongX?.58:.026,alongX?.026:.58)
   }
   line(silver,p(u,.59,-.218),p(u,.59,.218),.024)
  }
  block(x,z,alongX?L-.63:.677,alongX?.677:L-.63,.31,.32)
 }

 // 00:18–01:24. Keep the doors, slot drains and stone pilasters of the
 // existing west portal exposed. Short contrasting pavers mix into the
 // two long walking strips, with flush covers and lights on the bed side.
 group('19 西门/图书馆西侧 · 深浅条石和树池照明');
 for(const [near,far] of [[-41.04,-91.31],[-106.27,-110.94]]){
  flat(0x696865,strip,-35.152,.016,(near+far)/2,2.168,near-far);
  for(let i=0;i<5;i++){
   for(let z=near-.49-.45*(i%2);z>far+.44;z-=.917){
    if(rand()<.47)continue;
    const x=-36.46+.637*i;
    flat(tone(i===0||i===4?0xada9a0:0x868584,.78+.37*rand()),strip,x,.025,z,.622,.898)
   }
  }
 }
 for(const z of [-50.62,-68.52,-85.27,-113.5,-125.9]){
  if(z> -110){
   post(iron,metal,-38.19,.146,z,.064,.491,9);
   post(0xffefb8,lantern,-38.19,.637,z,.073,.087,9);
   post(iron,metal,-38.19,.724,z,.078,.019,9)
  }
  light(-38.19,.624,z,2.85,.56)
 }
 cover(-35.05,-78.63,.027);
 cover(-36.22,-116.57,.042,.333);
 // The diagonal soffit over the recessed ground-floor strip appears
 // behind the two tree trunks at 00:48. Its glass stays behind the stone.
 for(let i=0;i<2;i++){
  const z=-74.18+3.52*i;
  const p=(dy,u)=>[-29.585-dy*.244,5.14+dy,z+u];
  face(0xddd1b9,stone,p(0,-1.25),p(0,1.25),p(4.31,1.25),p(4.31,-1.25));
  for(const s of sides){
   const a=p(0,s*1.25),b=p(4.31,s*1.25);
   const v=[-28.42,5.14,z+s*1.25],w=[-28.42,9.45,z+s*1.25];
   if(s<0)face(cream,stone,v,a,b,w);else face(cream,stone,a,v,w,b)
  }
  box(0xffe7bb,lantern,-29.684,5.085,z,.154,.06,2.32)
 }
 // 01:35–01:58. A curb cut and a grating next to the westbound crossing.
 group('20 北街/水院路口 · 斜坡、排水与发光索引牌');
 pad(-59.58,-174.04,-53.21,-140.92);
 pad(-97.72,-172.94,-56.23,-166.66);
 flat(0xb2ada0,pave,-78.32,.042,-169.749,41.52,6.134);
 flat(0xaba79f,pave,-56.144,.036,-157.062,4.688,32.426);
 flat(0xaba79e,pave,-77.663,.034,-142.258,40.481,1.969);
 for(const [u,v] of [[-81,-77],[-65,-60.9]]){
  const p=(x,y,z)=>[x,y,z];
  face(0x9f9e96,granite,p(u,-.106,-140.455),p(v,-.106,-140.455),p(v,.043,-141.34),p(u,.043,-141.34))
 }
 for(let i=0;i<35;i++){
  const x=-96.88+i*1.157;
  if(x> -81.6&&x< -76.4||x> -65.6&&x< -60.3)continue;
  box(tone(0xbeb9ad,.97+rand()*.055),granite,x,-.165,-141.284,1.145,.215,.118)
 }
 for(const x of [-66.14,-82.125]){
  box(iron,metal,x,-.129,-141.04,.714,.023,.347);
  for(let n=0;n<16;n++)flat(steelGrey,metal,x-.324+.043*n,-.102,-141.04,.018,.346)
 }
 // Short vertical directory with a backlit campus plan in the upper field.
 {
  const x=-57.69,z=-143.94;
  box(steelGrey,steel,x,.058,z,.322,.13,1.278);
  box(iron,metal,x,.18,z,.217,2.342,1.174);
  box(0x272c30,frame,x+.1,.218,z,.061,2.24,1.1);
  plate(0xf4ead0,K.directory,x+.142,1.27,z,1.013,1.134,'e');
  for(let i=0;i<3;i++){
   plate(silver,metal,x+.141,.343+i*.225,z,1.004,.017,'e');
   for(const s of sides)plate(ivory,plain,x+.141,.445+i*.225,z+s*.228,.263+.043*(i%2),.029,'e')
  }
  sign('水利与智能工程学院',x+.154,1.099,z,1.042,.157,'e','#fff6dc','lit');
  box(0xffeed1,lantern,x+.132,2.42,z,.027,.032,.978);
  light(x+.237,2.414,z,2.47,.43);block(x,z,.361,1.26,.48)
 }

 // The old raised lawn spans two different grades. Its four lifted
 // corners let the middle sink below the stone base. Split the sod at
 // each change of grade, underneath the separate winter melt layer.
 group('20 北街/水院草坪 · 环边和院训');
 const g=lawnEdge,E=g.x-g.r,A=g.n+g.r,B=g.s-g.r;
 function curb(a,b,c,d){
  const at=(p,y)=>[p[0],y,p[1]];
  face(0xbfb9aa,granite,at(a,.156),at(c,.156),at(d,.156),at(b,.156));
  face(0x988e7e,granite,at(a,-.036),at(a,.156),at(b,.156),at(b,-.036));
  face(0x908d81,granite,at(d,.097),at(d,.156),at(c,.156),at(c,.097))
 }
 function curbLine(x,z,u,v){
  const l=Math.hypot(u-x,v-z),n=ceil(l/.887);
  const p=(i,h)=>[x+(u-x)*i/n-(v-z)*h/l,z+(v-z)*i/n+(u-x)*h/l];
  for(let i=0;i<n;i++)curb(p(i,0),p(i+1,0),p(i,.129),p(i+1,.129))
 }
 curbLine(-97.125,g.n,E,g.n);
 curbLine(E,g.s,-97.125,g.s);
 curbLine(g.x,A,g.x,B);
 curbLine(-97.125,g.s,-97.125,g.n);
 const grid=planeGrid();
 function sod(l,n,r,s){
  const cuts=(lines,local,a,b)=>[a,...lines.map(local).filter(t=>t>a&&t<b),b];
  const xs=cuts(grid.ax,DX,l,r),zs=cuts(grid.az,DZ,n,s);
  for(let i=1;i<xs.length;i++)for(let j=1;j<zs.length;j++){
   const w=xs[i]-xs[i-1],d=zs[j]-zs[j-1];
   flat(0x758347,K.grass,xs[i]-.5*w,g.y,zs[j]-.5*d,w,d)
  }
 }
 sod(-97.054,g.n+.064,E,g.s-.064);
 sod(E,A,g.x-.064,B);
 for(const s of sides){
  const z=s<0?A:B;
  const arc=(i,d)=>[E+(g.r-d)*cos(i*PI/24),z+(g.r-d)*sin(i*PI/24)];
  for(let i=s<0?-12:0;i<(s<0?0:12);i++){
   curb(arc(i,0),arc(i+1,0),arc(i,.129),arc(i+1,.129));
   const p=j=>{const [x,b]=arc(j,.064);return [x,g.y,b]};
   face(0x758347,K.grass,[E,g.y,z],p(i+1),p(i))
  }
 }
 // 02:04.4–02:05.8 shows both halves of the new college name in the pan.
 // The upper characters overhang their navy backing. The step below carries
 // the small shield and the long school name on a separate plane.
 {
  const x=-58.94,z=-151.91;
  box(0x171f46,metal,x,.139,z,.55,.423,6.677);
  box(0x293563,metal,x,.559,z,.586,.032,6.722);
  for(const s of sides){
   const u=z+1.394*s;
   box(blue,metal,x-.079,.571,u,.255,.522,2.775);
   for(let j=0;j<4;j++){
    const a=u+(.5-j/3)*2.032;
    box(0x272f51,metal,x+.084,.602,a,.102,.475,.096)
   }
   sign(s>0?'水利万物':'建功筑梦',x+.177,.929,u,2.86,.862,'e','#fff5e4','carved')
  }
  plate(0xf5f0d5,K.seal,x+.291,.202,z+3.012,.287,.291,'e');
  sign('中国农业大学',x+.301,.355,z+1.759,2.293,.399,'e','#f3eee1','serif');
  sign('水利与智能工程学院',x+.308,.355,z-1.241,3.694,.414,'e','#f2f2ed','lit');
  block(x,z,.6,6.72,.56,.33);
  for(const a of [-2,1.82]){
   box(iron,metal,x+.84,.134,z+a,.166,.093,.327);
   box(0xffead0,lantern,x+.83,.217,z+a,.109,.018,.263);
   halo(x+.499,z+a,2.6,3.13,.31,true)
  }
 }
 lamp(-58.19,-166.14,5.94,1);
 lamp(-78.697,-166.903,5.68,1);
 lamp(-90.737,-166.903,5.82,1);
 racks(-85.981,-168.35,9,true);
 racks(-63.317,-168.216,8,true);
 flat(0x969896,pave,-98.83,.043,-158.716,3.403,12.381);
 pad(-100.53,-165,-97.12,-152.52);
 racks(-99.509,-159.56,13,false);
 for(const u of [-63.8,-85.424])for(const i of [-1,1])
  flat(0xd6d0bf,paint,u+i*3.637,.046,-171.22,.058,2.468);

 // 02:08–02:14. An open, curved canopy projects from the five-storey
 // south elevation. The old rectangular link farther west remains in place.
 group('20 北街/水院 · 弧形雨棚和玻璃门厅');
 const p=portico,x0=p.x;
 const landing=p.base+p.steps*p.rise;
 box(0xb69c7d,plaster,x0,-.092,-173.179,10.861,4.295,1.127);
 box(0x989184,granite,x0,.032,-172.645,10.963,.661,.065);
 block(x0,-173.15,10.92,1.09,.73);
 // The measured facade extends farther north than the old base collider.
 block(-91.7,-188.03,72.56,5.51,0);
 for(let j=0;j<p.steps;j++){
  const edge=p.toe-j*p.tread,y=p.base+(j+1)*p.rise;
  box(j%2?0xafa99a:0xbfb8a8,granite,x0,y-p.rise,(p.door+edge)/2,p.half*2,p.rise,edge-p.door);
  for(const d of [.043,.096])flat(0x797671,metal,x0,y+.004,edge-d,p.half*2-.085,.021)
 }
 for(const s of sides){
  const x=x0+s*(p.half+.065);
  box(0xb2a694,granite,x,.04,-171.482,.109,.592,2.285);
  block(x,-171.382,.116,2.477,.4,.26);
  box(0xb9ad99,stone,x0+s*3.926,.05,-172.468,2.238,3.827,.318);
  plate(0x819295,lit,x0+s*3.926,1.045,-172.286,1.877,2.366);
  box(iron,frame,x0+s*3.926,2.725,-172.261,1.877,.072,.057);
  for(const a of sides)box(iron,frame,x0+s*3.926+.334*a,1.042,-172.262,.049,1.703,.061);
  block(x0+s*3.926,-172.411,2.247,.367,.4)
 }
 box(graphite,frame,x0,.562,-172.547,5.163,3.442,.113);
 for(let j=0;j<4;j++){
  const x=x0+(j-1.5)*1.235;
  plate(0x81928e,lit,x,landing+.081,-172.475,1.159,2.43);
  plate(0x738489,glass,x,3.236,-172.47,1.16,.42);
  box(0xb6b8b0,metal,x,landing+.032,-172.45,1.176,.104,.071);
  box(0xaab0ac,metal,x,1.734,-172.453,1.174,.081,.059);
  const grip=x+(j%2?-.469:.469);
  post(silver,steel,grip,1.262,-172.311,.022,.87,8);
  for(const y of [1.31,2.046])line(silver,[grip,y,-172.469],[grip,y,-172.31]);
  block(x,-172.527,1.235,.162,.28)
 }
 box(0x331615,frame,x0,3.737,-172.464,5.01,.426,.145);
 // Keep the night marquee as light segments. The moving copy is illegible.
 for(let i=0;i<16;i++){
  const x=x0+(i-7.5)*.287;
  for(let j=0;j<3;j++)plate(0xf15b39,plain,x,3.822+j*.087,-172.369,.14+.09*rand(),.048)
 }
 const arc=(i,y,d=0)=>[x0+(4.418+d)*cos(PI*i/24),y,-172.459+(3.815+d)*sin(PI*i/24)];
 for(let j=0;j<24;j++){
  const a=(y,d)=>arc(j,y,d),b=(y,d)=>arc(j+1,y,d);
  face(0xd4c2a3,stone,a(4.155),a(5.042),b(5.042),b(4.155));
  face(0x8e8575,metal,a(4.155,-.213),a(4.155),b(4.155),b(4.155,-.213));
  face(0xc5bba9,metal,a(5.042),a(5.042,-.262),b(5.042,-.262),b(5.042));
  face(0xa08e77,stone,b(4.15,-.216),b(5.04,-.216),a(5.04,-.216),a(4.15,-.216));
  const hub=[x0,4.799,-172.459];
  face(0x829394,glass,hub,b(4.322,-.179),a(4.322,-.179));
  face(0xc6bda7,metal,hub,a(4.322,-.179),b(4.322,-.179));
  if(!(j%2))line(0x836c57,hub,a(4.254,-.167),.039)
 }
 for(const i of [1,6,18,23]){
  const [x,,z]=arc(i,0,-.229);
  box(cream,stone,x,.038,z,.452,4.185,.474);
  box(0x9e917c,granite,x,.036,z,.496,.195,.514);
  block(x,z,.486,.51,.641,.32)
 }
 for(const s of sides){
  box(0xefe6cc,lantern,x0+s*1.57,4.165,-171.137,.939,.045,.127);
  light(x0+s*1.57,4.14,-171.137,5.2,.79)
 }
 // Window bays above the portico are broad stair landings. The rest of
 // the elevation has split casements, louvred condensers and ground cages.
 for(let j=1;j<5;j++){
  const y=j*3.923;
  box(0xc5af91,plaster,x0,y+.055,-172.949,5.346,3.93,.695);
  box(iron,frame,x0,y+.52,-172.577,4.672,3.092,.083);
  for(let i=0;i<5;i++){
   const x=x0+(i-2)*.91;
   plate(0x4c5d65,j===3&&i<2?lit:glass,x,y+.597,-172.521,.845,2.929)
  }
  box(iron,metal,x0,y+2.64,-172.493,4.657,.076,.048)
 }
 for(let i=7;i<=18;i++){
  if(i===14)continue;
  const x=-125.61+i*3.788;
  if(i<13||i>15){
   for(let j=-6;j<=6;j++)box(steelGrey,metal,x+j*.192,.903,-172.915,.018,2.384,.022);
   for(const y of [.872,1.777,2.408,3.272])box(silver,metal,x,y,-172.913,2.455,.034,.048)
  }
  for(let j=1;j<5;j++){
   if(i%4===2)continue;
   plate(0x7c7b75,K.ac,x+1.008,.165+j*3.923,-172.801,.565,.547)
  }
 }
 box(0xb8b293,metal,-86.761,20.452,-173.241,60.316,.31,.392);
 box(0xffedc9,lantern,-86.761,20.561,-173.018,60.218,.071,.079);
 for(const z of [-176.402,-180.254,-184.106,-187.958]){
  for(let i=-6;i<=6;i++)box(silver,metal,-55.007,1.008,z+i*.197,.023,2.345,.019);
  for(const y of [1.003,1.909,2.436,3.339])
   box(steelGrey,metal,-55.005,y,z,.054,.041,2.519);
  for(const s of sides)box(steelGrey,metal,-55.121,1.008,z+s*1.258,.288,2.36,.039);
  box(0x8f897d,granite,-55.151,.934,z,.405,.084,2.58)
 }

 // 02:22–02:42. The first checkpoint is an independent low canopy beside
 // the east wall of the college. The stone gate with globes is farther north.
 group('22 北门/水院东侧 · 传达室与平顶门廊');
 const t=turnstile,Z=t.z,X=-53.967;
 pad(-55.35,-191.63,-43.68,-172.973);
 flat(0x878889,pave,-52.136,.029,-182.064,5.962,19.173);
 flat(0x939089,pave,-44.898,.027,-183.24,2.683,16.73);
 for(const s of sides){
  flat(0xd7cead,paint,-50.844+s*.734,.033,Z,.054,6.911);
  flat(0xe1d8b3,paint,-51.949+s*.087,.034,Z,.016,6.356)
 }
 box(0x555e60,metal,X,.028,Z,1.802,2.556,3.988);
 box(0x818688,metal,X,.026,Z,1.854,.187,4.035);
 box(0x586263,metal,-52.269,2.578,Z,5.378,.334,4.287);
 box(0x383f43,frame,-52.269,2.891,Z,5.439,.082,4.316);
 box(0x818688,metal,-52.269,2.967,Z,5.524,.048,4.409);
 box(0xd3d1c6,metal,-51.38,2.525,Z,3.482,.057,4.092);
 for(let j=0;j<11;j++)box(0x96968d,metal,-52.969+j*.322,2.518,Z,.012,.01,4.082);
 block(-54.046,Z,2.068,4.031,.928);entry(X,Z,1.8,3.988);
 // Lowering the panel line here keeps the sill below the visitor's eye.
 for(const dir of ['s','e','n','w']){
  const side=dir==='s'||dir==='n',front=dir==='s'||dir==='e'?1:-1;
  const width=side?1.39:3.303,N=side?2:4;
  const at=(u,y,d)=>[X+(side?u:d*front),y,Z+(side?d*front:u)];
  const b=(c,k,y,w,h,d,a,v=0)=>box(c,k,...at(v,y,a),side?w:d,h,side?d:w);
  const edge=side?1.994:.901;
  b(ivory,metal,.929,width+.158,1.363,.114,edge);
  b(iron,frame,.984,width+.055,1.263,.065,edge+.048);
  for(let i=0;i<N;i++){
   const u=(i-(N-1)/2)*width/N;
   plate(i%2?0x657782:0x596d77,glass,...at(u,1.032,edge+.09),width/N-.039,1.172,dir);
   b(silver,metal,1.01,.041,1.207,.061,edge+.091,u+width/(2*N))
  }
  b(silver,metal,.899,width+.205,.075,.189,edge+.06);
  for(let j=0;j<7;j++)b(0x434b4e,frame,.257+j*.091,width+.326,.008,.021,edge+.008)
 }
 for(let i=0;i<5;i++)extinguisher(X-.445+i*.201,Z+2.135,.029);
 block(X,Z+2.166,1.213,.255,.43);
 for(const s of sides){
  const z=Z+1.921*s;
  box(0x676f72,metal,-49.748,.014,z,.147,2.583,.169);
  box(silver,metal,-49.748,.026,z,.219,.165,.237);
  block(-49.748,z,.221,.237,.48);
  post(0x9d9d93,steel,-51.186,2.459,Z+s*1.147,.213,.064,14);
  post(0xffffe4,lantern,-51.186,2.437,Z+s*1.147,.184,.028,14);
  light(-51.186,2.433,Z+s*1.147,3.83,.76)
 }
 // Staggered door cabinets, padlocks and a shallow awning at the corner.
 box(0x565c5e,K.zinc,-54.653,.031,-182.873,.638,2.049,1.303);
 box(iron,metal,-54.631,2.055,-182.873,.733,.119,1.423);
 for(const s of sides){
  box(0x747b7e,metal,-54.341,.119,-182.873+s*.319,.067,1.861,.62);
  box(iron,frame,-54.285,1.026,-182.873+s*.104,.07,.169,.058);
  plate(0x43484a,K.slat,-54.29,.25,-182.873+s*.32,.486,.312,'e')
 }
 block(-54.617,-182.873,.715,1.396);
 const pitX=-49.859,pitZ=-179.807;
 flat(0x6a5642,K.litter,pitX,.052,pitZ,1.245,1.273);
 for(const s of sides){
  box(0xbab6aa,granite,pitX+.649*s,-.132,pitZ,.075,.203,1.354);
  box(0xbab6aa,granite,pitX,-.132,pitZ+s*.643,1.232,.202,.081)
 }
 tree(pitX,pitZ,10.146,2.768,0);
 post(0xd3d0c1,K.trunk,pitX,.055,pitZ,.2,1.149,11,.159);
 block(pitX,pitZ,.397,.397,.64);
 group('22 北门/内闸 · 不锈钢机箱、通行指示和翻开的翼门');
 for(const [i,x] of [t.west,t.middle,t.east].entries()){
  // Two return faces cap each hollow under the projecting polished lid.
  box(0x777f80,steel,x,.031,Z,.239,.126,1.938);
  box(steelGrey,steel,x,.153,Z,.212,.212,1.885);
  box(0x686e70,metal,x,.352,Z,.18,.063,1.827);
  box(steelGrey,steel,x,.894,Z,.237,.126,1.931);
  box(silver,steel,x,1.015,Z,.253,.025,1.962);
  box(graphite,frame,x,1.039,Z,.216,.012,1.888);
  block(x,Z,.263,1.956,.41,.29);
  for(const s of sides){
   const dir=s>0?'s':'n',z=Z+s*.879,lip=Z+s*.994;
   box(0xa2aaaa,steel,x,.28,z,.217,.669,.211);
   box(iron,metal,x,.158,lip,.212,.866,.025);
   plate(green,plain,x,.179,lip+s*.017,.184,.776,dir);
   plate(i?0x7cdd9e:0x995548,plain,x,.996,lip+s*.021,.183,.027,dir);
   sign(i?'↑':'−',x,.824,lip+s*.026,.156,.171,dir,i?'#d8ffe0':'#ff8373','lit');
   for(let j=0;j<4;j++)plate(0xbdcfc1,plain,x,.284+j*.083,lip+s*.021,.086,.014,dir);
   // Recessed contact pad on the lid.
   flat(0x818989,steel,x,1.054,Z+s*.731,.152,.234);
   flat(0x202c37,glass,x,1.056,Z+s*.731,.133,.214);
   for(const d of sides)box(0xbec5c0,metal,x+d*.111,.415,Z+s*.403,.025,.491,.044)
  }
  box(steelGrey,metal,x,.395,Z,.213,.521,.197);
  for(const s of sides){
   const dir=s>0?'s':'n',z=Z+s*.466;
   post(silver,steel,x,1.049,z,.038,.137,8,.028);
   box(0xc3cbc6,steel,x,1.165,z,.207,.322,.087);
   box(iron,frame,x,1.173,z+.04*s,.183,.302,.023);
   plate(0x668a96,glass,x,1.208,z+s*.056,.167,.202,dir);
   plate(0x8cb4b2,plain,x,1.226,z+s*.061,.15,.039,dir);
   tube(0x262829,frame,[x,1.438,z+.052*s],[x,1.438,z+.064*s],.014,.014,8)
  }
 }
 for(const s of sides){
  // One pair is latched across the left lane. On the right both leaves
  // are parked parallel to the cabinets, leaving 1.42 surveyed metres.
  const closed=(t.middle+t.west)/2+s*.213;
  box(0x8c9ca1,glass,closed,.306,Z,.413,.536,.031);
  box(0xb0bebb,steel,closed,.83,Z,.405,.018,.039);
  box(green,metal,closed,.316,Z,.133,.52,.053);
  box(0xb84842,plain,closed,.563,Z,.139,.056,.064);
  const x=s>0?t.east-.151:t.middle+.151;
  box(0x9eacad,glass,x,.341,Z+.308,.034,.517,.576);
  box(silver,steel,x,.85,Z+.308,.042,.019,.576);
  box(green,metal,x,.351,Z+.491,.049,.494,.159);
  plate(ivory,K.seal,x-s*.031,.709,Z+.491,.108,.108,s>0?'w':'e');
  sign('↑',x-s*.033,.565,Z+.491,.128,.163,s>0?'w':'e','#f5fff4','lit');
  block(x,Z+.298,.055,.604,0)
 }
 block((t.west+t.middle)/2,Z,t.middle-t.west,.102,0);
 // Keep the opening between the cab and the college too narrow for a
 // shortcut. A separate pedestrian lane remains clear in both directions.
 block(-54.991,Z,.452,3.985,0);
 group('22 北门/内闸 · 机动车道白护栏和道闸');
 function lowRail(x,n,s,y){
  const length=s-n,panels=ceil(length/2.24);
  for(const h of [.109,.598])box(ivory,metal,x,y+h,(n+s)/2,.053,.05,length);
  for(let i=0;i<=panels;i++){
   const z=n+length*i/panels;
   box(0x666b66,metal,x,y,z,.353,.046,.174);
   box(ivory,metal,x,y+.036,z,.077,.657,.078);
   box(0xe3bb4e,plain,x,y+.547,z,.083,.067,.089);
   if(i===panels)break;
   for(let j=1;j<10;j++)box(ivory,metal,x,y+.153,z+j*length/(panels*10),.029,.45,.042)
  }
  block(x,(n+s)/2,.148,length,.28,.29)
 }
 lowRail(-49.578,-190.614,-181.528,-.124);
 lowRail(-44.198,-190.52,-181.887,.019);
 box(0x606361,stone,-46.884,-.145,Z,.571,.236,4.182);
 for(let i=0;i<12;i++)box(i%2?graphite:0xe3b042,paint,-46.884,.022,Z+(i-5.5)*.347,.61,.086,.344);
 block(-46.884,Z,.625,4.19,.48);
 for(const s of sides){
  const z=Z+s*1.133,x=-46.884;
  box(0xc4c8c3,metal,x,.103,z,.414,.93,.436);
  box(iron,frame,x,1.027,z,.446,.107,.458);
  post(0xa1a9a3,metal,x,1.102,z,.04,.644,8);
  box(iron,frame,x,1.721,z,.524,.262,.121);
  plate(0x73453e,plain,x,1.753,z+s*.069,.456,.172,s>0?'s':'n');
  for(let i=0;i<8;i++){
   const at=k=>[x+s*(.148+k*.248),1.069+k*.089,z];
   tube(i%2?ivory:0xb93625,metal,at(i),at(i+1),.078,.078,4,false)
  }
  block(x+1.24*s,z,1.999,.152,.21)
 }
 lamp(-54.395,-191.243,3.876,1,true);
 cover(-51.618,-193.279,-.043,.396);

 // 02:44–03:07. From the side of the college the path bends away from
 // the barrier. A screen of pruned trees hides the low ventilation room.
 group('22 北门/家属区步道 · 路缘、禁停牌和树池');
 pad(-84.16,-250.74,-80.53,-213.83);
 pad(-85.75,-241.69,-80.49,-227.03);
 pad(-84.08,-267.19,-81.52,-249.72);
 flat(0x94918b,pave,-82.579,.031,-243.703,2.882,46.666);
 flat(0x969489,strip,-82.371,.034,-217.144,3.279,6.557);
 flat(0xa7a397,pave,-84.675,.029,-234.51,2.15,14.668);
 // Scored edging and a drain line alternate with short reflective inserts.
 for(let j=0;j<67;j++){
  const z=-214.01-j*.774;
  if(z> -227.05||z< -241.82){
   box(tone(0xaaa596,.942+rand()*.082),granite,-84.063,-.158,z,.116,.273,.761)
  }
  if(z< -249.38)continue;
  box(tone(0xbdb9ad,.934+rand()*.077),granite,-81.076,-.127,z,.124,.165,.761);
  if(j%3===2)flat(0xe1dcc9,paint,-81.403,.042,z,.112,.179)
 }
 for(const [x,z,w,d] of [[-86.624,-220.237,5.06,13.46],[-85.226,-245.981,2.283,8.686],[-88.993,-258.523,9.39,7.872]]){
  flat(0x89845f,K.litter,x,.07,z,w,d)
 }
 for(const [x,z,h,w] of [[-86.26,-214.86,4.4,1.56],[-85.13,-216.94,4.1,1.43],[-87.58,-218.71,4.8,1.77],
  [-84.97,-220.97,5.43,1.89],[-85.87,-222.51,3.6,1.23],[-85.2,-226.87,6.77,2.03],
  [-85.38,-243.01,7.54,2.21],[-85.02,-248.98,5.7,2.18],[-87.02,-257.97,8.52,2.82]]){
  tree(x,z,h,w,0);
  post(0xd0ccc0,K.trunk,x,.064,z,.132,1.066,8,.102)
 }
 for(const z of [-213.98,-215.84,-217.7,-219.56])bollard(-81.033,z);
 cover(-79.981,-212.912,-.033,.364);
 lamp(-84.36,-215.21,5.23);
 lamp(-81.276,-223.63,4.41,1,true);
 lamp(-84.539,-242.18,4.52);
 lamp(-81.112,-249.895,4.15,1,true);
 {
  const x=-84.36,z=-215.21;
  box(ivory,metal,x+.134,1.341,z,.054,.981,.601);
  box(0x273174,metal,x+.167,1.363,z,.024,.939,.561);
  for(const [j,word] of ['行人道路','禁止停车'].entries())
   for(const [i,glyph] of [...word].entries())
    sign(glyph,x+.185,2.174-i*.22,z+.128-j*.251,.188,.212,'e','#ffffff');
  box(0x8d682e,metal,x-.411,.078,z+.73,.114,3.194,.118);
  box(0xc5943e,metal,x-.411,3.177,z+.73,.155,.276,.154);
  box(0x315d4b,metal,x-.411,2.934,z+.583,1.181,.19,.067);
  box(0x325848,metal,x-.357,2.719,z+.73,.062,.167,1.368)
 }
 {
  const x=-88.247,z=-222.536;
  box(0xb8b5a7,plaster,x,-.112,z,2.608,2.215,3.493);
  box(0x797b72,metal,x,2.085,z,2.949,.142,3.812);
  for(const s of sides){
   plate(iron,K.slat,x+1.317,1.262,z+s*.799,1.354,.666,'e');
   plate(iron,K.slat,x,1.26,z+s*1.759,2.154,.67,s>0?'s':'n')
  }
  block(x,z,2.64,3.521,.94);
  entry(x,z,2.61,3.5)
 }

 // 03:00. Glazed corner balconies on the approach-facing wall. The
 // long east elevation, projecting roof and paired columns are in north.
 group('22 北门/41 号楼 · 南侧封窗阳台');
 for(let j=0;j<18;j++){
  const y=j*3.1;
  for(const i of [0,1,2,3,4,5]){
   const x=-88.591-i*3.329,balcony=i===0||i===3||i===4;
   const z=balcony?-225.437:-226.296;
   if(balcony){
    box(0x948e83,stone,x,y-.019,z-.437,3.329,3.112,.876);
    box(0xd3cec2,stone,x,y+.072,z-.341,3.327,.522,.794);
    const side=i===4?-1:1;
    plate(0x4b575e,K.window,x+side*1.676,y+.687,z-.438,.762,2.183,side<0?'w':'e')
   }
   const count=balcony?4:2,w=balcony?3.15:2.041;
   plate(0xbebdb7,metal,x,y+.592,z+.035,w+.096,2.418);
   for(let k=0;k<count;k++){
    const litHere=(i*43+j*37+k%2)%9===3;
    plate(litHere?0x8f9085:0x525b61,litHere?lit:K.window,x+(k-(count-1)*.5)*w/count,y+.676,z+.056,w/count-.037,2.231)
   }
   plate(0xc1c1b5,metal,x,y+2.254,z+.071,w,.062)
  }
 }
 for(const x of [-88.591,-98.578,-101.907])block(x,-225.856,3.314,1.043,.44);

 // 03:12–03:20. Keep the service placard distinct from the two
 // silver notice cases. The documents behind the glass aren't legible.
 group('22 北门/社区告示栏');
 {
  const x=-84.64,z=-224.53;
  for(const u of [-1.487,0,1.487]){
   post(silver,steel,x,-.083,z+u,.044,2.62,8);
   post(steelGrey,metal,x,.059,z+u,.097,.083,9)
  }
  for(const s of sides){
   const a=z+s*.744;
   box(0xa5a59d,metal,x,.709,a,.09,1.556,1.442);
   plate(0x605e59,frame,x+.052,.748,a,1.363,1.472,'e');
   plate(0xb0ada4,glass,x+.069,.793,a,1.285,1.39,'e');
   for(let j=0;j<3;j++)for(let i=0;i<2;i++){
    const b=a+(j-1)*.403,y=.877+i*.601+.035*rand();
    plate(tone(0xdbd6c4,.88+.12*rand()),plain,x+.08,y,b,.344,.507,'e');
    plate(i?0x7a898d:0x98685d,plain,x+.083,y+.431,b,.26,.029,'e');
    for(let k=0;k<5;k++)plate(0x8e8d86,plain,x+.083,y+.097+k*.054,b,.175+rand()*.092,.012,'e')
   }
   line(steelGrey,[x,2.225,a],[x+.351,2.474,a],.021)
  }
  box(0x646764,metal,x+.066,2.47,z,.743,.059,3.363);
  box(0xa5a7a0,steel,x+.066,2.529,z,.796,.037,3.439);
  box(0xffefd1,lantern,x+.233,2.45,z,.055,.035,2.848);
  light(x+.208,2.442,z,3.69,.434);
  block(x,z,.167,3.08,.65);
  const u=-84.292,v=-222.543;
  box(0xc37039,metal,u,.056,v,.141,1.66,.546);
  plate(ivory,plain,u+.082,.409,v,.47,.789,'e');
  plate(0x915333,plain,u+.089,.909,v,.374,.106,'e');
  for(const a of sides)plate(0x747b78,plain,u+.089,.613,v+a*.114,.157,.162,'e');
  block(u,v,.168,.581,.34)
 }

 // 03:22–03:30. One continuous grade, a level turn beside the doors,
 // then four steps facing the road. Make the rail openings real so the
 // return walk can climb the steps and go down the slope.
 group('22 北门/41 号楼 · 无障碍坡道、平台和入口');
 {
  const r=ramp41,{l,n,bend,toe,base,rise,tread,steps}=r;
  const e=r.r,top=base+rise,run=toe-bend,mid=(l+e)/2;
  const edge=e+steps*tread;
  const at=(x,z)=>[x,base+rise*(toe-z)/run,z];
  face(0xb4afa2,granite,at(l,toe),at(e,toe),at(e,bend),at(l,bend));
  face(0x89887c,stone,[e,-.106,toe],[e,-.106,bend],at(e,bend),at(e,toe));
  face(0x88857c,stone,[l,-.106,bend],[l,-.106,toe],at(l,toe),at(l,bend));
  box(0xbab7a9,granite,mid,-.106,(bend+n)/2,e-l,top+.106,bend-n);
  for(let i=0;i<steps;i++){
   const x=e+(i+.5)*tread,y=top-i*rise/steps;
   box(i%2?0xa9a79b:0xbdb9ae,granite,x,-.103,(bend+n)/2,tread,y+.103,bend-n);
   for(const d of [.061,.109])flat(0x696861,metal,x+tread/2-d,y+.004,(bend+n)/2,.021,bend-n-.09)
  }
  for(let j=1;j<23;j++){
   const z=toe-run*j/23,y=at(mid,z)[1];
   flat(0x98958b,granite,mid,y+.003,z,e-l-.143,.024)
  }
  function handrail(a,b,count){
   const point=(i,h)=>a.map((v,k)=>v+(b[k]-v)*i/count+(k===1?h:0));
   for(let j=0;j<=count;j++){
    line(steelGrey,point(j,-.009),point(j,.977),.019,7);
    post(silver,steel,...point(j,0),.052,.049,8)
   }
   for(const y of [.079,.681,.971])line(silver,point(0,y),point(count,y),y>.94?.033:.022,8);
   block((a[0]+b[0])/2,(a[2]+b[2])/2,Math.abs(a[0]-b[0])+.053,Math.abs(a[2]-b[2])+.053,.11,.16)
  }
  for(const x of [l+.037,e-.037])handrail(at(x,toe),at(x,bend),8);
  for(const z of [n+.038,bend-.038])handrail([e,top,z],[edge,base+rise/steps,z],2);
  handrail([l,top,n+.038],[e-.054,top,n+.038],2);
  // Existing portico in north.mjs has a pair of stone supports and
  // a deep slab. Fit a recessed door between them at the top of the run.
  for(const z of [-241.396,-236.104])block(-84.18,z,.366,.366,.37);
  block(-86.32,-238.75,1.198,24.86,.28);
  box(0xafa99d,stone,-85.587,-.078,(n+bend)/2,.265,top+.078,bend-n);
  box(iron,frame,-85.677,top,-238.685,.147,2.666,2.737);
  for(const s of sides){
   const z=-238.685+s*.619;
   plate(0x6d7f82,lit,-85.593,top+.103,z,1.154,2.248,'e');
   plate(0x617078,glass,-85.589,top+2.401,z,1.166,.191,'e');
   box(silver,metal,-85.563,top+.864,z,.062,.064,1.146);
   post(silver,steel,-85.459,top+.61,z-s*.464,.023,.711,7)
  }
  box(0xffebc0,lantern,-84.872,3.298,-238.687,.191,.039,1.629);
  light(-84.875,3.276,-238.687,3.97,.61);
  block(-85.648,-238.683,.234,2.725,.19);
  cover(-82.22,-243.138,.033);
  cover(-85.05,-244.236,.072,.472);
  cover(-84.966,-246.413,.072,.357);
  racks(-84.792,-247.904,2,false)
 }

 // 03:34–03:46. The western hut and globe piers are already modelled.
 // Use the clear strip on the inside of the existing short white rail.
 group('22 北门/西岗亭 · 窗贴、灭火器和通行栏');
 {
  const x=-83.999,z=-252.85;
  plate(0xc2bfae,plain,x+.123,1.773,z-.559,.616,.442,'e');
  for(const y of [1.813,2.115])plate(0x59718c,plain,x+.127,y,z-.559,.594,.043,'e');
  for(let i=0;i<3;i++)plate(0x8d8e8b,plain,x+.129,1.913+i*.049,z-.559,.434,.019,'e');
  for(const v of [-254.22,-254.441]){
   extinguisher(-83.806,v,.112)
  }
  block(-83.811,-254.313,.218,.45,.18);
  box(steelGrey,steel,-83.831,.105,-252.43,.076,1.921,.045);
  box(0xb9b7a9,metal,-83.776,.931,-252.259,.084,.045,.274);
  block(-84.158,-260.766,.233,11.784,.21);
  for(const v of [-256.244,-257.282]){
   box(0x4c5655,metal,-83.849,.031,v,.062,1.077,.064);
   box(iron,metal,-83.849,.031,v,.194,.061,.093)
  }
  box(steelGrey,metal,-83.845,1.039,-256.763,.069,.068,1.11);
  box(0xb9b9a9,metal,-83.853,.201,-256.767,.05,.807,.941);
  plate(0x42729b,plain,-83.819,.356,-256.767,.899,.108,'e');
  block(-83.835,-256.77,.128,1.154,.2);
  // The narrow leaf litter seam terminates at the west stone pier.
  flat(0x817158,K.litter,-83.858,.045,-262.238,.334,8.748);
  for(let j=0;j<29;j++){
   const a=-83.96+.253*rand(),b=-258.04-8.417*rand();
   face(tone(0xa9814c,.78+.37*rand()),K.dryleaf,[a,.051,b],[a+.043,.054,b+.047],[a+.06,.058,b-.037])
  }
  light(-83.51,2.629,-253.099,4.116,.459)
 }

 // The view through the gate ends at the bend on the far bank of
 // Shibanfang South Road. Leave the median break and the road to the
 // northern residences open. Keep the existing roadside trees and lamps.
 group('22 北门/石板房南路 · 对岸绿带与行道树');
 function clippedHedge(l,r,z,y,d,h){
  const count=ceil((r-l)/2.37),pitch=(r-l)/count;
  for(let i=0;i<count;i++){
   const end=i===0||i===count-1;
   const x=l+(i+.5)*pitch,top=h*(.92+.16*rand())*(end?.81:1);
   const shade=tone(0x486737,.89+.18*rand());
   box(shade,K.hedge,x,y,z,pitch-.008,top*.73,d*(end?.87:1));
   box(tone(shade,1.068),K.hedge,x,y+top*.716,z+.033,pitch-.027,top*.284,d*(end?.69:.86))
  }
 }
 for(const [l,r] of [[-104.7,-86.64],[-72.28,-54.23]]){
  clippedHedge(l,r,-302.621,.111,.912,.61)
 }
 clippedHedge(-92.28,-60.29,-319.83,-.169,1.874,1.27);
 for(const [x,z,h,w,style] of [
  [-91.23,-322.82,10.29,3.54,2],[-84.72,-321.97,12.28,3.93,2],
  [-78.1,-322.19,11.47,3.89,2],[-71.21,-321.86,11.94,3.72,2],
  [-64.34,-321.45,10.49,3.67,2],[-58.17,-322.73,11.14,3.67,2],
  [-88.08,-326.73,8.43,2.39,4],[-80.78,-328.35,9.87,2.82,4],
  [-73.68,-326.41,8.16,2.52,4]
 ])tree(x,z,h,w,style)
}
