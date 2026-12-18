import {chromium} from 'playwright-core';
import {readFileSync,writeFileSync,mkdirSync,statSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
// An optional 1.2.0 HTML lets us compare exactly the same lens, weather and time.
const baseline=process.argv[2]==='--previous', tag=baseline?'old':'new';
const dst='seasons-check/autumn/';mkdirSync(dst,{recursive:true});
const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--force-high-performance-gpu','--use-angle=d3d11','--disable-background-timer-throttling','--disable-background-networking']});
const p=await b.newPage({viewport:{width:1600,height:900},acceptDownloads:true});
const report={errors:[],remote:[],tests:[]};
const test=(ok,msg)=>{assert(ok,msg);report.tests.push(msg);console.log(msg)};
const frame=async (n=3)=>p.evaluate(n=>new Promise(r=>{const a=()=>--n<=0?r():requestAnimationFrame(a);requestAnimationFrame(a)}),n);
const press=async k=>{await p.keyboard.press(k);await frame(3)};
const visible=async s=>p.locator(s).isVisible();
const shot=async name=>p.screenshot({path:dst+name+'.jpg',quality:95});
const goto=async u=>p.goto(pathToFileURL(resolve(u)).href,{timeout:120000});
p.setDefaultTimeout(25000);
p.on('pageerror',e=>{console.warn(e.message.slice(0,265));report.errors.push(e.stack)});
p.on('console',e=>{if(e.type()==='error'){console.warn(e.text().slice(0,140));report.errors.push(e.text().slice(0,550))}});
p.on('request',r=>{if(/^http/.test(r.url()))report.remote.push(r.url())});
try{
 await p.context().setOffline(true);
 if(baseline){
   const previous=readFileSync(process.argv[3],'utf8');
   const camera='[30,1.67,34,29,11,76,47]';
   assert(previous.includes(camera));
   // This older build had no camera 66. Substitute only #46 in a local test copy.
   writeFileSync(dst+'baseline.html',previous.replace(camera,'[11.69,1.67,56.65,12.34,1.71,78.65,50.24]'));
   await goto(dst+'baseline.html');
 }else await goto(process.argv[2]||'seasons/东校区漫游·金秋.html');
 await p.waitForSelector('#loader[hidden]',{state:'attached',timeout:120000});

 const gpu=await p.locator('#device').textContent();test(gpu.includes('WebGPU'),gpu);
 const sun=()=>p.locator('#sunLabel').textContent(),active=async sel=>await p.getAttribute(sel,'aria-pressed')==='true';
 const hidden=()=>p.evaluate(()=>document.body.classList.contains('hide'));
 async function capture(tag){
  await press('c');await frame(3);

  const get=p.waitForEvent('download',{timeout:90000});await p.click('#save4');
  const item=await get,where=dst+tag+'.png';await item.saveAs(where);
  const bytes=readFileSync(where);
  test(bytes.readUInt32BE(16)===3840&&bytes.readUInt32BE(20)===2160&&bytes.length>900000,'4K capture '+tag+' '+bytes.length);
  await p.waitForSelector('#captureStatus',{state:'hidden'});await frame(6);
  assert.deepEqual(await p.locator('#view').evaluate(o=>[o.width/o.height>1.77,o.width/o.height<1.79]),[true,true]);
 }

 async function setView(id,y,t,w){
  await p.evaluate(n=>document.querySelector('[data-place="'+n+'"]').click(),id);
  await press('l');
  await p.click('[data-year="'+y+'"]');await p.click('[data-weather="'+w+'"]');
  await p.fill('#clockSlider',String(t));await press('Escape');await frame(27);
  assert(await active('[data-place="'+id+'"]'));assert.equal(await p.inputValue('#clockSlider'),String(t))
 }
 await frame(32);
 if(!baseline){
   test(await active('[data-place="66"]')&&(await sun()).includes('秋季')&&(await sun()).includes('06:28'),'Autumn entrance on north stairs at 06:28');
   await shot('entrance');
 }
 for(const [key,id,y,t] of [['north',baseline?46:66,2,388],['avenue',42,2,835],['library',16,2,855],['planting',42,0,832]]){
   await setView(id,y,t,0);await capture(key+'-'+tag);
 }
 if(!baseline){
   await setView(66,2,388,0);
   await press('h');await p.click('#view',{position:{x:782,y:430}});await frame(4);
   test((await p.evaluate(()=>document.pointerLockElement?.id))==='view','Pointer lock');
   for(const [n,x,y] of [[1,817,416],[2,729,413],[3,765,390],[4,782,430]]){
     await p.mouse.move(x,y,{steps:11});await frame(21);await shot('pan'+n);
   }
   await p.keyboard.down('w');await frame(25);await p.keyboard.up('w');await frame(17);await shot('approach');
   await p.evaluate(()=>document.exitPointerLock());await frame(6);await press('h');
   await setView(66,2,388,0);await press('Space');await frame(11);
   test(await active('#walk'),'Walking route from north stairs');
   await press('Space');
   await setView(66,2,930,2);await frame(20);await shot('rain');
   await setView(42,3,793,3);await shot('winter');
   await setView(42,1,840,0);await shot('summer');
   await press('k');await frame(18);test(await active('[data-place="61"]'),'K still opens climbing wall');
   await press('g');await frame(18);test(await active('[data-place="52"]'),'G still opens the dormitory');
   await press('l');await p.click('#resetSky');await frame(6);test((await sun()).includes('06:28'),'Reset to autumn dawn');
 }
 test(!report.errors.length&&!report.remote.length,'Offline WebGPU');
}finally{writeFileSync(dst+tag+'.json',JSON.stringify(report,null,2));await b.close()}
