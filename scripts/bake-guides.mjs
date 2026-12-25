// Offline ground layer. The grade surface lookup is built by clipping actual
// walkable road triangles to terrain in grade/terrain.mjs. Keep artist-authored
// obstacles, sidewalk widths and explicit stair overrides on top of this layer.
import {build} from '../grade/site.mjs';
import {navigation} from '../grade/nav.mjs';
import {neWalls,neGates} from '../grade/neBoundary.mjs';
import {withRideParking} from '../seasons/rideCourse.mjs';
import {mapPins} from '../seasons/placeSearch.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
import {campus} from '../seasons/campus.mjs';
import {makeWalkMesh,packWalk,readWalk} from '../grade/walkMesh.mjs';
import assert from 'node:assert/strict';
export function groundMesh(data){
 const nav=navigation(data),step=.46;
 const [left,right,top,bottom]=data.bounds;
 const W=Math.ceil((right-left)/step)+1,H=Math.ceil((bottom-top)/step)+1;
 const quads=[],xs=new Float64Array(W),last=new Float64Array(W).fill(NaN);
 let live=new Map(),cells=0,excluded=0,sampled=0;
 for(let i=0;i<W;i++)xs[i]=left+i*step;
 // An abrupt change in a 23 cm half-step is too high to walk. A pair
 // of ordinary treads within 46 cm should still be traversable.
 function cliff(a,b,x,z,dx,dz){
  if(!(Math.abs(a-b)>.245))return false;
  const m=nav.height(x-dx*step/2,z-dz*step/2);
  return Math.max(Math.abs(m-a),Math.abs(b-m))>.245
 }
 for(let j=0;j<H;j++){
  const z=top+j*step,active=new Map();
  let start=-1,prev=NaN;
  for(let i=0;i<=W;i++){
   const x=xs[i];
   let y=NaN;
   if(i<W&&nav.open(x,z,.366)){
    y=nav.height(x,z);
    if(Number.isFinite(data.surface?.sample(x,z)))sampled++;
    if(!Number.isFinite(y))throw Error('Invalid ground height');
    if(cliff(prev,y,x,z,1,0)||cliff(last[i],y,x,z,0,1)){y=NaN;excluded++}
   }
   if(Number.isFinite(y)){if(start<0)start=i;cells++}
   else if(start>=0){
    const k=start*W+i;
    let at=live.get(k);
    if(at===undefined){at=quads.length;quads.push(start,j,i,j+1)}
    else quads[at+3]=j+1;
    active.set(k,at);start=-1
   }
   prev=y;last[i]=y
  }
  live=active
 }
 console.log('Mesh:',data.surface.triangles,'road triangles,',sampled,'triangle samples,',cells,'walkable cells,',excluded,'drop guards,',quads.length/4,'quads');
 return {version:1,origin:[left,top],step,width:W,height:H,quads}
}
const round=a=>Array.isArray(a)?a.map(round):typeof a==='number'?Math.round(a*100)/100:a;
export function overview(data){
 const {ways,buildings,river,courts,parks}=data.layout;
 const lines=parts=>parts.map(({a,b,kind})=>round([a,b,Number(kind==='divider')]));
 return {pins:round(mapPins(data.layout)),buildings:round(buildings),fences:lines(neWalls),gates:lines(neGates),
  ways:ways.map(({kind,width,points})=>round([kind,width,points])),river:round(river),parks:round(parks),courts:round(courts)}
}
function save(name,content,check){
 const target=new URL('../'+name,import.meta.url);
 if(check){
  if(readFileSync(target,'utf8').replace(/\r\n/g,'\n')!==content)
   throw Error(name+' 已过期，请执行 bun run campus:bake')
 }else writeFileSync(target,content);
 console.log(check?'verified':'wrote',name,Buffer.byteLength(content))
}
export function bakeGuides(data,check){
 const sketch=overview(data),ground=groundMesh(data);
 const blob=packWalk(ground);
 const nav=makeWalkMesh(readWalk(blob));
 const targets=[...campus.dorms.map(v=>v[0]),...campus.gates,...campus.meals, '第一教学楼','校医院',campus.checkIn];
 const pin=n=>sketch.pins.find(([name])=>name===n).slice(3,5);
 for(const n of targets){
  if(n===campus.checkIn)continue;
  const line=nav.route(pin(n),pin(campus.checkIn));
  assert(line.length>0,n+' 未与体育馆连通');
 }
 console.log('Walk binary',blob.byteLength,'bytes. All welcome stops reachable.');
 const {quads,...meta}=ground;
 const lines=[];
 for(let i=0;i<quads.length;i+=48)lines.push(quads.slice(i,i+48).join(','));
 save('assets/walk-grid.json',JSON.stringify(meta).slice(0,-1)+',"quads":[\n'+lines.join(',\n')+'\n]}\n',check);
 save('seasons/overview.json',JSON.stringify(sketch).replaceAll('],[','],\n[')+'\n',check)
}
if(import.meta.main)bakeGuides(withRideParking(build({filteredJoints:true,webLOD:true})),process.argv.includes('--check'));
