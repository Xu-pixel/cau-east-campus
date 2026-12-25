// Exercise the shipped build. Reproduce browser context loss rather than
// calling an app hook, and keep a completed welcome step across navigation.
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
import {launchBrowser} from './browser.mjs';
import {previewSite} from './preview-site.mjs';

const out='artifacts/checks/recovery/';
mkdirSync(out,{recursive:true});
const browser=await launchBrowser(),errors=[];
try{
 const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2});
 const site=await previewSite(p,errors),resources=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 p.on('request',r=>resources.push(new URL(r.url()).pathname));
 p.setDefaultTimeout(25000);
 const shot=name=>p.screenshot({path:out+name+'.jpg',quality:90});
 const wait=(query,timeout=140000)=>p.waitForSelector(query,{state:'attached',timeout});
 const play=async()=>{
  await wait('#loader[hidden]');
  await wait('#view[data-detail="preview"][data-draw="full"]');
  await p.waitForSelector('#journey');
  assert(!await p.isVisible('#arrival'));
  assert(Number(await p.getAttribute('#view','data-geometry-released'))>0);
  assert(!resources.some(path=>/\.(jpg|hdr)$/.test(path)),'preview should never request the HD bank')
 };
 const lose=async()=>{
  assert(await p.evaluate(()=>{
   const gl=document.querySelector('#view').getContext('webgl2');
   const ext=gl.getExtension('WEBGL_lose_context');
   if(!ext)return false;
   window.restoreGraphics=()=>ext.restoreContext();
   ext.loseContext();
   return true
  }));
  await wait('#view[data-context="lost"]',10000);
  assert(await p.isVisible('#recoverScene')&&await p.isVisible('#recoverMap'));
  assert.equal(await p.getAttribute('#recoverMap','href'),'/?map=1');
  assert(await p.evaluate(()=>document.getElementById('hud').inert&&document.activeElement.id==='recoverScene'))
 };
 try{
  await p.addInitScript(()=>Object.defineProperty(navigator,'gpu',{value:undefined}));
  await site.goto('');
  await p.tap('[data-device="mobile"]');
  await p.tap('[data-role="fresh"]');
  await p.tap('[data-gender="female"]');
  await p.tap('[data-spawn="北门"]');
  await p.selectOption('#aDorm','一号公寓');
  await p.tap('#aStart');
  await play();
  assert.equal(await p.textContent('#jTitle'),'中心体育馆');
  // Use the regular map to reach the gym forecourt. Only walking through
  // the entrance earns the stamp.
  await p.tap('#mapToggle');
  const gym=await p.locator('#destinations').evaluate(s=>[...s.options].find(o=>/^(中心)?体育馆$/.test(o.textContent))?.value);
  assert(gym!==undefined);
  await p.selectOption('#destinations',gym);
  if(!await p.isVisible('#jLead'))await p.tap('#journeyHead');
  await p.tap('#jLead');
  await p.waitForFunction(()=>document.getElementById('jTitle').textContent==='一号公寓',null,{timeout:80000});
  await p.waitForFunction(()=>document.getElementById('jMeters').textContent.length>0);
  const checkpoint=()=>p.evaluate(()=>['jTitle','jIndex','jMeters'].map(id=>document.getElementById(id).textContent)
   .concat(document.getElementById('reset').getAttribute('aria-label')));
  const mark=await checkpoint();
  assert(mark[1].includes('2 / 3')&&mark[3].includes('北门'));
  await shot('check-in');
  await p.tap('#placePrompt[data-place="体育馆"]');
  await p.waitForSelector('#placeGuide[open]');
  await lose();await shot('interrupted');
  assert(!await p.isVisible('#placeGuide'));
  const navigation=p.waitForEvent('domcontentloaded',{timeout:45000});
  await p.evaluate(()=>window.restoreGraphics());
  await navigation;await play();
  await p.waitForFunction(()=>document.getElementById('jMeters').textContent.length>0);
  await p.waitForFunction(value=>document.getElementById('jMeters').textContent===value,mark[2],{timeout:12000});
  assert.deepEqual(await checkpoint(),mark);
  assert.equal(await p.textContent('#jLead'),'带我去');
  assert.equal(await p.inputValue('#quality'),'smooth');
  assert.equal(await p.evaluate(()=>localStorage.getItem('cau.graphics.v1')),null);
  assert.equal(await p.evaluate(()=>history.state?.cauRecovery),undefined);
  await p.waitForTimeout(850);
  await shot('resumed');
  await p.tap('#qualityToggle');
  await p.selectOption('#groundDensity','off');
  assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem('cau.graphics.v1'))),{quality:'auto',ground:'off'});
  assert.equal(await p.inputValue('#quality'),'smooth');
  await p.tap('#cameraBox .close');
  // A second loss must not immediately churn through another reload.
  await lose();await p.evaluate(()=>window.restoreGraphics());
  await p.waitForTimeout(1000);
  assert.equal(await p.getAttribute('#view','data-context'),'restored');
  resources.length=0;
  await p.tap('#recoverMap');
  await p.waitForSelector('#aCanvas');
  await p.waitForFunction(()=>document.getElementById('aResult').textContent.includes('米'));
  assert(!resources.some(path=>/\/(app|engine|starter|three-\w+|geometry-builder)-/.test(path)));
  await shot('light-map');
  console.log('WebGL loss and restore, completed check-in, safe pause, repeated loss and 2D fallback OK')
 }catch(e){
  await shot('failure').catch(()=>{});
  console.error(errors,await p.evaluate(()=>[location.pathname,document.title,document.getElementById('status')?.textContent,
   document.getElementById('jTitle')?.textContent,document.getElementById('jMeters')?.textContent,
   document.getElementById('aResult')?.textContent]).catch(()=>[]));
  throw e
 }finally{await p.close();await site.close()}
 assert.deepEqual(errors,[])
}finally{await browser.close()}
