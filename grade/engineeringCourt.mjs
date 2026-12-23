// South of the existing auditorium, looking north from the engineering
// courtyard. The elevations share the survey footprint with auditorium.mjs.
import {hall} from './hallPlan.mjs';
import {hallX,hallPorch,landingTop,northWingWest as west,linkX} from './facultyPlan.mjs';
import {crawler} from './tractor.mjs';
import {lamp} from './lanes.mjs';

const ivory=0xdecfb5,stone=0xb3a893,aluminium=0xa4a6a0,black=0x363a3a;
const x=hallX,z=hall.south,front=z+1.734;
const wing=-92.91,wall=-109.4;

function steps(s){
 const {K,box,quad,block,tree,sign}=s;
 const {run,count,rise,half,base,start}=hallPorch;
 const top=landingTop(hallPorch),end=start-count*run;
 for(let i=0;i<count;i++){
  const v=start-(i+.5)*run,y=(i+1)*rise+base;
  box(0x9c9489,K.granite,x,base,v,2*half,y-base,run+.002);
  box(0xbcb3a7,K.stone,x,y-.039,v+.008,2*half,.039,run+.019)
 }
 box(stone,K.granite,x,base,(front+end)/2,half*2,top-base,end-front+.036);
 // The solid sloping cheeks continue into the landing, keeping people
 // on the stair treads even when approaching from the side of the hall.
 for(const side of [-1,1]){
  const u=x+side*(half+.31),n=end+.014,b=start+.093;
  const a=(dx,h=0)=>[u+dx,top+.336+h,n],c=(dx,h=0)=>[u+dx,.411+h,b];
  quad(ivory,K.stone,a(-.31),c(-.31),c(.31),a(.31));
  for(const e of [-.31,.31]){
   const pts=[[u+e,.01,n],[u+e,.01,b],c(e),a(e)];
   if(e>0)pts.reverse();
   quad(stone,K.stone,...pts)
  }
  box(ivory,K.stone,u,.01,b,.624,.403,.04);
  box(ivory,K.stone,u,base,(front+end)/2,.62,top+.305,end-front+.04);
  block(u,(b+front)/2,.62,b-front,.25);
  const p=x+side*9.491;
  box(0x8e866d,K.granite,p,-.047,z+4.065,4.89,.163,4.516);
  box(0x586539,K.grass,p,.109,z+4.065,4.683,.084,4.219);
  box(0x506632,K.hedge,p,.149,z+5.899,4.61,.34,.479);
  block(p,z+4.065,4.89,4.516,.59);
  tree(p+side*.78,z+3.827,side<0?4.322:5.418,1.813,4)
 }
 const u=x+7.991,v=z+5.271;
 box(0x938271,K.granite,u,.159,v,1.164,.649,.383);
 box(0x684a3e,K.stone,u,.772,v,1.106,1.962,.357);
 box(ivory,K.stone,u,2.72,v,1.164,.113,.432);
 for(const [i,ch] of [...'东区报告厅'].entries())
  sign(ch,u,2.459-.327*i,v+.19,.321,.303,'s','#f5e7cc','serif')
}

