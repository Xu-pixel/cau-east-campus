// East-campus survey metres, +X east, +Z south. A span ends on the
// centre of a pier, not at a building's legacy drawing coordinate.
// 'existing' keeps the original stone wings and street gatehouses in place.
// The other styles are built by neBoundaryScene.mjs. There is no second
// list of bounding rectangles for sloping walls.
import {metric} from './survey.mjs';
import {riverBend,riverPoint} from './northernYardPlan.mjs';
import {turnstile} from './gateWalkPlan.mjs';

export const neWalls=[],neGates=[];
function line(id,style,points,radius=.195,kind='outer'){
 for(let i=1;i<points.length;i++)
  neWalls.push({id:id+'-'+i,kind,style,a:points[i-1],b:points[i],radius})
}
function gate(id,kind,name,a,b,center=[(a[0]+b[0])/2,(a[1]+b[1])/2]){
 neGates.push({id,kind,name,a,b,center})
}
const divide=(id,...points)=>line(id,'campus',points,.235,'divider');

// Across Shibanfang South Road. The traced plan in grounds.upper cuts
// through the pavement at several bends. Move those turns outside the
// existing kerbs and behind the northernmost building corners. The
// entrance is on the straight crossing, before the road bends west.
const upperW=[-107.72,-318.28],upperE=[-84.47,-318.28];
line('upper','residential',[
 upperW,[-117.7,-318.28],[-210.7,-318.87],[-223.6,-352.91],
 [-233.01,-398.24],[-305.23,-565.75],[-335.07,-601.62],
 [-353.49,-639.78],[-373.5,-687.94],[-194.34,-750.04],
 [-161.17,-667.93],[-64.79,-446.73],[-24.48,-328.57],
 [-64.14,-318.28],upperE
]);
gate('upper','outer','北区家属院入口',upperW,upperE,[-91.94,upperW[1]]);

// The original pillars and both sides of the masonry wall are in north.mjs.
// The gate assembly uses a (-28,-14) offset before the survey conversion.
const westEnd=metric([-78.5-5.62-.28-96.6,-267]);
const eastEnd=metric([-78.5+5.62+.28+61,-267]);
const northW=metric([-78.5-5.62,-267]),northE=metric([-78.5+5.62,-267]);
line('north-west','outer',[
 [-500.72,-254.85],[-482.56,-266.69],[-215.47,-280.25],westEnd
]);
line('north-stone-west','existing',[westEnd,northW]);
line('north-stone-east','existing',[northE,eastEnd]);
gate('north','outer','北门',northW,northE,metric([-78.5,-267]));

// Offset the road polyline once. Consecutive rails meet exactly at each
// bisector, including the former opening between coach parking and the
// apartment turn. The outside of the bend is to the left of this walk.
function riverside(i){
 const [x,z]=riverBend[i];
 function normal(a,b){
  const u=b[0]-a[0],v=b[1]-a[1],d=Math.hypot(u,v);
  return [v/d,-u/d]
 }
 const [u,v]=normal(riverBend[i-1],riverBend[i]);
 const [U,V]=normal(riverBend[i],riverBend[i+1]);
 const m=5.91/(1+u*U+v*V);
 return [x+(u+U)*m,z+(v+V)*m]
}
const bend=riverPoint(-6,-5.91).slice(0,2),junction=[30.63,-211.27];
line('north-east','outer',[eastEnd,[-6.31,-277.83],[7.42,-232.53],junction,
 [53.84,-183.67],[66.79,-179.74],bend]);
const transfer=riverside(2),end=riverPoint(218,-5.91).slice(0,2);
line('bank-high','mesh',[bend,riverside(1),transfer],.145);
line('bank-low','rail',[transfer,riverside(3),riverside(4),end],.145);

// The sliding barrier and hut beside the coaches sit inside this line.
// Return to the original north wing instead of fencing across the turn.
const eastN=metric([209,44.7-5.1]),eastS=metric([209,44.7+5.1]);
const eastWing=metric([209,44.7-5.1-5-4.64]);
line('east-return','mesh',[end,[201.52,34.57],eastWing],.145);
line('east-stone-north','existing',[eastWing,eastN],.27);
line('east-stone-south','existing',[eastS,metric([209,44.7+5.1+5+4.64])],.27);
gate('east','outer','东门',eastN,eastS,metric([209,44.7]));

// South of 41 and 42. Keep the houses, forecourt and their east-west
// street together. The two existing academic wings themselves close
// the boundary next to the real turnstiles. Never span those lanes.
const westA=[-224.63,-208.84],westB=[-214.04,-208.84];
const waterA=[-162.19,-208.84],waterB=[-152.41,-208.84];
const sideA=[-15.18,junction[1]],sideB=[-5.12,junction[1]];
divide('college-west',[-234.17,-208.84],westA);
divide('college',westB,waterA);
divide('water',waterB,[-62.05,-208.84],[-62.05,-208.43]);
divide('annex',[-44.9,-209.98],[-44.9,junction[1]],sideA);
divide('service',sideB,junction);
gate('college','divider','教学区西北通道',westA,westB);
gate('water','divider','水院西侧通道',waterA,waterB);
gate('reader','divider','水院东侧闸机',metric([turnstile.middle,turnstile.z]),
 metric([turnstile.east,turnstile.z]));
gate('service','divider','配楼东侧通道',sideA,sideB,[-10,sideA[1]]);
