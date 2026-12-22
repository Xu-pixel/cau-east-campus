// BLD-02 · 西楼。All dimensions below are final site metres. Centre the
// projecting entrance on the avenue between the old gate and the main hall.
// Leave room for the west kerb and the north–south walk between the two halls.
import {SX,SZ} from './survey.mjs';

const x=SX(-279),z=SZ(276),lane=SZ(285),backLane=SZ(299);
export const secondHallPlan={
 axis:x,west:x-50.16,east:x+51.62,north:SZ(260),south:z,wing:z-2.22,
 shoulder:9.18,lane,backLane
};
export const secondDoor=[x,lane-4.405];
export const secondForecourt=[x,332.12,.172];
export const secondViews=[
 ['第二教学楼',null,[x,1.67,332.12,x,7.74,z,46]],
 ['主楼西侧望二教',null,[x-.17,1.67,356.16,x,6.58,z,49]],
 ['二教楼前路',null,[x+23.4,1.67,lane+.67,x-.56,5.87,z,55]],
 ['二教门廊',null,[x+7.14,1.67,z+7.43,x,2.82,z+1.86,60]],
 ['主楼北侧去二教',null,[x+45.25,1.67,backLane,x,3.42,backLane-.24,54]]
];

const atDoor=b=>b&&Math.hypot(b[0]-x,b[1]-secondDoor[1])<.05;
// From the rear court, keep to the two roads instead of cutting diagonally
// across the tree beds. Free walks or blocked segments use the normal router.
export function secondCourse(nav,p,goal){
 const bend=[x,backLane];
 if(atDoor(goal)&&Math.abs(p[1]-backLane)<1.3&&p[0]>x+9
    &&nav.clear(p,bend)&&nav.clear(bend,goal))return [bend,goal]
}

export function secondGaze(path,p){
 if(!atDoor(path.at(-1)))return null;
 const dx=x-p[0],dz=p[1]-z-1.12,d=Math.hypot(dx,dz);
 if(dz<=0||d>67)return null;
 const smooth=u=>{const t=Math.max(0,Math.min(1,u));return t*t*(3-2*t)};
 // Turn the corner gradually, then lower the eye from the star to the plaque.
 const turn=path.length>1&&Math.abs(path[0][1]-backLane)<.04&&Math.abs(path[0][0]-x)<.04
  ?smooth((-dx-1.2)/10):0;
 const height=1.726+4.494*smooth((d-5)/29);
 return [Math.atan2(dx,dz)*(1-turn)-turn*Math.PI/2,Math.atan2(height,d)*(1-turn)+turn*.043]
}
