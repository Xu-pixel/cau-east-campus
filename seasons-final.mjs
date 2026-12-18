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
 await goto(process.argv[2]||'seasons/cinema.html');
 await p.waitForSelector('#loader[hidden]',{state:'attached',timeout:120000});

 const gpu=await p.locator('#device').textContent();test(gpu.includes('WebGPU'),gpu);
 const sun=()=>p.locator('#sunLabel').textContent(),active=async sel=>await p.getAttribute(sel,'aria-pressed')==='true';
 const hidden=()=>p.evaluate(()=>document.body.classList.contains('hide'));
 await frame(36);await shot('home');
 await p.click('#calendarToggle');await shot('calendar');
 test(await visible('#calendar')&&await p.inputValue('#clockSlider')==='813'&&await active('[data-year="1"]'),'Default summer 13:33');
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
 await p.fill('#hours','07:26');await p.keyboard.press('Tab');await frame(6);
 test((await sun()).includes('07:26') && await p.inputValue('#clockSlider')==='446','Clock input and slider');
 for(let i=0;i<5;i++){await p.click('[data-hour="'+i+'"]');await frame(2)}
 test((await sun()).includes('21:15'),'Five quick times');
 await p.click('[data-weather="1"]');await p.click('[data-year="2"]');
 await p.check('#follow');await press('l');
 const before=await sun();await press('t');await frame(20);
 test(await hidden()&&await sun()===before,'Fixed sky on 60s tour');
 await press('t');await frame(3);test(!await hidden()&&await sun()===before,'Returns to prior lighting');
 await press('l');await p.uncheck('#follow');await p.click('#resetSky');await press('Escape');
 await press('t');await frame(12);test(await hidden()&&await sun()!=='夏季　13:33　晴朗','Director lighting');
 await press('Escape');test(!await hidden()&&(await sun()).includes('13:33'),'Custom sky restored');
 await press('g');test(await active('[data-place="52"]'),'Residence');
 await press('b');test(await active('[data-place="58"]'),'Return to grass');
 await press('Space');await frame(10);test(await active('#walk'),'Autowalk near grass');await press('Space');await press('b');
 await press('h');test(await hidden(),'Hide controls');await press('h');
 await press('c');await p.locator('#advanced').evaluate(e=>e.open=true);await p.selectOption('#quality','ultra');await frame(22);
 const pixels=await p.locator('#view').evaluate(c=>[c.width,c.height]);
 console.log('Ultra resolution',pixels);test(pixels[0]>1600,'Supersampled viewport');await p.selectOption('#quality','fine');
 await press('Escape');await press('b');
 for(const [tag,y,m,w] of [['summer',1,813,0],['spring',0,778,2],['autumn',2,965,0],['winter',3,1000,3]]){
   await period(y,m,w);await frame(15);await capture(tag);
 }
 await p.evaluate(()=>document.querySelector('[data-place="60"]').click());
 for(const [tag,y,m,w] of [['garden-spring',0,785,0],['garden-summer',1,971,2],['garden-autumn',2,952,0],['garden-winter',3,1000,3]]){
   await period(y,m,w);await frame(12);await capture(tag);
 }
 await p.setViewportSize({width:886,height:528});await frame(9);await p.click('#calendarToggle');await p.click('[data-year="0"]');await p.click('[data-weather="1"]');
 await p.click('#resetSky');await press('Escape');await frame(4);
 test((await sun()).includes('13:33'),'Compact window and reset');
 test(!report.errors.length&&!report.remote.length,'No rendering errors, offline');
}finally{writeFileSync(dst+'final.json',JSON.stringify(report,null,2));await b.close()}
