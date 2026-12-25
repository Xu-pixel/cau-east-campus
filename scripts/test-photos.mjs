import {launchBrowser} from './browser.mjs';
import {previewSite} from './preview-site.mjs';
import {photoViews} from '../grade/photoViews.mjs';
import assert from 'node:assert/strict';
const browser=await launchBrowser();
const errors=[];
const page=await browser.newPage({viewport:{width:1200,height:900}});
page.on('pageerror',e=>errors.push(e.message));
page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,480))});
const site=await previewSite(page,errors);
try{
 await site.goto('');
 const root=new URL(page.url());
 const wait=async n=>{
  await page.waitForFunction(value=>location.hash==='#photo-'+value&&
   Number(document.querySelector('#photoCount').textContent.split('/')[0])===value,n,{timeout:15000});
  assert.equal(await page.locator('#photoName').textContent(),photoViews[n-1].label);
  await page.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok(1)))))
 };
 for(const gl of [false,true]){
  const url=new URL(root);
  if(gl)url.searchParams.set('renderer','webgl');
  url.hash='photo-21';
  if(gl)await page.setViewportSize({width:390,height:844});
  await page.goto(url.href);
  await page.locator('#loader').waitFor({state:'hidden',timeout:120000});
  await wait(21);
  assert(!await page.isVisible('#arrival'),'same-page bookmark is behind the welcome screen');
  if(gl)assert.equal(await page.textContent('#rendererName'),'WebGL 2');
  await page.click('#photoPrev');await wait(20);
  await page.keyboard.press(']');await wait(21);
  await page.click('#photoTitle');
  for(const [name,count] of [['信电夜景',4],['视频路线',17],['实拍点',18]]){
   await page.getByRole('button',{name,exact:true}).click();
   assert.equal(await page.locator('#places button[data-place]:visible').count(),count);
   const overflow=await page.locator('#cameraBox').evaluate(e=>e.scrollWidth-e.clientWidth);
   assert(overflow<3,'camera panel overflows '+overflow)
  }
  await page.locator('#places button[data-place="128"]').click();await wait(1);
  await page.keyboard.press('[');await wait(photoViews.length);
  await page.click('#photoNext');await wait(1);
  for(const shot of photoViews){
   await page.evaluate(n=>location.hash='photo-'+n,shot.number);
   await wait(shot.number)
  }
  await page.keyboard.press('m');
  await page.selectOption('#destinations',{label:'信电学院'});
  await page.waitForFunction(()=>document.querySelector('#photoBar').hidden&&location.hash==='');
  await page.evaluate(()=>location.hash='bridge');
  await page.waitForFunction(()=>document.querySelector('#fly').getAttribute('aria-pressed')==='true'&&document.querySelector('#meters').textContent==='20.0');
  if(!gl)assert.equal(await page.inputValue('#hours'),'17:57');
  await page.keyboard.press('v');
  await page.waitForFunction(()=>location.hash===''&&document.querySelector('#fly').getAttribute('aria-pressed')==='false');
  await page.keyboard.press('m');
  await page.selectOption('#destinations',{label:'曾宪梓报告厅'});
  await page.waitForFunction(()=>document.querySelector('#hint').textContent.includes('曾宪梓报告厅'));
  assert.deepEqual(errors,[]);
  console.log(await page.textContent('#device'),'39 poses, route groups, map return and wraparound OK')
 }
}finally{await browser.close();await site.close()}
