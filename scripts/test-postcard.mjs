import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {launchBrowser} from './browser.mjs';
import {previewSite} from './preview-site.mjs';
import {photoViews} from '../grade/photoViews.mjs';

const out=resolve('artifacts/postcard');
await mkdir(out,{recursive:true});
const browser=await launchBrowser(),errors=[];
async function check(touch){
 const key=touch?'touch':'desktop';
 async function openPage(){
  const page=await browser.newPage({
   viewport:touch?{width:390,height:844}:{width:1280,height:768},
   isMobile:touch,hasTouch:touch,deviceScaleFactor:touch?2:1,acceptDownloads:true
  });
  page.on('pageerror',e=>{errors.push(e.message);console.warn(e.message)});
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,240))});
  await page.addInitScript(()=>{
   Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async v=>{window.shared=v}}})
  });
  return page
 }
 let page=await openPage();
 const site=await previewSite(page,errors);
 const snap=name=>page.screenshot({path:resolve(out,key+'-'+name+'.png')});
 const click=id=>touch?page.tap(id):page.click(id);
 const download=async(id,name)=>{
  const ready=page.waitForEvent('download',{timeout:15000});
  await click(id);const file=await ready;
  await file.saveAs(resolve(out,key+'-'+name+'.png'));
  assert.match(file.suggestedFilename(),/\.png$/)
 };
 const idle=()=>page.waitForSelector('#loader[hidden]',{state:'attached',timeout:120000});
 const ready=()=>page.waitForFunction(()=>document.querySelector('#pcImage')?.naturalWidth&&
  !document.querySelector('#pcSave')?.disabled);
 const overflow=async selectors=>{
  const problems=await page.evaluate(sel=>Array.from(document.querySelectorAll(sel)).flatMap(e=>{
   if(!e.getClientRects().length)return [];
   const b=e.getBoundingClientRect();
   return b.x< -1||b.y< -1||b.right>innerWidth+1||b.bottom>innerHeight+1||e.clientWidth<e.scrollWidth-1?[e.id||e.className]:[]
  }),selectors);
  assert.deepEqual(problems,[])
 };
 try{
  const downloads=[];
  page.on('request',r=>downloads.push(r.url()));
  await page.goto(site.base+'?map=1&from=a&to=%3Cimg%3E&device=desktop');
  await page.waitForSelector('#aShare:enabled');
  assert.equal(await page.inputValue('#aFrom'),'东南门');
  await page.fill('#aTo','ICB');await page.keyboard.press('Enter');
  const to=await page.inputValue('#aTo');assert.match(to,/国际学院/);
  assert.equal(new URL(page.url()).searchParams.get('to'),to);
  const info=await page.textContent('#aResult');
  await click('#aShare');const path=await page.evaluate(()=>window.shared);
  assert.equal(new URL(path).searchParams.has('device'),false);
  await page.goto(path);await page.waitForSelector('#aShare:enabled');
  assert.equal(await page.inputValue('#aTo'),to);
  assert.equal(await page.textContent('#aResult'),info);
  await overflow('#aShare,#aResult,#aGoMap,#aCanvas,#aStage > h1');
  await snap('map');
  await click('#aSwap');
  assert.equal(new URL(page.url()).searchParams.get('from'),to);
  await page.evaluate(()=>{navigator.clipboard.writeText=async()=>{throw Error('denied')}});
  await click('#aShare');await page.waitForSelector('.manual-copy[open]');
  assert.equal(new URL(await page.inputValue('.manual-copy input')).searchParams.get('from'),to);
  await click('.manual-copy button');
  assert.equal(downloads.filter(s=>/geometry-|three-web|starter-|\/postcard-/.test(s)).length,0);
  await click('#aSwap');
  if(touch){
   await page.setViewportSize({width:320,height:568});
   await overflow('#aPrintRoute,#aShare,#aResult,#aGoMap,#aCanvas,#aStage > h1');
   await snap('map-small');await page.setViewportSize({width:390,height:844})
  }
  await click('[data-zoom="0"]');await click('#aPrintRoute');await ready();
  assert.equal(await page.textContent('#postOffice h2'),'步行路线图');
  assert.equal(await page.locator('#pcImage').evaluate(i=>i.naturalWidth),1200);
  await snap('route-preview');await download('#pcSave','route');
  await click('[data-stock="ink"]');await ready();
  await page.fill('#pcNote','明天九点，校门口见');await ready();
  await download('#pcSave','route-note');
  await page.keyboard.press('Escape');await page.waitForSelector('#postOffice',{state:'detached'});
  assert.equal(await page.inputValue('#aTo'),to);
  assert.equal(downloads.filter(s=>/geometry-|three-web|starter-|\/app-|\/engine-/.test(s)).length,0);
  console.log(key,'map',info,decodeURI(path));
  const entry=touch?'?renderer=webgl&device=mobile&light=4#38':'?light=8#79';
  await page.goto(site.base+entry,{waitUntil:'domcontentloaded'});
  await idle();
  await page.waitForFunction(()=>{const {light,draw}=document.querySelector('#view').dataset;return light==='ready'&&draw!=='lite'},null,{timeout:90000});
  await page.waitForTimeout(750);
  const title=await page.title();
  await click('#camera');await snap('menu');
  await click('#postcard');await ready();
  await overflow('#postOffice,#pcImage,#pcNote,#pcCopy,#pcSave');
  await snap('paper');
  await download('#pcSave','card');
  await click('[data-stock=ink]');
  await page.fill('#pcNote','在东区，等你来。');
  await ready();await page.waitForTimeout(350);await snap('ink');
  await download('#pcSave','written');
  await click('#pcCopy');const link=await page.evaluate(()=>window.shared);
  await writeFile(resolve(out,key+'-url.txt'),link);
  assert.equal(new URL(link).hash,touch?'#38':'#79');
  assert.equal(new URL(link).searchParams.has('device'),false);
  assert.equal(new URL(link).searchParams.has('renderer'),false);
  assert.ok(new URL(link).searchParams.has('shot'));
  if(touch){
   await page.setViewportSize({width:844,height:390});
   await page.waitForTimeout(220);await snap('wide');
   await overflow('#pcImage,#pcNote,#pcSave');
   await page.setViewportSize({width:390,height:844})
  }
  await page.keyboard.press('Escape');await page.waitForSelector('#postOffice',{state:'detached'});
  await click('#camera');await download('#save','plain');
  const reopen=new URL(link);
  if(touch){reopen.searchParams.set('renderer','webgl');reopen.searchParams.set('device','mobile')}
  await page.goto(reopen.href);
  await idle();
  await page.keyboard.press('o');await ready();
  await click('#pcCopy');
  const copy=await page.evaluate(()=>window.shared);
  assert.equal(copy,link,'camera link changed during restore');
  assert.equal(await page.title(),title,'postcard lost its landmark title');
  console.log(key,'view',link,'roundtrip',await page.title());
  await click('[data-close-card]');await snap('reopen');

  // A photo link can work on first load and lose the custom lens on reload
  // if the album replaces its numeric bookmark with a plain #photo-N.
  const n=touch?photoViews.length:1;
  const photo=async number=>{
   await page.waitForFunction(i=>!document.querySelector('#photoBar').hidden&&
    parseInt(document.querySelector('#photoCount').textContent,10)===i,number);
  };
  const copyPhoto=async()=>{
   await page.evaluate(()=>{window.shared=null});
   await click('#postcard');await ready();await click('#pcCopy');
   await page.waitForFunction(()=>!!window.shared);
   const url=await page.evaluate(()=>window.shared);
   await click('[data-close-card]');await page.waitForSelector('#postOffice',{state:'detached'});
   return url
  };
  await page.evaluate(i=>location.hash='photo-'+i,n);await photo(n);
  await click('#localeToggle');await click('#camera');
  if(!await page.locator('#advanced').evaluate(d=>d.open))await click('#advanced summary');
  const lens=page.locator('#set-fov'),original=await lens.inputValue();
  await lens.press('Home');
  const adjusted=await lens.inputValue();
  assert.notEqual(adjusted,original,'the test must change the photo lens');
  const shared=await copyPhoto(),target=new URL(shared);
  assert.ok(target.searchParams.get('shot'));
  assert.equal(target.searchParams.get('lang'),'en');
  assert.match(target.hash,/^#\d+$/);
  if(touch){target.searchParams.set('renderer','webgl');target.searchParams.set('device','mobile')}

  // The recipient has a fresh browser profile. Retire the sender first to
  // keep this test within the memory budget of a single campus scene.
  await page.close();page=await openPage();
  await page.route(/^https?:/,route=>{
   const address=new URL(route.request().url());
   if(address.origin===new URL(site.base).origin)return route.continue();
   errors.push(address.href);return route.abort()
  });
  await page.goto(target.href,{waitUntil:'domcontentloaded'});await idle();await photo(n);
  assert.equal(await page.inputValue('#set-fov'),adjusted,'first visit lost the photo lens');
  const address=page.url();
  await page.reload({waitUntil:'domcontentloaded'});await idle();await photo(n);
  assert.equal(await page.inputValue('#set-fov'),adjusted,'refresh lost the photo lens at '+address);
  await click('#camera');
  assert.equal(await copyPhoto(),shared,'a forwarded photo must reproduce the same camera, light and language');
  const next=n%photoViews.length+1;
  await click('#photoNext');await photo(next);
  assert.equal(new URL(page.url()).hash,'#photo-'+next);
  assert.notEqual(await page.inputValue('#set-fov'),adjusted);
  await click('#photoPrev');await photo(n);
  assert.equal(new URL(page.url()).hash,'#photo-'+n);
  assert.equal(await page.inputValue('#set-fov'),original,'ordinary album navigation should use the recorded lens');
  console.log(key,'photo',n,'opened, refreshed, forwarded and switched successfully')
 }catch(err){await snap('failure').catch(()=>{});throw err}
 finally{await page.close();await site.close()}
}
try{
 if(!process.argv.includes('--mobile-only'))await check(false);
 if(!process.argv.includes('--desktop-only'))await check(true);
 assert.deepEqual(errors,[])
}finally{await browser.close()}
