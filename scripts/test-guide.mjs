import assert from 'node:assert/strict';
import {launchBrowser} from './browser.mjs';
import {previewSite} from './preview-site.mjs';

const browser=await launchBrowser(),errors=[];
async function check(mobile){
 const portrait={width:390,height:844};
 const p=await browser.newPage({viewport:mobile?portrait:{width:1280,height:720},
  hasTouch:mobile,isMobile:mobile,deviceScaleFactor:mobile?2:1});
 const site=await previewSite(p,errors);
 p.on('pageerror',e=>errors.push(e.message));
 const click=s=>mobile?p.tap(s):p.click(s);
 const prompt=name=>p.waitForSelector('#placePrompt[data-place="'+name+'"]');
 const card=async name=>{
  await p.waitForSelector('#placeGuide[open][data-place="'+name+'"]');
  assert.equal(await p.isVisible('#placePrompt'),false)
 };
 const jump=async name=>{
  await click('#mapToggle');await p.waitForSelector('#placePrompt',{state:'hidden'});
  const labels=await p.locator('#destinations option').allTextContents();
  const label=labels.find(s=>s===name)||labels.find(s=>s.startsWith(name+' · '));
  assert(label,name+' not in destination menu');
  await p.selectOption('#destinations',{label});
  await prompt(name)
 };
 const layout=async()=>assert.deepEqual(await p.evaluate(async()=>{
  const panel=document.querySelector('#placeGuide');
  // During the slide, fractional translations can round a 44px rect down.
  await Promise.allSettled(panel.getAnimations().map(a=>a.finished));
  const issues=[];
  for(const s of ['.pg-close','.pg-map','.pg-resume']){
   const r=panel.querySelector(s).getBoundingClientRect();
   if(r.left<0||r.top<0||r.right>innerWidth+1||r.bottom>innerHeight+1||r.height<44)
    issues.push([panel.dataset.place,s,r.toJSON()])
  }
  for(const d of document.querySelectorAll('#placeGuide,.pg-body,.pg-actions')){
   if(d.scrollWidth>d.clientWidth+1)issues.push([panel.dataset.place,d.className,d.scrollWidth,d.clientWidth])
  }
  return issues
 }),[],JSON.stringify(p.viewportSize()));
 try{
  await site.goto('');
  await click(mobile?'[data-device="mobile"]':'[data-device="desktop"]');
  await click('#freeCampus');
  await p.waitForSelector('#loader[hidden]',{state:'attached',timeout:120000});
  await p.waitForSelector(`#view[data-light="ready"][data-detail="${mobile?'preview':'ready'}"]`,{timeout:90000});
  await prompt('图书馆');
  if(mobile){
   await p.touchscreen.tap(193,102); // Sky, not a facade.
   assert(!await p.isVisible('#placeGuide'));
   await p.touchscreen.tap(196,406)
  }else{
   await p.keyboard.press('p');await p.waitForFunction(()=>!!document.pointerLockElement);
   await p.keyboard.press('e');await p.waitForFunction(()=>!document.pointerLockElement)
  }
  await card('图书馆');
  assert.match(await p.textContent('.pg-body'),/电子阅览/);
  assert.equal(await p.locator('.pg-sources a[target="_blank"][rel~="noopener"]').count(),2);
  const neighbor=p.locator('.pg-near button').first(),title=await neighbor.textContent();
  await neighbor.click();assert.equal(await p.textContent('#pgTitle'),title);
  await p.locator('.pg-near button').first().click();await card('图书馆');
  if(mobile)await click('.pg-resume');else await p.keyboard.press('Escape');
  await prompt('图书馆');
  await jump('国际学院');
  if(mobile){
   // The upper windows fall outside the sheet. A compatibility click
   // from this same touch must not immediately dismiss the new guide.
   await p.touchscreen.tap(200,350);await card('国际学院');
   await p.touchscreen.tap(31,133);
   await prompt('国际学院')
  }
  if(mobile)await p.touchscreen.tap(200,411);else await click('#placePrompt');
  await card('国际学院');assert.match(await p.textContent('.pg-body'),/科罗拉多大学.*传播学.*俄克拉荷马州立大学.*农业商务/);
  assert.match(await p.locator('.pg-sources a').last().getAttribute('href'),/^https:\/\/icb\.cau\.edu\.cn\//);
  await layout();
  if(mobile){
   for(const viewport of [{width:320,height:568},{width:844,height:390},{width:568,height:320},portrait]){
    await p.setViewportSize(viewport);await p.waitForTimeout(220);await layout()
   }
  }
  await click('.pg-map');await p.waitForSelector('#mapBox');
  assert.match(await p.textContent('#mapTip'),/国际学院/);
  await click('#mapBox .close');await prompt('国际学院');
  await click('#qualityToggle');await p.waitForSelector('#advanced[open] #quality');
  await p.waitForSelector('#placePrompt',{state:'hidden'});
  await p.keyboard.press('e');assert(!await p.isVisible('#placeGuide'));
  await p.selectOption('#groundDensity','off');
  await click('#cameraBox .close');await prompt('国际学院');
  for(const [index,label] of ['水院西侧通道','水院东侧闸机','42号楼','北门','北区家属院入口','沿河路','公三北口','东门'].entries()){
   await p.evaluate(n=>location.hash=String(n),291+index);
   await prompt(label);await click('#placePrompt');await card(label);await layout();
   if(index===0){
    await click('.pg-map');await p.waitForSelector('#mapBox');
    assert((await p.textContent('#mapTip')).includes(label));
    await click('#mapBox .close')
   }else await click('.pg-resume');
   await prompt(label)
  }
  for(const name of ['老图书馆','公寓一食堂','公寓二食堂']){
   await jump(name);await click('#placePrompt');await card(name);
   await click('.pg-close');await prompt(name)
  }
  if(!mobile){
   await p.keyboard.press('v');await p.waitForSelector('#placePrompt',{state:'hidden'});
   await p.keyboard.press('e');assert(!await p.isVisible('#placeGuide'))
  }else{
   for(const viewport of [{width:568,height:320},{width:667,height:375},portrait]){
    await p.setViewportSize(viewport);await jump('体育馆南公交站');
    assert(await p.evaluate(()=>{
     const a=document.getElementById('placePrompt').getBoundingClientRect();
     return ['.tips.touch','#hint','#tools'].every(s=>{
      const b=document.querySelector(s).getBoundingClientRect();
      return a.bottom<=b.top||a.top>=b.bottom||a.left>=b.right||a.right<=b.left
     })
    }),'long label overlaps on '+viewport.width)
   }
   await p.tap('#identity');await p.tap('[data-role="fresh"]');await p.tap('[data-spawn="东南门"]');await p.tap('#aStart');
   await prompt('东南门');await p.waitForSelector('#jLead');
   const read=()=>parseInt(document.getElementById('jMeters').textContent,10);
   await p.waitForFunction(read);
   const start=await p.evaluate(read);
   await p.tap('#jLead');
   await p.waitForFunction(s=>parseInt(document.getElementById('jMeters').textContent,10)<s-1,start);
   await p.tap('#placePrompt');await card('东南门');const stopped=await p.evaluate(read);
   await p.waitForTimeout(1400);assert.equal(await p.evaluate(read),stopped);
   await p.tap('.pg-resume');
   await p.waitForFunction(s=>parseInt(document.getElementById('jMeters').textContent,10)<s-1,stopped)
  }
  console.log(mobile?'Touch, responsive layout and route pause/resume':'Keyboard, pointer lock and flight controls',
   await p.textContent('#rendererName'),'OK')
 }finally{await p.close();await site.close()}
}
try{
 await check(true);await check(false);assert.deepEqual(errors,[])
}finally{await browser.close()}
