import {test} from 'bun:test';
import assert from 'node:assert/strict';
import {gzipSync} from 'node:zlib';
import {loadCampus} from '../seasons/geometry.mjs';
import {decodeInWorker} from '../seasons/decode-worker.mjs';

const field=n=>gzipSync(new Uint8Array(16).fill(n));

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

async function withWorker(run){
 const previous={Worker:globalThis.Worker,setTimeout,clearTimeout};
 const timers=new Set(),worker={postMessage(){},terminate(){this.stopped=true}};
 function active(){
  assert.equal(timers.size,1);
  return [...timers][0]
 }
 try{
  globalThis.Worker=class{constructor(){return worker}};
  globalThis.setTimeout=(fire,ms)=>{
   const alarm={fire,ms};
   timers.add(alarm);
   return alarm
  };
  globalThis.clearTimeout=t=>timers.delete(t);
  await run(worker,active);
  assert.equal(worker.stopped,true);
  assert.equal(timers.size,0)
 }finally{Object.assign(globalThis,previous)}
}

test('a silent decoder is terminated before retrying the original compressed input',()=>withWorker(async(worker,active)=>{
 const request={bytes:field(5)};
 let retries=0;
 const result=decodeInWorker(()=>worker,request,input=>{
  assert.equal(worker.stopped,true);
  assert.equal(input,request);
  retries++;return 5
 });
 active().fire();
 assert.equal(await warned(result,/后台解码超时/),5);
 assert.equal(retries,1)
}));

test('a missing startup reply or a lone progress ping falls back before any mesh is attached',()=>withWorker(async(worker,active)=>{
 const fallback=Error('Reached the first local build step');
 const interrupt=()=>{assert.equal(worker.stopped,true);throw fallback};
 for(const ping of [false,true]){
  worker.stopped=false;
  const result=loadCampus({gpu:false},interrupt,percent=>{if(percent!==34)interrupt()});
  assert.equal(active().ms,45000);
  if(ping){
   worker.onmessage({data:{progress:[34]}});
   assert.equal(active().ms,120000)
  }
  active().fire();
  await warned(assert.rejects(result,error=>error===fallback),ping?/长时间未响应/:/启动超时/)
 }
}));

test('a slow but active mesh stream renews its deadline on progress and every mesh',()=>withWorker(async(worker,active)=>{
 const attached=[];
 const result=loadCampus({},mesh=>attached.push(mesh));
 const startup=active();
 worker.onmessage({data:{progress:[34]}});
 const loading=active();
 assert.notEqual(startup,loading);
 worker.onmessage({data:{meshes:[1,2]}});
 assert.notEqual(loading,active());
 worker.onmessage({data:{result:{data:{surface:{offsets:new Map()}}}}});
 assert.equal((await result).data.surface.sample(0,0),-Infinity);
 assert.deepEqual(attached,[1,2])
}));

test('a stuck geometry worker cannot replay into a partially attached scene',()=>withWorker(async(worker,active)=>{
 const attached=[];
 const result=loadCampus({},mesh=>attached.push(mesh));
 worker.onmessage({data:{progress:[34]}});
 worker.onmessage({data:{meshes:[1]}});
 active().fire();
 await assert.rejects(result,/长时间未响应/);
 assert.equal(worker.onmessage,null);
 assert.deepEqual(attached,[1])
}));
