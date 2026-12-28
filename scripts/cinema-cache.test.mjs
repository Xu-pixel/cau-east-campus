import {test} from 'bun:test';
import assert from 'node:assert/strict';
import {gzipSync} from 'node:zlib';
import {lightCache} from '../seasons/lightCache.mjs';
import {reels} from '../seasons/cinema.mjs';
import {slotIndex} from '../seasons/lightSlots.mjs';

const field=n=>gzipSync(new Uint8Array(16).fill(n));
const broken=()=>Uint8Array.of(1,2,3);

test('a full exhibition replay and return to the entrance reuse downloaded volumes',async()=>{
 const fields=reels.map(r=>slotIndex(r.sky)),steps=[0,...fields,0],requests=[];
 assert(fields.every(Number.isInteger));
 const pixels=new Uint8Array(16);
 const cache=lightCache(Array.from({length:Math.max(...steps)+1},(_,i)=>String(i)),pixels,()=>{},async name=>{
  requests.push(Number(name));return field(Number(name))
 });
 for(let i=0;i<3;i++)for(const id of steps){
  cache.select(id);await cache.ready();
  assert.equal(pixels[0],id)
 }
 assert.deepEqual(requests,[...new Set(steps)])
});

test('a thirteenth field drops the least recently viewed field even after a cache hit',async()=>{
 const names=Array.from({length:13},(_,i)=>String(i)),requests=[];
 const cache=lightCache(names,new Uint8Array(16),()=>{},async id=>{requests.push(id);return field(5)});
 for(const id of [...names.slice(0,12),0,12,0,1]){
  cache.select(+id);await cache.ready()
 }
 assert.deepEqual(requests,[...names,'1'])
});

test('light retention is capped by backing bytes and an oversized field still renders',async()=>{
 const requests=[],pixels=new Uint8Array(16),MiB=1024*1024;
 const cache=lightCache(['0','1','2','3','4','5'],pixels,()=>{},async id=>{
  requests.push(id);
  const data=field(+id);
  const pool=new Uint8Array(id==='4'?4*MiB+1:id==='5'?MiB+1:MiB);
  pool.set(data);return pool.subarray(0,data.byteLength)
 });
 // 4 cannot displace the existing fields. 5 needs room for one extra byte,
 // so both 2 and 3 must leave. 0 and 1 were just viewed.
 for(const id of [0,1,2,3,0,4,1,4,5,1,0,2,3]){
  cache.select(id);await cache.ready();assert.equal(pixels[0],id)
 }
 assert.deepEqual(requests,['0','1','2','3','4','4','5','2','3'])
});

async function warned(task,pattern){
 const warn=console.warn,messages=[];
 try{
  console.warn=(...args)=>messages.push(args.join(' '));
  const result=await task;
  assert.equal(messages.length,1);
  assert.match(messages[0],pattern);
  return result
 }finally{console.warn=warn}
}

test('a late damaged sky cannot poison a later visit or overwrite the active field',async()=>{
 const pixels=new Uint8Array(16),states=[],requests=[];
 let finish;
 const cache=lightCache(['day','dusk'],pixels,(state,id)=>states.push([state,id]),async id=>{
  requests.push(id);
  if(requests.length===1)return new Promise(resolve=>{finish=resolve});
  return field(id==='day'?21:63)
 });
 cache.select(0);
 const late=cache.ready();
 await Promise.resolve();
 cache.select(1);await cache.ready();
 finish(broken());await late;
 assert.equal(pixels[0],63);
 assert.deepEqual(states,[['loading',0],['loading',1],['ready',1]]);
 cache.select(0);await cache.ready();
 assert.equal(pixels[0],21);
 cache.select(1);assert.equal(pixels[0],63);
 assert.deepEqual(requests,['day','dusk','day'])
});

test('a bad active field falls back to ambient light and the very same sky can retry',async()=>{
 let requests=0;
 const pixels=new Uint8Array(16),states=[];
 const cache=lightCache(['day'],pixels,state=>states.push(state),async()=>++requests===1?broken():field(39));
 cache.select(0);await warned(cache.ready(),/光照数据尺寸不符/);
 assert.deepEqual([...pixels.slice(0,4)],[0,0,0,255]);
 cache.select(0);await cache.ready();
 assert.equal(pixels[0],39);
 assert.deepEqual(states,['loading','failed','loading','ready'])
});

test('a damaged cached field reloads in the background without throwing in the render loop',async()=>{
 const first=field(7),pixels=new Uint8Array(16);
 let requests=0;
 const cache=lightCache(['day',field(8)],pixels,()=>{},async()=>++requests===1?first:field(9));
 cache.select(0);await cache.ready();
 cache.select(1);
 assert.equal(pixels[0],8);
 first.fill(0);
 assert.doesNotThrow(()=>cache.select(0));
 await cache.ready();
 assert.equal(pixels[0],9);
 assert.equal(requests,2)
});

test('a skipped sky can be selected again on the next microtask and active fetches are shared',async()=>{
 const pixels=new Uint8Array(16),requests=[];
 const cache=lightCache(['a','b'],pixels,()=>{},async name=>{requests.push(name);return field(name==='a'?11:22)});
 cache.select(0);cache.select(1);
 await Promise.resolve();
 cache.select(0);
 const a=cache.ready();
 cache.select(1);cache.select(0);
 assert.equal(cache.ready(),a);
 await a;
 assert.equal(pixels[0],11);
 assert.deepEqual(requests,['b','a'])
});

// Only the timers and the worker transport are fake. Exercise the production
// timeout, cleanup and partial-stream policy without waiting several minutes.
