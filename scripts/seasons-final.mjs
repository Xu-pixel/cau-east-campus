import {checkScene} from './scene-check.mjs';
import assert from 'node:assert/strict';
import {clock} from '../seasons/daylight.mjs';

await checkScene({folder:'test',name:'final'},async ({
  p,goto,frame,press,visible,shot,sun,active,hidden,period,capture,test,report
})=>{
 await goto(process.argv[2]||'cinema');
 await frame(36);await shot('home');
 await p.click('#calendarToggle');await shot('calendar');
 test(await visible('#calendar')&&await p.inputValue('#clockSlider')==='813'&&await active('[data-year="1"]'),'Default summer 13:33');

 const slots=[330,390,510,600,720,900,1018,1077,1110,1170,1275,1380];
 assert.deepEqual(await p.locator('[data-hour]').allTextContents(),slots.map(clock));
 test(await p.inputValue('#hours')==='13:33'&&!await p.isEditable('#hours')&&!await visible('#clockSlider')&&
  await p.locator('[data-hour][aria-pressed=true]').count()===0,'Exact opening time, no editable minute controls');
 const checkSlot=async m=>{
  assert.equal(await p.inputValue('#hours'),clock(m));
  assert.equal(await p.inputValue('#clockSlider'),String(m));
  assert((await sun()).includes(clock(m)));
  assert(await active('[data-hour="'+m+'"]'));
  assert.equal(await p.locator('[data-hour][aria-pressed=true]').count(),1)
 };
 await p.click('[data-weather="1"]');await checkSlot(900);
 await p.click('#resetSky');assert.equal(await p.inputValue('#hours'),'13:33');
 await p.click('[data-year="2"]');await checkSlot(900);
 for(const m of slots){await p.click('[data-hour="'+m+'"]');await frame(2);await checkSlot(m)}
 await press('ArrowUp');await checkSlot(1077);
 await press('Home');await checkSlot(330);
 await press('End');await checkSlot(1380);
 await press('ArrowLeft');await checkSlot(1275);
 test(await active('[data-place="58"]'),'All twelve slots, keyboard navigation and snapping preserve the camera');
 await p.click('[data-weather="1"]');await p.click('[data-year="2"]');
 await p.check('#follow');await press('l');
 const before=await sun();await press('t');await frame(20);
 test(await hidden()&&await sun()===before,'Fixed sky on 60s tour');
 await press('t');await frame(3);test(!await hidden()&&await sun()===before,'Returns to prior lighting');
 await press('l');await p.uncheck('#follow');await p.click('#resetSky');await press('Escape');
 await press('t');await frame(12);test(await hidden()&&await sun()!=='夏季　13:33　晴朗','Director lighting');
 await press('Escape');test(!await hidden()&&(await sun()).includes('13:33'),'Custom sky restored');
 await press('3');test(await active('[data-place="3"]'),'Library');
 await press('g');test(await active('[data-place="58"]'),'Cinema entrance');
 await press('b');test(await active('[data-place="58"]'),'Return to grass');
 await press('r');await frame(10);test(await active('#walk'),'Autowalk near grass');await press('r');await press('b');
 await press('h');test(await hidden(),'Hide controls');await press('h');
 await press('c');await p.locator('#advanced').evaluate(e=>e.open=true);await p.selectOption('#quality','fine');await frame(22);
 const pixels=await p.locator('#view').evaluate(c=>[c.width,c.height]);
 test(pixels[0]*pixels[1]<=2562000,'Bounded pixel budget');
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
 await p.setViewportSize({width:390,height:780});await press('l');
 await p.click('[data-hour="1077"]');await p.click('[data-weather="3"]');
 await checkSlot(1077);
 test(await active('[data-year="3"]')&&await p.isDisabled('#wind'),'Snow selects winter');
 await p.click('[data-year="0"]');await checkSlot(1077);
 test(await active('[data-weather="0"]')&&await p.isEnabled('#wind'),'Leaving winter clears snow');
 test(await p.locator('#calendar').evaluate(el=>{
  const box=el.getBoundingClientRect();
  return box.left>=0&&box.right<=innerWidth&&box.bottom<=innerHeight&&el.scrollWidth<=el.clientWidth+1
 }),'Mobile calendar fits');
 await shot('calendar-phone');await press('Escape');
 test(!report.errors.length&&!report.remote.length,'No rendering errors, local assets');
});
