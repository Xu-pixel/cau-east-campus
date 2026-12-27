// A dead context cannot reuse discarded vertex buffers. Recreate the page
// once on restore, keeping a one-use bookmark on this history entry only.
const key='cauRecovery';
function fresh(record){
 return record?.href===location.href&&Number.isFinite(record.time)&&Math.abs(Date.now()-record.time)<=90000
}
// Keep the selection on this single history entry, including when the first
// device request fails before a 3D camera exists. Never put a route in the URL.
export function restartScene(target,{device,webgl,recovery,automatic=false},snapshot){
 const url=new URL(target,location.href);
 if(url.origin!==location.origin)return false;
 let saved=false;
 if(snapshot){
  try{
   const state=history.state;
   // If the last one-shot guard could not be removed, wait for a person.
   if(automatic&&fresh(state?.[key]))return false;
   const time=Date.now();
   const mark={time,repeat:!!recovery&&time-recovery.time<=90000,device,webgl,href:url.href,snapshot};
   history.replaceState({...state,[key]:mark},'',url.href);
   const stored=history.state?.[key];
   saved=stored?.time===time&&stored.href===url.href&&url.href===location.href
  }catch{ /* Some webviews reject history changes but allow a navigation. */ }
 }
 // Without the guard the next page could silently auto-reload forever.
 // Manual recovery and a one-way change of renderer are still available.
 if(automatic&&!saved)return false;
 if(url.href===location.href)location.reload();
 else location.replace(url.href);
 return true
}
export function takeRecovery(){
 let record;
 try{
  const state=history.state;
  record=state?.[key];
  if(!record)return;
  const next={...state};delete next[key];history.replaceState(next,'')
 }catch{return}
 if(fresh(record))return record
}

export function watchGraphics(view,{device,webgl,recovery},suspend){
 const $=id=>document.getElementById(id);
 let lost=false,leaving=false,creating=false,restored=false,snapshot;
 const retry=$('recoverScene'),line=$('status');
 function rebuild(automatic=false){
  if(leaving||!lost)return;
  if(!restartScene(location.href,{device,webgl,recovery,automatic},snapshot??{}))return;
  leaving=true;retry.disabled=true;
  line.textContent='正在重建校园画面…'
 }
 function show(message){
  const loader=$('loader');
  loader.classList.remove('opening');
  loader.classList.add('graphicsLost');
  loader.hidden=false;loader.inert=false;
  $('emblem').hidden=$('progress').hidden=true;
  $('retry').hidden=true;
  const fallback=$('fallback');
  if(fallback){
   const url=new URL(location.href);url.searchParams.set('renderer','webgl');
   fallback.href=url.href;fallback.hidden=webgl;
   fallback.onclick=e=>{
    if(e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
    if(restartScene(url.href,{device,webgl:true,recovery},snapshot??{}))e.preventDefault()
   }
  }
  line.setAttribute('role','alert');line.textContent=message;
  $('recoverMap').hidden=false;
  retry.hidden=false;
  retry.focus({preventScroll:true})
 }
 function suspendScene(message){
  if(leaving||lost)return;
  lost=true;
  view.dataset.context='lost';
  // Freeze input even when loss arrives before the welcome flow has finished.
  creating=!$('loader').hidden;
  if(document.pointerLockElement)document.exitPointerLock();
  for(const d of document.querySelectorAll('dialog[open]'))d.close();
  // The new camera or welcome plan may still be incomplete when a second
  // device is lost. Suspend it for cleanup but retain the previous bookmark.
  try{snapshot=suspend()}catch{ /* The renderer can be lost mid-initialisation. */ }
  if(creating||!snapshot)snapshot=recovery?.snapshot??snapshot;
  $('hud').inert=view.inert=true;
  retry.onclick=()=>rebuild();
  show(message)
 }
 function interrupt(e){
  e.preventDefault();
  suspendScene('图形连接中断，漫游已暂停。')
 }
 function halt(cause){
  if(lost||leaving)return;
  console.error('Campus rendering stopped',cause);
  suspendScene('画面未能继续绘制。可恢复漫游或只看地图。')
 }
 function restore(){
  if(!lost||leaving||restored)return;
  restored=true;
  view.dataset.context='restored';
  show('图形连接已恢复，可继续漫游。');
  // Avoid reload loops on a device which immediately loses its context again.
  if(!creating&&(!recovery||Date.now()-recovery.time>90000))setTimeout(()=>rebuild(true),350)
 }
 view.addEventListener('webglcontextlost',interrupt);
 view.addEventListener('webglcontextrestored',restore);
 view.addEventListener('gpucontextlost',interrupt);
 view.addEventListener('campus:render-failure',e=>halt(e.detail));
 addEventListener('pagehide',e=>{if(!e.persisted)leaving=true});
 return {halt,get lost(){return lost||leaving}}
}
