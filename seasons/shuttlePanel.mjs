import {icon} from './journeyIcons.mjs';
import {displayName} from './placeInfo.mjs';
import {tr} from './locale.mjs';
import {shortEnglishName} from './placeEnglish.mjs';
import {stops} from './shuttleRoute.mjs';
const $=id=>document.getElementById(id);
export function shuttlePanel(life,actions){
 const bus='<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 23V9c0-4 2-5 11-5s11 1 11 5v14q0 2-2 2H7q-2 0-2-2Zm0-7h22M6 8h20M8 25v3h3v-3m10 0v3h3v-3M2 10v5m28-5v5M10 20h2m8 0h2"/></svg>';
 $('vehicleMenu').insertAdjacentHTML('beforeend',
  '<button id="boardLoop" aria-keyshortcuts="U">'+bus+
  '<span><b>校园观光车</b><small>六站环游 · 自动行驶</small></span>'+
  '<strong>上车</strong>'+icon('next')+'</button>');
 document.body.insertAdjacentHTML('beforeend',
  '<section id="shuttleScreen" aria-label="校园观光车" tabindex="-1" hidden>'+
  '<aside id="loopRoute" hidden><div><b></b><small></small></div><div id="loopStops"></div></aside>'+
  '<button id="loopCancel" hidden><span></span><b aria-hidden="true">×</b></button>'+
  '<div id="shuttleBar"><button class="lineId" id="loopLine" aria-controls="loopRoute" aria-expanded="false">'+bus+'<span>01</span></button>'+
  '<div class="shuttleNext" aria-live="polite"><small id="loopStatus"></small><strong id="loopStop"></strong></div>'+
  '<button id="loopCamera" title="切换视角（V）" aria-keyshortcuts="V">'+icon('eye')+'<span></span></button>'+
  '<button id="loopExit" aria-keyshortcuts="X Escape">'+icon('walk')+'下车</button></div></section>');
 const screen=$('shuttleScreen'),eye=$('loopCamera'),toggle=$('lifeToggle');
 function reflect(){
  toggle.setAttribute('aria-checked',String(life.enabled));
  toggle.querySelector('span').textContent=life.enabled?'已开启':'已关闭'
 }
 reflect();
 toggle.onclick=()=>{life.toggle(!life.enabled);reflect();actions.invalidate()};
 $('boardLoop').onclick=()=>{$('vehicleMenu').close();actions.board()};
 function onCamera(){
  eye.querySelector('span').textContent=life.firstPerson?'跟车':'乘客';
  eye.setAttribute('aria-label',tr('乘客视角','Passenger view'));
  eye.setAttribute('aria-pressed',String(life.firstPerson))
 }
 function change(){life.pov();onCamera();actions.invalidate()}
 eye.onclick=change;
 $('loopExit').onclick=actions.exit;
 let drag=null,last=null,alighting=null,pressExit=null,lastLabel;
 const line=$('loopLine'),route=$('loopRoute'),cancel=$('loopCancel');
 // In WebKit the page can remain inert until the first layout after a
 // native dialog's close event. Only retry if focus is still stranded.
 $('vehicleMenu').addEventListener('close',()=>{
  if(screen.hidden)return;
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
   const active=document.activeElement;
   if(!screen.hidden&&route.hidden&&(active===document.body||$('vehicleMenu').contains(active)))line.focus({preventScroll:true})
  }))
 });
 const stationName=(stop,compact=false)=>tr(compact&&stop.name==='体育馆'?'体育馆西侧':displayName(stop.label),
  stop.name==='体育馆南公交站'?(compact?'Gym South':'Gym South Stop'):
  compact?shortEnglishName(stop.label):displayName(stop.label,'en'));
 function openRoute(open){
  pressExit=null;
  route.hidden=!open;line.setAttribute('aria-expanded',String(open));
  cancel.hidden=open||!alighting;
  if(open)rows[stops.indexOf(life.cart.stop||life.cart.next)].focus({preventScroll:true});
  else if(!screen.hidden)line.focus({preventScroll:true})
 }
 const rows=stops.map((item,i)=>{
  const b=document.createElement('button');
  b.innerHTML='<i>'+(i+1)+'</i><span></span><small></small>';
  // A tap or Space press can straddle departure. Honour the "Get off"
  // action that the passenger saw instead of scheduling a full extra lap.
  const remember=()=>{pressExit=life.cart.stop===item?item:null};
  b.onpointerdown=e=>{if(e.isPrimary&&e.button===0)remember()};
  b.onkeydown=e=>{if(!e.repeat&&(e.code==='Space'||e.code==='Enter'))remember()};
  b.onpointercancel=b.onblur=()=>{if(pressExit===item)pressExit=null};
  b.onclick=()=>{
   const leave=pressExit===item||life.cart.stop===item;
   pressExit=null;
   if(leave){actions.exit();return}
   requestStop(alighting===item?null:item)
  };
  $('loopStops').append(b);return b
 });
 function signs(){
  for(const [i,button] of rows.entries()){
   const stop=stops[i],at=life.cart.stop===stop,next=!life.cart.stop&&life.cart.next===stop;
   button.setAttribute('aria-current',at?'location':'false');
   button.setAttribute('aria-pressed',String(stop===alighting));
   button.querySelector('small').textContent=at?tr('下车','Get off'):stop===alighting?tr('已选','Selected'):next?tr('下一站','Next'):''
  }
 }
 function requestStop(stop){
  alighting=stop;
  cancel.querySelector('span').textContent=stop?tr('到站下车 · ','Get off at ')+stationName(stop,true):'';
  cancel.setAttribute('aria-label',tr('取消到站下车','Cancel scheduled stop')+(stop?' · '+stationName(stop):''));
  signs();openRoute(false)
 }
 line.onclick=()=>openRoute(route.hidden);
 cancel.onclick=()=>requestStop(null);
 screen.addEventListener('pointerdown',e=>{
  if(e.target!==screen||!e.isPrimary)return;
  if(!route.hidden)openRoute(false);
  screen.setPointerCapture(e.pointerId);drag=e
 });
 screen.addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!==drag.pointerId)return;
  const gain=1.78/Math.min(innerWidth,innerHeight);
  life.pan((drag.clientX-e.clientX)*gain,(e.clientY-drag.clientY)*gain);drag=e
 });
 screen.addEventListener('lostpointercapture',()=>drag=null);
 screen.addEventListener('pointercancel',()=>drag=null);
 function status(){
  const item=life.cart.stop||life.cart.next;
  if(alighting&&life.cart.stop===alighting){actions.exit();return}
  const label=life.cart.stop?'停靠中':'下一站';
  if(last===item&&lastLabel===label)return;
  last=item;lastLabel=label;
  $('loopStatus').textContent=label;
  $('loopStop').textContent=stationName(item,true);
  signs()
 }
 function show(value){
  drag=alighting=last=pressExit=null;
  screen.hidden=!value;
  route.hidden=cancel.hidden=true;line.setAttribute('aria-expanded','false');
  document.body.classList.toggle('passenger',value);
  reflect();
  if(value){
   line.title=tr('观光环线 · 查看六站','Sightseeing loop · View stops');
   line.setAttribute('aria-label',line.title);
   route.querySelector('b').textContent=tr('观光环线 · 01','Sightseeing loop · 01');
   route.querySelector('small').textContent=tr('选一站，到站自动下车','Choose a stop to get off automatically');
   rows.forEach((row,i)=>row.querySelector('span').textContent=stationName(stops[i]));
   status();onCamera();line.focus({preventScroll:true})
  }
 }
 function key(e){
  if(e.code==='Tab'||e.code==='Enter'||e.code==='Space')return;
  e.preventDefault();
  if(e.code==='Escape'&&!route.hidden){if(!e.repeat)openRoute(false);return}
  if(!e.repeat&&['KeyU','KeyX','Escape'].includes(e.code))actions.exit();
  else if(!e.repeat&&e.code==='KeyV')change();
  else if(e.code==='ArrowLeft'||e.code==='ArrowRight')life.pan(e.code==='ArrowLeft'?-.09:.09,0)
 }
 return {show,key,status,reflect}
}
