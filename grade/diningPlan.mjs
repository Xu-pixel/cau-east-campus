// Site metres. The two rows on the same plaque share the west vestibule.
// The recorded walk gives the order and orientation. Projection depths,
// bay widths and heights are estimates constrained by the surveyed wings.
import {SX,SZ} from './survey.mjs';
import {followWalk,walkLook,streetToSquare,porch,sideDoor,callColumn} from './marketPlan.mjs';

export const northWing={l:SX(230),n:SZ(177),r:SX(284),s:SZ(192)};
export const southWing={l:SX(247),n:northWing.s,r:SX(283),s:SZ(230)};
export const diningHall={l:235.76,n:northWing.s,r:southWing.l,s:238.8,axis:222.12};
export const courtLevel=.039;
export const landing={x:261.48,half:3.17,z:southWing.s+3.46,rise:.146,run:.361,count:4,depth:1.98};
export const rampEnd=landing.x+landing.half+7.93;
export const dormDoor=[landing.x,southWing.s+1.24];
export const printDoor=[300.52,SZ(226)-2.2];
export const hallDoor=[diningHall.l-2.77,diningHall.axis];
export const diningName='风味餐厅 · 公寓四食堂';
export function diningHeight(x,z){
 const d=landing.z-z,r=landing.x+landing.half;
 if(d<0||z<southWing.s)return;
 if(Math.abs(x-landing.x)<=landing.half)
  return courtLevel+landing.rise*Math.min(landing.count,1+Math.floor(d/landing.run));
 if(x>r&&x<rampEnd&&z<=southWing.s+landing.depth)
  return courtLevel+landing.rise*landing.count*(rampEnd-x)/(rampEnd-r)
}
export const diningPins=[
 ['风味餐厅',[238.718,diningHall.axis],hallDoor],
 ['壹品图文',[306.41,printDoor[1]],printDoor]
];
export function diningTitle(x,z){
 if(x>213.7&&x<diningHall.l&&z>211&&z<237.65)return diningName;
 if(x>285.48&&x<304.3&&z>=230.9&&z<252.34)return '壹品图文';
 if(x>=241&&x<285.48&&z>=243&&z<=257)return '二号公寓'
}
const front=[217.06,223.15],approach=[205.12,239.32],threshold=[225.06,diningHall.axis];
const start=[204.21,245.43],turn=[227.45,244.58],lane=[240.82,250.35];
const foyer=[254.32,250.63],stairs=[261.48,250.72],shelter=[267.67,251.18];
const shop=[284.63,248.48],shopView=[294.64,239.47],returning=[286.2,251.36];
const backLane=[237.85,264.53],annex=[233.65,285.83],corner=[165.31,293.6];
const court=[160.72,354.35],north=[165.31,252.73],track=[149.36,248.48];
const finish=[202.03,245.52];
export const diningForecourts=[
 ['风味餐厅',[...front,.208]],['二号公寓',[...stairs,.268]],['壹品图文',[...shop,.171]]
];
const view=(name,[x,z],u,h,v,fov=62)=>[name,null,[x,1.67,z,u,h,v,fov]];
export const diningViews=[
 view('风味餐厅与公寓四食堂',front,diningHall.l,5.91,diningHall.axis,57),
 view('操场东路往餐厅',approach,232.4,8.72,221.28,62),
 view('沿实拍路线逛南区',start,234.45,7.53,222.63,66),
 view('餐厅南侧的玻璃雨棚',turn,244.74,4.79,239.25,65),
 view('二号公寓南门',foyer,261.48,3.36,243.42,69),
 view('长车棚与公寓小路',shelter,287.95,2.29,248.83,67),
 view('图文店与红钢梯',shop,305.1,4.93,237.67,57),
 view('车棚下往国际学院',returning,248.24,2.49,252.12,64),
 view('国际学院后巷',backLane,237.62,2.16,285.38,63),
 view('国际学院南侧花园',annex,227.65,2.53,292.04,68),
 view('球场边往操场南路',court,165.21,3.91,340.25,62)
];
const crossing=[[208.03,233.09],[209.03,225.76],[212.85,224.18],front,threshold];
const alongHall=[[226,232.6],turn,[232.48,249.64],lane,foyer,stairs,shelter,[278.98,251.2],shop,shopView];
const back=[[296.75,244.11],[294.23,250.39],returning,[267.93,251.34],[245.61,251.21],[239.1,253.37],
 [237.8,257.67],backLane,[237.8,282.56],[236.59,285.05],annex,[197.1,286.46],[170.07,286.46],corner];
const pastCollege=[[165.31,309.45],[165.31,344.67],[165.48,351.62],[167.47,354.21],[187.94,354.54],...streetToSquare];
const courts=[court,[164.28,351.47],[165.31,345.21],[165.31,322.47],[165.31,292.56],[165.31,259.38],north,track];
// At the crossing the walk looks left towards the gym, then turns
// back to the restaurant. Keep the westbound short walk independent.
const homeward=[...courts.slice(0,-1),[165.95,250.49],[168.56,249.07],
 [194.61,249.07],[198.03,248.35],finish];
