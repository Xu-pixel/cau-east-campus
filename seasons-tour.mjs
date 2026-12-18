import {chromium} from 'playwright-core';
import {readFileSync,writeFileSync,mkdirSync,statSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const dst='seasons-check/story/';mkdirSync(dst,{recursive:true});
const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--force-high-performance-gpu','--use-angle=d3d11','--disable-background-timer-throttling','--disable-background-networking']});
const p=await b.newPage({viewport:{width:1280,height:720},acceptDownloads:true});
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

 const sun=()=>p.locator('#sunLabel').textContent();
 await press("b");await press("l");await p.click('[data-year="2"]');await p.fill('#clockSlider','961');await p.check('#follow');await press("l");await frame(12);
 const before=await sun();test(before.includes('秋季')&&before.includes('16:01'),before);
 await press('t');
 const started=Date.now();
 await p.waitForFunction(()=>document.body.classList.contains('hide'));
 for(let s of [2.5,9,15,20,26,32,38,44,50,57]){
  let remain=s*1000+started-Date.now();if(remain>0)await p.waitForTimeout(remain);
  assert.equal(await sun(),before);
  await shot('tour-'+Math.round(s))
 }
 await p.waitForFunction(()=>!document.body.classList.contains('hide'),null,{timeout:24000});
 const elapsed=Date.now()-started;
 test(elapsed>58000&&elapsed<70000,'Tour duration '+elapsed+'ms');
 test(await sun()===before&&await p.getAttribute('[data-place="58"]','aria-pressed')==='true','Camera and calendar restored');
 await frame(18);await shot('return');
 await p.click('#view',{position:{x:520,y:393}});await frame(4);
 const locked=await p.evaluate(()=>document.pointerLockElement?.id);
 if(locked)console.log('pointer lock',locked);
 await p.mouse.move(621,481,{steps:14});await p.keyboard.down('w');await frame(24);await p.keyboard.up('w');await frame(14);await press('l');await frame(9);
 test(await visible('#calendar'),'Open controls after mouse look and walk');
 test(!report.errors.length&&!report.remote.length,'WebGPU offline tour');
}finally{writeFileSync(dst+'tour.json',JSON.stringify(report,null,2));await b.close()}
