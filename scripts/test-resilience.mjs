// Browser-level failures local to this page. Do not shut down the system
// graphics process, toggle the user's network adapter or change global flags.
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
import {launchBrowser} from './browser.mjs';
import {previewSite} from './preview-site.mjs';

const browser=await launchBrowser(),output='artifacts/checks/resilience/';
mkdirSync(output,{recursive:true});
async function run(name,check){
 const errors=[],reports=[],urls=[];
 const p=await browser.newPage({viewport:{width:393,height:852},hasTouch:true,isMobile:true,deviceScaleFactor:2});
 const site=await previewSite(p,errors);
 p.setDefaultTimeout(25000);
 p.on('pageerror',error=>errors.push(error.message));
 p.on('crash',()=>errors.push('page crashed'));
 p.on('domcontentloaded',()=>urls.push(p.url()));
 p.on('console',m=>{if(m.type()==='error')reports.push(m.text())});
 const click=selector=>p.tap(selector);
 const ready=async(backend)=>{
  await p.waitForSelector('#loader[hidden]',{state:'attached',timeout:135000});
  await p.waitForSelector('#arrival',{state:'hidden',timeout:30000});
  await p.waitForSelector('#view[data-light="ready"]',{state:'attached'});
  assert.ok(await p.locator('#view').evaluate((v,b)=>!!v.getContext(b),backend),backend+' expected');
 };
 try{
  await check({p,base:site.base,click,ready,urls,reports});
  assert.deepEqual(errors,[]);
  console.log(name,'OK,',urls.length,'document loads')
 }catch(error){
  console.error(name,errors,reports.slice(0,6),urls);
  await p.screenshot({path:output+name+'.png',timeout:4000}).catch(()=>{});
  throw error
 }finally{await p.close();await site.close()}
}

async function lateStarter({p,base,click,ready,urls}){
 let release,held=false,broken=false;
 const gate=new Promise(r=>release=r);
 // Deliver the material AFTER failure of the concurrently imported module.
 await p.route(/\/app-[\w-]+\.js$/,r=>{
  if(broken)return r.fallback();
  broken=true;return r.abort('failed')
 });
 await p.route(/\/starter-[\w-]+\.bin$/,async r=>{
  if(!held){held=true;await gate}
  await r.fallback()
 });
 try{
  await p.goto(base+'?map=1&lang=zh');
  await p.fill('#aTo','ICB');await p.keyboard.press('Enter');
  await p.waitForFunction(()=>/\d+\s*米.*步行/.test(document.getElementById('aResult').textContent));
  const from=await p.inputValue('#aFrom');
  await click('#aGoMap');await click('[data-device="mobile"]');
  await p.waitForSelector('#aError');
  const before=await p.textContent('#status');
  assert.match(before,/资源加载失败/);
  const downloaded=p.waitForResponse(/\/starter-[\w-]+\.bin$/);
  release();
  assert.equal(await (await downloaded).finished(),null);
  assert.ok(held&&broken);
  await p.waitForTimeout(400);
  assert.equal(await p.textContent('#status'),before);
  await click('#aLanguage');
  await p.waitForSelector('html[lang=en]',{state:'attached'});
  await Promise.all([p.waitForEvent('domcontentloaded'),click('#aLite')]);
  await ready('webgl2');
  assert.equal(await p.locator('html').getAttribute('lang'),'en');
  await click('#localeToggle');
  await p.waitForFunction(n=>document.getElementById('reset').getAttribute('aria-label')==='回到'+n,from);
  assert.equal(await p.evaluate(()=>history.state?.cauRecovery),undefined);
  assert.equal(urls.length,2)
 }finally{release()}
}

async function stalledAdapter({p,base,click,ready,urls}){
 await p.addInitScript(()=>{
  if(!navigator.gpu||location.search.includes('renderer=webgl'))return;
  Object.defineProperty(navigator.gpu,'requestAdapter',{value:()=>new Promise(()=>{})})
 });
 await p.goto(base+'?lang=zh');
 assert.ok(await p.evaluate(()=>!!navigator.gpu),'requires a WebGPU-capable browser');
 await click('[data-device="mobile"]');await click('[data-role="fresh"]');
 await click('[data-spawn="东南门"]');await click('#aStart');
 await p.waitForURL(/renderer=webgl/,{timeout:65000});
 await ready('webgl2');
 await p.waitForSelector('#journey');
 assert.match(await p.getAttribute('#reset','aria-label'),/东南门/);
 assert.equal(await p.evaluate(()=>history.state?.cauRecovery),undefined);
 assert.equal(urls.length,2);
 assert(!p.url().includes(encodeURIComponent('东南门')))
}

