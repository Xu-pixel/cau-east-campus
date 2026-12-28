import {test} from 'bun:test';
import assert from 'node:assert/strict';
import {makeWalkMesh,packWalk,readWalk} from '../grade/walkMesh.mjs';
import {navigation} from '../grade/nav.mjs';

// A version 1 file with one half-open 24 × 12 rectangle. Construct it
// independently of the writer, including the big-endian magic number.
function legacy(){
 const v=new DataView(new ArrayBuffer(40));
 v.setUint32(0,0x4341554e);v.setUint16(4,1,true);
 v.setUint16(6,24,true);v.setUint16(8,12,true);v.setUint16(10,460,true);
 v.setFloat64(12,-2,true);v.setFloat64(20,-2,true);
 v.setUint32(28,4,true);v.setUint16(36,24,true);v.setUint16(38,12,true);
 return v
}
test('旧版步行网格仍能往返读写，沿半开边界拆分且跨格可达',()=>{
 const file=legacy().buffer,layout=readWalk(file),mesh=makeWalkMesh(layout);
 assert.deepEqual(new Uint8Array(packWalk(layout)),new Uint8Array(file));
 assert.equal(mesh.count,2);
 assert.deepEqual(mesh.route([0,0],[8,2]),[[8,2]]);
 assert.equal(mesh.has([-2+24*.46,0]),false)
});

test('损坏的二进制边界及放大异常在读取时拒绝',()=>{
 for(const [offset,value] of [[6,0],[8,0],[10,0],[32,24],[34,12],[36,65535],[38,65535]]){
  const v=legacy();v.setUint16(offset,value,true);
  assert.throws(()=>readWalk(v.buffer))
 }
 const huge=legacy();
 for(const offset of [6,8,36,38])huge.setUint16(offset,65535,true);
 // Do not hand this input to the graph builder, even if the reader regresses.
 assert.throws(()=>readWalk(huge.buffer),/too large/);
 const broken=legacy();broken.setFloat64(12,NaN,true);
 assert.throws(()=>readWalk(broken.buffer))
});

test('文本地图也校验原始矩形，避免静默忽略倒置边界或产生重叠索引',()=>{
 const base=readWalk(legacy().buffer);
 for(const change of [{width:65536},{step:0},{origin:[0,Infinity]},{quads:[0,0,25,3]},
  {quads:[-1,0,1,4]},{quads:[0,.5,4,5]},{quads:[8,0,3,4]},{quads:[0,4,3,4]}]){
  assert.throws(()=>makeWalkMesh({...base,...change}));
  assert.throws(()=>packWalk({...base,...change}))
 }
 assert.throws(()=>makeWalkMesh({...base,quads:[0,0,3,4,2,2,5,6]}),/Overlapping/)
});

test('非有限坐标在离线网格和实时寻路两侧都不可达',()=>{
 const mesh=makeWalkMesh(readWalk(legacy().buffer));
 const nav=navigation({bounds:[-5,5,-5,5],obstacles:[],map:[]});
 for(const p of [[NaN,0],[0,NaN],[Infinity,0],[0,-Infinity]]){
  assert(!mesh.has(p)&&!nav.open(...p));
  for(const [a,b] of [[p,[0,1]],[[0,1],p]]){
   assert.deepEqual(mesh.route(a,b),[]);
   assert.deepEqual(nav.route(a,b),[]);
   assert(!nav.clear(a,b))
  }
 }
});
