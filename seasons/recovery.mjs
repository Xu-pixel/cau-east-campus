// A dead context cannot reuse discarded vertex buffers. Recreate the page
// once on restore, keeping a one-use bookmark on this history entry only.
const key='cauRecovery';
export function takeRecovery(){
 const state=history.state,record=state?.[key];
 if(!record)return;
 try{
  const next={...state};delete next[key];history.replaceState(next,'')
 }catch{return}
 if(record.href!==location.href||!Number.isFinite(record.time)||Math.abs(Date.now()-record.time)>90000)return;
 return record
}

export function watchGraphics(view,{device,webgl,recovery},suspend){
 const $=id=>document.getElementById(id);
 let lost=false,leaving=false,creating=false,restored=false,snapshot;
 const retry=$('recoverScene'),line=$('status');
 function rebuild(){
  if(leaving||!lost)return;
  leaving=true;retry.disabled=true;
  line.textContent='正在重建校园画面…';
  try{
   const time=Date.now();
   const mark={time,repeat:!!recovery&&time-recovery.time<=90000,device,webgl,href:location.href,snapshot};
   history.replaceState({...history.state,[key]:mark},'')
  }catch{ /* A blocked history API still permits a fresh start. */ }
  location.reload()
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
   fallback.href=url.href;fallback.hidden=webgl
  }
  line.setAttribute('role','alert');line.textContent=message;
  $('recoverMap').hidden=false;
  retry.hidden=false;
  retry.focus({preventScroll:true})
 }
 function interrupt(e){
  e.preventDefault();
  if(leaving||lost)return;
  lost=true;
  view.dataset.context='lost';
  // Freeze input even when loss arrives before the welcome flow has finished.
  creating=!$('loader').hidden;
  if(document.pointerLockElement)document.exitPointerLock();
  for(const d of document.querySelectorAll('dialog[open]'))d.close();
  try{snapshot=suspend()}catch{ /* The renderer can be lost mid-initialisation. */ }
  $('hud').inert=view.inert=true;
  retry.onclick=rebuild;
  show('图形连接中断，漫游已暂停。')
 }
 function restore(){
  if(!lost||leaving||restored)return;
  restored=true;
  view.dataset.context='restored';
  show('图形连接已恢复，可继续漫游。');
  // Avoid reload loops on a device which immediately loses its context again.
  if(!creating&&(!recovery||Date.now()-recovery.time>90000))setTimeout(rebuild,350)
 }
 view.addEventListener('webglcontextlost',interrupt);
 view.addEventListener('webglcontextrestored',restore);
 view.addEventListener('gpucontextlost',interrupt);
 addEventListener('pagehide',e=>{if(!e.persisted)leaving=true});
 return {get lost(){return lost||leaving}}
}
