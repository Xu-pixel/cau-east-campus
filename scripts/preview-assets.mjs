import {extname} from 'node:path';
import {sha256} from './asset-lib.mjs';
import {declarations} from './intake.mjs';

// The PR build and its verifier must use the same pins. Production Blob
// releases always use the published manifest, even on a preview runner.
export function assetLayout(manifest,{mode='production',preview=process.env.CAU_PREVIEW_ASSETS==='1',read=declarations}={}){
 const proposals=preview&&mode!=='blob'?read(manifest):[];
 const inputs=manifest.assets.map(pin=>proposals.find(row=>row.a.id===pin.id)?.a??pin);
 function fileName({source}){
  const hash=sha256(source);
  const pin=inputs.find(a=>a.sha256===hash);
  return pin?'assets/'+pin.id.toLowerCase()+'-'+hash.slice(0,12)+extname(pin.file)
   :'assets/[name]-[hash][extname]'
 }
 return {inputs,fileName}
}