const lines=[
 [front,threshold],[approach,...crossing],
 [start,approach,...crossing,...alongHall,...back,...pastCollege,[155.81,371.62],[156.11,355.42],...homeward],
 alongHall.slice(1,6),[foyer,stairs,[landing.x,247.33],dormDoor],alongHall.slice(6),[shop,shopView],
 back.slice(2,10),back.slice(7,11),back.slice(10),courts
];
export const diningTargets=lines.map(line=>line.at(-1));
export const diningCourse=(nav,p,goal)=>followWalk(lines,nav,p,goal);

export function diningGaze(path,p){
 const [x,z]=p,end=path.at(-1);
 const near=([a,b])=>Math.hypot(a-end[0],b-end[1])<.1;
 const {a,yaw,glance:towards,fade}=walkLook(path,p,6.4);
 const reverse=near(start)||near(court);
 const clamp=t=>Math.min(1,Math.max(0,t));
 // A facade that has passed behind us must be released before its
 // bearing wraps from left to right around the back of the camera.
 const glance=(u,v,h,w)=>{
  const t=Math.atan2(u-x,z-v)-yaw;
  return towards(u,v,h,w*clamp((1+Math.cos(t))/.68))
 };
 // Blend by position rather than switching bearings at the crossing.
 // The camera follows the same lane past the shops in both directions.
 if(z>302){
  if(x<170&&z<351){
   if(near(track)||near(finish))return glance(155,z-8,.133,.51*fade(z,304,351,9));
   if(z>322)return glance(173.08,335.22,.304,.62*fade(z,322,344,6));
   return glance(186,316.4,.112,.56*fade(z,306,320))
  }
  if(x<161&&z>349&&z<382){
   if(z<358)return glance(callColumn.x,callColumn.z,.059,.48*fade(z,350,358)*clamp((161-x)/3));
   return glance(152.91,sideDoor.z,.142,.79*fade(z,369,382,5))
  }
  if(x>161&&z>346&&z<360&&x<207){
   if(x<184)return glance(175.14,372.58,.151,.62*fade(x,162,184,8));
   return glance(215.2,356.86,.071,.7*fade(x,184,207,7))
  }
  if(x>207&&z>353&&z<388)
   return glance(215.2,z+(reverse?-5.17:5.17),.096,.94*fade(z,353,388)*clamp((x-207)/2.4));
  if(x>159&&z>385&&z<396){
   if(x>181)return glance(porch.x,porch.z,.233,.89*fade(x,181,207,9));
   return glance(152.71,sideDoor.z,.136,.713*fade(x,159,181,9))
  }
 }
 if(near(finish)){
  // The slow pan starts before the turn. End within sight of the first
  // crossing, far enough from the start for Space to retrace the walk.
  if(x<171&&z>249.07&&z<270)return towards(87.15,229.56,.09,.91*fade(z,249.07,270,7));
  if(x>=171&&x<203&&z<251&&a>x)return glance(234.45,222.63,.151,clamp((x-181)/15))
 }
 if(x>199&&x<233&&z<248){
  const arriving=near(threshold),w=arriving?1:clamp((239-z)/10);
  // Hold the plaque and the foot of the doors together in landscape.
  const aim=arriving?3.84-.92*clamp((x-217)/7):3.84;
  return glance(diningHall.l,diningHall.axis,Math.atan2(aim,Math.hypot(diningHall.l-x,diningHall.axis-z)),w)
 }
 if(x>228&&z<256){
  if(near(shopView))return glance(303.52,printDoor[1],.157,clamp((x-278)/8));
  if(near(dormDoor)||near(stairs))return glance(landing.x,243.32,.149,clamp((x-243)/10));
  if(x>278&&x<297&&z<251){
   // Hold the shop on approach, release it before turning back west.
   const w=fade(x,278,297,6)*clamp((251-z)/3.4);
   return glance(303.52,printDoor[1],.142,w)
  }
  if(a>x&&x<278){
   if(x<249)return glance(244.57,239.63,.155,.69*fade(x,228,249,6)*clamp((256-z)/5));
   return glance(261.48,243.52,.183,.89*fade(x,249,269,7))
  }
  if(a<x&&x>245)return glance(x-8,255.56,.053,.56*fade(x,245,289,8))
 }
 if(z>276&&z<292&&x>171&&a<x){
  const weight=fade(z,276,292,5)*fade(x,178,242,6);
  return glance(x-6,292.44,.104,.86*weight)
 }
 if(near(track)&&z<264&&x<170)return glance(87.15,229.56,.085,clamp((264-z)/11));
 return [yaw,.058]
}
