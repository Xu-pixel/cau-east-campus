// Check the real Web Audio graph, with a silent output after the analyser.
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {resolve} from 'node:path';
import {launchBrowser} from './browser.mjs';
import {previewSite} from './preview-site.mjs';

const out=resolve('artifacts/soundscape'),errors=[];
await mkdir(out,{recursive:true});
const browser=await launchBrowser();
const touch=process.argv.includes('--touch');
const page=await browser.newPage({
 viewport:touch?{width:360,height:780}:{width:1240,height:720},hasTouch:touch,isMobile:touch
});
const site=await previewSite(page,errors);
page.on('pageerror',e=>errors.push(e.message));
try{
 await page.addInitScript(()=>{
  const connect=AudioNode.prototype.connect;
  const stats=window.soundTest={contexts:0,tones:[],peak:0};
  window.AudioContext=class extends AudioContext{
   constructor(...args){
    super(...args);
    stats.contexts++;window.ctx=this
   }
   createOscillator(){
    const node=super.createOscillator(),start=node.start.bind(node);
    node.start=(...a)=>{stats.tones.push(node.frequency.value);start(...a)};
    return node
   }
  };
  AudioNode.prototype.connect=function(to,...args){
   if(to instanceof AudioDestinationNode){
    const a=this.context.createAnalyser(),mute=this.context.createGain();
    mute.gain.value=0;
    connect.call(a,mute);connect.call(mute,to);connect.call(this,a);
    const wave=new Float32Array(a.fftSize);
    setInterval(()=>{
     a.getFloatTimeDomainData(wave);
     for(const v of wave)stats.peak=Math.max(stats.peak,Math.abs(v))
    },20);
    return to
   }
   return connect.call(this,to,...args)
  }
 });
 const tap=id=>touch?page.tap(id):page.click(id);
 await page.goto(site.base+(touch?'?device=mobile&renderer=webgl&light=0#1':'?light=0#1'),{waitUntil:'domcontentloaded'});
 await page.waitForSelector('#loader[hidden]',{state:'attached',timeout:120000});
 assert.equal(await page.evaluate(()=>soundTest.contexts),0);
 if(touch)assert.equal(await page.isVisible('#sceneStorage'),false);
 await tap('#audio');await page.waitForSelector('#audio[aria-pressed=true]');
 await page.waitForFunction(()=>soundTest.peak>.0001);
 await tap('#transport');
 await page.selectOption('#jStation','arena');await tap('#jMount');
 await page.waitForSelector('#jBell');
 await page.screenshot({path:resolve(out,touch?'mobile.png':'bike.png')});
 const boxes=await page.locator('#rideRail button:visible').evaluateAll(items=>items.map(e=>{
  const b=e.getBoundingClientRect();
  return [e.id,Math.round(b.left),Math.round(b.right),b.height,b.right<=innerWidth&&b.left>=0]
 }));
 assert(boxes.every(b=>b[4]),JSON.stringify(boxes));
 const before=await page.evaluate(()=>soundTest.tones.length);
 await tap('#jBell');
 await page.waitForFunction(n=>soundTest.tones.length>=n+4,before);
 await page.waitForTimeout(550);
 if(!touch){
  await page.keyboard.press('n');
  await page.waitForFunction(n=>soundTest.tones.length>=n+8,before)
 }
 const saved=await page.evaluate(()=>soundTest);
 assert(saved.peak>.01&&saved.peak<1&&saved.contexts===1);
 await page.evaluate(()=>{
  Object.defineProperty(document,'hidden',{configurable:true,value:true});
  document.dispatchEvent(new Event('visibilitychange'))
 });
 await page.waitForFunction(()=>ctx.state==='suspended',null,{polling:100});
 await page.evaluate(()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))});
 await page.waitForFunction(()=>ctx.state==='running');
 await tap('#jExit');
 assert.equal(await page.isVisible('#jBell'),false);
 await tap('#audio');
 await page.waitForFunction(()=>ctx.state==='suspended');
 console.log('audio bounds',JSON.stringify(boxes),'peak',saved.peak,'bell',saved.tones.slice(before));
 assert.deepEqual(errors,[])
}finally{await site.close();await browser.close()}
