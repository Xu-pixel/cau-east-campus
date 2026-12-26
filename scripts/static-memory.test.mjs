import {test} from 'bun:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {ownMobileMesh,retireGeometry} from '../seasons/retireGeometry.mjs';
import {plantingCache,plantingCells} from '../seasons/planting-index.mjs';
import {campusMeshes} from '../grade/visibility.mjs';

function campus(){
 const scene=new T.Scene();
 const {parts,attach}=campusMeshes(scene,new T.MeshBasicMaterial());
 const box={min:new T.Vector3(0,0,0),max:new T.Vector3(1,0,1)};
 attach({name:'29 测试',zone:29,position:new Float32Array([0,0,0,1,0,0,0,0,1]),
  normal:new Int8Array([0,127,0,0,-127,0,0,0,0,0,127,0]),color:new Uint8Array(12),uv:new Uint16Array(6),
  cells:[0,1].map(()=>({box,index:new Uint16Array([0,1,2])}))});
 const [a,b]=parts.map(m=>m.geometry);
 const points=new T.BufferAttribute(new Float32Array(9),3).setUsage(T.DynamicDrawUsage);
 a.setAttribute('dynamic',points);
 const extra=new T.Mesh(new T.BoxGeometry(),parts[0].material);
 scene.add(extra);
 return {scene,T,a,b,points,extra}
}

test('retire only uploaded immutable campus buffers, deduplicate shared cells and preserve layout',()=>{
 const engine=campus(),{a,b,points,extra}=engine;
 const p=a.attributes.position,n=a.attributes.normal;
 assert.equal(p,b.attributes.position);
 assert.equal(n.itemSize,4);assert(n.normalized);
 assert.equal(n.getY(0),1);assert.equal(n.getX(1),-1);
 const live=new Map([[p,{buffer:{size:p.array.byteLength-1}}],[n,{buffer:{size:n.array.byteLength}}]]);
 engine.renderer={backend:live};
 const view={dataset:{}},mem=retireGeometry(engine,view);
 assert.equal(mem.total,84);assert.equal(mem.pending,6);
 mem.sweep(Infinity);
 assert.equal(mem.pending,5);assert.equal(mem.released,12);
 assert.equal(p.array.length,9);assert.equal(n.array.buffer.byteLength,0);
 assert.equal(n.count,3);assert(n.array instanceof Int8Array);
 assert.equal(n.version,0);assert.equal(a.index.array.length,3);
 a.index.array=Uint32Array.from(a.index.array);
 live.set(p,{buffer:{size:36}});live.set(a.index,{buffer:{size:12}});
 for(let i=0;i<6;i++)mem.sweep(1);
 assert.equal(mem.pending,3);assert.equal(mem.released,54);
 assert.equal(b.index.array.length,3);assert.equal(a.index.count,3);
 assert.equal(a.index.array.buffer.byteLength,0);assert.equal(b.attributes.position.array.length,0);
 assert.equal(points.array.length,9);assert(extra.geometry.attributes.position.array.length>0)
});

test('mobile GPU detaches verified worker uploads, never subarrays, cold cells or widened indices',()=>{
 const engine=campus(),{a,b}=engine;
 const {position,normal,tint,uv}=a.attributes;
 const shared=new Uint8Array(22);
 tint.array=shared.subarray(2,14);
 const cpu=position.array,cold=b.index.array,original=a.index.array;
 const noTransfer=normal.array;
 Object.defineProperty(noTransfer.buffer,'transfer',{value:undefined});
 const blocked=uv.array;
 Object.defineProperty(blocked.buffer,'transfer',{value:()=>{throw Error('unsupported transfer')}});
 ownMobileMesh({position:cpu,normal:noTransfer,color:tint.array,uv:blocked,
  cells:[{index:original},{index:cold}]});
 const resident=new Map();
 engine.renderer={backend:resident};
 const mem=retireGeometry(engine);
 const expanded=Uint32Array.from(original);
 a.index.array=expanded;
 for(const attr of [position,normal,tint,uv,a.index])resident.set(attr,{buffer:{size:attr.array.byteLength}});
 mem.sweep(Infinity);
 assert.equal(mem.pending,1);
 assert.equal(cpu.byteLength,typeof ArrayBuffer.prototype.transfer==='function'?0:36);
 assert.equal(position.array.byteLength,0);assert.equal(position.count,3);
 assert.equal(shared.byteLength,22);assert.equal(noTransfer.byteLength,12);
 assert.equal(blocked.byteLength,12);assert.equal(uv.array.byteLength,0);
 assert.equal(original.byteLength,6);assert.equal(expanded.byteLength,12);
 assert.equal(cold.byteLength,6);assert.equal(b.index.array,cold);
 resident.set(b.index,{buffer:{size:6}});mem.sweep(Infinity);
 assert.equal(mem.pending,0);assert.equal(mem.released,84)
});

test('WebGL retains cold cells and calls existing upload callbacks before freeing their arrays',()=>{
 const engine=campus(),{a,b}=engine;
 engine.gl={};
 let size;
 a.index.onUpload(function(){size=this.array.byteLength});
 const mem=retireGeometry(engine);
 mem.sweep();
 assert.equal(mem.released,0);
 a.index.onUploadCallback();
 assert.equal(size,6);assert.equal(mem.released,6);
 assert.equal(a.index.array.buffer.byteLength,0);
 assert.equal(b.index.array.byteLength,6);
 assert(a.index.array instanceof Uint16Array);
 assert.equal(b.attributes.position.count,3)
});

test('planting bounds object count and patch bytes independently, retaining recently used tiles',()=>{
 const c=plantingCache(3,10,a=>a.length);
 c.set(1,'aa');c.set(2,'bb');c.set(3,'c');assert.equal(c.get(1),'aa');
 c.set(4,'d');assert.equal(c.get(2),undefined);
 c.set(5,'12345678');assert.equal(c.get(3),undefined);assert(c.weight<=10);
 c.set(6,'12345678901');assert.equal(c.get(6),undefined);
 for(const k of c.keys())c.delete(k);
 assert.equal(c.size,0);assert.equal(c.weight,0);
 const offsets=new Map(Array.from({length:500},(_,i)=>[i,0]));
 const index=plantingCells({offsets,indices:new Uint32Array([1,0]),planes:new Float64Array(18).fill(1/3)});
 const before=index.get(0);
 for(let i=0;i<500;i++)index.get(i);
 assert.equal(index.size,384);assert.equal(index.rows,384);
 assert.deepEqual(index.get(0),before);assert.notEqual(index.get(0),before);
 assert.equal(index.get(999),undefined)
})
