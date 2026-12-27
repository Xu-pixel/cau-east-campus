import {test} from 'bun:test';
import assert from 'node:assert/strict';
import overview from '../seasons/overview.json' with {type:'json'};
import {campus} from '../seasons/campus.mjs';
import {englishCategory,englishName,shortEnglishName} from '../seasons/placeEnglish.mjs';
import {describePlace,displayName,nearbyPlaces} from '../seasons/placeInfo.mjs';
import {placeLocator} from '../seasons/placeLocator.mjs';
import {directory,mapPins,matches} from '../seasons/placeSearch.mjs';
import {journeyDistance,walkAction,welcomeLabels} from '../seasons/campusHUD.mjs';
import {choose,createJournal} from '../seasons/welcomePlan.mjs';
import {rideStations} from '../seasons/rideCourse.mjs';
import {lang,setLanguage} from '../seasons/locale.mjs';

const pins=mapPins(overview);
const {places}=placeLocator(pins,new Map(),overview.buildings);
const rows=directory(pins,campus.gates.map(name=>[name]));
const first=query=>matches(rows,query)[0]?.name;
const english=(text,key)=>{
 assert(typeof text==='string'&&/[a-z]/i.test(text)&&!/[\p{Script=Han}]|undefined|null/u.test(text),key+' → '+text)
};

test('all map keys, their aliases, and the four extra walking stops have English names',()=>{
 assert.equal(pins.length,113);
 assert.equal(places.length,117);
 assert.equal(new Set(places.map(p=>englishName(p.name))).size,places.length);
 assert.equal(new Set(places.map(p=>shortEnglishName(p.name))).size,places.length);
 for(const {name} of places){
  english(englishName(name),name);english(shortEnglishName(name),name);
  assert.equal(displayName(name,'en'),englishName(name));
  assert.equal(displayName(name,'zh'),displayName(name))
 }
 for(const [name,group,,aliases=''] of campus.places){
  english(englishCategory(group),name);
  for(const alias of aliases.split(' ').filter(Boolean))english(englishName(alias),alias)
 }
 for(const word of ['石板房南路','学清路','清华东路','白杨道','小月河','42 号楼','水利与智能工程学院',
  '经济管理学院 · 经管院','理学院 · 逸夫楼','风味餐厅 · 公寓四食堂','公主楼东侧 · 女生公寓','壹品图文广告'])english(englishName(word),word);
 for(const key of ['未命名地标','Custom place','__proto__','constructor'])assert.equal(englishName(key),key);
 assert.equal(displayName('月迹'),'月迹 · 老水塔');
 assert.equal(displayName('体育馆'),'中心体育馆');
 assert.deepEqual(places.slice(pins.length).map(p=>p.name),['水院西侧通道','北区家属院入口','沿河路','公三北口'])
});

test('English cards retain all facts, illustrations, university links and individual descriptions',()=>{
 const intros=new Set();
 for(const place of places){
  const {name}=place,zh=describePlace(place,places),en=describePlace(place,places,'en');
  assert.deepEqual(describePlace(place,places,'zh'),zh);
  assert.equal(en.art,zh.art,name);
  assert.equal(en.facts.length,zh.facts.length,name);
  assert.deepEqual(en.links.map(([,url])=>url),zh.links.map(([,url])=>url),name);
  for(const text of [en.category,en.intro,...en.facts.flat(),...en.links.map(([label])=>label)])english(text,name);
  assert(en.intro.length>40&&!en.intro.startsWith('Select “'),name);
  intros.add(en.intro)
 }
 assert.equal(intros.size,places.length);
 const read=name=>describePlace(places.find(p=>p.name===name),places,'en');
 assert.match(read('图书馆').intro,/24 solar terms.*2019/);
 assert.match(read('国际学院').intro,/1994.*2026/);
 assert.match(read('国际学院').facts.flat().join(' '),/Colorado Denver.*Communication.*Oklahoma State.*Agribusiness/);
 assert.match(read('体育馆').facts.flat().join(' '),/2008.*wrestling.*sitting volleyball/);
 assert.match(read('公寓一食堂').intro,/first floor/i);
 assert.match(read('公寓二食堂').intro,/second floor/i);
 assert.match(read('风味餐厅').intro,/Dining Hall 4/);
 assert.match(read('水院').intro,/College of Water Resources and Intelligence Engineering/)
});

test('English bearings follow the same model axes, landmarks and rounded meters as Chinese',()=>{
 const compass=new Map(Object.entries({北:'north',东北:'northeast',东:'east',东南:'southeast',南:'south',西南:'southwest',西:'west',西北:'northwest'}));
 for(const place of places){
  const near=nearbyPlaces(place,places),en=nearbyPlaces(place,places,'en');
  for(const [i,{item,distance,direction}] of near.entries()){
   assert.equal(en[i].item,item);assert.equal(en[i].distance,distance);
   assert.equal(en[i].direction,compass.get(direction))
  }
  const zh=describePlace(place,places),translated=describePlace(place,places,'en');
  for(const [i,[title,detail]] of zh.facts.entries()){
   if(title!=='认方向'&&title!=='相邻楼栋')continue;
   const target=title==='认方向'?en.find(p=>p.item.group!==6):en.find(p=>p.item.group===6&&p.item.name.endsWith('号楼'));
   const sentence=translated.facts[i][1];
   assert(sentence.includes(englishName(target.item.name)),sentence);
   assert(sentence.includes(target.direction),sentence);
   if(title==='认方向')assert(sentence.includes(detail.match(/(\d+) 米/)[1]+' m '),sentence)
  }
 }
});

