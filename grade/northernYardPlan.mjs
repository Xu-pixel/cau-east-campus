import {metric,surveyPt} from './survey.mjs';
import {followWalk,walkLook} from './marketPlan.mjs';

// Same control points as grounds.alongRiver, expressed here in metres.
// The first parking bay starts behind the split at the library's east lane.
export const riverBend=[metric([62.1,-139]),
 ...[[1104,1009],[1151,1082],[1180,1120],[1210,1154],[1248,1204]].map(p=>surveyPt(...p)),
 metric([204,44.7])];
const segments=[];
let length=0;
for(let i=1;i<riverBend.length;i++){
 const [x,z]=riverBend[i-1],[X,Z]=riverBend[i],d=Math.hypot(X-x,Z-z);
 segments.push({x,z,u:(X-x)/d,v:(Z-z)/d,start:length,end:length+d});
 length+=d
}
// s is distance along the road, r positive toward the dormitory side.
export function riverPoint(s,r=0){
 const {x,z,u,v,start}=segments.find(row=>row.end>=s)??segments.at(-1);
 return [x+u*(s-start)-v*r,z+v*(s-start)+u*r,Math.atan2(u,-v)*180/Math.PI]
}
const point=(s,r=0)=>riverPoint(s,r).slice(0,2);
// Inverse lookup for title cards and camera direction, including both
// sides of the two shallow bends next to apartment 3.
function station(x,z){
 let distance=Infinity,s=0;
 for(const row of segments){
  const a=x-row.x,b=z-row.z;
  const t=Math.max(0,Math.min(row.end-row.start,a*row.u+b*row.v));
  const d=Math.hypot(a-t*row.u,b-t*row.v);
  if(d<distance){s=t+row.start;distance=d}
 }
 return {s,distance}
}
export function northernTitle(x,z){
 if(x>=-56.7&&x<=67.7&&z>=-156.6&&z< -144.61)return '图书馆北路';
 if(x<58||x>212||z< -159||z>61)return;
 const {s,distance}=station(x,z);
 if(distance>(s>29&&s<76?17:8.1))return;
 if(s<15)return '图书馆北路';
 if(s<79)return '沿河车场';
 if(s<114)return '沿河路 · 公三北口';
 if(s<232)return '公三东路';
 return '东门'
}
const lane=[1.46,-151.54],yard=point(33,.62),mirror=point(77,.31);
const buses=point(129.76,1.21),east=point(169,1.21);
const corner=point(11),bump=point(94),cab=point(126.34,1.17);
const bend=point(179,1.18),hedge=point(229,.52);
// The actual ramp is a hole in the terrain. Keep the walking line on its
// narrow north footway, outside both barrier arms and the two aprons.
export const northernTrail=[
 [-54.99,-147.72],[-42.1,-147.72],[-36.9,-147.7],[-34.75,-151.82],
 [-33.69,-154.86],[-32.99,-155.195],[-20.38,-155.195],[-18.18,-155.494],
 [-1.401,-155.494],[-1.23,-154.68],
 [-.15,-153.34],lane,[23.35,-151.65],[59.91,-151.65],[67.53,-149.97],
 point(0),corner,yard,point(58,.41),mirror,bump,point(105,.54),point(116,1.12),
 point(123,1.23),cab,buses,point(146,1.12),point(151,1.19),east,bend,
 point(186,1.2),point(214,1.13),point(221,.93),hedge,point(237),
 [204.72,56.34],[205.7,57.28],[207.87,57.7]
];
const view=(label,[x,z],[a,b],h,fov=62)=>[label,null,[x,1.67,z,a,h,b,fov]];
export const northernViews=[
 view('图书馆北路 · 沿河走到东门',northernTrail[0],[-21.4,-147.5],4.32,64),
 view('图书馆附楼 · 施工围挡与河湾',lane,[26.8,-152.48],4.08,65),
 view('沿河车场 · 值班房与客车',yard,point(49,9.4),2.24,65),
 view('公三北口 · 弯道镜与减速带',mirror,point(94,-2.53),1.78),
 view('公三东路 · 蓝白大巴',buses,point(136.62,-1.43),1.96,63),
 view('沿河车道 · 东门伸缩栅栏',east,point(192,-.82),2.41,64)
];
const section=(start,end)=>northernTrail.slice(northernTrail.indexOf(start),northernTrail.indexOf(end)+1);
const lines=[northernTrail,section(lane,corner),section(yard,bump),section(mirror,cab),
 section(buses,bend),section(east,hedge)];
export const northernTargets=lines.map(row=>row.at(-1));
export const northernCourse=(nav,p,goal)=>followWalk(lines,nav,p,goal);
export function northernGaze(path,p){
 if(!path.length)return;
 const [x,z]=p,{a,b,yaw,glance,fade}=walkLook(path,p,6.8);
 // Hold the walking direction through the service alley. Never turn the
 // camera into the garage wall or look back over a departing coach.
 const toward=([u,v],pitch,m)=>{
  const angle=Math.atan2(u-x,z-v)-yaw;
  const visible=Math.max(0,Math.min(1,(Math.cos(angle)+.19)/.76));
  return glance(u,v,pitch,m*visible)
 };
 if(x<67&&z< -141){
  if(x< -36)return toward([-26,-142],.144,.69*fade(x,-56,-36,8));
  if(x<1)return [yaw,.026];
  if(x<32)return toward([23.9,-158.11],.205,.47*fade(x,1,32,11));
  return toward([108.32,-158.5],.236,.74*fade(x,32,66,11))
 }
 const {s}=station(x,z),back=station(a,b).s<s;
 // The view out over the parking area and a short glance at each
 // landmark are mirrored in time on the return walk.
 let angle=yaw,pitch=.058;
 for(const [t,r,h,half,w] of [
  [49,10,.071,26,.82],[65,8.21,.061,16,.53],[94,-4.31,.027,20,.58],
  [138,-2.02,.084,24,.54],[165,-2.09,.047,19,.51],[202,-2.04,.072,23,.52],
  [230,-4.15,.051,19,.63]
 ]){
  const d=(back?-1:1)*(t-s);
  if(d<=-.5||d>=half)continue;
  const [u,v]=toward(point(t,r),h,w*fade(d,-.5,half,half*.36));
  angle+=u-yaw;
  pitch+=v-.058
 }
 return [angle,pitch]
}