function hallFront(s){
 const {group,K,box,block,rod,glow,post}=s;
 group('工院内院 · 东区报告厅南门');
 const w=hall.east-hall.west;
 // Back of the cornice and mechanical return above the entry.
 box(0xbfb7a8,K.stone,x,10.655,z-2.284,w-.565,2.312,4.82);
 box(0x978f83,K.zinc,x,12.965,z-2.336,w-.411,.111,4.943);
 for(const side of [-1,1]){
  const u=x+side*7.21;
  box(0xa7a9a5,K.metal,u,13.032,z-3.461,1.325,1.212,1.07);
  box(0xc3c3be,K.metal,u-side*1.361,13.754,z-3.475,3.796,.624,1.157);
  box(0x686761,K.grille,u,13.285,z-2.903,.852,.593,.082);
  for(let i=0;i<5;i++)box(0x858b87,K.frame,u-side*i*.679,13.712,z-3.479,.045,.701,1.217)
 }
 box(ivory,K.stone,x,-.052,z+.106,w,13.446,1.057);
 box(stone,K.stone,x,13.36,z+.141,w+.109,.086,1.134);
 box(black,K.frame,x,.212,z+.656,25.467,11.744,.099);
 block(x,z+.347,w,.701,.55);
 // Dark glazing runs behind the projecting brick vestibule.
 for(let i=-13;i<=13;i++){
  const u=x+.934*i;
  const bottom=Math.abs(i)>11?.328:10.393;
  if(Math.abs(i)===4){
   box(ivory,K.stone,u,10.302,z+.729,.772,1.709,.241);
   continue
  }
  box(i%2?0x35434b:0x405359,K.glass,u,bottom,z+.714,.883,11.922-bottom,.066);
  for(let j=0;j<10;j++){
   const y=11.191-j*1.145;
   if(y>bottom)box(black,K.frame,u,y,z+.759,.956,.042,.046)
  }
 }
 const width=21.474;
 box(0x9d5040,K.brick,x,-.009,z+.996,width,10.502,1.477);
 box(0x8d5140,K.stone,x,10.485,z+1.132,width+.056,.059,1.244);
 block(x,z+.894,width,1.736,1.14);
 for(const a of [-2.816,0,2.816]){
  const u=x+a;
  box(0x65372c,K.frame,u,6.055,front+.029,1.941,2.86,.147);
  box(0x354348,K.glass,u,6.086,front+.097,1.818,2.784,.057);
  box(aluminium,K.metal,u,6.051,front+.14,.061,2.855,.046);
  box(aluminium,K.metal,u,7.976,front+.136,1.866,.066,.057);
  box(stone,K.granite,u,6.022,front+.082,1.974,.069,.233)
 }
 const y=landingTop(hallPorch);
 box(black,K.frame,x,y,front+.069,8.867,3.502,.187);
 for(let i=0;i<8;i++){
  const u=x+(i-3.5)*1.092;
  box(0x29353a,i===4||i===3?K.lit:K.glass,u,y+.048,front+.169,1.011,3.377,.043);
  box(aluminium,K.steel,u-.532,y,front+.217,.041,3.436,.068);
  if(i>0&&i<7){
   const h=u+(i%2?1:-1)*.389;
   rod(0xc6bda7,K.steel,[h,y+.608,front+.293],[h,y+1.644,front+.293],.026,.026,7);
   for(const v of [.703,1.539])box(aluminium,K.metal,h,y+v,front+.243,.049,.047,.132)
  }
 }
 for(const v of [.061,2.401,3.373])box(aluminium,K.steel,x,y+v,front+.225,8.823,.071,.066);
 const z0=front+1.933;
 for(let i=-4;i<=4;i++){
  const u=x+i*1.47;
  box(0x82928f,K.glass,u,4.971,z0,1.462,.091,3.821);
  box(aluminium,K.steel,u-.735,4.834,z0,.094,.233,3.943);
  if(i%2===0){
   post(0xd9d0bc,K.metal,u,4.871,z0-.22,.155,.121,9);
   post(0xffe6b6,K.lantern,u,4.855,z0-.22,.124,.028,9)
  }
 }
 box(aluminium,K.metal,x+6.615,4.835,z0,.094,.233,3.943);
 for(const v of [-1.88,0,1.919])box(aluminium,K.metal,x,4.869,z0+v,13.412,.217,.114);
 for(const side of [-1,1]){
  const u=x+side*4.331;
  box(black,K.frame,u,6.391,front+.082,.202,.304,.246);
  for(const d of [-1.798,1.798]){
   const a=[u,6.538,front+.181],b=[u+d,5.049,z0+1.879];
   rod(0xd1c7b7,K.steel,a,b,.034,.034,7);
   box(0x6e726e,K.frame,b[0],4.894,b[2],.186,.224,.164)
  }
 }
 steps(s);
 glow(x,z0,12.239,7.51,1.073)
}

