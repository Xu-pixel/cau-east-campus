import assert from 'node:assert/strict';
import {launchBrowser} from './browser.mjs';
import {previewSite} from './preview-site.mjs';

const browser=await launchBrowser(),errors=[];
const heavy=/\/(?:app|engine|three-[\w-]+|starter|gi\d+|lamps1024|geometry-builder)-|\.(?:hdr|jpg)$/;
async function check(touch){
 const p=await browser.newPage({
  viewport:touch?{width:390,height:844}:{width:1280,height:720},
  hasTouch:touch,isMobile:touch,deviceScaleFactor:touch?2:1
 });
 const site=await previewSite(p,errors),files=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('request',r=>files.push(new URL(r.url()).pathname));
 const stage=name=>p.waitForSelector('#arrival[data-stage="'+name+'"]');
 const idle=()=>assert.deepEqual(files.filter(path=>heavy.test(path)),[]);
 const ready=async()=>{
  await p.waitForSelector('#loader[hidden]',{state:'attached',timeout:120000});
  await p.waitForSelector('#view[data-light="ready"][data-detail="ready"]',{timeout:90000});
  assert.equal(files.filter(path=>path.includes('/starter-')).length,1);
  const renderer=await p.textContent('#rendererName');
  if(renderer==='WebGL 2')assert(!files.some(path=>path.includes('/three-webgpu-')));
  return renderer
 };
 try{
  await site.goto('');
  await stage('devices');
  assert.equal(await p.locator('[data-device]:has(.a-suggest)').getAttribute('data-device'),touch?'mobile':'desktop');
  assert.equal(await p.locator('[data-device]').count(),2);
  idle();
  if(touch){
   await p.tap('#quickCampus');
   await p.waitForSelector('#aCanvas');
   await p.tap('[data-back="devices"]');
   await stage('devices');
   idle();
   await p.tap('[data-device="mobile"]');
   await stage('roles');
   await p.tap('[data-role="fresh"]');
   await p.tap('[data-spawn="东南门"]');
   await p.tap('#aStart');
   assert.equal(await ready(),'WebGL 2');
   await p.waitForSelector('#journey');
   assert.equal(await p.textContent('#jTitle'),'中心体育馆');
   await p.waitForFunction(()=>/^\d+\s*米$/.test(document.getElementById('jMeters').textContent));
   const metres=parseInt(await p.textContent('#jMeters'),10);
   await p.tap('#jLead');
   await p.waitForFunction(start=>parseInt(document.getElementById('jMeters').textContent,10)<start-2,metres);
   console.log('Touch · WebGL 2 · southeast gate to gym');
   files.length=0;
   await p.goto(site.base+'?renderer=webgl');
   await stage('roles');
   assert.equal(await ready(),'WebGL 2');
   console.log('Direct WebGL link skips the device picker')
  }else{
   await p.focus('[data-device="desktop"]');
   await p.keyboard.press('Enter');
   await stage('roles');
   const renderer=await ready();
   if(await p.evaluate(()=>!!navigator.gpu))assert.match(renderer,/WebGPU/);
   await p.click('#aSwitchDevice');
   await stage('devices');
   console.log('Desktop ·',renderer,'· keyboard selection and device switch');
   files.length=0;
   await p.goto(site.base+'?map=1');
   await p.fill('#aTo','ICB');await p.keyboard.press('Enter');
   await p.waitForFunction(()=>/\d+\s*米.*步行/.test(document.getElementById('aResult')?.textContent));
   const from=await p.inputValue('#aFrom'),to=await p.inputValue('#aTo');
   assert.match(to,/国际学院/);
   await p.click('#aGoMap');
   assert.equal(await p.textContent('#aRoute'),from+' → '+to);
   await p.keyboard.press('Escape');
   await p.waitForSelector('#aTo');
   assert.equal(await p.inputValue('#aTo'),to);
   await p.click('#aGoMap');
   await stage('devices');idle();
   // A mouse user can still select WebGL. No silent switch to the recommendation.
   await p.click('[data-device="mobile"]');
   assert.equal(await ready(),'WebGL 2');
   await p.locator('#arrival').waitFor({state:'hidden'});
   assert.equal(await p.getAttribute('#reset','aria-label'),'回到'+from);
   console.log('Map only · no 3D until chosen ·',from,'→',to,'· WebGL override')
  }
 }finally{await p.close();await site.close()}
}
try{
 await check(true);
 await check(false);
 assert.deepEqual(errors,[])
}finally{await browser.close()}
