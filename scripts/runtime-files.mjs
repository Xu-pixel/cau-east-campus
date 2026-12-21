import {scans,targets,runtimePath} from './asset-lib.mjs';
import {basename} from 'node:path';
import {lightSlots} from '../seasons/lightSlots.mjs';

export const publicOrigin='https://1cd8vgvgj7zn4exp.public.blob.vercel-storage.com';
export const publicURL=a=>publicOrigin+'/'+runtimePath(a);
export const lights=lightSlots.map((_,i)=>'gi'+String(i).padStart(3,'0')+'.bin');
export const textures=[...scans.map(id=>id+'.jpg'),basename(targets.asphalt),'lamps1024.bin'];
export const derived=['starter.bin',...textures.filter(f=>f!==basename(targets.asphalt)),...lights];
export function streamPath(file,hash){
 if(!derived.includes(file)||!/^[a-f0-9]{64}$/.test(hash))throw Error('未登记的运行文件 '+file);
 return 'stream/'+hash+'/'+file
}
export function runtimeURLs(doc,index){
 const urls={};
 for(const a of doc.assets){
  if(index.inputs[a.id]!==a.sha256)throw Error('运行素材与索引版本不一致 '+a.id);
  urls[basename(targets[a.id])]=publicURL(a)
 }
 for(const file of derived){
  const hash=index.files[file];
  urls[file]=publicOrigin+'/'+streamPath(file,hash)
 }
 return urls
}
