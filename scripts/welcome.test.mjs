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

test('The southeast welcome walk uses the sidewalk and turns into the gym forecourt before the flower bed',async()=>{
 const live=await loadPaths(),gate=get('东南门'),gym=get('体育馆');
 for(const [a,b] of [[gate,gym],[gym,gate]]){
  const line=live.route(a,b);
  assert.deepEqual(line.at(-1),b);
  assert.deepEqual(walkTo(nav,live,a,b),line);
  assert.deepEqual(walkTo(nav,null,a,b),line);
  assert(pathLength(a,line)<pathLength(a,mesh.route(a,b))+3);
  let previous=a;
  const feet=[...a];
  for(const p of line){
   assert(nav.clear(previous,p,.366));
   const dx=p[0]-previous[0],dz=p[1]-previous[1],n=Math.ceil(Math.hypot(dx,dz)/.1);
   for(let j=0;j<n;j++){
    nav.move(feet,dx/n,dz/n);
    const [x,z]=feet;
    assert(mesh.has(feet));
    // Sidewalk between the lamps and trees outside Minzhu Hall.
    if(z>=285&&z<=398)assert(x>-48.4&&x< -46.4);
    // FieldWalk's perennial bed starts at z=216.689 from this direction.
    if(z>206&&z<223)assert(x> -38);
    if(x> -9.5)assert(Math.abs(z-gym[1])<.1);
   }
   assert(Math.hypot(p[0]-feet[0],p[1]-feet[1])<.01);
   previous=p
  }
 }
 // Closing the sidewalk must trigger normal pathfinding, never bypass it.
 const block=(u,v)=>!crosses(-47.2,340,1.3,1.3,u,v);
 const detour=live.route(gate,gym,block);
 assert.deepEqual(detour.at(-1),gym);
 assert(detour.every((p,i)=>block(i?detour[i-1]:gate,p)));
 const closed={...nav,clear:(u,v,pad)=>block(u,v)&&nav.clear(u,v,pad)};
 assert.deepEqual(walkTo(closed,live,gate,gym),detour);
 assert.deepEqual(live.route(Object.assign([...gate],{deck:true}),gym),[])
});

test('Resume the gym approach ahead of the walker, including a short manual walk north of the gate',async()=>{
 const live=await loadPaths(),gate=get('东南门'),gym=get('体育馆');
 const resume=(from,to)=>{
  const route=walkTo(nav,live,from,to),sign=to===gym?-1:1;
  assert.deepEqual(route,live.route(from,to));
  assert.deepEqual(route.at(-1),to);
  const feet=[...from];
  for(const p of route){
   assert(sign*(p[1]-feet[1])>=-.01);
   assert(nav.clear(feet,p,.315));
   assert.deepEqual(mesh.route(feet,p),[p]);
   nav.move(feet,p[0]-feet[0],p[1]-feet[1]);
   assert(Math.hypot(p[0]-feet[0],p[1]-feet[1])<.01)
  }
  return route
 };
 const path=live.route(gate,gym);
 for(const meters of [1,2,3,4]){
  const p=[...gate];nav.move(p,0,-meters);
  assert.deepEqual(resume(p,gym).slice(-4),path.slice(-4))
 }
 for(const end of [gym,gate]){
  const p=[-47.23,340],near=[-46.2,340];
  const tail=resume(p,end);
  assert.deepEqual(resume(near,end).slice(1),tail);
  assert.deepEqual(walkTo(nav,null,p,end),nav.route(p,end));
  const blocked=(a,b)=>!crosses(-47.23,340+(end===gym?-12:12),1,1,a,b);
  assert.deepEqual(live.route(p,end,blocked),mesh.route(p,end,blocked))
 }
 const outside=[gate[0],gate[1]-5];
 assert.deepEqual(live.route(outside,gym),mesh.route(outside,gym));
 const other=get('图书馆');
 assert.deepEqual(live.route([-47.23,340],other),mesh.route([-47.23,340],other))
});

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
