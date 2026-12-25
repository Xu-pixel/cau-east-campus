import {test} from 'bun:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {lampLayout,meta,records,checkLampMap,lampShader} from '../seasons/lampLayout.mjs';
import {bakeLamps,streetFixtures,prepareLampMap} from '../seasons/lampField.mjs';
import {lampsGLSL} from '../seasons/webgl/lamps.mjs';
import {releaseLayout} from './release-layout.mjs';

const {grid,cell,bucket,stride,coord,vertical,width,minSide,maxSide,reach}=lampLayout;

// Read back the real binary ABI. Independent of the producer's cell loops.
function snapshot(info){
 const data=new Uint8Array(width*width*2);
 const map={image:{width,height:width,data}};
 const count=bakeLamps(map,{info},[]);
 assert.equal(checkLampMap(map),map);
 const get=i=>data[2*i+1],word=i=>get(i)*256+get(i+1),triple=i=>word(i)*256+get(i+2);
 assert.equal(word(meta+5),count);
 const side=get(meta+4),end=triple(meta+7);
 assert(side>=minSide&&side<=maxSide);
 const origins=new Set();
 const lights=Array.from({length:count},(_,i)=>{
  const q=records+i*stride,x=(triple(q)-8388608)/coord,z=(triple(q+3)-8388608)/coord,y=word(q+6)/vertical;
  const u=get(q+10)*side,v=width-(get(q+11)+1)*side;
  assert(u+side<=width&&v+side<=width&&v*width>=end);
  assert(!origins.has(v*width+u));
  origins.add(v*width+u);
  return [x,y,z]
 });
 function lookup(x,z){
  const i=Math.floor(x/cell)&(grid-1),j=Math.floor(z/cell)&(grid-1);
  const addr=(i+j*grid)*bucket,n=word(addr),start=triple(addr+2);
  assert(!n||(start>=records+count*stride&&start+2*n<=end));
  return Array.from({length:n},(_,k)=>word(start+2*k))
 }
 return {lights,lookup,map,side}
}

test('full campus: all lamp centres and lit cell edges are indexed, west and south included',()=>{
 const {info}=releaseLayout,rows=streetFixtures({info});
 assert.deepEqual(rows,info.filter(([,y,,p])=>y>3.1&&p>.48));
 assert(rows.some(([x])=>x< -400)&&rows.some(([,,z])=>z>400));
 const {lights,lookup,side}=snapshot(info);
 assert.equal(lights.length,rows.length);
 // The original 163 fixtures fit at the previous 71 px quality. Additional
 // fixtures can legitimately trade resolution for more tiles.
 assert((rows.length<=163?side:snapshot(rows.slice(0,163)).side)>=71);
 for(const [i,[x,y,z]] of lights.entries()){
  const [u,v,w]=rows[i];
  assert(Math.abs(x-u)<=.5/coord&&Math.abs(z-w)<=.5/coord&&Math.abs(y-v)<=.5/vertical);
  assert(lookup(x,z).includes(i));
  for(let angle=0;angle<Math.PI*2;angle+=Math.PI/12){
   const dx=(reach-.001)*Math.cos(angle),dz=(reach-.001)*Math.sin(angle);
   assert(lookup(x+dx,z+dz).includes(i),'receiver gap at '+[x,z,i])
  }
 }
});

test('more than 255 candidates in a cell and IDs across a full grid period survive',()=>{
 const info=Array.from({length:300},(_,i)=>[-520+i*.0001,5.5,419,.91]);
 info.push([info[0][0]+grid*cell,7,419,1.12]);
 const {lookup,lights,side}=snapshot(info);
 const list=lookup(-520,419);
 assert.equal(list.length,info.length);
 assert.deepEqual(list,info.map((_,i)=>i));
 assert(side<maxSide);
 const far=lights[list.at(-1)];
 assert.equal(far[0]+520,grid*cell);
 // The shader's world-distance test rejects the colliding hash entry.
 assert(Math.hypot(far[0]+520,far[2]-419)>reach)
});

test('invalid maps cannot be interpreted as new-format light lists',()=>{
 const {map}=snapshot([[0,7,0,1]]);
 map.image.data[2*(meta+3)+1]=0;
 assert.throws(()=>checkLampMap(map),/版本/);
 assert.throws(()=>snapshot([[NaN,7,0,1]]),/坐标/);
 assert.throws(()=>snapshot(Array.from({length:17000},()=>[5,5,7,.98])),/不足/)
});

test('WGSL and GLSL use the shared lamp layout without additional samplers',()=>{
 const wgsl=lampShader(readFileSync('seasons/lamps.wgsl','utf8'));
 for(const shader of [lampsGLSL,wgsl]){
  assert(!shader.includes('LAMP_'));
  assert(shader.includes(String(records)));
  assert(shader.includes('lampTriple'));
  assert(!shader.includes('sampler2D'))
 }
});

test('a legacy public lamp grid is regenerated once without changing asphalt',()=>{
 const legacy=red=>{
  const bytes=new Uint8Array(width*width*2);
  for(let i=0;i<bytes.length;i+=2)bytes[i]=red;
  return {image:{width,height:width,data:bytes}}
 };
 const data={info:[[-516,5.1,410,.8]]};
 const preview=legacy(74);
 prepareLampMap(preview,data,[]);
 assert.strictEqual(checkLampMap(preview),preview);
 assert.equal(preview.image.data[2*(meta+6)+1],1);
 assert.equal(preview.image.data[2*meta],74);
 const detail=legacy(129);
 // No model access is needed for a detailed texture or current-format load.
 prepareLampMap(detail,null,null,preview);
 assert.strictEqual(prepareLampMap(detail,null,null),detail);
 const src=preview.image.data,dst=detail.image.data;
 for(let i=0;i<dst.length;i+=2)
  if(dst[i]!==129||dst[i+1]!==src[i+1])assert.fail('mixed material planes at byte '+i);
 const wrong=legacy(0);wrong.image.height=16;
 assert.throws(()=>prepareLampMap(wrong,data,[]),/尺寸/)
});
