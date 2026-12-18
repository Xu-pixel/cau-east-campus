import {chromium} from 'playwright-core';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {writeFileSync,mkdirSync} from 'node:fs';
const [label='base',views='52.4',width=1280,height=720,file='seasons/cinema.html']=process.argv.slice(2);
const dst='seasons-check/'+label+'/';mkdirSync(dst,{recursive:true});
const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--force-high-performance-gpu','--use-angle=d3d11','--disable-background-timer-throttling','--disable-background-networking']});
const p=await b.newPage({viewport:{width:+width,height:+height}});
let errors=[],warnings=[],remote=[];
try{
p.on('pageerror',e=>{console.log(e.message.slice(0,320),e.stack?.slice(0,440));errors.push(e.stack)});
p.on('console',e=>{if(e.type()==='error'){if(errors.length<2)console.log(e.text().slice(0,570));errors.push(e.text())}else if(e.type()==='warning')warnings.push(e.text())});
p.on('request',r=>{if(/^http/.test(r.url()))remote.push(r.url())});
await p.context().setOffline(true);
await p.addInitScript(()=>{let orig=GPUDevice.prototype.createShaderModule; window.broken=[];GPUDevice.prototype.createShaderModule=function(d){let obj=orig.call(this,d);obj.getCompilationInfo().then(v=>{let a=v.messages.filter(x=>x.type==='error');if(a.length&&window.broken.length<3)window.broken.push({err:a.map(q=>[q.lineNum,q.message]),code:d.code})});return obj}});
const start=Date.now();await p.goto(pathToFileURL(resolve(file)).href,{timeout:65000});
for(let i=0;i<215;i++){
 if(errors.length||await p.locator('#loader').isHidden())break;
 await p.waitForTimeout(400)
}
console.log('startup',Date.now()-start,await p.locator('#status').textContent());
await p.waitForTimeout(600);
if(!errors.length&&await p.locator('#loader').isHidden()){
 console.log(await p.locator('#device').textContent());
 await p.screenshot({path:dst+'home.jpg',quality:94});
 await p.addStyleTag({content:'body>*:not(#view){display:none!important}'});
 for(const view of views.split(',')){
  const [id,light]=view.split('.');
  await p.evaluate(({id,light})=>{document.querySelector('[data-place="'+id+'"]').click();if(light.includes('_')){let [season,time,weather]=light.split('_');document.querySelector('[data-year="'+season+'"]').click();document.querySelector('[data-weather="'+weather+'"]').click();let slider=document.querySelector('#clockSlider');slider.value=time;slider.dispatchEvent(new Event("input"));}else document.querySelector('[data-mode="'+light+'"]').click()},{id,light});
  await p.evaluate(()=>new Promise(r=>{let i=0;function tick(){if(++i>34)r(1);else requestAnimationFrame(tick)}requestAnimationFrame(tick)}));
  if(errors.length)break;
  await p.screenshot({path:dst+view+'.jpg',quality:97});console.log(view,Date.now()-start);
 }
}
const broken=await p.evaluate(()=>window.broken);
for(let [j,row] of broken.entries()){writeFileSync(dst+j+'.wgsl',row.code);console.log('shader',row.err.slice(0,4))}
console.log('problems',errors.length,broken.length,warnings.length,remote.length,warnings[0]?.slice(0,164));
writeFileSync(dst+'errors.json',JSON.stringify({errors:errors.slice(0,15),warnings:warnings.slice(0,8),remote},null,2));
if(errors.length||broken.length||remote.length||await p.locator('#loader').isVisible())process.exitCode=1
}finally{await b.close()}
