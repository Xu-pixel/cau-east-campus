import {chromium} from 'playwright-core';
import {readFileSync,mkdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';

const [file='seasons/东校区漫游·光影优化.html',comparison]=process.argv.slice(2);
const snow=file.includes('厚雪');
const nature=snow||process.argv[4]==='nature'||file.includes('风与雪');
const out=snow?'seasons-check/snow-ui/':nature?'seasons-check/nature-ui/':'seasons-check/light-ui/';
mkdirSync(out,{recursive:true});
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge',headless:true,
 args:['--force-high-performance-gpu','--use-angle=d3d11','--disable-background-networking']});
const p=await browser.newPage({viewport:{width:1440,height:900},acceptDownloads:true});
const errors=[];
const wait=n=>p.evaluate(n=>new Promise(resolve=>{
 function next(){if(--n>0)requestAnimationFrame(next);else resolve(true)}
 requestAnimationFrame(next)
}),n);
const goto=f=>p.goto(pathToFileURL(resolve(f)).href,{timeout:90000});
const shot=s=>p.screenshot({path:out+s+'.jpg',quality:94});
p.on('pageerror',e=>errors.push(e.message.slice(0,300)));
p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,300))});
p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url().slice(0,300))});
try{
 await p.context().setOffline(true);
 if(comparison&&comparison!=='nature'){
  await goto(comparison);
  assert.equal(await p.locator('#gallery button').count(),11);
  await shot('comparison');
  const range=await p.locator('#slider').boundingBox();
  const at=x=>[range.x+range.width*x,range.y+range.height*.5];
  await p.mouse.move(...at(.44));await p.mouse.down();
  await p.mouse.move(...at(.76),{steps:8});await p.mouse.up();
  assert(Math.abs(+await p.inputValue('#slider')-76)<3);
  await p.click('[data-pos="0"]');
  assert.equal(await p.inputValue('#slider'),'0');
  for(let i=0;i<11;i++){
   await p.locator('#gallery button').nth(i).click();
   const ok=await p.evaluate(async()=>{
    const images=[document.getElementById('old'),document.getElementById('current')];
    await Promise.all(images.map(img=>img.decode()));
    return images.every(img=>img.naturalWidth===1600&&img.naturalHeight===900)
   });
   assert(ok,'Missing or mismatched view '+i)
  }
  await p.click('#next');await p.click('[data-pos="50"]');
  await p.setViewportSize({width:390,height:810});
  await p.click('#prev');await shot('mobile');
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  console.log('11 matching pairs, drag, full views, navigation and mobile layout OK')
 }
 await p.setViewportSize({width:2560,height:1440});
 await goto(file);
 await p.waitForSelector('#loader[hidden]',{state:'attached',timeout:120000});
 await wait(34);
 const check=async(id,time,year,sky)=>{
  assert.equal(await p.getAttribute('[data-place="'+id+'"]','aria-pressed'),'true');
  assert.equal(await p.inputValue('#hours'),time);
  assert.equal(await p.getAttribute('[data-year="'+year+'"]','aria-pressed'),'true');
  assert.equal(await p.getAttribute('[data-weather="'+sky+'"]','aria-pressed'),'true');
  assert(await p.locator('#calendar').isHidden());
  console.log(id,await p.textContent('#sunLabel'))
 };
 if(snow)await check(70,'17:57',3,3);
 else if(nature)await check(67,'08:25',2,0);
 else await check(1,'06:23',2,0);
 assert.equal(await p.inputValue('#quality'),'auto');
 assert.deepEqual(await p.locator('#view').evaluate(c=>[c.width,c.height]),[2133,1200]);
 await p.keyboard.press('c');
 await p.locator('#advanced').evaluate(d=>d.open=true);
 await p.selectOption('#quality','fine');await wait(6);
 assert.deepEqual(await p.locator('#view').evaluate(c=>[c.width,c.height]),[3226,1814]);
 await p.keyboard.press('Escape');
 await p.setViewportSize({width:1440,height:810});await wait(12);
 assert.equal(await p.inputValue('#quality'),'fine');
 console.log('Wide-screen default and manual override on resize OK');
 await shot('home');
 for(const [id,time,y,w] of [[60,'06:48',2,0],[42,'17:52',0,0],[3,'18:10',3,3],[2,'18:16',2,0]]){
  await p.keyboard.press('l');
  if(id===60)await shot('presets');
  await p.click('[data-moment="'+id+'"]');await wait(34);
  await check(id,time,y,w)
 }
 if(nature){
  await p.keyboard.press('l');
  await p.click('[data-weather="3"]');
  assert.equal(await p.getAttribute('[data-year="3"]','aria-pressed'),'true');
  assert(await p.isDisabled('#wind'));
  await p.click('[data-year="1"]');
  assert.equal(await p.getAttribute('[data-weather="0"]','aria-pressed'),'true');
  assert(await p.isEnabled('#wind'));
  await p.locator('#wind').focus();await p.keyboard.press('Home');
  assert.equal(await p.textContent('#windLevel'),'无风');
  await p.keyboard.press('End');assert.equal(await p.textContent('#windLevel'),'150%');
  await p.locator('#wind').evaluate(b=>{b.value=82;b.dispatchEvent(new Event('input'))});
  await p.keyboard.press('Escape');
  for(const [id,t,y,w] of [[68,'09:48',0,0],[58,'09:02',1,0],[42,'16:58',3,3],[67,'08:25',2,0]]){
   await p.keyboard.press('l');
   if(id===42)await shot('wind');
   await p.click('[data-moment="'+(id===42?'snow':id)+'"]');await wait(32);
   await check(id,t,y,w)
  }
  if(snow){
   for(const [id,t] of [[69,'11:11'],[70,'17:57']]){
    await p.keyboard.press('l');await p.click('[data-moment="'+id+'"]');await wait(18);
    await check(id,t,3,3)
   }
  }
  console.log('Wind controls, seasonal cover and nature cameras OK')
 }
 await p.keyboard.press('c');
 const saved=p.waitForEvent('download',{timeout:90000});
 await p.click('#save4');
 const path=out+(snow?'snow.png':nature?'ginkgo.png':'twilight.png');
 await (await saved).saveAs(path);
 const bytes=readFileSync(path);
 assert.deepEqual([bytes.readUInt32BE(16),bytes.readUInt32BE(20)],[3840,2160]);
 await p.waitForSelector('#captureStatus',{state:'hidden'});
 assert.deepEqual(errors,[]);
 console.log('Offline WebGPU and 4K PNG OK',bytes.length)
}finally{
 if(errors.length)console.error(errors.slice(0,4));
 await browser.close()
}
