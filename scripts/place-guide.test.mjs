import {test} from 'bun:test';
import assert from 'node:assert/strict';
import overview from '../seasons/overview.json' with {type:'json'};
import {mapPins} from '../seasons/placeSearch.mjs';
import {placeLocator,facadeHit} from '../seasons/placeLocator.mjs';
import {describePlace,nearbyPlaces} from '../seasons/placeInfo.mjs';
import {vignette} from '../seasons/placeVignette.mjs';
import {neViews} from '../grade/neViews.mjs';

const forecourts=new Map([['图书馆',[0,1]],['国际学院',[206.62,244.29]],['体育馆',[-37,185]],['主楼',[-214.69,397.78]]]);
const {places,nearby}=placeLocator(mapPins(overview),forecourts,overview.buildings);
const find=name=>places.find(p=>p.name===name);
const first=(...args)=>nearby(...args)[0]?.name;

test('northeast walk and camera bookmarks agree without moving map destinations',()=>{
 const names=['水院西侧通道','水院东侧闸机','42号楼','北门','北区家属院入口','沿河路','公三北口','东门'];
 assert.deepEqual(places.slice(0,mapPins(overview).length).map(p=>p.pin),mapPins(overview));
 assert.equal(new Set(places.map(p=>p.name)).size,places.length);
 for(const [i,[label,[x,,z,u,,w]]] of neViews.entries()){
  const yaw=Math.atan2(u-x,z-w);
  assert.equal(first([x,z],yaw),names[i],label);
  assert.equal(first([x+1,z+.2],yaw),names[i],label+' on foot')
 }
});

test('each walkable entrance identifies its own card, including the two dining halls',()=>{
 for(const p of places){
  const {a,b,u,v,name}=p;
  assert.equal(first([a,b],Math.atan2(u-a,b-v)),name);
  const info=describePlace(p,places);
  assert(info.intro.length>=12&&info.category,name);
  assert(!info.intro.startsWith('从地图上的'),name+' needs a tailored description');
  assert(vignette(info.art).startsWith('<svg'));
  for(const [text,href] of info.links){
   assert(text.length>0);
   const url=new URL(href);
   assert(url.protocol==='https:'&&url.hostname.endsWith('.cau.edu.cn'),href)
  }
 }
 assert.match(describePlace(find('公寓一食堂'),places).intro,/一层/);
 assert.match(describePlace(find('公寓二食堂'),places).intro,/二层/);
 const dining=describePlace(find('风味餐厅'),places);
 assert.match(dining.intro,/东北.*二号公寓.*一层.*公寓四食堂.*研一.*二层.*风味餐厅.*研二/);
 assert.match(describePlace(find('风味餐厅'),places,'en').intro,/Dining Hall 4.*first floor.*Fengwei Restaurant.*second floor/);
 assert.match(describePlace(find('公寓三食堂'),places).intro,/王子楼.*地下.*入口/);
 assert.match(describePlace(find('公寓三食堂'),places,'en').intro,/basement.*Prince Hall/);
 assert.equal(nearbyPlaces(find('国际学院'),places).find(d=>d.item.name==='风味餐厅').direction,'东北')
});

test('2026 ICB majors and partner universities are distinct in both languages',()=>{
 const icb=find('国际学院');
 const zh=describePlace(icb,places),en=describePlace(icb,places,'en');
 assert.match(zh.intro,/2026.*三个.*专业.*两所.*大学/);
 assert.match(en.intro,/2026.*three.*majors.*two US universities/);
 assert.equal(zh.facts.length,2);
 assert.equal(en.facts.length,2);
 assert(zh.links.some(([,href])=>href.includes('art_48443_1110060.html')));
 for(const name of ['一号公寓','智农园']){
  assert.doesNotMatch(describePlace(find(name),places).intro,/广场东侧|向东走/);
  assert.doesNotMatch(describePlace(find(name),places,'en').intro,/Walk east|eastern edge/)
 }
});

test('the approach, direction and explicit map selection disambiguate a crowded plaza',()=>{
 assert.equal(first([0,3.4],0),'图书馆');
 assert.equal(first([0,3.4],Math.PI),'求是园');
 assert.equal(first([0,3.4],0,'图书馆','求是园'),'求是园');
 assert.equal(first([0,3.4],.08,'图书馆'),'图书馆');
 assert.equal(first([-37,185],Math.PI/2),'体育馆');
 assert.equal(first([206.62,244.29],Math.PI),'国际学院');
 assert.equal(first([206.62,244.29],0),undefined);
 assert.equal(first([-1000,-1000],0),undefined);
 assert.notEqual(describePlace(find('老图书馆'),places).intro,describePlace(find('图书馆'),places).intro)
});

test('only unobstructed, nearby building fronts respond to a tap',()=>{
 const library=find('图书馆'),college=find('国际学院');
 const ray=(x,z,dx,dy,dz)=>({origin:{x,y:1.7,z},direction:{x:dx,y:dy,z:dz}});
 const hit=(item,ray,boxes=overview.buildings)=>facadeHit(item,ray,boxes,()=>0);
 const north=ray(0,3.4,0,.1,-1);
 assert(hit(library,north));
 assert(hit(college,ray(206.62,244.29,0,.24,1)));
 assert(!hit(library,ray(0,3.4,0,1,-1)));
 assert(!hit(library,ray(0,3.4,0,-.4,-1)));
 assert(!hit(library,ray(0,3.4,1,0,0)));
 assert(!hit(library,north,[library.box,[-5,-12,5,-8]]));
 assert(!hit(find('求是园'),north))
});
