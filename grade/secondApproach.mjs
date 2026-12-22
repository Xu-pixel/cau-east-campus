// BLD-02 · 主楼西侧至二教。The two north–south sightlines meet the same
// cross street. Pavement edges follow the baked kerbs, not a second road mesh.
// Bedding, parking lengths and tree spacing are estimates from the campus plan.
import {SX,SZ,DX,DZ} from './survey.mjs';
import {siteTools} from './siteTools.mjs';
import {lamp,stripe} from './lanes.mjs';
import {bannerLamp,pit,shrubs,wheelRack} from './teachingDetails.mjs';
import {secondHallPlan} from './secondHallPlan.mjs';
import {firstHallPlan} from './firstHallPlan.mjs';

const {axis:X,west:W,east:E,south:F,wing:Z,lane,backLane:B}=secondHallPlan;
const wall=SX(-272),end=SZ(311),both=[-1,1],ink=0x505352,stone=0xb6b3aa;
const left=X-3.653,right=X+3.658,top=lane+4.116;
export function secondApproach(api,plan){
 const s=siteTools(api,plan,'二教');
 s.group('门前铺地与花钵');
 apron(s);
 s.group('楼前树列与停放带');
 frontage(s,api);
 s.group('主楼背后的人行道与庭院');
 court(s,api);
 s.group('西侧林荫道');
 avenue(s,api);
 s.group('路口与排水',false);
 junction(s)
}

function pave(s,l,n,r,b,y=.03,c=0xaaa295){
 s.flat(c,s.K.pave,(l+r)/2,y,(n+b)/2,r-l,b-n);
 s.pad(l,n,r,b)
}

function apron(s){
 const {flat,K,box,post,block}=s;
 const lip=lane-4.149;
 pave(s,W-.13,Z-.024,E+.18,lip,.033,0xb3aa99);
 // Flush stone landing between the two pots. Three clear doorway axes.
 flat(0xbab3a3,K.stone,X,.048,F+3.306,8.88,6.592);
 for(const d of both){
  flat(0x8c8375,K.stone,X+d*4.368,.056,F+3.304,.111,6.568);
  const x=X+d*5.11,z=F+3.628;
  post(0xafa087,K.stone,x,.025,z,.627,.151,16,.694);
  post(0xc7b698,K.stone,x,.17,z,.561,.41,16,.729);
  post(0xd3c5aa,K.stone,x,.557,z,.77,.122,16,.795);
  post(0x584b3d,K.plain,x,.672,z,.68,.028,16);
  shrubs(s,x,z,2.7*d);
  block(x,z,1.526,1.023,.262);block(x,z,1.048,1.542);
  box(0x948a7b,K.stone,X+d*7.62,.035,F+.554,2.916,.221,.955);
  box(0x62683d,K.hedge,X+d*7.62,.254,F+.589,2.696,.394,.769);
  block(X+d*7.62,F+.554,2.928,.975,.31)
 }
 box(stone,K.stone,X,-.135,F+3.991,8.767,.197,.134)
}

function frontage(s,api){
 const {tree,flat,K}=s;
 for(const d of both){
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
 // Low shrubs and two evergreens in the gap towards the first building.
 // Keep the paved line on the north side continuous at both corners.
 pave(s,E+.18,lane-6.355,firstHallPlan.west-4.284,lane-4.14,.03);
 pave(s,W-2.86,lane-6.355,W-.13,lane-4.14,.03);
 bed(s,E+8.62,299.309,14.97,3.144,.28,true);
 for(const [dx,h] of [[4.2,7.51],[12.67,9.281]])tree(E+dx,299.182,h,h*.34,4)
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
  const z=SZ(p[1]);
  if(x<W-1||x>=join-1||Math.abs(z-SZ(292))>.03)continue;
  if(Math.abs(x-X)<8){
   x=X+Math.sign(x-X)*7.14;
   p[0]=DX(x);p[2]=14.96;p[3]=2.44;p[4]=6;
   pit(s,x,z,.026)
  }else if(Math.abs(x-X)<36){p[2]=14.62+.94*Math.sin(x);p[3]=3.09;p[4]=6}
  block(x,z,.463,.463,.216)
 }
 for(const [x,w] of [[-337.34,18.48],[-315.103,16.15],[-278.168,11.773],[-264.87,10.67],[-237.414,9.34]]){
  bed(s,x,SZ(292),w,2.77,.305)
 }
 // A row of marked bays and wheel stops, with space for both footpaths.
 const start=X+6.84;
 for(let i=0;i<=6;i++){
  const x=start+2.643*i;
  flat(0xdad8cc,K.plain,x,.042,330.85,.074,5.408);
  if(i===6)break;
  for(const a of both){
   const u=x+1.32+.661*a;
   box(0x676765,K.frame,u,.032,332.85,.491,.117,.141);
   box(0xd8b057,K.paint,u,.142,332.85,.204,.019,.13);
   block(u,332.85,.493,.144)
  }
 }
 flat(0xdad8cc,K.plain,start+7.929,.043,328.17,15.935,.072);
 for(const [x,w] of [[-258.618,10.908],[-232.506,9.97]]){
  bed(s,x,331.104,w,3.08,.284);
  tree(x+1.63,331.12,14.25,2.74,6)
 }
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
 const {flat,K}=s;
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
