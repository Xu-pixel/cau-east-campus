import {chromium} from 'playwright-core';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';

const file=process.argv[2]||'seasons/东校区漫游·厚雪.html';
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge',headless:true,
 args:['--force-high-performance-gpu','--use-angle=d3d11','--disable-background-networking']});
const page=await browser.newPage({viewport:{width:1280,height:720}});
const errors=[];
page.on('pageerror',e=>errors.push(e.message));
const locked=state=>page.waitForFunction(s=>(document.pointerLockElement===document.getElementById('view'))===s&&
 document.getElementById('aim').hidden!==s,state,{timeout:4500});
const menu=(key,id)=>page.keyboard.press(key).then(()=>page.locator('#'+id).waitFor({state:'visible'}));
try{
 await page.context().setOffline(true);
 await page.goto(pathToFileURL(resolve(file)).href);
 await page.locator('#loader').waitFor({state:'hidden',timeout:120000});
 assert(await page.evaluate(()=>document.body.classList.contains('walking')));
 await page.keyboard.down('w');
 await locked(true);
 await page.waitForTimeout(230);
 await page.keyboard.up('w');
 console.log('First movement captures the pointer in walking mode');
 await page.keyboard.press('Escape');
 await locked(false);
 await page.keyboard.press('d');
 await page.waitForTimeout(200);await locked(false);
 await page.keyboard.press('p');await locked(true);
 await menu('l','calendar');await locked(false);
 await page.keyboard.press('Escape');
 await page.keyboard.press('a');await locked(true);
 await menu('c','cameraBox');await locked(false);
 await page.keyboard.press('Escape');
 await page.mouse.click(620,326);await locked(true);
 await page.keyboard.press('p');await locked(false);
 await page.evaluate(()=>location.hash='#1');
 await page.waitForFunction(()=>!document.body.classList.contains('walking'));
 assert.deepEqual(errors,[]);
 console.log('Esc, manual recapture, light and camera controls, click and photo link OK')
} catch(e){
 console.error(await page.evaluate(()=>[document.activeElement.id,document.pointerLockElement?.id,
 document.getElementById('lookHint').textContent,document.getElementById('hint').textContent]),errors);
 throw e
} finally {await browser.close()}
