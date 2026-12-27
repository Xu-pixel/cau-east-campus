import {test} from 'bun:test';
import assert from 'node:assert/strict';
import {readArchive,writeArchive,archiveKey,packRecord,unpackRecord} from '../seasons/sceneArchive.mjs';
import {permitArchive,storageControls} from '../seasons/sceneStorage.mjs';

const options={gpu:true,wood:{width:2,data:new Uint8Array([0,1,3,9])}};
const key=archiveKey('worker-xyz.js',options);
const zeros=new Uint8Array(12);
const mesh={name:'旧馆',position:new Float32Array(9),normal:new Int8Array(12),uv:new Uint16Array(6),color:zeros,cells:[{index:new Uint32Array([0,1,2])}]};
const grid={offsets:new Map(),indices:new Uint32Array(1),planes:new Float64Array(1)};
const data={shoots:new Map([[3,new Float32Array([-2,Infinity])]]),surface:{data:zeros},wear:new Uint8ClampedArray(16),data:{surface:grid}};
async function sample(result=data){
 let closed=false;
 const out=[];
 const meta=await writeArchive({write:a=>out.push(a),close(){closed=true}},key,async emit=>{
  for(let i=0;i<44;i++)emit(mesh);
  return result
 });
 const file=new Blob(out);
 assert(closed);assert.equal(file.size,meta.bytes);assert.equal(meta.records,5);
 return file
}
test('Compressed records preserve typed subviews, bounds and shoot maps with no shared transferable buffers',async()=>{
 const position=Float32Array.from({length:2103},(_,i)=>Math.sin(i)*-123.457);
 const uv=Uint16Array.from({length:2544},(_,i)=>441*i+19);
 const normal=Int8Array.from({length:3412},(_,i)=>i*i+43);
 const color=Uint8Array.from({length:1784},(_,i)=>Math.round(Math.cos(i)*240));
 const geometry={position,uv,normal,color,index:Uint32Array.from({length:1724},(_,i)=>i*3)};
 assert.deepEqual(unpackRecord(packRecord(geometry)),geometry);
 const obj={index:new Uint16Array([5,7,8]).subarray(1),field:[-Infinity,3],z:new Map([[5,zeros]])};
 const unpacked=unpackRecord(packRecord(obj));
 assert.deepEqual(unpacked,obj);assert.equal(unpacked.index.byteOffset,0);
 assert.throws(()=>unpackRecord(packRecord(obj).slice(0,-1)));
 const f=await sample();
 const {result,batches}=await readArchive(f,key);
 assert.deepEqual(result,data);
 assert.deepEqual(batches.map(b=>b.length),[32,12]);
 assert.deepEqual(batches[1][7],mesh);
 assert.notEqual(batches[1][7].color.buffer,batches[1][8].color.buffer)
});
test('a readable archive with missing final transfer buffers fails before publishing any meshes',async()=>{
 for(const change of [
  {data:{surface:{...grid,planes:undefined}}},
  {planting:{cells:grid,backdrop:{}}},
  {shoots:new Map([[3,[]]])},
  {wear:[]}
 ])await assert.rejects(readArchive(await sample({...data,...change}),key),/校园预存不完整/)
});
test('A worker change, bark revision, renderer switch or bad trailer never starts a partial replay',async()=>{
 const file=await sample();
 for(const k of [
  archiveKey('worker-changed.js',options),
  archiveKey('worker-xyz.js',{...options,mobile:true}),
  archiveKey('worker-xyz.js',{...options,gpu:false}),
  archiveKey('worker-xyz.js',{...options,wood:{width:2,data:zeros}})
 ])await assert.rejects(readArchive(file,k));
 await assert.rejects(readArchive(file.slice(0,-1),key));
 await assert.rejects(readArchive(new Blob([file.slice(0,1),zeros,file.slice(13)]),key))
});
test('Failed writes abort atomically and never publish the trailer',async()=>{
 let aborted=false,closed=false;
 await assert.rejects(writeArchive({write(){throw Error('quota')},abort(){aborted=true},close(){closed=true}},key,async emit=>{emit(mesh);return data}));
 assert(aborted&&!closed)
});
test('Avoid OPFS and worker retention for unsupported, touch, recovery and low-memory sessions',()=>{
 const env={Worker:true,CompressionStream:true,DecompressionStream:true,isSecureContext:true,navigator:{deviceMemory:8,storage:{getDirectory:true},locks:{request:true}}};
 assert(permitArchive({device:'desktop'},env));
 for(const profile of [{device:'mobile'},{touch:true},{recovery:{}},{constrained:true}]){
  assert.equal(permitArchive(profile,env),false)
 }
 assert.equal(permitArchive({},{...env,isSecureContext:false}),false);
 assert.equal(permitArchive({},{...env,navigator:{...env.navigator,deviceMemory:4}}),false)
});

test('blocked storage and lock getters disable archiving without stopping scene startup',()=>{
 for(const name of ['storage','locks']){
  const navigator={storage:{getDirectory(){}},locks:{request(){}}};
  const env={isSecureContext:true,Worker:true,CompressionStream:true,DecompressionStream:true,navigator};
  Object.defineProperty(navigator,name,{get(){throw new DOMException('Blocked','SecurityError')}});
  assert.equal(permitArchive({device:'desktop'},env),false)
 }
});

