import {chromium} from 'playwright-core';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const autumn=process.argv[2]==='--autumn';
const file=process.argv[autumn?3:2]||(autumn?'artifacts/金秋同机位对照.html':'artifacts/同机位对照.html');
const dir=autumn?'artifacts/checks/autumn/':'artifacts/checks/proof/';
const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});
try {
 const p=await b.newPage({viewport:{width:1536,height:940}});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('request',r=>{if(/^http/.test(r.url()))errors.push(r.url())});
 await p.context().setOffline(true);
 await p.goto(pathToFileURL(resolve(file)).href);
 assert.equal(await p.getAttribute('#drag','aria-valuenow'),autumn?'57':'44');
 assert.equal(await p.locator('#zoom').count(),autumn?1:0);
 for(let i of [0,1,2,3]){
  const btn=p.locator('nav button').nth(i);
  if(i)await btn.click();
  await p.waitForFunction(i=>document.querySelectorAll('nav button')[i].getAttribute('aria-pressed')==='true',i);
  assert(await p.evaluate(()=>[...document.querySelectorAll('img')].every(img=>img.naturalWidth===3840&&img.naturalHeight===2160)));
  if(!i)await p.screenshot({path:dir+'preview.jpg',quality:95});
  if(autumn){
   await p.click('#zoom');
   assert.equal(await p.getAttribute('#zoom','aria-pressed'),'true');
   assert.equal(await p.evaluate(()=>Math.round(document.querySelector('#after').getBoundingClientRect().width/document.querySelector('#photo').clientWidth)),4);
   if(i===0)await p.screenshot({path:dir+'close.jpg',quality:98});
   await p.click('#zoom');
  }
  await p.locator('#drag').focus();await p.keyboard.press('Home');assert.equal(await p.getAttribute('#drag','aria-valuenow'),'0');
  await p.keyboard.press('End');assert.equal(await p.getAttribute('#drag','aria-valuenow'),'100');
  const box=await p.locator('#drag').boundingBox();
  await p.mouse.move(box.x+box.width*.81,box.y+box.height*.5);
  await p.mouse.down();await p.mouse.move(box.x+box.width*.47,box.y+box.height*.65,{steps:5});await p.mouse.up();
  assert.equal(await p.getAttribute('#drag','aria-valuenow'),'47');
  await p.locator('.tools button').nth(1).click();assert.equal(await p.getAttribute('#drag','aria-valuenow'),'50');
  console.log('Pair verified',await btn.textContent());
 }
 await p.setViewportSize({width:390,height:780});await p.screenshot({path:dir+'compare-phone.jpg'});
 assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth));
 await p.click('nav button:first-child');
 await p.waitForFunction(()=>document.querySelector('nav button:first-child').getAttribute('aria-pressed')==='true');
 if(autumn)await p.click('#zoom');
 await p.screenshot({path:dir+'narrow.jpg',quality:96});
 for(const width of [320,375,390,415,700,701,768,960,1260]){
   await p.setViewportSize({width,height:760});
   assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth),'overflow '+width)
 }
 assert.deepEqual(errors,[]);
}finally{await b.close()}
