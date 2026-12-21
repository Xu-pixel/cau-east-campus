import {launchBrowser} from './browser.mjs';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {previewSite} from './preview-site.mjs';
import {nearestTime} from '../seasons/lightSlots.mjs';
import {clock} from '../seasons/daylight.mjs';
import assert from 'node:assert/strict';

export async function checkScene({folder,name,viewport={width:1600,height:900}},run){
 const dst='artifacts/checks/'+folder+'/';
 mkdirSync(dst,{recursive:true});
 const report={errors:[],remote:[],tests:[]};
 const b=await launchBrowser();
 let site,archived=false;
 try{
  const p=await b.newPage({viewport,acceptDownloads:true});
  const test=(ok,msg)=>{assert(ok,msg);report.tests.push(msg);console.log(msg)};
  const frame=async (n=3)=>p.evaluate(n=>new Promise(r=>{const a=()=>--n<=0?r():requestAnimationFrame(a);requestAnimationFrame(a)}),n);
  const press=async k=>{await p.keyboard.press(k);await frame(3)};
  const visible=async s=>p.locator(s).isVisible();
  const shot=async name=>p.screenshot({path:dst+name+'.jpg',quality:95});
  const sun=()=>p.locator('#sunLabel').textContent();
  const active=async sel=>await p.getAttribute(sel,'aria-pressed')==='true';
  const hidden=()=>p.evaluate(()=>document.body.classList.contains('hide'));
  async function goto(file){
   archived=file.endsWith('.html');
   await site.goto(file);
   await p.waitForSelector('#loader[hidden]',{state:'attached',timeout:120000});
   const gpu=await p.locator('#device').textContent();
   test(gpu.includes('WebGPU'),gpu);
  }
  async function period(y,m,w){
   if(!await visible('#calendar'))await press('l');
   await p.click('[data-year="'+y+'"]');await p.click('[data-weather="'+w+'"]');
   const minutes=nearestTime(m),expected=clock(minutes);
   // Keep archived comparisons on the same actual clock as the new build.
   if(archived&&!await p.locator('#timeSlots').count())await p.fill('#clockSlider',String(minutes));
   else{
    const slot='[data-hour="'+minutes+'"]';
    await p.click(slot);
    assert(await active(slot));
    assert.equal(await p.locator('[data-hour][aria-pressed=true]').count(),1)
   }
   await frame(5);
   assert.equal(await p.inputValue('#clockSlider'),String(minutes));
   assert.equal(await p.inputValue('#hours'),expected);
   assert(await active('[data-year="'+y+'"]')&&await active('[data-weather="'+w+'"]'));
   assert((await sun()).includes(expected));
   await press('Escape');
  }
  async function capture(tag){
   await press('c');await frame(3);
   if(tag==='summer')await shot('camera');
   const get=p.waitForEvent('download',{timeout:90000});await p.click('#save');
   const item=await get,where=dst+tag+'.png';await item.saveAs(where);
   const bytes=readFileSync(where);
   test(bytes.readUInt32BE(16)===viewport.width&&bytes.readUInt32BE(20)===viewport.height&&bytes.length>100000,'capture '+tag+' '+bytes.length);
   await frame(6);
   assert.deepEqual(await p.locator('#view').evaluate(o=>[o.width/o.height>1.77,o.width/o.height<1.79]),[true,true]);
  }
  async function setView(id,y,t,w){
   await p.evaluate(n=>document.querySelector('[data-place="'+n+'"]').click(),id);
   await period(y,t,w);await frame(27);
   assert(await active('[data-place="'+id+'"]'));assert.equal(await p.inputValue('#clockSlider'),String(nearestTime(t)))
  }
  p.setDefaultTimeout(25000);
  p.on('pageerror',e=>{console.warn(e.message.slice(0,265));report.errors.push(e.stack)});
  p.on('console',e=>{if(e.type()==='error'){console.warn(e.text().slice(0,140));report.errors.push(e.text().slice(0,550))}});
  site=await previewSite(p,report.remote);
  await run({p,dst,goto,frame,press,visible,shot,sun,active,hidden,period,capture,setView,test,report});
 }finally{
  await b.close();await site?.close();
  writeFileSync(dst+name+'.json',JSON.stringify(report,null,2));
 }
}
