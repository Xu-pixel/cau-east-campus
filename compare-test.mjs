import {chromium} from 'playwright-core';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});
try {
 const p=await b.newPage({viewport:{width:1536,height:940}});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('request',r=>{if(/^http/.test(r.url()))errors.push(r.url())});
 await p.context().setOffline(true);
 await p.goto(pathToFileURL(resolve(process.argv[2]||'同机位对照.html')).href);
 const dir='seasons-check/proof/';
 for(let i of [0,1,2,3]){
  const btn=p.locator('nav button').nth(i);
  if(i)await btn.click();
  await p.waitForFunction(i=>document.querySelectorAll('nav button')[i].getAttribute('aria-pressed')==='true',i);
  assert(await p.evaluate(()=>[...document.querySelectorAll('img')].every(img=>img.naturalWidth===3840&&img.naturalHeight===2160)));
  if(!i)await p.screenshot({path:dir+'preview.jpg',quality:95});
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
 assert.deepEqual(errors,[]);
}finally{await b.close()}
