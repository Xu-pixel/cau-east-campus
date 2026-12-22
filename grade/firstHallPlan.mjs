// BLD-02. Keep the entrance on the northward sightline past the main hall.
// All shared points are in final site metres, including the camera positions.
import {SX,SZ} from './survey.mjs';

export const firstHallPlan={
 west:SX(-202),east:SX(-105),north:SZ(257),south:SZ(276),axis:SX(-148),lane:SZ(285)
};
const {axis:x,south:z,lane}=firstHallPlan;
// End the guided walk on the apron. The covered passage remains open on foot.
export const firstDoor=[x,lane-4.82];
export const firstForecourt=[x,333.7,.162];
export const firstViews=[
 ['第一教学楼',null,[x,1.67,333.7,x,7.42,z,47]],
 ['主楼东侧望一教',null,[x+.25,1.67,355.8,x,6.54,z,49]],
 ['一教楼前路',null,[x+19.4,1.67,307.76,x-1.2,5.98,z+.13,56]],
 ['一教门廊',null,[x-7.61,1.67,303.37,x,2.59,z+1.84,61]]
];

// Follow the entrance as the walk curves in from either end of the street.
// Ease the gaze down from the high windows to the doors on the last metres.
export function firstGaze(path,p){
 const goal=path.at(-1);
 if(!goal||Math.hypot(goal[0]-x,goal[1]-firstDoor[1])>.05)return null;
 const dx=x-p[0],dz=p[1]-(z+1.42),d=Math.hypot(dx,dz);
 if(dz<=0||d>65)return null;
 const t=Math.min(1,Math.max(0,(d-5)/29));
 return [Math.atan2(dx,dz),Math.atan2(.2+5.69*t*t*(3-2*t),d)]
}
