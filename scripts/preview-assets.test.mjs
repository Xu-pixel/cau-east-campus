import {test} from 'bun:test';
import assert from 'node:assert/strict';
import {extname} from 'node:path';
import {candidate,readManifest} from './asset-lib.mjs';
import {checkInput} from './intake.mjs';
import {assetLayout} from './preview-assets.mjs';

// A constant, run-length encoded Radiance image. Keep all proposals in memory.
function sky(width,height){
 const header=Buffer.from('#?RADIANCE\nFORMAT=32-bit_rle_rgbe\n\n-Y '+height+' +X '+width+'\n');
 const line=[2,2,width>>8,width&255];
 for(const value of [142,155,178,129]){
  for(let left=width;left>0;left-=127)line.push(128+Math.min(127,left),value)
 }
 return Buffer.concat([header,Buffer.alloc(line.length*height,Buffer.from(line))])
}

test('preview JPG and HDR names match the checked pins without changing normal or Blob builds',async()=>{
 const manifest=readManifest(),original=structuredClone(manifest);
 const jpg=await new Bun.Image(Bun.file('docs/reference/east-campus-plan.png')).resize(1024,1024,{fit:'fill'}).jpeg().bytes();
 const proposed=[],sources={asphalt:Buffer.from(jpg),skyDay:sky(2048,1024),skySunset:sky(1024,512)};
 for(const [id,source] of Object.entries(sources)){
  const old=manifest.assets.find(a=>a.id===id);
  const version=Number(old.version.split('.')[0])+1;
  const a=candidate(old,id+'-v'+version+'.0.0'+extname(old.file),source);
  await checkInput(a,source);
  proposed.push({a})
 }
 const read=()=>proposed;
 const preview=assetLayout(manifest,{preview:true,read});
 const ordinary=assetLayout(manifest,{preview:false,read});
 const blob=assetLayout(manifest,{mode:'blob',preview:true,read});
 assert.deepEqual(ordinary.inputs,original.assets);
 assert.deepEqual(blob.inputs,original.assets);
 assert.deepEqual(manifest,original);
 for(const {a} of proposed){
  const source=sources[a.id];
  assert.equal(preview.inputs.find(pin=>pin.id===a.id),a);
  assert.equal(preview.fileName({source}),'assets/'+a.id.toLowerCase()+'-'+a.sha256.slice(0,12)+extname(a.file));
  assert.equal(ordinary.fileName({source}),'assets/[name]-[hash][extname]');
  assert.equal(blob.fileName({source}),ordinary.fileName({source}))
 }
 assert.deepEqual(preview.inputs.filter(a=>a.file.endsWith('.bin')),original.assets.filter(a=>a.file.endsWith('.bin')))
});
