import {checkScene} from './scripts/scene-check.mjs';

await checkScene({folder:'test',name:'final'},async ({
  p,goto,frame,press,visible,shot,sun,active,hidden,period,capture,test,report
})=>{
 await goto(process.argv[2]||'seasons/cinema.html');
 await frame(36);await shot('home');
 await p.click('#calendarToggle');await shot('calendar');
 test(await visible('#calendar')&&await p.inputValue('#clockSlider')==='813'&&await active('[data-year="1"]'),'Default summer 13:33');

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
});
