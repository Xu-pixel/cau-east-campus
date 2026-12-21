// Do not transfer compressed inputs. Startup views share one backing
// store, and a browser with blocked module workers must be able to retry.
export async function decodeInWorker(create,request,fallback){
 if(typeof Worker==='function'){
  let worker;
  try{
   worker=create();
   const result=await new Promise((resolve,reject)=>{
    worker.onmessage=({data})=>resolve(data);
    worker.onerror=e=>{e.preventDefault();reject(Error(e.message))};
    worker.onmessageerror=reject;
    worker.postMessage(request)
   });
   if(result.error)throw Error(result.error);
   return result
  }catch(error){
   console.warn('后台解码不可用，使用本地解码',error)
  }finally{worker?.terminate()}
 }
 return fallback(request)
}
