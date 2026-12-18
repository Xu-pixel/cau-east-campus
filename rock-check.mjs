import {checkScene} from './scripts/scene-check.mjs';

await checkScene({folder:'test',name:'rock'},async ({
  p,goto,frame,press,shot,sun,active,period,capture,test,report
})=>{
 await goto(process.argv[2]||'seasons/东校区漫游·攀岩墙.html');
 await frame(40);await shot('home-rock');
 test(await active('[data-place="61"]')&&await p.inputValue('#clockSlider')==='561'&&await active('[data-year="0"]'),'Start at wall, spring 09:21');
 await press('c');await shot('camera-rock');await press('Escape');
 await capture('front');
 for (const [id,tag] of [[62,'holds'],[63,'air'],[64,'east'],[65,'south']]){
  await press('c');await p.click('[data-place="'+id+'"]');await frame(24);
  test(await active('[data-place="'+id+'"]'),'View '+id);
  if(id<=63)await capture(tag);else {await press('h');await shot(tag);await press('h')}
 }
 await press('b');test(await active('[data-place="58"]'),'Can switch to grass');
 await press('g');test(await active('[data-place="52"]'),'Can switch to residence');
 await press('k');test(await active('[data-place="61"]'),'K returns to wall');
 await p.mouse.move(800,450);await p.mouse.wheel(0,90);await frame(12);await shot('wheel');
 await press('k');await press('Space');await frame(15);test(await active('#walk'),'Walk towards wall');
 await p.waitForFunction(()=>document.querySelector('#walk').getAttribute('aria-pressed')==='false',null,{timeout:48000});
 await frame(17);await shot('walk-end');test(await active('[data-place="61"]'),'Arrived at apron');
 await press('k');await period(3,1250,3);await frame(26);await press('h');await shot('snow');await press('h');
 await press('l');await p.click('#resetSky');await press('Escape');
 test((await sun()).includes('09:21'),'Reset original sky');
 test(!report.errors.length&&!report.remote.length,'No rendering errors, offline');
});
