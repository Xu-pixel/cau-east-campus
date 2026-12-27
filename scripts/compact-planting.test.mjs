import assert from 'node:assert/strict';
import {test} from 'bun:test';
import {partitionMesh} from '../grade/partition.mjs';
import {prepareMesh} from '../seasons/geometry-builder.mjs';
import {plantingIndex} from '../seasons/planting-index.mjs';

const summer='08 景观/地被细节',winter='23 冬季/地被细节';
function batch(name,n,index){
 const position=new Float32Array(n*3),normal=new Int8Array(n*3),color=new Uint8Array(n*4),uv=new Uint8Array(n*2);
 for(let i=0;i<n;i++){
  position.set([i,i*.5,i%3],3*i);
  normal.set([-127+i%101,i%127,-37],3*i);
  color.set([i%256,81,42,7],4*i);
  uv.set([i%256,255-i%256],2*i)
 }
 return {name,position,normal,color,uv,index,shadow:true}
}

function arrays(m){return [m.position,m.normal,m.color,m.uv,...m.cells.map(c=>c.index)]}
function transfer(m){
 const buffers=arrays(m).map(a=>a.buffer);
 const copy=structuredClone(m,{transfer:buffers});
 assert(buffers.every(b=>!b.byteLength));
 return copy
}

// Compare every index, including coarse prefixes and alternate draw ranges.
// Match original vertex order even when the first triangle visits it backwards.
function check(source,result){
 const ref=partitionMesh(source),used=new Set();
 for(const c of ref.cells)for(const i of c.index)used.add(i);
 const vertices=[...used].sort((a,b)=>a-b);
 const {position,normal,color,uv,cells,...info}=result;
 const {position:p,normal:n,color:c,uv:u,cells:original,...metadata}=ref;
 assert.deepEqual(info,metadata);
 assert.equal(cells.length,original.length);
 assert.equal(position.length,vertices.length*3);
 assert(normal instanceof Int8Array&&uv instanceof Uint16Array);
 for(let i=0;i<cells.length;i++){
  const {index,...ranges}=cells[i],{index:before,...old}=original[i];
  assert.deepEqual(ranges,old);
  assert.equal(index.constructor,before.constructor);
  assert.equal(index.length,before.length);
  for(let j=0;j<index.length;j++)assert.equal(vertices[index[j]],before[j])
 }
 for(let i=0;i<vertices.length;i++){
  const j=vertices[i];
  for(let k=0;k<3;k++){
   assert.equal(position[i*3+k],p[j*3+k]);
   assert.equal(normal[i*4+k],n[j*3+k])
  }
  assert.equal(normal[i*4+3],0);
  for(let k=0;k<4;k++)assert.equal(color[i*4+k],c[j*4+k]);
  for(let k=0;k<2;k++)assert.equal(uv[i*2+k],u[j*2+k]*257)
 }
 for(const a of arrays(result))assert.equal(a.buffer.byteLength,a.byteLength)
}

test('filtered summer and winter meshes retain exact draw data and transfer only live bytes',()=>{
 for(const name of [summer,winter]){
  const b=batch(name,12,new Uint16Array([10,4,5,0,1,2,5,4,9,6,7,8]));
  b.position[0]=-200;b.color[3]=0;b.color[6*4+3]=39;
  b.lodCount=6;b.farCount=3;
  assert(plantingIndex().collect(b));
  assert.equal(b.index.length,6);
  assert.equal(b.index.buffer.byteLength,24);
  const out=prepareMesh(b,true);
  check(b,out);
  assert.equal(out.cells[0].box.min.x,-200);
  const received=transfer(out);
  check(b,received);
  assert.equal(arrays(received).reduce((s,a)=>s+a.buffer.byteLength,0),4*24+6*2)
 }
});

test('cell assignment, shared vertices, far, medium and full ranges survive compaction',()=>{
 const index=new Uint32Array(6*1800);
 for(let i=0;i<index.length;i+=6)index.set([4,6,3,4,79,80],i);
 const b=batch(winter,96,index);
 b.position[0]=-200;b.position[2]=-80;
 b.lodCount=7200;b.farCount=3600;
 const out=prepareMesh(b,true);
 assert.equal(out.cells.length,2);
 assert.equal(out.position.length,5*3);
 for(const c of out.cells)assert(c.far>0&&c.far<c.lod&&c.lod<c.index.length);
 check(b,transfer(out));
 const alt=batch(winter,14,new Uint16Array([8,6,7]));
 alt.distantIndex=new Uint16Array([1,8,9]);
 const detail=prepareMesh(alt,true);
 assert.equal(detail.cells[0].detailStart,3);
 check(alt,detail)
});

test('empty, unchanged and 16-bit boundary batches preserve index type without wrapping',()=>{
 for(const n of [0,3])check(batch(summer,n,new Uint16Array()),prepareMesh(batch(summer,n,new Uint16Array()),true));
 const all=batch(winter,3,new Uint16Array([2,0,1,1,2,0]).subarray(0,3));
 const kept=prepareMesh(all,true);
 check(all,kept);
 assert.equal(kept.cells[0].index.buffer.byteLength,6);
 const narrow=batch(summer,65535,new Uint16Array([65534,29,100]));
 check(narrow,prepareMesh(narrow,true));
 const wide=batch(winter,65538,Uint32Array.from({length:65538},(_,i)=>i===0?1:i));
 const out=prepareMesh(wide,true);
 check(wide,out);
 assert(out.cells.some(c=>c.index.includes(65536)));
 assert.throws(()=>prepareMesh(batch(summer,3,new Uint16Array([0,1,3])),true),RangeError)
});

test('WebGL and unrelated WebGPU meshes retain the original vertex stream',()=>{
 const b=batch(summer,16,new Uint16Array([3,7,5]));
 assert.deepEqual(prepareMesh(b,false),partitionMesh(b));
 const other=prepareMesh({...b,name:'08 景观/镜面水渠与石墩'},true);
 assert.equal(other.position,b.position);
 assert.equal(other.normal.length,16*4);
 assert.equal(other.cells[0].index,b.index)
});

test('Interleaved cell draws preserve first-seen order, winding and independent transfer buffers',()=>{
 for(const Type of [Uint16Array,Uint32Array]){
  const index=new Type([240,241,242,0,1,2,242,241,240,1,2,0,2,0,1,241,242,240]);
  const mesh=batch('25 校园/试验楼',243,index);
  mesh.farCount=6;mesh.lodCount=12;
  const out=partitionMesh(mesh),[right,left]=out.cells;
  assert.equal(out.cells.length,2);
  assert.deepEqual(right.index,new Type([240,241,242,242,241,240,241,242,240]));
  assert.deepEqual(left.index,new Type([0,1,2,1,2,0,2,0,1]));
  for(const c of out.cells){
   assert.equal(c.far,3);assert.equal(c.lod,6);
   assert.equal(c.index.byteLength,c.index.buffer.byteLength)
  }
  assert.deepEqual(transfer(out).cells[0].index,new Type([240,241,242,242,241,240,241,242,240]));
  assert.equal(index.length,18)
 }
});
