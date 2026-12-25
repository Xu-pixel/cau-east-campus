// Verify every selected slot resolves to the requested light volume, even on a cold cache.
import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {launchBrowser} from './browser.mjs';
import {previewSite} from './preview-site.mjs';
import {clock,months,weathers} from '../seasons/daylight.mjs';
import {commonTimes,lightSlots,regularCount,slotIndex} from '../seasons/lightSlots.mjs';

const out=resolve('artifacts/checks/calendar');
mkdirSync(out,{recursive:true});
const report={passed:false,device:'',results:[],requests:[],errors:[],remote:[]};
const {results,requests,errors,remote}=report;
const browser=await launchBrowser();
let site;
try{
 const page=await browser.newPage({viewport:{width:390,height:780},hasTouch:true});
 site=await previewSite(page,remote);
 const binaries=new Map();
 page.on('request',req=>{
  const path=new URL(req.url()).pathname;
  if(!path.endsWith('.bin'))return;
  const entry={path,status:null};
  binaries.set(req,entry);requests.push(entry)
 });
 page.on('response',res=>{
  const entry=binaries.get(res.request());
  if(entry)entry.status=res.status();
  if(res.status()>=400)errors.push(res.status()+' '+res.url())
 });
 page.on('requestfailed',req=>errors.push(req.url()+' '+req.failure()?.errorText));
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,512))});
 // Touch links normally use WebGL 2 with a shorter preset list. This check
 // exercises every volume on WebGPU while keeping the touch layout and
 // the mobile texture budget.
 const url=new URL(site.base);
 url.search=new URLSearchParams({start:'cinema',device:'mobile',renderer:'webgpu'}).toString();
 await page.goto(url.href,{timeout:120000});
 await page.waitForSelector('#loader[hidden]',{state:'attached',timeout:120000});
 await page.waitForSelector('#view[data-light="ready"]');
 assert.equal(requests.filter(r=>/\/gi\d+-/.test(r.path)).length,1,'Only the initial field is requested at startup');
 report.device=await page.textContent('#device');
 report.engine=await page.getAttribute('#view','data-engine');
 assert.match(report.engine||'',/\bwebgpu\b/i,'The calendar requires the WebGPU renderer');
 assert.equal(await page.getAttribute('#view','data-device'),'mobile');
 assert.equal(regularCount,156);
 assert.equal(await page.inputValue('#clockSlider'),'813');
 await page.tap('#calendarToggle');
 assert.deepEqual(await page.locator('[data-hour]').allTextContents(),commonTimes.map(clock));
 await page.tap('[data-weather="1"]');
 assert.equal(await page.inputValue('#hours'),'15:00');
 await page.tap('[data-hour="1077"]');
 await page.tap('[data-weather="3"]');
 assert.equal(await page.getAttribute('[data-year="3"]','aria-pressed'),'true');
 assert(await page.locator('#calendar').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
 await page.screenshot({path:resolve(out,'phone.jpg'),quality:90});
 await page.setViewportSize({width:408,height:320});
 for(let year=0;year<4;year++){
  const season=await page.evaluate(async({year,times})=>{
   const click=(key,n)=>document.querySelector('[data-'+key+'="'+n+'"]').click();
   const active=key=>{
    const buttons=document.querySelectorAll('[data-'+key+'][aria-pressed=true]');
    if(buttons.length!==1)throw Error('Expected one active '+key+', found '+buttons.length);
    return Number(buttons[0].dataset[key])
   };
   const tick=()=>new Promise(resolve=>requestAnimationFrame(resolve));
   const rows=[];
   click('year',year);
   for(let weather=0;weather<=(year===3?3:2);weather++){
    click('weather',weather);
    for(const minutes of times){
     click('hour',minutes);await tick();
     const view=document.querySelector('#view');
     const start=performance.now();
     while(view.dataset.light==='loading'&&performance.now()-start<15000)await tick();
     if(view.dataset.light!=='ready')throw Error('Light field unavailable '+view.dataset.slot);
     rows.push({
      slot:Number(view.dataset.slot),settings:[active('year'),active('hour'),active('weather')],
      minutes:document.querySelector('#clockSlider').value,
      time:document.querySelector('#hours').value,
      label:document.querySelector('#sunLabel').textContent
     })
    }
   }
   return rows
  },{year,times:commonTimes});
  for(const row of season){
   const index=results.length;
   results.push(row);
   assert.deepEqual(row.settings,lightSlots[index],'Calendar selection for slot '+index);
   assert.equal(slotIndex(row.settings),index);
   assert.equal(row.slot,index);
   const [y,t,w]=row.settings;
   assert.equal(row.minutes,String(t));
   assert.equal(row.time,clock(t));
   assert.equal(row.label.trim().replace(/\s+/g,' '),[months[y],clock(t),weathers[w]].join(' '))
  }
  assert.deepEqual(errors,[]);
  console.log(report.device,results.length+'/'+regularCount)
 }
 assert.equal(results.length,regularCount);
 assert.deepEqual(remote,[]);
 const byName=requests.map(r=>r.path.split('/').at(-1));
 assert.equal(byName.filter(n=>n.startsWith('starter-')).length,1);
 assert.equal(byName.filter(n=>n.startsWith('bark-start-')).length,1);
 assert(byName.every(n=>/^(gi\d+|starter|bark-start|lamps1024)-/.test(n)));
 assert(requests.every(r=>r.status===200));
 assert(requests.filter(r=>/\/gi\d+-/.test(r.path)).length<=regularCount+16);
 report.passed=true;
 console.log('All calendar slots passed with on-demand volumes');
}catch(error){
 report.failure=error.message;
 throw error
}finally{
 await browser.close();
 await site?.close();
 writeFileSync(resolve(out,'report.json'),JSON.stringify(report,null,2)+'\n')
}
