// A stalled optional request must not prevent the first frame or a sky change.
// The standalone shader checks supply bytes directly instead of asset URLs.
export async function download(input,priority='low',timeout=90000,onProgress){
 if(typeof input!=='string')return input;
 const controller=new AbortController();
 const timer=setTimeout(()=>controller.abort(),timeout);
 try{
  const r=await fetch(input,{priority,signal:controller.signal});
  if(!r.ok)throw Error('资源加载失败 ('+r.status+')');
  if(!onProgress||!r.body)return new Uint8Array(await r.arrayBuffer());
  const reader=r.body.getReader(),parts=[],total=Number(r.headers.get('content-length'));
  let received=0;
  while(true){
   const {done,value}=await reader.read();
   if(done)break;
   parts.push(value);received+=value.length;onProgress(received,total)
  }
  const bytes=new Uint8Array(received);
  let offset=0;
  for(const part of parts){bytes.set(part,offset);offset+=part.length}
  return bytes
 }finally{clearTimeout(timer)}
}
