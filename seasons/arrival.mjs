import {paintCampus} from './campusArt.mjs';
import {shield,wordmark} from './cauMarks.mjs';
import {campus,roleNames,localName,dormLabel,spawnNames} from './campus.mjs';
import {characterPreferences,choose} from './welcomePlan.mjs';
import {icon} from './journeyIcons.mjs';
import {loadGraphics,saveGraphics,qualityChoices,suggestMap} from './qualityPlan.mjs';

let root,background,section,showQuickMap,ready,api,pending,choice,shown=false,returning=false,cleanup,stage;
// The free map has its own itinerary. Previewing a role must never overwrite it.
const freeRoute={};
const character=characterPreferences();
let launch3D,device,entryGraphics;
const $=id=>document.getElementById(id);
const mark=`<div class="a-brand"><svg viewBox="0 0 8000 10000" aria-hidden="true"><path d="${shield}"/></svg><svg viewBox="0 0 10000 2307" role="img" aria-label="中国农业大学"><path d="${wordmark}"/></svg></div>`;
const captions={
 fresh:'跟着报到路线，熟悉新校园',
 student:'从校门或公寓出发，自由逛逛',
 alum:'重访老校门和记忆里的地标'
};
export function needWelcome(url){
 return !url.hash&&url.searchParams.get('night')!=='1'&&['/','/index.html'].includes(url.pathname)&&
  !['start','light','preview','story'].some(key=>url.searchParams.has(key))
}
export const inWelcome=()=>shown;
function top(title,back){
 const destination={setup:'出发设置',roles:'身份选择',devices:'设备选择',atlas:'地图'}[back];
 const label=title.startsWith('返回')?'返回'+destination:title+'，返回'+destination;
 return `<button class="a-back" data-back="${back}" aria-label="${label}">${icon('back')}${title}</button>`
}
const devices={
 mobile:['手机或平板','触屏漫游，优先流畅'],
 laptop:['轻薄本 / 核显','不确定显卡型号时，建议选这项'],
 desktop:['独显电脑','游戏本或配有独立显卡的台式机']
};
const qualityHints={
 auto:'推荐自动，随帧率调整',
 eco:'降低分辨率，减轻显卡负担',
 smooth:'减少反射，优先流畅',
 high:'远景更清晰，适合独显',
 fine:'适合拍照，显卡负担较高'
};
function chooseDevice(route){
 const lightMap=!route&&suggestMap(navigator.deviceMemory,navigator.userAgent);
 const cards=Object.entries(devices).map(([id,[title,description]])=>
  `<button type="button" data-device="${id}" title="${description}">${icon(id)}<span>${title}</span></button>`
 ).join('');
 const levels=qualityChoices.map(({id,label})=>`<label><input type="radio" name="entryQuality" value="${id}"${id===entryGraphics.quality?' checked':''}><span>${label}</span></label>`).join('');
 scene('devices',`${route?top('返回地图','atlas'):'<span class="a-small">校园漫游</span>'}
 <h1>进入校园</h1>
 <div id="aQuality" role="radiogroup" aria-labelledby="aQualityTitle" aria-describedby="aQualityHint">
  <div><b id="aQualityTitle">漫游画质</b><small id="aQualityHint" aria-live="polite">${qualityHints[entryGraphics.quality]}</small></div>
  <div class="a-levels">${levels}</div>
 </div>
 <button id="autoDevice" class="a-action">自动识别设备并进入${icon('next')}</button>
 <div class="a-manual">手动选择设备</div>
 <div class="a-devices">${cards}</div>
 ${route?`<div class="a-depart">${icon('pick')}<span id="aRoute"></span></div>`:
 `<div class="a-links"><button id="quickCampus" class="${lightMap?'a-recommended':''}">${icon('map')}只看地图<span>${lightMap?'推荐 · 更省内存':'无需加载三维场景'}</span></button></div>`}`);
 if(route)$('aRoute').textContent=route.from+' → '+route.to;
 $('aQuality').onchange=e=>{
  entryGraphics.quality=e.target.value;
  $('aQualityHint').textContent=qualityHints[entryGraphics.quality]
 };
 for(const b of section.querySelectorAll('#autoDevice,[data-device]'))b.onclick=()=>{
  if(!launch3D)return;
  launch3D(b.dataset.device||'auto');
  if(route)accept(route);else chooseRole()
 };
 if(!route)$('quickCampus').onclick=()=>openAtlas()
}
function cover(night){
 if(root.classList.contains('a-night')===night)return;
 root.classList.toggle('a-night',night);
 if(shown)paintCampus(background,night)
}
function chooseRole(){
 choice=null;
 const change=device&&!returning?`<a id="aSwitchDevice" href="/" aria-label="切换设备，当前为${device==='auto'?'自动识别':devices[device][0]}">${icon(device==='auto'?'laptop':device)}切换设备</a>`:'';
 scene('roles',`<span class="a-small">校园漫游</span><div class="a-heading"><h1>从这里出发</h1>${change}</div>
 <div class="a-roles">${Object.entries(roleNames).map(([k,title])=>`<button data-role="${k}"><span class="a-role-icon">${icon(k)}</span><span><b>${title}</b><small>${captions[k]}</small></span>${icon('next')}</button>`).join('')}</div>
 <div class="a-links"><button id="quickCampus">${icon('map')}只看地图</button><i></i>
 ${returning?'':'<button id="nightCampus">'+icon('moon')+'夜游东区</button><i></i>'}
 <button id="freeCampus">${icon(returning?'back':'enter')}${returning?'返回漫游':'直接漫游'}</button></div>`);
 for(const b of section.querySelectorAll('[data-role]'))b.onclick=()=>{choice=character.choose(b.dataset.role);setup()};
 $('quickCampus').onclick=()=>openAtlas();
 if(!returning){
  const night=$('nightCampus');
  night.onclick=()=>accept({classic:true,night:true});
  night.onpointerenter=e=>{if(e.pointerType==='mouse')cover(true)};
  night.onfocus=()=>cover(true);
  night.onpointerleave=night.onblur=()=>{
   if(stage==='roles'&&!night.matches(':focus-visible,:hover'))cover(false)
  }
 }
 $('freeCampus').onclick=()=>accept(returning?{resume:true}:{classic:true})
}
function scene(name,body,returnFocus){
 cleanup?.();cleanup=null;
 stage=name;pending=null;
 if(name!=='wait')cover(false);
 root.dataset.stage=name;
 section.innerHTML=body;
 section.scrollTop=0;
 const first=section.querySelector('h1');
 if(first){first.tabIndex=-1;first.focus({preventScroll:true})}
 const back=section.querySelector('.a-back');
 if(back)back.onclick=()=>{
  if(back.dataset.back==='setup')setup();
  else if(back.dataset.back==='devices')chooseDevice();
  else if(back.dataset.back==='atlas'){openAtlas();return}
  else chooseRole();
  if(returnFocus)section.querySelector(returnFocus)?.focus()
 };
 report()
}
function options(names,selected,caption=n=>n){
 return names.map(n=>`<option ${n===selected?'selected':''} value="${n}">${caption(n)}</option>`).join('')
}
function avatar(gender){
 const female=gender==='female',color=female?'#974447':'#253951';
 const hair=female?'M6 17C2 3 14 2 16 3Q28 2 26 16L28 25H4ZM24 12Q35 12 29 24L25 20Z':'M6 17Q1 5 12 4L11 2Q29 2 26 17Z';
 const fringe=female?'M7 15Q6 2 17 5Q27 5 25 15Q19 12 17 8Q13 14 7 15':'M6 14Q6 4 15 5Q26 3 26 14L18 10L19 13L13 11Z';
 return `<button type="button" data-gender="${gender}" aria-pressed="${choice.gender===gender}">
 <svg viewBox="0 0 32 32" aria-hidden="true" stroke="none">
  <circle cx="16" cy="16" r="16" fill="${female?'#f4dacc':'#cfe4df'}"/>
  <path fill="#352a29" d="${hair}"/><path fill="${color}" d="M3 32Q3 22 16 22Q29 22 29 32"/>
  <path fill="#f9efdc" d="M11 23L16 29L21 23"/><rect x="13" y="20" width="6" height="5" rx="2" fill="#dfa37f"/>
  <ellipse cx="16" cy="15" rx="8.5" ry="8.8" fill="#f7c89f"/><path fill="#352a29" d="${fringe}"/>
  <path d="M13 15v1m6-1v1" stroke="#332826" stroke-linecap="round"/>
  <path d="M14 19q2 1.7 4 0" stroke="#934b42" stroke-width="1.2" fill="none" stroke-linecap="round"/>
 </svg>${female?'女生':'男生'}</button>`
}
function setup(){
 const {role,spawn,dorm,meal}=choice,isFresh=role==='fresh',isAlum=role==='alum';
 const gates=campus.gates;
 const extra=isFresh?[]:spawnNames(role).filter(n=>!gates.includes(n));
 const tile=n=>`<button data-spawn="${n}" aria-pressed="${n===spawn}">${dormLabel(n)}</button>`;
 scene('setup',`<div class="a-setup-header">${top(roleNames[role],'roles')}
 <h1>${isFresh?'从哪个门进校？':isAlum?'想先去哪儿？':'选择出生点'}</h1>
 <div class="a-avatars" role="group" aria-label="选择漫游角色">${avatar('male')}${avatar('female')}</div></div>
 <div class="a-pick" role="group" aria-label="选择出发位置">
 ${isAlum?`<div class="a-row-title">记忆里的校园</div><div class="a-tile a-favs">${campus.alumni.map(tile).join('')}</div>`:''}
 ${isFresh?'':'<div class="a-row-title">校门</div>'}
 <div class="a-tile">${gates.filter(n=>!isAlum||!campus.alumni.includes(n)).map(tile).join('')}</div>
 ${!isFresh?`<div class="a-row-title">学生公寓</div><div class="a-tile a-home">${extra.filter(n=>!campus.alumni.includes(n)).map(tile).join('')}</div>`:''}</div>
 ${isFresh?`<div class="a-stops">
 <div><i>1</i><span>报到</span><strong>${localName(campus.checkIn)}</strong></div>
 <div><i>2</i><label for="aDorm">入住</label><select id="aDorm">${options(campus.dorms.map(d=>d[0]),dorm,n=>n+' · '+campus.dorms.find(d=>d[0]===n)[2])}</select></div>
 <div><i>3</i><label for="aMeal">吃饭</label><select id="aMeal"><option value="">任选一个食堂</option>${options(campus.meals,meal)}</select></div>
 </div><small class="a-disclaimer">模拟迎新路线，实际安排以学校通知为准。</small>`:
 `<p class="a-disclaimer">${isAlum?'沿着熟悉的路走走，也可以骑一辆校庆小粉车。':'进入后可以步行、骑车、开车或双击空格飞行。'}</p>`}
 <div class="a-cta"><button id="aStart" class="a-action">${isFresh?'开始报到':'进入校园'}${icon('arrow')}</button>
 <button class="a-secondary" id="aPlanMap" title="在地图上查看" aria-label="在地图上查看">${icon('map')}</button></div>`,`[data-role="${role}"]`);
 for(const b of section.querySelectorAll('[data-spawn]'))b.onclick=()=>{
  choice.spawn=b.dataset.spawn;
  for(const t of section.querySelectorAll('[data-spawn]'))t.setAttribute('aria-pressed',String(b===t))
 };
 const avatars=section.querySelectorAll('[data-gender]');
 for(const b of avatars){
  b.onclick=()=>{
   character.setGender(choice,b.dataset.gender);
   for(const t of avatars)t.setAttribute('aria-pressed',String(t===b));
   if(isFresh)$('aDorm').value=choice.dorm
  };
  b.onkeydown=e=>{
   if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
   e.preventDefault();
   const next=avatars[e.key==='ArrowLeft'?0:1];next.focus();next.click()
  }
 }
 if(isFresh){
  $('aDorm').onchange=e=>character.setDorm(choice,e.target.value);
  $('aMeal').onchange=e=>{choice.meal=e.target.value||null}
 }
 $('aStart').onclick=()=>accept({...choice});
 $('aPlanMap').onclick=()=>openAtlas(choice)
}
async function openAtlas(plan){
 const back=plan?'setup':launch3D&&!device?'devices':'roles';
 const share=plan?'':`<div class="a-route-actions">
 <button id="aShare" disabled aria-label="复制路线" title="复制这条步行路线的链接">${icon('link')}<span aria-live="polite">复制路线</span></button>
 <button id="aPrintRoute" disabled aria-label="保存路线图" title="保存完整的步行路线图">${icon('download')}存图</button>
 </div>`;
 scene('atlas',`${top('返回',back)}<h1>校园地图</h1>${share}<div id="aAtlas">正在展开地图…</div>`,plan?'#aPlanMap':'#quickCampus');
 const slot=$('aAtlas');
 try{
  showQuickMap||=(await import('./quickAtlas.mjs')).showQuickMap;
  if(!slot.isConnected)return;
  cleanup=showQuickMap(slot,plan,(from,to)=>accept(plan?{...plan}:{classic:true,from,to}),freeRoute)
 }catch(error){slot.textContent='步行地图暂不可用，进入校园后可按 M 打开地图。';console.warn(error)}
}
function accept(plan){
 if(launch3D&&!device){chooseDevice(plan);return}
 if(plan.classic)plan.gender=character.gender;
 if(launch3D)launch3D(device);
 if(ready){enter(plan);return}
 const back=choice?'setup':'roles';
 scene('wait',`${top('返回选择',back)}
 <h1>${plan.night?'夜游东区':plan.role==='fresh'?'准备去报到':plan.role==='alum'?'欢迎回家':'马上出发'}</h1>
 <div class="a-depart">${icon(plan.night?'moon':'pick')}${plan.night?'第一站 · 主楼广场':plan.spawn||plan.from||'图书馆'}${plan.to?'　→　'+plan.to:''}</div>
 <p id="aStatus" role="status"></p><div class="a-track"><i id="aFill"></i></div>
 <p class="a-disclaimer">${plan.night?'沿六处地标看昼夜变化，点相机就能制作一张校园明信片。':plan.role==='fresh'?'到达体育馆、宿舍和食堂就能完成迎新。按 R 可以自动步行。':'路边的校庆小粉车可以骑，按 J 打开出行菜单。'}</p>
 <button id="aWhile" class="a-action">${icon('map')}先看看地图</button>`,choice?'#aStart':plan.from?'#quickCampus':plan.night?'#nightCampus':'#freeCampus');
 cover(!!plan.night);
 pending=plan;
 $('aWhile').onclick=()=>openAtlas(choice);
 report()
}
function report(){
 if(!shown||!root)return;
 const failed=$('progress').hidden&&!ready;
 const p=ready?100:Number($('progress').getAttribute('aria-valuenow')||0);
 root.classList.toggle('a-available',!!ready);
 $('aEngine').textContent=launch3D?'轻量地图 · 进入漫游时再加载三维场景':ready?'校园已就绪':failed?'三维加载中断':'正在准备三维场景　'+p+'%';
 $('aError').hidden=!failed;
 if(failed)pending=null;
 if($('aStatus')){
  $('aStatus').textContent=failed?$('status').textContent:$('status').textContent+'　'+p+'%';
  $('aFill').style.width=p+'%'
 }
}
function create(){
 root=document.createElement('section');
 root.id='arrival';root.hidden=true;root.setAttribute('aria-label','校园漫游入口');
 root.innerHTML=`<div class="a-poster"><canvas id="aPrint" aria-hidden="true"></canvas>${mark}
 <div class="a-name">东校区漫游<small>EAST CAMPUS · BEIJING</small></div>
 <span class="a-note">${icon('pick')}老校门</span></div>
 <div class="a-paper"><div id="aStage"></div>
 <div class="a-footer"><span id="aEngine"></span><span id="aError" hidden><a id="aRetry">重试</a><a id="aLite">兼容模式</a></span></div></div>`;
 document.body.append(root);
 section=$('aStage');background=$('aPrint');
 $('aRetry').href=location.href;
 const observer=new ResizeObserver(()=>{if(shown)paintCampus(background,root.classList.contains('a-night'))});
 observer.observe(background);
 const progress=new MutationObserver(report);
 progress.observe($('school'),{attributes:true,childList:true,subtree:true,attributeFilter:['aria-valuenow','hidden']});
 root.addEventListener('keydown',e=>{
  e.stopPropagation();
  if(e.key!=='Escape'||e.defaultPrevented||e.isComposing||e.keyCode===229||e.target.tagName==='SELECT')return;
  e.preventDefault();
  if(stage==='roles'&&returning)accept({resume:true});
  else section.querySelector('.a-back')?.click()
 });
 document.addEventListener('keydown',e=>{
  if(!shown||e.target.closest?.('#postOffice,.manual-copy'))return;
  if(!root.contains(e.target)){e.preventDefault();e.stopImmediatePropagation();section.querySelector('button')?.focus()}
 },true)
}
function inert(on){
 for(const node of [$('view'),$('hud'),$('loader')])node.inert=on
}
// A same-document scene link can arrive before a pending entry has loaded.
export function dismissWelcome(){
 if(!shown)return false;
 cleanup?.();cleanup=null;
 pending=null;shown=false;root.hidden=true;inert(false);
 // Drop the large 2D backing store while the 3D scene owns the screen.
 // Its CSS dimensions, and therefore the next layout, are independent.
 background.width=background.height=1;
 root.classList.remove('a-night');
 return true
}
function enter(plan){
 if(dismissWelcome())api(plan)
}
function showWelcome(reopen){
 if(!root)create();
 returning=reopen;shown=true;inert(true);root.hidden=false;
 if(background.width===1)requestAnimationFrame(()=>{
  if(shown&&background.width===1)paintCampus(background,root.classList.contains('a-night'))
 })
}
export function openWelcome(reopen=false){
 showWelcome(reopen);chooseRole()
}
// The device screen and its map stay independent of the 3D scene. Explicit
// renderer links already express a choice, including the WebGPU fallback.
export function openEntrance(load,preset,mapOnly){
 showWelcome(false);
 device=preset;
 entryGraphics=loadGraphics();
 const initialQuality=entryGraphics.quality;
 function onHash(){
  if(!/^#(?:\d+|photo-\d+|bridge|lamps|pavers)$/.test(location.hash))return;
  launch3D(device||'auto')
 }
 launch3D=mode=>{
  removeEventListener('hashchange',onHash);
  launch3D=null;device=mode;
  const gl=new URL(location.href);
  $('aLite').hidden=!navigator.gpu||gl.searchParams.get('renderer')==='webgl';
  gl.searchParams.set('renderer','webgl');
  if(mode!=='auto')gl.searchParams.set('device',mode);
  $('aLite').href=gl.href;
  // Opening the map alone never changes saved settings. Pass the choice
  // through even when the browser has disabled persistent storage.
  if(initialQuality!==entryGraphics.quality)saveGraphics(entryGraphics);
  load(mode==='auto'?undefined:mode,entryGraphics)
 };
 addEventListener('hashchange',onHash);
 if(mapOnly)openAtlas();
 else if(device){launch3D(device);chooseRole()}
 else chooseDevice()
}
// Only carry an outstanding entry through a one-shot context rebuild.
// Once in the world, its journal and position take precedence.
export function pendingEntrance(){
 if(shown&&!ready)return {choice,pending}
}
export function resumeEntrance(saved,mode){
 if(!saved)return false;
 const check=plan=>plan&&choose(plan.role,plan.spawn,plan.dorm,plan.meal,plan.gender);
 const plan=check(saved.pending);
 if(plan){api(plan);return true}
 const route=saved.pending;
 if(route?.classic){api({classic:true,night:route.night===true,gender:route.gender});return true}
 if(route?.from&&route.to&&[route.from,route.to].every(n=>campus.places.some(p=>p[0]===n))){
  api({from:route.from,to:route.to});return true
 }
 device=mode;
 const selection=check(saved.choice);
 if(!selection)openWelcome();
 else{
  choice=selection;
  character.setGender(choice,selection.gender);
  if(selection.role==='fresh')character.setDorm(choice,saved.choice.dorm);
  showWelcome(false);setup()
 }
 return true
}
export function campusReady(cb){
 api=cb;ready=true;
 report();
 if(pending)enter(pending)
}
