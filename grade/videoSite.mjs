// Supplemental geometry from the three 15 December clips. Coordinates are estimates.
import {northGate} from './north.mjs';
export function videoSite(api){
 const {box,flat,face,front,tube,post,oval,block,halo,sign,tree,group,tone,K,sedan,cycle,bin}=api;
 const {plain,stone,glass,frame,pave,strip,brick,hedge,grass,metal,window,road,slat,wood,lit,lantern,tile}=K;
 const {cos,sin,PI}=Math;
 const pale=0xe2dccb,white=0xe7e6dc,coal=0x283039,rim=0x8a9294,sill=0xb2afa5,sky=0x496579;
 const sides=[-1,1];
 // Along a north–south wall. Local horizontal coordinates increase towards
 // the camera's right hand. This permits one-sided window laminations.
 function elevation(x,z,d=1){
  function plate(c,k,u,y,v,w,h){
   const l=z-d*(u-w*.5),r=z-d*(u+w*.5),X=x+v*d;
   face(c,k,[X,y,l],[X,y,r],[X,y+h,r],[X,y+h,l])
  }
  function beam(c,k,u,y,v,w,h,t){box(c,k,x+v*d,y,z-d*u,t,h,w)}
  return {plate,beam}
 }
 function cone(x,z,y){
  post(0x303033,frame,x,y,z,.245,.047,8,.211);
  post(0x222328,plain,x,y+.042,z,.151,.513,12,.068);
  post(0xf0e9da,plain,x,y+.555,z,.069,.065,12,.058);
  post(0xd03b2c,plain,x,y+.62,z,.059,.121,12,.04);
  post(0x252528,plain,x,y+.741,z,.041,.109,12,.023);
  block(x,z,.34,.34,.48,.25)
 }
 function rowTrees(x,z,dx,dz,count){
  for(let i=0;i<count;i++){
   const X=x+i*dx,Z=z+i*dz;
   tree(X,Z,10.8+sin(i*3.41),2.7+.53*cos(i*2.67));
   if(!(X>-68&&X<69&&Z>-150&&Z<153))block(X,Z,.36,.36,.84,.67);
  }
 }
 west();
 north();
 sports();
 northGate(api);
 function west(){
  const Z=-99.22;
  group('19 西门/退进门厅和斜收石柱');
  // The two bronze door pairs are behind three folded stone pilasters.
  // Their upper ends project out to the main outside line at 9.56 m.
  const {plate,beam}=elevation(-25.74,Z,-1);
  beam(coal,frame,0,.026,-.082,15.26,9.67,.179);
  for(const s of sides)box(0xc6bda9,stone,-27.52,.02,Z+7.575*s,3.75,9.63,.123);
  for(let i=0;i<15;i++){
   const u=(i-7)*1.001;
   for(let j=0;j<6;j++){
    const y=.342+j*1.53;
    plate(tone(sky,1+.107*sin(i*4+j*3)),j>2&&(i+j)%4===1?lit:glass,u,y,.026,.962,1.48);
   }
   beam(0x343d40,frame,u+.497,.349,.062,.047,9.21,.082)
  }
  for(let j=0;j<=6;j++)beam(coal,frame,0,.308+j*1.53,.075,15.15,.057,.111);
  for(const u of [-4.88,0,4.88]){
   const W=1.68;
   const pie=(y,x,Y,X,c)=>{
    const a=[x,y,Z+u-W*.5],b=[x,y,Z+u+W*.5],p=[X,Y,a[2]],q=[X,Y,b[2]];
    face(c,stone,a,b,q,p);
    face(0xc2b7a4,stone,p,[-25.88,Y,a[2]],[-25.88,y,a[2]],a);
    face(0xc8bea8,stone,b,[-25.88,y,b[2]],[-25.88,Y,b[2]],q);
    face(0x81786a,plain,[-25.88,y,a[2]],[-25.88,y,b[2]],b,a)
   };
   for(let i=0;i<4;i++)pie(.336+i*.837,-26.05,.336+(i+1)*.837-.015,-26.05,tone(pale,1+.018*sin(i+u)));
   for(let i=0;i<6;i++)pie(3.684+i*.92,-26.05-i*.5565,3.684+(i+1)*.92-.013,-26.05-(i+1)*.5565,tone(0xd6c5a6,.986+.031*sin(17*i+u)));
   box(pale,stone,-27.57,9.18,Z+u,3.66,.415,W);
   block(-25.895,Z+u,.344,W,.91,.38)
  }
  for(let i=0;i<14;i++)box(tone(0xbcb6a7,.96+.046*cos(i)),stone,-27.52,9.56,Z+(i-6.5)*1.085,3.72,.084,1.063);
  for(const s of sides){
   const u=s*2.44;
   beam(0x37282c,metal,u,.341,.152,2.05,2.512,.14);
   for(const t of sides){
    const a=u+t*.483;
    beam(0x654849,metal,a,.381,.232,.94,2.417,.091);
    beam(0x94745a,metal,a,1.254,.283,.426,.796,.019);
    plate(0x6c7b78,glass,a,1.288,.302,.361,.725);
    const b=a-t*.334;
    for(const y of [1.182,1.514])beam(0xbba27a,metal,b,y,.324,.033,.031,.1);
    post(0xe5d0a7,metal,-26.112,1.169,Z+b,.017,.362,7);
    beam(0x947163,metal,a,.395,.285,.916,.092,.028)
   }
   block(-25.905,Z+u,.346,2.091,.47,.25);
   halo(-26.64,Z+u,5.3,3.7,.54);
   for(let j=0;j<3;j++)box(0xffedd2,lantern,-26.56-j*.969,9.492,Z+u,.128,.072,1.72);
  }
  group('19 西门/三步台阶与防滑槽');
  for(let i=0;i<=3;i++){
   const near=-32.15+i*.427,y=.021+i*.106;
   box(i%2?0xb0aea7:0xc8c7c1,pave,(near-25.69)*.5,-.015,Z,-25.69-near,y+.015,15.03);
   if(i){
    box(0x878483,stone,near-.012,y-.056,Z,.061,.052,15.06);
    for(let j=0;j<3;j++)flat(0x71736f,metal,near+.06+j*.038,y+.002,Z,.014,15.014)
   }
  }
  for(const s of sides)for(let i=0;i<7;i++)box(0xb4aca0,stone,-26.2-i*.718,.339,Z+s*7.442,.702,.031,.131);
  // Temporary red and ochre display panel beside the north door in clip 43.
  const board=elevation(-28.68,Z-5.79,-1);
  board.beam(0xa33d30,wood,0,.34,0,2.265,2.382,.095);
  for(let j=0;j<12;j++)board.plate(0xd7984b-0x030905*j,plain,0,.354+j*.117,.055,2.237,.12);
  for(const s of sides)board.beam(0xa99e8d,metal,s*.927,.34,0,.082,.074,.55);
  for(let j=0;j<4;j++)board.plate(0xf4ca8b,plain,0,1.283+j*.087,.065,1.57-.11*(j%3),.017);
  board.plate(0xefb96d,plain,0,2.341,.066,.668,.03);
  for(let j=-1;j<=1;j++)board.plate(0xffe1a1,plain,j*.46,1.857,.074,.421,.034);
  block(-28.68,Z-5.79,.4,2.25,.58,.29);
  // Strip paving across the approach is shared with the plaza grid.
  for(let i=0;i<7;i++)flat(i%2?0xa4a3a1:0xd3d1ca,strip,-32.82-i*1.34,.026,Z,1.325,13.27);
  sign('牢记嘱托  强农报国',-28.786,2.001,Z-5.79,1.987,.263,'w','#ffe7a2','serif');
  for(let i=0;i<4;i++)cycle(-38.46,-91.78+i*.85,.028,i%2?0:2,i%3===0);
  group('19 西门/木花箱与交通锥');
  function flower(x,z,L,along){
   const b=(c,k,u,y,v,w,h,d)=>box(c,k,x+(along?u:v),y,z+(along?v:u),along?w:d,h,along?d:w);
   b(0x4b392e,plain,0,.053,0,L-.067,.534,.596);
   for(const s of sides){
    for(let i=0;i<6;i++){
     b(tone(0xa36a41,1+.085*sin(i*4+x+z)),wood,0,.089+i*.093,s*.318,L-.061,.081,.056);
     b(tone(0x9a603b,1+.089*cos(i*3+z)),wood,s*(L*.5-.029),.089+i*.093,0,.053,.081,.611)
    }
    for(const t of sides)b(0x7c6d59,metal,s*(L*.5-.032),.03,t*.307,.067,.632,.079);
    b(0xad774b,wood,0,.639,s*.301,L+.022,.043,.113)
   }
   b(0x594939,plain,0,.574,0,L-.125,.062,.51);
   for(let j=0;j<8;j++){
    const u=(j-3.5)*(L-.21)/8;
    oval(tone(0x688241,.91+.13*cos(j+z)),hedge,x+(along?u:0),.659,z+(along?0:u),.209,.094+.091*Math.abs(sin(j)),.201,5,3,.15)
   }
   block(x,z,along?L:.71,along?.71:L,.72,.4)
  }
  for(let i=0;i<2;i++){
   flower(-42.17,-104.33+i*1.83,1.802,false);
   flower(-41.79+i*1.86,-93.6,1.83,true)
  }
  for(const z of [-100.94,-98.98,-97.02])cone(-42.09,z,.033);
  cone(-40.21,-94.83,.03);
  flat(0x4e5052,frame,-43.637,-.075,-104.453,.307,.842);
  for(let i=-6;i<=6;i++)flat(0x959590,metal,-43.637,-.07,-104.453+i*.062,.276,.031);
  post(0x55585b,metal,-45.22,-.09,-99.22,.473,.014,26);
  post(0x838483,metal,-45.22,-.076,-99.22,.421,.007,26);
  bin(-41.831,-110.63,.02,1);
  // A pair of flags is mounted on the white street light shown at 6.35 s.
  const xm=-58.57,zm=-107.2;
  post(0xe3e3db,metal,xm,-.045,zm,.101,7.38,9,.057);block(xm,zm,.24,.24,.6);
  for(const s of sides){
   const x=xm+s*.518;
   for(const y of [2.49,4.14])box(rim,metal,x,y,zm,1.064,.039,.04);
   box(0x992d34,plain,x,2.521,zm,.817,1.601,.046);
   box(0xc7a791,plain,x,2.862,zm,.81,1.224,.052);
   for(let j=-2;j<=2;j++)box(0xcfbfa9,plain,x+j*.116,2.965,zm,.08,.81-.046*j,.059);
   for(const side of sides)for(const [y,t] of [[2.729,'解民生之多艰'],[2.622,'育天下之英才']])
    sign(t,x,y,zm+side*.033,.596,.098,side>0?'s':'n','#ffe3cb');
  }
 }
 function north(){
  group('20 北街/路面与实验室前草地',false);
  // Westbound street, with the parking lane against the engineering building.
  flat(0x696c70,road,-103.9,-.034,-137.2,94.4,13.91);
  flat(0xa8a79f,pave,-105.38,-.027,-156.16,92.24,26.57);
  flat(0x969692,pave,-105.3,-.022,-129.1,92.02,1.92);
  flat(0x959491,pave,-78,-.011,-142.16,40.58,1.98);
  box(0xa19f94,stone,-77.74,-.062,-155.02,38.73,.132,23.72);
  box(0x758347,grass,-77.74,.066,-155.02,38.44,.044,23.43);
  for(let x=-96.48;x<-58.56;x+=1.064)flat(0xaba99e,stone,x,.073,-143.251,1.05,.18);
  for(let j=-3;j<=3;j++)flat(0xd2cdbb,plain,-56+j*1.17,-.025,-137,.486,5.82);
  group('20 北街/农业水资源高效利用全国重点实验室');
  const base=-101,cz=-156.5;
  const {plate:p,beam:b}=elevation(base,cz);
  b(0xad9076,brick,0,-.16,-11.5,25,13.61,23);
  b(0xcfc2a4,stone,0,10.73,.077,25,2.75,.233);
  b(0x807866,metal,0,13.462,-11.48,25.34,.119,23.37);
  b(0xb2ad99,metal,0,13.57,-11.48,24.68,.059,22.96);
  for(let i=-2;i<=2;i++){
   const u=i*4.742;
   // Five tall steel-sash bays. The lower row has alternating raised sills.
   b(0xd3c2a5,stone,u,2.13,.069,4.775,8.66,.216);
   for(let t=0;t<2;t++){
    const y=t?7.586:2.57,h=t?2.92:4.495;
    p(0x37414a,frame,u,y,.19,4.39,h);
    for(let j=0;j<5;j++)for(let n=0;n<(t?3:4);n++){
     const m=t?3:4;
     p(tone(0x4e6572,.81+.212*Math.abs(sin(3.1*u+44*j+8*n))),window,u+.859*(j-2),y+.066+n*(h-.12)/m,.218,.811,(h-.12)/m-.041);
    }
    for(const j of [-1.5,-.5,.5,1.5])b(coal,frame,u+.859*j,y,.23,.048,h,.06);
    if(i===0||i===2)for(const s of sides)
     tube(0x868379,metal,[base+.256,y+.13,cz-u+s*2],[base+.256,y+h-.1,cz-u-s*2],.038,.038,4,false)
   }
   if(i!==2){
    const m=u+2.371;
    b(0xd8c6a7,stone,m,2.02,.241,2.43,1.873,.115);
    b(0xaf9179,brick,m,1.77,.301,2.05,1.932,.046);
   }
  }
  b(0xae9074,brick,0,-.07,.19,24.89,2.247,.174);
  for(const s of sides)b(0xd0bda1,stone,11.998*s,2.057,.239,.969,5.474,.125);
  // Stencilled blue-and-white water motif to the left of the bilingual line.
  const centerZ=cz+9.21;
  const circle=(dx,r,c)=>tube(c,plain,[base+dx,12.156,centerZ],[base+dx+.012,12.156,centerZ],r,r,34);
  circle(.205,1.059,0x253345);circle(.22,.969,0xbeb8a6);circle(.24,.925,0x29394b);
  for(let j=0;j<32;j++){
   const a=j*PI/16,y=12.156+.826*cos(a),z=centerZ+.826*sin(a);
   tube(0xe0d9c4,plain,[base+.269,y,z],[base+.282,y,z],.046,.046,4);
  }
  for(const s of [-1,1])tube(0xdfdbc3,plain,[base+.28,12.566,centerZ+s*.214],[base+.28,12.676,centerZ+s*.374],.028,.028,5);
  for(const s of [-1,0,1]){
   let a;
   for(let j=0;j<=7;j++){
    const v=[base+.276,11.723+j*.122,centerZ+s*.197+.056*sin(j*.86)];
    if(a)tube(0xdfdbc3,plain,a,v,.027,.027,5,false);a=v
   }
  }
  sign('农业水资源高效利用全国重点实验室',base+.233,12.416,cz-1.707,19.014,1.146,'e','#3a3534','serif');
  sign('STATE KEY LABORATORY OF EFFICIENT UTILIZATION OF AGRICULTURAL WATER RESOURCES',base+.235,11.445,cz-1.707,19.07,.406,'e','#302f31');
  for(let i=-2;i<=2;i++){
   const x=base-11.5+i*4.36;
   box(0xc9b89a,stone,x,7.183,-143.936,4.35,3.831,.158);
   box(0x455968,window,x,7.56,-143.858,4.076,3.02,.071);
   for(let n=0;n<=4;n++)box(coal,frame,x+(n-2)*1.002,7.56,-143.807,.068,3.031,.068);
  }
  for(const y of [8.51,9.57])box(coal,frame,base-11.5,y,-143.785,21.499,.059,.058);
  box(0x3e4650,frame,-108.3,0,-143.88,2.48,3.83,.278);
  for(const x of [-102.4,-122.8])post(0x9f9c8f,metal,x,-.08,-143.79,.061,13.57,7);
  block(-112.442,cz,23.63,25.48,1.86,.84);
  group('20 北街/水院北楼及附属连廊');
  box(0xb8a183,brick,-91.7,-.23,-182.18,72.56,20.37,17.21);
  box(0xc8bfa9,stone,-91.7,20.11,-182.2,73.22,.51,17.63);
  for(let j=0;j<5;j++){
   const y=j*3.923;
   box(0xd1bda1,stone,-91.7,y,-173.535,72.61,.181,.195);
   for(let i=0;i<19;i++){
    let x=-125.61+i*3.788;
    box(sill,stone,x,y+.854,-173.38,2.49,2.475,.22);
    box(tone(0x505f69,1+.094*sin(i*2.4+j*3.2)),window,x,y+.936,-173.243,2.32,2.259,.082);
    box(rim,metal,x,y+.923,-173.166,.056,2.32,.076);
    box(rim,metal,x,y+2.663,-173.15,2.356,.052,.077);
    if(j!==0&&i%4!==2){
     box(sill,metal,x+1.075,y+.096,-173.238,1.138,.712,.781);
     box(0x737473,slat,x+1.089,y+.16,-172.829,.786,.554,.031)
    }
   }
  }
  block(-91.7,-179,72.66,12.56,1.86);
  for(let i=0;i<=2;i++)box(pale,stone,-99.1+i*3.17,-.14,-170.87,.33,4.72,.309);
  box(pale,stone,-96.05,4.447,-170.68,10.58,.426,6.01);
  block(-96.05,-171.18,10.519,5.176,.61);
  group('20 北街/信电学院与门廊');
  const cx=-151,zc=-137.9;
  const {plate:q,beam:v}=elevation(cx,zc);
  v(0xb9b5a9,stone,0,-.21,-9,66.4,30.03,18);
  v(0xe2dccf,stone,0,29.684,-8.96,66.88,.472,18.57);
  for(let j=0;j<8;j++){
   const y=3.604*j+.18;
   v(pale,stone,0,y,.084,66.4,.28,.2);
   for(let i=-8;i<=8;i++){
    if(!i||(!j&&Math.abs(i)<3))continue;
    const u=i*3.823;
    if(Math.abs(i)%4===0)v(0xa26650,brick,u,y,.166,3.829,3.599,.222);
    q(0xe3ddcb,stone,u,y+.86,.303,3.362,2.532);
    for(let k=-1;k<=1;k++)q(tone(0x576773,1+.16*sin(i*2.2+j+k*1.3)),window,u+k*1.058,y+.954,.318,.993,2.313);
    q(0xcacac2,metal,u,y+2.552,.342,3.187,.066);
    if(j>0){
     v(0xc2bcae,metal,u-1.16,y+.111,.483,.971,.661,.434);
     q(0x74766e,slat,u-1.2,y+.221,.708,.695,.458);
    }
   }
  }
  v(pale,stone,0,4.029,.811,6.84,26.391,2.19);
  for(let j=0;j<7;j++)for(const s of sides){
   const y=4.821+j*3.528;
   q(0x526472,window,s*1.687,y,1.922,2.716,2.85);
   q(pale,metal,s*1.687,y+2.143,1.945,2.742,.059);
   for(let n=-1;n<=1;n++)q(pale,metal,s*1.687+n*.635,y,1.947,.068,2.85)
  }
  v(pale,stone,11.52,28.728,.36,15.19,2.776,.38);
  sign('信息与电气工程学院',cx+.592,30.493,zc-11.52,14.51,1.214,'e','#3e4051');
  sign('COLLEGE OF INFORMATION AND ELECTRICAL ENGINEERING',cx+.592,29.526,zc-11.52,14.35,.433,'e','#3a3b42');
  v(0x5c5152,metal,0,3.79,1.89,16.44,.437,5.81);
  v(0x472224,frame,0,2.384,2.743,6.6,1.391,.2);
  for(const s of sides)v(pale,stone,3.68*s,0,2.63,.535,3.95,.474);
  for(let j=-2;j<=2;j++)v(coal,glass,j*1.078,.163,1.451,1.02,2.606,.133);
  for(let j=0;j<5;j++)v(sill,stone,0,-.079,3.48+j*.314,14.99,.671-j*.127,.354);
  block(cx+2.475,zc,5.95,15.17,.54);
  sign('信息与电气工程学院',cx+2.871,3.067,zc,5.84,.665,'e','#ed5543');
  for(let j=-3;j<=3;j++)cone(-142.42,zc+j*1.866,-.024);
  group('20 北街/实验楼停车带');
  rowTrees(-68.8,-129.52,-8.4,0,9);
  for(let i=0;i<8;i++)sedan(-70.72-i*7.47,-131.82,-.034,i%3===1?0:2,[0x283443,0xbab7ac,0x454649,0x24282a,0x8c98a0,0xf0eee6,0x405466,0xbebdbc][i],false,0);
  for(let i=0;i<2;i++)sedan(-99.32,-146.25-i*5.634,-.027,1,i?0xe7e6de:0xa0b5c2,false,0);
  for(let i=0;i<5;i++)cycle(-99.381,-156-i*.823,-.027,i%3===2?0:2,i%3===0);
  for(const x of [-91.67,-97.52]){
   const z=-142.97;
   post(white,metal,x,-.02,z,.122,6.61,9,.071);
   post(rim,metal,x,6.58,z,.086,.145,10);
   tube(white,metal,[x,5.17,z],[x,5.978,z+1.621],.053,.041,7);
   tube(white,metal,[x,5.76,z],[x,5.962,z+1.602],.039,.034,6);
   box(coal,metal,x,5.941,z+1.651,.344,.136,.877);
   box(0xfff0cc,lantern,x,5.921,z+1.648,.321,.036,.834);
   block(x,z,.241,.247,.44);halo(x,z+1.1,6.59,6.44,.44)
  }
 }
 function sports(){
  const cx=151.5,cz=139,run=42.2,inner=36.5,lane=1.22;
  const stripe=0xd4d1c7,tartan=0x914151,turf=0x425c50;
  group('21 运动场/跑道与草皮',false);
  flat(0x747976,road,162,-.059,140,124,207);
  flat(0xaeaaa1,pave,162,-.016,140,124,189.75);
  flat(0x7a7b79,road,145,-.059,44.7,135,5.14);
  flat(0xb3b1a6,pave,154.8,-.031,15,113,57);
  flat(0xadada1,pave,93.41,-.014,140.3,23.21,167.16);
  for(let x=88.2;x<181;x+=7.7){
   if(x>160&&x<178)continue;
   box(0x86847a,stone,x,-.022,37.5,6.81,.157,1.93);
   box(0x666f3b,hedge,x,.122,37.5,6.57,.44,1.69);block(x,37.5,6.83,1.95,.48)
  }
  for(let i=0;i<2;i++)sedan(143.86+i*7.6,33.36,-.031,0,[0xb3b1ac,0x686156,0x414f60,0xe6e7e6][i],false,0);
  for(const x of [110.5,115.6,120.7,125.8,130.9,136,141.1,146.2,151.3,156.4,161.5,166.6,171.7,176.8,181.9,187])flat(0xddd5c6,plain,x,-.004,44.7,2.83,.102);
  // A continuously rounded 400 m track. Each curved stripe is a ring of
  // flat polygons, not a line primitive with a screen-space thickness.
  function arc(x,z,r0,r1,a,b,N,y,c,k){
   const point=(r,t)=>[x+r*cos(t),y,z+r*sin(t)];
   let c0=point(r0,a),c1=point(r1,a);
   for(let j=1;j<=N;j++){
    const t=a+(b-a)*j/N,n0=point(r0,t),n1=point(r1,t);
    if(r0===0)face(c,k,c0,n1,c1);
    else face(c,k,c0,n0,n1,c1);
    c0=n0;c1=n1
   }
  }
  flat(turf,K.turf,cx,.008,cz,inner*2,run*2);
  for(let i=0;i<16;i++)
   flat(i%2===0?0x3f6351:0x426758,K.turf,cx,.011,cz+(i-7.5)*run/8,inner*2-.01,run/8-.003);
  for(const s of sides){
   const z=cz+s*run,a=s>0?0:PI;
   arc(cx,z,0,inner,a,a+PI,112,.008,turf,K.turf);
   for(let j=0;j<=8;j++){
    const r=inner+j*lane;
    if(j<8){
     const c=j%3===1?0x894150:tartan;
     flat(c,K.tartan,cx+s*(r+lane*.5),.009,cz,lane,run*2);
     arc(cx,z,r,r+lane,a,a+PI,112,.009,c,K.tartan)
    }
    arc(cx,z,r-.031,r+.031,a,a+PI,112,.018,stripe,K.paint);
    flat(stripe,K.paint,cx+s*r,.018,cz,.062,run*2);
    if(j!==8)for(let m=0;m<3;m++)flat(stripe,K.paint,cx+s*(r+lane*.5),.02,z-s*(m*27.3+2.5),lane,.064);
   }
   flat(stripe,K.paint,cx+s*34,.023,cz,.114,105.12);
   const l=cz+s*52.5;
   flat(stripe,K.paint,cx,.023,l,68.12,.119);
   for(const [xw,zl] of [[40.32,16.5],[18.32,5.5]]){
    for(const t of sides)flat(stripe,K.paint,cx+t*xw*.5,.023,l-zl*.5*s,.106,zl);
    flat(stripe,K.paint,cx,.023,l-zl*s,xw,.103)
   }
   arc(cx,l-11*s,0,.169,0,2*PI,16,.023,stripe,K.paint);
   arc(cx,l-11*s,9.095,9.207,a+PI+.644,a+2*PI-.644,24,.023,stripe,K.paint);
   for(const t of sides){
    const start=(s<0?0:PI)+(s===t?0:PI*.5);
    arc(cx+t*34,l,.946,1.054,start,start+PI*.5,8,.025,stripe,K.paint)
   }
  }
  flat(stripe,K.paint,cx,.023,cz,67.92,.118);
  arc(cx,cz,9.09,9.214,0,2*PI,48,.024,stripe,K.paint);
  arc(cx,cz,0,.181,0,2*PI,16,.023,stripe,K.paint);
  group('21 运动场/球门和斜撑网');
  function goal(x,z,dir,across,w,h,d){
   const p=(u,y,v)=>across?[x+u,y+.02,z+v*dir]:[x+v*dir,y+.02,z+u];
   function metalBar(u,y,v,U,Y,V,r){tube(0xdddcd3,metal,p(u,y,v),p(U,Y,V),r,r,7,false)}
   const r=w>6?.058:.041,deep=d*.46;
   for(const s of sides){
    metalBar(s*w/2,0,0,s*w/2,h,0,r);
    metalBar(s*w/2,.039,0,s*w/2,.039,d,.032);
    metalBar(s*w/2,h,0,s*w/2,h,deep,.031);
    metalBar(s*w/2,h,deep,s*w/2,.039,d,.031)
   }
   metalBar(-w/2,h,0,w/2,h,0,r);
   metalBar(-w/2,.044,d,w/2,.044,d,.03);
   metalBar(-w/2,h,deep,w/2,h,deep,.022);
   for(let j=1;j<w/.18;j++){
    const u=j*.18-w*.5;
    face(0xb9bab2,plain,p(u,.046,d),p(u+.012,.046,d),p(u+.012,h,deep),p(u,h,deep));
    face(0xb9bab2,plain,p(u,h,deep),p(u+.012,h,deep),p(u+.012,h,0),p(u,h,0));
   }
   for(let j=1;j<h/.18;j++){
    const y=.18*j,v=d-(d-deep)*y/h;
    face(0xb5b6af,plain,p(-w/2,y,v),p(w/2,y,v),p(w/2,y+.012,v),p(-w/2,y+.012,v));
    for(const s of sides)face(0xb5b6af,plain,p(s*w*.5,y,0),p(s*w*.5,y,v),p(s*w*.5,y+.013,v),p(s*w*.5,y+.013,0))
   }
   const center=p(0,0,d*.5);
   block(center[0],center[2],across?w+.08:d+.08,across?d+.08:w+.08,.28,.37)
  }
  for(const s of sides){
   goal(cx,cz+s*52.5,s,true,7.32,2.44,1.91);
   for(let z of [92.25,102.5,174.4])goal(cx+s*34,z,s,false,4,2,1.22)
  }
  group('21 运动场/分道线、沿沟与起跑标志',false);
  for(const s of sides){
   const x=cx+s*(inner+8*lane+.187);
   flat(0x696964,metal,x,.007,cz,.335,run*2);
   for(let j=0;j<84;j++){
    flat(0xa39f95,stone,x,.01,cz-41.5+j,.303,.979);
    for(const u of [-1,1])flat(0x4b4d4b,plain,x+u*.045,.012,cz-41.5+j,.027,.74)
   }
   const end=cz+s*run;
   arc(cx,end,inner+8*lane+.03,inner+8*lane+.32,s>0?0:PI,s>0?PI:2*PI,112,.007,0x918d83,metal);
   for(let i=0;i<8;i++){
    const X=cx+s*(inner+(i+.5)*lane),Z=cz+s*(run-4.3);
    sign(String(i+1),X,.023,Z,.639,1.126,'ground','#c5c1b2');
    flat(stripe,K.paint,X,.022,Z+s*.967,lane-.012,.085);
    for(const k of [-1,1]){
     const xx=X+k*.463,zz=Z-s*(9.31+i*2.194);
     face(k===1?0xc49c5d:0xd3e1e1,K.paint,[xx-.09,.024,zz+.36],[xx+.09,.024,zz+.36],[xx,.024,zz-.36])
    }
   }
  }
  // Four light banks sit outside the outer white line. The near-side
  // cabinets have their own contact shadows and keep-out footprints.
  group('21 运动场/场灯、配电箱与长凳');
  for(const x of [102.35,200.27])for(const z of [73.4,204.7]){
   const dir=x<150?1:-1;
   box(0x888880,stone,x,-.023,z,.83,.422,.83);
   post(0xa0a39e,metal,x,.379,z,.212,17.71,12,.092);
   for(const y of [.41,.64,14.9,17.6])post(rim,metal,x,y,z,y>1?.137:.26,.091,12);
   box(0x495151,metal,x,16.514,z,.191,1.745,.283);
   for(let j=-2;j<=2;j++)for(let n=0;n<2;n++){
    const y=16.61+.812*n;
    if(!j)box(0x545652,metal,x,y+.184,z,.132,.157,4.07);
    box(0x6a6b68,metal,x+dir*.25,y,z+j*.805,.447,.612,.762);
    box(0xebeee3,K.flood,x+dir*.488,y+.041,z+j*.805,.031,.527,.699);
    box(0xfcfdf6,K.flood,x+dir*.267,y-.014,z+j*.805,.38,.018,.61)
   }
   box(0x757672,metal,x,.026,z+1.02,.624,1.211,.731);
   box(0x434849,slat,x+dir*.32,.631,z+1.02,.025,.347,.538);
   block(x,z+.414,.917,1.993,.67)
  }
  for(let z of [84.17,119.36,157.8,183.09])for(let x of [96.72,202.3]){
   for(let j=-3;j<=3;j++)box(0xa88157,wood,x+j*.079,.442,z,.068,.051,3.71);
   for(let i of [-1,0,1])box(0x565752,metal,x,0,z+1.527*i,.427,.447,.096);
   block(x,z,.574,3.74,.55)
  }
  group('21 运动场/体育馆低翼和附馆');
  // The field-facing apron has moved into the main hall generator.
  // The lower wing returns towards the playing field.
  for(let j=0;j<5;j++){
   const x=63.77+6.822*j;
   box(0xb6b0a4,stone,x,.016,65.87,.255,7.46,.383);
   box(0x545854,frame,x+3.36,.191,65.794,6.21,3.321,.082);
   if(j===2){
    for(let k=0;k<5;k++)box(0x829295,window,x+.992+k*1.159,.253,65.858,1.114,3.12,.085)
   }else box(0x9e9c93,slat,x+3.36,.231,65.878,5.98,3.186,.132)
  }
  const {plate:t,beam:e}=elevation(98,59.57);
  e(0xb2aea3,stone,0,-.121,-17.21,12.313,7.573,34.42);
  for(const s of sides){
   const A=[98.31,9.59,59.57],B=[98.31,7.44,59.57+6.39*s],
     C=[63.42,7.44,59.57+6.39*s],D=[63.42,9.59,59.57];
   if(s===1)face(0x5e6464,metal,A,D,C,B);else face(0x5e6464,metal,A,B,C,D);
   face(0x928e87,slat,[98,7.43,59.57],[98,7.43,59.57+6.19*s],[98,9.58,59.57]);
   for(let i=0;i<14;i++)box(0x555d60,window,64.79+i*2.37,4.78,59.57+6.18*s,2.29,2.39,.055)
  }
  for(let j=-5;j<=5;j++){
   t(0x485761,glass,j*1.047,4.791,.04,.96,3.92-.325*Math.abs(j));
   t(rim,metal,j*1.047,6.497,.063,.97,.055)
  }
  e(0x3e5059,glass,4.038,.019,.132,2.601,3.821,.188);
  e(sill,stone,4.038,3.864,.508,3.061,.203,1.086);
  block(81.34,59.58,34.52,12.43,1.37);
  // The revised south elevation is generated in residence.mjs.
  const SX=143.08,SZ=29.86;
  group('21 运动场/公寓南侧单车');
  for(let j=0;j<7;j++)cycle(122.96+j*1.28,31.513,-.022,j%3===1?3:1,j%3===1);
  // Leave a continuous approach from the south walk to the climbing pads.
  group('21 运动场/场边树阵');
  for(let j=0;j<12;j++){
   const X=84+j*9.58;
   if(j===9)continue;
   tree(X,36.72,5.41+.94*sin(j*2.1),1.975+.36*cos(j));
   block(X,36.72,.29,.29,.41)
  }
  for(let j=0;j<11;j++)tree(196+j*2.691,-7.84+8.14*j,8.4+.739*sin(j),2.735);
  // Fill the campus edge beyond the sports field.
  flat(0x526843,grass,213,-.07,-13,86.1,75.84);
  for(let j=0;j<9;j++)box(0x5e743f,hedge,183+6.13*j,-.01,4.16,6.12,1.21,3.36);
  for(let j=0;j<18;j++)tree(212.4,52.5+9.24*j,8.14+.95*cos(j),2.689);
  for(let j=0;j<12;j++)tree(107.5+j*8.1,231.48,9.32+cos(j*2.12),3.31);
 }
}
