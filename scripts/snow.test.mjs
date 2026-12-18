import test from 'node:test';
import assert from 'node:assert/strict';
import {build} from '../grade/site.mjs';
import {navigation} from '../grade/nav.mjs';
import {altitude} from '../grade/relief.mjs';
import {metric} from '../grade/survey.mjs';
import {snowPack} from '../seasons/snowpack.mjs';

const data=build({webLOD:true});
test('Both plaza crossings allow a direct route, including the former lamp bases',()=>{
 const nav=navigation(data);
 for(const center of [5.08,16.88]){
  const start=metric([-40,center]),end=metric([57.5,center]);
  assert(nav.clear(start,end,.36));
  assert.deepEqual(nav.route(start,end),[end]);
  const pos=start.slice();
  nav.move(pos,end[0]-start[0],end[1]-start[1]);
  assert(Math.hypot(pos[0]-end[0],pos[1]-end[1])<.001)
 }
 for(const pt of [[12.95,16.62],[22.05,4.89],[56.75,4.81],[-23.43,4.472],[13.55,-10.15]]){
  const [x,z]=metric(pt);
  assert(nav.open(x,z));
  assert(!data.lights.some(([a,b])=>Math.hypot(x-a,z-b)<.2))
 }
});

test('Lanterns and short plaza lights are anchored in beds, with their lights and collisions',()=>{
 const beds=data.map.filter(row=>row[4]===1);
 for(const [strength,count] of [[.52,10],[.61,12]]){
  const lights=data.lights.filter(([, ,w,d,f])=>f===strength&&
   (strength===.52?w>4&&w<6.8&&d>3.5&&d<6.5:w>2.4&&w<4.1&&d>2.35&&d<4));
  assert.equal(lights.length,count);
  for(const [x,z] of lights){
   // A light footprint can cross a survey break. Use the actual post centre.
   const base=data.ao.find(([a,b,,,f])=>f===(strength===.52?.61:.42)&&Math.hypot(a-x,b-z)<.055);
   assert(base,'Missing post at '+[x,z]);
   const [px,pz,w,d]=base;
   assert(beds.some(([a,b,W,D])=>Math.abs(px-a)+w/2<W/2&&Math.abs(pz-b)+d/2<D/2));
   assert(data.obstacles.some(([a,b,r,s])=>Math.hypot((a+r)/2-px,(b+s)/2-pz)<.001));
   if(strength===.52)assert(data.info.some(([a,,b,f])=>f===.76&&Math.hypot(x-a,z-b)<.0001))
  }
 }
});

test('Lamp bases clear asphalt and lane paint, including the teaching block junction',()=>{
 // The gate's low striped bollards share the same fade as teaching lights.
 const poles=data.ao.filter(([x,z,w,d,f,depth])=>w<.5&&d<.5&&(f===.59||f===.61||f===.49&&depth===.62));
 assert(poles.length>65);
 for(const [x,z,w,d] of poles)for(const i of [-.53,0,.53])for(const j of [-.53,0,.53]){
  const k=data.surface.material(x+i*w,z+j*d);
  assert(k!==14&&k!==29,'Road overlap at '+[x,z])
 }
});

test('All snow surfaces are upright, finite, cell-culled winter geometry',()=>{
 let mesh;
 const counts=snowPack(data,b=>mesh=b);
 assert.equal(counts.bed,data.map.filter(row=>row[4]===1).length);
 assert.equal(counts.seat+counts.screen,data.snowSupports.length);
 assert(counts.hedge>100&&counts.channel===1);
 assert.match(mesh.name,/^23 .*融雪/);
 const {position:p,normal:n,index:idx,color:c}=mesh;
 assert(idx.length<750000);
 assert(p.every(Number.isFinite));
 for(let i=0;i<p.length;i+=3){
  assert(n[i+1]>=0&&Math.abs(Math.hypot(n[i],n[i+1],n[i+2])-127)<1);
  assert.equal(c[i/3*4+3],38)
 }
 for(let i=0;i<idx.length;i+=3){
  const a=idx[i]*3,b=idx[i+1]*3,c=idx[i+2]*3;
  assert((p[b+2]-p[a+2])*(p[c]-p[a])-(p[c+2]-p[a+2])*(p[b]-p[a])>0)
 }
});

test('Covers sit on the supporting surface and follow sloping ground',()=>{
 for(const [type,base,low,high] of [['bed',.177,.14,.27],['seat',.469,.08,.16],['hedge',.58,.12,.26]]){
  const patch=[-240,401,3.62,type==='seat'?.49:4.03];
  const support=type==='seat'?{map:[],snowSupports:[[...patch,base,type]]}:{map:[[...patch,+(type==='bed'),base]]};
  let peak=-1,edge=1;
  snowPack(support,({position:p})=>{
   for(let i=0;i<p.length;i+=3){
    const height=p[i+1]-altitude(p[i],p[i+2])-base;
    peak=Math.max(peak,height);edge=Math.min(edge,height)
   }
  });
  assert(peak>low&&peak<high&&edge<0)
 }
});
