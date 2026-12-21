// Capture the same public camera links as a visitor, in the original frame
// aspect. Keep the photos and movie files out of the build and Vite server.
import {resolve,join} from 'node:path';
import {mkdirSync} from 'node:fs';
import {launchBrowser} from './browser.mjs';
import {previewSite} from './preview-site.mjs';
import {photoViews} from '../grade/photoViews.mjs';

const [dir='artifacts/checks/field',size='1920',selection='',mode='gpu']=process.argv.slice(2);
const folder=resolve(dir);
mkdirSync(folder,{recursive:true});
const all=['lamps','bridge',...photoViews.map(v=>String(v.number))];
const shots=selection?selection.split(','):all;
if(shots.some(s=>!all.includes(s)))throw Error('Expected lamps, bridge or 1–39');
const gl=mode==='gl';
const browser=await launchBrowser(),page=await browser.newPage(),errors=[];
page.on('pageerror',e=>errors.push(e.message.slice(0,680)));
page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,800))});
const site=await previewSite(page,errors);
const frames=n=>page.evaluate(n=>new Promise(r=>{
 const next=()=>--n>0?requestAnimationFrame(next):r();
 requestAnimationFrame(next)
}),n);
const shape=name=>{
 const view=photoViews[Number(name)-1],long=Number(size);
 if(view?.clip==='122048')return {width:Math.round(long*9/16),height:long};
 return {width:long,height:Math.round(long*(view&&!view.clip ? .75 : 9/16))};
};
try{
 await page.setViewportSize(shape(shots[0]));
 await site.goto('');
 const url=new URL(page.url());
 if(gl)url.searchParams.set('renderer','webgl');

 const hash=s=>Number(s)?'photo-'+s:s;
 url.hash=hash(shots[0]);
 await page.goto(url.href);
 await page.waitForSelector('#loader[hidden]',{state:'attached',timeout:100000});
 await page.waitForSelector('#view[data-detail="ready"]',{timeout:120000});
 console.log(await page.textContent('#device'));
 await page.addStyleTag({content:'#hud,#aim{display:none!important}'});
 for(const shot of shots){
  const target=shape(shot);
  if(page.viewportSize().width!==target.width||page.viewportSize().height!==target.height){
   await page.setViewportSize(target);await frames(4)
  }
  if(shot!==shots[0])await page.evaluate(key=>location.hash=key,hash(shot));
  if(Number(shot))await page.waitForFunction(i=>parseInt(document.querySelector('#photoCount').textContent,10)===i,Number(shot),{timeout:15000});
  await frames(2);
  await page.waitForSelector('#view[data-light="ready"]',{timeout:20000});
  await frames(10);
  if(errors.length)throw Error(errors.join('\n'));
  const name=join(folder,shot+'.jpg');
  await page.screenshot({path:name,quality:97});
  const {width,height}=await new Bun.Image(name).metadata();
  if(width!==target.width||height!==target.height)throw Error(name+' viewport mismatch');
  console.log(shot,width,height,await page.inputValue('#hours'))
 }
}finally{await browser.close();await site.close()}
