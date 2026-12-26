import {test} from 'bun:test';
import assert from 'node:assert/strict';
import {readArchive,writeArchive,archiveKey,packRecord,unpackRecord} from '../seasons/sceneArchive.mjs';
import {permitArchive} from '../seasons/sceneStorage.mjs';

const options={gpu:true,wood:{width:2,data:new Uint8Array([0,1,3,9])}};
const key=archiveKey('worker-xyz.js',options);
const zeros=new Uint8Array(12);
const mesh={name:'旧馆',position:new Float32Array(9),normal:new Int8Array(12),uv:new Uint16Array(6),color:zeros,cells:[{index:new Uint32Array([0,1,2])}]};
const data={shoots:new Map([[3,new Float32Array([-2,Infinity])]]),surface:{data:zeros},wear:new Uint8ClampedArray(16),data:{surface:{indices:new Uint32Array(1)}}};
async function sample(){
 let closed=false;
 const out=[];
 const meta=await writeArchive({write:a=>out.push(a),close(){closed=true}},key,async emit=>{
  for(let i=0;i<44;i++)emit(mesh);
  return data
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
