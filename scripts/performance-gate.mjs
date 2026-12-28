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
const expected=soft?process.env.CAU_BUDGET_DRIVER||'swiftshader':undefined;
if(soft&&!['swiftshader','llvmpipe'].includes(expected))throw Error('Unknown software renderer: '+expected);
const openBrowser=()=>launchBrowser({mesa:expected==='llvmpipe'});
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
 const browser=await openBrowser();let end;
 try{
  const page=await browser.newPage();
  end=await monitor(browser);
  const driver=await page.evaluate(()=>{
   const ctx=document.createElement('canvas').getContext('webgl2');
   const info=ctx?.getExtension('WEBGL_debug_renderer_info');
   return info?ctx.getParameter(info.UNMASKED_RENDERER_WEBGL):null
  });
  if(!driverValid(profile,driver,expected))throw Error('Expected '+expected+', got '+driver);
  await end.ready();
  const done=end;end=null;
  return {browser:browser.version(),platform,driver,...await done()}
 }finally{
  try{if(end)await end()}finally{await browser.close()}
 }
}

function instrument({soft,frames}){
 localStorage.setItem('cau.graphics.v1',JSON.stringify({quality:'fine',ground:'auto'}));
 const probe=window.frameProbe={ready:0,present:0,times:[],record:false,loss:false,leftWalk:false};
 probe.pose=()=>{
  const {detail,light,slot,draw}=document.getElementById('view').dataset;
  return {detail,light,slot,draw,walking:document.body.classList.contains('walking'),
   place:document.querySelector('#places [data-place][aria-pressed="true"]')?.dataset.place,
   mode:document.querySelector('[data-mode][aria-pressed="true"]')?.dataset.mode}
 };
 // Inspect the actual rendering context. The human-facing HUD is translated
 // and may deliberately abbreviate the driver name.
 probe.surface=()=>{
  const v=document.getElementById('view'),ctx=v.getContext('webgl2');
  const info=ctx?.getExtension('WEBGL_debug_renderer_info');
  return {backend:ctx?'WebGL 2':v.getContext('webgpu')?'WebGPU':null,
   adapter:ctx?(info&&ctx.getParameter(info.UNMASKED_RENDERER_WEBGL)):window.frameProbe.adapter,
   device:v.dataset.device,quality:v.dataset.level,width:v.width,height:v.height}
 }
 const watcher=new MutationObserver(()=>{
  if(document.querySelector('#loader[hidden]')&&probe.present){
   probe.ready=performance.now();
   const v=document.getElementById('view');
   probe.firstSize=[v.width,v.height];
   if(soft)console.log('[budget] first visible 3D',Math.round(probe.ready),'ms');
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
   if(!document.body.classList.contains('walking'))probe.leftWalk=true;
   if(soft)
    console.log('[budget] refresh',probe.times.length,'/',frames,Math.round(performance.now()),'ms');
   if(probe.times.length===frames){
    probe.record=false;
    probe.to=probe.pose()
   }
  }
  dirty=false;requestAnimationFrame(sample)
 }
 requestAnimationFrame(sample);
 // Start in the input task itself. An extra round trip through the browser
 // driver can cost several whole software frames on a shared CPU.
 window.addEventListener('keydown',event=>{
  if(event.code==='ArrowRight'&&probe.armed){
   // Ignore any pending stationary draw that preceded the key event.
   dirty=false;
   probe.armed=false;
   probe.record=true
  }
 })
}

// A busy software renderer can spend tens of seconds between browser tasks.
// Observe the real material, light and draw transitions in the page instead
// of queuing independent driver evaluations behind each stationary frame.
function readyScene({soft,gl}){
 const probe=window.frameProbe,view=document.getElementById('view');
 return new Promise((resolve,reject)=>{
  let retried=false,retryTask;
  const observer=new MutationObserver(check);
  // Only the material preparation wait is longer in CI. Navigation,
  // private memory, frame counts and turn budgets apply without changes.
  const timer=setTimeout(()=>fail('Timed out preparing full scene'),soft?720_000:80_000);
  function cleanup(){
   clearTimeout(timer);clearTimeout(retryTask);observer.disconnect();
   for(const event of ['webglcontextlost','gpucontextlost'])window.removeEventListener(event,check,true)
  }
  function fail(reason){
   cleanup();
   reject(Error(reason+' '+JSON.stringify(probe.pose())))
  }
  function check(){
   const from=probe.pose(),{detail,light,draw}=from;
   if(soft)console.log('[budget] scene',Math.round(performance.now()),'ms',detail,light,draw);
   if(probe.loss)return fail('Graphics lost during preparation');
   if(detail==='unsupported')return fail('The full materials failed to compile on this adapter');
   if(![detail,light].every(s=>s==='ready'||s==='failed'))return;
   if(detail==='failed'||light==='failed'){
    if(retryTask)return;
    if(retried||!soft)return fail('Missing full materials or lighting');
    // Give the failed request's finally handler time to release its lock.
    retried=true;
    retryTask=setTimeout(()=>{
     retryTask=undefined;
     if(view.dataset.light==='failed')document.getElementById('retryLight').click();
     if(view.dataset.detail==='failed')document.getElementById('retryDetail').click();
     check()
    },0);
    return
   }
   if(gl&&draw!=='full')return;
   cleanup();
   try{
    const detected=probe.surface();
    if(probe.firstSize[0]!==detected.width||probe.firstSize[1]!==detected.height)
     throw Error('Resolution changed during preparation');
    probe.armed=true;
    resolve({first3Dms:Math.round(probe.ready),sceneReadyMs:Math.round(performance.now()),detected,from})
   }catch(e){reject(e)}
  }
  observer.observe(view,{attributes:true,attributeFilter:['data-detail','data-light','data-draw']});
  for(const event of ['webglcontextlost','gpucontextlost'])window.addEventListener(event,check,true);
  check()
 })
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
async function benchmark(folder,name,onDeadline){
 const started=clock(),assets=new Set(readdirSync(resolve(folder,'assets')));
 const server=Bun.serve({hostname:'127.0.0.1',port:0,fetch(req){
  const path=new URL(req.url).pathname;
  if(path==='/')return new Response(Bun.file(resolve(folder,'index.html')));
  if(path.startsWith('/assets/')&&assets.has(path.slice(8)))return new Response(Bun.file(resolve(folder,path.slice(1))));
  return new Response(null,{status:404})
 }});
 let browser,end,timer,forceExit;
 try{
  browser=await openBrowser();
  // Two isolated profiles must fit in one CI job, including build time.
  // Cut off a wedged browser rather than compounding the stage timeouts.
  timer=setTimeout(()=>{
   const reason=name+' benchmark exceeded its run budget';
   onDeadline(reason);
   // A hung renderer can also block CDP shutdown. Do not keep an idle
   // Actions runner alive for the rest of the job after a failed sample.
   forceExit=setTimeout(()=>process.exit(1),15_000);
   void browser.close({reason}).catch(()=>{})
  },soft?22*60_000:4*60_000);
  // WebGL fine supersamples to at least 1.25x. Request 1.5x explicitly.
  const page=await browser.newPage(gl?{viewport:{width:1280,height:720},deviceScaleFactor:1.5}:
    {viewport:{width:1920,height:1080},deviceScaleFactor:1});
  page.setDefaultTimeout(soft?300_000:80_000);
  const errors=[];
  let loads=0;
  page.on('domcontentloaded',()=>{if(++loads>1)errors.push('Unexpected reload')});
  page.on('pageerror',e=>errors.push(e.message));
  page.on('crash',()=>errors.push('Tab crashed'));
  page.on('console',m=>{
   if(m.type()==='error')errors.push(m.text().slice(0,250));
   if(soft&&m.text().startsWith('[budget]'))console.log(name,m.text().slice(0,180))
  });
  const count=soft?9:144,warm=soft?2:20,frames=warm+count+1;
  await page.addInitScript(instrument,{soft,frames});
  end=await monitor(browser);
  await end.ready();
  console.log('Cold run',name,profile);
  await page.goto('http://127.0.0.1:'+server.port+'/?device=desktop&light=3'+(gl?'&renderer=webgl':'')+'#1',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.frameProbe.ready>0,null,{timeout:limits[profile].first3Dms+15_000});
  const {first3Dms,sceneReadyMs,detected,from}=await page.evaluate(readyScene,{soft,gl});
  console.log(name,'first visible 3D',first3Dms,'ms, full scene',sceneReadyMs,'ms');
  if(detected.backend!==(gl?'WebGL 2':'WebGPU')||!driverValid(profile,detected.adapter,expected))
   throw Error('Unverified '+profile+' context: '+JSON.stringify(detected));
  await page.keyboard.down('ArrowRight');
  await page.waitForFunction(()=>!!window.frameProbe.to||window.frameProbe.loss,null,{timeout:soft?880_000:45_000,polling:250});
  const {times,loss,leftWalk,to,surface}=await page.evaluate(()=>{
   const probe=window.frameProbe;
   return {times:probe.times,loss:probe.loss,leftWalk:probe.leftWalk,to:probe.to,surface:probe.surface()}
  });
  await page.keyboard.up('ArrowRight');
  if(loss)throw Error('Graphics lost during sampling');
  if(errors.length)throw Error('Rendering failed: '+errors.join(', '));
  if(leftWalk||!to?.walking)throw Error('ArrowRight did not keep walking mode');
  if(JSON.stringify(surface)!==JSON.stringify(detected))throw Error('Rendering context or resolution changed during sampling');
  const intervals=times.slice(warm+1,warm+count+1).map((v,i)=>v-times[warm+i]);
  const finish=end;end=null;
  const memory=await finish(),totalMs=clock()-started;
  const turn={from,to,leftWalk,radians:await page.evaluate(mapHeading)};
  const report={profile,platform,browser:browser.version(),...surface,first3Dms,sceneReadyMs,...memory,turn,frames:intervals.length,
   windowMs:round(intervals.reduce((a,b)=>a+b,0)),
   frameP50ms:round(percentile(intervals,.5)),frameP95ms:round(percentile(intervals,.95)),
   frameMaxms:round(Math.max(...intervals)),totalMs};
  console.log(name,report);
  return {...report,intervals:intervals.map(round)}
 }finally{
  try{
   try{if(end)await end()}finally{await browser?.close()}
  }finally{
   clearTimeout(timer);clearTimeout(forceExit);server.stop(true)
  }
  if(forceExit)throw Error(name+' benchmark timed out')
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
const record={expected,limits:limits[profile],before:null,after:null,failures:[],stage:i>=0?'base':'candidate'};
const save=()=>writeFileSync(out,JSON.stringify(record,null,2)+'\n');
function onDeadline(reason){
 console.error(reason);
 record.failures.push(reason);
 save()
}
try{
 save();
 if(i>=0){
  record.before=await benchmark(argv[i+1],'base',onDeadline);
  record.stage='candidate';save()
 }
 record.after=await benchmark('dist','candidate',onDeadline);
 record.failures=violations(record.after,record.before);
 record.stage='complete';
 if(record.failures.length)throw Error(record.failures.join('\n'));
 console.log('Render budget OK',out)
}catch(error){
 if(!record.failures.length)record.failures.push(record.stage+': '+error.message);
 throw error
}finally{save()}
}
