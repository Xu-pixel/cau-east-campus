import {test} from 'bun:test';
import {strict as assert} from 'node:assert';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'three/addons/libs/fflate.module.js';
import {commonTimes,nearestTime,lightSlots,regularCount,slotIndex} from '../seasons/lightSlots.mjs';
import {photoViews} from '../grade/photoViews.mjs';
import {bakeLamps} from '../seasons/lampField.mjs';
import {lampLayout,meta,records} from '../seasons/lampLayout.mjs';

test('The 12 time buttons cover every season and weather with an exact survey lookup',()=>{
 assert.equal(regularCount,156);
 assert.equal(new Set(lightSlots.map(slotIndex)).size,lightSlots.length);
 for(let y=0;y<4;y++)for(let t of commonTimes)for(let w=0;w<(y===3?4:3);w++){
  assert.deepEqual(lightSlots[slotIndex([y,t,w])],[y,t,w])
 }
 assert.equal(nearestTime(1017),1018);
 assert.equal(nearestTime(1439),1380);
 for(const {minutes,day,clip,aspect} of photoViews){
  const key=[3,minutes,0,day];
  assert.deepEqual(lightSlots[slotIndex(key)],key);
  assert.equal(aspect,!clip?4/3:clip==='122048'?9/16:16/9)
 }
});

test('Every baked fixture and lighting volume decompresses to its expected dimensions',()=>{
 const bytes=readFileSync('seasons/assets/irradiance.bin');
 const n=lightSlots.length;
 assert.equal(bytes.toString('ascii',0,4),'CAUL');
 assert.equal(bytes.readUInt16LE(6),n);
 const offset=i=>bytes.readUInt32LE(40+4*i);
 assert.equal(offset(n+1),bytes.length);
 const results=new Set();
 for(let i=0;i<n+1;i++){
  const src=bytes.subarray(offset(i),offset(i+1));
  const out=Bun.gunzipSync(src);
  assert.equal(out.length,i<n?144*152*12*4:1024**2);
  if(i<n)results.add(Bun.hash(out));
  if(i===0||i===regularCount||i===n){
   const dst=new Uint8Array(out.length);
   gunzipSync(src,{out:dst});
   assert(Buffer.from(dst).equals(Buffer.from(out)))
  }
 }
 assert(results.size>regularCount*.75);
 console.log('Decoded',n,'slots with',results.size,'distinct diffuse fields')
});

test('Lamp shadow projection blocks a receiver under an awning and keeps the scan intact',()=>{
 const width=1024,bytes=new Uint8Array(width*width*2).fill(127);
 const plane={
  castShadow:true,userData:{},geometry:{
   boundingBox:{min:{x:-1,y:3,z:-1},max:{x:1,y:3,z:1}},
   attributes:{position:{array:[-1,3,-1,1,3,-1,1,3,1,-1,3,1]},tint:{array:Array(16).fill(6)}},
   index:{array:[0,1,2,0,2,3]}
  }
 };
 bakeLamps({image:{width,data:bytes}},{info:[[0,6,0,1,2]]},[plane]);
 const get=i=>bytes[2*i+1];
 const side=get(meta+4),base=(width-side)*width;
 const depth=(i,j)=>get(base+j*width+i);
 assert.equal(depth(Math.floor(side/2),Math.floor(side/2)),48);
 assert.equal(depth(side-3,side-3),255);
 assert.equal(get(0)*256+get(1),1);
 const list=(get(2)*256+get(3))*256+get(4);
 assert.ok(list>=records+lampLayout.stride);
 assert.equal(get(list)*256+get(list+1),0);
 assert.equal(get(records+8),128);
 assert.equal(get(records+9),2);
 for(let i=0;i<bytes.length;i+=2)if(bytes[i]!==127)throw Error('Scan was overwritten')
});
