import {unpack} from './inflate.mjs';
import {download} from './download.mjs';

// The twelve-shot tour uses ten distinct fields. Retain the full loop and
// a return view without prefetching, allocating extra textures or allowing
// large custom bakes to expand the cache beyond the mobile budget.
const maxFields=12,maxBytes=4*1024*1024;
function remember(cache,id,bytes){
 // A small view can retain a larger ArrayBuffer. Count its entire backing
 // store, including for test/development loaders that return subarrays.
 if(bytes.buffer.byteLength>maxBytes)return;
 cache.set(id,bytes);
 let retained=0;
 for(const field of cache.values())retained+=field.buffer.byteLength;
 while(cache.size>maxFields||retained>maxBytes){
  const oldest=cache.keys().next().value;
  retained-=cache.get(oldest).buffer.byteLength;
  cache.delete(oldest)
 }
}

// Keep compressed fields only after a successful decode. A late response
// must never overwrite the active sky or poison a future synchronous hit.
export function lightCache(files,pixels,notify,load=download){
 const cache=new Map(),pending=new Map();
 let current=-1,ready;
 function ambient(){
  pixels.fill(0);
  for(let i=3;i<pixels.length;i+=4)pixels[i]=255
 }
 function apply(id,bytes){
  pixels.set(unpack(bytes,pixels.length));
  notify('ready',id)
 }
 function failed(id,error){
  if(id!==current)return;
  current=-1;
  notify('failed',id);
  console.warn('预烘焙光照暂不可用，保留直接光照',error)
 }
 function select(id){
  if(id===current)return;
  current=id;
  const input=files[id],remote=typeof input==='string';
  const cached=remote?cache.get(id):input;
  if(cached){
   ready=Promise.resolve();
   try{
    apply(id,cached);
    if(remote){cache.delete(id);cache.set(id,cached)}
    return
   }
   catch(error){
    cache.delete(id);
    if(!remote){ambient();failed(id,error);return}
   }
  }
  ambient();notify('loading',id);
  if(!pending.has(id)){
   // A single UI event can change the season and the weather. Coalesce
   // those changes, and retire skipped requests before another selection.
   const request=Promise.resolve().then(async()=>{
    try{
     if(id!==current)return;
     const bytes=await load(input,'high',15000);
     if(id!==current)return;
     apply(id,bytes);
     remember(cache,id,bytes)
    }catch(error){failed(id,error)}
    finally{pending.delete(id)}
   });
   pending.set(id,request)
  }
  ready=pending.get(id)
 }
 return {select,ready:()=>ready}
}
