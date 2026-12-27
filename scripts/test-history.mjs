// Observe the release build through Three's built-in devtools event. No hooks
// or counters ship to end users. r180 samplers listen to texture disposal.
import assert from 'node:assert/strict';
import {launchBrowser} from './browser.mjs';
import {previewSite} from './preview-site.mjs';

function observe(){
 const devtools=window.__THREE_DEVTOOLS__=new EventTarget();
 devtools.addEventListener('observe',({detail:r})=>{
  if(!r.isWebGPURenderer)return;
  const targets=new Set(),set=r.setRenderTarget;
  let outputs=0;
  r.setRenderTarget=function(rt,...args){
   if(rt)targets.add(rt);
   else outputs++;
   return set.call(this,rt,...args)
  };
  window.probeTargets=()=>{
   const live=[],{width,height}=r.domElement;
   for(const rt of targets){
    const size=[rt.width,rt.height].join('x');
    const attachments=[...rt.textures,rt.depthTexture].filter(Boolean);
    const counts=attachments.map(t=>t._listeners?.dispose?.length||0);
    live.push({id:rt.texture.id,size,counts,depth:rt.depthBuffer,output:!!rt.isPostProcessingRenderTarget})
   }
   const sum=list=>list.reduce((n,t)=>n+t.counts.reduce((a,b)=>a+b,0),0);
   const history=live.filter(t=>!t.depth&&t.size===width+'x'+height);
   return {outputs,targets:live.length,pair:history.length,history:sum(history),
    display:sum(live.filter(t=>t.output)),total:sum(live)}
  }
 })
}
const mobile=!process.argv.includes('--desktop');
const normal=mobile?{width:393,height:852}:{width:1366,height:768};
const flipped={width:normal.height,height:normal.width};
const browser=await launchBrowser(),errors=[];
const page=await browser.newPage({viewport:normal,isMobile:mobile,hasTouch:mobile,deviceScaleFactor:mobile?2:1});
const site=await previewSite(page,errors);
const snap=()=>page.evaluate(()=>window.probeTargets());
async function advance(ticks){
 const first=await snap();
 await page.waitForFunction(n=>window.probeTargets().outputs>=n,first.outputs+ticks,{timeout:60000});
 return snap()
}
try{
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 await page.addInitScript(observe);
 await page.goto(site.base+'?tour=shuttle&life=1&device='+(mobile?'mobile':'desktop'),{waitUntil:'domcontentloaded'});
 await page.waitForSelector('#shuttleScreen',{timeout:125000});
 assert.ok(await page.locator('#view').evaluate(v=>!!v.getContext('webgpu')),'WebGPU unavailable');
 await page.waitForSelector('#view[data-detail="'+(mobile?'preview':'ready')+'"][data-light="ready"]',{state:'attached',timeout:85000});
 const first=await advance(70),moving=await advance(330);
 for(let i=0;i<6;i++){
  for(const viewport of [flipped,normal]){
   await page.setViewportSize(viewport);
   await page.waitForFunction(wide=>{
    const v=document.getElementById('view');
    return (v.width>v.height)===wide
   },viewport.width>viewport.height);
   await advance(15)
  }
 }
 const resized=await advance(60),last=await advance(180);
 for(const [name,s] of Object.entries({first,moving,resized,last})){
  console.log(name,JSON.stringify(s));
  assert.ok(s.history>0&&s.pair===2&&s.targets>=10,'Missing render target diagnostics')
 }
 assert.deepEqual(errors,[]);
 assert.equal(moving.history,first.history,'History retained per-frame texture callbacks');
 assert.equal(resized.history,moving.history,'History retained callbacks during rotation');
 assert.equal(last.history,resized.history,'History continued to grow after rotation');
 assert.equal(last.display,first.display,'Output conversion accumulated texture callbacks');
 console.log('WebGPU target reuse OK',mobile?'mobile':'desktop')
} finally{
 await site.close();await browser.close()
}
