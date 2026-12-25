import {test} from 'bun:test';
import assert from 'node:assert/strict';
import {build,K} from '../grade/site.mjs';
import {partitionMesh} from '../grade/partition.mjs';
import {facadePlan} from '../grade/facadeGrammar.mjs';
import {labelSlots} from '../seasons/labels.mjs';

const blocks=[],bad=[];
function emit(batch){
 if(!batch.name.startsWith('25 校园/单栋@'))return;
 const {position:p,color,index}=batch;
 // The additional, hand-built side walls in westFronts share five
 // of the names. Measure only blocks with the K.city window shader.
 if(!color.some((k,i)=>i%4===3&&k===K.city))return;
 blocks.push({name:batch.name,vertices:p.length/3,cells:partitionMesh(batch).cells.length});
 for(let i=0;i<index.length;i+=3){
  const a=3*index[i],b=3*index[i+1],c=3*index[i+2];
  const x=p[b]-p[a],y=p[b+1]-p[a+1],z=p[b+2]-p[a+2];
  const u=p[c]-p[a],v=p[c+1]-p[a+1],w=p[c+2]-p[a+2];
  const area=Math.hypot(y*w-z*v,z*u-x*w,x*v-y*u)*.5;
  if(!Number.isFinite(area)||area<1e-7)bad.push([batch.name,i])
 }
}
const data=build({webLOD:true,filteredJoints:true,emit});

test('each procedural block stays in a single geometry batch and spatial cell',()=>{
 assert.deepEqual(bad,[]);
 assert.equal(blocks.length,77);
 assert.equal(new Set(blocks.map(b=>b.name)).size,77);
 assert(blocks.every(b=>b.cells===1&&b.vertices<8000));
 assert(blocks.reduce((n,b)=>n+b.vertices,0)<106000);
 assert.deepEqual(data.surface.missing,[])
});

test('all four address placements use the same eleven glyphs and real map numbers',()=>{
 const slots=labelSlots(data.signs),glyphs=new Map(),byNumber=new Map();
 const names=new Set(data.layout.pins.map(p=>p[0]));
 let digits='';
 for(const [i,s] of data.signs.entries()){
  if(s.text==='八号楼'){
   assert.equal(s.dir,'s');byNumber.set(8,new Set(['s']));continue
  }
  if(s.style!=='housing'&&s.style!=='gable')continue;
  assert.equal(slots[i].dw,96*s.text.length);
  if(glyphs.has(s.text))assert.equal(glyphs.get(s.text),slots[i]);
  glyphs.set(s.text,slots[i]);
  if(s.text!=='号楼'){digits+=s.text;continue}
  const n=Number(digits);digits='';
  assert(names.has(n===8?'八号楼':n+'号楼'));
  const directions=byNumber.get(n)??new Set();
  assert(!directions.has(s.dir),'duplicate '+n+' on '+s.dir);
  directions.add(s.dir);byNumber.set(n,directions)
 }
 assert.equal(digits,'');
 assert.equal(glyphs.size,11);
 for(let n=8;n<=40;n++)assert.deepEqual(byNumber.get(n),new Set('sewn'),n+'号楼');
 for(const n of [5,6,7])assert.deepEqual(byNumber.get(n),new Set(['s']));
 assert(slots.every(s=>s.row+s.dh<=4096&&s.col+s.dw<=4096))
});

test('door rotation follows the world bay grid and leaves previously surveyed faces alone',()=>{
 for(const front of 'nsew'){
  const [b]=facadePlan([{bounds:[-348,-220,-309,-190],floors:6,type:'residence',number:26,front,clad:'e'}]);
  assert.equal(b.faces.filter(f=>f.reserved).map(f=>f.dir).join(''),'e');
  const entries=b.faces.flatMap(f=>f.ranges.filter(r=>r.door!=null).map(r=>[f,r]));
  assert.equal(entries.length,1);
  const [[f,r]]=entries;
  assert.equal(front,f.dir);
  if(!f.reserved)assert(r.openings.includes(r.door));
  assert(r.door-r.l>2&&r.r-r.door>2)
 }
});

test('stepped northern wings share a level roof, no internal faces and one entry',()=>{
 const row=Array.from({length:4},(_,i)=>({
  bounds:[-320+i*11,-678-i*4,-309+i*11,-666-i*4],floors:6,
  type:'residence',number:31,wing:i,front:i===1?'n':null
 }));
 const blocks=facadePlan(row);
 const faces=blocks.flatMap(b=>b.faces);
 assert.equal(faces.filter(f=>f.entry).length,1);
 assert.equal(faces.filter(f=>f.label).length,4);
 assert(blocks.every(b=>Math.abs(b.level+b.rise-blocks[1].level)<1e-7));
 for(let i=0;i<3;i++){
  const east=blocks[i].faces.find(f=>f.dir==='e'),west=blocks[i+1].faces.find(f=>f.dir==='w');
  assert.equal(east.ranges.length,1);assert.equal(west.ranges.length,1);
  assert(east.ranges[0].r-east.ranges[0].l<4.2);
  assert(west.ranges[0].r-west.ranges[0].l<4.2);
  assert(!east.covered.length&&!west.covered.length)
 }
});
