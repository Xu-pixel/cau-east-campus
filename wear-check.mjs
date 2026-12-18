import {chromium} from 'playwright-core';
import {readFileSync,writeFileSync,mkdirSync,statSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const dst='seasons-check/proof/';mkdirSync(dst,{recursive:true});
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
 await goto(process.argv[2]||'seasons/cinema.html');
 await p.waitForSelector('#loader[hidden]',{state:'attached',timeout:120000});

 const gpu=await p.locator('#device').textContent();test(gpu.includes('WebGPU'),gpu);
 const sun=()=>p.locator('#sunLabel').textContent(),active=async sel=>await p.getAttribute(sel,'aria-pressed')==='true';
 const hidden=()=>p.evaluate(()=>document.body.classList.contains('hide'));
 async function capture(tag){
  await press('c');await frame(3);
  if(tag==='summer')await shot('camera');
  const get=p.waitForEvent('download',{timeout:90000});await p.click('#save4');
  const item=await get,where=dst+tag+'.png';await item.saveAs(where);
  const bytes=readFileSync(where);
  test(bytes.readUInt32BE(16)===3840&&bytes.readUInt32BE(20)===2160&&bytes.length>900000,'4K capture '+tag+' '+bytes.length);
  await p.waitForSelector('#captureStatus',{state:'hidden'});await frame(6);
  assert.deepEqual(await p.locator('#view').evaluate(o=>[o.width/o.height>1.77,o.width/o.height<1.79]),[true,true]);
 }

 const wear=async (pct)=>{
  if(!await visible('#calendar'))await press('l');
  await p.fill('#wear',String(pct));await frame(4);
  assert.equal(await p.textContent('#wearLevel'),pct+'%');
  await press('Escape');await frame(23);
 };
 async function setView(id,y,t,w){
  await p.evaluate(n=>document.querySelector('[data-place="'+n+'"]').click(),id);
  await press('l');
  await p.click('[data-year="'+y+'"]');await p.click('[data-weather="'+w+'"]');
  await p.fill('#clockSlider',String(t));await press('Escape');await frame(27);
  assert(await active('[data-place="'+id+'"]'));assert.equal(await p.inputValue('#clockSlider'),String(t))
 }
 await frame(38);
 test(await active('[data-place="58"]')&&await p.inputValue('#wear')==='100','Garden and standard wear at launch');
 await press('l');await shot('panel');await press('Escape');
 for(const [tag,place,y,t,w] of [['road',55,2,914,0],['seat',26,3,875,0],['garden',60,2,981,0],['lawn',58,1,813,0]]){
  await setView(place,y,t,w);
  for(const k of [0,100]){
   await wear(k);
   await capture(tag+k);
   assert.equal(await p.inputValue('#wear'),String(k));
  }
 }
 await wear(140);await setView(17,0,873,1);await shot('limit');
 await press('l');await p.locator('#wear').focus();await press('ArrowLeft');
 test(await p.inputValue('#wear')==='135','Keyboard adjustment');
 await p.click('#resetSky');await frame(8);await press('Escape');
 test(await p.inputValue('#wear')==='100'&&await p.inputValue('#clockSlider')==='813','Reset wear and clock');
 await setView(61,0,561,0);await press('h');await frame(18);await shot('climb');await press('h');
 await setView(55,2,972,2);await press('h');await frame(18);await shot('rain');await press('h');
 await setView(58,3,961,3);await press('h');await frame(18);await shot('winter');await press('h');
 await p.setViewportSize({width:390,height:780});await press('l');await frame(10);await shot('phone');
 test(await p.evaluate(()=>{const c=document.querySelector('#calendar'),r=c.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&c.scrollWidth<=c.clientWidth+2}),'Mobile panel fits');
 await p.setViewportSize({width:1130,height:544});await frame(8);await shot('short');await p.click('#resetSky');
 await press('Escape');await press('k');await frame(6);
 test(await active('[data-place="61"]'),'K opens wall');await press('b');test(await active('[data-place="58"]'),'B opens lawn');
 test(!report.errors.length&&!report.remote.length,'Offline, zero rendering errors');
}finally{writeFileSync(dst+'check.json',JSON.stringify(report,null,2));await b.close()}
