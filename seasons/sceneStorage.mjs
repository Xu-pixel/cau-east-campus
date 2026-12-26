// Only the explicit desktop opt-in can create a file. Opening the site or
// scanning a postcard on a phone never requests persistent storage.
export const archiveFile='cau-east-campus-geometry-v1.bin';
const key='cau-east-campus:geometry-v1',MB=1024*1024;
const sizeLabel=bytes=>Math.ceil(bytes/MB)+' MiB';
export function permitArchive({device,constrained,touch,recovery},env){
 return device!=='mobile'&&!constrained&&!touch&&!recovery&&
  !!env.isSecureContext&&!!env.Worker&&!!env.CompressionStream&&!!env.DecompressionStream&&
  !!env.navigator?.storage?.getDirectory&&!!env.navigator?.locks?.request&&
  (env.navigator.deviceMemory??8)>=8
}
export async function withArchiveLock(task,joining=false){
 // A worker's termination and release of its OPFS lock are asynchronous.
 const policy=joining?{signal:AbortSignal.timeout(3000)}:{ifAvailable:true};
 return navigator.locks.request(archiveFile,policy,lock=>{
  if(!lock)throw Error('另一个窗口正在使用预存');
  return task()
 })
}
export async function removeArchive(){
 const root=await navigator.storage.getDirectory();
 try{await root.removeEntry(archiveFile)}catch(error){if(error.name!=='NotFoundError')throw error}
}
export function storageControls(profile){
 if(!import.meta.env?.PROD||!permitArchive(profile,globalThis))return null;
 const panel=document.getElementById('sceneStorage'),button=document.getElementById('storeButton');
 const status=document.getElementById('storeState'),view=document.getElementById('view');
 const kind=profile.webgl?'WebGL':'WebGPU';
 let saved,worker,clearing=false;
 try{saved=JSON.parse(localStorage.getItem(key))}catch{return null}
 function record(value){
  saved=value;
  try{if(value)localStorage.setItem(key,JSON.stringify(value));else localStorage.removeItem(key)}catch{}
 }
 const tip='仅此浏览器，最多 224 MiB。可随时清除。';
 function show(message){
  panel.hidden=false;
  status.textContent=message||tip;
  button.textContent=worker?'取消预存':saved?'清除预存':'预存校园';
  button.disabled=clearing
 }
 function stop(){worker?.terminate();worker=null}
 function sync(){
  if(clearing||worker)return;
  try{saved=JSON.parse(localStorage.getItem(key))}catch{return}
  if(saved?.bytes){
   view.dataset.archive='saved';show('已保存 '+sizeLabel(saved.bytes)+' · '+saved.kind)
  }else if(saved){
   view.dataset.archive='pending';show('预存尚未完成，空闲时可清除')
  }else{
   view.dataset.archive='off';show()
  }
 }
 async function clear(message){
  const cancelling=!!worker;
  stop();clearing=true;show('正在清理校园预存…');
  try{
   await withArchiveLock(async()=>{
    for(let i=0;;i++){
     try{await removeArchive();return}
     catch(error){
      if(i>=5||!cancelling||error.name!=='NoModificationAllowedError')throw error;
      await new Promise(resolve=>setTimeout(resolve,40*2**i))
     }
    }
   },cancelling);
   record(null);view.dataset.archive='off'
  }catch{
   // Keep a visible retry button even if a tab or the browser blocks cleanup.
   record({kind:'pending'});view.dataset.archive='pending';message='清理暂不可用，稍后可重试'
  }finally{clearing=false;show(message)}
 }
 function ready(options,spawn,result){
  const wood=options.wood;
  // The worker needs only the small displacement input, never a live texture
  // or the renderer. Do not retain any geometry while this button is idle.
  const recipe={gpu:options.gpu,wood:wood?{width:wood.width,data:wood.data.slice()}:null};
  view.dataset.archive=result?.status??'off';
  if(result?.status==='hit'){
   record({kind,bytes:result.bytes});
   show('本次已读取 '+sizeLabel(result.bytes)+' 预存 · '+kind)
  }else if(result?.status==='invalid'){
   record(null);show('旧版或不完整的预存已清理，本次已重新建模')
  }else if(saved){
   show(saved.bytes?'已保存 '+saved.kind+' · '+sizeLabel(saved.bytes)+'，本次未读取':'未完成的预存可清除')
  }else show();
  button.onclick=async()=>{
   if(clearing)return;
   if(saved||worker){await clear(worker?'已取消预存':tip);return}
   try{
    button.disabled=true;
    const {quota,usage}=await navigator.storage.estimate();
    if(quota-usage<320*MB){show('浏览器可用空间不足，暂不预存');return}
    const current=worker=spawn();
    view.dataset.archive='writing';
    record({kind:'pending'});
    show('后台整理中，离开本页会中止');
    function failed(){if(worker===current)clear('未能完成预存，正常漫游不受影响')}
    current.onerror=event=>{event.preventDefault();failed()};
    current.onmessageerror=failed;
    current.onmessage=({data})=>{
     if(worker!==current)return;
     if(data.error){failed();return}
     if(data.written){
      stop();record({kind,bytes:data.written.bytes});view.dataset.archive='saved';
      show('已保存 '+sizeLabel(saved.bytes)+' · 下次打开自动读取')
     }else if(data.storing){
      show('已压缩 '+sizeLabel(data.storing)+' · 可继续漫游')
     }
    };
    current.postMessage({...recipe,archive:'write'})
   }catch{stop();show('当前浏览器暂不支持预存')}
  };
  addEventListener('pagehide',stop);
  addEventListener('pageshow',event=>{if(event.persisted)sync()});
  addEventListener('storage',event=>{if(!event.key||event.key===key)sync()})
 }
 return {read:saved?.kind===kind,ready}
}
