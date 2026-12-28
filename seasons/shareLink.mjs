import {lang,tr} from './locale.mjs';

// Browsers can deny history writes, including rapid changes of photo or stop.
// An optional bookmark must never interrupt a camera change or startup.
export function replaceAddress(url){
 try{history.replaceState(history.state,'',url);return true}
 catch{return false}
}

// An explicit exit also consumes the autoplay instruction. Otherwise the
// next photo or night bookmark can silently reopen the previous tour.
export function finishTour(kind){
 try{
  const url=new URL(location.href);
  if(url.searchParams.get('tour')!==kind)return;
  url.searchParams.delete('tour');
  url.searchParams.delete('chapter');
  replaceAddress(url)
 }catch{}
}

// A shared link never contains the sender's device, saved role, query tokens
// or a location outside the model. Use the current origin for local previews.
export function routeURL(origin,from,to){
 const url=new URL('/',origin);
 url.searchParams.set('map','1');
 url.searchParams.set('from',from);
 url.searchParams.set('to',to);
 url.searchParams.set('lang',lang());
 return url.href
}

export function readRoute(url,pins){
 const q=url.searchParams,from=q.get('from'),to=q.get('to');
 if(q.get('map')!=='1'||!pins.some(([n])=>n===from)||!pins.some(([n])=>n===to))return null;
 return {from,to}
}

// When opened over an existing 3D session, keep the deep link behind the
// map intact. Replacing a route never inserts an extra Back history entry.
export function routeBar(){
 const original=new URL(location.href);
 const onMap=original.searchParams.get('map')==='1';
 if(onMap)for(const k of ['map','from','to'])original.searchParams.delete(k);
 const start=location.href;
 // The locale toggle owns just one key. A newer deep link still wins.
 const withoutLocale=href=>{
  const u=new URL(href);u.searchParams.delete('lang');return u
 };
 let current=withoutLocale(start).href;
 function replace(url){
  if(withoutLocale(location.href).href!==current)return;
  const next=withoutLocale(url),locale=new URL(location.href).searchParams.get('lang');
  if(next.href===current)return;
  if(locale==='en'||locale==='zh')next.searchParams.set('lang',locale);
  if(replaceAddress(next))current=withoutLocale(location.href).href
 }
 return {
  update(from,to){
   if(!onMap&&(original.hash||withoutLocale(original).search||original.pathname!=='/'))return;
   const url=new URL(onMap?start:original);
   for(const [k,v] of Object.entries({map:'1',from,to}))url.searchParams.set(k,v);
   replace(url)
  },
  close(){replace(original)}
 }
}

const timers=new WeakMap();
export async function copyLink(button,url){
 if(button.disabled)return;
 const label=button.querySelector('span');
 label.dataset.label??=label.textContent;
 clearTimeout(timers.get(button));
 button.disabled=true;
 try{
  if(!navigator.clipboard?.writeText)throw Error();
  await navigator.clipboard.writeText(url);
  label.textContent=tr('已复制','Copied');
  timers.set(button,setTimeout(()=>{label.textContent=label.dataset.label},1750))
 }catch{
  if(!button.isConnected)return;
  // Embedded browsers can deny clipboard access even over HTTPS.
  const box=document.createElement('dialog');
  box.className='manual-copy';
  box.setAttribute('aria-label','手动复制链接');
  box.innerHTML='<label>请长按或选中复制链接<input readonly></label><form method="dialog"><button>完成</button></form>';
  const input=box.querySelector('input');
  input.value=url;input.onclick=()=>input.select();
  document.body.append(box);
  box.onclose=()=>{box.remove();button.focus({preventScroll:true})};
  box.showModal();input.select()
 }finally{button.disabled=false}
}
