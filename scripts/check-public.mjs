import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {basename} from 'node:path';
import {runInNewContext} from 'node:vm';
import {readManifest,targets} from './asset-lib.mjs';
import {runtimeURLs} from './runtime-files.mjs';

const index=JSON.parse(readFileSync('assets/runtime.json','utf8'));
const urls=runtimeURLs(readManifest(),index);
const files=readdirSync('dist/assets');
assert.deepEqual(readdirSync('dist').sort(),['assets','index.html']);
assert(files.every(f=>/\.(js|css)$/.test(f)));
// The page posts as soon as it creates the worker. Its bootstrap must
// install the handler synchronously, even with no network or mesh data.
const worker=files.find(f=>/^geometry-worker-.*\.js$/.test(f));
assert(worker,'Missing geometry worker');
for(const chunk of ['roads','shield','three-core','three-webgpu','three-webgl']){
 assert(files.some(f=>f.startsWith(chunk+'-')&&f.endsWith('.js')),'Missing separate chunk: '+chunk)
}
const self={};
runInNewContext(readFileSync('dist/assets/'+worker,'utf8'),{self},{filename:worker});
assert.equal(typeof self.onmessage,'function','Geometry worker must accept the first message immediately');
const code=files.map(f=>readFileSync('dist/assets/'+f,'utf8')).join('\n');
for(const [key,url] of Object.entries(urls)){
 if(key!==basename(targets.surfaces))assert(code.includes(url),'缺少资源 '+key)
}
assert(!/private\.blob\.vercel-storage|vercel_blob_rw_|github\.com\/[^\s]+\/releases\/download|[A-Za-z0-9+/]{50000}/.test(code));
console.log('Verified code-only deploy and',Object.keys(urls).length-1,'public Blob references')
