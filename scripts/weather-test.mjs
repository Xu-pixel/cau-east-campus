import {build} from '../grade/site.mjs';import {fallenLeaves,useFields,roadInlets} from '../seasons/wear.mjs';
import assert from 'node:assert/strict';
const use=useFields();
const d=build({emit:use.collect});
const w=1792,h=2048,rgba=new Uint8Array(w*h*4);
use.inlets.push(...roadInlets(d,use.markings,()=>{}));
console.log('inlets',use.inlets.length,use.inlets.slice(0,2));assert(use.inlets.length>2&&use.markings.length>100&&use.inlets.some(([x,z])=>z===11.18&&x>73.58&&x<73.63));
console.time('map');
console.log(use.bake(d,rgba,w,h));
console.timeEnd('map');
console.log('terrain',d.surface.triangles,d.surface.missing.length);assert.equal(d.surface.missing.length,0);
console.time('leaves');
let plaza=0,paving=0,road=0;
const count=fallenLeaves(d,use.edges,b=>{
 const p=b.position;
 for(let i=0;i<p.length;i+=3){
  assert(Number.isFinite(p[i]+p[i+1]+p[i+2]));
  if(i%57===0){const x=p[i],z=p[i+2];
   if(x>-45&&x<56&&z>-130&&z<48)plaza++;
   if(d.surface.material(x,z)===14)road++;else paving++;
   assert(Math.abs(x)>7.7||Math.abs(z)>9.7);
   assert(!(x>160.5&&x<174.6&&z>31.18&&z<45.94));
  }
 }
 assert(b.index.length>0);
 for(const i of b.index)assert(i*3<p.length);
});
console.timeEnd('leaves');console.log({count,plaza,paving,road});assert(count>500&&plaza>300&&road>50);
function at(x,z){
 const px=Math.round(283+(x+184)*3.5-.5),py=Math.round(535+(z+164)*3.22-.5);
 return Array.from(rgba.slice(4*(px+py*w)+2,4*(px+py*w)+4))
}
console.log('tree',at(74.5255,-8.697),'road axes',at(70.65,10),at(72.965,10),at(73.73,10),'footpath',at(1,-28),'lawn',at(21,39));
assert(at(74.5255,-8.697)[0]>220);assert(at(1,-28)[1]>100);
