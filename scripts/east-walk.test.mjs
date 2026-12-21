// Run with node --test scripts/east-walk.test.mjs. Check the same measured
// geometry, paths and foot-level surfaces used by both renderers.
import test from 'node:test';
import assert from 'node:assert/strict';
import {build} from '../grade/site.mjs';
import {altitude} from '../grade/relief.mjs';
import {navigation} from '../grade/nav.mjs';
import {bellX,bellZ,treads} from '../grade/eastTerrace.mjs';
import {eastCourse,eastGaze,eastTargets,eastTrail,eastViews} from '../grade/eastRoute.mjs';

const meshes=[];
const data=build({webLOD:true,filteredJoints:true,emit(part){
 if(part.name.includes('东南路'))meshes.push(part)
}});
const nav=navigation(data);
const pin=name=>data.layout.pins.find(p=>p[0]===name).slice(3,5);
const origin=([,,[x,,z]])=>[x,z];
const distance=([x,z],[u,v])=>Math.hypot(x-u,z-v);

function walk(from,steps,margin=.37){
 assert(steps?.length,'missing route from '+from);
 const p=from.slice();
 assert(nav.open(...p,margin),'closed start '+p);
 let length=0,h=nav.height(...p);
 for(const to of steps){
  assert(nav.clear(p,to,margin),'obstacle '+p+' to '+to);
  const d=distance(p,to),n=Math.max(1,Math.ceil(d/.083));
  const dx=(to[0]-p[0])/n,dz=(to[1]-p[1])/n;
  for(let i=0;i<n;i++){
   nav.move(p,dx,dz);
   const y=nav.height(...p);
   assert(Number.isFinite(data.surface.sample(...p)),'missing floor '+p);
   assert(Math.abs(y-h)<.185,'height jump '+p+' '+(y-h));h=y
  }
  assert(distance(p,to)<.015,'missed '+to);
  length+=d
 }
 return length
}

test('the new street sections have finite, non-degenerate geometry',()=>{
 assert.deepEqual(data.surface.missing,[]);
 for(const label of ['东南门人行口','一号公寓北立面','校钟','红砖楼','后院雪松','北厅门扇','操场侧','南门檐灯'])
  assert(meshes.some(p=>p.name.includes(label)),label);
 for(const {position:p,normal,color,index,name} of meshes){
  assert.equal(p.length,normal.length,name);
  assert.equal(color.length,p.length/3*4,name);
  assert(p.every(Number.isFinite)&&normal.every(Number.isFinite),name);
  for(let j=0;j<index.length;j+=3){
   const a=index[j]*3,b=index[j+1]*3,c=index[j+2]*3;
   const u=p[b]-p[a],v=p[b+1]-p[a+1],w=p[b+2]-p[a+2];
   const x=p[c]-p[a],y=p[c+1]-p[a+1],z=p[c+2]-p[a+2];
   assert(Math.hypot(v*z-w*y,w*x-u*z,u*y-v*x)>1e-10,name+' triangle '+j/3)
  }
 }
});

test('every southeast stop spawns on foot and works in both directions',()=>{
 assert.equal(eastViews.length,eastTargets.length);
 assert.deepEqual(eastTrail[0],origin(eastViews[0]));
 for(const [i,row] of eastViews.entries()){
  const from=origin(row),to=eastTargets[i];
  assert.deepEqual(nav.spawn(...from),from,row[0]);
  const line=eastCourse(nav,i,from,to);
  const d=walk(from,line);
  if(i===0){
   assert.deepEqual(line,eastTrail.slice(1));assert(d>680&&d<760);
   for(const name of ['一号公寓','百年校钟','国际学院','体育馆']){
    const ref=pin(name);
    assert(line.some(p=>distance(p,ref)<15),name)
   }
  }
  if(row[0]==='主路直达')assert(d>260&&d<310);
  if(row[0]==='校车站到学院'){
   assert(d>400&&d<450);
   const posts=line.findIndex(([x,z])=>Math.abs(x)<2&&Math.abs(z-346.71)<.3);
   const seats=line.findIndex(([x,z])=>x>100&&z>353&&z<355);
   assert(posts>=0&&seats>posts,'order of stops along the courts');
   assert(distance(to,pin('国际学院'))<4)
  }
  const reverse=eastCourse(nav,i,to,from);
  assert(Math.abs(walk(to,reverse)-d)<.01,row[0]);
  assert.deepEqual([from,...line],[to,...reverse].reverse(),row[0]);
  for(const path of [line,reverse]){
   let p=path===line?from:to;
   while(path.length){
    const [yaw,pitch]=eastGaze(path,p);
    assert(Number.isFinite(yaw)&&pitch>-.1&&pitch<=.46,row[0]);
    p=path.shift()
   }
  }
 }
});

test('manual navigation and blocked routes do not engage automatic framing',()=>{
 const a=eastTrail[0],b=eastTrail.at(-1);
 assert.equal(eastCourse(nav,0,a,pin('一号公寓')),undefined);
 assert.equal(eastCourse(nav,0,[-43,430],b),undefined);
 assert.equal(eastCourse({clear:()=>false},0,a,b),undefined);
 assert.equal(eastGaze(eastTrail.slice(1),a),undefined);
 for(const [name,,,x,z] of data.layout.pins)assert(nav.open(x,z),name);
 const stops=['东南门','一号公寓','百年校钟','智农园','国际学院','体育馆南公交站','体育馆'];
 for(const a of stops)for(const b of stops){
  if(a===b)continue;
  const start=pin(a),end=pin(b),line=nav.route(start,end);
  assert(line.length&&distance(line.at(-1),end)<.36,a+' to '+b);
  walk(start,line,.286)
 }
});

test('the pedestrian turnstile, court paths and four sides of the bell remain usable',()=>{
 walk([-44.48,437],[[-44.48,421.7]]);
 for(const x of [-44.48,-46.3,-48.12])assert(nav.open(x,429.4,.37));
 for(const x of [-2.27,0,2.27])assert(!nav.open(x,346.71));
 for(const x of [-1.13,1.13])walk([x,350.73],[[x,341.1]]);
 for(const x of [78.91,165.31])walk([x,353],[[x,254]]);
 for(const [u,v] of [[0,1],[0,-1],[1,0],[-1,0]]){
  for(const [width,depth,h] of treads){
   const x=bellX+u*(width-.075),z=bellZ+v*(depth-.075);
   assert(nav.open(x,z),'tread '+[x,z]);
   assert(Math.abs(nav.height(x,z)-altitude(x,z)-h)<.001)
  }
 }
});
