import {test} from 'bun:test';
import assert from 'node:assert/strict';
import {K} from '../grade/site.mjs';
import {grove} from '../grade/trees.mjs';
import {treeForm} from '../grade/treeForms.mjs';
import {atlasFrames,leafTypes} from '../grade/leafShapes.mjs';
import {shootIndex,twigTemplate} from '../seasons/leaf-template.mjs';
import {displaceBark} from '../seasons/bark.mjs';

function batch(...plants){
 const out=[];
 grove({plants,K,emit:b=>out.push(b),tone:(c,f)=>[16,8,0].reduce((v,i)=>v+(Math.min(255,Math.round((c>>i&255)*f))<<i),0)});
 return out
}
const avenue=[40.54,54.94,11.2,3.83,0];

test('site coordinates distinguish avenues, trained trees and evergreen beds',()=>{
 for(const [x,z,id,species] of [[-45.53,343,2,'ginkgo'],[63.9,-113,0,'pagoda'],
  [-157.39,-4.83,0,'tulip'],[74.5,1,0,'plane'],[-151,-87,5,'pine'],[191,294,4,'cedar']]){
  assert.equal(treeForm([x,z,11,3,id]).species,species)
 }
 const a=treeForm(avenue),b=treeForm([51.7,54.94,11.2,3.83,0]);
 assert(a.fork>2&&a.fork<2.7);
 assert.notEqual(a.profile(1),b.profile(1));
 assert.notEqual(a.phase,b.phase);
 const original=batch(avenue)[0];
 const next=batch([-75,300,10,3,1],avenue).find(m=>m.name===original.name);
 assert.deepEqual(original.position,next.position)
});

test('one shared bark skeleton, distinct dormant shoots, evergreen foliage and valid LOD ranges',()=>{
 const meshes=batch(avenue,[22,11,9,2,1],[22,13,9,2,4]);
 const types=b=>new Set(b.color.filter((v,i)=>i%4===3));
 const wood=meshes.filter(m=>m.name.includes('枝干_'));
 assert(wood.length>0);
 for(const m of meshes){
  const codes=types(m);
  assert(m.position.every(Number.isFinite));
  assert(m.index.every(i=>3*i<m.position.length));
  assert(m.farCount<=m.lodCount&&m.lodCount<=m.index.length);
  if(m.name.includes('枝干_'))assert(!codes.has(K.leaf)&&!codes.has(K.twig)&&!codes.has(K.needles));
  else if(m.name.includes('常绿_'))assert.deepEqual(codes,new Set([K.needles]));
  else if(m.name.startsWith('23 '))assert(codes.has(K.twig)&&!codes.has(K.furrow));
  else assert(codes.has(K.leaf)||codes.has(K.ginkgo))
 }
 // A transported ring can be tilted. Select it by the duplicated UV seam
 // and measure radii around its own centre, independent of trunk lean.
 const {position:p,uv}=wood[0];
 const ring=[];
 for(let i=0;i<uv.length;i+=2){
  const k=i*3/2;
  if(uv[i]===0&&p[k+1]>.55&&p[k+1]<.9||ring.length){
   if(uv[i]===255)break;
   ring.push(p.slice(k,k+3))
  }
 }
 assert(ring.length>15);
 const centre=[0,1,2].map(j=>ring.reduce((sum,v)=>sum+v[j],0)/ring.length);
 const radii=ring.map(v=>Math.hypot(...v.map((c,i)=>c-centre[i])));
 assert(Math.max(...radii)-Math.min(...radii)>.01)
});

test('atlas gutters select the correct near species even for mirrored branches',()=>{
 for(const [family,[u,v,w]] of atlasFrames.entries()){
  const t=twigTemplate(leafTypes[family],1),index=shootIndex();
  assert(t.leaves>0&&t.index.every(i=>3*i<t.position.length));
  for(const values of [t.position,t.normal,t.bend,t.uv])assert(values.every(Number.isFinite));
  const kind=family===4?K.needles:family===1?K.ginkgo:K.leaf;
  index.collect({name:family===4?'14 树木/常绿_0':'14 树木/树阵 0',
    position:[0,2,0,1,2,0,1,3,0,0,3,0],uv:[u+w,v,u,v,u,v+126,u+w,v+126],
    color:Array(4).fill([104,130,78,kind]).flat()});
  index.seal();
  const got=[];
  index.visit({x:0,y:1,z:0},6,(row,i)=>got.push(Math.floor(row[i+7]/2)));
  assert.deepEqual(got,[family])
 }
});

test('bark displacement is periodic, uses the selected height layer and leaves twigs fixed',()=>{
 const width=4,data=new Uint8Array(width*width*4*8);
 for(let i=0;i<16;i++)data[6*64+i*4]=176+4*i;
 const b={name:'14 树木/枝干_0',position:new Float32Array(9),normal:[127,0,0,127,0,0,127,0,0],
  uv:[0,128,255,128,0,0],color:Array(3).fill([10,50,99,K.furrow]).flat()};
 displaceBark(b,K,{data,width});
 assert(b.position[0]>0&&b.position[0]<.014);
 assert.equal(b.position[0],b.position[3]);assert.equal(b.position[6],0)
});
