import {surfaceLookup} from '../grade/surfaceIndex.mjs';
import {yieldToBrowser} from './yield.mjs';
import {ownMobileMesh} from './retireGeometry.mjs';

function run(worker,options,attach,advance){
 let startup;
 return new Promise((resolve,reject)=>{
  // Allow the 35 s mesh download deadline plus worker startup. Only guard
  // the first response, never interrupt a large scene that's streaming.
  startup=setTimeout(()=>reject(Error('校园建模线程启动超时')),45000);
  worker.onerror=event=>{
   event.preventDefault();
   reject(Error(event.message||'校园建模线程未能启动'))
  };
  worker.onmessageerror=()=>reject(Error('无法读取校园几何数据'));
  worker.onmessage=({data})=>{
   clearTimeout(startup);
   try{
    if(data.error)reject(Object.assign(Error(data.error),{workerReported:true}));
    else if(data.progress)advance(...data.progress);
   else if(data.meshes)for(const mesh of data.meshes){
    if(options.gpu&&options.mobile)ownMobileMesh(mesh);
    attach(mesh)
   }
    else if(data.result)resolve(data);
    else reject(Error('无效的建模消息'))
   }catch(error){reject(error)}
  };
  // Keep the bark preview's buffer on the page for its GPU upload.
  worker.postMessage(options)
 }).finally(()=>clearTimeout(startup))
}

function spawn(){return new Worker(new URL('./geometry-worker.mjs',import.meta.url),{type:'module'})}
export async function loadCampus(options,attach,advance=()=>{},store){
 let result,worker,started=false;
 if(typeof Worker==='function'&&import.meta.url){
  try{
   worker=spawn();
   const request=store?.read?{...options,archive:'read'}:options;
   const response=await run(worker,request,mesh=>{started=true;attach(mesh)},advance);
   result=response.result;
   store?.ready(options,spawn,response.archive)
  }catch(error){
   // Never replay a partial stream into a live scene.
   // A working worker has already run the builder. Replaying a rejected
   // mesh fetch on the main thread would repeat the same network deadline.
   if(started||error?.workerReported)throw error;
   console.warn('后台建模不可用，改为分批生成',error)
  }finally{worker?.terminate()}
 }
 if(!result){
  const {generateCampus}=await import('./geometry-builder.mjs');
  result=await generateCampus(options,attach,advance,yieldToBrowser)
 }
 result.data.surface=surfaceLookup(result.data.surface);
 return result
}

export function applyWear(pixels,wear){
 if(pixels.length!==wear.length)throw Error('路面遮罩尺寸不符');
 for(let i=2;i<pixels.length;i+=4){
  pixels[i]=wear[i];pixels[i+1]=wear[i+1]
 }
}