// Both buildings are fixed on the survey grid. Only the overhead span
// crosses the alley, keeping its through route open to the lab road.
function skywalk(s){
 const {K,group,box,glow,flat}=s;
 group('工院内院 · 跨院连廊和北翼');
 const w=west-hall.east,u=linkX,v=-96.137;
 box(0x979994,K.stone,u,4.065,v,w+.07,4.096,4.83);
 box(0x393f40,K.metal,u,8.155,v,w+.086,.129,5.071);
 for(const side of [-1,1]){
  const a=v+side*2.427;
  box(0x343c3f,K.frame,u,5.031,a,w,2.439,.092);
  for(let i=0;i<8;i++){
   const X=u+(i-3.5)*w/8;
   box(i%2?0x425762:0x47616c,i===1&&side<0?K.lit:K.glass,X,5.086,a+side*.048,w/8-.047,2.311,.076);
   box(aluminium,K.metal,X,5.069,a+side*.097,w/8,.058,.066);
   box(aluminium,K.metal,X,6.095,a+side*.097,w/8,.058,.066);
   for(const [h,d] of [[4.066,.972],[7.458,.673]])
    box(0xb4b2aa,K.metal,X,h,a,w/8-.02,d,.171)
  }
 }
 for(let i=-2;i<=2;i++)box(0x706d64,K.frame,u+i*w/5,4.048,v,.016,.024,4.752);
 for(let i=-2;i<=2;i++)box(0x79756b,K.frame,u,4.051,v+i*.947,w,.019,.02);
 for(const side of [-1,1]){
  box(0xf5e2be,K.lantern,u,3.997,v+side*1.554,.665,.073,.212);
  glow(u,v+side*1.554,4.84,5.211,.704)
 }
 flat(0xc4baac,K.pave,u,.023,-101.261,w,20.494);
 // Single storey door under the gallery, with a shallow stone return.
 box(0xccc3b2,K.stone,west-.25,.01,v,.583,4.126,5.102);
 box(0x66645e,K.frame,west-.571,.396,v,.147,2.47,1.844);
 for(const side of [-1,1]){
  box(0xc7c6b6,K.metal,west-.651,.434,v+side*.441,.073,2.389,.848);
  box(0x354246,K.glass,west-.704,1.575,v+side*.381,.058,.808,.374);
  box(0x5a5a57,K.metal,west-.726,1.261,v+side*.106,.085,.159,.066)
 }
 for(let i=0;i<3;i++)box(stone,K.stone,west-1.526+i*.326,.01,v,.379,.14*(i+1),3.449);
 box(stone,K.stone,west-.689,.024,v,.637,.408,3.449);
 s.block(west-.856,v,1.717,3.571,.37);
 s.block(west-.283,v,.588,5.124,.36);
 // Slim, stacked balconies and the solid brick end of the stairwell.
 const a=west+1.644;
 box(0x774035,K.brick,a,.024,wing+.095,3.296,26.26,.298);
 for(let j=0;j<7;j++){
  const h=j*3.75;
  box(0x394243,K.frame,a,h+.434,wing+.278,1.861,2.767,.183);
  box(0x354f5e,j===2?K.lit:K.window,a,h+.456,wing+.376,1.731,2.662,.04);
  box(aluminium,K.metal,a,h+.473,wing+.427,.068,2.597,.066);
  if(j>1){
   box(ivory,K.stone,a,h+.057,wing+.808,3.234,.314,1.481);
   box(0xbcb7a8,K.stone,a,h+.361,wing+1.482,3.216,1.185,.174);
   for(const sign of [-1,1])box(ivory,K.stone,a+sign*1.516,h+.361,wing+.823,.176,1.21,1.438)
  }
 }
 const b=west+4.922;
 box(0x884538,K.brick,b,.023,wing+.581,3.321,26.266,1.181);
 for(const edge of [b-1.657,b+1.657])box(ivory,K.stone,edge,.051,wing+.667,.244,26.463,1.259);
 s.block(b,wing+.624,3.679,1.32,.62);
 for(const h of [6.374,16.798,23.894]){
  box(black,K.frame,b,h,wing+1.196,2.273,.495,.071);
  for(let i=-2;i<=2;i++)box(0x50616b,K.window,b+.442*i,h+.027,wing+1.239,.399,.443,.03)
 }
 box(0xb0a794,K.stone,b,.012,wing+1.251,3.461,.487,.271);
 // The last bay of the north wing returns towards the main west facade.
 for(let j=0;j<7;j++){
  const y=j*3.75;
  box(ivory,K.stone,wall-1.313,y+.074,wing+.179,2.624,.606,.353);
  const u=wall-1.314;
  box(aluminium,K.frame,u,y+1.021,wing+.104,2.154,2.21,.248);
  box(0x4a6270,K.window,u,y+1.082,wing+.216,2.026,2.06,.053);
  for(const e of [-.367,.367])box(aluminium,K.metal,u+e,y+1.066,wing+.27,.049,2.12,.063);
  box(aluminium,K.metal,u,y+2.461,wing+.284,2.11,.047,.064);
  if(j){
   box(0x797975,K.metal,u,y+.22,wing+.362,1.063,.681,.566);
   box(0xc9c6b9,K.grille,u,y+.295,wing+.65,.975,.583,.04)
  }
 }
}
// Bicycles are set clear of the central approach and the lamp by the
// underpass. Use bent tubing for the frame and two open wheels.
function cycles(s){
 const {group,K,rod,box,block}=s;
 const {cos,sin,PI}=Math;
 group('工院内院 · 台阶边的单车');
 for(const [u,v,a,c] of [[x+4.84,-83.563,.382,0x279690],[x+5.804,-83.632,.196,0xe5af29],[x+7.448,-83.578,-.547,0x309c91]]){
  const p=(d,h,b=0)=>[u+d*sin(a)+b*cos(a),h+.034,v+d*cos(a)-b*sin(a)];
  const bar=(m,r,...pts)=>{
   for(let j=1;j<pts.length;j++)rod(m,K.frame,p(...pts[j-1]),p(...pts[j]),r,r,5)
  };
  for(const z of [-.533,.533]){
   const wheel=(i,r)=>p(z+r*sin(PI*i/10),.335+r*cos(PI*i/10));
   for(let i=0;i<20;i++){
    const A=wheel(i,.293),B=wheel(i+1,.293);
    rod(0x272828,K.frame,A,B,.029,.029,5);
    if(!(i%2))rod(0xa4a499,K.frame,p(z,.33),A,.006,.006,4);
    if(i<4||i>=16)rod(c,K.plain,wheel(i,.341),wheel(i+1,.341),.023,.024,5)
   }
   bar(black,.029,[z,.33,-.072],[z,.33,.072])
  }
  bar(c,.026,[-.533,.33],[-.163,.723],[-.09,.272],[-.533,.33]);
  bar(c,.038,[-.141,.582],[.012,.411],[.381,.677]);
  bar(c,.024,[.532,.335],[.36,.763],[.319,1.011]);
  bar(black,.021,[.19,.993,-.247],[.327,1.011,-.14],[.327,1.011,.14],[.19,.993,.247]);
  bar(black,.024,[-.161,.674],[-.19,.905]);
  box(0x3b3a38,K.frame,...p(-.19,.865),.187,.074,.251);
  bar(black,.021,[-.146,.34],[-.275,.017,.16]);
  rod(0x666352,K.metal,p(-.109,.32,-.032),p(-.109,.32,.039),.099,.101,10,true);
  for(const d of [-1,1]){
   const t=.31+.108*d;
   bar(black,.02,[-.109,.328,d*.052],[-.109,t,d*.076],[-.109,t,d*.19]);
   bar(black,.013,[.425,.882,d*.152],[.48,.703,d*.127],[.677,.703,d*.127],[.73,.882,d*.152],[.425,.882,d*.152]);
  }
  for(const h of [0,.18])bar(black,.014,[.733-.31*h,.882-h,-.145],[.733-.31*h,.882-h,.145]);
  block(u,v,.794,1.645,.54)
 }
}

