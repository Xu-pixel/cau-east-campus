import assert from 'node:assert/strict';
import {checkScene} from './scene-check.mjs';

await checkScene({folder:'story',name:'tour',viewport:{width:1280,height:720}},async ({
  p,goto,frame,press,visible,shot,sun,test,report
})=>{
 await goto(process.argv[2]||'cinema');
 await press("b");await press("l");await p.click('[data-year="2"]');await p.click('[data-hour="1018"]');await p.check('#follow');await press("l");await frame(12);
 const before=await sun();test(before.includes('秋季')&&before.includes('16:58')&&await p.inputValue('#clockSlider')==='1018',before);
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
 test(!report.errors.length&&!report.remote.length,'WebGPU tour with local assets');
});
