import {test} from 'bun:test';
import assert from 'node:assert/strict';
import {releaseLayout} from './release-layout.mjs';
import {navigation} from '../grade/nav.mjs';
import {entranceRamp,hallSteps,hallLevel,hallToe,rampLevel} from '../grade/hallPlan.mjs';
import {courtLevel,terrace} from '../grade/streetProfile.mjs';
import {altitude} from '../grade/relief.mjs';
import {porch,residence} from '../grade/marketPlan.mjs';
import {foodPorch,foodX} from '../grade/facultyPlan.mjs';
import {checkSurveySeam} from './survey-seam.mjs';

const data=releaseLayout;
const nav=navigation(data);
const pin=name=>data.layout.pins.find(p=>p[0]===name).slice(3,5);

test('trunks block the walker and do not close entrance pins',()=>{
 for(const [x,z] of data.plants)assert(!nav.open(x,z),'walkable trunk '+[x,z]);
 for(const [name,,,x,z] of data.layout.pins)assert(nav.open(x,z),name);
 const [x,z]=pin('食品学院');
 assert(Math.abs(x-foodX)<.01&&z>foodPorch.start&&z<foodPorch.start+3)
});

test('raised side walls cannot be crossed, while the ramp and treads stay open',()=>{
 const {west,east,north,south}=entranceRamp,mid=(west+east)/2;
 assert(nav.clear([mid,south+.1],[mid,north-.4]));
 assert(nav.clear([porch.x,porch.z-.5],[porch.x,residence.n-.85]));
 for(const [x,z] of [[west-.4,north],[east+.3,north-16],
  [porch.x-porch.half,porch.z+1.7],[porch.x+porch.half,porch.z+1.7],[76.64,52.25]])
  assert(!nav.open(x,z),'unsafe drop '+[x,z])
});

test('cross-campus routes avoid high platform edges in both directions',()=>{
 const pairs=[
  ...['主楼','老校门','南门','第一教学楼','第二教学楼','老图书馆','理学院','金工楼','八号楼'].map(name=>['北门',name]),
  ['东南门','留学生公寓'],['东门','体育馆'],['东南门','食品学院']
 ];
 for(const [from,to] of pairs)for(const [a,b] of [[pin(from),pin(to)],[pin(to),pin(from)]]){
  const path=nav.route(a,b),label=from+' ↔ '+to;
  assert(path.length,label);
  let prev=a,y=nav.height(...a);
  for(const next of path){
   const dx=next[0]-prev[0],dz=next[1]-prev[1],n=Math.ceil(Math.hypot(dx,dz)/.25);
   for(let i=1;i<=n;i++){
    const x=prev[0]+dx*i/n,z=prev[1]+dz*i/n,now=nav.height(x,z);
    assert(Math.abs(now-y)<=.25,label+' at '+[x,z]+' step '+Math.abs(now-y));y=now
   }
   prev=next
  }
  assert(Math.hypot(prev[0]-b[0],prev[1]-b[1])<1.5,label)
 }
},30000);

test('visible treads, ramp and navigation agree on elevations',()=>{
 const {east,west,north,south}=entranceRamp;
 const {centerZ,half,top,run,rise,count}=hallSteps;
 assert.equal(centerZ+half,north);
 for(let i=0;i<count;i++){
  const x=east+run*(i+.5),h=top-i*rise;
  assert.equal(hallLevel(x,centerZ),h);
  assert(Math.abs(nav.height(x,centerZ)-altitude(x,centerZ)-h)<1e-9)
 }
 assert.equal(hallLevel(hallToe,centerZ),undefined);
 for(const z of [north,(north+south)/2,south])
  assert.equal(hallLevel((east+west)/2,z),rampLevel(z));
 const x=(terrace.start+terrace.end)/2;
 assert.equal(courtLevel(x,terrace.north),0);
 assert.equal(courtLevel(x,terrace.plateau),terrace.levels[2])
});

test('no road crosses the unstitched dormitory survey strip',()=>{
 checkSurveySeam(data.layout.ways)
});
