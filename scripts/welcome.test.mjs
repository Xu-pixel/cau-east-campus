import {test} from 'bun:test';
import assert from 'node:assert/strict';
import {releaseLayout as data} from './release-layout.mjs';
import {navigation} from '../grade/nav.mjs';
import {makeWalkMesh,packWalk,readWalk} from '../grade/walkMesh.mjs';
import {withRideParking} from '../seasons/rideCourse.mjs';
import {campus,spawnNames} from '../seasons/campus.mjs';
import {directory,matches,mapPins} from '../seasons/placeSearch.mjs';
import {choose,createJournal,welcomeRoute} from '../seasons/welcomePlan.mjs';
import {walkTo,pathLength,loadPaths} from '../seasons/paths.mjs';
import {crosses} from '../seasons/mapLabels.mjs';
import {validateCampus} from './campus-manifest.mjs';
import grid from '../assets/walk-grid.json' with {type:'json'};
import atlas from '../seasons/overview.json' with {type:'json'};
const pins=mapPins(data.layout),rows=directory(pins,data.layout.gates);
const nav=navigation(withRideParking(data));
const get=n=>pins.find(a=>a[0]===n).slice(3,5);
const names=q=>matches(rows,q).map(r=>r.name);
const printed=packWalk(grid),mesh=makeWalkMesh(readWalk(printed),atlas.courts);

test('A walk past the games stays outside the courts, but the gates still admit players',async()=>{
 const live=await loadPaths();
 for(const [first,last] of [['东南门','国际学院'],['东南门','东门'],['百年校钟','体育馆'],['一号公寓','东门'],['一号公寓','图书馆']]){
  for(const [a,b] of [[get(first),get(last)],[get(last),get(first)]]){
   for(const path of [live.route(a,b),walkTo(nav,live,a,b)]){
    assert.deepEqual(path.at(-1),b);
    assert(pathLength(a,path)<Math.hypot(a[0]-b[0],a[1]-b[1])*1.8);
    let prev=a;
    for(const p of path){
     for(const [l,n,r,s] of atlas.courts){
      assert(!crosses((l+r)/2,(n+s)/2,(r-l)/2-.5,(s-n)/2-.5,prev,p),first+' to '+last)
     }
     prev=p
    }
   }
  }
 }
 for(const player of [[120,303],[30,304]]){
  const gate=get('东南门');
  for(const [a,b] of [[gate,player],[player,gate]]){
   const path=walkTo(nav,live,a,b);
   assert.deepEqual(path.at(-1),b);
   let prev=a;
   for(const p of path){assert(nav.clear(prev,p,.286));prev=p}
  }
 }
},20000);

test('The inventory covers the actual campus, its Chinese nicknames, pinyin and initials',()=>{
 assert.equal(validateCampus(campus,atlas).length,campus.entries.length);
 assert.deepEqual(new Set(pins.map(p=>p[0])),new Set(campus.places.map(p=>p[0])));
 for(const [name,,py,extra=''] of campus.places){
  assert.equal(names(name)[0],name);
  for(const key of [py,py.replaceAll(' ',''),py.split(' ').map(s=>s[0]).join(''),...extra.split(' ').filter(Boolean)])
   assert(names(key).includes(name),key+' → '+name);
 }
 for(const [q,n] of [['公主楼','一号公寓'],['ＩＣＢ','国际学院'],['yi jiao','第一教学楼'],['报到','体育馆'],['看病','校医院'],['xiaoyiyua','校医院'],['gongzhulou','一号公寓']])
  assert.equal(names(q)[0],n,q);
 for(const n of campus.meals)assert(names('吃饭').includes(n));
 assert.deepEqual(names(''),[]);
 const broken=structuredClone(campus);broken.entries[0][0]=broken.entries[1][0];
 assert.throws(()=>validateCampus(broken,atlas));
 assert.throws(()=>validateCampus(campus,{pins:atlas.pins.slice(1)}))
});
test('Only new students have a check-in, a residence and a meal, in that order',()=>{
 assert.equal(choose('__proto__'),null);
 assert.deepEqual(spawnNames('fresh'),campus.gates);
 for(const role of ['student','alum']){
  assert.deepEqual(welcomeRoute(choose(role)),[]);
  for(const [n] of campus.dorms)assert.equal(choose(role,n).spawn,n)
 }
 assert(spawnNames('alum').includes('校友之家'));
 const defaults=choose('fresh','invalid','invalid','invalid');
 assert.deepEqual(defaults,choose('fresh'));
 let combinations=0;
 for(const spawn of campus.gates)for(const [dorm] of campus.dorms)for(const meal of [null,...campus.meals]){
  const plan=choose('fresh',spawn,dorm,meal);
  const journal=createJournal(plan,pins);
  assert.equal(journal.arrive(get(dorm)),null);
  assert.equal(journal.arrive(Object.assign(get(campus.checkIn),{deck:true})),null);
  assert.equal(journal.target(get(spawn)),campus.checkIn);
  assert.equal(journal.arrive(get(campus.checkIn)),campus.checkIn);
  assert.equal(journal.arrive(get(dorm)),dorm);
  const other=campus.meals.find(n=>n!==meal);
  if(meal)assert.equal(journal.arrive(get(other)),null);
  assert.equal(journal.arrive(get(meal||other)),meal||other);
  assert.equal(journal.arrive(get(meal||other)),null);
  assert.deepEqual(journal.done,[campus.checkIn,dorm,meal||other]);
  assert(journal.finished);combinations++
 }
 assert.equal(combinations,campus.gates.length*campus.dorms.length*(1+campus.meals.length));
 const j=createJournal(defaults,pins);
 j.arrive(get(campus.checkIn));j.arrive(get(defaults.dorm));
 assert(!j.changeMeal('天上食堂'));assert(j.changeMeal('风味餐厅'));
 assert.equal(j.target([0,0]),'风味餐厅');
 assert.equal(j.arrive(get('公寓一食堂')),null);assert.equal(j.arrive(get('风味餐厅')),'风味餐厅')
});
test('Ground mesh stays compact, rejects truncated data and never cuts through real trunks',()=>{
 assert(printed.byteLength<112*1024);
 assert.deepEqual([...readWalk(printed).quads],grid.quads);
 assert.throws(()=>readWalk(printed.slice(0,-8)));
 assert.throws(()=>readWalk(new ArrayBuffer(32)));
 for(const [x,z] of data.plants)assert(!nav.open(x,z),'open trunk '+x+','+z);
 for(const [n,,,x,z] of pins)assert(nav.open(x,z),n)
});
test('Ground paths from all gates to all meal choices have clearance and finish on their actual pins',()=>{
 const dorms=campus.dorms.map(d=>d[0]);
 const steps=[...campus.gates.map(n=>[n,campus.checkIn]),...dorms.map(n=>[campus.checkIn,n]),
  ...dorms.flatMap(dorm=>[...campus.meals,'第一教学楼','校医院'].map(n=>[dorm,n]))];
 for(const [a,b] of steps){
  const source=get(a),target=get(b),description=a+' → '+b;
  const path=walkTo(nav,mesh,source,target);
  assert(path.length,description);assert.deepEqual(path.at(-1),target,description);
  assert(pathLength(source,path)<Math.hypot(source[0]-target[0],source[1]-target[1])*2.4+28,description);
  let prev=source;
  for(const next of path){assert(nav.clear(prev,next,.286),description);prev=next}
 }
 // An unavailable mesh must not prevent a regular trip.
 assert(walkTo(nav,null,get('东南门'),get('体育馆')).length)
},20000)
