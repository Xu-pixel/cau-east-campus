// Actual production render paths, with an optional delay in frame delivery to
// exercise adaptation. Artificially delayed windows are never benchmarks.
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
import {launchBrowser} from './browser.mjs';
import {previewSite} from './preview-site.mjs';

const browser=await launchBrowser(),errors=[];
const out='artifacts/checks/graphics/';
mkdirSync(out,{recursive:true});
try{
 for(const mobile of [false,true]){
  const name=mobile?'touch-gl':'desktop';
  const p=await browser.newPage({
   viewport:mobile?{width:390,height:844}:{width:1728,height:972},
   hasTouch:mobile,isMobile:mobile,deviceScaleFactor:mobile?2.5:1,
   reducedMotion:mobile?'reduce':'no-preference'
  });
  const site=await previewSite(p,errors);
  const image=label=>p.screenshot({path:out+name+'-'+label+'.jpg',quality:93});
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  await p.addInitScript(()=>{
   const request=window.requestAnimationFrame.bind(window);
   window.requestAnimationFrame=callback=>window.slowFrames?
    setTimeout(()=>request(callback),55):request(callback)
  });
  const input=id=>p.inputValue('#'+id);
  const select=(id,x)=>p.selectOption('#'+id,x);
  const get=()=>p.locator('#view').evaluate(v=>({
   level:v.dataset.level,ground:+v.dataset.ground,width:v.width,height:v.height
  }));
  async function ready(){
   await p.waitForSelector('#loader[hidden]',{state:'attached',timeout:160000});
   const expected=mobile?'preview':'ready';
   await p.waitForFunction(value=>document.querySelector('#view').dataset.detail===value,expected,{timeout:120000})
  }
  async function panel(){
   if(mobile)await p.tap('#camera');else await p.keyboard.press('c');
   await p.waitForFunction(()=>!document.pointerLockElement&&!document.getElementById('cameraBox').hidden);
   if(!await p.locator('#advanced').evaluate(d=>d.open))await p.click('#advanced summary');
   await p.locator('#quality').waitFor({state:'visible'});
   await p.waitForTimeout(180);
   const fits=await p.locator('#cameraBox').evaluate(box=>{
    if(box.scrollWidth>box.clientWidth+2)return false;
    const top=box.firstElementChild.getBoundingClientRect().bottom,bottom=box.getBoundingClientRect().bottom;
    return ['quality','groundDensity'].every(id=>{
     const el=document.getElementById(id),r=el.getBoundingClientRect();
     return r.top>=top-1&&r.bottom<=bottom&&document.elementFromPoint(r.left+10,r.top+10)===el
    })
   });
   assert(fits,'settings hidden by panel edge or sticky header')
  }
  try{
   const url=new URL(mobile?'?renderer=webgl&light=3#4':'?light=3#4',site.base);
   await p.goto(url.href,{timeout:120000,waitUntil:'domcontentloaded'});await ready();
   const gl=await p.textContent('#rendererName')==='WebGL 2';
   if(mobile)assert(gl);
   const initial=await get();
   assert.equal(initial.level,gl?'smooth':'high');
   assert.equal(initial.ground,gl?1:2);
   assert.equal(await input('quality'),'auto');
   if(mobile){
    await p.tap('#qualityToggle');
    const load=p.locator('#upgradeTextures');
    await load.waitFor({state:'visible'});
    await load.tap();
    await p.waitForSelector('#view[data-detail="ready"][data-draw="full"]',{timeout:120000});
    assert(!await load.isVisible());
    await p.tap('#qualityToggle')
   }
   await panel();await image('auto');
   for(const [i,value] of ['off','light','natural','dense'].entries()){
    await select('groundDensity',value);
    assert.equal((await get()).ground,i)
   }
   for(const [quality,density] of [['eco',1],['smooth',1],['high',2],['fine',3]]){
    await select('quality',quality);
    assert.equal((await get()).level,quality);
    assert.equal((await get()).ground,3);
    await select('groundDensity','auto');
    assert.equal((await get()).ground,density);
    await select('groundDensity','dense')
   }
   await select('groundDensity','light');
   await image('manual');
   const manual=await get();
   assert(manual.width*manual.height>1285000);
   await p.reload({waitUntil:'domcontentloaded'});await ready();
   assert.deepEqual(await get(),manual);
   await panel();
   assert.equal(await input('quality'),'fine');assert.equal(await input('groundDensity'),'light');
   await p.click('#defaults');
   assert.deepEqual(await get(),initial);
   assert.equal(await input('groundDensity'),'auto');
   assert.equal(await input('quality'),'auto');
   assert.equal(await p.evaluate(()=>localStorage.getItem('cau.graphics.v1')),null);
   await p.keyboard.press('Escape');
   await p.evaluate(()=>window.slowFrames=true);
   // Background time and idle refinement must not trigger a reduction.
   await p.waitForTimeout(2450);assert.equal((await get()).level,initial.level);
   await p.keyboard.down('ArrowRight');
   await p.waitForFunction(()=>document.querySelector('#view').dataset.level==='eco',null,{timeout:14000});
   await p.keyboard.up('ArrowRight');
   await p.evaluate(()=>window.slowFrames=false);
   const reduced=await get();assert(reduced.width*reduced.height<=722000);
   assert.equal(await input('quality'),'auto');
   assert.equal(await p.evaluate(()=>localStorage.getItem('cau.graphics.v1')),null);
   await panel();await image('adapted');
   assert.deepEqual(errors,[]);
   console.log(name,initial,'manual',manual,'fallback',reduced)
  }catch(error){
   await image('failure').catch(()=>{});console.error(errors,await get().catch(()=>null));throw error
  }finally{await p.close();await site.close()}
 }
}finally{await browser.close()}
