// All public positions below are in survey metres, east +x / south +z.
// The red service wing and the residence use the existing surveyed rectangles.
// Shop widths use the earlier walk. The local revisit confirms the sign order.
import {SX,SZ} from './survey.mjs';
const footprint=(a,b,c,d)=>({l:SX(a),n:SZ(b),r:SX(c),s:SZ(d)});
export const service=footprint(172,344,204,360),residence=footprint(173,379,204,391);
// Two arms of building 88 enclose the west courtyard. The lower
// cross street runs between its long wing and the four-storey block.
export const waterHall={l:188.718,r:201.498,n:SZ(281),s:331.74};
export const waterWing={l:SX(172),r:waterHall.r,n:waterHall.s,s:SZ(316)};
export const waterAxis=(waterHall.n+waterHall.s)/2;
export const stalls={l:215.22,n:344.1,r:221.65,s:407.16};
// The pale service building closes the view behind the bookshop. Its
// unseen back and the last bay are deliberately left without a name.
export const workshop={l:206.286,n:410.645,r:221.614,s:416.411};
export const porch={x:(residence.l+residence.r)/2,z:residence.n-2.76,half:3.27,rise:.139,run:.347,count:3};
export const sideDoor={x:SX(151)+3.58,z:SZ(366)+14.93,half:2.69,rise:.14,run:.33,count:5};
export const callColumn={x:157.848,z:349.863};
export const curb=.038;
export const stairLevel=(p,d)=>curb+p.rise*Math.min(p.count,Math.floor(d/p.run)+1);
export function marketHeight(x,z){
 if(z>=porch.z&&z<residence.n&&Math.abs(x-porch.x)<=porch.half)
  return stairLevel(porch,z-porch.z);
 if(x<=sideDoor.x&&x>SX(151)&&Math.abs(z-sideDoor.z)<=sideDoor.half)
  return stairLevel(sideDoor,sideDoor.x-x);
 if(x>SX(151)&&x<=SX(151)+1.71&&z>=sideDoor.z-11&&z<sideDoor.z-sideDoor.half)
  return curb+sideDoor.rise*sideDoor.count*Math.min(1,(z-sideDoor.z+11)/(11-sideDoor.half))
}

