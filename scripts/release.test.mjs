import {test} from 'bun:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {download,relayPath} from '../seasons/download.mjs';
import {readManifest,publicOrigin} from './asset-lib.mjs';
import {runtimeURLs} from './runtime-files.mjs';
import {fieldRoutes} from '../seasons/fieldRoutes.mjs';
import {campus,startsFor} from '../seasons/campus.mjs';

const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
const {rewrites}=JSON.parse(read('vercel.json'));

test('every seasonal input hashed by the light baker triggers both Blob publish filters',()=>{
 const workflow=read('.github/workflows/blob.yml');
 const inputs=read('scripts/bake-light.mjs').match(/'seasons\/[\w-]+\.mjs'/g);
 const filter=workflow.match(/git diff --quiet.*seasons\/\{([^}]+)\}\.mjs/);
 assert.ok(inputs?.length&&filter);
 const matches=new Set(filter[1].split(',').map(name=>"'seasons/"+name+".mjs'"));
 for(const path of inputs){
  assert.ok(workflow.includes('- '+path),'missing push path '+path);
  assert.ok(matches.has(path),'missing bake filter '+path)
 }
});

test('scene presets and the three deployed URL forms stay in sync',()=>{
 const app=read('seasons/app.mjs');
 const presets=app.match(/const starts=new Map\(\[([\s\S]*?)\]\);/)[1];
 assert(presets.includes('...field.starts'));
 const groups=presets.match(/\.\.\.startsFor\(\{([^}]+)\}\)/)[1].split(',').map(s=>s.split(':')[0].trim());
 const starts=startsFor(Object.fromEntries(groups.map(key=>[key,0])));
 const keys=[...starts,...fieldRoutes([]).starts].map(([key])=>key).sort();
 assert.deepEqual(keys,campus.entries.map(([key])=>key).sort());
 assert.equal(keys.length,new Set(keys).size);
 assert(keys.includes('market')&&keys.includes('snow')&&keys.includes('night'));
 const rules=rewrites.filter(({source})=>source.startsWith('/:scene('));
 assert.deepEqual(rules.map(r=>r.source.split(')')[1]).sort(),['','/','/index.html']);
 for(const {source,destination} of rules){
  assert.equal(destination,'/index.html');
  assert.deepEqual(source.match(/\(([^)]+)\)/)[1].split('|').sort(),keys);
 }
 assert(rewrites.some(r=>r.source==='/webgl.html'&&r.destination==='/index.html'));
});

test('only pinned public runtime paths get a same-origin retry',()=>{
 const index=JSON.parse(read('assets/runtime.json'));
 for(const url of Object.values(runtimeURLs(readManifest(),index))){
  const path=relayPath(url);
  assert(path,url);
  const [,,kind,version,file]=path.split('/');
  const rule=rewrites.find(r=>r.source.startsWith('/campus-assets/'+kind+'/'));
  assert.equal(rule.destination.replace(/:version|:hash/,version).replace(':file',file),url);
 }
 for(const path of ['/assets/sky.hdr','https://example.com/runtime/v1.0.0/sky.hdr',
  publicOrigin+'/runtime/v1.0.0/../x.bin',publicOrigin+'/stream/fake/sky.hdr',
  publicOrigin+'/runtime/v1.0.0/a.js',publicOrigin+'/runtime/v1.0.0/a.bin?redirect=1'])
  assert.equal(relayPath(path),undefined)
});

test('a partial stalled response retries once without mixing bytes or losing integrity',async()=>{
 const fetch=globalThis.fetch,attempts=[],url=publicOrigin+'/runtime/v1.0.0/road.bin';
 try{
  globalThis.fetch=async(input,{signal,integrity})=>{
   attempts.push([input,integrity]);
   if(input!==url)return new Response(new Uint8Array([3,4]));
   return new Response(new ReadableStream({
    start(reader){
     reader.enqueue(new Uint8Array([1]));
     signal.addEventListener('abort',()=>reader.error(Error('stalled')))
    }
   }))
  };
  assert.deepEqual(Array.from(await download(url,'high',600,null,'digest')),[3,4]);
  assert.deepEqual(attempts,[[url,'digest'],[relayPath(url),'digest']]);
  let tries=0;
  globalThis.fetch=async()=>{tries++;return new Response('missing',{status:404})};
  await assert.rejects(download(url),/404/);
  assert.equal(tries,1);
  tries=0;
  globalThis.fetch=async()=>{tries++;return new Response('offline',{status:502})};
  await assert.rejects(download(url),/502/);
  assert.equal(tries,2)
 }finally{globalThis.fetch=fetch}
});

test('a failed response releases its body before the same-origin retry',async()=>{
 const fetch=globalThis.fetch,url=publicOrigin+'/runtime/v1.0.0/road.bin';
 let first;
 try{
  globalThis.fetch=async(input,{signal})=>{
   if(input===url){
    first=signal;
    return new Response(new ReadableStream({}),{status:503})
   }
   assert.equal(input,relayPath(url));
   assert.equal(first.aborted,true);
   return new Response(Uint8Array.of(8))
  };
  assert.deepEqual([...await download(url)],[8])
 }finally{globalThis.fetch=fetch}
});

test('unresponsive headers on both the public URL and its relay end the download',async()=>{
 const previous={fetch:globalThis.fetch,setTimeout,clearTimeout};
 const url=publicOrigin+'/runtime/v1.0.0/road.bin',aborted=[],timers=new Set();
 try{
  globalThis.setTimeout=(fire,ms)=>{const t={fire,ms};timers.add(t);return t};
  globalThis.clearTimeout=t=>timers.delete(t);
  globalThis.fetch=(path,{signal})=>new Promise((resolve,reject)=>{
   signal.addEventListener('abort',()=>{aborted.push(path);reject(signal.reason)},{once:true});
   const first=[...timers].sort((a,b)=>a.ms-b.ms)[0];
   if(path===url)assert.equal(first.ms,8000);
   else assert.ok(first.ms>0&&first.ms<=35000);
   first.fire()
  });
  await assert.rejects(download(url,'high',35000),error=>error.name==='AbortError');
  assert.deepEqual(aborted,[url,relayPath(url)]);
  assert.equal(timers.size,0)
 }finally{Object.assign(globalThis,previous)}
});
