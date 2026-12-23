// BLD-02 · 主楼西侧至二教。The two north–south sightlines meet the same
// cross street. Pavement edges follow the baked kerbs, not a second road mesh.
// The campus plan sets the scale. The 2024 walk shows the rings and garden
// edges. The more recent winter walk takes precedence at the junction.
import {SX,SZ,DX,DZ} from './survey.mjs';
import {siteTools} from './siteTools.mjs';
import {lamp,stripe} from './lanes.mjs';
import {bannerLamp,pit,shrubs,wheelRack} from './teachingDetails.mjs';
import {secondHallPlan,secondSteps} from './secondHallPlan.mjs';
import {firstHallPlan} from './firstHallPlan.mjs';
import {weepingPagoda} from './treeForms.mjs';
import {bulletins,northGarden,flowers} from './secondCourt.mjs';

const {axis:X,west:W,east:E,south:F,wing:Z,lane,backLane:B}=secondHallPlan;
const wall=SX(-272),end=SZ(311),both=[-1,1],ink=0x505352;
const left=X-3.653,right=X+3.658,top=lane+4.116;
export function secondApproach(api,plan){
 const s=siteTools(api,plan,'二教');
 s.group('门前石阶与圆形树池');
 apron(s,api);
 s.group('楼前树列与停放带');
 frontage(s,api);
 s.group('两教之间的宣传栏');
 bulletins(s,api);
 s.group('主楼背后的人行道与庭院');
 court(s,api);
 northGarden(s,api);
 s.group('西侧林荫道');
 avenue(s,api);
 s.group('路口与排水',false);
 junction(s)
}

function pave(s,l,n,r,b,y=.03,c=0xaaa295){
 s.flat(c,s.K.pave,(l+r)/2,y,(n+b)/2,r-l,b-n);
 s.pad(l,n,r,b)
}

function apron(s,api){
 const {flat,K,box,post,block}=s;
 const lip=lane-4.149;
 pave(s,W-.13,Z-.024,E+.18,lip,.033,0xb3aa99);
 // Short risers follow the terrain. The tread extents also drive navigation.
 flat(0xbab3a3,K.stone,X,.048,F+3.306,8.88,6.592);
 for(const [b,r,y] of secondSteps){
  box(0xaea99f,K.stone,X,y-.119,F+b*.5,r*2,.119,b);
  box(0xd2ccbe,K.stone,X,y-.034,F+b-.026,r*2+.01,.036,.077)
 }
 for(const d of both){
  const x=X+d*5.364,z=F+4.416;
  post(0xb7a990,K.stone,x,.025,z,1.173,.391,24,1.205);
  post(0xd2c4a9,K.stone,x,.398,z,1.214,.066,24);
  post(0xb9ab92,K.stone,x,.46,z,.907,.162,24,.921);
  post(0xd7caaf,K.stone,x,.614,z,.947,.099,24);
  post(0x554835,K.plain,x,.698,z,.817,.019,24);
  shrubs(s,x,z,2.7*d);
  roundBlock(s,x,z,1.208);
  const u=X+d*3.91,v=F+3.885;
  post(0x985941,K.stone,u,.43,v,.145,.282,14,.213);
  post(0xb26a52,K.stone,u,.685,v,.232,.061,14);
  post(0x554535,K.plain,u,.739,v,.206,.021,14);
  post(0x6f4936,K.bark,u,.746,v,.038,.554,7,.023);
  api.oval(0x4d633a,K.hedge,DX(u),1.414,DZ(v),.368,.444,.35,10,7,.15);
  block(u,v,.428,.425);
  box(0x948a7b,K.stone,X+d*7.62,.035,F+.554,2.916,.221,.955);
  box(0x62683d,K.hedge,X+d*7.62,.254,F+.589,2.696,.394,.769);
  block(X+d*7.62,F+.554,2.928,.975,.31);
  // The second pair is at the kerb, level with the path, not on the stairs.
  const a=X+4.53*d,b=F+8.355;
  post(0x948979,K.stone,a,-.184,b,1.032,.44,28,1.138);
  post(0xbfb39f,K.stone,a,.244,b,1.181,.105,28,1.202);
  post(0x62553b,K.plain,a,.331,b,.991,.026,28);
  post(0x6e7843,K.grass,a,.352,b,.913,.014,24);
  roundBlock(s,a,b,1.19);
  // Keep arch tips and seasonal sprays clear of the walk around the rim.
  s.tree(a,b,d===1?4.213:4.083,1.538,weepingPagoda)
 }
 api.group('08 绿地/地被细节 · 二教门前花池',false);
 for(const d of both)flowers(s,X+d*5.364,F+4.416,.761,1.04,34)
}

