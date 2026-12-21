import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {basename} from 'node:path';
import {readManifest,targets} from './asset-lib.mjs';
import {runtimeURLs} from './runtime-files.mjs';

const index=JSON.parse(readFileSync('assets/runtime.json','utf8'));
const urls=runtimeURLs(readManifest(),index);
const files=readdirSync('dist/assets');
assert.deepEqual(readdirSync('dist').sort(),['assets','index.html']);
assert(files.every(f=>/\.(js|css)$/.test(f)));
const code=files.map(f=>readFileSync('dist/assets/'+f,'utf8')).join('\n');
for(const [key,url] of Object.entries(urls)){
 if(key!==basename(targets.surfaces))assert(code.includes(url),'缺少资源 '+key)
}
assert(!/private\.blob\.vercel-storage|vercel_blob_rw_|github\.com\/[^\s]+\/releases\/download|[A-Za-z0-9+/]{50000}/.test(code));
console.log('Verified code-only deploy and',Object.keys(urls).length-1,'public Blob references')
