// Metres in the final campus grid. These are outdoor paths. The higher
// landings stop at the closed doors of both buildings.
import {hall} from './hallPlan.mjs';
export const foodX=-140.21;
// One less bay on the inner wing exposes the full span of the enclosed
// walk. Keep the wall, solid footprint and occluder on the same line.
export const northWingWest=-118.6;
export const linkX=(hall.east+northWingWest)/2;
export const hallX=(hall.west+hall.east)/2;
export const foodPorch={start:108.32,run:.383,count:7,rise:.138,base:.036,half:6.04};
export const hallPorch={start:hall.south+6.87,run:.36,count:9,rise:.144,base:.034,half:6.35};
export const tractor=[-149.23,-73.66],monument=[-204.9,49.86];
export const landingTop=p=>p.base+p.count*p.rise;
const step=(p,d)=>p.base+Math.min(p.count,1+Math.floor(d/p.run))*p.rise;
export function facultyHeight(x,z){
 if(z>81.84&&z<foodPorch.start&&Math.abs(x-foodX)<7.31){
  const u=Math.abs(x-foodX),d=foodPorch.start-z;
  if(u<=foodPorch.half||z<=foodPorch.start-foodPorch.count*foodPorch.run)return step(foodPorch,d)
 }
 if(z>hall.south&&z<hallPorch.start&&Math.abs(x-hallX)<=hallPorch.half)return step(hallPorch,hallPorch.start-z)
}

// Keep the original numbered cameras stable. All positions are on the
// pedestrian surface except the final orbit, which has a walking fallback.
const start=[-129.63,126.32],west=[-215.47,50.75],inside=[-185.1,49.81];
const tractorView=[-145.41,-68.19],finish=[-139.11,-76.332],south=[-124.92,-82.491];
const under=[linkX,-93.562],yard=[-141.92,-52.74],stoneView=[-211.44,52.52];
export const facultyPins=[
 ['三教西庭',monument,stoneView],['工学院庭院',[-136.83,-70.73],yard],['履带拖拉机',tractor,tractorView]
];
export const facultyForecourts=[
 ['食品学院',[...start,.335]],['三教西庭',[...west,.133]],
 ['工学院庭院',[...yard,.139]],['履带拖拉机',[...tractorView,-.059]]
];
export const facultyViews=[
 ['食品学院南广场',null,[...eye(start),foodX,11.395,99.98,63]],
 ['红心与 FOOD',null,[-147.98,1.67,112.43,-151.42,1.21,106.39,59]],
 ['弧廊下望入口',null,[-140.42,1.67,106.17,foodX,3.91,88.21,73]],
 ['三教西庭',null,[...eye(west),-202.34,3.22,49.89,61]],
 ['石柱与银球',null,[...eye(stoneView),...look(monument,3.06),67]],
 ['三教连廊下',null,[-197.34,1.67,49.83,-160.66,3.14,49.81,67]],
 ['工学院 · 红色拖拉机',null,[...eye(tractorView),...look(tractor,1.239),47]],
 ['工学院庭院',null,[...eye(yard),-131.02,6.81,hall.south,66]],
 ['工学院架空连廊',null,[...eye(south),linkX,4.446,-95.246,65]],
 ['工学院廊下',null,[...eye(under),linkX-.977,2.05,-115.74,78]],
 ['三教西侧林荫路',null,[-216.48,1.67,83.74,-215.87,2.17,48.32,67]],
 ['食院至工院全景',[-302,140,104,-154,1,21,55],[...eye(west),-202.34,3.22,49.89,61]]
];
function eye([x,z]){return [x,1.67,z]}
function look([x,z],y){return [x,y,z]}
export const facultyTargets=[finish,[foodX,85.59],[foodX,115.15],inside,inside,west,
 [-145.37,-78.56],under,[linkX,-120.98],tractorView,west,inside];
const gates=[[-130.94,118.63],[-133.32,111.62],[-145,110.79],[-152.42,110.44],[-159.8,115.7],
 [-207.5,116.11],[-215.79,110.21],[-216.51,58.04],west];
const court=[[-210.9,52.49],[-205.3,53.82],[-200.08,52.61],[-194.24,50.33],inside];
const returnSide=[[-191.22,48.97],[-197.84,47.37],[-205.91,45.93],[-212.14,45.57],[-216.78,39.21]];
const north=[[-217.1,8.07],[-213.4,1.61],[-204.43,-.25],[-156.99,-.5],[-149.12,-2.75],[-147.62,-9.75],[-147.45,-49.24]];
const approach=[[-144.3,-57.78],[-142.93,-61.12],tractorView,[-145.14,-73.52],[-142.9,-76.27],finish];
const near=(a,b,d)=>Math.hypot(a[0]-b[0],a[1]-b[1])<d;
export function facultyCourse(nav,p,goal){
 let route;
 if(near(p,start,1.35)&&near(goal,finish,.3))route=[...gates,...court,...returnSide,...north,...approach];
 else if(near(p,west,.85)&&near(goal,inside,.17))route=court;
 else if(near(p,inside,.84)&&near(goal,west,.17))route=court.slice(0,-1).reverse().concat([west]);
 else if(near(p,tractorView,.84)&&near(goal,facultyTargets[6],.15))
  route=[[-145.41,-72.5],goal];
 else return;
 const path=[];
 let prev=p;
 for(const stop of route){
  const part=nav.route(prev,stop);
  if(!part.length||!near(part.at(-1),stop,.08))return;
  path.push(...part);prev=stop
 }
 return path
}

// The walking camera anticipates corners but leaves mouse look untouched.
export function facultyGaze(path,p){
 const [x,z]=p,end=path.at(-1);
 let a=x,b=z,left=8.3;
 for(const [u,v] of path){
  const d=Math.hypot(u-a,v-b);
  if(d>=left){a+=(u-a)*left/d;b+=(v-b)*left/d;break}
  a=u;b=v;left-=d
 }
 const aim=(u,v,h)=>[Math.atan2(u-x,z-v),h];
 if(near(end,finish,.12)){
  if(z>108&&x> -136)return aim(foodX,99.1,.28);
  if(z>108&&x> -151.5)return aim(-151.49,106.52,.012);
  if(x< -198&&x> -216.8&&z>45&&z<54&&path.some(q=>near(q,inside,.08)))return aim(...monument,.18);
  if(z< -50&&z>=-62)return aim(hallX,hall.south,.145);
  if(z< -62&&z> -74.28)return aim(...tractor,.002);
  if(z<=-74.28)return aim(hallX,hall.south,.216)
 }
 if(near(end,facultyTargets[6],.12))return aim(...tractor,.006);
 if(near(end,inside,.13)&&x< -201)return aim(...monument,.19);
 return aim(a,b,.072)
}