function roundBlock(s,x,z,r){
 for(const [a,b] of [[1,.52],[.811,.811],[.52,1]])s.block(x,z,a*2*r,b*2*r,a===1?.37:0)
}

function frontage(s,api){
 const {tree,flat,K}=s;
 for(const d of both){
  bed(s,X+d*29.467,Z+.646,38.97,1.036,.172,true);
  // Exposed trunks above stone tree wells and a clear band to reach the racks.
  for(const [u,h,r] of [[11.14,15.21,2.78],[22.641,15.33,3.62],[34.75,14.71,3.45],[46.09,15.14,3.41]]){
   const x=X+d*u,z=lane-5.764+.286*Math.sin(u*d);
   tree(x,z,h+.324*d,r,6);pit(s,x,z,.033)
  }
  for(const u of [16.822,39.911])bannerLamp(s,api,X+u*d,lane-5.254);
  for(const [u,n] of [[15.417,9],[26.82,10],[36.434,8],[45.084,8]]){
   const x=X+d*u,z=Z+2.829,w=.604*n+.51;
   wheelRack(s,x,z,n);
   flat(0xd9d7c7,K.plain,x,.048,z+1.643,w,.064);
   for(const sign of both)flat(0xd9d7c7,K.plain,x+sign*w*.5,.046,z+.57,.064,2.138)
  }
 }
 // The bulletin cases back onto the garden at the passage to the east hall.
 pave(s,E+.18,297.311,-223.429,lane-4.14,.03);
 pave(s,W-2.86,lane-6.355,W-.13,lane-4.14,.03);
 bed(s,E+8.62,292.847,14.97,3.144,.28,true);
 for(const [dx,h] of [[4.2,7.51],[11.49,9.281]])tree(E+dx,292.871,h,h*.31,4)
}

function bed(s,x,z,w,d,h,hedge=false){
 const {box,block,K}=s;
 box(0xa8a193,K.stone,x,-.132,z,w,h+.097,d);
 box(0xd2cfc0,K.stone,x,h-.057,z,w+.093,.092,d+.093);
 box(0x78794f,K.grass,x,h+.024,z,w-.369,.041,d-.361);
 if(hedge)box(0x56653b,K.hedge,x,h+.05,z,w-.612,.371,d-.658);
 block(x,z,w+.112,d+.112,.212)
}

function court(s,api){
 const {flat,box,block,tree,K}=s,join=firstHallPlan.west;
 // The existing east–west service lane stays open, including its two northern
 // footpaths. Join the east court edge-to-edge without painting over the road.
 pave(s,right,top,join,B-3.938,.026,0x9f9586);
 pave(s,right,B+3.931,join,end,.026,0x9f9586);
 pave(s,SX(-258),end,join,SZ(318),.028,0xa49d91);
 // Reuse the existing row. Space the two trees either side of the crossing
 // out like the pair at the east hall, keeping the star clear of the canopy.
 for(const p of api.plants){
  let x=SX(p[0]);
  let z=SZ(p[1]);
  if(x<W-1||x>=join-1||Math.abs(z-SZ(292))>.03)continue;
  if(Math.abs(x-X)<8){
   x=X+Math.sign(x-X)*7.14;
   p[0]=DX(x);p[2]=14.96;p[3]=2.44;p[4]=6;
   pit(s,x,z,.026)
  }else if(x>X){
   // Leave the open sightline to the square-topped lamp beside the north door.
   if(Math.abs(x+237.2)<.3){x=-234.813;p[0]=DX(x)}
   z=top+.998;
   p[1]=DZ(z);p[2]=14.62+.94*Math.sin(x);p[3]=3.09;p[4]=6;
   pit(s,x,z,.026)
  }else{p[2]=14.62+.94*Math.sin(x);p[3]=3.09;p[4]=6}
  block(x,z,.463,.463,.216)
 }
 for(const [x,w] of [[-337.34,18.48],[-315.103,16.15]]){
  bed(s,x,SZ(292),w,2.77,.305)
 }
 for(const u of [-250.953,-227.606]){
  tree(u,top+.998,14.785,3.02,6);
  pit(s,u,top+.998,.026)
 }
 // Only the short strip against the west return is marked for parking.
 const start=X+6.84;
 for(let i=0;i<=5;i++){
  const x=start+2.643*i;
  flat(0xdad8cc,K.plain,x,.042,330.85,.074,5.408);
  if(i===5)break;
  for(const a of both){
   const u=x+1.32+.661*a;
   box(0x676765,K.frame,u,.032,332.85,.491,.117,.141);
   box(0xd8b057,K.paint,u,.142,332.85,.204,.019,.13);
   block(u,332.85,.493,.144)
  }
 }
 flat(0xdad8cc,K.plain,start+6.6075,.043,328.17,13.288,.072);
 for(const x of [-265.98,-253.54,-237.77,-215.881])wheelRack(s,x,SZ(318)-2.04,8)
}

