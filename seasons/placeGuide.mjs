import {icon} from './journeyIcons.mjs';
import {placeLocator,facadeHit} from './placeLocator.mjs';
import {describePlace,displayName,nearbyPlaces} from './placeInfo.mjs';
import {shortEnglishName} from './placeEnglish.mjs';
import {isEnglish,lang,onLanguage,setLanguage,tr} from './locale.mjs';
import {vignette} from './placeVignette.mjs';

// Keep the guide on the HUD. It adds no materials, scene objects or textures.
export function createPlaceGuide({pins,forecourts,buildings,prepare,resume,locate}){
 const {places,nearby}=placeLocator(pins,forecourts,buildings);
 const prompt=document.createElement('button'),panel=document.createElement('dialog');
 prompt.id='placePrompt';prompt.hidden=true;
 prompt.setAttribute('aria-haspopup','dialog');prompt.setAttribute('aria-controls','placeGuide');
 prompt.setAttribute('aria-keyshortcuts','E');
 prompt.innerHTML='<span class="pg-book">'+icon('guide')+'</span><b></b><span class="pg-open"></span><kbd>E</kbd>'+icon('next');
 document.getElementById('hud').append(prompt);
 panel.id='placeGuide';panel.setAttribute('aria-labelledby','pgTitle');panel.setAttribute('aria-describedby','pgIntro');
 panel.innerHTML='<div class="pg-sheet"><div class="pg-top"><div class="pg-art"></div>'+
  '<div class="pg-category">'+icon('guide')+'<span></span></div><h2 id="pgTitle" aria-live="polite"></h2>'+
  '<button class="pg-lang" type="button"><span></span></button>'+
  '<button class="pg-close" autofocus>'+icon('x')+'</button></div>'+
  '<div class="pg-body" tabindex="0"><p id="pgIntro" class="pg-lead"></p><dl></dl><div class="pg-sources"></div>'+
  '<div class="pg-near" role="group"></div></div>'+
  '<div class="pg-actions"><button class="pg-map">'+icon('map')+'<span></span></button>'+
  '<button class="pg-resume"><span></span>'+icon('arrow')+'</button></div></div>';
 document.body.append(panel);
 const el=selector=>panel.querySelector(selector);
 const label=prompt.querySelector('b'),body=el('.pg-body'),details=el('dl'),links=el('.pg-sources'),neighbors=el('.pg-near');
 let local=[],chosen=null,focusPin=null,stamp=-Infinity,x=NaN,z=NaN,angle=NaN;
 const add=(parent,tag,text)=>{
  const e=document.createElement(tag);e.textContent=text;parent.append(e);return e
 };
 function labelPrompt(name){
  prompt.dataset.place=name;
  label.textContent=isEnglish()?shortEnglishName(name):displayName(name);
  prompt.setAttribute('aria-label',isEnglish()?'Read about '+displayName(name,'en'):'查看'+label.textContent+'介绍')
 }
 function labelCard(info){
  el('.pg-category span').textContent=info.category;
  el('#pgTitle').textContent=displayName(chosen.name,lang());
  el('.pg-lead').textContent=info.intro;
  details.replaceChildren();
  for(const [title,detail] of info.facts){
   const row=add(details,'div','');
   add(row,'dt',title);add(row,'dd',detail)
  }
  // Keep the same focusable elements when a reader switches languages.
  for(const [i,[text]] of info.links.entries()){
   const a=links.children[i];
   a.firstElementChild.textContent=text;
   a.setAttribute('aria-label',text+tr('（打开学校网站）',' (opens the university website)'))
  }
  if(neighbors.firstElementChild){
   neighbors.firstElementChild.textContent=chosen===local[0]?tr('附近','Nearby'):tr('回看','Back to');
   for(const link of neighbors.querySelectorAll('button'))link.firstElementChild.textContent=displayName(link.dataset.place,lang())
  }
 }
 function translate(){
  prompt.querySelector('.pg-open').textContent=tr('看介绍','About');
  el('.pg-lang').lang=tr('en','zh-CN');
  el('.pg-lang').setAttribute('aria-label',tr('Switch to English','切换到中文'));
  el('.pg-lang span').textContent=tr('EN','中文');
  el('.pg-close').setAttribute('aria-label',tr('关闭地点介绍','Close place guide'));
  neighbors.setAttribute('aria-label',tr('附近地点介绍','Nearby place guides'));
  el('.pg-map span').textContent=tr('查看地图','View map');
  el('.pg-resume span').textContent=tr('继续漫游','Resume tour');
  if(local.length)labelPrompt(local[0].name);
  if(panel.open&&chosen)labelCard(describePlace(chosen,places,lang()))
 }
 translate();onLanguage(translate);
 function show(item){
  chosen=item;
  const info=describePlace(item,places,lang());
  panel.dataset.place=item.name;
  el('.pg-art').innerHTML=vignette(info.art);
  links.replaceChildren();neighbors.replaceChildren();
  for(const [,url] of info.links){
   const a=add(links,'a','');
   a.href=url;a.target='_blank';a.rel='noopener noreferrer';
   add(a,'span','');
   a.insertAdjacentHTML('beforeend',icon('external'))
  }
  // Browsing a neighbor never moves the visitor. Keep the original place
  // one tap away, even when the two entrances share the same pavement.
  const first=local[0],others=local.filter(other=>other!==item);
  if(first===item&&others.length<2){
   for(const neighbor of nearbyPlaces(item,places)){
    if(neighbor.distance>105||others.length===2)break;
    if(!others.includes(neighbor.item))others.push(neighbor.item)
   }
  }
  if(others.length){
   add(neighbors,'span','');
   for(const nearby of first===item?others.slice(0,2):[first]){
    const link=add(neighbors,'button','');
    link.dataset.place=nearby.name;add(link,'span','');
    link.insertAdjacentHTML('beforeend',icon('next'));
    link.onclick=()=>{show(nearby);el('.pg-close').focus({preventScroll:true})}
   }
  }
  labelCard(info);body.scrollTop=0
 }
 // Opening on pointerup can retarget the browser's synthesized click to
 // the newly opened sheet, even to a link or the dismissing backdrop.
 // Require a new press there. Keyboard and assistive clicks have detail=0.
 let facadePress=false;
 panel.addEventListener('pointerdown',()=>{facadePress=false},true);
 panel.addEventListener('click',e=>{
  if(facadePress&&e.detail){e.stopImmediatePropagation();e.preventDefault()}
 },true);
 function open(){
  if(prompt.hidden||panel.open||!local.length)return;
  facadePress=false;
  prepare();show(local[0]);panel.showModal()
 }
 function close(){panel.close();resume()}
 function tapFacade(ray,altitude){
  if(prompt.hidden||panel.open||!facadeHit(local[0],ray,buildings,altitude))return false;
  open();facadePress=true;return true
 }
 prompt.onclick=open;
 el('.pg-lang').onclick=()=>setLanguage(tr('en','zh'));
 el('.pg-close').onclick=el('.pg-resume').onclick=close;
 el('.pg-map').onclick=()=>{close();locate(chosen.pin)};
 panel.oncancel=e=>{e.preventDefault();close()};
 panel.onclick=e=>{if(e.target===panel)close()};
 panel.onkeydown=e=>e.stopPropagation();
 function focus(name,p,yaw){
  focusPin=name?{name,x:p[0],z:p[1],yaw}:null;
  local=[];stamp=-Infinity;prompt.hidden=true
 }
 function update(now,p,yaw,visible){
  if(panel.open)return;
  if(!visible){if(!prompt.hidden)prompt.hidden=true;stamp=-Infinity;return}
  if(stamp!==-Infinity&&
   (now-stamp<110||Math.abs(x-p[0])+Math.abs(z-p[1])<.3&&Math.abs(angle-yaw)<.05))return;
  if(focusPin&&(Math.hypot(focusPin.x-p[0],focusPin.z-p[1])>7||Math.cos(focusPin.yaw-yaw)<.35))focusPin=null;
  const previous=local[0]?.name;
  stamp=now;[x,z]=p;angle=yaw;
  local=nearby(p,yaw,previous,focusPin?.name);
  const name=local[0]?.name,hidden=!name;
  if(prompt.hidden!==hidden)prompt.hidden=hidden;
  if(name&&name!==previous)labelPrompt(name)
 }
 return {update,focus,open,tapFacade,get active(){return panel.open},get available(){return !prompt.hidden},close}
}
