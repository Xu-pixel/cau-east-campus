// Run after campus:bake. No browser, rendering or writes.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {makeWalkMesh,packWalk,readWalk} from '../grade/walkMesh.mjs';
import {neViews} from '../grade/neViews.mjs';
import {waterForecourt,portico} from '../grade/gateWalkPlan.mjs';
import {SX,SZ} from '../grade/survey.mjs';
import {campus} from '../seasons/campus.mjs';
import {neWalls,neGates} from '../grade/neBoundary.mjs';
import {boundaryGrid} from '../grade/boundaryGrid.mjs';
import {test} from 'bun:test';

test('baked paths from the residential blocks go through real gate openings',()=>{
 const asset=path=>JSON.parse(readFileSync(new URL('../'+path,import.meta.url),'utf-8'));
 const mesh=makeWalkMesh(readWalk(packWalk(asset('assets/walk-grid.json'))));
 const sketch=asset('seasons/overview.json'),hit=boundaryGrid(neWalls);
 const dist=([x,z],[u,v])=>Math.hypot(x-u,z-v);
 let checks=0,wallSamples=0,routeSamples=0;
 function walk(a,b,name){
  const path=mesh.route(a,b);
  assert(path.length&&dist(path.at(-1),b)<.02,name+' unreachable');
  for(let p=a,i=0;i<path.length;i++){
   const q=path[i],n=Math.ceil(dist(p,q)/.11)||1;
   for(let j=0;j<=n;j++){
    const x=p[0]+(q[0]-p[0])*j/n,z=p[1]+(q[1]-p[1])*j/n;
    if(hit(x,z,.285))throw Error(name+' crossed at '+[x,z]);
    routeSamples++
   }
   p=q
  }
  checks++
 }
 const both=(a,b,label)=>{walk(a,b,label);walk(b,a,label+' reverse')};
 const pin=name=>sketch.pins.find(([s])=>s===name).slice(3,5);
 assert.equal(sketch.fences.length,neWalls.length);
 assert.equal(sketch.gates.length,neGates.length);
 for(const {id,a,b} of neWalls){
  const n=Math.ceil(dist(a,b)/.1);
  for(let j=0;j<=n;j++){
   const t=j/n;
   assert(!mesh.has([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]),id+' is walkable');
   wallSamples++
  }
 }
 for(const [name,[x,,z],goal] of neViews)both([x,z],goal,name);
 const water=pin('水院');
 assert(dist(water,[SX(portico.x),SZ(portico.toe)])<1,'land on the pavement at the south portico');
 assert(mesh.has(water)&&mesh.has(waterForecourt.slice(0,2)));
 assert(dist(waterForecourt[3],[SX(portico.x),SZ(portico.door)])<.01);
 for(const name of [...campus.gates,'41号楼','42号楼','图书馆'])both(pin(name),water,name+' to the water college');
 both(waterForecourt.slice(0,2),water,'Water college lawn to portico');
 for(const n of ['41号楼','42号楼','北区家属院','北门','水院','图书馆北路','沿河车场','东门']){
  for(const m of ['图书馆','体育馆','东门','水院东侧闸机']){
   if(n!==m)walk(pin(n),pin(m),n+'→'+m)
  }
 }
 for(let i=31;i<=40;i++)walk(pin(i+'号楼'),pin('北门'),i+' to north');
 for(const {id,center:[x,z]} of neGates){
  assert(mesh.has([x,z]),id+' threshold is closed');
  const a=id==='east'?1.72:0,b=id==='east'?0:1.72;
  both([x-a,z-b],[x+a,z+b],id);
  for(let i=31;i<=42;i++)both(pin(i+'号楼'),[x,z],i+' to '+id)
 }
 assert(mesh.has([-94.0352,-316.34755]));
 assert(!mesh.has([-104.23,-316.34755]));
 assert(checks>=261&&wallSamples>23000&&routeSamples>500000);
 console.log('Northeast mesh',{checks,routeSamples,wallSamples})
},30000)
