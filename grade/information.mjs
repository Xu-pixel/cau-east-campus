import {DX,DZ} from './survey.mjs';

import {bridge,entranceRamp,rampLevel,hallSteps} from './hallPlan.mjs';
import {auditorium} from './auditorium.mjs';

// East-facing entrance. Wall coordinates u increase towards north, v towards
// the plaza. All sizes in metres.
export function informationHall(api,tools,layout){
 const {K,group,box,block,face,panel,post,tube,mark}=tools;
 const {brick,frame,metal,plaster,marble,window,lit,glazing,steel,perforation}=K;
 const white=0xd9d6c9,rim=0xcccac0,dark=0x302b2c,red=0x803e33;
 const X=bridge.west,Z=hallSteps.centerZ,rear=-182.69,N=-183.19,S=-108.2;
 const sign=(s,x,y,z,w,h,c,style='')=>api.sign(s,DX(x),y,DZ(z),DZ(z+w/2)-DZ(z-w/2),h,'e',c,style);
 const front=(c,k,u,y,v,w,h,d)=>box(c,k,X+v,y,Z-u,d,h,w);
 const plate=(c,k,u,y,v,w,h)=>panel(c,k,X+v,y,Z-u,w,h,'e');
 const bar=(a,b,r=.025,c=0x777775)=>tube(c,steel,a,b,r,r,8,true);
 function mass(l,n,r,s,y,h,c,k){
  box(c,k,(l+r)/2,y,(n+s)/2,r-l,h,s-n);
  if(y<1)block((r+l)/2,(n+s)/2,r-l,s-n,.85)
 }
 group('20 信电学院/两翼、退入门厅与立面分格');
 mark(rear,N,X,S);
 layout.pads.push([DX(-195),DZ(N),DX(-147.42),DZ(S),'pave']);
 // Keep the middle of the hall hollow. Lights, display cases and the second
 // row of windows are visible through the entrance from oblique angles.
 mass(rear,N,X,S,4.72,25.56,0xc1b9a9,plaster);
 mass(rear,N,X,Z-8,-.17,4.9,red,brick);
 mass(rear,Z+8,X,S,-.17,4.9,red,brick);
 mass(rear,Z-8,X-7.5,Z+8,-.17,4.9,0xd3cec3,marble);
 box(white,plaster,(X+rear)/2,30.28,(N+S)/2,X-rear+.75,.395,S-N+.66);
 box(0x898d8b,metal,(X+rear)/2,30.67,(N+S)/2,X-rear+.85,.096,S-N+.75);
 // A projecting stair tower closes the otherwise continuous curtain of
 // windows behind the bridge. Its north return carries three window bays.
 const stairFace=1.536,landing=X+stairFace,corner=bridge.z-bridge.depth*.5;
 const wingStart=-126.51;
 box(0x6b352e,brick,X+stairFace/2,-.185,(S+wingStart)/2,stairFace,30.471,S-wingStart);
 block(X+stairFace/2,(S+wingStart)/2,stairFace,S-wingStart,.86);
 mark(X,wingStart,landing,S);
 box(0xbdb7ac,plaster,X+stairFace/2,30.28,(S+wingStart)/2,stairFace+.61,.413,S-wingStart+.47);
 box(0x807e79,metal,X+stairFace/2,30.687,(S+wingStart)/2,stairFace+.64,.092,S-wingStart+.52);
 // The stair slit and two narrow alternating concrete bands are visible
 // above the bridge. Below it, the exit faces the downlights in the soffit.
 for(const y of [11.79,18.963,26.136])box(0xbeb7a7,plaster,landing+.025,y,(S+corner)/2,.084,.392,S-corner);
 for(const j of [0,1,2,3,4,5]){
  const y=8.933+j*3.605;
  box(0xa8a295,plaster,landing+.043,y-.504,corner+2.361,.129,3.644,1.881);
  panel(0x565d61,j===1||j===4?window:lit,landing+.142,y,corner+2.423,1.23,2.081,'e');
  for(const u of [-.623,0,.623])box(0xb6b3aa,metal,landing+.166,y,corner+2.423+u,.06,2.088,.031);
  box(0xa1a099,metal,landing+.164,y+1.366,corner+2.423,.042,.047,1.289)
 }
 box(0xbab6ac,plaster,landing+.024,-.016,S-.198,.068,30.351,.392);
 const exit=corner+4.749;
 box(0xa29f97,frame,landing+.027,.033,exit,.137,2.913,1.167);
 panel(0xb6c2c3,K.glazing,landing+.108,.084,exit,1.104,2.781,'e');
 for(const j of [-1,1])box(0xb7b4af,metal,landing+.134,.053,exit+.557*j,.071,2.83,.037);
 box(0x878782,metal,landing+.134,2.145,exit,.07,.046,1.122);
 bar([landing+.164,.832,exit-.408],[landing+.164,1.459,exit-.408],.016);
 box(0xb7b1a4,marble,landing+.149,-.106,exit,.454,.161,1.221);
 // Window centre lines use the surveyed bay pitch away from the landing.
 // Two narrower bays and a pier meet the long blank brick wall at the end.
 const bays=[[-8,-118.61,1.88],[-7,-121.818,2.039],[-6,-125.106,2.417]];
 for(let i=-5;i<=8;i++)bays.push([i,Z-(1.813+3.934*i),2.886]);
 for(let j=0;j<8;j++){
  const y=j===0?.092:4.73+(j-1)*3.618;
  for(const [i,z,w] of bays){
   if(j===0&&i>=-2&&i<2||j>0&&(i===0||i===-1))continue;
   const u=Z-z,offset=i<=-6?stairFace:0;
   const base=y+(j?.776:1.294),h=j?2.269:2.634;
   const beam=(c,k,a,Y,v,W,H,D)=>front(c,k,u+a,Y,v+offset,W,H,D);
   const pitch=i===-8?3.174:i===-7?3.138:i===-6?2.794:3.916;
   const light=!j||((i*17+j*61+258)%13<3&&j!==1)||i===-7&&j===2||i===-4&&j===1;
   const pier=i===-6||i===-3||i===1;
   beam(0x63342c,brick,0,y,.027,pitch,j?3.614:4.63,.091);
   if(pier)beam(0xbab2a3,plaster,-pitch*.5,y,.072,.589,j?3.618:4.65,.266);
   beam(0xbdb5aa,plaster,0,y,.085,pitch-.013,j?.803:.226,.167);
   beam(0x292724,frame,0,base,.132,w,h,.163);
   for(let a=-1;a<=1;a++){
    const warm=j&&((j+i)%3===0);
    const k=!j&&i<=-7&&a!==(i===-8?0:1)?K.glass:light?lit:window;
    plate(warm?0x535c64:0x3a4753,k,u+(w-.059)*a/3,base+.042,offset+.224,(w-.066)/3,h-.095)
   }
   for(const a of [-1.5,-.5,.5,1.5])beam(0x9d9a92,metal,a*(w-.059)/3,base,.246,.057,h,.069);
   for(const t of [0,h-.584,h-.049])beam(0xaba79d,metal,0,base+t,.25,w,.052,.074);
   beam(0x87847c,plaster,0,base-.091,.197,w+.107,.092,.251);
   if(!j){
    const count=2*Math.round(w/.244),step=(w-.059)/count;
    const grille=offset+.35;
    for(let q=0;q<=count;q++)beam(0xb0aca2,steel,(q-count*.5)*step,base,.35,.017,h,.021);
    for(const a of [.849,.915,h-.581])beam(0x928e82,metal,0,base+a,.356,w,.022,.032);
    for(let a=1;a<count;a+=2){
     const zz=z+(a-count*.5)*step;
     for(const s of [-1,1]){
      const p=[X+grille+.016,base+.882,zz+s*step];
      tube(0x837e72,steel,p,[p[0],base+1.012,zz],.008,.008,4);
      tube(0x88837a,steel,p,[p[0],base+.751,zz],.008,.008,4)
     }
    }
    if(i<-2)cage(X+offset+.442,.123,z+w*.213,'e',i%3!==0)
   }else{
    const location=z+Math.min(.991,w*.31);
    if(j>2||location<corner-.661)cage(X+offset+.389,base-.592,location,'e',i%3!==1)
   }
  }
 }
 function cage(x,y,z,side,unit=true){
  const east=side==='e';
  const place=(c,k,u,h,d,w,H,D)=>box(c,k,x+(east?d:u),y+h,z+(east?-u:d),east?D:w,H,east?w:D);
  for(let s of [-1,1]){
   place(0x474647,frame,s*.435,-.087,.128,.064,.076,.611);
   place(0x474647,frame,s*.46,-.271,-.145,.058,.81,.068);
   for(let j=0;j<6;j++)place(dark,metal,s*.572,j*.13,.121,.022,.024,.643)
  }
  for(let q=-4;q<=4;q++)place(dark,frame,q*.123,0,.13,.033,.027,.603);
  if(unit){
   const tall=east&&y<.15&&z> -122.1&&z< -120,base=tall?.692:.027;
   place(0x999b92,metal,0,base,.084,.928,.639,.417);
   panel(white,K.fan,x+(east?.299:0),y+base+.022,z+(east?0:.299),.881,.59,side);
   if(tall){
    place(0xbebbad,metal,0,.038,.073,.94,.641,.418);
    place(0x9d4933,metal,.29,base+.427,.305,.225,.116,.017);
    place(0x73736f,steel,.313,base+.162,.305,.174,.164,.017)
   }
  }
  panel(0x959591,perforation,x+(east?.457:0),y,z+(east?0:.457),1.179,.739,side);
  for(let s of [-1,1])place(0x8a8986,metal,s*.58,0,.458,.022,.744,.045)
 }
 // The central stair glazing uses broad paired panes without compressors.
 // Twin braced stays carry the canopy back to the second-storey piers.
 const central=0x878275;
 front(central,plaster,0,4.67,.144,7.845,25.97,.416);
 for(let j=0;j<7;j++){
  const y=4.972+j*3.617;
  for(const s of [-1,1]){
   const u=1.794*s;
   plate(0x26292d,K.glass,u,y,.373,3.021,2.932);
   for(const k of [-1.51,-.667,.656,1.51])front(0x78736d,metal,u+k,y,.393,.065,2.978,.103);
   for(let h of [.685,2.324])front(0x77716a,metal,u,y+h,.409,3.044,.049,.105);
   for(const a of [-1,1]){
    for(let l=-1;l<=1;l++)front(0x524e4b,metal,u+a*(1.085+l*.214),y,.403,.014,2.937,.031);
    for(let l=1;l<8;l++)front(0x595650,metal,u+a*1.085,y+l*.363,.403,.836,.014,.036)
   }
  }
 }
 // Formed white panels and a downpipe at the joint between the wings.
 const down=wingStart+3.162;
 front(0xb7b3a7,plaster,Z-down,.006,stairFace+.116,.747,30.337,.277);
 post(0xbebdb6,metal,landing+.325,-.076,down-.177,.069,30.631);
 for(let j=0;j<21;j++){
  box(0x756f68,metal,landing+.213,1.369+j*1.393,down,.128,.018,.759);
  post(0x968e85,metal,landing+.325,1.377+j*1.393,down-.177,.082,.044)
 }
 for(const side of [-1,1]){
  const top=Z-side*3.48;
  box(0x403e3b,frame,X+.431,10.80,top,.189,.281,.19);
  for(const offset of [-.393,.393]){
   const a=[X+.469,10.934,top],b=[X+4.12,4.737,top+offset];
   tube(0x2c2725,frame,a,b,.029,.029,9);
   box(0x363334,metal,b[0],4.742,b[2],.179,.103,.214)
  }
 }
 front(white,plaster,13.11,28.79,.459,16.711,2.79,.461);
 sign('信息与电气工程学院',X+.713,30.413,Z-13.11,14.52,1.28,'#333535','serif');
 sign('COLLEGE OF INFORMATION AND ELECTRICAL ENGINEERING',X+.713,29.35,Z-13.11,14.68,.427,'#393d43');
 group('20 信电学院/门廊 · 金属顶板、灯池、玻璃门和门禁');
 // The six treads stop behind the kerb at x=-160.496. Split at z=-142
 // to follow the change of grade. Keep the rise and run in sync with nav.
 for(let j=0;j<hallSteps.count;j++){
  const {run,rise,top}=hallSteps;
  const v=entranceRamp.east-X+(j+.5)*run,h=top-rise*j;
  for(const [u,w] of [[-6.625,2.75],[1.375,13.25]]){
   front(0x625b51,marble,u,-.137,v,w,h+.101,run);
   front(0xcecab8,marble,u,h-.036,v+.008,w,.036,run+.016);
   front(0x4f4843,frame,u,h-.048,v+run/2+.001,w,.009,.008);
   for(let i=0;i<2;i++)front(0x9e9889,metal,u,h+.001,v+.175-i*.026,w,.003,.009)
  }
  for(let n=-5;n<=5;n++){
   const u=n*1.414+(j%2)*.301;
   front(0x736e65,frame,u,h,v,.008,.002,run-.002)
  }
 }
 // Split the floor at the break in the street gradient. This keeps
 // the thin granite inlays and three mats just above the floor surface.
 const tile=(u,w,v,d,c)=>front(c,K.foyer,u,-.126,v,w,.68,d);
 for(const [u,w] of [[-6.625,2.75],[1.375,13.25]]){
  tile(u,w,1.985,3.69,0xbeb29d);
  tile(u,w,-3.68,7.64,0xd6d4cf)
 }
 block(X-3.73,Z,7.558,15.96,.35);
 for(const s of [-1,1]){
  front(0xb4b5ae,marble,s*3.665,.546,.13,.829,4.046,.947);
  front(0xacaea5,marble,s*7.821,.546,.15,.484,4.016,.81);
  for(const y of [1.426,2.327,3.232]){
   front(0x716c64,metal,s*3.665,y,.609,.828,.009,.014)
  }
  front(0x55625d,frame,s*5.747,.549,.211,3.54,.864,.409);
  for(let j=-1;j<=1;j++){
   const u=s*5.767+j*1.2;
   front(0x4e4947,metal,u-.591,1.019,.322,.036,3.34,.064);
   front(0x9a9e96,glazing,u,1.452,.33,1.18,.139,.035);
   for(const h of [1.405,1.633])front(0x959b95,metal,u,h,.339,1.18,.027,.039)
  }
  front(0x302b27,metal,s*5.772,4.24,.29,3.712,.124,.161);
  front(0x242727,frame,s*7.826,2.404,.593,.333,.34,.046)
 }
 // Security desk and entry notices beside the fixed door panels.
 sign('信息与电气工程学院',X+.37,1.526,Z-5.64,2.725,.114,'#40443e');
 front(0x344441,frame,5.767,1.039,-.364,3.387,.096,1.01);
 front(0xc3c1bb,marble,5.767,1.118,-.308,3.491,.049,1.082);
 front(0x6c241c,metal,-3.673,2.663,.627,.563,.665,.051);
 front(0xb49b69,metal,-3.673,3.108,.666,.475,.078,.036);
 for(const u of [3.824,-4.671]){
  const v=u>0?.639:.375;
  front(0xd1d2c6,plaster,u,1.601,v,.305,.462,.024);
  for(let j=0;j<4;j++)front(0x737572,metal,u,1.934-j*.059,v+.016,.219-j*.016,.011,.015)
 }
 front(0x34312e,metal,0,4.409,1.839,16.338,.372,4.772);
 front(0x514e4a,metal,0,4.363,4.208,16.35,.049,.049);
 // Brushed award plates are on the return wall, seen through the side
 // panes above the sculpture, perpendicular to the entrance doors.
 box(0x8c918d,marble,X-3.71,.537,Z+7.914,7.515,3.993,.242);
 box(0x575353,metal,X-1.746,1.846,Z+7.764,2.863,1.79,.107);
 for(let col=0;col<4;col++)for(let row=0;row<4;row++){
  const a=X-.695-.698*col,h=1.865+row*.439;
  box([0x847e72,0x797c75,0x75766e,0x807861][(col+3*row)%4],metal,a,h,Z+7.678,.673,.419,.084);
  for(let k=0;k<3;k++)box(k===0?0x715340:0x4c4c48,metal,a,h+.32-k*.096,Z+7.63,
      k===2?.282:.462+.05*Math.sin(row+col),k===1?.025:.016,.021);
  for(let side of [-1,1])box(0x747574,metal,a+side*.307,h+.042,Z+7.628,.013,.016,.012)
 }
 for(let j=0;j<13;j++)for(let i=0;i<4;i++){
  const v=.464+1.058*i,u=(j-6)*1.251;
  front(0x888985,steel,u,4.366,v,1.233,.049,1.041);
  if(i===2&&j%2===0){
   post(0x585556,metal,X+v,4.348,Z-u,.116,.023,.115,20);
   post(0xf9fff9,K.flood,X+v,4.341,Z-u,.087,.01,.086,20)
  }
 }
 front(0x3b302e,metal,0,3.106,.179,6.679,1.367,.531);
 plate(0x3b1515,K.led,0,3.156,.456,5.112,1.132);
 for(const h of [3.09,4.316])front(0x56504b,metal,0,h,.482,6.69,.069,.116);
 front(0xb08b43,metal,3.615,2.342,.632,.65,.476,.054);
 sign('COLLEGE OF INFORMATION AND',X+.666,2.498,Z-3.615,.542,.025,'#383022');
 sign('ELECTRICAL ENGINEERING',X+.666,2.462,Z-3.615,.467,.024,'#383022');
 sign('信息与电气工程学院',X+.666,2.59,Z-3.615,.58,.065,'#211a11');
 sign('中国农业大学',X+.666,2.733,Z-3.615,.42,.049,'#462d12');
 for(let j=0;j<6;j++){
  const u=(j-2.5)*1.075,v=.324;
  for(let s of [-1,1])front(0x432c26,metal,u+.521*s,.546,v,.054,2.59,.097);
  for(const h of [.55,3.03])front(0x452e26,metal,u,h,v,1.075,.079,.101);
  if(j===0){
   // The left leaf opens out. Build its jambs and both rails off-axis.
   const point=(f,y)=>[X+.312+.92*f,y,Z-u+.503-.435*f];
   for(const y of [.602,1.566,3.035])tube(y===1.566?white:dark,metal,point(0,y),point(1,y),.039,.039,6);
   tube(dark,metal,point(1,.602),point(1,3.035),.035);
   tube(0x362824,metal,point(.845,1.174),point(.845,2.042),.017,.017,8);
   face(0xb9bbb3,glazing,point(.03,1.487),point(.966,1.487),point(.966,1.652),point(.03,1.652));
   for(const f of [.122,.169,.287,.347,.429,.514,.609,.698,.782]){
    tube(0x5b5c57,metal,point(f,1.543),point(f,1.599),.016,.016,4)
   }
   continue
  }
  front(0xbabebc,glazing,u,1.546,v,1.01,.15,.05);
  sign('信息与电气工程学院',X+v+.04,1.636,Z-u-.091,.737,.067,'#19334c');
  const handle=u+.431*(j%2?1:-1);
  for(const h of [1.19,1.831])front(0x676966,steel,handle,h,v+.074,.029,.042,.181);
  tube(0x382b27,frame,[X+v+.151,1.148,Z-handle],[X+v+.151,2.094,Z-handle],.021,.021,9);
  if(j===5){
   front(0xab8c43,metal,u-.261,1.719,v+.072,.147,.186,.017);
   sign('拉',X+v+.09,1.844,Z-u+.261,.105,.111,'#302a24');
   sign('PULL',X+v+.09,1.758,Z-u+.261,.099,.039,'#302a24');
   front(0xd9d3c0,plaster,u+.112,1.727,v+.067,.564,.167,.019);
   sign('请随手关门',X+v+.09,1.826,Z-u-.112,.454,.104,'#302a24')
  }
 }
 // The first 7.5 m are visible through the doors. Model the ceiling grid,
 // lit notice board and glazed corridor beyond the entrance in that space.
 front(0xb1b3b1,plaster,0,3.658,-5.138,15.968,.723,4.79);
 for(let r=0;r<8;r++)for(let j=0;j<26;j++){
  const u=(j-12.5)*.611,v=-3.05-.59*r;
  const fixture=(j%5===0&&r%4===1);
  front(fixture?0xf5f8fb:0xb7b9b6,fixture?K.flood:plaster,u,3.63,v,.598,.033,.577);
  if(!fixture&&j%3===2&&r%3===0)post(0x484747,frame,X+v,3.579,Z-u,.017,.056,.013,6)
 }
 front(0xbfc2bc,plaster,0,3.648,-2.813,15.968,.711,.157);
 for(let j=-3;j<=3;j++){
  const u=j*2.132;
  post(0x5e5f60,metal,X-1.44,4.331,Z-u,.126,.052,.12,16);
  post(0xf1f4f2,K.flood,X-1.44,4.32,Z-u,.096,.013,.093,16)
 }
 for(let i=0;i<4;i++)front(0xc0c1ba,plaster,0,4.374,-.357-i*.679,15.799,.061,.67);
 // Painted wall and tall narrow returns. The dark recess under the display
 // remains a continuous corridor at eye level when the viewer moves.
 front(0xb7b9b3,marble,-4.898,.551,-7.298,5.966,3.103,.382);
 front(0x63544a,frame,0,.544,-7.054,15.843,.13,.195);
 front(0x332826,frame,-.315,.571,-7.146,3.226,3.174,.277);
 for(let j=0;j<5;j++){
  const a=.941-.615*j;
  front(0x445157,K.glass,a,1.457,-6.988,.559,1.447,.082);
  front(0x706861,metal,a,2.462,-6.927,.602,.053,.038);
  for(let l=0;l<8;l++)front(0x878584,frame,a+(l-3.5)*.069,.683,-6.96,.051,.697,.047)
 }
 const notice=-6.783;
 front(0x2c302e,metal,notice,1.205,-7.029,2.169,2.205,.145);
 front(0xc4e2e2,glazing,notice,1.251,-6.943,2.063,2.109,.03);
 for(const u of [notice-.507,notice+.499])for(const h of [1.46,2.33]){
  front(0xa3b6b8,metal,u,h,-6.918,.821,.792,.022);
  front(0xd9dcd4,glazing,u,h+.021,-6.898,.78,.747,.021);
  for(let l=0;l<6;l++)front(l===0?0xa4503c:0x829598,metal,u,h+.61-l*.079,-6.882,l%3?.51:.37,.023,.022)
 }
 for(const a of [-4.032,1.743]){
  front(0xa2a29c,marble,a,.535,-6.163,.771,3.11,.914);
  front(0x453732,frame,a,.536,-6.163,.798,.151,.941);
  for(const h of [1.612,2.582,3.541])front(0x716e6b,metal,a,h,-5.702,.772,.013,.017)
 }
 front(0x372723,frame,3.197,.551,-6.991,2.269,3.005,.441);
 front(0x755f4e,K.wood,3.243,.694,-6.744,1.937,2.743,.076);
 // Upright wall displays installed on the marble-faced columns.
 for(const u of [-.141,4.607]){
  front(0xa1a4a3,marble,u,.528,-3.649,.819,3.139,.793);
  front(0x433730,frame,u,.533,-3.649,.839,.136,.814);
  front(0x2f2927,metal,u,1.28,-3.22,.649,1.222,.11);
  front(0xb5120b,glazing,u,1.322,-3.148,.59,1.084,.047);
  for(const h of [1.413,1.461,2.348])front(0xc99352,glazing,u,h,-3.115,.488,.013,.028);
  if(u>0){
   sign('峥嵘岁月',X-3.098,2.19,Z-u,.498,.137,'#fff3b2','serif');
   sign('铸就辉煌',X-3.098,2.029,Z-u,.498,.137,'#fff3b2','serif')
  }else{
   for(let i=0;i<2;i++)for(let j=0;j<4;j++){
    const x=X-3.098,z=Z-u+(i-.5)*.231,y=2.249-.175*j+i*.114;
    for(let n=0;n<5;n++){
     const a=(n+2.19*i+j)*1.17;
     tube(0xf3c584,glazing,[x,y,z],[x,y+.061*Math.cos(a),z+.052*Math.sin(a)],.007,.013,5)
    }
   }
  }
 }
 for(let i=0;i<10;i++){
  const u=.624+i*.315,x=X-4.37-(i%2)*.139;
  post(0x783826,plaster,x,.553,Z-u,.132,.275,.177);
  for(let k=0;k<15;k++){
   const a=k*2.4,h=.357+.225*Math.cos(k*1.38),r=.237+.124*Math.cos(k*3.31);
   const p=[x,.738,Z-u],tip=[x+Math.cos(a)*r,.816+h,Z-u+r*Math.sin(a)];
   const q=[x+.55*Math.cos(a)*r,.873+h*.774,Z-u+.55*r*Math.sin(a)];
   const left=[q[0]-.064*Math.sin(a),q[1],q[2]+.064*Math.cos(a)];
   const right=[q[0]+.064*Math.sin(a),q[1],q[2]-.064*Math.cos(a)];
   face(0x3a5429,plaster,p,left,tip);face(0x4a6231,plaster,p,tip,right)
  }
 }
 for(const u of [-3.92,1.21]){
  front(0x1b654e,glazing,u,3.243,-4.949,.47,.189,.085);
  front(white,metal,u,3.311,-4.898,.217,.032,.035)
 }
 // Stainless door closers, lock escutcheons and matching narrow vinyl.
 for(let h=1;h<6;h++){
  const a=(h-2.5)*1.075;
  front(0x63564c,metal,a+.219,2.976,.352,.361,.047,.046);
  sign('CIEE',X+.368,1.619,Z-a+.386,.146,.059,'#793439','serif');
  sign('College of Information and Electrical Engineering',X+.368,1.572,Z-a-.091,.721,.023,'#374044');
  front(0x55534e,frame,a-.332,.607,.39,.048,.036,.048)
 }
 for(const a of [-2.047,.09,2.208])front(0x4e4740,frame,a,.557,-.526,1.926,.012,1.272);
 for(const v of [-1.275,-4.369,-6.029])front(0x63605d,metal,0,.558,v,10.39,.009,.074);
 for(const a of [-3.09,3.09]){
  front(0x333331,metal,a,.558,.175,.142,1.354,.186);
  front(0x262627,frame,a,1.893,.217,.162,.265,.171);
  front(0x437572,glazing,a,1.906,.318,.134,.222,.018)
 }
 // Two retractable barriers beside the open door and a pivoted camera.
 for(const a of [-3.58,-3.94]){
  post(0x403b35,metal,X+.94,.548,Z-a,.142,.043);
  for(let n=0;n<5;n++)post(n%2?0xb59638:0x302d2c,metal,X+.94,.582+n*.166,Z-a,.043,.166)
 }
 bar([X+.778,4.377,Z-4.191],[X+.778,4.153,Z-4.191],.017);
 tube(0x5c5854,metal,[X+.782,4.14,Z-4.191],[X+.881,4.105,Z-4.03],.062,.073,12,true);
 // The CLST sculpture and the CIEE door decals have different inscriptions. Round ends and a cast, curved heart.
 front(white,marble,-5.578,.557,1.175,3.391,.376,.557);
 sign('厚土博学   立地致远',X+1.471,.736,Z+5.359,2.297,.229,'#343835','serif');
 for(let j=0;j<32;j++){
  const edge=i=>[X+1.47,.746+.132*Math.cos(i*Math.PI/16),Z+6.794+.132*Math.sin(i*Math.PI/16)];
  face(j<9||j>23?0x476651:0x405466,metal,[X+1.471,.746,Z+6.794],edge(j),edge(j+1));
  bar(edge(j),edge(j+1),.008,0xc8b584)
 }
 const letter=(u,y,v,w,h)=>front(white,plaster,u,y,v,w,h,.132);
 letter(-7.069,.932,1.203,.076,.732);
 for(let y of [.932,1.613])letter(-7.069,y,1.203,.262,.063);
 for(let j=0;j<40;j++){
  const h=j=>{
   const t=j*Math.PI/20;
   return [Z+6.561-.332*Math.sin(t)**3,1.33+.024*(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))]
  };
  const [a,b]=h(j),[c,d]=h(j+1);
  face(0xb21f34,metal,[X+1.29,1.333,Z+6.561],[X+1.29,b,a],[X+1.29,d,c]);
  face(0x731832,metal,[X+1.29,b,a],[X+1.29,d,c],[X+1.13,d,c],[X+1.13,b,a]);
  const C=t=>[X+1.224,1.29+.332*Math.sin(.671+t*.124),Z+5.941-.224*Math.cos(.671+t*.124)];
  bar(C(j),C(j+1),.056,white)
 }
 // Raised L, S and T. The S has a curved extrusion, with both ends
 // capped in the same material as the lettering.
 letter(-5.546,.932,1.203,.083,.725);
 letter(-5.378,.932,1.203,.363,.076);
 letter(-5.204,.975,1.203,.068,.094);
 letter(-4.388,.932,1.203,.086,.725);
 letter(-4.388,1.586,1.203,.42,.075);
 letter(-4.388,.932,1.203,.232,.052);
 const Scurve=t=>[X+1.224,1.608-.628*t+.113*Math.sin(2*Math.PI*t),Z+4.864-.163*Math.cos(3*Math.PI*t)];
 for(let i=0;i<32;i++)bar(Scurve(i/32),Scurve((i+1)/32),.044,white);
 api.halo(DX(X+2.071),DZ(Z),6.971,14.67,1.183);
 group('20 信电学院/南向窗列、机罩和坡道');
 for(let i=0;i<4;i++){
  const x=X-1.976-i*3.85;
  for(let j=0;j<8;j++){
   const y=j===0?1.163:5.438+(j-1)*3.617;
   box(red,brick,x,y-.725,S+.038,3.831,3.236,.156);
   box(white,plaster,x-1.733,y-.715,S+.132,.624,3.581,.294);
   box(white,plaster,x,y-.281,S+.139,3.364,.311,.228);
   panel(0x405061,j===0||((i*5+j)%4<2)?lit:window,x,y,S+.241,2.697,2.283,'s');
   for(let n=-1;n<=2;n++)box(rim,metal,x+(n-.5)*.877,y,S+.273,.054,2.288,.061);
   box(rim,metal,x,y+1.683,S+.287,2.712,.056,.078);
   if(!j)for(let k=-10;k<=10;k++)box(0xc6c6c3,steel,x+.125*k,y,S+.343,.017,2.302,.026);
   cage(x-1.092,y-.789,S+.363,'s',(j+i)%3!==0)
  }
 }
 // The accessible ramp descends south along the east facade, from the
 // entrance landing. Its two rails stop flush with the landing.
 const {west,east,north,south}=entranceRamp;
 for(let i=0;i<12;i++){
  const a=north+(south-north)*i/12,b=north+(south-north)*(i+1)/12;
  const y=rampLevel(a),Y=rampLevel(b);
  face(0xb4b1a8,marble,[west,y,a],[west,Y,b],[east,Y,b],[east,y,a]);
  for(const x of [west,east]){
   face(0x958d85,marble,[x,-.11,a],[x,y,a],[x,Y,b],[x,-.11,b]);
   if(i%2===0)bar([x,y,a],[x,y+.96,a]);
   for(const h of [.525,.96])bar([x,y+h,a],[x,Y+h,b],h>.7?.034:.019)
  }
 }
 for(const x of [west,east]){
  block(x,(south+north)/2,.067,south-north,.18);
  bar([x,rampLevel(south),south],[x,.96+rampLevel(south),south]);
  for(const z of [north,south]){
   const dir=z===north?-1:1,y=rampLevel(z)+.743;
   const arc=i=>[x,y+.2175*Math.cos(i*Math.PI/12),z+dir*.131*Math.sin(i*Math.PI/12)];
   for(let i=0;i<12;i++)bar(arc(i),arc(i+1),.022)
  }
 }
 // Low U-shaped stands visible past the ramp. Both rows fit inside the
 // apron, leaving the 1.39 m raised footway and the bridge crossing clear.
 for(const [x,z] of [[-162.634,-126.381],[-162.634,-121.807]]){
  for(const s of [-1,1])box(0x646563,metal,x+s*.18,-.074,z,.066,.086,2.883);
  for(let j=0;j<7;j++){
   const at=z+(j-3)*.419;
   for(const s of [-1,1])bar([x+s*.184,-.004,at],[x+s*.184,.256,at],.016);
   const top=i=>[x+.184*Math.cos(i*Math.PI/8),.256+.184*Math.sin(i*Math.PI/8),at];
   for(let i=0;i<8;i++)bar(top(i),top(i+1),.016)
  }
  block(x,z,.403,2.862,.21)
 }
 for(let i=0;i<6;i++){
  const z=Z+(2.5-i)*1.077;
  box(0x30252a,frame,X+.25,.53,z,.048,.063,1.063)
 }
 group('20 信电学院/南侧接楼');
 // Red-brick service wing down the alley, matching the projecting north windows.
 for(let i=0;i<8;i++){
  const z=-105.029+i*2.768;
  for(let j=0;j<7;j++){
   const y=3.086*j+.174;
   const x=-169.737;
   box(0xe0d6bd,plaster,x,y,z,.157,.529,2.769);
   front(0x8e4940,brick,Z-z,y+.528,x-X-.044,2.765,2.562,.128);
   panel(0x475564,(j+i)%4?window:lit,x+.111,y+.856,z,1.954,1.981,'e');
   box(rim,metal,x+.154,y+2.203,z,.077,.041,1.942);
   box(rim,metal,x+.147,y+.847,z,.089,1.933,.048);
   if(j>0&&i%2===1)cage(x+.311,y+.112,z+.394,'e')
  }
 }
 for(let i=0;i<6;i++){
  const x=-188.957-i*3.934;
  for(let j=0;j<7;j++){
   const y=j*3.02+.113;
   box(white,plaster,x,y,-106.126,3.925,.671,.215);
   panel(0x506273,(j+i)%4?window:lit,x,y+.786,-106.216,2.677,2.029,'n');
   for(let u of [-1,0,1])box(rim,metal,x+u*.918,y+.768,-106.261,.06,2.027,.055)
  }
 }
 auditorium(api,tools,layout,landing)
}
