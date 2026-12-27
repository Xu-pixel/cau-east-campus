import {test} from 'bun:test';
import assert from 'node:assert/strict';
import {campusReady,resumeEntrance} from '../seasons/arrival.mjs';
import {groundAtlas} from '../seasons/groundAtlas.mjs';
import {pathLoader} from '../seasons/paths.mjs';
import {choose} from '../seasons/welcomePlan.mjs';
import {plazaSound} from '../grade/sound.mjs';
import {nightAlbum,nightStops} from '../seasons/nightAlbum.mjs';
import {replaceAddress} from '../seasons/shareLink.mjs';

function restoreGlobals(...names){
 const old=names.map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]);
 return ()=>{for(const [k,d] of old){
  if(d)Object.defineProperty(globalThis,k,d);
  else delete globalThis[k]
 }}
}

test('recovery preserves a free-map route, a selected avatar and the other entrance modes',()=>{
 const accepted=[];
 campusReady(plan=>accepted.push(plan));
 assert.equal(resumeEntrance(null,'mobile'),false);
 const route={classic:true,from:'东南门',to:'国际学院',gender:'female'};
 for(const pending of [
  route,
  choose('fresh','西北门','二号公寓','风味餐厅','female'),
  {classic:true,night:true,gender:'female'},
  {classic:true,cinema:true,gender:'male'}
 ]){
  assert(resumeEntrance({pending},'mobile'));
  assert.deepEqual(accepted.pop(),pending)
 }
 assert(resumeEntrance({pending:{...route,to:'不存在的地标'}},'mobile'));
 assert.deepEqual(accepted.pop(),{classic:true,night:false,gender:'female'});
 assert.equal(accepted.length,0)
});

test('a failed walking graph is retried once on reopen and shared across map and scene',async()=>{
 let reads=0;
 const load=pathLoader(async()=>{
  if(++reads===1)throw Error('offline');
  return groundAtlas()
 });
 const failed=load();
 assert.equal(failed,load());
 await assert.rejects(failed,/offline/);
 const retry=load();
 assert.equal(retry,load());
 const mesh=await retry;
 assert.equal(typeof mesh.route,'function');
 assert.equal(mesh,await load());
 assert.equal(reads,2)
});

test('denied history access leaves night controls usable and successful writes retain state',()=>{
 const restore=restoreGlobals('document','location','history');
 const ui={},visited=[],state={saved:'entry'};
 const denied=()=>{throw new DOMException('denied','SecurityError')};
 try{
  globalThis.location=new URL('https://campus.test/?lang=en');
  globalThis.history={get state(){return denied()}};
  assert.equal(replaceAddress('#photo-3'),false);
  globalThis.history={state,replaceState:denied};
  globalThis.document={body:{classList:{remove(){}}},
   getElementById:id=>ui[id]??={focus(){},setAttribute(){},style:{setProperty(){}}}};
  const album=nightAlbum({
   stations:Array.from({length:Math.max(...nightStops)},(_,i)=>['Station '+(i+1)]),
   jump:i=>visited.push(i+1),lighting(){},makeCard(){},release(){},focus(){}
  });
  album.open();ui.nightNext.onclick();ui.nightLight.onclick();album.close();
  assert.deepEqual(visited,nightStops.slice(0,2));
  assert.equal(album.active,false);
  let stored;
  history.replaceState=(value,_,url)=>{stored=value;location.href=new URL(url,location.href).href};
  assert(replaceAddress('#photo-3'));
  assert.equal(stored,state);
  assert.equal(location.href,'https://campus.test/?lang=en#photo-3');
  album.open();
  assert.equal(location.searchParams.get('night'),'1');
  assert.equal(location.hash,'#'+nightStops[0]);
  album.close();
  assert(!location.searchParams.has('night'));
  assert.equal(location.searchParams.get('lang'),'en')
 }finally{restore()}
});

test('a delayed audio start follows tab visibility, retries a blocked resume and stops on graphics loss',async()=>{
 const restore=restoreGlobals('document','AudioContext');
 let resume,ctx;
 const param={setTargetAtTime(){},cancelScheduledValues(){}};
 function node(){return {gain:param,Q:{},frequency:{},connect:v=>v,start(){}}}
 const tab=new EventTarget();
 function hidden(value){tab.hidden=value;tab.dispatchEvent(new Event('visibilitychange'))}
 try{
  globalThis.document=tab;
  globalThis.AudioContext=class {
   state='suspended';currentTime=0;sampleRate=1;
   constructor(){ctx=this}
   createBuffer(){return {getChannelData:()=>[]}}
   createOscillator=node;createGain=node;createBiquadFilter=node;createBufferSource=node;
   resume(){return new Promise(resolve=>resume=()=>{this.state='running';resolve()})}
   async suspend(){this.state='suspended'}
   async close(){this.state='closed'}
  };
  let blocked=0;
  const sound=plazaSound(()=>blocked++);
  const opening=sound.toggle(false);
  hidden(true);resume();
  assert.equal(await opening,true);
  assert.equal(ctx.state,'suspended');
  hidden(false);resume();await Promise.resolve();
  assert.equal(ctx.state,'running');
  hidden(true);
  const start=ctx.resume;
  ctx.resume=async()=>{throw Error('blocked')};
  hidden(false);await Promise.resolve();
  assert.equal(blocked,1);
  assert.equal(sound.enabled,false);
  ctx.resume=start;
  const retry=sound.toggle(false);resume();
  assert.equal(await retry,true);
  sound.dispose();sound.dispose();
  hidden(true);hidden(false);
  assert.equal(ctx.state,'closed');
  assert.equal(sound.enabled,false);
  assert.equal(await sound.toggle(false),false)
 }finally{restore()}
});
