import {test,expect} from 'bun:test';
import {DataTexture,DataArrayTexture,RenderTarget,DepthTexture,FloatType} from 'three';
import Textures from 'three/src/renderers/common/Textures.js';
import NodeSampler from 'three/src/renderers/common/nodes/NodeSampler.js';
import {NodeSampledTexture} from 'three/src/renderers/common/nodes/NodeSampledTexture.js';
import {frameQueue,frameTargets,replaceTextures,releaseUploadedPixels,completeBatch,detailProgram,
 monitorDevice,uploadOperation,resizeTarget2D} from '../seasons/renderResources.mjs';
import {renderBudget,resolutionPlan} from '../seasons/resolution.mjs';
import {hdrPath} from '../seasons/webgl/hdr.mjs';

test('WebGPU rotations replace the backing storage without accumulating dispose callbacks',()=>{
 // The r180 dimension check references this browser constructor even
 // when measuring non-video textures in Bun.
 const shim=!('VideoFrame' in globalThis);
 if(shim)globalThis.VideoFrame=class VideoFrame{};
 try{checkStorage()}finally{if(shim)delete globalThis.VideoFrame}
});

function checkStorage(){
 for(const opts of [{depthBuffer:false},{depthBuffer:true},{depthTexture:new DepthTexture(4,4,FloatType)},
  {depthTexture:new DepthTexture(4,4,FloatType),samples:4}]){
  const live=new Map(),info={memory:{textures:0}};
  const backend={
   createTexture(tex,{width,height,sampleCount}){
    expect(live.has(tex)).toBe(false);live.set(tex,[width,height,sampleCount])
   },
   destroyTexture(tex){expect(live.delete(tex)).toBe(true)},
   createSampler(){},destroySampler(){},delete(){}
  };
  const rt=new RenderTarget(4,4,opts),manager=new Textures({},backend,info);
  manager.updateRenderTarget(rt);
  const maps=[...live.keys()],counts=()=>maps.map(t=>t._listeners.dispose.length);
  const initial=counts();
  for(let i=0;i<12;i++){
   const [w,h]=i%2?[1280,720]:[720,1280];
   expect(resizeTarget2D(rt,w,h)).toBe(true);
   expect(resizeTarget2D(rt,w,h)).toBe(false);
   manager.updateRenderTarget(rt);
   expect(rt.viewport.toArray()).toEqual([0,0,w,h]);
   expect(rt.scissor.toArray()).toEqual([0,0,w,h]);
   for(const t of maps)expect(live.get(t)).toEqual([w,h,opts.samples||1]);
   expect(counts()).toEqual(initial);
   expect(info.memory.textures).toBe(maps.length)
  }
  rt.dispose();
  expect(live.size).toBe(0);expect(info.memory.textures).toBe(0)
 }
}

test('device budgets keep desktop unchanged and cap phone and laptop targets',()=>{
 const phone=renderBudget({device:'mobile'}),laptop=renderBudget({device:'laptop'}),desktop=renderBudget();
 expect(renderBudget({device:'desktop',constrained:true})).toBe(laptop);
 expect([phone.shadow,laptop.shadow,desktop.shadow]).toEqual([1024,1536,2048]);
 expect(phone.sky**2+phone.city**2).toBeLessThan((desktop.sky**2+desktop.city**2)/4);
 for(const [budget,cap] of [[phone,850000],[laptop,1280000],[desktop,1280000]]){
  const {output,effects}=resolutionPlan(390,844,3,'smooth',8192,budget);
  expect(output).toEqual(effects);
  expect(output.width*output.height).toBeLessThan(cap+1500);
  const film=resolutionPlan(2560,1600,2,'fine',8192,budget);
  expect(film.output.width*film.output.height).toBeLessThan(budget.scene+3000)
 }
});

test('low presets and captures share one set, desktop high releases travel targets on reset',()=>{
 for(const compact of [true,false]){
  let allocated=0,freed=0;
  const pool=frameTargets(()=>{
   allocated++;
   return Object.fromEntries(['mirror','facade','frame','gi','last','next'].map(k=>[k,{dispose(){freed++}}]))
  },compact);
  for(const quality of ['eco','smooth','fine'])for(const low of [false,true])
   expect(pool.select(quality,low)).toBe(pool.base);
  expect(allocated).toBe(1);
  const travel=pool.select('auto',true);
  expect(pool.select('auto',false)).toBe(pool.base);
  expect(pool.select('auto',true)).toBe(travel);
  expect(pool.count).toBe(compact?1:2);
  pool.reset();pool.reset();
  expect(pool.select('eco',true)).toBe(pool.base);
  expect(pool.count).toBe(1);
  expect(freed).toBe(compact?0:6)
 }
});

