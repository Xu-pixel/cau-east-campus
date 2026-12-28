import assert from 'node:assert/strict';
import {test} from 'bun:test';
import {shootIndex,twigTemplate} from '../seasons/leaf-template.mjs';
import {curbSnow} from '../seasons/drifts.mjs';

test('Four solid templates, each with 84 independent blades rooted at the petiole',()=>{
 for(const fan of [false,true])for(const variant of [0,1]){
  const t=twigTemplate(fan,variant);
  const count=t.position.length/3;
  assert.equal(t.leaves,84);
  assert.equal(t.normal.length,3*count);
  assert.equal(t.bend.length,4*count);
  assert.equal(t.uv.length,2*count);
  assert.equal(t.index.length%3,0);
  assert(t.index.every(i=>i>=0&&i<count));
  for(const a of [t.position,t.normal,t.bend,t.uv])assert(a.every(Number.isFinite));
  const anchors=new Map();
  for(let i=0;i<count;i++){
   const phase=t.bend[i*4+3];
   if(!phase)continue;
   const pivot=[0,1,2].map(k=>t.position[i*3+k]-t.bend[i*4+k]);
   if(anchors.has(phase))assert(anchors.get(phase).every((v,k)=>Math.abs(v-pivot[k])<1e-6));
   else anchors.set(phase,pivot)
  }
  assert.equal(anchors.size,t.leaves)
 }
});
test('Only local deciduous branch sockets contribute to near geometry',()=>{
 const s=shootIndex();
 const add=(x,id)=>s.collect({name:'14 校园乔木',position:[x,2,0,x+1,2,0,x+1,3,0,x,3,0],
   color:Array(4).fill([98,131,35,id]).flat()});
 add(-1,9);add(-2,66);add(-3,65);add(96,9);
 s.seal();const ids=[];
 s.visit({x:0,y:1.7,z:0},8.2,(row,i)=>ids.push(row[i+7]));
 assert.equal(ids.length,2);
 assert(ids.some(i=>i<2)&&ids.some(i=>i>=2));
 s.visit({x:0,y:34,z:0},9.5,()=>assert.fail('Far camera retained near leaves'))
});
test('Snowbanks follow a slope, skip duplicate curb edges and keep drains open',()=>{
 const testSite={surface:{sample:(x,z)=>.02*x+(z<0?.147:0),material:(x,z)=>z<0?1:14}};
 const edge=[0,0,55,0];
 let mesh;
 const single=curbSnow(testSite,[edge],[[7,0]],b=>mesh=b);
 assert(single>0);assert.equal(curbSnow(testSite,[edge,edge],[[7,0]],()=>{}),single);
 assert(mesh.name.includes('融雪'));
 let peak=0;
 for(let i=0;i<mesh.position.length;i+=3){
  const [x,h,z]=mesh.position.subarray(i,i+3);
  assert(Math.abs(x-7)>.5);
  peak=Math.max(peak,h-x*.02);
  assert(h>=x*.02-.025&&h<x*.02+.34&&z<.65)
 }
 assert(peak>.195)
});

test('Neighbouring groves preserve tile order, previous shoots and exact transferable storage',()=>{
 const s=shootIndex();
 function bunch(name,values,kind){
  const position=[],color=[];
  for(const x of values){
   position.push(x,2,1,x+1,2,1,x+1,3,1,x,3,1);
   for(let i=0;i<4;i++)color.push(68,125,52,kind)
  }
  s.collect({name,position,color})
 }
 bunch('14 树木/树阵 A',[0,7,1],9);
 bunch('14 树木/常绿_B',[-1,2],65);
 bunch('14 树木/树阵 C',[6,3],66);
 const rows=s.seal();
 assert.deepEqual([...rows.keys()],[0,1,-1]);
 const mid=(row)=>Array.from({length:row.length/17},(_,i)=>row[i*17]);
 assert.deepEqual(mid(rows.get(0)),[.5,1.5,2.5,3.5]);
 assert.deepEqual(mid(rows.get(1)),[7.5,6.5]);
 assert.deepEqual(mid(rows.get(-1)),[-.5]);
 const transfer=[];
 for(const row of rows.values()){
  assert(row instanceof Float32Array);
  assert.equal(row.byteLength,row.buffer.byteLength);
  transfer.push(row.buffer)
 }
 const copy=structuredClone(rows,{transfer});
 assert(transfer.every(b=>b.byteLength===0));
 assert.deepEqual(mid(copy.get(0)),[.5,1.5,2.5,3.5])
});
