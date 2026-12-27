import {test} from 'bun:test';
import assert from 'node:assert/strict';
import {englishUI} from '../seasons/chromeLocale.mjs';
import {messages,cameraNames} from '../seasons/chromeEnglish.mjs';
import {chooseLanguage,lang,setLanguage,onLanguage} from '../seasons/locale.mjs';
import {finishTour,readRoute,routeURL} from '../seasons/shareLink.mjs';
import {reels} from '../seasons/cinema.mjs';
import {printURL,readView,viewURL} from '../seasons/viewLink.mjs';
import {SX,SZ} from '../grade/survey.mjs';
import {fieldRoutes} from '../seasons/fieldRoutes.mjs';
import {academicTitle} from '../grade/westAcademicPlan.mjs';
import {westWalkViews} from '../grade/westWalkViews.mjs';

const han=/\p{Script=Han}/u;
test('English captions, dynamic hints, load errors and walking titles contain no Chinese fallback',()=>{
 const field=fieldRoutes([]),samples=[
  ...[[-35,-92],[-72,-170],[-82,-231],[-83,-257]].map(([x,z])=>field.title(SX(x),SZ(z))),
  field.title(-310,400),field.title(-72,-170),
  ...[[-372,190],[-357,220],[-357,276],[-360,325],[-280,149],[-248,224]].map(([x,z])=>academicTitle(x,z)),
  ...westWalkViews.map(([name])=>name),
  ...reels.map(shot=>shot.place),
  '083334 · 1.6 秒，查看全部机位（C）','校园模型下载或校验失败，请检查网络后重试。',
  '当前设备无法绘制 HDR 场景，请启用图形加速或使用地图模式。','路灯阴影与程序版本不匹配，请刷新或重新构建。',
  '漫游已恢复，移动已暂停 · 本次使用高清画质','冬季 19:02'
 ];
 for(const name of [...Object.keys(messages),...Object.keys(cameraNames),...samples]){
  assert.ok(name);const text=englishUI(name);
  assert.ok(text?.trim()&&!han.test(text),name+' → '+text)
 }
 assert.equal(englishUI('13 号楼南面'),'Building 13 south');
 assert.equal(englishUI('X · 19:30'),'X · 19:30')
});

test('explicit locale wins over storage and only a real change publishes an event',()=>{
 assert.equal(chooseLanguage('zh','en'),'zh');
 assert.equal(chooseLanguage('junk','en'),'en');
 assert.equal(chooseLanguage(undefined,'xx'),'zh');
 const current=lang(),other=current==='en'?'zh':'en',events=[];
 const off=onLanguage(next=>events.push(next));
 try{
  setLanguage('xx');setLanguage(current);setLanguage(other);setLanguage(other);
  assert.deepEqual(events,[other])
 }finally{off();setLanguage(current)}
 assert.equal(events.length,1)
});

test('leaving an explicit tour consumes autoplay without clobbering a newer bookmark',()=>{
 const before=Object.getOwnPropertyDescriptors(globalThis);
 const historyState={page:1};
 let address;
 try{
  Object.defineProperties(globalThis,{
   location:{configurable:true,get:()=>({href:address})},
   history:{configurable:true,value:{
    state:historyState,
    replaceState(state,_,url){address=state===historyState?url.href:'wrong-state'}
   }}
  });
  for(const [kind,other] of [['cinema','shuttle'],['shuttle','cinema']]){
   address='https://campus.test/?tour='+kind+'&chapter=4&lang=zh&night=1#79';
   const initial=address;
   finishTour(other);assert.equal(address,initial);
   finishTour(kind);assert.equal(address,'https://campus.test/?lang=zh&night=1#79')
  }
 }finally{
  for(const key of ['location','history']){
   if(before[key])Object.defineProperty(globalThis,key,before[key]);
   else delete globalThis[key]
  }
 }
});

test('language does not alter the canonical place or leak device, role or preview params',()=>{
 const saved=lang(),origin='http://localhost:4173/?device=mobile&role=fresh&preview=1#2';
 const pins=['国际学院','图书馆'];
 const places=westWalkViews.map(([name,pose])=>[name,null,pose]);
 try{
  for(const language of ['zh','en']){
   setLanguage(language);
   const check=url=>{
    for(const saved of ['zh','en'])assert.equal(chooseLanguage(url.searchParams.get('lang'),saved),language);
    for(const key of ['device','role','preview'])assert.equal(url.searchParams.has(key),false)
   };
   const r=new URL(routeURL(origin,...pins));check(r);
   assert.equal(r.searchParams.get('from'),pins[0]);
   assert.equal(r.searchParams.get('to'),pins[1]);
   assert.deepEqual(readRoute(r,pins.map(name=>[name,0,0])),{from:pins[0],to:pins[1]});
   for(const [place,[,,[x,,z]]] of places.entries()){
    const shot={place,p:[x,z],walk:true,height:0,yaw:-.4,pitch:.11,mode:-1,calendar:[3,1127,3],fov:60,eye:1.67,ev:0};
    const link=new URL(printURL(viewURL(origin,places,shot)));check(link);
    const read=readView(link,places,[-620,430,-720,680],120);
    assert.equal(read?.place,place);assert.deepEqual(read.calendar,shot.calendar);
    assert.deepEqual(read.p,shot.p)
   }
  }
 }finally{setLanguage(saved)}
});