async function withStorageTab(check){
 const elements={},events={},before=new Map(),prod=process.env.PROD;
 const state={marker:null,removed:0,requests:0};
 const env={
  isSecureContext:true,Worker:class{},
  document:{getElementById:id=>elements[id]??={dataset:{}}},
  addEventListener:(name,fn)=>{events[name]=fn},
  localStorage:{getItem:()=>state.marker,setItem:(_,v)=>{state.marker=v},removeItem:()=>{state.marker=null}},
  navigator:{deviceMemory:8,storage:{
   estimate:async()=>({quota:1024**3,usage:0}),
   getDirectory:async()=>({removeEntry:async()=>{state.removed++}})
  },locks:{request:async(_,policy,callback)=>{
   state.requests++;
   return callback(policy.ifAvailable?null:{})
  }}}
 };
 try{
  process.env.PROD='1';
  for(const [name,value] of Object.entries(env)){
   before.set(name,Object.getOwnPropertyDescriptor(globalThis,name));
   Object.defineProperty(globalThis,name,{configurable:true,value})
  }
  await check({elements,events,env,state})
 }finally{
  events.pagehide?.();
  for(const [name,descriptor] of before){
   if(descriptor)Object.defineProperty(globalThis,name,descriptor);
   else delete globalThis[name]
  }
  if(prod===undefined)delete process.env.PROD;else process.env.PROD=prod
 }
}

// Simulate two browser tabs sharing OPFS and the saved marker. The second
// tab can publish its marker before our worker reports a failed lock request.
test('losing a write lock or failing to clear it preserves the other tab’s archive',()=>
 withStorageTab(async({elements,events,env,state})=>{
  let terminated=0,worker;
  const store=storageControls({device:'desktop'});
  store.ready({gpu:true},()=>worker={postMessage(){},terminate(){terminated++}});
  await elements.storeButton.onclick();
  assert.equal(state.marker,null,'no marker until the worker owns the lock');
  const saved=JSON.stringify({kind:'WebGPU',bytes:2048});
  state.marker=saved;
  events.storage({});
  worker.onmessage({data:{error:'lock busy'}});
  await Promise.resolve();
  assert.equal(terminated,1);
  assert.equal(state.requests,0);
  assert.equal(elements.view.dataset.archive,'saved');
  await elements.storeButton.onclick();
  assert.equal(state.requests,1);
  assert.equal(state.removed,0);
  assert.equal(state.marker,saved);
  assert.equal(elements.view.dataset.archive,'saved');

  let grant;
  env.navigator.storage.estimate=()=>new Promise(resolve=>{grant=resolve});
  state.marker=null;events.storage({});
  const competing=elements.storeButton.onclick();
  state.marker=saved;
  grant({quota:1024**3,usage:0});await competing;
  assert.equal(elements.view.dataset.archive,'saved');
  state.marker=null;events.storage({});
  const interrupted=elements.storeButton.onclick();
  events.pagehide();events.pageshow({persisted:true});
  grant({quota:1024**3,usage:0});await interrupted;
  assert.equal(elements.view.dataset.archive,'off');
  assert.equal(elements.storeButton.disabled,false);

  // Cancelling our own write must still remove its incomplete file.
  env.navigator.storage.estimate=async()=>({quota:1024**3,usage:0});
  await elements.storeButton.onclick();
  worker.onmessage({data:{writing:true}});
  assert.equal(JSON.parse(state.marker).kind,'pending');
  await elements.storeButton.onclick();
  assert.equal(state.marker,null);
  assert.equal(state.removed,1);
  assert.equal(elements.view.dataset.archive,'off')
 }));

test('an unchanged marker keeps its revision on a hit and is removed on invalidation',()=>
 withStorageTab(({elements,state})=>{
  const bytes=2048,profile={device:'desktop'};
  const saved=state.marker=JSON.stringify({kind:'WebGPU',bytes,revision:'original'});
  const first=storageControls(profile);
  const second=storageControls(profile);
  first.ready(options,null,{status:'hit',bytes});
  assert.equal(state.marker,saved);
  assert.equal(elements.view.dataset.archive,'hit');
  second.ready(options,null,{status:'invalid'});
  assert.equal(state.marker,null);
  assert.equal(elements.view.dataset.archive,'invalid')
 }));

// A worker releases the file lock before the scene consumes all its meshes.
// During that gap a second tab can clear the archive or create an identical one.
for(const status of ['hit','invalid']){
 test('late '+status+' cannot undo another tab’s '+(status==='hit'?'clear':'replacement'),()=>
  withStorageTab(async({elements:a,env,state})=>{
   env.navigator.locks.request=async(_,policy,callback)=>callback({});
   const bytes=2048,profile={device:'desktop'};
   const original=state.marker=JSON.stringify({kind:'WebGPU',bytes});
   let worker;
   const first=storageControls(profile);
   first.ready(options,()=>worker={postMessage(){},terminate(){}},{status:'hit',bytes});
   const b={};
   env.document.getElementById=id=>b[id]??={dataset:{}};
   const late=storageControls(profile);
   assert.equal(late.read,true);
   await a.storeButton.onclick();
   assert.equal(state.removed,1);
   assert.equal(state.marker,null);
   if(status==='invalid'){
    await a.storeButton.onclick();
    worker.onmessage({data:{writing:true}});
    worker.onmessage({data:{written:{bytes}}});
    assert.equal(JSON.parse(state.marker).bytes,bytes);
    assert.notEqual(state.marker,original)
   }
   const latest=state.marker;
   late.ready(options,null,{status,bytes});
   assert.equal(state.marker,latest);
   assert.equal(b.view.dataset.archive,latest?'saved':'off');
   assert.equal(b.storeButton.textContent,a.storeButton.textContent)
  }))
}
