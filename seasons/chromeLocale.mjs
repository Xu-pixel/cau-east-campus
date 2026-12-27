import {isEnglish,onLanguage,setLanguage,tr} from './locale.mjs';
import {messages,cameraNames} from './chromeEnglish.mjs';
import {englishName} from './placeEnglish.mjs';

const han=/[\u3400-\u9fff]/;
export function englishUI(raw){
 if(!raw||!han.test(raw))return raw;
 const s=raw.trim();
 if(Object.hasOwn(messages,s))return messages[s];
 if(Object.hasOwn(cameraNames,s))return cameraNames[s];
 const place=englishName(s);
 if(place!==s)return place;
 let p;
 if((p=/^(\d{6}) · ([\d.]+) 秒，查看全部机位（C）$/.exec(s)))return p[1]+' · '+p[2]+' s · Browse views (C)';
 // The numeric part of a photo is a stable camera id. Other captions, e.g.
 // Building 42, are looked up as a whole before considering the id.
 if((p=/^(\d\d) (.+)$/.exec(s))&&Object.hasOwn(cameraNames,p[2]))return p[1]+' '+cameraNames[p[2]];
 if((p=/^(\d{6} · [\d.]+ 秒) · (.+)$/.exec(s)))return englishUI(p[1])+' · '+englishUI(p[2]);
 if((p=/^(.+?)（([A-Za-z0-9]+)）$/.exec(s)))return englishUI(p[1])+' ('+p[2]+')';
 if((p=/^(.+?)  (\d)$/.exec(s)))return englishUI(p[1])+'  '+p[2];
 if((p=/^回到(.+?)(，重新报到)?$/.exec(s)))return 'Return to '+englishUI(p[1])+(p[2]?' & restart check-in':'');
 if((p=/^漫游已恢复，移动已暂停 · 本次使用(.+)画质$/.exec(s)))return 'Session restored · paused · '+englishUI(p[1]);
 if((p=/^本次已读取 (.+) 预存 · (.+)$/.exec(s)))return 'Loaded '+p[1]+' from storage · '+p[2];
 if((p=/^已保存 (.+)，本次未读取$/.exec(s)))return 'Saved '+p[1]+' · unused this time';
 if((p=/^切换季节或天气将采用 (.+)$/.exec(s)))return 'Changing the weather or season will use '+p[1];
 if((p=/^(\d+(?:\.\d+)?) 秒$/.exec(s)))return p[1]+' s';
 if((p=/^([春夏秋冬])季? (\d\d?:\d\d)$/.exec(s)))return englishUI(p[1]+'季')+' '+p[2];
 if(s.includes(' · '))return s.split(' · ').map(englishUI).join(' · ');
 if(s.includes('　'))return s.split(/　+/).map(englishUI).join(' · ');
 if((p=/^(上限|限高|偏移) ([\d.]+)( 米)?$/.exec(s)))return (p[1]==='偏移'?'Offset ':'Max ')+p[2]+' m';
 if((p=/^(已保存|已压缩) (.+)$/.exec(s)))return (p[1]==='已保存'?'Saved ':'Compressed ')+p[2];
 return raw
}
export const ui=s=>isEnglish()?englishUI(s):s;

// Legacy panels have static HTML interleaved with keyboard shortcuts and
// dynamically created controls. Localize their individual strings in place,
// preserving native focus, selected options, input values and event handlers.
// No polling, and no DOM observer at all in the default Chinese interface.
const roots='#view,#hud,#help,#loader,#boardLoop,#shuttleScreen,#postOffice,.manual-copy';
const managed='#localeToggle,#destinations,#placeSearch,#placeResults,#placePrompt,#transport,#identity,#journey,#rideRail,#meters,#performanceReadout';
const attrs=['aria-label','title','aria-valuetext','placeholder','label','alt'];
export function installChrome(){
 const button=document.getElementById('localeToggle'),originals=new WeakMap();
 const change=(node,attr)=>{
  const raw=attr?node.getAttribute(attr):node.data;
  if(!raw)return;
  const entries=originals.get(node),prev=entries?.get(attr);
  let next;
  if(!isEnglish()){
   if(!prev||prev.en!==raw)return;
   next=prev.zh
  }else{
   if(!han.test(raw))return;
   const s=raw.trim(),en=englishUI(s);
   if(en===s)return;
   next=raw.replace(s,()=>en);
   if(!entries)originals.set(node,new Map());
   originals.get(node).set(attr,{zh:raw,en:next})
  }
  if(attr)node.setAttribute(attr,next);
  else node.data=next
 };
 function visit(node){
  if(node.nodeType===3){change(node,'');return}
  if(node.nodeType!==1||node.matches(managed))return;
  for(const key of attrs)if(node.hasAttribute(key))change(node,key);
  if(node.localName==='svg')return;
  for(const child of node.childNodes)visit(child)
 }
 const observer=new MutationObserver(records=>{
  for(const record of records){
   if(record.target===document.body||record.target.id==='vehicleMenu'){
    for(const node of record.addedNodes){
     if(node.nodeType!==1)continue;
     if(node.matches(roots))track(node);
     if(node.id==='vehicleMenu')vehicleMenu(node)
    }
   }else if(record.type==='attributes'){
    if(!record.target.closest(managed))change(record.target,record.attributeName)
   }else if(record.addedNodes.length&&!record.target.closest(managed)){
    for(const added of record.addedNodes)visit(added)
   }
  }
 });
 function vehicleMenu(menu){
  observer.observe(menu,{childList:true});
  const board=menu.querySelector('#boardLoop');
  if(board)track(board)
 }
 function track(el){
  visit(el);
  observer.observe(el,{subtree:true,childList:true,attributeFilter:attrs})
 }
 function refresh(){
  observer.disconnect();
  const en=isEnglish();
  // Recovery must also preserve English if this browser rejects storage.
  document.getElementById('recoverMap').setAttribute('href',en?'/?map=1&lang=en':'/?map=1');
  button.textContent=tr('EN','中文');
  button.title=tr('Switch to English','切换到中文');
  button.setAttribute('aria-label',button.title);
  button.lang=tr('en','zh-CN');
  if(document.title==='中国农业大学 | 东校区'||document.title===messages['中国农业大学 | 东校区'])
   document.title=ui('中国农业大学 | 东校区');
  for(const panel of document.querySelectorAll(roots))en?track(panel):visit(panel);
  if(en){
   observer.observe(document.body,{childList:true});
   const menu=document.getElementById('vehicleMenu');
   if(menu)vehicleMenu(menu)
  }
 }
 button.onclick=()=>setLanguage(tr('en','zh'));
 refresh();onLanguage(refresh)
}
