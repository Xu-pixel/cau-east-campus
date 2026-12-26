import assert from 'node:assert/strict';
import {preview} from 'vite';
import {launchBrowser} from './browser.mjs';
import {publicOrigin,readManifest} from './asset-lib.mjs';
import {runtimeURLs,runtimeBank} from './runtime-files.mjs';
import {relayPath} from '../seasons/download.mjs';
import index from '../assets/runtime.json' with {type:'json'};

const urls=runtimeURLs(readManifest(),index);
const allowed=new Set(Object.values(urls));
const filename=key=>new URL(urls[key]).pathname.split('/').pop();
const relay=new Map(Array.from(allowed,url=>[relayPath(url),url]));
const server=process.argv[2]?null:await preview({preview:{host:'127.0.0.1',port:0,open:false}});
const origin=new URL(process.argv[2]||server.resolvedUrls.local[0]).origin;
const browser=await launchBrowser();
try{
 // A shared import must not make the device screen or map wait for a 3D mesh.
 const entry=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
 const early=[];
 try{
  await entry.route(/^https?:/,route=>{
   const url=new URL(route.request().url());
   if(url.origin===publicOrigin||relay.has(url.pathname)||/\/(?:three-|engine-|app-)|\.(bin|hdr|jpg)$/.test(url.pathname)){
    early.push(url.pathname);
    return route.abort()
   }
   return route.continue()
  });
  await entry.goto(origin+'/',{waitUntil:'domcontentloaded'});
  await entry.waitForSelector('[data-device="mobile"]');
  await entry.tap('#quickCampus');
  await entry.waitForFunction(()=>/\d+\s*米.*步行/.test(document.getElementById('aResult')?.textContent));
  await entry.tap('[data-back="devices"]');
  await entry.waitForSelector('[data-device="desktop"]');
  assert.deepEqual(early,[]);
  console.log('Device selection and walking map work without any Blob requests')
 }finally{await entry.close()}
 for(const query of ['/#125','/?renderer=webgl#photo-21']){
  const p=await browser.newPage({viewport:{width:980,height:550}});
  const errors=[],files=new Set(),unresolved=new Set();
  p.on('pageerror',e=>errors.push(e.message));
  p.on('response',res=>{
   const url=new URL(res.url());
   const source=url.origin===publicOrigin&&allowed.has(url.href)?url.href:
    url.origin===origin&&!url.search?relay.get(url.pathname):undefined;
   if(source){
    if(res.ok()){
     files.add(url.pathname.split('/').pop());unresolved.delete(source)
    }else unresolved.add(source)
   }else if(url.origin!==origin||/\.(bin|hdr|jpg)$/.test(url.pathname)||res.status()>=400)
    errors.push(res.status()+' '+url.pathname)
  });
  try{
   await p.goto(origin+query,{waitUntil:'domcontentloaded'});
   await p.waitForSelector('#loader[hidden]',{state:'attached',timeout:90000});
   // Automatic WebGL uses the laptop budget, so a normal visit should
   // keep the starter materials until the user explicitly opts in.
   if(query.includes('webgl')){
    await p.waitForSelector('#view[data-device="laptop"][data-detail="preview"]');
    assert(![...files].some(f=>f==='lamps1024.bin'||f.endsWith('.jpg')));
    await p.click('#qualityToggle');
    await p.click('#upgradeTextures');
    await p.keyboard.press('Escape')
   }
   await p.waitForSelector('#view[data-detail="ready"][data-light="ready"]',{timeout:90000});
   const renderer=await p.textContent('#rendererName');
   if(query.includes('webgl'))assert.equal(renderer,'WebGL 2');
   assert(files.has('starter.bin')&&files.has('lamps1024.bin'));
   assert([...files].some(f=>f.startsWith('campus-road-mesh-')));
   assert([...files].some(f=>f.startsWith('plaza-shield-')));
   const {textures,bark,preview}=runtimeBank(index);
   // Manifest keys are local aliases. Compare the exact versioned
   // filenames on the wire, including the pinned asphalt scan.
   const expected=new Set(textures.filter(name=>name.endsWith('.jpg')).map(filename));
   if(renderer!=='WebGL 2'&&preview){
    assert(files.has(preview));
    for(const name of bark)expected.add(filename(name))
   }
   assert.deepEqual(new Set([...files].filter(f=>f.endsWith('.jpg'))),expected);
   const lights=()=>[...files].filter(f=>/^gi\d+\.bin$/.test(f)).length;
   assert(lights()>0&&lights()<4);
   console.log(renderer,query,files.size,'Blob resources including',lights(),'light slots');
   if(!query.includes('webgl')){
    const slot=await p.getAttribute('#view','data-slot');
    await p.evaluate(()=>document.querySelector('[data-hour="720"]').click());
    await p.waitForFunction(s=>{const v=document.querySelector('#view');return v.dataset.slot!==s&&v.dataset.light==='ready'},slot);
    assert(lights()>1)
   }
   assert.deepEqual([...unresolved],[]);
   assert.deepEqual(errors,[])
  }catch(err){
   console.error(errors.slice(0,6),await p.textContent('#status'),[...files]);
   throw err
  }finally{await p.close()}
 }
}finally{await browser.close();server?.httpServer.closeAllConnections?.();await server?.close()}
