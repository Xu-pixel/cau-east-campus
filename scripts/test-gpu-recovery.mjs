// Run explicitly on a WebGPU host. Only the GPUDevice created by this
// isolated page is destroyed. No browser-wide GPU process is interrupted.
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
import {launchBrowser} from './browser.mjs';
import {previewSite} from './preview-site.mjs';

const out='artifacts/checks/recovery-gpu/';
mkdirSync(out,{recursive:true});
const browser=await launchBrowser(),errors=[],loss=[],requests=[];
try{
 const page=await browser.newPage({viewport:{width:1280,height:800}});
 const site=await previewSite(page,errors);
 page.setDefaultTimeout(25000);
 page.on('request',r=>requests.push(new URL(r.url()).pathname));
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{
  if(m.type()!=='error')return;
  // r180's default handler must stay installed. Expect this diagnostic once.
  if(/^THREE\.WebGPURenderer: WebGPU Device Lost:/.test(m.text()))loss.push(m.text());
  else errors.push(m.text())
 });
 const screenshot=name=>page.screenshot({path:out+name+'.jpg',quality:90});
 const wait=selector=>page.waitForSelector(selector,{state:'attached',timeout:130000});
 try{
  await page.addInitScript(()=>{
   if(!globalThis.GPUAdapter)return;
   const make=GPUAdapter.prototype.requestDevice;
   GPUAdapter.prototype.requestDevice=async function(...args){
    const device=await make.apply(this,args);
    window.disconnectThisView=()=>device.destroy();
    return device
   }
  });
  await page.goto(new URL('/?renderer=webgpu&light=3#296',site.base).href,{timeout:120000});
  await wait('#loader[hidden]');
  assert.match(await page.getAttribute('#view','data-engine')||'',/webgpu/i,'WebGPU is required for this check');
  await wait('#view[data-detail="ready"][data-light="ready"]');
  const savedSlot=await page.getAttribute('#view','data-slot');
  const title=await page.title();
  assert.match(title,/沿河路/);
  await page.click('#qualityToggle');await page.selectOption('#quality','high');
  await page.click('#cameraBox .close');
  await page.waitForTimeout(900);
  assert(Number(await page.getAttribute('#view','data-geometry-released'))>0);
  assert(Number(await page.getAttribute('#view','data-released-detail-bytes'))>0);
  await screenshot('before');
  await page.click('#placePrompt[data-place="沿河路"]');
  await page.waitForSelector('#placeGuide[open]');
  await page.evaluate(()=>window.disconnectThisView());
  await page.waitForSelector('#recoverScene',{timeout:10000});
  assert(!await page.isVisible('#placeGuide'));
  assert.equal(await page.getAttribute('#view','data-context'),'lost');
  assert(await page.isVisible('#recoverMap')&&await page.isVisible('#fallback'));
  assert.match(await page.getAttribute('#fallback','href'),/renderer=webgl.*#296$/);
  assert.equal(loss.length,1);
  await screenshot('interrupted');
  requests.length=0;
  await Promise.all([page.waitForEvent('domcontentloaded'),page.click('#recoverScene')]);
  await wait('#loader[hidden]');await wait('#view[data-detail="preview"][data-light="ready"]');
  assert.match(await page.getAttribute('#view','data-engine')||'',/webgpu/i);
  assert.equal(await page.getAttribute('#view','data-level'),'smooth');
  assert.equal(await page.getAttribute('#view','data-slot'),savedSlot);
  assert.equal(await page.evaluate(()=>history.state?.cauRecovery),undefined);
  assert(!await page.isVisible('#arrival'));
  assert(!requests.some(path=>/\.(?:jpg|hdr)$/.test(path)));
  await page.waitForTimeout(900);
  assert.equal(await page.title(),title);
  await screenshot('resumed');
  await page.keyboard.press('r');
  await page.waitForSelector('#walk[aria-pressed="true"]',{state:'attached'});
  await page.waitForTimeout(600);
  await page.keyboard.press('r');
  await page.waitForSelector('#walk[aria-pressed="false"]',{state:'attached'});
  assert.match(await page.title(),/沿河路/);
  await page.click('#qualityToggle');
  await page.selectOption('#groundDensity','light');
  const pref=await page.evaluate(()=>JSON.parse(localStorage.getItem('cau.graphics.v1')));
  assert.deepEqual(pref,{quality:'high',ground:'light'});
  assert.equal(await page.inputValue('#quality'),'smooth');
  assert.equal(await page.getAttribute('#view','data-ground'),'1');
  await page.selectOption('#quality','eco');
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('cau.graphics.v1')).quality),'eco');
  assert.deepEqual(errors,[]);
  console.log('WebGPU interruption, manual recovery, winter light and independent preference edits OK',title,await page.title())
 }catch(e){
  await screenshot('failure').catch(()=>{});
  console.error(errors,loss,await page.title().catch(()=>''));
  throw e
 }finally{await page.close();await site.close()}
}finally{await browser.close()}
