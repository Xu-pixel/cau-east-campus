import {makeWalkMesh} from '../grade/walkMesh.mjs';
import sketch from './overview.json' with {type:'json'};
// Survey metres. Leave the centre drive at the gate, take the sidewalk
// along Minzhu Hall, then enter the west plaza between its stone bollards.
// Keep the existing check-in pin and the approach facing the gym facade.
const approach=[
 [-49.3,415.7],[-48.42,412.4],[-48.3,408.8],[-47.96,405.4],[-47.23,399],
 [-47.23,285],[-49.85,272.4],[-49.85,251.8],[-48.76,246.3],[-46.99,240],
 [-43.15,232.88],[-40.55,232.59],[-21.2,206],[-14.7,190],[-9.6,186]
];
const door=name=>sketch.pins.find(p=>p[0]===name)?.slice(3,5);
const gate=door('东南门'),gym=door('体育馆');
const at=(p,q)=>q&&Math.hypot(p[0]-q[0],p[1]-q[1])<.1;
// Pick up the walk in the direction of travel, never at the previous turn.
// Both directions progress monotonically north/south up to the final plaza.
function rejoin(from,start,line,clear){
 let best=4,next=-1,joins;
 for(let i=0;i<line.length;i++){
  const [x,z]=i?line[i-1]:start,dx=line[i][0]-x,dz=line[i][1]-z;
  const len=Math.hypot(dx,dz);
  const t=Math.max(0,Math.min(1,((from[0]-x)*dx+(from[1]-z)*dz)/(len*len)));
  const d=Math.hypot(from[0]-x-t*dx,from[1]-z-t*dz);
  if(d>best)continue;
  best=d;next=i;
  // A short diagonal joins the long sidewalk, instead of cutting across
  // the tree row for its entire length when resuming from the side.
  joins=d>.15?[4,1.5,8].filter(s=>s+.5<(1-t)*len)
   .map(s=>[x+(t+s/len)*dx,z+(t+s/len)*dz]):[]
 }
 if(next<0)return false;
 line.splice(0,next);
 const dir=Math.sign(line[line.length-1][1]-start[1]);
 const ahead=p=>!at(from,p)&&dir*(p[1]-from[1])>=-.01;
 if(joins.some(ahead)){
  const join=joins.find(p=>ahead(p)&&clear(from,p)&&clear(p,line[0]));
  if(!join)return false;
  line.unshift(join)
 }
 while(line.length>1&&!ahead(line[0]))line.shift();
 return line.length>1
}
function gymWalk(from,to,clear,resume=false){
 if(from.deck||to.deck||!gate||!gym)return;
 const forward=at(to,gym);
 if(!forward&&!at(to,gate))return;
 const start=forward?gate:gym;
 const line=approach.map(p=>[...p]);
 if(!forward)line.reverse();
 line.push(to);
 if(!at(from,start)&&(!resume||!rejoin(from,start,line,clear)))return;
 if(line.every((p,i)=>clear(i?line[i-1]:from,p)))return line
}
// Both the quick map and live navigation use the same baked ground.
// If even one leg is no longer straight or clear, keep the usual planner.
function campusPaths(data){
 const mesh=makeWalkMesh(data,sketch.courts);
 return {...mesh,route(a,b,allow){
  const direct=(u,v)=>mesh.has(u)&&mesh.has(v)&&mesh.route(u,v).length===1&&(!allow||allow(u,v));
  return gymWalk(a,b,direct,true)??mesh.route(a,b,allow)
 }}
}
export function pathLoader(read){
 let ready;
 return ()=>ready??=read().then(campusPaths).catch(error=>{
  // The map and the 3D scene share a download, but a later visit can retry it.
  ready=undefined;throw error
 })
}
export const loadPaths=pathLoader(()=>import('./groundAtlas.mjs').then(m=>m.groundAtlas()));
export function pathLength(start,path){
 let total=0;
 for(const p of path){total+=Math.hypot(p[0]-start[0],p[1]-start[1]);start=p}
 return total
}
// Recheck every smoothed segment against live obstacles. The deck-aware
// pathfinder is also the fallback for off-mesh starts and modified scenes.
export function walkTo(nav,mesh,from,to){
 if(!mesh)return gymWalk(from,to,(a,b)=>nav.clear(a,b,.315))??nav.route(from,to);
 if(!from.deck&&!to.deck){
  const path=mesh.route(from,to,(a,b)=>nav.clear(a,b,.315));
  if(path.length&&pathLength(from,path)<Math.hypot(from[0]-to[0],from[1]-to[1])*2.1+16)return path
 }
 return nav.route(from,to)
}
