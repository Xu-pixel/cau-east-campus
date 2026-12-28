// A single slow scan previously blocked navigation. Hold back every JPEG
// until the camera has moved, then fail one scan and exercise recovery.
import assert from 'node:assert/strict';
import {launchBrowser} from './browser.mjs';
import {previewSite} from './preview-site.mjs';
import {slotIndex} from '../seasons/lightSlots.mjs';

const browser=await launchBrowser(),errors=[];
const p=await browser.newPage({viewport:{width:1152,height:648}});
let site,release,unblock;
try{
 site=await previewSite(p,errors);
 p.on('pageerror',e=>errors.push(e.message));
 const gate=new Promise(r=>{release=r});
 let broken=true;
 const started=[];
 await p.route(/\.jpg$/,async route=>{
  const url=route.request().url();
  started.push(url);
  await gate;
  if(broken&&/\/(?:tatami-asphalt|asphalt_04_color)(?:-[\w-]+)?\.jpg$/.test(url)){
   broken=false;
   return route.abort()
  }
  return route.fallback()
 });
 // Test a cold cache on a link limited to 8 Mbit/s with 110 ms latency.
 const cdp=await p.context().newCDPSession(p);
 await cdp.send('Network.enable');
 const speed=(latency,rate)=>cdp.send('Network.emulateNetworkConditions',
  {offline:false,latency,downloadThroughput:rate,uploadThroughput:rate});
 await speed(110,1000000);
 const firstScan=p.waitForRequest(/\.jpg$/,{timeout:60000});
 const start=performance.now();
 const snow=process.argv[2]==='snow';
 const slot=minute=>slotIndex(snow?[3,minute,3]:[1,minute,0]);
 const delayed='/gi'+String(slot(390)).padStart(3,'0')+'-';
 const latest=String(slot(1018));
 await site.goto(snow?'snow':'');
 if(!snow)await p.click('[data-device="desktop"]');
 await p.waitForSelector('#loader[hidden]',{state:'attached',timeout:60000});
 const ms=Math.round(performance.now()-start);
 await p.waitForSelector('#view[data-light="ready"]');
 assert.equal(await p.getAttribute('#view','data-slot'),String(slot(snow?1077:600)));
 const boot=await p.evaluate(()=>performance.getEntriesByType('resource')
  .filter(r=>!r.name.endsWith('.hdr')&&!r.name.endsWith('.jpg'))
  .map(r=>[new URL(r.name).pathname,r.encodedBodySize]));
 assert.equal(boot.filter(([url])=>url.includes('/gi')).length,1);
 assert.equal(boot.filter(([url])=>url.includes('/starter-')).length,1);
 const total=boot.reduce((sum,[,n])=>sum+n,0);
 assert(total<4000000);
 console.log(ms+' ms to interact at 8 Mbit/s, boot resources including first GI slot',total,'bytes');
 assert.equal(await p.getAttribute('#view','data-detail'),'loading');
 if(!snow){
  // The landing page owns keyboard input until the visitor chooses a route.
  await p.click('#freeCampus');
  await p.locator('#arrival').waitFor({state:'hidden'});
  assert.equal(await p.getAttribute('#view','data-detail'),'loading')
 }
 await p.keyboard.press('v');
 await p.waitForFunction(()=>document.getElementById('fly').getAttribute('aria-pressed')==='true');
 await p.keyboard.press('v');
 await firstScan;
 assert(started.length>0);
 // A failed volume should leave the previous menu usable. A late volume
 // must not take over from the most recent time selection.
 await speed(0,-1);
 let fail=true,delayedRequests=0;
 const late=new Promise(r=>{unblock=r});
 await p.route(/\/gi\d+-.*\.bin$/,async route=>{
  const path=route.request().url();
  if(fail){fail=false;return route.abort()}
  if(path.includes(delayed)&&++delayedRequests===1){
   await late;
   // The old time slot returns HTTP 200, but its volume was cut short.
   // It must not enter the cache or break the next visit to that time.
   return route.fulfill({status:200,contentType:'application/octet-stream',body:Buffer.from([0,1,2])})
  }
  return route.fallback()
 });
 const select=minute=>p.evaluate(n=>document.querySelector('[data-hour="'+n+'"]').click(),minute);
 await select(720);
 await p.waitForSelector('#view[data-light="failed"]');
 await p.evaluate(()=>document.getElementById('retryLight').click());
 await p.waitForSelector('#view[data-light="ready"]');
 const requested=p.waitForRequest(r=>new URL(r.url()).pathname.includes(delayed));
 await select(390);await requested;
 await select(1018);
 await p.waitForSelector('#view[data-slot="'+latest+'"][data-light="ready"]');
 const returned=p.waitForResponse(r=>new URL(r.url()).pathname.includes(delayed));
 unblock();await (await returned).finished();await p.waitForTimeout(200);
 assert.equal(await p.getAttribute('#view','data-slot'),latest);
 await select(390);
 await p.waitForSelector('#view[data-slot="'+slot(390)+'"][data-light="ready"]');
 assert.equal(delayedRequests,2);
 await select(1018);
 await p.waitForSelector('#view[data-slot="'+latest+'"][data-light="ready"]');
 console.log('A late, truncated volume was discarded and requested again');
 release();
 await p.waitForSelector('#view[data-detail="failed"]');
 await p.keyboard.press('c');
 assert.match(await p.textContent('#detailInfo'),/加载失败/);
 await p.click('#retryDetail');
 await p.waitForSelector('#view[data-detail="ready"]',{timeout:80000});
 await p.keyboard.press('Escape');
 await p.evaluate(()=>location.hash='photo-21');
 await p.waitForFunction(()=>document.querySelector('#photoName').textContent.includes('门厅'));
 await p.waitForSelector('#view[data-light="ready"]');
 await p.waitForTimeout(400);
 assert.deepEqual(errors,[]);
 console.log('Walk, flight, lighting and texture recovery OK')
}finally{release?.();unblock?.();await browser.close();await site?.close()}