function bench(s,x,z){
 const {K,box,block}=s;
 for(const d of both){
  box(ink,K.frame,x,.023,z+d*.695,.549,.404,.076);
  box(ink,K.frame,x-.246,.366,z+d*.695,.067,.537,.074)
 }
 for(let i=0;i<4;i++)box(0x926643,K.wood,x-.184+i*.125,.426,z,.111,.055,1.896);
 for(let i=0;i<3;i++)box(0x936849,K.wood,x-.204,.562+i*.118,z,.068,.106,1.896);
 block(x,z,.588,1.91,.31)
}

function avenue(s,api){
 const {K,tree,flat}=s;
 // The narrow strip beside the main hall and the wider walk along the garden
 // meet the original kerbs. No new surface spans the turn into the rear court.
 const foot=X-10.727;
 pave(s,W,top,left,318.855,.026,0x9f9586);
 pave(s,foot,318.855,left,370.54,.026,0x9f9586);
 pave(s,right,end-.025,wall+.027,370.54,.032,0xa29b90);
 for(const [dx,z,h,r] of [[-6.711,329.39,15.37,3.52],[-6.84,341.16,16.88,3.414],
  [-6.407,352.529,15.802,3.987],[-6.826,364.31,16.57,3.64],
  [5.278,337.711,15.981,3.078],[5.236,349.11,14.287,3.154],[5.271,363.37,15.316,3.114]]){
  const x=X+dx;
  tree(x,z,h,r,6);
  pit(s,x,z,dx>0?.032:.026)
 }
 for(const z of [335.53,358.426]){
  const x=X-5.804;
  lamp(s,x,z,1.514,0,6.427);
  api.info.push([DX(x+1.514),6.38,DZ(z),1.04])
 }
 // Mature evergreens against the garden edge and two breaks for seats.
 for(const [z,d] of [[326.07,12.07],[345.27,14.59],[363.91,10.741]]){
  bed(s,foot+1.305,z,2.512,d,.216,true)
 }
 for(const z of [335.21,355.846])bench(s,foot+1.467,z);
 for(const [dx,z,h,r,t] of [[-15.24,326.91,8.75,2.796,4],[-18.63,333.866,10.322,3.371,4],
   [-14.331,349.91,8.26,2.989,4],[-20.14,359.06,9.787,3.44,4],[-32.31,329.76,10.57,3.48,2],
   [-42.91,331.25,9.862,3.574,2],[-43.16,346.28,10.13,3.79,2],[-34.51,346.19,11.283,3.262,2]]){
  tree(X+dx,z,h,r,t)
 }
 for(const z of [331.556,343.34,355.12,367.54]){
  flat(0x898474,K.stone,(foot+left)*.5,.04,z,left-foot,.116)
 }
}

function junction(s){
 const {flat,K,post,block}=s;
 // Gaps in the low stone drums preserve through passage in both directions.
 for(const d of both)for(const v of [1.127,2.285,3.454]){
  const x=X+9.727,t=lane+d*v;
  post(0xb4b2a6,K.stone,x,-.14,t,.204,.107,12,.22);
  post(0xc6c4b9,K.stone,x,-.048,t,.222,.359,12,.186);
  post(0xa6a495,K.stone,x,.31,t,.181,.043,12,.177);
  post(0xd2cfc4,K.stone,x,.349,t,.202,.083,12,.158);
  block(x,t,.44,.44,.404)
 }
 // A short T marking follows the cross street. Leave a wide, level opening.
 const z=lane+6.165,y=-.099,paint=0xc5c4b5;
 stripe(s,X,z+2.047,X,z,.149,y,paint);
 for(const d of both){
  stripe(s,X,z,X+d*.632,z-.414,.124,y+.003,paint);
  const a=[X+.446*d,y+.007,z-.676],b=[X+1.081*d,y+.007,z-.647],c=[X+.721*d,y+.007,z-.121];
  s.quad(paint,K.plain,a,d>0?c:b,d>0?b:c)
 }
 for(const v of [318.21,346.09]){
  const x=X-2.879;
  flat(0x3e423f,K.plain,x,-.109,v,.514,.848);
  for(let j=-5;j<=5;j++)flat(0x74736b,K.plain,x,-.101,v+.073*j,.495,.028)
 }
}
