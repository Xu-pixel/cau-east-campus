import {SX} from './survey.mjs';
import {lamp,stripe} from './lanes.mjs';
import {bikes,cover,crossing,drain,hedge,lampPost,rail,verge} from './eastStreet.mjs';

export function gym(s,api){
 trackSide(s,api);
 southDoors(s);
 courtLane(s,api)
}

// Two separate pavements, keeping both court entrances, the alley between
// their fences, the track road and the approach to the shuttle bay open.
function trackSide(s,api){
 const {group,box,flat,pad,block,glow,K,post}=s;
 group('体育馆南路 · 操场侧林荫步道');
 pad(3.11,235.23,99.719,248.911);
 pad(103.22,237.41,205.187,249.012);
 pad(3.21,253.792,163.255,264.467);
 // Footpaths behind the grass strips, with both cross streets left open.
 for(const [l,r] of [[4.71,74.58],[83.3,161.01]]){
  flat(0xa8a490,K.pave,(l+r)/2,.002,261.57,r-l,5.2)
 }
 for(const [l,r] of [[5.36,98.552],[104.96,202.36]]){
  const X=(l+r)*.5;
  flat(0xb7b3a7,K.pave,X,.026,245.74,r-l,3.392);
  flat(0xafa997,K.stone,X,.034,247.311,r-l,.244);
  for(let i=l+1.88;i<r;i+=2.17)flat(0x85867f,K.plain,i,.032,245.581,.019,2.77);
  for(const j of [0,1,2])flat(0xccb680,K.frame,X,.039,245.57+.092*j,r-l,.049)
 }
 for(const [l,r] of [[3.8,75.641],[82.283,161.987]]){
  const X=(l+r)*.5;
  flat(0xada89e,K.pave,X,.024,256.9,r-l,4.587);
  flat(0x99978c,K.stone,X,.031,254.789,r-l,.223);
  for(let u=l+1.56;u<r;u+=1.82)flat(0x8e897f,K.plain,u,.032,256.967,.021,3.921);
  for(const j of [0,1,2])flat(0xc5ac77,K.frame,X,.039,255.47+.099*j,r-l,.047)
 }
 for(const x of [108.57,117.31,126.13,134.76,143.74,152.43,160.15]){
  verge(s,x,245.079,api.R(9.15,11.22),3.452);
  if(x>114)hedge(s,api,x-.81,242.833,6.68,1.66,.474)
 }
 for(const x of [8.803,75.12,85.6,96.98]){
  verge(s,x,244.1,0,0,true);block(x,244.1,.391,.391,.41)
 }
 for(let i=0;i<10;i++){
  const x=105.73+i*9.539;
  if(i!==7)lampPost(s,x,247.131,.0,1.446,5.85);
  if(i%2===0)drain(s,x+3.437,247.924,-.102,true)
 }
 for(const x of [17.79,29.18,54.31,69.38,91.16])lampPost(s,x,244.82,0,1.156,4.914);
 // On the near edge of the courts, lower lighting and trees alternate with
 // basketball mesh, leaving the two paths through the fences unobstructed.
 for(const x of [95.731,104.623,114.284,128.695,137.631,146.711,155.673]){
  verge(s,x,258.077,10.624,3.51);
  if(x!==95.731)lamp(s,x-1.02,256.491,0,-1.626,6.773)
 }
 for(const [l,r] of [[6.52,34.314],[43,69.42],[86.791,117.062],[125.627,154.081]]){
  const len=r-l,c=(l+r)/2;
  flat(0x70804f,K.grass,c,.015,261.666,len,4.877);
  const n=Math.round(len/7.2);
  for(let j=0;j<n;j++)hedge(s,api,l+len*(j+.5)/n,262.751,len/n-.471,1.825,.597);
  for(let j=0;j<3;j++){
   const X=l+(j+.4)*len/3;
   post(0x40443d,K.frame,X,.006,261.439,.072,.497,7);
   post(0xffedc7,K.glow,X,.503,261.439,.078,.161,7);
   post(0x43463d,K.frame,X,.664,261.439,.091,.044,7);
   glow(X,261.38,3.091,3.326,.431);block(X,261.439,.161,.161,.233)
  }
 }
 flat(0xb5afa3,K.pave,121.229,.029,260.161,4.276,7.619);
 flat(0xb5afa3,K.pave,38.806,.029,260.161,4.276,7.619);
 for(const x of [38.823,121.29,161.086])crossing(s,x,251.087,10,false);
 for(const x of [26.291,67.557,93.82,135.03,185.91]){
  cover(s,x,251.994);drain(s,x+4.271,254.207,-.105,true)
 }
 for(const x of [20.577,67.81,90.479,143.548,188.562]){
  for(let d of [-1,1])for(let e of [-1,1])stripe(s,x+d*1.13,249.304,x,249.304+e*.566,.089,-.09,0xeee8d0)
 }
 for(const x of [25.32,107.028,179.647]){
  const z=246.885;
  post(0x6c7473,K.metal,x,.022,z,.069,2.974,8);
  box(0xf4efde,K.metal,x,2.079,z,.794,.93,.109);
  box(0x31577b,K.frame,x,2.109,z+.063,.731,.871,.057);
  s.sign('慢',x,2.588,z+.103,.526,.643,'s','#fffdf2','strong');
  block(x,z,.147,.147,.22)
 }
 group('体育馆南路 · 运动场休息区');
 for(const x of [116.674,135.461,153.117]){
  const z=241.081;
  for(let d of [-1,1])box(0x4e544c,K.frame,x+d*1.223,-.049,z,.133,.479,.54);
  for(let i=0;i<4;i++)box(0xb98d5c,K.wood,x,.422,z-.212+i*.146,3.177,.068,.128);
  for(let i=0;i<2;i++)box(0x96734e,K.wood,x,.589+i*.167,z+.295,3.177,.132,.052);
  for(let d of [-1,1])box(0x575d55,K.metal,x+d*1.222,.422,z+.278,.059,.451,.073);
  block(x,z,3.177,.644,.39)
 }
 bikes(s,api,107.328,242.114,7,1,.844,-.012,[1]);
 bikes(s,api,142.274,240.341,7,3,.92,.002,[4]);
 for(const x of [174.56,183.47,199.64])glow(x,245.743,3.639,4.43,.329)
}