test('half-float-only GPUs must pass the MRT trial and never allocate a packed target',()=>{
 const calls=[];
 const half=new Set(['EXT_color_buffer_half_float']),full=new Set(['EXT_color_buffer_float']);
 expect(hdrPath(half,true,kind=>{calls.push(kind);return true})).toBe(false);
 expect(calls).toEqual(['half']);
 expect(()=>hdrPath(half,true,()=>false)).toThrow('HDR');
 expect(()=>hdrPath(full,true,kind=>kind==='packed')).toThrow('HDR');
 expect(()=>hdrPath(new Set(),true,()=>true)).toThrow('HDR');
 expect(hdrPath(full,true,kind=>kind==='half')).toBe(false);
 expect(hdrPath(full,true,kind=>{if(kind==='packed')throw Error('allocation failed');return true})).toBe(false);
 expect(hdrPath(full,true,()=>true)).toBe(true);
 expect(hdrPath(full,false,()=>true)).toBe(false)
});

const texture=()=>{
 const map=new DataTexture(new Uint8Array([1,2,3,4]),1,1);
 map.needsUpdate=true;
 return map
};
test('real Three r180 bindings survive a preview swap before and after late cloning',()=>{
 const old=texture(),next=texture(),unrelated=texture();
 const node={value:old};
 const templates=[new NodeSampler('s',node,{}),new NodeSampledTexture('t',node,{})];
 const existing=templates.map(binding=>binding.clone());
 const other=new NodeSampler('a',{value:unrelated},{});
 const renderer={_nodes:{nodeBuilderCache:new Map([[0,{bindings:[{bindings:[...templates,other]}]}]])}};
 let disposed=0;
 old.addEventListener('dispose',()=>disposed++);
 expect(replaceTextures([node],[next],renderer)).toBe(1);
 expect(disposed).toBe(1);
 expect(old.image.data).toBeNull();
 expect(next.image.data.length).toBe(4);
 expect(other.texture).toBe(unrelated);
 for(const binding of templates){
  expect(binding.texture).toBe(next);
  expect(binding.clone().texture).toBe(next)
 }
 for(const binding of existing){
  binding.update();
  expect(binding.texture).toBe(next)
 }
});

test('invalid or unsupported swaps preserve the preview, shared inputs are disposed once',()=>{
 const old=texture(),next=texture(),a={value:old},b={value:old};
 let disposed=0;old.addEventListener('dispose',()=>disposed++);
 expect(()=>replaceTextures([a],[next],{})).toThrow('Three.js');
 expect(()=>replaceTextures([a],[null])).toThrow('材质');
 expect(a.value).toBe(old);
 expect(disposed).toBe(0);
 expect(replaceTextures([a,b],[next,next])).toBe(1);
 expect(disposed).toBe(1);
 expect(replaceTextures([a,b],[next,next])).toBe(0);
 expect(next.image.data.length).toBe(4)
});

test('queue preserves a pending input frame and releases each submitted slot once',async()=>{
 const jobs=[],peaks=[];
 const gate=frameQueue({onSubmittedWorkDone(){return new Promise((ok,fail)=>jobs.push({ok,fail}))}},2,n=>peaks.push(n));
 expect(gate.refining).toBe(false);
 gate.submitted();
 expect(gate.refining).toBe(true);
 expect(gate.backpressured).toBe(false);
 gate.submitted();
 expect(gate.backpressured).toBe(true);
 jobs[0].ok();await Promise.resolve();
 expect(gate.backpressured).toBe(false);
 expect(gate.refining).toBe(true);
 jobs[1].fail(new Error('lost'));await Promise.resolve();
 expect(gate.refining).toBe(false);
 expect(peaks).toEqual([1,2])
});

test('a failed optional batch drains sibling requests before permitting a retry',async()=>{
 let finish,reported=false;
 const pending=new Promise(ok=>{finish=ok});
 const failed=completeBatch([Promise.reject(Error('sky')),pending]).catch(error=>{reported=true;return error.message});
 await Promise.resolve();await Promise.resolve();
 expect(reported).toBe(false);
 finish('bank');
 expect(await failed).toBe('sky');
 expect(await completeBatch([Promise.resolve('bank'),Promise.resolve('sky')])).toEqual(['bank','sky'])
});

