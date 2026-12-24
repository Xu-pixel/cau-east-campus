import {paintCampus} from './campusArt.mjs';
import {shield,wordmark} from './cauMarks.mjs';
import {campus,roleNames,localName,dormLabel,spawnNames} from './campus.mjs';
import {choose} from './welcomePlan.mjs';
import {icon} from './journeyIcons.mjs';

let root,background,section,showQuickMap,ready,api,pending,choice,shown=false,returning=false,cleanup,stage;
// The free map has its own itinerary. Previewing a role must never overwrite it.
const freeRoute={};
let launch3D;
const $=id=>document.getElementById(id);
const mark=`<div class="a-brand"><svg viewBox="0 0 8000 10000" aria-hidden="true"><path d="${shield}"/></svg><svg viewBox="0 0 10000 2307" role="img" aria-label="中国农业大学"><path d="${wordmark}"/></svg></div>`;
const captions={
 fresh:'跟着报到路线，熟悉新校园',
 student:'从校门或公寓出发，自由逛逛',
 alum:'重访老校门和记忆里的地标'
};
export function needWelcome(url){
 return !url.hash&&['/','/index.html'].includes(url.pathname)&&
  !['start','light','preview','story'].some(key=>url.searchParams.has(key))
}
export const inWelcome=()=>shown;
function top(title,back){
 const destination=back==='setup'?'出发设置':'身份选择';
 const label=title.startsWith('返回')?'返回'+destination:title+'，返回'+destination;
 return `<button class="a-back" data-back="${back}" aria-label="${label}">${icon('back')}${title}</button>`
}
function chooseRole(){
 choice=null;
 scene('roles',`<div class="a-heading"><span class="a-small">校园漫游</span><h1>从这里出发</h1></div>
 <div class="a-roles">${Object.entries(roleNames).map(([k,title])=>`<button data-role="${k}"><span class="a-role-icon">${icon(k)}</span><span><b>${title}</b><small>${captions[k]}</small></span>${icon('next')}</button>`).join('')}</div>
 <div class="a-links"><button id="quickCampus">${icon('map')}只看地图</button><i></i>
 <button id="freeCampus">${icon(returning?'back':'enter')}${returning?'返回漫游':'直接漫游'}</button></div>`);
 for(const b of section.querySelectorAll('[data-role]'))b.onclick=()=>{choice=choose(b.dataset.role);setup()};
 $('quickCampus').onclick=()=>openAtlas();
 $('freeCampus').onclick=()=>accept(returning?{resume:true}:{classic:true})
}
function scene(name,body,returnFocus){
 cleanup?.();cleanup=null;
 stage=name;pending=null;
 root.dataset.stage=name;
 section.innerHTML=body;
 section.scrollTop=0;
 const first=section.querySelector('h1');
 if(first){first.tabIndex=-1;first.focus({preventScroll:true})}
 const back=section.querySelector('.a-back');
 if(back)back.onclick=()=>{
  if(back.dataset.back==='setup')setup();else chooseRole();
  section.querySelector(returnFocus)?.focus()
 };
 report()
}
function options(names,selected,caption=n=>n){
 return names.map(n=>`<option ${n===selected?'selected':''} value="${n}">${caption(n)}</option>`).join('')
}
function setup(){
 const {role,spawn,dorm,meal}=choice,isFresh=role==='fresh',isAlum=role==='alum';
 const gates=campus.gates;
 const extra=isFresh?[]:spawnNames(role).filter(n=>!gates.includes(n));
 const tile=n=>`<button data-spawn="${n}" aria-pressed="${n===spawn}">${dormLabel(n)}</button>`;
 scene('setup',`${top(roleNames[role],'roles')}
 <h1>${isFresh?'从哪个门进校？':isAlum?'想先去哪儿？':'选择出生点'}</h1>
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
 if(isFresh){
  $('aDorm').onchange=e=>{choice.dorm=e.target.value};
  $('aMeal').onchange=e=>{choice.meal=e.target.value||null}
 }
 $('aStart').onclick=()=>accept({...choice});
 $('aPlanMap').onclick=()=>openAtlas(choice)
}
async function openAtlas(plan){
 const back=plan?'setup':'roles';
 scene('atlas',`${top('返回',back)}<h1>校园地图</h1><div id="aAtlas">正在展开地图…</div>`,plan?'#aPlanMap':'#quickCampus');
 const slot=$('aAtlas');
 try{
  showQuickMap||=(await import('./quickAtlas.mjs')).showQuickMap;
  if(!slot.isConnected)return;
  cleanup=showQuickMap(slot,plan,(from,to)=>accept(plan?{...plan}:{classic:true,from,to}),freeRoute)
 }catch(error){slot.textContent='步行地图暂不可用，进入校园后可按 M 打开地图。';console.warn(error)}
}
function accept(plan){
 if(launch3D){
  const load=launch3D;launch3D=null;load()
 }
 if(ready){enter(plan);return}
 const back=choice?'setup':'roles';
 scene('wait',`${top('返回选择',back)}
 <h1>${plan.role==='fresh'?'准备去报到':plan.role==='alum'?'欢迎回家':'马上出发'}</h1>
 <div class="a-depart">${icon('pick')}${plan.spawn||plan.from||'图书馆'}${plan.to?'　→　'+plan.to:''}</div>
 <p id="aStatus" role="status"></p><div class="a-track"><i id="aFill"></i></div>
 <p class="a-disclaimer">${plan.role==='fresh'?'到达体育馆、宿舍和食堂就能完成迎新。按 R 可以自动步行。':'路边的校庆小粉车可以骑，按 J 打开出行菜单。'}</p>
 <button id="aWhile" class="a-action">${icon('map')}先看看地图</button>`,choice?'#aStart':plan.from?'#quickCampus':'#freeCampus');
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
 root.id='arrival';root.hidden=true;root.setAttribute('aria-label','选择身份与出发地点');
 root.innerHTML=`<div class="a-poster"><canvas id="aPrint" aria-hidden="true"></canvas>${mark}
 <div class="a-name">东校区漫游<small>EAST CAMPUS · BEIJING</small></div>
 <span class="a-note">${icon('pick')}老校门</span></div>
 <div class="a-paper"><div id="aStage"></div>
 <div class="a-footer"><span id="aEngine"></span><span id="aError" hidden><a id="aRetry">重试</a><a id="aLite">兼容模式</a></span></div></div>`;
 document.body.append(root);
 section=$('aStage');background=$('aPrint');
 $('aRetry').href=location.href;
 const gl=new URL(location.href);gl.searchParams.set('renderer','webgl');
 $('aLite').href=gl.href;
 $('aLite').hidden=gl.href===location.href;
 const observer=new ResizeObserver(()=>{if(shown)paintCampus(background)});observer.observe(background);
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
  if(!shown)return;
  if(!root.contains(e.target)){e.preventDefault();e.stopImmediatePropagation();section.querySelector('button')?.focus()}
 },true)
}
function inert(on){
 for(const node of [$('view'),$('hud'),$('loader')])node.inert=on
}
function enter(plan){
 if(!shown)return;
 cleanup?.();cleanup=null;
 pending=null;shown=false;root.hidden=true;inert(false);
 api(plan)
}
export function openWelcome(reopen=false){
 if(!root)create();
 returning=reopen;shown=true;inert(true);root.hidden=false;
 chooseRole()
}
// Explicit map links do not request the renderer, geometry, material
// bundle or sky until the visitor chooses to enter the 3D campus.
export function openMapOnly(load){
 launch3D=load;
 openWelcome();openAtlas()
}
export function campusReady(cb){
 api=cb;ready=true;
 report();
 if(pending)enter(pending)
}
