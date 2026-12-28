// Locale changes are local to this page. The canonical Chinese names in
// bookmarks, route plans and the spatial index never change with the UI.
const key='cau.language.v1',listeners=new Set();
export function chooseLanguage(explicit,saved){
 return explicit==='en'||explicit==='zh'?explicit:saved==='en'?'en':'zh'
}
function initial(){
 let saved=null,query=null;
 try{saved=globalThis.localStorage?.getItem(key)}catch{}
 try{query=new URL(globalThis.location.href).searchParams.get('lang')}catch{}
 return chooseLanguage(query,saved)
}
let active=initial();
export const lang=()=>active;
export const isEnglish=()=>active==='en';
export const tr=(zh,en)=>active==='en'?en:zh;
function sync(){
 if(typeof document!=='undefined')document.documentElement.lang=tr('zh-CN','en')
}
sync();
export function onLanguage(fn){
 listeners.add(fn);
 return ()=>listeners.delete(fn)
}
export function setLanguage(value){
 if(!['zh','en'].includes(value))return;
 try{globalThis.localStorage?.setItem(key,value)}catch{}
 try{
  const u=new URL(location.href);
  if(u.searchParams.get('lang')!==value){
   u.searchParams.set('lang',value);
   history.replaceState(history.state,'',u)
  }
 }catch{}
 if(active===value)return;
 active=value;sync();
 for(const fn of listeners)fn(active)
}
