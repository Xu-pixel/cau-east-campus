import {launchBrowser} from './browser.mjs';
import {previewSite} from './preview-site.mjs';
import {nearestTime} from '../seasons/lightSlots.mjs';
import {writeFileSync,mkdirSync} from 'node:fs';
const [label='base',views='52.4',width=1280,height=720,file='cinema']=process.argv.slice(2);
const dst='artifacts/checks/'+label+'/';mkdirSync(dst,{recursive:true});
const b=await launchBrowser();
const p=await b.newPage({viewport:{width:+width,height:+height}});
let site,errors=[],warnings=[],remote=[];
try{
p.on('pageerror',e=>{console.log(e.message.slice(0,320),e.stack?.slice(0,440));errors.push(e.stack)});
p.on('console',e=>{if(e.type()==='error'){if(errors.length<2)console.log(e.text().slice(0,570));errors.push(e.text())}else if(e.type()==='warning')warnings.push(e.text())});
site=await previewSite(p,remote);
await p.addInitScript(()=>{let orig=GPUDevice.prototype.createShaderModule; window.broken=[];GPUDevice.prototype.createShaderModule=function(d){let obj=orig.call(this,d);obj.getCompilationInfo().then(v=>{let a=v.messages.filter(x=>x.type==='error');if(a.length&&window.broken.length<3)window.broken.push({err:a.map(q=>[q.lineNum,q.message]),code:d.code})});return obj}});
const start=Date.now();await site.goto(file);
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
  const [season,time,weather]=light.split('_').map(Number);
  await p.evaluate(({id,season,time,weather,archived})=>{
   document.querySelector('[data-place="'+id+'"]').click();
   if(time===null){document.querySelector('[data-mode="'+season+'"]').click();return}
   document.querySelector('[data-year="'+season+'"]').click();
   document.querySelector('[data-weather="'+weather+'"]').click();
   const readout=document.querySelector('#clockSlider');
   if(archived&&!document.querySelector('#timeSlots')){
    readout.value=time;readout.dispatchEvent(new Event('input'))
   }else document.querySelector('[data-hour="'+time+'"]').click();
   if(Number(readout.value)!==time)throw Error('Wrong lighting time '+readout.value);
  },{id,season,time:time===undefined?null:nearestTime(time),weather,archived:file.endsWith('.html')});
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
}finally{await b.close();await site?.close()}
