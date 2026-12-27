// A suspended webview is not a stalled driver. Only count foreground time,
// and detach the timer and listener on every success, rejection or timeout.
export async function waitForGraphics(task,ms,message,page=globalThis.document){
 let timer,since,onVisibility,remaining=ms;
 const timeout=new Promise((_,reject)=>{
  function update(){
   if(timer!==undefined){
    clearTimeout(timer);timer=undefined;
    remaining-=performance.now()-since
   }
   if(page?.hidden)return;
   since=performance.now();
   timer=setTimeout(()=>reject(Error(message)),Math.max(0,remaining))
  }
  onVisibility=update;
  page?.addEventListener('visibilitychange',update);
  update()
 });
 try{return await Promise.race([task,timeout])}
 finally{
  clearTimeout(timer);
  page?.removeEventListener('visibilitychange',onVisibility)
 }
}

// Fixed-sample, single-layer WebGPU targets only. In r180 setSize() disposes
// the target but reuses the attachment objects. Each re-initialization then
// installs another disposal callback on the same texture. Keep the target
// alive instead. Three's updateRenderTarget re-allocates color/depth storage
// on its next render or clear when the attachment size changes.
export function resizeTarget2D(rt,width,height){
 if(rt.width===width&&rt.height===height)return false;
 rt.width=width;rt.height=height;
 for(const map of rt.textures){
  map.image.width=width;map.image.height=height
 }
 rt.viewport.set(0,0,width,height);
 rt.scissor.set(0,0,width,height);
 return true
}

// Finish siblings before allowing a failed optional download to be retried.
// Start all work in parallel, preserving input order on success.
export async function completeBatch(tasks){
 const results=await Promise.allSettled(tasks);
 for(const result of results)if(result.status==='rejected')throw result.reason;
 return results.map(result=>result.value)
}

// WebGL may prepare the detailed shader before the user requests the atlas.
// If compilation has already failed, settle one fresh link before downloading.
// If it fails during the first download, reuse that bank for this retry.
export function detailProgram(compile){
 let task,failed,attempts=0;
 function start(){
  if(!task){
   attempts++;
   task=Promise.resolve().then(()=>compile(attempts)).then(()=>true,cause=>{
    failed=Object.assign(Error('高清程序未能编译，请刷新页面后重试',{cause}),{code:'WEBGL_DETAIL_COMPILE'});
    return false
   })
  }
  return task
 }
 async function recover(){
  if(failed&&attempts===1){failed=task=null;await start()}
  if(failed)throw failed
 }
 return {start,async load(request){
  if(failed)await recover();
  const [ok,bank]=await completeBatch([start(),request()]);
  if(!ok)await recover();
  return bank
 }}
}

// Keep the r180 renderer's own lost-device flag and diagnostics. Waiting
// operations are interrupted even if a driver's compile or fence never settles.
export function monitorDevice(renderer,canvas){
 const original=renderer.onDeviceLost.bind(renderer),pending=new Set();
 let error;
 renderer.onDeviceLost=info=>{
  if(error)return;
  error=Object.assign(Error('WebGPU 设备已断开，请重新进入校园',{cause:info}),{code:'WEBGPU_LOST'});
  try{original(info)}finally{
   for(const wake of pending)wake();
   pending.clear();
   canvas.dispatchEvent(new Event('gpucontextlost',{cancelable:true}))
  }
 };
 function check(){if(error)throw error}
 return {
  check,get lost(){return !!error},
  async run(work){
   check();
   let wake;
   const interrupted=new Promise(resolve=>{wake=resolve;pending.add(wake)});
   try{
    const result=await Promise.race([work(),interrupted]);
    check();
    return result
   }finally{pending.delete(wake)}
  }
 }
}

// Push and pop around just the synchronous submitted operations. No scope
// may remain active across an await or capture an unrelated animation frame.
export async function uploadOperation(device,submit){
 const scopes=[],errors=[];
 let opened=0;
 try{
  for(const kind of ['internal','validation','out-of-memory']){
   device.pushErrorScope(kind);opened++
  }
  submit()
 }catch(error){errors.push(error)}
 finally{while(opened-->0)scopes.push(device.popErrorScope())}
 for(const result of await Promise.allSettled(scopes)){
  const error=result.status==='rejected'?result.reason:result.value;
  if(error)errors.push(error)
 }
 if(errors.length){
  const oom=errors.some(e=>e?.constructor?.name==='GPUOutOfMemoryError'||e?.name==='GPUOutOfMemoryError');
  const cause=errors.length===1?errors[0]:new AggregateError(errors);
  throw Object.assign(Error(oom?'显存不足，已保留基础材质':'高清材质上传失败，已保留基础材质',{cause}),
   {code:oom?'WEBGPU_UPLOAD_OOM':'WEBGPU_UPLOAD'})
 }
}

