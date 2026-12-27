// Run the lightweight map against its real pins and walking graph, without a GPU.
import {test} from 'bun:test';
import assert from 'node:assert/strict';
import {needWelcome} from '../seasons/arrival.mjs';
import {showQuickMap} from '../seasons/quickAtlas.mjs';
import {lang,setLanguage} from '../seasons/locale.mjs';
import {loadPaths} from '../seasons/paths.mjs';
import {shortEnglishName} from '../seasons/placeEnglish.mjs';

test('language links keep the entrance and tour links bypass it',()=>{
 const opens=query=>needWelcome(new URL('https://campus.test/?lang=en'+query));
 assert(opens(''));
 assert(opens('&map=1'));
 assert(!opens('&tour=shuttle'));
 assert(!opens('&tour=cinema'));
 assert(!opens('&start=garden'));
 assert(!opens('#38'))
});

function control(){
 return {
  hidden:true,children:[],setAttribute(){},removeAttribute(){},select(){},scrollIntoView(){},
  append(option){this.children.push(option)},replaceChildren(){this.children=[]}
 }
}
async function preview(plan,check){
 const labels=[],controls=new Map();
 let scale,launch,close;
 const g=new Proxy({
  setTransform(){labels.length=0},
  scale(v){scale=v},
  fillText(s){labels.push(s)},
  measureText(s){return {width:s.length*7.4}}
 },{get:(ctx,key)=>ctx[key]??(()=>{})});
 const get=id=>{
  if(!controls.has(id))controls.set(id,control());
  return controls.get(id)
 };
 const canvas=get('#aCanvas');
 Object.assign(canvas,{clientWidth:292,clientHeight:186,getContext:()=>g,addEventListener(){}});
 const slot={querySelector:get,querySelectorAll:()=>[]};
 const globals={
  document:{documentElement:{},createElement:control},
  ResizeObserver:class{observe(){}disconnect(){}},devicePixelRatio:2
 };
 const saved=Object.getOwnPropertyDescriptors(globalThis),language=lang();
 try{
  Object.assign(globalThis,globals);
  setLanguage('en');
  close=showQuickMap(slot,plan,(...args)=>launch=args,{from:'东南门',to:'图书馆'});
  await loadPaths();
  check({get,labels,scale:()=>scale,launch:()=>launch})
 }finally{
  close?.();setLanguage(language);
  for(const key of Object.keys(globals)){
   if(saved[key])Object.defineProperty(globalThis,key,saved[key]);else delete globalThis[key]
  }
 }
}

test('touch search keeps focus through both down events and commits on click only',async()=>{
 await preview(null,({get,launch})=>{
  const field=get('#aTo'),list=get('#aToList');
  let blurred=0;
  field.blur=()=>{blurred++;field.onblur()};
  field.value='ICB';field.oninput();
  const option=list.children[0];
  for(const down of [option.onpointerdown,option.onmousedown]){
   let prevented=false;
   down({preventDefault(){prevented=true}});
   assert(prevented&&list.hidden===false);
   assert.equal(blurred,0)
  }
  option.onclick({pointerType:'touch'});
  assert.equal(blurred,1);
  assert.equal(list.hidden,true);
  get('#aGoMap').onclick();
  assert.deepEqual(launch(),['东南门','国际学院'])
 })
});

test('changing language preserves an active English search, zoom and canonical walking route',async()=>{
 await preview(null,({get,scale,launch})=>{
  const start=get('#aFrom'),end=get('#aTo'),options=get('#aToList');
  assert.equal(start.value,'Southeast Gate');
  assert.match(get('#aResult').textContent,/m · \d+ min walk/);
  assert.equal(end.ariaLabel,'Destination');
  get('#aCanvas').onwheel({preventDefault(){},deltaY:-80,offsetX:60,offsetY:70});
  const zoom=scale();
  end.value='old gate';end.oninput();
  assert.equal(options.children[0].textContent,'Old Gate');
  setLanguage('zh');
  assert.equal(scale(),zoom);
  assert.equal(start.value,'东南门');
  assert.equal(end.value,'old gate');
  assert.equal(options.children[0].textContent,'老校门');
  assert.match(get('#aResult').textContent,/米　步行/);
  const enter=()=>end.onkeydown({key:'Enter',preventDefault(){}});
  enter();
  assert.equal(end.value,'老校门');
  setLanguage('en');
  assert.equal(end.value,'Old Gate');
  end.value='体育馆';end.oninput();enter();
  assert.equal(end.value,'CAU Gymnasium');
  get('#aSwap').onclick();get('#aGoMap').onclick();
  assert.deepEqual(launch(),['体育馆','东南门'])
 })
});

test('all four orientation stops keep English labels on a compact map',async()=>{
 for(const [spawn,dorm,meal] of [['东南门','三号公寓','公寓二食堂'],['西北门','二号公寓','风味餐厅'],['北门','一号公寓','公寓一食堂']]){
  await preview({role:'fresh',spawn,dorm,meal},({get,labels})=>{
   for(const n of [spawn,'体育馆',dorm,meal]){
    const name=shortEnglishName(n);
    assert(labels.includes(name),'Missing label '+name);
    assert(get('#aSequence').innerHTML.includes(name))
   }
   setLanguage('zh');
   assert(labels.includes('中心体育馆'));
   assert(get('#aSequence').innerHTML.includes(dorm))
  })
 }
});
