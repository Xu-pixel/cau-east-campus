// Probe a production build. Cold timing is machine dependent, so collect
// both phases and the longest visible-frame stall without a global deadline.
import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {preview} from 'vite';
import {launchBrowser} from './browser.mjs';

const args=process.argv.slice(2),masked=args.includes('--masked'),touch=args.includes('--touch');
const desktop=args.includes('--desktop');
assert(!(desktop&&touch),'Choose one device profile');
// With no GPU adapter information, the WebGL auto path deliberately
// starts laptops on the preview pack. A desktop override loads HD itself.
const budget=touch?'mobile':desktop?'desktop':'laptop';
const outDir=resolve(args.find(a=>!a.startsWith('--'))||'dist');
const browser=await launchBrowser();
let server;
try{
 server=await preview({configFile:false,build:{outDir},preview:{host:'127.0.0.1',port:0,open:false}});
 const url=new URL(touch?'?renderer=webgl&light=3#291':'?start=night&renderer=webgl',server.resolvedUrls.local[0]);
 if(desktop)url.searchParams.set('device','desktop');
 const page=await browser.newPage(touch?
  {viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2}:
  {viewport:{width:1140,height:690}});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,240))});
 await page.route(/^https?:/,route=>{
  if(new URL(route.request().url()).origin===url.origin)return route.continue();
  errors.push('external request');return route.abort()
 });
 await page.addInitScript(masked=>{
  if(masked){
   // Cover browsers which do not expose the underlying graphics adapter.
   const proto=WebGL2RenderingContext.prototype,get=proto.getExtension;
   proto.getExtension=function(name){
    return name==='WEBGL_debug_renderer_info'?null:get.call(this,name)
   }
  }
  const m=window.lightTiming={gap:0};
  const mark=()=>{
   const canvas=document.querySelector('#view'),now=Math.round(performance.now());
   if(document.querySelector('#loader')?.hidden)m.play??=now;
   if(!canvas)return;
   const {draw,detail,light}=canvas.dataset;
   m.path=canvas.dataset.hdrPath;
   m.budget=canvas.dataset.renderBudget;
   if(draw==='lite'||draw==='full')m[draw]??=now;
   if(detail==='preview')m.preview??=now;
   if(detail==='ready')m.detail??=now;
   if(light==='ready')m.light??=now
  };
  new MutationObserver(mark).observe(document,{subtree:true,attributes:true,
   attributeFilter:['data-draw','data-light','data-detail','hidden']});
  let last=0;
  requestAnimationFrame(function tick(){
   const now=performance.now();
   if(m.play&&last>=m.play)m.gap=Math.max(m.gap,Math.round(now-last));
   last=now;requestAnimationFrame(tick)
  })
 },masked);
 await page.goto(url.href,{waitUntil:'domcontentloaded',timeout:120000});
 await page.waitForSelector('#loader[hidden]',{state:'attached',timeout:120000});
 await page.keyboard.down('w');await page.waitForTimeout(570);await page.keyboard.up('w');
 assert.equal(await page.getAttribute('#view','data-render-budget'),budget);
 const full='#view[data-light="ready"][data-draw="full"]';
 await page.waitForSelector(full+(desktop?'[data-detail="ready"]':'[data-detail="preview"]'),{timeout:120000});
 // A driver can mark a program linked before the first real draw completes.
 // Force presentation before reading the last frame gap.
 await page.screenshot();
 await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true)))));
 const m=await page.evaluate(()=>window.lightTiming);
 console.log('WebGL 2 startup (ms)',{masked,touch,...m});
 assert(m.lite>0&&m.full>=m.lite&&m.play&&m.light);
 assert.equal(m.budget,budget);
 if(!desktop)assert(m.preview>0&&!m.detail);
 if(touch){
  await page.tap('#placePrompt[data-place="水院西侧通道"]');
  await page.waitForSelector('#placeGuide[open]');
  await page.tap('.pg-resume')
 }else if(desktop)assert(m.detail>=m.full);
 else{
  // W can lock the pointer to the scene. Release it exactly as a visitor
  // would before testing whether the quality control accepts a click.
  if(await page.evaluate(()=>!!document.pointerLockElement)){
   await page.keyboard.press('Escape');
   await page.waitForFunction(()=>!document.pointerLockElement)
  }
  await page.click('#qualityToggle');
  await page.click('#upgradeTextures');
  await page.waitForSelector(full+'[data-detail="ready"]',{timeout:120000});
  assert(!(await page.isVisible('#upgradeTextures')));
  assert((await page.evaluate(()=>window.lightTiming.detail))>=m.full);
  console.log('Laptop preview and manual HD upgrade OK')
 }
 assert.deepEqual(errors,[])
}finally{
 await browser.close();
 server?.httpServer.closeAllConnections?.();
 await server?.close()
}