test('a failed WebGL precompile retries linking before a download and caches a permanent failure',async()=>{
 let attempts=0,downloads=0;
 const program=detailProgram(()=>{attempts++;throw Error('link')});
 const bank=async()=>{downloads++;return 1};
 expect(await program.start()).toBe(false);
 for(let i=0;i<3;i++){
  const error=await program.load(bank).catch(e=>e);
  expect(error.code).toBe('WEBGL_DETAIL_COMPILE')
 }
 expect(attempts).toBe(2);
 expect(downloads).toBe(0)
});

test('a transient WebGL compile failure reuses the concurrent material download',async()=>{
 const order=[];
 const program=detailProgram(attempt=>{
  order.push('link'+attempt);
  if(attempt===1)throw Error('try again')
 });
 const bank=await program.load(async()=>{order.push('download');return 'atlas'});
 expect(bank).toBe('atlas');
 expect(order).toEqual(['download','link1','link2']);
 expect(await program.start()).toBe(true)
});

test('device loss preserves the Three callback, interrupts a stalled operation and fences later work',async()=>{
 const order=[],canvas=new EventTarget();
 const renderer={onDeviceLost(info){this._isDeviceLost=true;order.push(info.message)}};
 const lifetime=monitorDevice(renderer,canvas);
 canvas.addEventListener('gpucontextlost',e=>{e.preventDefault();order.push('app')});
 expect(await lifetime.run(()=>Promise.resolve(42))).toBe(42);
 const compile=lifetime.run(()=>new Promise(()=>{})).catch(e=>e);
 renderer.onDeviceLost({message:'three'});
 renderer.onDeviceLost({message:'duplicate'});
 expect(renderer._isDeviceLost).toBe(true);
 expect(lifetime.lost).toBe(true);
 expect((await compile).code).toBe('WEBGPU_LOST');
 await expect(lifetime.run(()=>order.push('late work'))).rejects.toThrow('WebGPU');
 expect(order).toEqual(['three','app'])
});

test('each GPU upload owns synchronous error scopes, including OOM and rejected scopes',async()=>{
 const stack=[];
 let failure;
 const device={
  pushErrorScope(kind){stack.push(kind)},
  popErrorScope(){
   const kind=stack.pop();
   if(failure==='reject'&&kind==='internal')return Promise.reject(Error('scope rejected'));
   return Promise.resolve(failure===kind?{name:kind==='out-of-memory'?'GPUOutOfMemoryError':'GPUValidationError'}:null)
  }
 };
 for(const kind of ['out-of-memory','validation','reject','throw']){
  failure=kind;
  const operation=uploadOperation(device,()=>{if(kind==='throw')throw Error('sync')});
  expect(stack).toEqual([]);
  const error=await operation.catch(e=>e);
  expect(error.code).toBe(kind==='out-of-memory'?'WEBGPU_UPLOAD_OOM':'WEBGPU_UPLOAD');
  failure=null;
  await uploadOperation(device,()=>{expect(stack.length).toBe(3)});
  expect(stack).toEqual([])
 }
});

test('release only resident immutable maps without changing sizes, versions or CPU lamp data',()=>{
 for(const gl of [true,false]){
  const array=new DataArrayTexture(new Uint8Array(64),2,2,4);array.needsUpdate=true;
  const stale=texture(),lamp=texture(),sky=texture();
  const states=new Map([array,stale,lamp,sky].map(map=>[map,gl?
   {__webglTexture:{},__version:map.version}:{initialized:true,version:map.version}]));
  stale.needsUpdate=true;
  const renderer=gl?{isWebGLRenderer:true,properties:states,getContext:()=>({isContextLost:()=>false})}:
   {_textures:states,backend:{isWebGPUBackend:true,get:()=>({texture:{}})}};
  const versions=[array.version,array.source.version];
  expect(releaseUploadedPixels(renderer,[array,sky,stale,null])).toBe(68);
  expect(releaseUploadedPixels(renderer,[array,sky])).toBe(0);
  expect([array.version,array.source.version]).toEqual(versions);
  expect(array.image).toEqual({width:2,height:2,depth:4,data:null});
  expect(array.source.dataReady).toBe(false);
  expect(sky.image.data).toBeNull();
  expect(stale.image.data.length).toBe(4);
  expect(lamp.image.data.length).toBe(4)
 }
});
