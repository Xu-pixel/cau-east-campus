import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {checkScene} from './scripts/scene-check.mjs';
// An optional 1.2.0 HTML lets us compare exactly the same lens, weather and time.
const baseline=process.argv[2]==='--previous', tag=baseline?'old':'new';

await checkScene({folder:'autumn',name:tag},async ({
  p,dst,goto,frame,press,shot,sun,active,capture,setView,test,report
})=>{
 if(baseline){
   const previous=readFileSync(process.argv[3],'utf8');
   const camera='[30,1.67,34,29,11,76,47]';
   assert(previous.includes(camera));
   // This older build had no camera 66. Substitute only #46 in a local test copy.
   writeFileSync(dst+'baseline.html',previous.replace(camera,'[11.69,1.67,56.65,12.34,1.71,78.65,50.24]'));
   await goto(dst+'baseline.html');
 }else await goto(process.argv[2]||'seasons/东校区漫游·金秋.html');
 await frame(32);
 if(!baseline){
   test(await active('[data-place="66"]')&&(await sun()).includes('秋季')&&(await sun()).includes('06:28'),'Autumn entrance on north stairs at 06:28');
   await shot('entrance');
 }
 for(const [key,id,y,t] of [['north',baseline?46:66,2,388],['avenue',42,2,835],['library',16,2,855],['planting',42,0,832]]){
   await setView(id,y,t,0);await capture(key+'-'+tag);
 }
 if(!baseline){
   await setView(66,2,388,0);
   await press('h');await p.click('#view',{position:{x:782,y:430}});await frame(4);
   test((await p.evaluate(()=>document.pointerLockElement?.id))==='view','Pointer lock');
   for(const [n,x,y] of [[1,817,416],[2,729,413],[3,765,390],[4,782,430]]){
     await p.mouse.move(x,y,{steps:11});await frame(21);await shot('pan'+n);
   }
   await p.keyboard.down('w');await frame(25);await p.keyboard.up('w');await frame(17);await shot('approach');
   await p.evaluate(()=>document.exitPointerLock());await frame(6);await press('h');
   await setView(66,2,388,0);await press('Space');await frame(11);
   test(await active('#walk'),'Walking route from north stairs');
   await press('Space');
   await setView(66,2,930,2);await frame(20);await shot('rain');
   await setView(42,3,793,3);await shot('winter');
   await setView(42,1,840,0);await shot('summer');
   await press('k');await frame(18);test(await active('[data-place="61"]'),'K still opens climbing wall');
   await press('g');await frame(18);test(await active('[data-place="52"]'),'G still opens the dormitory');
   await press('l');await p.click('#resetSky');await frame(6);test((await sun()).includes('06:28'),'Reset to autumn dawn');
 }
 test(!report.errors.length&&!report.remote.length,'Offline WebGPU');
});