test('the same pins rank first in Chinese, English and compact map labels',()=>{
 for(const [name] of pins){
  for(const key of [name,englishName(name),shortEnglishName(name)])assert.equal(first(key),name,key)
 }
 for(const [query,target] of [
  ['lib','图书馆'],['libray','图书馆'],['OLD lib','老图书馆'],['Library west entrance','西门厅'],
  ['gym','体育馆'],['check in','体育馆'],['registration','体育馆'],['S.E. Gate','东南门'],
  ['North-West Gate','西北门'],['north entrance','北门'],['old water tower','月迹'],['新图','图书馆'],['公主楼','一号公寓'],
  ['ＩＣＢ','国际学院'],['ciee','信电学院'],['CEM','经管院'],['COHD','人发学院'],['COE','工学院'],
  ['CWRIE','水院'],['水利与智能工程学院','水院'],['water resources and civil engineering','水院'],
  ['teaching bldg 2','第二教学楼'],['TB3','第三教学楼'],['yi jiao','第一教学楼'],
  ['Dorm 3','三号公寓'],['Dormitory No. 1','一号公寓'],['ＧｏｎｇＳａｎ','三号公寓'],['Princess Hall','一号公寓'],
  ['Cafeteria 2','公寓二食堂'],['DH3','公寓三食堂'],['dining hall 4','风味餐厅'],
  ['研一','风味餐厅'],['研二食堂','风味餐厅'],['Yan Yi','风味餐厅'],['Yan Er','风味餐厅'],['4食堂','风味餐厅'],
  ['Building No. 42','42号楼'],['Ｂｌｄｇ. #２９','29号楼'],['88','88号楼'],
  ['clinic','校医院'],['print shop','壹品图文'],['xingnong garden','兴农园']
 ])assert.equal(first(query),target,query);
 for(const q of ['食堂','canteen','cafeteria','dining hall'])assert.deepEqual(new Set(matches(rows,q).map(r=>r.name)),new Set(campus.meals),q);
 for(const q of ['','Building 43','Dining Hall 5','Dorm 9','x'.repeat(81)])assert.deepEqual(matches(rows,q),[],q)
});

test('orientation labels switch in a running journal without changing the active stop or completed steps',()=>{
 const original=lang(),plan=choose('fresh','东南门','三号公寓','公寓三食堂');
 const journal=createJournal(plan,pins),visited=[];
 try{
  for(const name of [campus.checkIn,plan.dorm,'风味餐厅']){
   if(journal.step===2)assert(journal.changeMeal(name));
   const location=pins.find(p=>p[0]===name).slice(3,5);
   setLanguage('zh');
   const zh=welcomeLabels(journal,journal.target(location));
   assert.deepEqual(zh.stages,['报到','入住','吃饭']);
   assert.equal(zh.title,name===campus.checkIn?'中心体育馆':name);
   setLanguage('en');
   const en=welcomeLabels(journal,journal.target(location));
   assert.equal(en.title,shortEnglishName(name));assert(en.title.length<=10);
   assert.deepEqual(en.stages,['Check in','Move in','Eat']);
   assert.equal(en.index,'Arrival · '+(visited.length+1)+' / 3');
   assert.equal(journal.target(location),name);assert.deepEqual(journal.done,visited);
   assert.equal(journal.arrive(location),name);visited.push(name)
  }
  assert.equal(journal.finished,true);
  assert.equal(welcomeLabels(journal,null).title,'Day one complete!');
  setLanguage('zh');
  assert.equal(welcomeLabels(journal,null).title,'第一天，打卡完成！');
  assert.deepEqual(journal.done,visited)
 }finally{setLanguage(original)}
});

test('walking controls, ride stations and distances fit a compact bilingual HUD without a DOM',()=>{
 const original=lang();
 try{
  const modes=[[1,true,false,false],[1,false,false,false],[0,false,true,false],[0,false,false,true],[0,false,false,false]];
  const actions=()=>modes.map(args=>walkAction(...args));
  setLanguage('zh');
  assert.deepEqual(actions(),['继续步行','暂停步行','下车步行','降落步行','带我去']);
  assert.equal(journeyDistance(23.2,true),'直线 24 米');
  assert.equal(journeyDistance(1254),'1.25 公里');
  setLanguage('en');
  assert.deepEqual(actions(),['Resume walk','Pause walk','Get off and walk','Land and walk','Take me there']);
  assert.equal(journeyDistance(23.2,true),'Direct 24 m');
  assert.equal(journeyDistance(1000),'1000 m');
  assert.equal(journeyDistance(1254),'1.25 km');
  for(const {name} of rideStations){
   const title=englishName(name);english(title,name);assert(title.length<=28,title)
  }
  for(const name of [campus.checkIn,...campus.meals,...campus.dorms.map(d=>d[0])])assert(shortEnglishName(name).length<=10,name)
 }finally{setLanguage(original)}
});
