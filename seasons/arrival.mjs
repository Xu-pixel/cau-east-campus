import {paintCampus} from './campusArt.mjs';
import {shield,wordmark} from './cauMarks.mjs';
import {campus,roleNames,localName,dormLabel,spawnNames} from './campus.mjs';
import {characterPreferences,choose} from './welcomePlan.mjs';
import {icon} from './journeyIcons.mjs';
import {loadGraphics,saveGraphics,qualityChoices,suggestMap,browserHint} from './qualityPlan.mjs';
import {isEnglish,onLanguage,lang,tr,setLanguage} from './locale.mjs';
import {englishName,shortEnglishName} from './placeEnglish.mjs';

let root,background,section,showQuickMap,ready,api,pending,interrupted,choice,shown=false,returning=false,cleanup,stage;
// The free map has its own itinerary. Previewing a role must never overwrite it.
const freeRoute={};
const character=characterPreferences();
let launch3D,device,entryGraphics,refreshStage;
const $=id=>document.getElementById(id);
const place=n=>tr(n,englishName(n));
const mark=`<div class="a-brand"><svg viewBox="0 0 8000 10000" aria-hidden="true"><path d="${shield}"/></svg><svg id="aWordmark" viewBox="0 0 10000 2307" role="img"><path d="${wordmark}"/></svg></div>`;
const globe='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19M12 2.5a16 16 0 0 0 0 19 16 16 0 0 0 0-19Z"/></svg>';
const roleTitle=id=>tr(roleNames[id],{fresh:'New student',student:'Current student',alum:'Alumni'}[id]);
const captions={
 fresh:['跟着报到路线，熟悉新校园','Follow the check-in route.'],
 student:['从校门或公寓出发，自由逛逛','Start at a gate or residence hall.'],
 alum:['重访老校门和记忆里的地标','Revisit the Old Gate and familiar sights.']
};
export function needWelcome(url){
 return !url.hash&&url.searchParams.get('night')!=='1'&&['/','/index.html'].includes(url.pathname)&&
  !['start','light','preview','story'].some(key=>url.searchParams.has(key))&&
  !['shuttle','cinema'].includes(url.searchParams.get('tour'))
}
export const inWelcome=()=>shown;
function backLabel(title,back){
 const destination={setup:['出发设置','setup'],roles:['身份选择','roles'],devices:['设备选择','devices'],atlas:['地图','the map']}[back];
 return isEnglish()?(title.startsWith('Back')?'Back to ':title+', back to ')+destination[1]:
  (title.startsWith('返回')?'返回':title+'，返回')+destination[0]
}
function top(title,back){
 return `<button class="a-back" data-back="${back}" aria-label="${backLabel(title,back)}">${icon('back')}<span>${title}</span></button>`
}
const devices={
 mobile:[['手机或平板','Mobile'],['触屏漫游，优先流畅','Phone or tablet with touch controls']],
 laptop:[['轻薄本 / 核显','Laptop'],['不确定显卡型号时，建议选这项','Integrated graphics or unsure which GPU you have']],
 desktop:[['独显电脑','Gaming PC'],['游戏本或配有独立显卡的台式机','Laptop or desktop with a dedicated GPU']]
};
const qualityNames={auto:'Auto',eco:'Eco',smooth:'Smooth',high:'High',fine:'Ultra'};
const qualityHints={
 auto:['推荐自动，随帧率调整','Adapts to your frame rate'],
 eco:['降低分辨率，减轻显卡负担','Lower resolution, less power'],
 smooth:['减少反射，优先流畅','Fewer reflections, smoother motion'],
 high:['远景更清晰，适合独显','Sharper views for dedicated GPUs'],
 fine:['适合拍照，显卡负担较高','Best for photos, heavy GPU use']
};
function chooseDevice(route){
 const lightMap=!route&&suggestMap(browserHint('deviceMemory'),navigator.userAgent);
 const cards=Object.entries(devices).map(([id,[title,description]])=>
  `<button type="button" data-device="${id}" title="${tr(...description)}">${icon(id)}<span>${tr(...title)}</span></button>`
 ).join('');
 const levels=qualityChoices.map(({id,label})=>`<label><input type="radio" name="entryQuality" value="${id}"${id===entryGraphics.quality?' checked':''}><span>${tr(label,qualityNames[id])}</span></label>`).join('');
 scene('devices',`${route?top(tr('返回地图','Back to map'),'atlas'):`<span class="a-small">${tr('校园漫游','Campus tour')}</span>`}
 <h1>${tr('进入校园','Explore the campus')}</h1>
 <div id="aQuality" role="radiogroup" aria-labelledby="aQualityTitle" aria-describedby="aQualityHint">
  <div><b id="aQualityTitle">${tr('漫游画质','Graphics')}</b><small id="aQualityHint" aria-live="polite">${tr(...qualityHints[entryGraphics.quality])}</small></div>
  <div class="a-levels">${levels}</div>
 </div>
 <button id="autoDevice" class="a-action">${tr('自动识别设备并进入','Auto-detect and start')}${icon('next')}</button>
 <div class="a-manual">${tr('手动选择设备','Or choose your device')}</div>
 <div class="a-devices">${cards}</div>
 ${route?`<div class="a-depart">${icon('pick')}<span id="aRoute"></span></div>`:
 `<div class="a-links a-modes">
  <button id="quickCampus" class="${lightMap?'a-recommended':''}">${icon('map')}${tr('只看地图','Map only')}<span>${lightMap?tr('推荐 · 更省内存','Low memory use'):tr('无需加载三维场景','No 3D download')}</span></button>
  <button id="cinemaCampus">${icon('play')}${tr('展厅巡游','Cinema tour')}<span>${tr('自动播放校园风光','Sit back and watch')}</span></button>
 </div>`}`,null,()=>chooseDevice(route));
 if(route)$('aRoute').textContent=place(route.from)+' → '+place(route.to);
 $('aQuality').onchange=e=>{
  entryGraphics.quality=e.target.value;
  $('aQualityHint').textContent=tr(...qualityHints[entryGraphics.quality])
 };
 for(const b of section.querySelectorAll('#autoDevice,[data-device]'))b.onclick=()=>{
  if(!launch3D)return;
  launch3D(b.dataset.device||'auto');
  if(route)accept(route);else chooseRole()
 };
 if(!route){
  $('quickCampus').onclick=()=>openAtlas();
  $('cinemaCampus').onclick=()=>{
   if(!launch3D)return;
   // Fullscreen must be requested synchronously in the original click.
   document.dispatchEvent(new Event('campus:showcase'));
   launch3D('auto');
   accept({classic:true,cinema:true})
  }
 }
}
function cover(night){
 if(root.classList.contains('a-night')===night)return;
 root.classList.toggle('a-night',night);
 if(shown)paintCampus(background,night)
}
function chooseRole(){
 choice=null;
 const current=device==='auto'?tr('自动识别','Auto'):device&&tr(...devices[device][0]);
 const change=device&&!returning?`<a id="aSwitchDevice" href="/?lang=${lang()}" aria-label="${tr('切换设备，当前为','Change device, currently ')+current}">${icon(device==='auto'?'laptop':device)}${tr('切换设备','Change device')}</a>`:'';
 scene('roles',`<span class="a-small">${tr('校园漫游','Campus tour')}</span><div class="a-heading"><h1>${tr('从这里出发','Start here')}</h1>${change}</div>
 <div class="a-roles">${Object.keys(roleNames).map(k=>`<button data-role="${k}"><span class="a-role-icon">${icon(k)}</span><span><b>${roleTitle(k)}</b><small>${tr(...captions[k])}</small></span>${icon('next')}</button>`).join('')}</div>
 <div class="a-links"><button id="quickCampus">${icon('map')}${tr('只看地图','Map only')}</button><i></i>
 ${returning?'':'<button id="nightCampus">'+icon('moon')+tr('夜游东区','Night tour')+'</button><i></i>'}
 <button id="freeCampus">${icon(returning?'back':'enter')}${returning?tr('返回漫游','Resume'):tr('直接漫游','Free roam')}</button></div>`,null,chooseRole);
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
function cancelPending(failed=false){
 // Keep a failed entry for Retry or compatibility mode until the user backs out.
 // It must not auto-start if a late renderer callback arrives.
 interrupted=failed?pending:null;
 if(pending?.cinema)document.dispatchEvent(new Event('campus:showcase-cancel'));
 pending=null
}
function scene(name,body,returnFocus,refresh){
 cleanup?.();cleanup=null;
 if(name!=='wait')cancelPending();
 stage=name;refreshStage=refresh;
 if(name!=='wait')cover(false);
 if(stage!=='atlas'&&section.contains($('aLanguage')))root.querySelector('.a-poster').append($('aLanguage'));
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
 const label=female?tr('女生','Female'):tr('男生','Male');
 return `<button type="button" data-gender="${gender}" aria-label="${label}" aria-pressed="${choice.gender===gender}">
 <svg viewBox="0 0 32 32" aria-hidden="true" stroke="none">
  <circle cx="16" cy="16" r="16" fill="${female?'#f4dacc':'#cfe4df'}"/>
  <path fill="#352a29" d="${hair}"/><path fill="${color}" d="M3 32Q3 22 16 22Q29 22 29 32"/>
  <path fill="#f9efdc" d="M11 23L16 29L21 23"/><rect x="13" y="20" width="6" height="5" rx="2" fill="#dfa37f"/>
  <ellipse cx="16" cy="15" rx="8.5" ry="8.8" fill="#f7c89f"/><path fill="#352a29" d="${fringe}"/>
  <path d="M13 15v1m6-1v1" stroke="#332826" stroke-linecap="round"/>
  <path d="M14 19q2 1.7 4 0" stroke="#934b42" stroke-width="1.2" fill="none" stroke-linecap="round"/>
 </svg>${label}</button>`
}
function dormTitle(n){
 const [,label,note]=campus.dorms.find(d=>d[0]===n);
 const residents={'男生公寓':'Men','女生公寓':'Women'}[label];
 return tr(n+' · '+note,shortEnglishName(n)+(residents?' · '+residents:''))
}
function setup(){
 const {role,spawn,dorm,meal}=choice,isFresh=role==='fresh',isAlum=role==='alum';
 const gates=campus.gates;
 const homes=isFresh?[]:spawnNames(role).filter(n=>!gates.includes(n)&&!campus.alumni.includes(n));
 const tile=n=>{
  const label=tr(dormLabel(n),homes.includes(n)?dormTitle(n):shortEnglishName(n));
  return `<button data-spawn="${n}" aria-pressed="${n===spawn}" title="${place(n)}">${label}</button>`
 };
 const mapLabel=tr('在地图上查看','Preview on map');
 scene('setup',`<div class="a-setup-header">${top(roleTitle(role),'roles')}
 <h1>${isFresh?tr('从哪个门进校？','Which gate?'):isAlum?tr('想先去哪儿？','Where to first?'):tr('选择出生点','Choose a starting point')}</h1>
 <div class="a-avatars" role="group" aria-label="${tr('选择漫游角色','Choose your avatar')}">${avatar('male')}${avatar('female')}</div></div>
 <div class="a-pick" role="group" aria-label="${tr('选择出发位置','Choose a starting point')}">
 ${isAlum?`<div class="a-row-title">${tr('记忆里的校园','Familiar places')}</div><div class="a-tile a-favs">${campus.alumni.map(tile).join('')}</div>`:''}
 ${isFresh?'':`<div class="a-row-title">${tr('校门','Gates')}</div>`}
 <div class="a-tile">${gates.filter(n=>!isAlum||!campus.alumni.includes(n)).map(tile).join('')}</div>
 ${!isFresh?`<div class="a-row-title">${tr('学生公寓','Residence halls')}</div><div class="a-tile a-home">${homes.map(tile).join('')}</div>`:''}</div>
 ${isFresh?`<div class="a-stops">
 <div><i>1</i><span>${tr('报到','Check in')}</span><strong>${tr(localName(campus.checkIn),englishName(campus.checkIn))}</strong></div>
 <div><i>2</i><label for="aDorm">${tr('入住','Move in')}</label><select id="aDorm">${options(campus.dorms.map(d=>d[0]),dorm,dormTitle)}</select></div>
 <div><i>3</i><label for="aMeal">${tr('吃饭','Eat')}</label><select id="aMeal"><option value="">${tr('任选一个食堂','Any dining hall')}</option>${options(campus.meals,meal,place)}</select></div>
 </div><small class="a-disclaimer">${tr('模拟迎新路线，实际安排以学校通知为准。','Practice route. Follow CAU notices on arrival day.')}</small>`:
 `<p class="a-disclaimer">${isAlum?tr('沿着熟悉的路走走，也可以骑一辆校庆小粉车。','Retrace old paths on foot or ride a pink anniversary bike.'):tr('进入后可以步行、骑车、开车或双击空格飞行。','Walk, bike or drive. Double-tap Space to fly.')}</p>`}
 <div class="a-cta"><button id="aStart" class="a-action">${isFresh?tr('开始报到','Start check-in'):tr('进入校园','Enter campus')}${icon('arrow')}</button>
 <button class="a-secondary" id="aPlanMap" title="${mapLabel}" aria-label="${mapLabel}">${icon('map')}</button></div>`,`[data-role="${role}"]`,setup);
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
 const share=plan?'':`<button id="aShare" disabled>${icon('link')}<span aria-live="polite"></span></button>
 <button id="aPrintRoute" disabled>${icon('download')}<span></span></button>`;
 // Keep the map and its event handlers alive when switching languages.
 let failed=false;
 function labels(){
  const button=section.querySelector('.a-back'),title=tr('返回','Back');
  button.setAttribute('aria-label',backLabel(title,back));
  button.querySelector('span').textContent=title;
  section.querySelector('h1').textContent=tr('校园地图','Campus map');
  if(!plan){
   const copy=$('aShare'),save=$('aPrintRoute'),label=copy.querySelector('span');
   copy.title=tr('复制这条步行路线的链接','Copy a link to this walking route');
   save.title=tr('保存完整的步行路线图','Save the full route map');
   copy.setAttribute('aria-label',tr('复制路线','Copy route link'));
   save.setAttribute('aria-label',tr('保存路线图','Save route map'));
   label.textContent=label.dataset.label=tr('复制路线','Copy link');
   save.querySelector('span').textContent=tr('存图','Save')
  }
  if(!slot.firstElementChild)slot.textContent=failed?
   tr('步行地图暂不可用，进入校园后可按 M 打开地图。','Walking map unavailable. Press M once on campus to open the map.'):
   tr('正在展开地图…','Opening map…')
 }
 scene('atlas',`${top(tr('返回','Back'),back)}<h1>${tr('校园地图','Campus map')}</h1><div class="a-route-actions">${share}</div><div id="aAtlas"></div>`,plan?'#aPlanMap':'#quickCampus',labels);
 section.querySelector('.a-route-actions').append($('aLanguage'));
 const slot=$('aAtlas');
 labels();
 try{
  showQuickMap||=(await import('./quickAtlas.mjs')).showQuickMap;
  if(!slot.isConnected||!shown)return;
  cleanup=showQuickMap(slot,plan,(from,to)=>accept(plan?{...plan}:{classic:true,from,to}),freeRoute)
 }catch(error){
  if(!slot.isConnected||!shown)return;
  failed=true;slot.replaceChildren();labels();console.warn(error)
 }
}
function accept(plan){
 if(launch3D&&!device){chooseDevice(plan);return}
 if(plan.classic)plan.gender=character.gender;
 if(launch3D)launch3D(device);
 if(ready){enter(plan);return}
 pending=plan;
 waiting(plan)
}
function waiting(plan){
 const back=choice?'setup':'roles';
 const title=plan.cinema?tr('展厅巡游','Cinema tour'):plan.night?tr('夜游东区','Night tour'):
  plan.role==='fresh'?tr('准备去报到','Getting ready for check-in'):plan.role==='alum'?tr('欢迎回家','Welcome back'):tr('马上出发','Almost there');
 const start=plan.cinema?tr('自动巡游 · 东校区','East Campus tour'):plan.night?tr('第一站 · 主楼广场','First stop · Main Building Plaza'):
  place(plan.spawn||plan.from||'图书馆')+(plan.to?tr('　→　',' → ')+place(plan.to):'');
 const tip=plan.cinema?tr('校园准备好后将自动开始巡游，无需操作。','The tour will start automatically when the campus is ready.'):
  plan.night?tr('沿六处地标看昼夜变化，点相机就能制作一张校园明信片。','See six landmarks from day to night. Tap the camera to make a postcard.'):
  plan.role==='fresh'?tr('到达体育馆、宿舍和食堂就能完成迎新。按 R 可以自动步行。','Visit the gymnasium, your residence hall and a dining hall to finish orientation. Press R to walk automatically.'):
  tr('路边的校庆小粉车可以骑，按 J 打开出行菜单。','Try a pink anniversary bike. Press J for travel options.');
 scene('wait',`${top(tr('返回选择','Back'),back)}
 <h1>${title}</h1>
 <div class="a-depart">${icon(plan.cinema?'play':plan.night?'moon':'pick')}${start}</div>
 <p id="aStatus" role="status"></p><div class="a-track"><i id="aFill"></i></div>
 <p class="a-disclaimer">${tip}</p>
 <button id="aWhile" class="a-action">${icon('map')}${tr('先看看地图','View map instead')}</button>`,choice?'#aStart':plan.from?'#quickCampus':plan.night?'#nightCampus':'#freeCampus',()=>waiting(plan));
 cover(!!plan.night);
 $('aWhile').onclick=()=>openAtlas(choice)
}
function report(){
 if(!shown||!root)return;
 const failed=$('progress').hidden&&!ready;
 const p=ready?100:Number($('progress').getAttribute('aria-valuenow')||0);
 root.classList.toggle('a-available',!!ready);
 $('aEngine').textContent=launch3D?tr('轻量地图 · 进入漫游时再加载三维场景','Map only · 3D loads when you enter'):
  ready?tr('校园已就绪','Campus ready'):failed?tr('三维加载中断','3D loading interrupted'):tr('正在准备三维场景　','Loading 3D scene · ')+p+'%';
 $('aError').hidden=!failed;
 if(failed&&pending)cancelPending(true);
 if($('aStatus')){
  $('aStatus').textContent=failed?$('status').textContent:$('status').textContent+tr('　',' · ')+p+'%';
  $('aFill').style.width=p+'%'
 }
}
function localize(){
 root.dataset.language=lang();
 root.setAttribute('aria-label',tr('校园漫游入口','Campus tour entrance'));
 $('aWordmark').setAttribute('aria-label',tr('中国农业大学','China Agricultural University'));
 $('aTitle').textContent=tr('东校区漫游','East Campus');
 $('aSubtitle').textContent=tr('EAST CAMPUS · BEIJING','CAU · BEIJING');
 $('aLandmark').textContent=place('老校门');
 const button=$('aLanguage');
 button.lang=tr('en','zh-CN');
 button.title=tr('Switch to English','切换到中文');
 button.setAttribute('aria-label',button.title);
 button.querySelector('span').textContent=tr('English','中文');
 $('aRetry').textContent=tr('重试','Retry');
 $('aLite').textContent=tr('兼容模式','Compatibility mode');
 $('aRetry').href=location.href;
 if($('aLite').href){
  const url=new URL($('aLite').href);
  url.searchParams.set('lang',lang());
  $('aLite').href=url.href
 }
 if(!shown)return;
 const scroll=section.scrollTop,focused=document.activeElement===button;
 refreshStage?.();
 section.scrollTop=scroll;
 if(focused)button.focus({preventScroll:true});
 report()
}
function create(){
 root=document.createElement('section');
 root.id='arrival';root.hidden=true;
 root.innerHTML=`<div class="a-poster"><canvas id="aPrint" aria-hidden="true"></canvas>${mark}
 <button id="aLanguage" type="button">${globe}<span></span></button>
 <div class="a-name"><span id="aTitle"></span><small id="aSubtitle"></small></div>
 <span class="a-note">${icon('pick')}<span id="aLandmark"></span></span></div>
 <div class="a-paper"><div id="aStage"></div>
 <div class="a-footer"><span id="aEngine"></span><span id="aError" hidden><a id="aRetry"></a><a id="aLite"></a></span></div></div>`;
 document.body.append(root);
 section=$('aStage');background=$('aPrint');
 localize();onLanguage(localize);
 document.addEventListener('campus:exit-showcase',()=>{
  if(shown&&pending?.cinema)chooseRole()
 });
 $('aLanguage').onclick=()=>setLanguage(tr('en','zh'));
 // A tap on the language control must not discard an unfinished search.
 $('aLanguage').onpointerdown=e=>{
  if(stage==='atlas'&&document.activeElement?.matches('#aFrom,#aTo'))e.preventDefault()
 };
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
 cancelPending();refreshStage=null;shown=false;root.hidden=true;inert(false);
 // Drop the large 2D backing store while the 3D scene owns the screen.
 // Its CSS dimensions, and therefore the next layout, are independent.
 background.width=background.height=1;
 root.classList.remove('a-night');
 return true
}
function enter(plan){
 pending=null;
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
  $('aLite').hidden=!browserHint('gpu')||gl.searchParams.get('renderer')==='webgl';
  gl.searchParams.set('renderer','webgl');
  gl.searchParams.set('lang',lang());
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
 if(shown&&!ready)return {choice,pending:pending??interrupted}
}
export function resumeEntrance(saved,mode){
 if(!saved)return false;
 const check=plan=>plan&&choose(plan.role,plan.spawn,plan.dorm,plan.meal,plan.gender);
 const plan=check(saved.pending);
 if(plan){api(plan);return true}
 const route=saved.pending;
 if(route?.classic&&route.cinema===true){api({classic:true,cinema:true,gender:route.gender});return true}
 if(route?.from&&route.to&&[route.from,route.to].every(n=>campus.places.some(p=>p[0]===n))){
  // A free-map departure is also marked classic. Keep its two validated pins.
  api({classic:true,from:route.from,to:route.to,gender:route.gender});return true
 }
 if(route?.classic){api({classic:true,night:route.night===true,gender:route.gender});return true}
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