const corner=[198.06,354.55],college=[193.5,245.61],front=[204.76,354.6];
const stationery=[210.18,358.86],lane=[211.86,370.6],fruit=[209.67,381.53];
const westward=[207.9,390.17],dorm=[porch.x+2.97,385.31],door=[porch.x,residence.n-.83];
const podium=[163.18,sideDoor.z-4.42],steps=[sideDoor.x-2.57,sideDoor.z];
const turn=[157.61,382.13],plaza=[115.16,364.74],bell=[107.77,360.56];
const crossing=[168.542,354.264],seating=[151.845,353.618];
const bookshop=[209.419,391.561],yard=[208.42,403.62];
const gable=[159.18,354.638],number=[164.36,339.135],court=[172.21,322.13],hallDoor=[186.93,waterAxis];
// A walk along the street should finish where the entrance is in frame.
// Keep the actual thresholds available for map trips and walking up the steps.
const porchView=[porch.x,residence.n-10.32],hallView=[waterHall.l-13.78,waterAxis];
const sideView=[sideDoor.x+4.83,sideDoor.z];
export const marketPins=[
 ['商业街',[218.34,354.73],[212.51,354.53]],
 ['留学生公寓',[porch.x,401.5],door],
 ['五四楼',[184.03,375.07],[184.07,366.11]],
 ['88号楼',[194.39,waterAxis],hallDoor],
 ['公主楼东侧',[151.92,sideDoor.z],steps]
];
// At the bookshop the residence pin is nearer than the northern street
// pin. Keep the street name until the walker actually enters the side lane.
export function shopfrontTitle(x,z){
 if(x>residence.r&&x<=stalls.l&&z>=stalls.n&&z<=stalls.s)return '商业街'
}
export const marketForecourts=[
 ['五四楼',[167.361,358.711,.19]],['88号楼',[174.51,waterAxis+.49,.253]],
 ['商业街',[...front,.049]],['留学生公寓',[...dorm,.221]],['公主楼东侧',[...podium,.144]]
];
const eye=([x,z])=>[x,1.67,z];
export const marketViews=[
 ['商业街街口',null,[...eye(corner),215.1,2.72,357.36,64]],
 ['国际学院往商业街',null,[...eye(college),201.04,4.42,262.84,66]],
 ['眼镜店与超市',null,[...eye(front),215.12,2.28,354.7,60]],
 ['文体店的橱窗',null,[...eye(stationery),215.12,2.17,362.47,71]],
 ['沿街雨棚下',null,[...eye(lane),215.16,2.12,378.6,66]],
 ['水果店转角',null,[...eye(fruit),215.09,2.03,385.49,67]],
 ['留学生公寓楼前',null,[...eye(westward),189.63,3.88,395.57,66]],
 ['留学生公寓正门',null,[...eye(dorm),porch.x,5.52,residence.n,74]],
 ['公主楼东入口',null,[...eye(podium),152.68,4.28,sideDoor.z,68]],
 ['公主楼东转角',null,[...eye(turn),125.61,4.535,379.46,63]],
 ['百年校钟东侧',null,[...eye(plaza),107.77,2.742,368.7,55]],
 ['生活区上空',[204.2,62.33,435.776,181.1,.314,345.65,52],[...eye(front),215.12,2.28,354.7,60]],
 ['五四楼山墙',null,[...eye(gable),175.31,4.253,372.72,61]],
 ['88号楼蓝色竖牌',null,[...eye(number),173.08,7.253,334.712,68]],
 ['雪松旁的院门',null,[...eye(court),188.72,4.99,waterAxis,64]],
 ['校钟往商业街',null,[...eye(bell),158.88,3.847,354.51,63]],
 ['书店与街尾小巷',null,[...eye(bookshop),215.08,2.54,398.73,67]],
 ['从五四楼前看街口',null,[...eye(crossing),214.9,2.945,354.98,59]],
 ['球场转角往88号楼',null,[...eye(seating),161.21,2.273,351.11,63]]
];
const fromCollege=[[180,251.11],[168.28,252.33],[165.31,257.64],[165.31,281.28],[165.31,310.82],[165.31,345.21],[165.48,351.62],[167.47,354.21],[187.94,354.54],corner];
const shops=[front,[208.42,355.2],stationery,[211.48,362.47],lane,fruit,[210.32,386.45],westward];
const toSquare=[[197.31,390.65],[191.21,390.62],[181.55,390.61],[168.34,390.57],[161.26,393.7],turn];
const toBell=[[148.67,380.35],[139.54,376.621],[137.79,371.84],[130.23,368.61],[120.87,368.64],plaza,bell];
const toPorch=[[195.4,390.14],porchView];
const pastGable=[gable,[166.423,354.42],[187.94,354.54],corner,front];
const courtEntry=[court,hallView];
const toCourt=[number,[165.31,332.34],[166.06,324.82],...courtEntry];
const endLane=[bookshop,[210.767,395.82],[210.021,401.966],yard];
export const streetToSquare=[corner,...shops,...toSquare];
const paths=[
 [...streetToSquare,...toBell],
 [college,...fromCollege,...shops,...toSquare,...toBell],
 shops.slice(0,3),shops.slice(2,5),[lane,fruit],shops.slice(5),
 [westward,...toPorch],[dorm,porchView],[podium,sideView],
 [turn,...toBell],[plaza,bell],[...shops,...toPorch],
 pastGable,toCourt,courtEntry,
 [bell,[116.37,358.19],[124.67,354.51],...pastGable],
 endLane,[crossing,[187.94,354.54],corner,...shops.slice(0,6),...endLane],
 [seating,[158.34,353.75],[162.46,353.19],[164.279,351.47],[164.74,347.11],...toCourt]
];
export const marketTargets=paths.map(path=>path.at(-1));
const close=(a,b,r=.12)=>Math.hypot(a[0]-b[0],a[1]-b[1])<r;

