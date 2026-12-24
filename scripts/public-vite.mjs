import {readFileSync} from 'node:fs';
import {resolve,dirname,basename} from 'node:path';
import {root,targets,readManifest} from './asset-lib.mjs';
import {runtimeURLs,lights,runtimeBank} from './runtime-files.mjs';

// In blob mode these imports resolve before Vite can read local binaries or
// the generated offline meshes. No download or bake runs during deployment.
export function publicRuntime(){
 const doc=readManifest();
 const index=JSON.parse(readFileSync(resolve(root,'assets/runtime.json'),'utf8'));
 const urls=runtimeURLs(doc,index);
 const {tatami,textures,bark,preview}=runtimeBank(index);
 const modules=new Map();
 const add=(file,src)=>modules.set(resolve(root,file),src);
 const value=name=>JSON.stringify(urls[name]);
 for(const file of ['seasons/assets/starter.bin',targets.skyDay,targets.skySunset])
  add(file,'export default '+value(basename(file)));
 add('seasons/assets/streams.mjs',
  'export const barkFiles='+JSON.stringify(bark.map(f=>urls[f]))+',barkPreview='+(preview?value(preview):'null')+',tatami='+tatami+';'+
  'export const lightFiles='+JSON.stringify(lights.map(f=>urls[f]))+';'+
  'export const textures='+JSON.stringify(textures.map(f=>urls[f]))+';');
 const loader=JSON.stringify(resolve(root,'seasons/public-mesh.mjs').replaceAll('\\','/'));
 const load=id=>'import {loadMesh} from '+loader+';const data=await loadMesh('+
  value(basename(targets[id]))+','+JSON.stringify(index.inputs[id])+');';
 add(targets.roadMesh,load('roadMesh')+
  'export const chunks=data;export const omitted=new Set('+readFileSync(resolve(root,'grade/roadCutouts.json'),'utf8')+');');
 add(targets.insignia,load('insignia')+'export const {xy,triangles}=data;');
 return {
  name:'campus-public-blob',
  enforce:/** @type {const} */ ('pre'),
  resolveId(source,importer){
   if(!importer||!source.startsWith('.'))return;
   const file=resolve(dirname(importer),source);
   if(modules.has(file))return '\0campus:'+file
  },
  load(id){
   if(id.startsWith('\0campus:'))return modules.get(id.slice(8))
  },
  generateBundle(_,output){
   for(const name of Object.keys(output))
    if(!/\.(js|css|html)$/.test(name))throw Error('部署中不应包含二进制文件 '+name)
  }
 }
}
