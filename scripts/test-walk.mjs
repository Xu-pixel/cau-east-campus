import {tatamiIds} from './tatami.mjs';
import {scans} from './asset-lib.mjs';
import {launchBrowser} from './browser.mjs';
import {previewSite} from './preview-site.mjs';
import assert from 'node:assert/strict';

const file=process.argv[2]||'';
const browser=await launchBrowser();
const page=await browser.newPage({viewport:{width:1280,height:720}});
const errors=[];
page.on('pageerror',e=>errors.push(e.message));
const locked=state=>page.waitForFunction(s=>(document.pointerLockElement===document.getElementById('view'))===s&&
 document.getElementById('aim').hidden!==s,state,{timeout:4500});
const menu=(key,id)=>page.keyboard.press(key).then(()=>page.locator('#'+id).waitFor({state:'visible'}));
let site;
try{
 site=await previewSite(page,errors);
 await site.goto(file);
 if(!file){
  await page.click('[data-device="desktop"]');
  await page.click('#freeCampus')
 }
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
 console.log('Esc, manual recapture, light and camera controls, click and photo link OK');
 if(!file){
  const requests=[];
  page.on('request',r=>requests.push(r.url()));
  await page.addInitScript(()=>Object.defineProperty(navigator,'gpu',{value:undefined}));
  await site.goto('');
  await page.click('[data-device="desktop"]');
  await page.locator('#freeCampus').click();
  await page.locator('#loader').waitFor({state:'hidden',timeout:120000});
  assert.equal(await page.textContent('#rendererName'),'WebGL 2');
  assert(!requests.some(url=>/three-webgpu-|\.hdr$/.test(url)));
  await page.waitForSelector('#view[data-detail="ready"]',{timeout:60000});
  const maps=requests.filter(url=>url.endsWith('.jpg'));
  assert.equal(maps.length,scans.length+1);
  const bank=maps.some(url=>url.includes('/tatami-'))?[...tatamiIds,...scans.slice(9)]:scans;
  for(const id of [...bank,'asphalt']){
   assert(maps.some(url=>url.includes('/assets/'+id+'-')),id)
  }
  await menu('m','mapBox');
  await page.selectOption('#destinations',{label:'攀岩墙'});
  assert.match(await page.textContent('#hint'),/攀岩墙/);
  await page.keyboard.press('v');
  await page.waitForFunction(()=>Number(document.getElementById('meters').textContent)>7);
  await page.keyboard.press('v');
  assert.equal(await page.getAttribute('#fly','aria-pressed'),'false');
  assert.deepEqual(errors,[]);
  console.log('Same entry without WebGPU: WebGL, climbing wall, flight and landing OK');
 }
} catch(e){
 console.error(await page.evaluate(()=>[document.activeElement.id,document.pointerLockElement?.id,
 document.getElementById('lookHint').textContent,document.getElementById('hint').textContent]),errors);
 throw e
} finally {await browser.close();await site?.close()}
