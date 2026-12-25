import {test} from 'bun:test';
import assert from 'node:assert/strict';
import {releaseLayout} from './release-layout.mjs';
import {labelSlots} from '../seasons/labels.mjs';

test('number plates face the approach lane and reuse a small set of glyphs',()=>{
 const {signs,layout}=releaseLayout;
 const slots=labelSlots(signs);
 assert(Math.max(...slots.map(s=>s.row+s.dh))<=4096);
 const labels=signs.filter(s=>s.style==='housing');
 const digits=new Set(labels.map(s=>s.text));
 assert(digits.size<=11);
 const plates=new Set(slots.filter((_,i)=>signs[i].style==='housing'));
 assert.equal(plates.size,digits.size);
 assert([...plates].reduce((n,p)=>n+p.dw,0)<=12*96);
 const expected=new Set(layout.pins.map(p=>p[0]).filter(n=>/^\d+号楼$/.test(n)&&
  +n.slice(0,-2)>=5&&+n.slice(0,-2)<=40));
 assert.equal(expected.size,35);
 let name='';
 for(const s of labels){
  name+=s.text;
  if(s.text!=='号楼')continue;
  assert(expected.delete(name),name);
  const [,,,x,z]=layout.pins.find(p=>p[0]===name);
  assert(s.dir==='w'?x<s.x:s.dir==='n'?z<s.z:z>s.z,name);
  name=''
 }
 assert.equal(name,'');
 assert.equal(expected.size,0)
},20000);
