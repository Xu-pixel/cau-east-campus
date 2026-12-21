import {scans,targets,downloadURL,publicOrigin} from './asset-lib.mjs';
import {basename} from 'node:path';
import {lightSlots} from '../seasons/lightSlots.mjs';
import {atlasInputs,surfaceFiles,barkFiles} from './atlas-files.mjs';

export const lights=lightSlots.map((_,i)=>'gi'+String(i).padStart(3,'0')+'.bin');
const originals=scans.map(id=>id+'.jpg');
const shared=[basename(targets.asphalt),'lamps1024.bin'];
// The verified index switches the preview, full textures and decoder together.
// Until the bot publishes the new index a deployment keeps its previous set.
export function runtimeBank(index){
 const tatami=Object.hasOwn(index,'tatami');
 const inputs=tatami?atlasInputs(index.tatami):[];
 const scansUsed=tatami?originals.slice(9):originals;
 return {tatami,inputs,bark:tatami?barkFiles:[],preview:tatami?'bark-start.bin':null,
  textures:[...(tatami?surfaceFiles:[]),...scansUsed,...shared],
  derived:['starter.bin',...scansUsed,'lamps1024.bin',...(tatami?['bark-start.bin']:[]),...lights]}
}
const allowed=new Set([...runtimeBank({}).derived,'bark-start.bin']);
export function streamPath(file,hash){
 if(!allowed.has(file)||!/^[a-f0-9]{64}$/.test(hash))throw Error('未登记的运行文件 '+file);
 return 'stream/'+hash+'/'+file
}
export function runtimeURLs(doc,index){
 const urls={};
 for(const a of doc.assets){
  if(index.inputs[a.id]!==a.sha256)throw Error('运行素材与索引版本不一致 '+a.id);
  urls[basename(targets[a.id])]=downloadURL(a)
 }
 const {inputs,derived}=runtimeBank(index);
 for(const a of inputs)urls[a.file]=a.url;
 for(const file of derived){
  const hash=index.files[file];
  urls[file]=publicOrigin+'/'+streamPath(file,hash)
 }
 return urls
}
