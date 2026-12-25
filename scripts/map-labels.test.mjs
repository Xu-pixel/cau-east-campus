import {test} from 'bun:test';
import assert from 'node:assert/strict';
import {arrangeMap,crosses} from '../seasons/mapLabels.mjs';
import {campus} from '../seasons/campus.mjs';
import {makeWalkMesh} from '../grade/walkMesh.mjs';
import atlas from '../seasons/overview.json' with {type:'json'};
import grid from '../assets/walk-grid.json' with {type:'json'};

test('Street names stay readable beside the northeast gates and family housing',()=>{
 const pins=[['北门',380,130,380,130,0],['42 号楼',390,260,390,260,1]];
 const a={W:800,H:540,scale:3,pins,project:(x,y)=>[x,y],route:[],player:[65,120],
  destination:'北门',forecourts:new Set(),measure:()=>78};
 assert.deepEqual(arrangeMap(a)[0].slice(0,2),[380,130]);
 const roadNames=[[380,130,205,31],[390,260,32,110]];
 const hits=arrangeMap({...a,roadNames});
 assert.deepEqual(hits.map(row=>row[4][0]),['北门','42 号楼']);
 for(const [x,y,w,h] of hits)for(const [u,v,r,s] of roadNames)
  assert(Math.abs(x-u)>=(w+r)/2+4||Math.abs(y-v)>=(h+s)/2+4)
})

test('The full map scale bar remains clear when panning at intermediate zoom',()=>{
 const W=1410,H=1170,scale=W/556;
 const hits=arrangeMap({W,H,scale,pins:[['食品学院',263,1137,263,1137,1]],
  project:(x,y)=>[x,y],route:[],player:[684,615],forecourts:new Set(),measure:()=>108});
 assert.equal(hits.length,1);
 const [x,y,w,h]=hits[0];
 assert(x-w/2>28+100*scale||y+h/2<H-34)
})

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
