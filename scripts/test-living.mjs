// Exercise the production tour in a private browser. Run with --gl for the
// touch/WebGL fallback, --webkit for the optional Playwright WebKit build.
// The lost-context test affects this page alone.
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
import {webkit} from 'playwright-core';
import {launchBrowser} from './browser.mjs';
import {previewSite} from './preview-site.mjs';
import {reels} from '../seasons/cinema.mjs';
import {slotIndex} from '../seasons/lightSlots.mjs';

const kit=process.argv.includes('--webkit');
const gl=kit||process.argv.includes('--gl'),device=gl?'mobile':'desktop';
const out='artifacts/checks/living-'+(kit?'webkit':device)+'/';
mkdirSync(out,{recursive:true});
const browser=kit?await webkit.launch({headless:true}):await launchBrowser(),errors=[];
const size=kit?{width:393,height:852}:gl?{width:390,height:844}:{width:1366,height:768};
const page=await browser.newPage({viewport:size,hasTouch:gl,isMobile:gl,deviceScaleFactor:kit?2:1});
const site=await previewSite(page,errors);
page.on('pageerror',e=>errors.push(e.message));
page.on('console',m=>{
 if(m.type()==='error'&&!/^THREE\.WebGPURenderer: WebGPU Device Lost:/.test(m.text()))errors.push(m.text())
});
page.setDefaultTimeout(15000);
const cn=/\p{Script=Han}/u;
const press=k=>page.keyboard.press(k);
const click=s=>gl?page.tap(s):page.click(s);
const attached=(selector,timeout=20000)=>page.waitForSelector(selector,{state:'attached',timeout});
const view=async()=>{
 await attached('#loader[hidden]',125000);
 await attached('#view[data-device="'+device+'"]');
 assert.ok(await page.locator('#view').evaluate((v,gl)=>!!v.getContext(gl?'webgl2':'webgpu'),gl),'unexpected renderer')
};
const snap=async name=>{
 const png=await page.screenshot({path:out+name+'.png'});
 assert.ok(png.length>25000,name+' is unexpectedly blank')
};
const at=async n=>attached('body.cinema[data-chapter="'+n+'"]');
try{
 if(!gl)await page.addInitScript(()=>{
  if(!globalThis.GPUAdapter)return;
  const make=GPUAdapter.prototype.requestDevice;
  GPUAdapter.prototype.requestDevice=async function(...args){
   const device=await make.apply(this,args);
   window.disconnectThisView=()=>device.destroy();
   return device
  }
 });
 if(gl)await page.addInitScript(()=>Object.defineProperty(navigator,'gpu',{value:undefined}));
 await page.goto(site.base+'?lang=zh');
 await click('#aLanguage');await attached('html[lang="en"]');
 await snap('entry');
 await click('[data-device="'+device+'"]');
 await click('[data-role="fresh"]');
 await click('[data-spawn="东南门"]');
 await click('#aStart');
 await page.waitForSelector('#arrival',{state:'hidden',timeout:125000});
 await view();
 const views=await page.locator('#places [data-place]').evaluateAll(buttons=>buttons.map(b=>[b.dataset.place,b.textContent,b.title]));
 assert.ok(views.length>=304);
 assert.equal(new Set(views.map(([i])=>i)).size,views.length);
 for(const [i,caption,title] of views){
  assert.ok(caption?.trim(),i);assert.doesNotMatch(caption+' '+title,cn)
 }
 console.log('English cameras',views.length);
 await click('#qualityToggle');
 if(await page.getAttribute('#lifeToggle','aria-checked')==='true')await click('#lifeToggle');
 await click('#cameraBox .close');
 await click('#jLead');await attached('#walk[aria-pressed="true"]');
 if(gl){await click('#transport');await click('#boardLoop')}else await press('u');
 await page.waitForSelector('#shuttleScreen');
 await page.waitForTimeout(680);await snap('shuttle');
 assert.match(await page.title(),/Campus shuttle/);
 assert.ok(await page.evaluate(()=>document.querySelector('#shuttleScreen').contains(document.activeElement)),'focus escaped the shuttle');
 assert.doesNotMatch(await page.innerText('#shuttleBar'),cn);
 await click('#loopLine');await page.waitForSelector('#loopRoute');
 assert.equal(await page.locator('#loopStops button').count(),6);
 assert.doesNotMatch(await page.innerText('#loopRoute'),cn);
 await snap('route');
 await click('#loopStops button:nth-child(3)');await page.waitForSelector('#loopCancel');
 assert.match(await page.innerText('#loopCancel'),/East Field/);
 await click('#loopCancel');await attached('#loopCancel[hidden]');
 if(gl)await click('#loopCamera');else await press('v');
 await attached('#loopCamera[aria-pressed="true"]');
 if(gl)await click('#loopExit');else await press('x');
 await attached('#shuttleScreen[hidden]');
 assert.equal(await page.getAttribute('#view','inert'),null);
 assert.equal(await page.getAttribute('#walk','aria-pressed'),'false','old route must stop on boarding');
 assert.equal(await page.getAttribute('#lifeToggle','aria-checked'),'false','voluntary ride must restore reduced motion');
 await click('#mapToggle');
 await page.fill('#placeSearch','ICB');
 const selected='#placeResults [aria-selected="true"]';
 const id=await page.getAttribute('#placeSearch','aria-activedescendant');
 assert.ok(id);assert.doesNotMatch(await page.innerText(selected),cn);
 for(const width of (gl?[320,580,size.width]:[size.width])){
  if(gl)await page.setViewportSize({width,height:width===320?568:width===580?320:size.height});
  await click('#localeToggle');await attached('html[lang="zh-CN"]');
  assert.match(await page.innerText(selected),/国际学院/);
  await click('#localeToggle');await attached('html[lang="en"]');
  assert.equal(await page.inputValue('#placeSearch'),'ICB');
  assert.equal(await page.getAttribute('#placeSearch','aria-activedescendant'),id);
  assert.doesNotMatch(await page.innerText(selected),cn)
 }
 await snap('search');await click(selected);
 await click('#placePrompt[data-place="国际学院"]');
 await snap('icb');await click('.pg-lang');
 assert.match(await page.innerText('#placeGuide'),/国际学院/);
 await click('.pg-lang');await click('.pg-close');
 assert.equal(await page.getAttribute('html','lang'),'en');
 console.log('Route, ride, motion preference and map language passed');
 const initial=await page.title();
 await press('Shift+t');await at(1);
 assert.match(await page.title(),/Main Building/);
 assert.ok(await page.isHidden('#hud'));
 await press('Space');await press('ArrowLeft');await at(12);
 assert.match(await page.title(),/Campus Lights/);
 await press('PageDown');await at(1);
 await page.setViewportSize(gl?{width:size.height,height:size.width}:{width:1120,height:630});
 await page.waitForTimeout(1350);await snap('paused-after-rotation');await at(1);
 await page.setViewportSize(size);
 await page.waitForTimeout(1000);await snap('paused-after-return');await at(1);
 if(!gl){
  // A repeated exhibition loop must work without fetching any light
  // volume again, including when ordinary browser caching is disabled.
  const volumes=[];
  const observe=req=>{if(/\/gi\d+-.*\.bin$/.test(req.url()))volumes.push(req.url())};
  page.on('request',observe);
  for(let round=0;round<2;round++){
   const before=volumes.length;
   for(let i=0;i<reels.length;i++){
    if(i||round)await press('ArrowRight');
    await at(i+1);
    await attached('#view[data-light="ready"][data-slot="'+slotIndex(reels[i].sky)+'"]')
   }
   if(round)assert.equal(volumes.length,before,'Volume requested again during replay');
   else assert.ok(volumes.length>0,'Light request probe must observe the cold pass')
  }
  page.off('request',observe);
  await press('ArrowRight');await at(1);
  console.log('Complete light sequence reused on the second pass')
 }
 await press('Space');await page.waitForTimeout(640);
 if(gl)await page.touchscreen.tap(156,254);else await page.mouse.click(156,254);
 await attached('body:not(.cinema)');
 await page.waitForFunction(()=>!document.fullscreenElement&&!document.querySelector('#cinemaFrame'));
 assert.equal(await page.title(),initial);
 console.log('Cinema pause, seek, wrap and return passed');
 for(const id of [299,300,301,302,303,304]){
  await page.evaluate(id=>location.hash=String(id),id);
  const name=views[id-1][1];
  await page.waitForFunction(n=>document.title.endsWith(n),name);
  await page.waitForTimeout(720);
  if(id===302||id===303)await page.waitForSelector('#placePrompt[data-place="'+(id===302?13:9)+'号楼"]');
  await snap('west-'+id);await click('#walk');await attached('#walk[aria-pressed="true"]');
  await click('#walk')
 }
 console.log('Six new west views and walks passed');
 if(process.argv.includes('--arrival')){
  await press('u');await page.waitForSelector('#shuttleScreen');
  await click('#loopLine');
  const current=await page.locator('#loopStops button').evaluateAll(list=>list.findIndex(b=>b.getAttribute('aria-current')==='location'));
  assert.ok(current>=0);
  await click('#loopStops button:nth-child('+((current+1)%6+1)+')');
  await page.waitForSelector('#loopCancel');
  await attached('#shuttleScreen[hidden]',70000);
  await attached('#walk[aria-pressed="false"]');
  await snap('scheduled-arrival');
  console.log('Automatic alighting passed',await page.title())
 }
 const titleBeforeLoss=await page.title();
 // Only the test page's own graphics context is interrupted. Both overlays
 // must release their input layers and the retry must return on foot.
 if(gl){
  await press('u');await page.waitForSelector('#shuttleScreen');
  await page.evaluate(()=>document.querySelector('#view').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext())
 }else{
  await press('Shift+t');await at(1);
  await press('PageDown');await at(2);
  await page.evaluate(()=>window.disconnectThisView())
 }
 await attached('#view[data-context="lost"]');
 await page.waitForSelector('#recoverScene');
 assert.ok(await page.isHidden('#shuttleScreen'));
 assert.ok(await page.isHidden('#cinemaFrame'));
 assert.doesNotMatch(await page.innerText('#status'),cn);
 await snap('recovery');
 await Promise.all([page.waitForEvent('domcontentloaded',{timeout:60000}),click('#recoverScene')]);
 await view();await page.waitForSelector('#mapToggle');
 assert.equal(await page.getAttribute('#walk','aria-pressed'),'false');
 assert.equal(await page.getAttribute('html','lang'),'en');
 assert.ok(await page.isHidden('#shuttleScreen'));assert.ok(await page.isHidden('#cinemaFrame'));
 if(!gl)assert.equal(await page.title(),titleBeforeLoss);
 await snap('restored');assert.deepEqual(errors,[]);
 console.log('Recovery on foot passed',device,await page.title());
 if(process.argv.includes('--bookmarks')){
  const open=async tour=>{
   await page.goto(site.base+'?lang=en&device='+device+(gl?'&renderer=webgl':'')+'&tour='+tour);
   await view()
  };
  const cleaned=()=>{
   const query=new URL(page.url()).searchParams;
   assert.equal(query.get('lang'),'en');assert.equal(query.get('device'),device);
   assert.equal(query.has('tour')||query.has('chapter'),false)
  };
  await open('cinema&chapter=5');await at(5);
  assert.match(await page.title(),/Summer · Flag Plaza/);
  await snap('flag');await press('Escape');await attached('body:not(.cinema)');cleaned();
  await open('shuttle');await page.waitForSelector('#shuttleScreen');
  await click('#loopLine');
  const here='#loopStops button[aria-current="location"]';
  await page.waitForSelector(here,{timeout:70000});
  await page.focus(here);
  // Hold the button through departure. The original intention was to
  // leave now, not to schedule another lap.
  await page.keyboard.down('Space');
  await page.waitForSelector(here,{state:'detached',timeout:23000});
  await page.keyboard.up('Space');
  await attached('#shuttleScreen[hidden]');cleaned();
  await page.evaluate(()=>location.hash='299');
  await page.waitForFunction(n=>document.title.endsWith(n),views[298][1]);
  await page.reload();await view();
  await page.waitForFunction(n=>document.title.endsWith(n),views[298][1]);
  assert.ok(await page.isHidden('#shuttleScreen'));assert.equal(await page.locator('body.cinema').count(),0);
  assert.deepEqual(errors,[]);
  console.log('Exit across departure and clean camera bookmarks passed')
 }
} catch(error){
 await page.screenshot({path:out+'failed.png'}).catch(()=>{});
 console.error('Living campus',await page.title().catch(()=>''),errors);throw error
} finally{
 await site.close();await browser.close()
}
