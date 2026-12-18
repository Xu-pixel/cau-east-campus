import {chromium} from 'playwright-core';
import {readFileSync,writeFileSync,mkdirSync,statSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const dst='seasons-check/test/';mkdirSync(dst,{recursive:true});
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
 await goto(process.argv[2]||'seasons/东校区漫游·攀岩墙.html');
 await p.waitForSelector('#loader[hidden]',{state:'attached',timeout:120000});

 const gpu=await p.locator('#device').textContent();test(gpu.includes('WebGPU'),gpu);
 const sun=()=>p.locator('#sunLabel').textContent(),active=async sel=>await p.getAttribute(sel,'aria-pressed')==='true';
 const hidden=()=>p.evaluate(()=>document.body.classList.contains('hide'));
 async function period(y,m,w){
  if(!await visible('#calendar'))await press('l');
  await p.click('[data-year="'+y+'"]');await p.click('[data-weather="'+w+'"]');
  await p.fill('#clockSlider',String(m));await frame(5);
  let expected=String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
  assert.equal(await p.inputValue('#hours'),expected);
  assert(await active('[data-year="'+y+'"]')&&await active('[data-weather="'+w+'"]'));
  assert((await sun()).includes(expected));
  await press('Escape');
 }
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

 await frame(40);await shot('home-rock');
 test(await active('[data-place="61"]')&&await p.inputValue('#clockSlider')==='561'&&await active('[data-year="0"]'),'Start at wall, spring 09:21');
 await press('c');await shot('camera-rock');await press('Escape');
 await capture('front');
 for (const [id,tag] of [[62,'holds'],[63,'air'],[64,'east'],[65,'south']]){
  await press('c');await p.click('[data-place="'+id+'"]');await frame(24);
  test(await active('[data-place="'+id+'"]'),'View '+id);
  if(id<=63)await capture(tag);else {await press('h');await shot(tag);await press('h')}
 }
 await press('b');test(await active('[data-place="58"]'),'Can switch to grass');
 await press('g');test(await active('[data-place="52"]'),'Can switch to residence');
 await press('k');test(await active('[data-place="61"]'),'K returns to wall');
 await p.mouse.move(800,450);await p.mouse.wheel(0,90);await frame(12);await shot('wheel');
 await press('k');await press('Space');await frame(15);test(await active('#walk'),'Walk towards wall');
 await p.waitForFunction(()=>document.querySelector('#walk').getAttribute('aria-pressed')==='false',null,{timeout:48000});
 await frame(17);await shot('walk-end');test(await active('[data-place="61"]'),'Arrived at apron');
 await press('k');await period(3,1250,3);await frame(26);await press('h');await shot('snow');await press('h');
 await press('l');await p.click('#resetSky');await press('Escape');
 test((await sun()).includes('09:21'),'Reset original sky');
 test(!report.errors.length&&!report.remote.length,'No rendering errors, offline');
}finally{writeFileSync(dst+'rock.json',JSON.stringify(report,null,2));await b.close()}