// Match both ends. Starting a walk again at a destination retraces that
// particular walk, instead of taking a shortcut around the shops.
export const marketCourse=(nav,p,goal)=>followWalk(paths,nav,p,goal);
export function followWalk(lines,nav,p,goal){
 for(const line of lines){
  const back=close(goal,line[0])&&close(p,line.at(-1),1.25);
  if(!back&&!(close(goal,line.at(-1))&&close(p,line[0],1.25)))continue;
  const route=back?line.slice(0,-1).reverse():line.slice(1);
  const path=[];
  let prev=p;
  for(const target of route){
   const part=nav.route(prev,target);
   if(!part.length||!close(part.at(-1),target,.06))return;
   path.push(...part);prev=target
  }
  return path
 }
}

// Look ahead along the walk. Visit each facade briefly and blend back
// into the walking direction before turning, especially on the return trip.
export function walkLook(path,p,left=7.1){
 const [x,z]=p;
 let a=x,b=z;
 for(const [u,v] of path){
  const d=Math.hypot(u-a,v-b);
  if(d>=left){a+=(u-a)*left/d;b+=(v-b)*left/d;break}
  a=u;b=v;left-=d
 }
 const bearing=(u,v)=>Math.atan2(u-x,z-v);
 const yaw=bearing(a,b);
 const glance=(u,v,h,m=1)=>{
  const delta=bearing(u,v)-yaw;
  return [yaw+Math.atan2(Math.sin(delta),Math.cos(delta))*m,.058+(h-.058)*m]
 };
 const fade=(v,l,r,d=4)=>Math.max(0,Math.min(1,(v-l)/d,(r-v)/d));
 return {a,b,yaw,glance,fade}
}

export function marketGaze(path,p){
 const [x,z]=p,end=path.at(-1);
 const {a,b,yaw,glance,fade}=walkLook(path,p);
 if(close(end,hallView)){
  if(x<callColumn.x&&z>351)return glance(callColumn.x,callColumn.z,.05,.47*fade(x,145,callColumn.x,4.5));
  if(z<330)return glance(waterHall.l,waterAxis,.16,Math.min(1,(330-z)/5));
  if(z<348&&x<169&&b<z){
   const face=waterWing.n+1.62,d=Math.hypot(waterWing.l-x,face-z);
   return glance(waterWing.l,face,Math.atan2(7.74,d),.94*fade(z,330,348,5.7))
  }
  // The court walk turns left here. The shop route glances right at
  // building 54, which would make this approach turn twice.
  return [yaw,.058]
 }
 if(close(end,porchView)&&x<206&&z>385){
  return glance(porch.x,residence.n-2.23,.208,Math.min(1,(206-x)/7))
 }
 if(close(end,sideView))return glance(152.7,sideDoor.z,.15);
 if(close(end,bell)&&x<133&&z<380&&z>354)return glance(107.77,368.7,.115,fade(x,101,133,5));
 if(z>306&&z<344&&x<170){
  if(b>z){
   if(z<320)return glance(186,316.4,.116,fade(z,306,320)*.63);
   return glance(173.08,335.22,.317,fade(z,322,338,5.5)*.65)
  }
  return glance(172.85,335.34,.35,fade(z,333.02,344)*.55)
 }
 if(z>344&&z<359&&a>x){
  if(x<183&&!close(end,yard))return glance(175.14,372.58,.158,.72*fade(x,142,181,8));
  if(x<208)return glance(215.2,356.86,.069,fade(x,183,208))
 }
 if(x>207&&z>352&&z<388)return glance(215.2,z+(b>z?5.17:-5.17),.106,.91*fade(z,352,388));
 if(x>207&&z>389){
  // Follow the signs, then hold the final red fascia in view instead of
  // ending face to face with the workshop vent. Reverse walks look north.
  if(close(end,yard))return glance(stalls.l-1.706,Math.min(z+5.14,400.54),.174,Math.min(1,(z-388)/5));
  if(close(end,bookshop)||close(end,crossing))return glance(215.2,z-4.81,.135,.83*fade(z,388,407,3.4))
 }
 if(z>385&&z<395){
  if(x>186&&x<206&&a<x)return glance(porch.x,residence.n,.235,.98*fade(x,186,206,6));
  if(x>173&&x<193&&a>x)return glance(porch.x,residence.n,.235,.98*fade(x,173,193,6));
  if(x>158&&x<178)return glance(152.7,sideDoor.z,.135,.83*fade(x,158,178,6))
 }
 return [yaw,.058]
}
