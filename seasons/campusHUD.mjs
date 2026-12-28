import {campus,localName} from './campus.mjs';
import {englishName,shortEnglishName} from './placeEnglish.mjs';
import {isEnglish,onLanguage,tr} from './locale.mjs';
import {createJournal} from './welcomePlan.mjs';
import {pathLength} from './paths.mjs';
import {icon} from './journeyIcons.mjs';
const $=id=>document.getElementById(id);
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
export function journeyDistance(n,direct=false){
 const value=n>1000?(n/1000).toFixed(2)+tr(' 公里',' km'):Math.ceil(n)+tr(' 米',' m');
 return (direct?tr('直线 ','Direct '):'')+value
}
const option=(key,text)=>`<option value="${key}">${text}</option>`;
const nameFor=kind=>kind==='bike'?tr('校庆小粉车','Pink bike'):tr('小汽车','Car');
const blockedHint=()=>tr('前方受阻，倒车或转向','Blocked. Back up or turn.');
const stageNames={报到:'Check in',入住:'Move in',吃饭:'Eat'};
// Keep compact labels in the narrow HUD. The journal and select values
// retain the same destination keys even halfway through an automatic walk.
export function welcomeLabels(journal,target){
 const {finished,step,tasks}=journal;
 const index=finished?'迎新任务 · 3 / 3':'迎新任务　'+(step+1)+' / 3';
 return {
  index:tr(index,'Arrival · '+(finished?tasks.length:step+1)+' / '+tasks.length),
  title:finished?tr('第一天，打卡完成！','Day one complete!'):tr(localName(target),shortEnglishName(target)),
  stages:tasks.map(({tag})=>tr(tag,stageNames[tag]))
 }
}
export function walkAction(auto,paused,riding,air){
 if(auto)return paused?tr('继续步行','Resume walk'):tr('暂停步行','Pause walk');
 return riding?tr('下车步行','Get off and walk'):air?tr('降落步行','Land and walk'):tr('带我去','Take me there')
}

