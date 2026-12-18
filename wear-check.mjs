import assert from 'node:assert/strict';
import {checkScene} from './scripts/scene-check.mjs';

await checkScene({folder:'proof',name:'check'},async ({
  p,goto,frame,press,visible,shot,active,capture,setView,test,report
})=>{
 await goto(process.argv[2]||'seasons/cinema.html');
 const wear=async (pct)=>{
  if(!await visible('#calendar'))await press('l');
  await p.fill('#wear',String(pct));await frame(4);
  assert.equal(await p.textContent('#wearLevel'),pct+'%');
  await press('Escape');await frame(23);
 };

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
});