function southDoors(s){
 const {K,group,box,flat,block,glow,pad}=s;
 // The yellow hatch used to float above a depression at the junction.
 // Tie the box to the height of the coach bay, and bridge the two short
 // unpaved seams between that bay and the forecourt.
 group('体育馆 · 校车站平交口');
 flat(0x737675,K.road,-2.152,-.022,249.353,12.31,10.071);
 flat(0xb7b0a5,K.pave,1.647,.008,243.871,5.864,1.103);
 pad(-50.27,229.43,-45.428,234.865);
 flat(0xb4b0a7,K.pave,-47.849,.023,231.798,3.298,4.742);
 group('体育馆 · 南门檐灯与玻璃腰线');
 const z=235.1;
 // The original canopy and door frames use the old block coordinates.
 // Match their measured span exactly at the seam in the survey grid.
 for(let j=-3;j<=3;j++){
  const x=SX(45+j*1.32),u=SX(45+(j+.45)*1.32);
  box(0xdaece2,K.frame,x,1.263,z+.879,1.253,.082,.016);
  box(0x994c34,K.frame,x,1.189,z+.89,1.253,.064,.012);
  box(0xfcedc9,K.light,x,4.008,z+1.942,.624,.053,.122);
  if(j%2===0)glow(x,z+1.863,4.962,5.477,.672);
  box(0xbfbeb6,K.metal,u,3.086,z+1.144,.051,.904,.073)
 }
 for(const x of [SX(36.44),SX(53.49)]){
  box(0x7e827e,K.frame,x,.018,z+2.109,.399,4.028,.469);
  box(0xaaa9a2,K.metal,x,.166,z+2.323,.43,3.807,.081);
  box(0xffe4b6,K.glow,x,.224,z+2.389,.085,3.513,.054);
  glow(x,z+2.59,3.714,3.714,.64);block(x,z+2.12,.451,.534,.29)
 }
 for(const u of [9.724,13.045,16.426,19.801,23.163,26.521,29.88,33.239,56.764,60.16,63.489,66.854,70.219,73.577,76.923,80.289]){
  const x=SX(u);
  box(0x595b55,K.metal,x,-.08,z+1.429,.472,.179,.212);
  box(0xffebcf,K.glow,x,.101,z+1.429,.386,.034,.132);
  glow(x,z+1.285,3.31,4.211,.538)
 }
 for(const x of [14.17,30.8,54.19,71.34]){
  box(0xf6cf7b,K.glow,x,.13,243.444,7.891,.034,.036);
  glow(x,243.725,7.396,2.685,.268)
 }
 for(const [x,w] of [[22.23,6.782],[61.49,5.08],[81.795,8.312]]){
  flat(0x999587,K.pave,x,.003,242.39,w,2.49);
  rail(s,x,243.537,w-.3,true)
 }
 pad(6.82,235.72,89.2,247.825);
 flat(0xb6b1a5,K.pave,48.641,.015,238.54,17.399,3.76);
 for(let j=0;j<7;j++)flat(0x988f79,K.plain,48.666,.027,237.61+j*.313,11.814,.053)
}

