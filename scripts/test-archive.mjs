// Run on a desktop browser with OPFS. This uses an isolated Playwright profile.
// Keep normal HTTP caching on so that network warmup isn't credited to OPFS.
import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {mkdir,writeFile} from 'node:fs/promises';
import {preview} from 'vite';
import {launchBrowser} from './browser.mjs';
import {archiveFile} from '../seasons/sceneStorage.mjs';

const gl=process.argv.includes('--gl'),short=process.argv.includes('--short');
const output=resolve('artifacts',gl?'archive-gl':'archive-gpu');
await mkdir(output,{recursive:true});
const browser=await launchBrowser();
const context=await browser.newContext({viewport:{width:1120,height:692}});
const page=await context.newPage();
const server=await preview({configFile:false,build:{outDir:resolve('dist')},preview:{host:'127.0.0.1',port:0,open:false}});
const base=server.resolvedUrls.local[0];
const entry=base+'?device=desktop&light=8'+(gl?'&renderer=webgl':'')+'#39';
const errors=[],runs=[];
page.on('pageerror',e=>{console.warn(e);errors.push(e.message)});
page.on('console',m=>{if(m.type()==='error')console.warn(m.text().slice(0,195))});
page.on('request',r=>{if(r.url().startsWith('http')&&!r.url().startsWith(base))errors.push(r.url())});
await page.addInitScript(()=>{
 const m=window.stats={bytes:0,count:0,triangles:0,stamp:0};
 const now=()=>Math.round(performance.now());
 window.Worker=class extends Worker{
  constructor(url,opts){
   super(url,opts);
   if(!String(url).includes('geometry-worker'))return;
   const at=now();
   this.addEventListener('message',({data})=>{
    if(data.error)console.error('Worker: '+data.error);
    if(data.meshes)for(const mesh of data.meshes){
     m.count++;
     const sample=v=>{
      m.bytes+=v.byteLength;
      const u=new Uint8Array(v.buffer,v.byteOffset,v.byteLength);
      for(let j=0;j<u.length;j+=1837)m.stamp=(Math.imul(31,m.stamp)+u[j])>>>0
     };
     for(const k of ['position','normal','color','uv'])sample(mesh[k]);
     for(const c of mesh.cells){sample(c.index);m.triangles+=c.index.length/3}
    }
    if(data.result){
     m.geometry=now()-at;
     m.archive=data.archive?.status||'off';m.disk=data.archive?.bytes||0
    }
   })
  }
 };
 new MutationObserver(()=>{
  if(document.querySelector('#loader')?.hidden)m.ready??=now()
 }).observe(document,{subtree:true,attributes:true,attributeFilter:['hidden']})
});
const state=()=>page.locator('#view').getAttribute('data-archive');
async function run(name){
 if(!runs.length)await page.goto(entry,{waitUntil:'domcontentloaded'});
 else await page.reload({waitUntil:'domcontentloaded'});
 await page.waitForSelector('#loader[hidden]',{state:'attached',timeout:120000});
 await page.waitForFunction(()=>document.querySelector('#view')?.dataset.light==='ready',null,{timeout:60000});
 const row=await page.evaluate(()=>({...stats,memory:navigator.deviceMemory,renderer:document.getElementById('rendererName')?.textContent}));
 console.log(name,JSON.stringify(row),'state',await state());
 await page.screenshot({path:resolve(output,name+'.png')});
 assert(row.count>80&&row.bytes>100000000);
 if(runs.length)for(const k of ['bytes','count','triangles','stamp'])assert.equal(row[k],runs[0][k],k);
 runs.push({name,...row});
 await writeFile(resolve(output,'timing.json'),JSON.stringify(runs,null,2));
 return row
}
async function open(){
 await page.click('#qualityToggle');
 await page.waitForSelector('#storeButton:visible',{timeout:7500})
}
async function exists(){
 return page.evaluate(async name=>{
  try{await (await navigator.storage.getDirectory()).getFileHandle(name);return true}
  catch(e){if(e.name!=='NotFoundError')throw e;return false}
 },archiveFile)
}
// Two tabs share the same private browser profile and OPFS. A losing writer
// must not wait for the winner's lock and then erase the winner's file.
async function competingTab(){
 const peer=await context.newPage();
 try{
  await peer.goto(base+'?map=1',{waitUntil:'domcontentloaded'});
  await peer.evaluate(name=>new Promise((resolve,reject)=>{
   window.ownership=navigator.locks.request(name,async()=>{
    const root=await navigator.storage.getDirectory();
    const writer=await (await root.getFileHandle(name,{create:true})).createWritable();
    await writer.write('owned by the other tab');await writer.close();
    const waiting=new Promise(done=>{window.releaseArchive=done});
    resolve();await waiting
   });
   window.ownership.catch(reject)
  }),archiveFile);
  await open();await page.click('#storeButton');
  await page.waitForFunction(()=>document.getElementById('storeState').textContent.includes('未能完成预存'));
  assert.equal(await state(),'off');
  await peer.evaluate(async name=>{
   window.releaseArchive();await window.ownership;
   const root=await navigator.storage.getDirectory();
   const file=await (await root.getFileHandle(name)).getFile();
   if(await file.text()!=='owned by the other tab')throw Error('Competing tab changed archive');
   await root.removeEntry(name)
  },archiveFile);
  assert.equal(await exists(),false);
  await page.keyboard.press('Escape');
  console.log('Competing tab kept its archive and released its lock')
 }finally{await peer.close()}
}
async function fill(){
 await open();
 await page.click('#storeButton');
 await page.waitForFunction(()=>document.querySelector('#view').dataset.archive==='writing');
 const at=Date.now();
 await page.waitForFunction(()=>document.querySelector('#view').dataset.archive!=='writing',null,{timeout:200000});
 console.log('saved in',Date.now()-at,await page.textContent('#storeState'));
 assert.equal(await state(),'saved');assert(await exists());
 await page.screenshot({path:resolve(output,'storage.png')})
}
try{
 await run('cold');
 assert.equal(await exists(),false);
 await run('warm');
 if(!short){
  await competingTab();
  await open();await page.click('#storeButton');
  await page.waitForFunction(()=>document.querySelector('#storeState').textContent.includes('已压缩'));
  await page.click('#storeButton');
  await page.waitForFunction(()=>document.querySelector('#view').dataset.archive!=='writing');
  assert.equal(await state(),'off',await page.textContent('#storeState'));
  assert.equal(await exists(),false);
  await page.keyboard.press('Escape');console.log('cancel cleared')
 }
 await fill();
 assert.equal((await run('read')).archive,'hit');
 if(!short){
  assert.equal((await run('repeat')).archive,'hit');
  await page.evaluate(async name=>{
   const f=await (await navigator.storage.getDirectory()).getFileHandle(name);
   const output=await f.createWritable({keepExistingData:true});
   await output.write({type:'write',position:13,data:new Uint8Array(420)});
   await output.close()
  },archiveFile);
  assert.equal((await run('damaged')).archive,'invalid');
  assert.equal(await exists(),false);
  await fill()
 }
 if(await state()==='hit')await open();
 await page.click('#storeButton');
 await page.waitForFunction(()=>document.querySelector('#view').dataset.archive==='off');
 assert.equal(await exists(),false);
 assert.deepEqual(errors,[]);
 console.log('Archive verified and cleared')
}finally{await context.close();await browser.close();server.httpServer.closeAllConnections?.();await server.close()}
