// A stalled optional request must not prevent the first frame or a sky change.
// The standalone shader checks supply bytes directly instead of asset URLs.
const origin='https://1cd8vgvgj7zn4exp.public.blob.vercel-storage.com';
export function relayPath(input){
 if(!input.startsWith(origin+'/'))return;
 const path=input.slice(origin.length);
 if(/^\/(?:runtime\/v\d+\.\d+\.\d+|stream\/[a-f0-9]{64})\/[\w.-]+\.(?:bin|hdr|jpg)$/.test(path))
  return '/campus-assets'+path
}

export async function download(input,priority='low',timeout=90000,onProgress,integrity){
 if(typeof input!=='string')return input;
 const relay=relayPath(input);
 if(!relay)return read(input,priority,timeout,onProgress,integrity);
 // Spend one bounded deadline across both paths. Avoid abandoning slow but
 // healthy downloads. Only fail over when the direct request stalls or fails.
 const start=performance.now();
 try{
  return await read(input,priority,timeout,onProgress,integrity,Math.min(8000,timeout*.45))
 }catch(error){
  const left=timeout-(performance.now()-start);
  if(left<=0||error?.clientError)throw error;
  return read(relay,priority,left,onProgress,integrity)
 }
}

async function read(input,priority,timeout,onProgress,integrity,headerTimeout=timeout){
 const controller=new AbortController();
 const timer=setTimeout(()=>controller.abort(),timeout);
 // The main timer caps the entire request. A separate inactivity timer
 // reserves time for the relay even if the response stalls after headers.
 let idle;
 function activity(){
  clearTimeout(idle);
  if(headerTimeout<timeout)idle=setTimeout(()=>controller.abort(),headerTimeout)
 }
 activity();
 try{
  const r=await fetch(input,{priority,signal:controller.signal,integrity});
  if(!r.ok)throw Object.assign(Error('资源加载失败 ('+r.status+')'),{clientError:r.status>=400&&r.status<500});
  activity();
  if(!r.body||(!onProgress&&headerTimeout>=timeout))return new Uint8Array(await r.arrayBuffer());
  const reader=r.body.getReader(),parts=[],total=Number(r.headers.get('content-length'));
  let received=0;
  while(true){
   const {done,value}=await reader.read();
   if(done)break;
   activity();
   parts.push(value);received+=value.length;onProgress?.(received,total)
  }
  const bytes=new Uint8Array(received);
  let offset=0;
  for(const part of parts){bytes.set(part,offset);offset+=part.length}
  return bytes
 }catch(error){
  // A rejected status can still have a live body. Stop it before starting
  // the relay, including when the progress callback aborted consumption.
  controller.abort();
  throw error
 }finally{clearTimeout(timer);clearTimeout(idle)}
}
