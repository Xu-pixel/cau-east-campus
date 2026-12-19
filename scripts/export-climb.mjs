// Export the same triangles as the campus, without baking time of day or shadows.
import * as T from 'three';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {mkdirSync,writeFileSync} from 'node:fs';
import {build,K} from '../grade/site.mjs';
import {altitude} from '../grade/relief.mjs';
import assert from 'node:assert/strict';
if(!globalThis.FileReader)globalThis.FileReader=class{
 readAsArrayBuffer(blob){blob.arrayBuffer().then(v=>{this.result=v;this.onloadend?.({target:this})})}
};
const group=new T.Group();
group.name='公三东南角攀岩墙';
const pivot=[166.5,altitude(166.5,39.77)-.371,39.77];
group.userData={campusOrigin:pivot,units:'m',source:'Photo-based approximation'};
const items=new Map(),materials=new Map();
function material(k){
 if(!materials.has(k)){
  const metal=k===K.metal||k===K.gripBolt;
  const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:metal?.42:k===K.rockPanel?.64:.74,metalness:metal?.63:0,emissive:k===K.light?0x645e4c:0});
  m.name=Object.keys(K).find(t=>K[t]===k)||String(k);materials.set(k,m);
 }
 return materials.get(k)
}
const linear=Array.from({length:256},(_,j)=>new T.Color().setRGB(j/255,0,0,T.SRGBColorSpace).r);
let tri=0;
build({emit:b=>{
 if(!b.name.includes('公三攀岩场'))return;
 const title=b.name.split(' · ').at(-1);
 if(!items.has(title)){let folder=new T.Group();folder.name=title;items.set(title,folder);group.add(folder)}
 const folder=items.get(title),byType=new Map();
 const {position:P,normal:N,color:C,index:I}=b;
 tri+=I.length/3;
 for(let i=0;i<I.length;i+=3){
  const k=C[4*I[i]+3];
  if(!byType.has(k))byType.set(k,{p:[],n:[],c:[],idx:[],seen:new Map()});
  const {p,n,c,idx,seen}=byType.get(k);
  for(const v of [I[i],I[i+1],I[i+2]]){
   if(!seen.has(v)){
    seen.set(v,p.length/3);
    for(let j=0;j<3;j++){p.push(P[v*3+j]-pivot[j]);n.push(N[v*3+j]/127);c.push(linear[C[v*4+j]])}
   }
   idx.push(seen.get(v))
  }
 }
 for(const [k,{p,n,c,idx}] of byType){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.normalizeNormals();
  g.setAttribute('color',new T.Float32BufferAttribute(c,3));
  g.setIndex(idx);
  const mesh=new T.Mesh(g,material(k));mesh.name=title+'_'+mesh.material.name+'_'+folder.children.length;
  folder.add(mesh)
 }
}});
const bytes=await new GLTFExporter().parseAsync(group,{binary:true});
const {scene}=await new GLTFLoader().parseAsync(bytes,'');
let checked=0;
scene.traverse(o=>{
 if(!o.isMesh)return;
 const g=o.geometry;
 assert(g.getAttribute('color').count===g.getAttribute('position').count);
 checked+=g.index.count/3
});
const size=new T.Box3().setFromObject(scene).getSize(new T.Vector3());
assert(checked===tri&&checked>100000&&size.y>15&&size.y<19);
if (!process.argv[2]) mkdirSync('artifacts',{recursive:true});
writeFileSync(process.argv[2]||'artifacts/攀岩墙.glb',new Uint8Array(bytes));
console.log('GLB verified',checked,'triangles,',items.size,'groups,',size.toArray(),'m,',bytes.byteLength,'bytes');
