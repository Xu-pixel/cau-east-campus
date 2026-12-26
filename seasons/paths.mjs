import {makeWalkMesh} from '../grade/walkMesh.mjs';
import sketch from './overview.json' with {type:'json'};
let ready;
export function loadPaths(){
 return ready??=import('./groundAtlas.mjs').then(m=>m.groundAtlas()).then(data=>makeWalkMesh(data,sketch.courts))
}
export function pathLength(start,path){
 let total=0;
 for(const p of path){total+=Math.hypot(p[0]-start[0],p[1]-start[1]);start=p}
 return total
}
// Recheck every smoothed segment against live obstacles. The deck-aware
// pathfinder is also the fallback for off-mesh starts and modified scenes.
export function walkTo(nav,mesh,from,to){
 if(mesh&&!from.deck&&!to.deck){
  const path=mesh.route(from,to,(a,b)=>nav.clear(a,b,.315));
  if(path.length&&pathLength(from,path)<Math.hypot(from[0]-to[0],from[1]-to[1])*2.1+16)return path
 }
 return nav.route(from,to)
}
