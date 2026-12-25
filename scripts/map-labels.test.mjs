import {test} from 'bun:test';
import assert from 'node:assert/strict';
import {arrangeMap,crosses} from '../seasons/mapLabels.mjs';
import {campus} from '../seasons/campus.mjs';
import {makeWalkMesh} from '../grade/walkMesh.mjs';
import atlas from '../seasons/overview.json' with {type:'json'};
import grid from '../assets/walk-grid.json' with {type:'json'};

test('Destination, player, other labels and route retain their space on the welcome map',()=>{
 const mesh=makeWalkMesh(grid);
 const find=n=>atlas.pins.find(p=>p[0]===n);
 const target=find(campus.checkIn),dest=target.slice(3,5);
 const forecourts=new Set([campus.checkIn,'东南门','西门','体育馆南公交站']);
 for(const gate of campus.gates){
  const from=find(gate).slice(3,5),path=mesh.route(from,dest);
  const points=[from,...path,dest,target.slice(1,3)];
  const xs=points.map(p=>p[0]),zs=points.map(p=>p[1]);
  const x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs);
  for(const W of [590,765,1410]){
   const H=Math.round(W*117/141),width=Math.max(135,(x1-x0)*1.38+70,(z1-z0)*W/H*1.24+50);
   const scale=W/width,project=(x,z)=>[(x-(x1+x0)*.5)*scale+W/2,(z-(z1+z0)*.5)*scale+H/2];
   const player=project(...from),route=path.map(p=>project(...p));
   const hits=arrangeMap({W,H,scale,pins:atlas.pins,project,route,player,destination:target[0],forecourts,
    measure:p=>p[0].length*(p[5]<0?28:p[5]===0?31:27)});
   assert.equal(hits[0][4][0],target[0]);
   for(const [k,[x,y,w,h,pin]] of hits.entries()){
    assert(x>=w/2&&x<=W-w/2&&y>=h/2&&y<=H-h/2);
    assert(Math.abs(x-player[0])>w/2+25||Math.abs(y-player[1])>h/2+25);
    assert(!route.some((b,i)=>crosses(x,y,w/2,h/2,i?route[i-1]:player,b)),gate+' → '+pin[0]);
    for(const [a,b,u,v] of hits.slice(0,k))assert(Math.abs(a-x)>=(w+u)/2||Math.abs(b-y)>=(h+v)/2)
   }
  }
 }
})
