import assert from 'node:assert/strict';
import {test} from 'bun:test';
import {mobileGrove,prepareMesh} from '../seasons/geometry-builder.mjs';
import {shootIndex} from '../seasons/leaf-template.mjs';

function specimen(name){
 const p=[],uv=[],c=[],n=[],index=[];
 // Middle, near-only and base quads are intentionally out of draw order.
 for(const x of [7,15,19]){
  const first=p.length/3;
  for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
   p.push(x+u,1+v,-3);n.push(0,0,127);c.push(x,90,55,9);uv.push(255*u,255*v)
  }
  index.push([0,1,2,0,2,3].map(i=>i+first))
 }
 return {name,shadow:true,position:new Float32Array(p),normal:new Int8Array(n),
  color:new Uint8Array(c),uv:new Uint8Array(uv),index:new Uint32Array([...index[2],...index[0],...index[1]]),
  lodCount:12,farCount:6}
}

test('Phone groves retain exact medium and far triangles, UVs and connected shoot sockets',()=>{
 for(const name of ['14 树木/枝干_6_1','14 树木/常绿_6_1','14 树木/树阵 6_1','23 冬季/乔木 6_1']){
  const original=specimen(name),m=specimen(name);
  mobileGrove(m);
  assert(m.index instanceof Uint16Array);assert.equal(m.index.buffer.byteLength,24);
  assert.equal(m.position.length,8*3);
  for(const [key,size] of [['position',3],['normal',3],['uv',2],['color',4]]){
   for(let i=0;i<original.lodCount;i++){
    const at=m.index[i]*size,from=original.index[i]*size;
    assert.deepEqual(m[key].slice(at,at+size),original[key].slice(from,from+size))
   }
  }
  if(name.includes('树阵')){
   const shoots=shootIndex();
   shoots.collect(m);const rows=[...shoots.seal().values()];
   assert.equal(rows.reduce((s,r)=>s+r.length,0),34)
  }
  for(const gpu of [true,false]){
   const out=prepareMesh(m,gpu);
   assert.equal(out.cells[0].far,6);assert.equal(out.cells[0].lod,12);
   assert.equal(out.cells[0].index.length,12)
  }
 }
});
test('Phone simplification leaves buildings, sculptures, ground cover and single-level trees untouched',()=>{
 for(const name of ['25 校园/单栋','23 冬季/地被细节','08 景观/地被细节','14 树木/枝干_1_2']){
  const b=specimen(name);
  if(name.startsWith('14 '))b.lodCount=0;
  const original=structuredClone(b);
  mobileGrove(b);assert.deepEqual(b,original)
 }
});