function entrance(s){
 const {group,K,box,block,sign,rod,glow}=s;
 group('工院内院 · 门厅与院训牌');
 const v=-62.341;
 // Open canopy and glazed lobby on the inward-facing elevation.
 box(0x8a4738,K.brick,wall-.541,-.017,v,1.263,8.718,13.883);
 box(black,K.frame,wall-1.229,4.654,v,.247,3.851,6.516);
 for(let i=-2;i<=2;i++)for(const y of [4.721,6.614]){
  const u=v+1.267*i;
  box(0x567178,K.glass,wall-1.368,y,u,.062,1.832,1.221);
  box(aluminium,K.metal,wall-1.424,y,u-.635,.087,1.931,.061)
 }
 box(0x403d35,K.frame,wall-1.832,.016,v,1.627,4.084,8.213);
 for(let i=0;i<8;i++){
  const u=v+(i-3.5)*1.02;
  box(0x44545c,i>2&&i<5?K.lit:K.glass,wall-2.658,.142,u,.077,3.778,.963);
  box(0xbdb6a8,K.steel,wall-2.727,.099,u-.51,.117,3.847,.067);
  if(i>=2&&i<6)box(0xd5c5ac,K.metal,wall-2.798,1.076,u+(i%2?-.39:.39),.086,.879,.042)
 }
 for(const y of [.074,2.563,3.933])box(0xb4ac95,K.steel,wall-2.711,y,v,.142,.116,8.337);
 for(const side of [-1,1]){
  const u=v+4.104*side;
  box(aluminium,K.steel,wall-1.906,.082,u,1.623,3.956,.096);
  box(0x4a6165,K.glass,wall-1.886,.149,u+.061*side,1.48,3.711,.067);
  for(const t of [2.45,5.397])rod(aluminium,K.steel,[wall-1.379,7.227,v+side*t],[wall-5.332,4.39,v+side*t],.038);
  for(let i=0;i<4;i++)box(0xc6b697,K.metal,wall-1.232,1.054+i*.423,v+side*4.999,.109,.315,1.148)
 }
 for(let i=-4;i<=4;i++){
  box(0x66848a,K.glass,wall-3.046,4.206,v+i*1.302,4.58,.119,1.266);
  box(aluminium,K.steel,wall-3.067,4.066,v+i*1.302-.651,4.631,.22,.064)
 }
 for(let i=0;i<4;i++)box(0x717c78,K.steel,wall-.791-i*1.534,4.068,v,.144,.29,11.876);
 block(wall-.609,v,1.241,13.883,.504);
 block(wall-1.897,v,1.708,8.236,1.022);
 glow(wall-3.771,v,7.55,9.222,.92);
 // Text runs from north to south when facing the building from the court.
 for(const [mid,text] of [[-79.206,'厚德尚行守正创新'],[-45.692,'精工强农奋进一流']]){
  const u=wall-2.077;
  for(const y of [.41,2.719])box(aluminium,K.steel,u,y,mid,.229,.153,17.466);
  for(let i=-4;i<=4;i++){
   const z=mid+i*2.166;
   box(0x81403d,K.metal,u,.014,z,.108,2.907,.117);
   box(aluminium,K.metal,u-.033,.325,z,.12,.107,.417)
  }
  for(const [i,ch] of [...text].entries()){
   const z=mid+(i-3.5)*2.166;
   box(0x71282a,K.plain,u,.523,z,.148,2.184,2.124);
   for(const side of [-1,1]){
    box(0xccae85,K.metal,u-.084,1.61+side*.969,z,.028,.029,1.964);
    box(0xccae85,K.metal,u-.084,.639,z+side*.965,.028,1.948,.03)
   }
   sign(ch,u-.103,1.629,z,1.427,1.126,'w','#edd29e','serif')
  }
  block(u,mid,.23,17.47,.405)
 }
}