// Preserve the two parallel ways back to the residence. On the west one,
// white parking edges and low reflectors continue beyond the shuttle; on
// the central one all openings into the courts remain usable.
function courtLane(s,api){
 const {group,K,flat,box,pad,block,post,glow}=s;
 group('民主楼停车巷与球场中路');
 pad(71.68,254.269,84.889,348.142);
 flat(0xb5b2a7,K.pave,73.89,.026,305.37,4.115,82.394);
 flat(0xb8b3a5,K.pave,83.37,.024,305.37,2.68,82.396);
 for(const z of [268.81,284.833,299.653,316.841,331.436,342.097]){
  lampPost(s,73.347,z,1.414,0,5.294);
  glow(83.063,z+2.47,4.13,3.44,.252)
 }
 for(const z of [275.731,291.551,321.629,336.38]){
  for(let x of [72.865,83.68]){
   hedge(s,api,x,z,.961,5.689,.429);
   post(0x454c46,K.frame,x+.013,.795,z,.126,.147,8);
   post(0xffd087,K.glow,x+.013,.931,z,.134,.079,8);
   glow(x,z,2.908,3.891,.334)
  }
 }
 for(const z of [276.171,299.281,327.562]){
  cover(s,78.838,z);drain(s,76.301,z+8.19)
 }
 for(const z of [260.358,305.442,342.377])crossing(s,78.921,z,8,true);
 for(const z of [278.664,304.821,331.846])cover(s,.939,z);
 for(let i=0;i<9;i++){
  const z=267.28+8.632*i;
  const x=4.899;
  // Existing trunks already block the ground. A continuous edging backs
  // parked vehicles but does not cut across the volleyball court entrance.
  if(i!==4&&i!==5)box(0x747b73,K.frame,x+.747,-.093,z,.142,.224,8.601);
  post(0xbeb49f,K.plaster,-10.988,.01,z,.193,1.107,9,.151);
  post(0xd1c9b7,K.plaster,x,.024,z-1.521,.184,1.002,9,.158);
  if(i%2===0)drain(s,3.136,z-.537)
 }
 for(const [a,b] of [[266.58,301.664],[309.253,342.42]]){
  flat(0xe5dbca,K.plain,-3.279,-.1,(a+b)*.5,.074,b-a);
  flat(0xd7b355,K.plain,3.303,-.101,(a+b)*.5,.097,b-a)
 }
 // Frame the view between the end of the fence and the canopy.
 for(const x of [5.16,8.33]){
  post(0x4f514b,K.metal,x,.026,256.9,.086,.817,8);
  post(0xf2d59a,K.glow,x,.756,256.9,.092,.042,8);
  block(x,256.9,.189,.189,.21)
 }
}