export function campusHUD({pins,ride,state,actions}){
 const byName=new Map(pins.map(pin=>[pin[0],pin]));
 let journal=null,plan,collapsed=false,route=[],previewFrom,previewTarget,lastCheck=-1,brake=false;
 let lastSpeed=-1,lastBlocked,rideType,arrivalTimer=0;
 $('travel').insertAdjacentHTML('beforeend',`<button id="transport" aria-keyshortcuts="J" aria-haspopup="dialog">${icon('bike')}<span></span></button>
 <button id="identity" aria-keyshortcuts="I">${icon('user')}<span></span></button>`);
 $('hud').insertAdjacentHTML('beforeend',`<section id="journey" hidden>
 <button id="journeyHead" aria-expanded="true" aria-controls="journeyBody"><span id="jBearing">${icon('go')}</span>
 <span class="j-info"><small id="jIndex"></small><strong id="jTitle" aria-live="polite"></strong></span><b id="jMeters"></b>${icon('down')}</button>
 <div id="journeyBody"><div id="jStep"></div>
 <div id="jDining" hidden><label for="jMeal"></label><select id="jMeal">${campus.meals.map(m=>option(m,m)).join('')}</select></div>
 <div id="jActions"><button id="jLead"></button><button id="jPath">${icon('map')}</button></div>
 </div></section>
 <div id="rideRail" hidden><div class="j-speed"><b id="jSpeed">0</b> km/h</div>
 <div id="rideHint"></div><button id="jBell" aria-keyshortcuts="N">${icon('bell')}<span></span></button><button id="jBrake"></button><button id="jPOV" aria-keyshortcuts="V">${icon('eye')}<span></span></button>
 <button id="jExit" aria-keyshortcuts="X">${icon('walk')}<span></span></button></div>`);
 document.body.insertAdjacentHTML('beforeend',`<dialog id="vehicleMenu" aria-labelledby="jVehicleTitle">
  <div class="j-line"><h2 id="jVehicleTitle"></h2><button id="jClose">${icon('x')}</button></div>
  <div id="jKinds"><button data-kind="bike" aria-pressed="true">${icon('bike')}<span></span></button><button data-kind="car" aria-pressed="false">${icon('car')}<span></span></button></div>
  <label for="jStation"></label><select id="jStation"></select>
  <p id="jDistance"></p>
  <div id="jKeys"></div>
  <div id="jButtons"><button id="jOnFoot">${icon('walk')}<span></span></button><button id="jMount"></button></div>
 </dialog>`);
 const menu=$('vehicleMenu');
 const stopSet=()=>{
  const {p,yaw}=state();
  const id=$('jStation').value||undefined;
  const f=ride.find(rideType,p,yaw,id);
  $('jMount').disabled=!f;
  const offset=f?dist(p,[f.x,f.z]):0,distance=journeyDistance(offset);
  $('jDistance').textContent=!f?tr('这里没有合适的上车位置，换个停靠点试试。','No space here. Try a different pickup point.'):
   offset<1?tr('可以在当前位置出发。','You can start right here.'):
   id?tr('将前往所选停车点，距离约 '+distance+'。','You’ll start at the selected spot, about '+distance+' away.'):
   tr('最近的安全上车点在 '+distance+' 外。','The nearest safe pickup is '+distance+' away.');
  $('jMount').textContent=rideType==='bike'?tr('开始骑行','Start riding'):tr('开始驾驶','Start driving');
  const touch=matchMedia('(pointer:coarse)').matches;
  $('jKeys').textContent=(touch?
   tr('左下滑动前进和转向，右侧拖动环视，按住刹车减速。','Drag at bottom left to move and steer. Drag on the right to look around. Hold Brake to slow down.'):
   tr('W / S 前进或倒车，A / D 转向，空格刹车，Shift 加速，X 下车。','W/S to move forward or back, A/D to steer, Space to brake, Shift to speed up and X to get off.'))+
   (rideType==='bike'?tr('可切换骑手视角。',' Switch between the rider and follow views.'):tr('车辆沿校园道路行驶。',' Stay on campus roads.'))
 };
 function type(kind){
  const id=$('jStation').value;
  rideType=kind;
  for(const btn of menu.querySelectorAll('[data-kind]'))btn.setAttribute('aria-pressed',String(btn.dataset.kind===kind));
  $('jStation').innerHTML=option('',tr('就近上车','Nearest pickup'))+
   ride.stations.filter(s=>s.kinds.includes(kind)).map(s=>option(s.id,tr(s.name,englishName(s.name)))).join('');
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
 function labelMode(){
  $('jPOV').querySelector('span').textContent=ride.pov?tr('第三人称','Follow'):tr('骑手视角','Rider');
  $('jPOV').title=tr('切换骑行视角（V）',ride.pov?'Switch to follow view (V)':'Switch to rider view (V)');
  $('jExit').querySelector('span').textContent=tr('下车',ride.kind==='car'?'Exit car':'Get off');
  $('jExit').title=tr('下车（X）',ride.kind==='car'?'Exit car (X)':'Get off bike (X)')
 }
 function labelRide(){
  $('rideHint').textContent=ride.blocked?blockedHint():ride.kind==='bike'?nameFor('bike'):tr('校园驾驶','Driving')
 }
 function refreshRide(){
  document.body.classList.toggle('riding',ride.active);
  $('rideRail').hidden=!ride.active;
  $('transport').setAttribute('aria-pressed',String(ride.active));
  $('jPOV').hidden=ride.kind!=='bike';
  $('jBell').hidden=ride.kind!=='bike';
  labelMode();
  $('jPOV').setAttribute('aria-pressed',String(ride.pov));
  brake=false;lastBlocked=null;lastSpeed=-1;lastCheck=-1;
  $('jBrake').classList.remove('braking')
 }
 function pov(){
  if(ride.kind!=='bike'){actions.hint(tr('驾驶时使用第三人称视角','Driving uses the follow view.'));return}
  ride.setPOV(!ride.pov);refreshRide();actions.invalidate();
  actions.hint(ride.pov?tr('骑手视角','Rider view'):tr('第三人称','Follow view'),950)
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
  if(!actions.mount(rideType,id)){actions.hint(tr('上车位置被占用，请另选一个停车点','That spot is occupied. Try another pickup point.'));return}
  refreshRide();actions.hint(nameFor(rideType)+tr(' · 第三人称',' · Follow view'),1650)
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
 function labelStages(){
  const k=journal.step,target=name(),labels=welcomeLabels(journal,target);
  $('jIndex').textContent=labels.index;
  $('jTitle').textContent=labels.title;
  $('jTitle').title=target?tr(localName(target),englishName(target)):labels.title;
  $('jStep').innerHTML=labels.stages.map((tag,i)=>`<span class="${i<k?'done':i===k?'now':''}"><i>${i<k?icon('tick'):i+1}</i>${tag}</span>`).join('');
  $('jLead').textContent=journal.finished?tr('自由漫游','Explore freely'):tr('带我去','Take me there')
 }
 function refreshStages(){
  task.hidden=!journal;
  if(!journal){actions.mapDirty();return}
  const k=journal.step;
  const finished=journal.finished;
  labelStages();
  $('jBearing').innerHTML=icon(finished?'tick':'go');
  $('jBearing').style.transform='';
  $('jMeters').textContent='';
  $('jDining').hidden=k!==2;
  if(k===2)$('jMeal').value=name();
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
    labelRide();
    if(ride.blocked)actions.hint(blockedHint(),1200);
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
   actions.hint(journal.finished?tr('迎新完成，欢迎来到农大！','All done. Welcome to CAU!'):
    tr(localName(check)+' · 已打卡',englishName(check)+' · Visited'),2200);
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
  labelWalk(p,point,auto,paused,air)
 }
 function labelWalk(p,point,auto,paused,air){
  const length=route.length?pathLength(p,route):dist(p,point);
  $('jMeters').textContent=journeyDistance(length,!route.length);
  const label=walkAction(auto,paused,ride.active,air);
  if($('jLead').textContent!==label)$('jLead').textContent=label
 }
 function translate(){
  $('transport').querySelector('span').textContent=tr('出行','Ride');
  $('transport').title=tr('选择出行方式（J）','Choose transport (J)');
  $('transport').setAttribute('aria-label',tr('出行方式','Transport'));
  $('identity').querySelector('span').textContent=tr('身份','Role');
  $('identity').title=tr('切换身份和出发地点（I）','Change role or starting point (I)');
  $('identity').setAttribute('aria-label',tr('切换身份','Switch role'));
  task.setAttribute('aria-label',tr('迎新任务','New student orientation'));
  $('jDining').querySelector('label').textContent=tr('换个食堂','Meal');
  for(const meal of $('jMeal').options){
   meal.textContent=isEnglish()?shortEnglishName(meal.value):meal.value;
   meal.title=tr(meal.value,englishName(meal.value))
  }
  $('jPath').title=tr('查看任务路线','View route');
  $('jPath').setAttribute('aria-label',$('jPath').title);
  $('jBell').title=tr('按铃（N）','Ring bell (N)');
  $('jBell').setAttribute('aria-label',tr('自行车铃','Bicycle bell'));
  $('jBell').querySelector('span').textContent=tr('按铃','Ring');
  $('jBrake').textContent=tr('刹车','Brake');
  $('jVehicleTitle').textContent=tr('怎么出发？','Choose a ride');
  $('jClose').setAttribute('aria-label',tr('关闭出行方式','Close transport menu'));
  for(const button of menu.querySelectorAll('[data-kind]')){
   button.querySelector('span').textContent=nameFor(button.dataset.kind);
   button.title=button.dataset.kind==='bike'?tr('校庆小粉车','Pink anniversary bike'):nameFor('car')
  }
  menu.querySelector('label[for="jStation"]').textContent=tr('上车位置','Pickup point');
  $('jOnFoot').querySelector('span').textContent=tr('步行','Walk');
  if(menu.open)type(rideType);
  labelMode();
  if(ride.active)labelRide();
  // Do not restart the route, expand a folded task, release the brake or
  // mark a stop as visited just because its labels changed language.
  if(journal)labelStages();
  if(active()){
   const {p,path,paused,air}=state(),point=goal();
   labelWalk(p,point,path.length&&dist(path.at(-1),point)<.3,paused,air)
  }
 }
 translate();onLanguage(translate);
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