function paving(s,rand){
 const {K,group,flat,box,post,block,tree}=s;
 group('工院内院 · 铺地与白线车位',false);
 flat(0xb09b85,K.pave,-130.737,.034,-62.234,42.772,57.883);
 for(let i=-4;i<=4;i++){
  flat(0xbba785,K.strip,-130.737,.039,-62.234+i*6.274,42.731,.187);
  flat(0xcdb495,K.strip,-130.737+i*4.891,.04,-62.234,.137,57.781)
 }
 for(const [x,z] of [[-136.2,-65.55],[-129.3,-82.88],[-141.88,-42.21]]){
  post(0x776855,K.metal,x,.039,z,.377,.012,17);
  post(0x86785e,K.metal,x,.051,z,.33,.006,17);
  for(let i=-2;i<=2;i++)flat(0x524d46,K.frame,x,.058,z+i*.088,.439,.018)
 }
 // The crawler is parked lengthways in its own bay.
 for(const d of [-1,1]){
  flat(0xf1ede0,K.plain,-149.23+d*1.58,.049,-73.683,.094,4.832);
  flat(0xf1ede0,K.plain,-149.23,.051,-73.683+d*2.396,3.235,.09)
 }
 for(const [x,z,n] of [[-149.232,-71.316,10],[-117.446,-85.758,6],[-117.446,-53.367,6]]){
  flat(0xe9e2cc,K.plain,x+(x< -130?1:-1)*2.566,.051,z+n*1.332,.094,2.664*n+.091);
  for(let i=0;i<=n;i++)flat(0xeae2cc,K.plain,x,.048,z+2.664*i,5.19,.096)
 }
 group('工院内院 · 西侧常绿树和灯杆');
 for(let i=0;i<6;i++){
  const u=-153.761,v=-77.327+6.624*i;
  box(0xa79e88,K.stone,u,-.119,v,3.297,.238,6.604);
  box(0x7c884f,K.grass,u,.084,v,3.012,.088,6.439);
  tree(u+rand(-.34,.347),v+rand(-.85,.878),rand(11.717,15.721),rand(2.889,3.389),i%3===2?5:4);
  box(0x44602e,K.hedge,u-.948,.166,v,.978,1.231,6.579);
  block(u-.948,v,.978,6.562,.594)
 }
 for(const [u,v] of [[-151.73,-48.34],[-127.53,-85.92],[-151.56,-82.48]]){
  lamp(s,u,v,u< -140?1.19:-1.24,0,5.553)
 }
}

export function engineeringCourt(s,rand){
 paving(s,rand);
 hallFront(s);
 skywalk(s);
 entrance(s);
 cycles(s);
 crawler(s)
}
