import {campus,localName} from './campus.mjs';
import {createJournal} from './welcomePlan.mjs';
import {pathLength} from './paths.mjs';
import {icon} from './journeyIcons.mjs';
const $=id=>document.getElementById(id);
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const fmt=n=>n>1000?(n/1000).toFixed(2)+' 公里':Math.ceil(n)+' 米';
const option=(key,text)=>`<option value="${key}">${text}</option>`;
const nameFor=kind=>kind==='bike'?'校庆小粉车':'小汽车';

export function campusHUD({pins,ride,state,actions}){
 const byName=new Map(pins.map(pin=>[pin[0],pin]));
 let journal=null,plan,collapsed=false,route=[],previewFrom,previewTarget,lastCheck=-1,brake=false;
 let lastSpeed=-1,lastBlocked,rideType,arrivalTimer=0;
 $('travel').insertAdjacentHTML('beforeend',`<button id="transport" title="选择出行方式（J）" aria-label="出行方式" aria-keyshortcuts="J" aria-haspopup="dialog">${icon('bike')}<span>出行</span></button>
 <button id="identity" title="切换身份和出生点（I）" aria-label="切换身份" aria-keyshortcuts="I">${icon('user')}<span>身份</span></button>`);
 $('hud').insertAdjacentHTML('beforeend',`<section id="journey" aria-label="迎新任务" hidden>
 <button id="journeyHead" aria-expanded="true" aria-controls="journeyBody"><span id="jBearing">${icon('go')}</span>
 <span class="j-info"><small id="jIndex"></small><strong id="jTitle" aria-live="polite"></strong></span><b id="jMeters"></b>${icon('down')}</button>
 <div id="journeyBody"><div id="jStep"></div>
 <div id="jDining" hidden><label for="jMeal">换个食堂</label><select id="jMeal">${campus.meals.map(m=>option(m,m)).join('')}</select></div>
 <div id="jActions"><button id="jLead"></button><button id="jPath" title="查看任务路线" aria-label="查看任务路线">${icon('map')}</button></div>
 </div></section>
 <div id="rideRail" hidden><div class="j-speed"><b id="jSpeed">0</b> km/h</div>
 <div id="rideHint"></div><button id="jBell" title="按铃（N）" aria-label="自行车铃" aria-keyshortcuts="N">${icon('bell')}<span>按铃</span></button><button id="jBrake">刹车</button><button id="jPOV" title="切换骑行视角（V）">${icon('eye')}<span></span></button>
 <button id="jExit" title="下车（X）">${icon('walk')}下车</button></div>`);
 document.body.insertAdjacentHTML('beforeend',`<dialog id="vehicleMenu" aria-labelledby="jVehicleTitle">
  <div class="j-line"><h2 id="jVehicleTitle">怎么出发？</h2><button id="jClose" aria-label="关闭出行方式">${icon('x')}</button></div>
  <div id="jKinds"><button data-kind="bike" aria-pressed="true">${icon('bike')}校庆小粉车</button><button data-kind="car" aria-pressed="false">${icon('car')}小汽车</button></div>
  <label for="jStation">上车位置</label><select id="jStation"></select>
  <p id="jDistance"></p>
  <div id="jKeys"></div>
  <div id="jButtons"><button id="jOnFoot">${icon('walk')}步行</button><button id="jMount"></button></div>
 </dialog>`);
 const menu=$('vehicleMenu');
 const stopSet=()=>{
  const {p,yaw}=state();
  const id=$('jStation').value||undefined;
  const f=ride.find(rideType,p,yaw,id);
  $('jMount').disabled=!f;
  const offset=f?dist(p,[f.x,f.z]):0;
  $('jDistance').textContent=!f?'这里没有合适的上车位置，换个停靠点试试。':offset<1?'可以在当前位置出发。':
   id?'将前往所选停车点，距离约 '+fmt(offset)+'。':'最近的安全上车点在 '+fmt(offset)+' 外。';
  $('jMount').textContent=rideType==='bike'?'开始骑行':'开始驾驶';
  $('jKeys').textContent=(matchMedia('(pointer:coarse)').matches?'左下滑动前进和转向，右侧拖动环视，按住刹车减速。':'W / S 前进或倒车，A / D 转向，空格刹车，Shift 加速，X 下车。')+
   (rideType==='bike'?'可切换骑手视角。':'车辆沿校园道路行驶。')
 };
 function type(kind){
  const id=$('jStation').value;
  rideType=kind;
  for(const btn of menu.querySelectorAll('[data-kind]'))btn.setAttribute('aria-pressed',String(btn.dataset.kind===kind));
  $('jStation').innerHTML=option('','就近上车')+ride.stations.filter(s=>s.kinds.includes(kind)).map(s=>option(s.id,s.name)).join('');
  if([...$('jStation').options].some(o=>o.value===id))$('jStation').value=id;
  stopSet()
 }
 function openRide(station){
  if(menu.open){menu.close();return}
  actions.prepare();
  $('jStation').replaceChildren();
  type(ride.kind||'bike');
  if(station&&[...$('jStation').options].some(s=>s.value===station)){$('jStation').value=station;stopSet()}
  menu.showModal()
 }
 function refreshRide(){
  document.body.classList.toggle('riding',ride.active);
  $('rideRail').hidden=!ride.active;
  $('transport').setAttribute('aria-pressed',String(ride.active));
  $('jPOV').hidden=ride.kind!=='bike';
  $('jBell').hidden=ride.kind!=='bike';
  $('jPOV').querySelector('span').textContent=ride.pov?'第三人称':'骑手视角';
  $('jPOV').setAttribute('aria-pressed',String(ride.pov));
  brake=false;lastBlocked=null;lastSpeed=-1;lastCheck=-1;
  $('jBrake').classList.remove('braking')
 }
 function pov(){
  if(ride.kind!=='bike'){actions.hint('驾驶时使用第三人称视角');return}
  ride.setPOV(!ride.pov);refreshRide();actions.invalidate();
  actions.hint(ride.pov?'骑手视角':'第三人称',950)
 }
 $('transport').onclick=()=>openRide();
 $('identity').onclick=actions.identity;
 menu.onclick=e=>{
  if(e.target===menu){const b=menu.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)menu.close()}
 };
 menu.onclose=actions.focus;
 $('jStation').onchange=stopSet;
 $('jClose').onclick=()=>menu.close();
 for(const b of menu.querySelectorAll('[data-kind]'))b.onclick=()=>type(b.dataset.kind);
 $('jMount').onclick=()=>{
  const id=$('jStation').value||undefined;
  menu.close();
  if(!actions.mount(rideType,id)){actions.hint('上车位置被占用，请另选一个停车点');return}
  refreshRide();actions.hint(nameFor(rideType)+' · 第三人称',1650)
 };
 $('jExit').onclick=actions.exit;
 $('jOnFoot').onclick=()=>{menu.close();actions.exit()};
 $('jPOV').onclick=pov;
 $('jBell').onclick=actions.bell;
 const stop=$('jBrake');
 stop.addEventListener('pointerdown',e=>{if(e.button===0){e.preventDefault();stop.setPointerCapture(e.pointerId);brake=true;stop.classList.add('braking')}});
 stop.onlostpointercapture=stop.onpointerup=stop.onpointercancel=()=>{brake=false;stop.classList.remove('braking')};
 stop.onclick=e=>{if(e.detail===0)actions.handbrake()};
 const task=$('journey');
 function setFold(to){
  collapsed=to;$('journeyBody').hidden=to;
  $('journeyHead').setAttribute('aria-expanded',String(!to))
 }
 $('journeyHead').onclick=()=>{setFold(!collapsed);actions.focus()};
 const active=()=>journal&&!journal.finished;
 const name=()=>active()?journal.target(state().p):null;
 const goal=()=>byName.get(name())?.slice(3,5);
 function refreshStages(){
  task.hidden=!journal;
  if(!journal){actions.mapDirty();return}
  const k=journal.step;
  const finished=journal.finished;
  const pick=finished?null:name();
  $('jIndex').textContent=finished?'迎新任务 · 3 / 3':'迎新任务　'+(k+1)+' / 3';
  $('jTitle').textContent=finished?'第一天，打卡完成！':localName(pick);
  $('jStep').innerHTML=journal.tasks.map(({tag},i)=>`<span class="${i<k?'done':i===k?'now':''}"><i>${i<k?icon('tick'):i+1}</i>${tag}</span>`).join('');
  $('jBearing').innerHTML=icon(finished?'tick':'go');
  $('jBearing').style.transform='';
  $('jMeters').textContent='';
  $('jDining').hidden=k!==2;
  if(k===2)$('jMeal').value=pick;
  $('jLead').textContent=finished?'自由漫游':'带我去';
  $('jPath').hidden=finished;
  lastCheck=-1;previewTarget=null;route=[];setFold(false);
  actions.mapDirty()
 }
 function start(selected,completed=[]){
  plan=selected;arrivalTimer=0;
  journal=plan?.role==='fresh'?createJournal(plan,pins):null;
  if(journal)for(const name of completed){
   if(!journal.current?.all.includes(name))break;
   journal.done.push(name)
  }
  route=[];previewTarget=null;lastCheck=-1;
  refreshStages();refreshRide()
 }
 function lead(){
  if(!journal)return;
  if(journal.finished){start(null);actions.focus();return}
  const s=state();
  if((ride.active||s.air||!s.walk)&&!actions.exit())return;
  const dest=goal();
  if(!dest)return;
  const {path}=state();
  if(path.length&&dist(path.at(-1),dest)<.25)actions.pause();
  else actions.lead(dest)
 }
 $('jLead').onclick=lead;
 $('jPath').onclick=()=>{if(active())actions.map(goal(),route)};
 $('jMeal').onchange=()=>{
  if(!active())return;
  actions.cancel();
  journal.changeMeal($('jMeal').value);refreshStages();actions.focus()
 };
 function update(now){
  if(ride.active){
   const n=Math.round(ride.speed);if(n!==lastSpeed){$('jSpeed').textContent=n;lastSpeed=n}
   if(ride.blocked!==lastBlocked){
    $('rideHint').textContent=ride.blocked?'前方受阻，倒车或转向':ride.kind==='bike'?'校庆小粉车':'校园驾驶';
    if(ride.blocked)actions.hint('前方受阻，倒车或转向',1200);
    lastBlocked=ride.blocked
   }
  }
  if(!active()||lastCheck>=0&&now-lastCheck<83)return;
  lastCheck=now;
  const {p,yaw,walk,air,path,paused}=state();
  const check=walk&&!air&&now>=arrivalTimer?journal.arrive(p):null;
  if(check){
   const end=byName.get(check).slice(3,5);
   if(path.length&&dist(path.at(-1),end)<.3)actions.cancel();
   actions.hint(journal.finished?'迎新完成，欢迎来到农大！':localName(check)+' · 已打卡',2200);
   arrivalTimer=now+420;refreshStages();if(!active())return
  }
  const point=goal(),target=name();
  const auto=path.length&&dist(path.at(-1),point)<.3;
  if(auto){route=path;previewTarget=null}
  else if(!ride.active&&!air&&walk&&(previewTarget!==target||!previewFrom||dist(p,previewFrom)>12)){
   previewFrom=[...p];previewTarget=target;route=actions.route(point)
  }else if(air||ride.active||!walk){previewTarget=null;route=[]}
  let next=route.find(a=>dist(a,p)>1.2)||point;
  const theta=Math.atan2(next[0]-p[0],p[1]-next[1])-yaw;
  $('jBearing').style.transform='rotate('+theta+'rad)';
  const length=route.length?pathLength(p,route):dist(p,point);
  $('jMeters').textContent=(route.length?'':'直线 ')+fmt(length);
  const label=auto?paused?'继续步行':'暂停步行':ride.active?'下车步行':air?'降落步行':'带我去';
  if($('jLead').textContent!==label)$('jLead').textContent=label
 }
 return {
  start,update,openRide,pov,refreshRide,lead,active,goal,
  // The first estimate may have used the live grid before the compact
  // path mesh finished loading. Re-evaluate the preview even at rest.
  refreshRoute(){if(active()){previewTarget=null;lastCheck=-1;actions.mapDirty()}},
  get preview(){return active()?route:[]},
  get menu(){return menu.open},
  get brake(){return brake},release(){brake=false;stop.classList.remove('braking')},
  get plan(){return plan},get target(){return name()},get journal(){return journal}
 }
}