async function deniedAndDraw({p,base,click,ready,urls,reports}){
 await p.addInitScript(()=>{
  function deny(){throw new DOMException('blocked in local test','SecurityError')}
   for(const key of ['gpu','storage','locks','deviceMemory','hardwareConcurrency','userAgentData','platform'])
   Object.defineProperty(navigator,key,{get:deny});
  Object.defineProperty(window,'localStorage',{get:deny});
  Object.defineProperty(history,'state',{get:deny});
  history.replaceState=deny
 });
 await p.goto(base+'?lang=en&device=mobile#photo-1');
 await ready('webgl2');
 await p.keyboard.press('Shift+t');
 await p.waitForSelector('body.cinema[data-chapter]',{state:'attached'});
 await p.evaluate(()=>{
  const gl=document.querySelector('#view').getContext('webgl2');
  const draw=gl.drawElements;
  gl.drawElements=function(){gl.drawElements=draw;throw Error('simulated failed draw')}
 });
 await p.waitForSelector('#recoverScene');
 assert.equal(await p.locator('body.cinema').count(),0);
 assert.equal(await p.getAttribute('#view','data-context'),'lost');
 assert.match(await p.textContent('#status'),/Rendering stopped/);
 assert.equal(reports.filter(x=>x.includes('simulated failed draw')).length,1);
 await p.waitForTimeout(600);
 assert.equal(urls.length,1);
 await Promise.all([p.waitForEvent('domcontentloaded'),click('#recoverMap')]);
 await p.waitForSelector('#aCanvas');
 assert.equal(await p.locator('html').getAttribute('lang'),'en');
 assert.equal(await p.locator('#view[data-device]').count(),0)
}

async function bookmarkRetry({p,base,click,ready,urls}){
 let requests=0;
 await p.route(/\/starter-[\w-]+\.bin$/,route=>++requests===1?route.abort('failed'):route.fallback());
 await p.goto(base+'?lang=en&device=mobile&renderer=webgl#299');
 await p.waitForSelector('#retry');
 await Promise.all([p.waitForEvent('domcontentloaded',{timeout:8000}),click('#retry')]);
 await ready('webgl2');
 assert.equal(new URL(p.url()).hash,'#299');
 assert.equal(requests,2);
 assert.equal(urls.length,2)
}

async function restrictedRestore({p,base,click,ready,urls}){
 // Some in-app browsers expose history but reject attempts to save a
 // bookmark. A spontaneous loss must never turn that into a reload loop.
 await p.addInitScript(()=>{
  const replace=history.replaceState.bind(history);
  history.replaceState=(state,...args)=>{
   if(state?.cauRecovery)throw new DOMException('history disabled in test','SecurityError');
   return replace(state,...args)
  }
 });
 await p.goto(base+'?lang=en&device=mobile&renderer=webgl#299');
 await ready('webgl2');
 await p.evaluate(()=>{
  const gl=document.querySelector('#view').getContext('webgl2');
  const ext=gl.getExtension('WEBGL_lose_context');
  window.restoreGraphics=()=>ext.restoreContext();
  ext.loseContext()
 });
 await p.waitForSelector('#view[data-context="lost"]',{state:'attached'});
 await p.waitForSelector('#recoverScene');
 await p.evaluate(()=>window.restoreGraphics());
 await p.waitForSelector('#view[data-context="restored"]',{state:'attached'});
 await p.waitForTimeout(1250);
 assert.equal(urls.length,1,'context restoration without a saved guard must wait for the visitor');
 assert(await p.isEnabled('#recoverScene'));
 assert(await p.isVisible('#recoverMap'));
 await Promise.all([p.waitForEvent('domcontentloaded'),click('#recoverScene')]);
 await ready('webgl2');
 assert.equal(await p.getAttribute('html','lang'),'en');
 assert.equal(urls.length,2,'one manual restart')
}

