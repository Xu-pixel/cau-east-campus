import assert from 'node:assert/strict';
import {test} from 'bun:test';
import {surfaceLookup} from '../grade/surfaceIndex.mjs';
import {plantingCells} from '../seasons/planting-index.mjs';
import {applyWear} from '../seasons/geometry.mjs';

// Exercise an actual worker, including transfer lists and structured cloning.
// Consume batches as they arrive so the test doesn't retain the full scene.
test('campus worker streams full geometry and usable navigation data',async()=>{
 const worker=new Worker(new URL('../seasons/geometry-worker.mjs',import.meta.url),{type:'module'});
 let batches=0,triangles=0,trees=false,progress=0,layout;
 const wood={width:128,data:new Uint8Array(128*128*8*4).fill(128)};
 try{
  const result=await new Promise((resolve,reject)=>{
   worker.onerror=e=>reject(Error(e.message));
   worker.onmessageerror=()=>reject(Error('Unreadable geometry'));
   worker.onmessage=({data})=>{
    try{
     if(data.error)throw Error(data.error);
     if(data.progress){
      assert(data.progress[0]>=progress);
      progress=data.progress[0];
     }else if(data.layout){
      assert(!layout&&!trees&&progress<71);
      layout=data.layout
     }else if(data.meshes){
      batches++;
      for(const mesh of data.meshes){
       const n=mesh.position.length/3;
       assert(mesh.normal instanceof Int8Array && mesh.normal.length===4*n);
       for(let i=0;i<n;i+=1024)assert.equal(mesh.normal[i*4+3],0);
       assert(mesh.uv instanceof Uint16Array && mesh.uv.length===2*n);
       assert.equal(mesh.color.length,4*n);
       trees||=mesh.tree;
       for(const cell of mesh.cells){
        assert.equal(cell.index.length%3,0);
        triangles+=cell.index.length/3;
       }
      }
     }else resolve(data.result)
    }catch(error){reject(error)}
   };
   worker.postMessage({gpu:true,wood,layout:true});
  });
  assert(batches>1&&triangles>0&&trees);
  assert(wood.data.byteLength>0);
  assert(result.shoots.size>0&&result.plazaBands.length>0);
  assert.deepEqual(layout,{K:result.K,plazaBands:result.plazaBands});
  const grid=result.planting.cells,plants=plantingCells(grid);
  const [key]=grid.offsets.keys();
  assert(plants.get(key)[0].area>0);
  const surface=surfaceLookup(result.data.surface);
  assert.deepEqual(surface.missing,[]);
  assert(Number.isFinite(surface.sample(11.69,56.65)));
  assert.equal(surface.material(70,11.18),result.K.road);
  assert.equal(result.wear.length,1792*2048*4);
  assert.equal(result.surface.data.length,512*512*4*2);
 }finally{worker.terminate()}
},60000);

test('wear upload preserves both lighting channels',()=>{
 const pixels=new Uint8ClampedArray([11,53,0,255,97,189,0,255]);
 applyWear(pixels,new Uint8ClampedArray([0,0,222,137,0,0,18,25]));
 assert.deepEqual(Array.from(pixels),[11,53,222,137,97,189,18,25]);
});
