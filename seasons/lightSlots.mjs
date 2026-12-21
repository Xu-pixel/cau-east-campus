import {photoViews} from '../grade/photoViews.mjs';
import {presets,skyRig} from './daylight.mjs';

// These are civil minutes. Keep actual survey times in the bake even where
// the normal calendar uses a nearby slot.
export const commonTimes=[330,390,510,600,720,900,1018,1077,1110,1170,1275,1380];
export function nearestTime(minutes){
 return commonTimes.reduce((a,b)=>Math.abs(b-minutes)<Math.abs(a-minutes)?b:a)
}
export const lightKey=([year,time,weather,day=0])=>[year,time,weather,day].join('/');
const slots=new Map();
function add(settings){slots.set(lightKey(settings),settings)}
for(let year=0;year<4;year++)for(let weather=0;weather<=(year===3?3:2);weather++)
 for(const time of commonTimes)add([year,time,weather]);
export const regularCount=slots.size;
for(const {minutes,day} of photoViews)add([3,minutes,0,day]);
for(const settings of [
 ...presets,[2,383,0],[2,388,0],[0,561,0],[1,813,0],
 [2,408,0],[0,1072,0],[2,1096,0],[3,1090,3],[2,505,0],
 [0,588,0],[1,542,0],[3,671,3]
])add(settings);
export const lightSlots=Array.from(slots.values());
const ids=new Map(lightSlots.map((p,i)=>[lightKey(p),i]));
export function slotIndex(p){
 return ids.get(lightKey(p))??ids.get(lightKey([p[0],nearestTime(p[1]),p[2]]))
}
export const bakeRecipes=lightSlots.map(settings=>skyRig(...settings));
