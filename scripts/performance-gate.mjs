// Black-box budget for the production site. No measurement hooks in the app.
// Usage: bun scripts/performance-gate.mjs [--gl] [--base path/to/dist]
import {mkdirSync,readFileSync,readdirSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {spawn} from 'node:child_process';
import {createInterface} from 'node:readline';
import {launchBrowser} from './browser.mjs';
import {driverValid,limits,percentile,privatePages,violations} from './render-budget.mjs';

const argv=process.argv.slice(2),soft=!!process.env.CAU_CI,gl=soft||argv.includes('--gl');
const profile=soft?'software':gl?'gl':'gpu',platform=process.platform;
const out='artifacts/perf/'+profile+'.json',wait=ms=>new Promise(done=>setTimeout(done,ms));
const clock=()=>Math.round(performance.now()),round=x=>Math.round(x*10)/10;
mkdirSync('artifacts/perf',{recursive:true});

async function monitor(browser){
 const session=await browser.newBrowserCDPSession();
 let stop=false,peak=0,samples=0,error;
 const record=n=>{if(n>0&&Number.isFinite(n)){peak=Math.max(peak,n);samples++}};
 let ps;
 if(platform==='win32'){
  // Single hidden helper, integer PIDs on stdin. Never probe unrelated tabs.
  ps=spawn('pwsh.exe',['-NoProfile','-NonInteractive','-Command',
   'while($null -ne ($line=[Console]::ReadLine())){ $sum=0L; foreach($n in $line.Split(",")){ $p=Get-Process -Id ([int]$n) -ErrorAction SilentlyContinue; if($p){ $sum+=$p.PrivateMemorySize64 } }; [Console]::WriteLine($sum) }'
  ],{windowsHide:true,stdio:['pipe','pipe','inherit']});
  ps.on('error',e=>{error=e});
  ps.stdin.on('error',e=>{if(!stop)error=e});
  ps.on('exit',()=>{if(!stop)error??=Error('Renderer memory monitor exited')});
  createInterface({input:ps.stdout}).on('line',line=>record(Number(line)))
 }else if(platform!=='linux')throw Error('Use a Linux or Windows runner for renderer memory');
 const task=(async()=>{
  while(!stop&&!error){
   const {processInfo}=await session.send('SystemInfo.getProcessInfo');
   const ids=processInfo.filter(p=>p.type==='renderer'&&Number.isSafeInteger(p.id)&&p.id>0).map(p=>p.id);
   if(ids.length){
    if(ps)ps.stdin.write(ids.join(',')+'\n');
    else{
     let bytes=0;
     for(const pid of ids){
      try{bytes+=privatePages(readFileSync('/proc/'+pid+'/smaps_rollup','utf8'))}
      catch(e){if(e.code!=='ENOENT'&&e.code!=='ESRCH')throw e}
     }
     record(bytes)
    }
   }
   await wait(soft?550:275)
  }
 })().catch(e=>{error=e});
 const finish=async()=>{
  stop=true;await task;
  if(ps){ps.stdin.end();if(ps.exitCode===null)ps.kill()}
  await session.detach();
  if(error)throw error;
  return {samples,privateMiB:round(peak/1048576)}
 };
 finish.ready=async()=>{
  const until=clock()+9500;
  while(!error&&!samples&&clock()<until)await wait(80);
  if(error)throw error;
  if(!samples)throw Error('No renderer private memory samples. Check OS process permissions.')
 };
 return finish
}

// Fail the CI environment check before fetching assets or compiling either
// build. A missing Chromium driver or an unreadable /proc is not an app pass.
async function preflight(){
 if(!soft)throw Error('The runner probe expects CAU_CI=1');
 const browser=await launchBrowser();let end;
 try{
  const page=await browser.newPage();
  end=await monitor(browser);
  const driver=await page.evaluate(()=>{
   const ctx=document.createElement('canvas').getContext('webgl2');
   const info=ctx?.getExtension('WEBGL_debug_renderer_info');
   return info?ctx.getParameter(info.UNMASKED_RENDERER_WEBGL):null
  });
  if(!driverValid(profile,driver))throw Error('SwiftShader unavailable: '+driver);
  await end.ready();
  const done=end;end=null;
  return {browser:browser.version(),platform,driver,...await done()}
 }finally{
  try{if(end)await end()}finally{await browser.close()}
 }
}

function instrument(){
 localStorage.setItem('cau.graphics.v1',JSON.stringify({quality:'fine',ground:'auto'}));
 const probe=window.frameProbe={ready:0,present:0,times:[],record:false,loss:false,leftWalk:false};
 probe.pose=()=>{
  const {detail,light,slot,draw}=document.getElementById('view').dataset;
  return {detail,light,slot,draw,walking:document.body.classList.contains('walking'),
   place:document.querySelector('#places [data-place][aria-pressed="true"]')?.dataset.place,
   mode:document.querySelector('[data-mode][aria-pressed="true"]')?.dataset.mode}
 };
 const watcher=new MutationObserver(()=>{
  if(document.querySelector('#loader[hidden]')&&probe.present){
   probe.ready=performance.now();
   watcher.disconnect()
  }
 });
 watcher.observe(document,{subtree:true,attributes:true,attributeFilter:['hidden']});
 for(const event of ['webglcontextlost','gpucontextlost'])window.addEventListener(event,()=>probe.loss=true,true);
 let dirty=false;
 function mark(){dirty=true;probe.present++}
 if(typeof GPUAdapter!=='undefined'){
  const create=GPUAdapter.prototype.requestDevice;
  GPUAdapter.prototype.requestDevice=async function(...args){
   const device=await create.apply(this,args);
   const info=device.adapterInfo??this.info;
   probe.adapter=info?.isFallbackAdapter||this.isFallbackAdapter?'fallback':
    [info?.vendor,info?.architecture,info?.description].filter(Boolean).join(' ');
   return device
  }
 }
 if(typeof GPUCanvasContext!=='undefined'){
  const p=GPUCanvasContext.prototype,acquire=p.getCurrentTexture;
  p.getCurrentTexture=function(){
   const texture=acquire.call(this);
   if(this.canvas?.id==='view')mark();
   return texture
  }
 }
 if(typeof WebGL2RenderingContext!=='undefined'){
  const p=WebGL2RenderingContext.prototype,bind=p.bindFramebuffer,output=new WeakSet();
  p.bindFramebuffer=function(target,buffer){
   const result=bind.call(this,target,buffer);
   if(target!==this.READ_FRAMEBUFFER){
    if(!buffer&&this.canvas.id==='view')output.add(this);
    else output.delete(this)
   }
   return result
  };
  // Only the last full-screen resolve draws into the default buffer.
  for(const key of ['drawArrays','drawElements','blitFramebuffer']){
   const draw=p[key];
   p[key]=function(...args){
    draw.apply(this,args);
    if(output.has(this))mark()
   }
  }
 }
 // Only count refreshes following work on the actual output surface.
 // A throttled or idle animation callback cannot inflate the measured FPS.
 function sample(){
  if(dirty&&probe.record){
   probe.times.push(performance.now());
   if(!document.body.classList.contains('walking'))probe.leftWalk=true
  }
  dirty=false;requestAnimationFrame(sample)
 }
 requestAnimationFrame(sample)
}
// Both releases draw the player's heading last on the foreground map. The
// walking pose at #1 faces north (yaw 0). Read the unwrapped angle only after
// all frame and process measurements, without a GPU readback or app hooks.
function mapHeading(){
 const ctx=document.getElementById('map').getContext('2d'),rotate=ctx.rotate;
 let yaw;
 try{
  ctx.rotate=function(angle){yaw=angle;return rotate.call(this,angle)};
  document.getElementById('mapToggle').click()
 }finally{delete ctx.rotate}
 return yaw
}
// Inspect the actual rendering context. The human-facing HUD is translated
// and may deliberately abbreviate the driver name.
function contextInfo(){
 const v=document.getElementById('view'),ctx=v.getContext('webgl2');
 const info=ctx?.getExtension('WEBGL_debug_renderer_info');
 return {backend:ctx?'WebGL 2':v.getContext('webgpu')?'WebGPU':null,
  adapter:ctx?(info&&ctx.getParameter(info.UNMASKED_RENDERER_WEBGL)):window.frameProbe.adapter,
  device:v.dataset.device,quality:v.dataset.level,width:v.width,height:v.height}
}
async function benchmark(folder,name){
 const started=clock(),assets=new Set(readdirSync(resolve(folder,'assets')));
 const server=Bun.serve({hostname:'127.0.0.1',port:0,fetch(req){
  const path=new URL(req.url).pathname;
  if(path==='/')return new Response(Bun.file(resolve(folder,'index.html')));
  if(path.startsWith('/assets/')&&assets.has(path.slice(8)))return new Response(Bun.file(resolve(folder,path.slice(1))));
  return new Response(null,{status:404})
 }});
 let browser,end,timer;
 try{
  browser=await launchBrowser();
  // Two isolated profiles must fit in one CI job, including build time.
  // Cut off a wedged browser rather than compounding the stage timeouts.
  timer=setTimeout(()=>void browser.close({reason:'Benchmark exceeded its run budget'}),soft?20*60_000:4*60_000);
  // WebGL fine supersamples to at least 1.25x. Request 1.5x explicitly.
  const page=await browser.newPage(gl?{viewport:{width:1280,height:720},deviceScaleFactor:1.5}:
    {viewport:{width:1920,height:1080},deviceScaleFactor:1});
  page.setDefaultTimeout(soft?300_000:80_000);
  const errors=[];
  let loads=0;
  page.on('domcontentloaded',()=>{if(++loads>1)errors.push('Unexpected reload')});
  page.on('pageerror',e=>errors.push(e.message));
  page.on('crash',()=>errors.push('Tab crashed'));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,250))});
  await page.addInitScript(instrument);
  end=await monitor(browser);
  await end.ready();
  console.log('Cold run',name,profile);
  await page.goto('http://127.0.0.1:'+server.port+'/?device=desktop&light=3'+(gl?'&renderer=webgl':'')+'#1',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.frameProbe.ready>0,null,{timeout:limits[profile].first3Dms+15_000});
  const first3Dms=await page.evaluate(()=>Math.round(window.frameProbe.ready));
  console.log(name,'first visible 3D',first3Dms,'ms');
  const detected=await page.evaluate(contextInfo);
  if(detected.backend!==(gl?'WebGL 2':'WebGPU')||!driverValid(profile,detected.adapter))
   throw Error('Unverified '+profile+' context: '+JSON.stringify(detected));
  let from;
  for(let i=0;i<2;i++){
   await page.waitForFunction(useGL=>{
    const {detail,light,draw}=document.querySelector('#view').dataset;
    if(detail==='unsupported')throw Error('The full materials failed to compile on this adapter');
    if(window.frameProbe.loss)throw Error('Graphics lost while waiting for the full scene');
    return [detail,light].every(s=>['ready','failed'].includes(s))&&(!useGL||draw==='full'||detail==='failed')
   },gl,{polling:400});
   const state=from=await page.evaluate(()=>window.frameProbe.pose());
   if(state.light==='ready'&&state.detail==='ready'&&(!gl||state.draw==='full'))break;
   if(i||!soft)throw Error('Missing full materials or lighting');
   for(const [key,id] of [['light','retryLight'],['detail','retryDetail']]){
    if(state[key]==='failed')await page.locator('#'+id).evaluate(b=>b.click())
   }
  }
  await page.keyboard.down('ArrowRight');
  const count=soft?9:144,warm=soft?2:20;
  await page.evaluate(()=>{
   // WebGL can accumulate 32 stationary frames. Twelve would pass the CI
   // sample count even if the key never reached the walking controls.
   if(!document.body.classList.contains('walking'))throw Error('ArrowRight did not enter walking mode');
   window.frameProbe.record=true
  });
  await page.waitForFunction(n=>window.frameProbe.times.length>=n,warm+count+1,{timeout:soft?880_000:45_000,polling:250});
  const {times,loss,leftWalk,to}=await page.evaluate(()=>{
   const probe=window.frameProbe;
   probe.record=false;
   return {times:probe.times,loss:probe.loss,leftWalk:probe.leftWalk,to:probe.pose()}
  });
  const surface=await page.evaluate(contextInfo);
  await page.keyboard.up('ArrowRight');
  if(loss||errors.length)throw Error('Rendering failed: '+errors.join(', '));
  if(JSON.stringify(surface)!==JSON.stringify(detected))throw Error('Rendering context or resolution changed during sampling');
  const intervals=times.slice(warm+1,warm+count+1).map((v,i)=>v-times[warm+i]);
  const finish=end;end=null;
  const memory=await finish(),totalMs=clock()-started;
  const turn={from,to,leftWalk,radians:await page.evaluate(mapHeading)};
  const report={profile,platform,browser:browser.version(),...surface,first3Dms,...memory,turn,frames:intervals.length,
   windowMs:round(intervals.reduce((a,b)=>a+b,0)),
   frameP50ms:round(percentile(intervals,.5)),frameP95ms:round(percentile(intervals,.95)),
   frameMaxms:round(Math.max(...intervals)),totalMs};
  console.log(name,report);
  return {...report,intervals:intervals.map(round)}
 }finally{
  clearTimeout(timer);
  try{if(end)await end()}finally{await browser?.close();server.stop(true)}
 }
}
if(argv.includes('--preflight')){
 const summary={stage:'environment',bun:Bun.version,runner:process.env.ImageVersion??null};
 try{Object.assign(summary,await preflight());console.log('Runner ready',summary)}
 catch(e){summary.error=e.message;throw e}
 finally{writeFileSync('artifacts/perf/runner.json',JSON.stringify(summary,null,2)+'\n')}
}else{
const i=argv.indexOf('--base');
if(i>=0&&!argv[i+1])throw Error('Supply the baseline dist directory');
const record={limits:limits[profile],before:null,after:null,failures:[],stage:i>=0?'base':'candidate'};
const save=()=>writeFileSync(out,JSON.stringify(record,null,2)+'\n');
try{
 save();
 if(i>=0){
  record.before=await benchmark(argv[i+1],'base');
  record.stage='candidate';save()
 }
 record.after=await benchmark('dist','candidate');
 record.failures=violations(record.after,record.before);
 record.stage='complete';
 if(record.failures.length)throw Error(record.failures.join('\n'));
 console.log('Render budget OK',out)
}catch(error){
 if(!record.failures.length)record.failures.push(record.stage+': '+error.message);
 throw error
}finally{save()}
}
