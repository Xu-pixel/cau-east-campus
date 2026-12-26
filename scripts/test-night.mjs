import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {mkdir} from 'node:fs/promises';
import {launchBrowser} from './browser.mjs';
import {previewSite} from './preview-site.mjs';
import {nightStops} from '../seasons/nightAlbum.mjs';

const out=resolve('artifacts/night'),errors=[];
await mkdir(out,{recursive:true});
const browser=await launchBrowser();
async function check(touch){
 const key=touch?'mobile':'desktop';
 const page=await browser.newPage({
  viewport:touch?{width:390,height:844}:{width:1366,height:768},
  hasTouch:touch,isMobile:touch,deviceScaleFactor:1
 });
 const site=await previewSite(page,errors);
 const click=id=>touch?page.tap(id):page.click(id);
 const snap=name=>page.screenshot({path:resolve(out,key+'-'+name+'.png')});
 page.on('pageerror',e=>{console.warn(e.message);errors.push(e.message)});
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,170))});
 const box=async()=>{
  const result=await page.evaluate(()=>{
   const ok=r=>r.left>=0&&r.right<=innerWidth+.5&&r.top>=0&&r.bottom<=innerHeight+.5;
   const el=document.getElementById('nightStrip'),r=el.getBoundingClientRect();
   const inside=Array.from(el.querySelectorAll('button')).every(v=>{
    const b=v.getBoundingClientRect();
    return ok(b)&&b.height>=35&&b.width>=34&&v.contains(document.elementFromPoint(b.left+b.width/2,b.top+b.height/2))
   });
   const controls=[...document.querySelectorAll('#travel,#tools,#qualityToggle,#calendarToggle')].filter(v=>v.getClientRects().length).filter(v=>{
    const b=v.getBoundingClientRect();
    return r.bottom>b.top&&b.bottom>r.top&&r.right>b.left&&b.right>r.left
   }).map(v=>v.id);
   return {ok:ok(r)&&inside,width:r.width,controls}
  });
  assert(result.ok&&!result.controls.length,JSON.stringify(result))
 };
 try{
  await page.goto(site.base+(touch?'?night=1&device=mobile&renderer=webgl':''),{waitUntil:'domcontentloaded'});
  if(!touch){
   await click('[data-device="desktop"]');
   await page.waitForSelector('#nightCampus');await snap('roles');
   await page.hover('#nightCampus');
   await page.waitForSelector('#arrival.a-night');await snap('cover');
   await page.hover('#freeCampus');await page.waitForSelector('#arrival:not(.a-night)');
   await click('#nightCampus')
  }
  await page.waitForSelector('#loader[hidden]',{state:'attached',timeout:120000});
  await page.waitForSelector('#nightStrip',{timeout:6500});
  if(!touch)assert.equal(await page.locator('#aPrint').evaluate(e=>e.width),1);
  for(let i=0;i<nightStops.length;i++){
   const id=nightStops[i];
   if(i)await click('#nightNext');
   await page.waitForFunction(()=>document.querySelector('#view').dataset.light==='ready');
   await page.waitForTimeout(670);
   assert.equal(new URL(page.url()).hash,'#'+id);
   assert.match(await page.textContent('#nightCount'),new RegExp(String(i+1)+' / 06'));
   console.log(key,id,await page.textContent('#nightTitle'));
   await box();await snap(id);
   if(i===4){
    await click('#nightLight');
    await page.waitForFunction(()=>document.querySelector('#view').dataset.light==='ready');
    await page.waitForTimeout(540);
    assert.equal(await page.getAttribute('#nightLight','aria-pressed'),'true');
    assert.equal(new URL(page.url()).searchParams.get('light'),'3');
    await snap('day');await click('#nightLight')
   }
  }
  await click('#nightNext');await click('#nightPrev');
  assert.equal(new URL(page.url()).hash,'#202');
  await click('#nightCard');
  await page.waitForFunction(()=>document.querySelector('#pcImage')?.naturalWidth&&!document.querySelector('#pcSave')?.disabled);
  await snap('paper');await page.keyboard.press('Escape');
  await page.waitForSelector('#postOffice',{state:'detached'});
  if(touch){
   for(const [width,height] of [[320,568],[568,320],[844,390],[390,844]]){
    await page.setViewportSize({width,height});
    await page.waitForTimeout(580);await snap('w'+width);await box()
   }
  }
  await click('#nightDone');
  assert(!await page.isVisible('#nightStrip'));
  assert(!new URL(page.url()).searchParams.has('night'));
  await click('#camera');await snap('menu');
  await click('#nightStart');await box();
  assert.equal(new URL(page.url()).searchParams.get('night'),'1');
  assert.equal(new URL(page.url()).hash,'#79');
  assert.equal(await page.textContent('#nightTitle'),'主楼广场');
  await page.keyboard.press('Escape');
  assert(!await page.isVisible('#nightStrip'));
  await click('#camera');await click('#nightStart');
  await page.keyboard.down('w');
  await page.waitForSelector('#nightStrip[hidden]',{state:'attached',timeout:5000});await page.keyboard.up('w');
  console.log(key,'night tour exit and controls verified')
 }finally{await site.close();await page.close()}
}
try{
 if(!process.argv.includes('--mobile-only'))await check(false);
 if(!process.argv.includes('--desktop-only'))await check(true);
 assert.deepEqual(errors,[])
}finally{await browser.close()}
