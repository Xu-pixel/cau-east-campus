// All additions go after the existing album, preserving old numeric deep
// links. A route can have several views and a different goal for each.
import {lanternViews,lanternTargets,lanternTitle,lanternGaze,lanternCourse,lanternForecourts,drawLanternWalk} from '../grade/lanternWalkPlan.mjs';
import {northernViews,northernTargets,northernTitle,northernGaze,northernCourse} from '../grade/northernYardPlan.mjs';
import {gateWalkViews,gateWalkTargets,gateWalkTitle,gateWalkGaze,gateWalkCourse} from '../grade/gateWalkPlan.mjs';
import {avenueViews,avenueTargets,avenueTitle,avenueGaze,avenueCourse,avenuePose,avenueMap,avenuePick,avenueBelow,drawAvenue} from '../grade/outerAvenuePlan.mjs';
import {tripsFor} from './campus.mjs';
export function fieldRoutes(stations){
 const groups=[],targets=[],walks=new Map();
 function add(label,views,ends,look,course,pose){
  const start=stations.length,slots=[];
  for(const [i,view] of views.entries()){
   const id=start+i;
   stations.push(view);slots.push(id+1);targets.push([id,ends[i]]);
   walks.set(id,{look,course,pose:pose?()=>pose(i):undefined})
  }
  groups.push([label,slots]);
  return start
 }
 const night=add('花廊与校友之家',lanternViews,lanternTargets,lanternGaze,lanternCourse);
 const river=add('沿河与车场',northernViews,northernTargets,northernGaze,northernCourse);
 const gate=add('水院与北门',gateWalkViews,gateWalkTargets,gateWalkGaze,gateWalkCourse);
 const avenue=add('学清路与天桥',avenueViews,avenueTargets,avenueGaze,avenueCourse,avenuePose);
 const trips=tripsFor({night,river,gate,avenue});
 const eye=([,,[x,y,z,u,v,w]])=>[x,z,Math.atan2(v-y,Math.hypot(u-x,w-z))];
 const forecourts=[...lanternForecourts,
  ['水院草坪',eye(gateWalkViews[1])],['水院东侧闸机',eye(gateWalkViews[3])],['家属区步道',eye(gateWalkViews[4])],
  ['图书馆北路',eye(northernViews[1])],['沿河车场',eye(northernViews[2])],['公三东路',eye(northernViews[4])],
  ['学清路天桥',eye(avenueViews[1])],['科贸楼',eye(avenueViews[4])],['同仁堂街角',eye(avenueViews[5])],['学清路公交站',eye(avenueViews[7])]
 ];
 return {
  groups,targets,forecourts,trips,
  starts:trips.map(([key,,settings])=>[key,settings]),
  title:(x,z)=>lanternTitle(x,z)||avenueTitle(x,z)||gateWalkTitle(x,z)||northernTitle(x,z),
  has:id=>walks.has(id),
  gaze:(id,path,p)=>walks.get(id)?.look(path,p),
  course:(id,nav,p,b)=>walks.get(id)?.course?.(nav,p,b),
  pose:id=>walks.get(id)?.pose?.(),
  map:avenueMap,pick:avenuePick,below:avenueBelow,
  // Preserve the edges of the two long lit signs on portrait screens.
  frame:(id,aspect,fov)=>{
   const half=id===night+3?.713:id===night+4?.633:0;
   return half?Math.max(fov,Math.min(114,360/Math.PI*Math.atan(half/aspect))):fov
  },
  draw(g){drawLanternWalk(g);drawAvenue(g)}
 }
}