async function nestedRecovery({p,base,click,ready,urls}){
 await p.addInitScript(()=>{
  // Lose the first replacement renderer before it gets a live camera.
  const mark=history.state?.cauRecovery;
  if(!mark||mark.repeat)return;
  const make=HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext=function(kind,...args){
   const gl=make.call(this,kind,...args);
   if(kind==='webgl2'&&this.id==='view'&&gl){
    HTMLCanvasElement.prototype.getContext=make;
    const ext=gl.getExtension('WEBGL_lose_context');
    setTimeout(()=>ext.loseContext(),0)
   }
   return gl
  }
 });
 await p.goto(base+'?lang=zh&renderer=webgl&device=mobile');
 await click('[data-role="fresh"]');
 await click('[data-spawn="北门"]');
 await click('#aStart');
 await ready('webgl2');
 await p.waitForSelector('#journey');
 const start=await p.getAttribute('#reset','aria-label');
 assert.match(start,/北门/);
 await p.evaluate(()=>document.querySelector('#view').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext());
 for(let i=0;i<2;i++){
  await p.waitForSelector('#view[data-context="lost"]',{state:'attached',timeout:45000});
  await p.waitForSelector('#recoverScene');
  await Promise.all([p.waitForEvent('domcontentloaded'),click('#recoverScene')])
 }
 await ready('webgl2');
 assert.equal(await p.getAttribute('#reset','aria-label'),start);
 assert(await p.isVisible('#journey'));
 assert.equal(await p.getAttribute('#view','data-level'),'eco');
 assert.equal(await p.evaluate(()=>history.state?.cauRecovery),undefined);
 assert.equal(urls.length,3)
}

async function backgroundTour({p,base,ready,urls}){
 // Keep the real RAF and performance clocks. The simulated background
 // interval exceeds the whole tour, including on throttled CI hardware.
 await p.goto(base+'?lang=en&device=mobile&renderer=webgl#299');
 await ready('webgl2');
 await p.keyboard.press('t');
 await p.waitForSelector('body.hide:not(.cinema)',{state:'attached'});
 await p.waitForTimeout(750);
 const start=await p.evaluate(()=>{
  Object.defineProperty(document,'hidden',{value:true,configurable:true});
  document.dispatchEvent(new Event('visibilitychange'));
  return performance.now()
 });
 await p.waitForTimeout(71000);
 assert(await p.evaluate(()=>performance.now())-start>=70000);
 await p.evaluate(()=>{
  delete document.hidden;
  document.dispatchEvent(new Event('visibilitychange'))
 });
 await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true)))));
 assert.equal(await p.locator('body.hide:not(.cinema)').count(),1,'background time advanced the tour');
 await p.keyboard.press('Escape');
 await p.waitForSelector('body:not(.hide)',{state:'attached'});
 assert.equal(urls.length,1)
}

async function fatalGPU({p,base,click,ready,urls,reports}){
 await p.addInitScript(()=>{
  if(!window.GPUAdapter)return;
  const make=GPUAdapter.prototype.requestDevice;
  GPUAdapter.prototype.requestDevice=async function(...args){
   const device=await make.apply(this,args);
   window.simulatedOOM=()=>device.dispatchEvent(new GPUUncapturedErrorEvent('uncapturederror',
     {error:new GPUOutOfMemoryError('simulated out of memory')}));
   return device
  }
 });
 await p.goto(base+'?lang=zh&device=mobile&tour=shuttle');
 await ready('webgpu');await p.waitForSelector('#shuttleScreen');
 await p.evaluate(()=>window.simulatedOOM());
 await p.waitForSelector('#recoverScene');
 assert.equal(reports.filter(x=>x.includes('Campus rendering stopped')).length,1);
 assert(!await p.isVisible('#shuttleScreen'));
 assert(await p.isVisible('#recoverMap'));
 await Promise.all([p.waitForEvent('domcontentloaded'),click('#recoverScene')]);
 await ready('webgpu');
 assert(!await p.isVisible('#shuttleScreen'));
 assert.equal(await p.getAttribute('#view','data-level'),'smooth');
 assert.equal(await p.evaluate(()=>history.state?.cauRecovery),undefined);
 assert.equal(urls.length,2)
}

try{
 const cases={lateStarter,stalledAdapter,deniedAndDraw,fatalGPU,bookmarkRetry,restrictedRestore,nestedRecovery,backgroundTour};
 const names=process.argv.slice(2);
 for(const key of names.length?names:Object.keys(cases))await run(key,cases[key])
}finally{await browser.close()}
