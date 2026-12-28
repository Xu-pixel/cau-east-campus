// Capture the canvas calls without a browser. QR modules come from real uqr.
import {test} from 'bun:test';
import assert from 'node:assert/strict';
import {lang,setLanguage} from '../seasons/locale.mjs';
import {englishName} from '../seasons/placeEnglish.mjs';

const url='https://campus.test/?light=8#79';
function canvas(){
 const words=[],qr=[];
 const ctx=new Proxy({
  fillText(value,x,y,max){words.push({value,x,y,max})},
  fillRect(...args){if(this.fillStyle==='#103d34')qr.push(args)},
  measureText(text){
   const em=Number(/(\d+)px/.exec(this.font)[1]);
   return {width:[...text].reduce((w,c)=>w+em*(c.charCodeAt(0)>128?1:.55),0)}
  }
 },{get:(obj,key)=>obj[key]??(()=>{})});
 return {words,qr,getContext:()=>ctx,toBlob:cb=>cb(new Blob(['test'],{type:'image/png'}))}
}
async function fixture(check,globals={}){
 const language=lang(),saved=Object.getOwnPropertyDescriptors(globalThis);
 const replacements={Path2D:class{},document:{documentElement:{},createElement:canvas},...globals};
 try{
  for(const [k,value] of Object.entries(replacements))Object.defineProperty(globalThis,k,{value,configurable:true});
  await check(await import('../seasons/cardPrint.mjs'))
 }finally{
  setLanguage(language);
  for(const k of Object.keys(replacements)){
   if(saved[k])Object.defineProperty(globalThis,k,saved[k]);else delete globalThis[k]
  }
 }
}
function sameLayout(zh,en){
 assert.equal(zh.width,en.width);assert.equal(zh.height,en.height);
 assert(zh.qr.length>100);assert.deepEqual(zh.qr,en.qr)
}
const text=page=>page.words.map(w=>w.value);
test('postcard lettering follows language while the photo, custom note and code stay put',()=>fixture(({printCard})=>{
 const note='老校门见 · 19:30';
 for(const [w,h] of [[390,844],[1366,768]])for(const theme of ['paper','ink']){
  const photo={naturalWidth:w,naturalHeight:h};
  const frame={calendar:[3,1127,3],mode:8,label:'07 老校门',url,theme,note};
  setLanguage('zh');const zh=printCard(photo,frame);
  assert.deepEqual(text(zh),['东校区  /  学生作品  ·  三维渲染','老校门','冬季  ·  积雪  ·  18:47',
   w>h?'｜  '+note:note,'北 京','18:47','冬季','扫码看校园']);
  setLanguage('en');const en=printCard(photo,frame);
  assert.deepEqual(text(en),['East Campus  /  Student project · 3D render','Old Gate','Winter  ·  Snow  ·  18:47',
   w>h?'|  '+note:note,'BEIJING','18:47','Winter','Scan to explore']);
  sameLayout(zh,en);
  assert(text(printCard(photo,{...frame,mode:2})).includes('Winter  ·  Clay model  ·  18:47'))
 }
}));

const route={from:'留学生公寓',to:'信电学院',height:960,draw(){}};
test('route headings wrap long English names and preserve Chinese labels and custom messages',()=>fixture(({printRoute})=>{
 setLanguage('zh');
 const zh=printRoute({url,route:{...route,summary:'约 280 米　步行 3 分钟'}});
 assert.deepEqual(text(zh),['东校区步行路线   /   学生作品','留学生公寓','信电学院','约 280 米　步行 3 分钟',
  '步行路线','校界','家属区分界','路线与用时根据校园模型估算，实际通行请以现场指引为准。','扫码查看地图']);
 setLanguage('en');
 const frame={url,route:{...route,summary:'≈ 280 m · 3 min walk'}};
 const en=printRoute(frame),names=en.words.filter(w=>w.max===436);
 assert.equal(text(en)[0],'East Campus walking route   /   Student project');
 assert.equal(names.length,4);
 assert.equal(names.map(w=>w.value).join(' '),englishName(route.from)+' '+englishName(route.to));
 for(const {x,y,max} of names)assert(x+max<=1154&&y>111&&y<230);
 assert(!/[\u4e00-\u9fff]/.test(text(en).join('')));
 assert(text(en).includes('Scan for map'));
 sameLayout(zh,en);
 const note='从西门出发';
 assert(text(printRoute({...frame,note})).includes(note))
}));

test('system sharing uses localized map text while Chinese keeps the original payload',async()=>{
 const controls=new Map(),querySelector=key=>{
  if(!controls.has(key))controls.set(key,{value:'',setAttribute(){}});
  return controls.get(key)
 };
 const dialog={querySelector,querySelectorAll:()=>[],showModal(){this.open=true},setAttribute(){},remove(){}};
 let shared;
 const globals={
  document:{documentElement:{},body:{append(){}},createElement:tag=>tag==='dialog'?dialog:canvas()},
  matchMedia:()=>({matches:false}),navigator:{canShare:()=>true,share:value=>{shared=value}}
 };
 await fixture(async()=>{
  const {openCard}=await import('../seasons/postcard.mjs');
  for(const locale of ['zh','en']){
   setLanguage(locale);
   const summary=locale==='en'?'≈ 280 m · 3 min walk':'约 280 米　步行 3 分钟';
   const label=route.from+' → '+route.to;
   openCard(null,{url,route:{...route,summary},label,name:'map.png'});
   await Promise.resolve();
   await querySelector('#pcShare').onclick();
   assert.equal(shared.files[0].name,'map.png');
   if(locale==='zh'){
    assert.equal(shared.title,label+' · 东校区漫游');assert(!('text' in shared))
   }else{
    assert.equal(shared.title,'CAU East Campus · Walking map');
    assert.equal(shared.text,englishName(route.from)+' → '+englishName(route.to)+' · '+summary)
   }
   dialog.onclose()
  }
 },globals)
});