// Only pass immutable, newly uploaded detail maps. The lamp plane, ground
// occlusion and active preview are still sampled on the CPU. A lost context
// rebuilds the entire scene, never these GPU-only textures in isolation.
export function releaseUploadedPixels(renderer,maps){
 let bytes=0;
 for(const map of maps){
  if(!map?.isDataArrayTexture&&!map?.isDataTexture)continue;
  if(!map.version||!map.source.dataReady||!ArrayBuffer.isView(map.image?.data))continue;
  if(renderer.isWebGLRenderer){
   const state=renderer.properties?.get(map);
   if(!state?.__webglTexture||state.__version!==map.version||renderer.getContext().isContextLost())continue
  }else{
   const state=renderer._textures?.get(map);
   if(!renderer.backend?.isWebGPUBackend||renderer._isDeviceLost||
      !state?.initialized||state.version!==map.version||!renderer.backend.get(map).texture)continue
  }
  bytes+=map.image.data.byteLength;
  map.source.dataReady=false;
  map.image.data=null
 }
 return bytes
}

// Only desktop high toggles rapidly between still and moving passes.
// A resize or quality change ends that lifetime, including a downshift.
export function frameTargets(create,compact){
 const base=create();
 let travel=null;
 return {
  base,
  get count(){return travel?2:1},
  select(quality,low){
   return low&&quality==='auto'&&!compact?(travel??=create()):base
  },
  reset(){
   if(!travel)return;
   for(const target of Object.values(travel))target.dispose();
   travel=null
  }
 }
}

// Only call after the whole replacement bank has uploaded. Nothing else
// reads the preview's CPU pixels once the new lamp map has been prepared.
export function replaceTextures(nodes,maps,renderer){
 if(nodes.length!==maps.length||maps.some(map=>!map?.isTexture))throw Error('高清材质数据不完整');
 const old=new Map(nodes.map((node,i)=>[node.value,maps[i]]));
 for(const map of maps)old.delete(map);
 const templates=[];
 if(renderer){
  // In Three r180, a disposed Sampler clears its texture. Newly visible
  // objects clone this template BEFORE NodeSampledTexture.update() can
  // follow the TSL node. Repair cached templates synchronously after
  // disposal. Existing per-object bindings follow the node on their next draw.
  const cache=renderer._nodes?.nodeBuilderCache;
  if(!(cache instanceof Map))throw Error('无法安全替换预览纹理，请检查 Three.js 渲染器版本');
  for(const state of cache.values())for(const group of state.bindings)for(const binding of group.bindings){
   if(binding.isSampler&&old.has(binding.texture))templates.push([binding,old.get(binding.texture)])
  }
 }
 for(const [i,node] of nodes.entries())node.value=maps[i];
 for(const map of old.keys()){
  map.dispose();
  if(ArrayBuffer.isView(map.image?.data))map.image.data=null
 }
 // Assign only after all dispose listeners have fired. In r180 the
 // listener originally attached to the old texture can clear a new binding.
 for(const [binding,map] of templates)binding.texture=map;
 return old.size
}

// A queue fence covers every command submitted through this frame, not
// just the final post pass. The app retains dirty input until a slot opens.
export function frameQueue(queue,limit,report){
 let pending=0,peak=0,stalled=0;
 function release(){pending--;stalled=0}
 return {
  get refining(){return pending>0},
  get backpressured(){return pending>=limit},
  // Count only visible frame intervals without a single completion. No
  // extra promises, polling timers or device waits on the render hot path.
  checkProgress(dt){
   if(pending<limit)return;
   stalled+=Math.min(.14,dt);
   if(stalled>=20)throw Error('WebGPU queue stopped responding')
  },
  submitted(){
   const done=queue.onSubmittedWorkDone();
   pending++;
   if(pending>peak){peak=pending;report?.(peak)}
   done.then(release,release)
  }
 }
}
