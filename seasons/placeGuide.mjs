import {icon} from './journeyIcons.mjs';
import {placeLocator,facadeHit} from './placeLocator.mjs';
import {describePlace,displayName,nearbyPlaces} from './placeInfo.mjs';
import {vignette} from './placeVignette.mjs';

// Keep the guide on the HUD. It adds no materials, scene objects or textures.
export function createPlaceGuide({pins,forecourts,buildings,prepare,resume,locate}){
 const {places,nearby}=placeLocator(pins,forecourts,buildings);
 const prompt=document.createElement('button'),panel=document.createElement('dialog');
 prompt.id='placePrompt';prompt.hidden=true;
 prompt.setAttribute('aria-haspopup','dialog');prompt.setAttribute('aria-controls','placeGuide');
 prompt.setAttribute('aria-keyshortcuts','E');
 prompt.innerHTML='<span class="pg-book">'+icon('guide')+'</span><b></b><span class="pg-open">看介绍</span><kbd>E</kbd>'+icon('next');
 document.getElementById('hud').append(prompt);
 panel.id='placeGuide';panel.setAttribute('aria-labelledby','pgTitle');panel.setAttribute('aria-describedby','pgIntro');
 panel.innerHTML='<div class="pg-sheet"><div class="pg-top"><div class="pg-art"></div>'+
  '<div class="pg-category">'+icon('guide')+'<span></span></div><h2 id="pgTitle" aria-live="polite"></h2>'+
  '<button class="pg-close" aria-label="关闭地点介绍" autofocus>'+icon('x')+'</button></div>'+
  '<div class="pg-body" tabindex="0"><p id="pgIntro" class="pg-lead"></p><dl></dl><div class="pg-sources"></div>'+
  '<div class="pg-near" role="group" aria-label="附近地点介绍"></div></div>'+
  '<div class="pg-actions"><button class="pg-map">'+icon('map')+'查看地图</button>'+
  '<button class="pg-resume">继续漫游'+icon('arrow')+'</button></div></div>';
 document.body.append(panel);
 const el=selector=>panel.querySelector(selector);
 const label=prompt.querySelector('b'),body=el('.pg-body'),details=el('dl'),links=el('.pg-sources'),neighbors=el('.pg-near');
 let local=[],chosen=null,focusPin=null,stamp=-Infinity,x=NaN,z=NaN,angle=NaN;
 const add=(parent,tag,text)=>{
  const e=document.createElement(tag);e.textContent=text;parent.append(e);return e
 };
 function show(item){
  chosen=item;
  const info=describePlace(item,places);
  panel.dataset.place=item.name;
  el('.pg-art').innerHTML=vignette(info.art);
  el('.pg-category span').textContent=info.category;
  el('#pgTitle').textContent=displayName(item.name);
  el('.pg-lead').textContent=info.intro;
  details.replaceChildren();links.replaceChildren();neighbors.replaceChildren();
  for(const [title,detail] of info.facts){
   const row=add(details,'div','');
   add(row,'dt',title);add(row,'dd',detail)
  }
  for(const [text,url] of info.links){
   const a=add(links,'a',text);
   a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.setAttribute('aria-label',text+'（打开学校网站）');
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
   add(neighbors,'span',first===item?'附近':'回看');
   for(const nearby of first===item?others.slice(0,2):[first]){
    const link=add(neighbors,'button',displayName(nearby.name));
    link.insertAdjacentHTML('beforeend',icon('next'));
    link.onclick=()=>{show(nearby);el('.pg-close').focus({preventScroll:true})}
   }
  }
  body.scrollTop=0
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
  if(name&&name!==previous){
   prompt.dataset.place=name;
   label.textContent=displayName(name);
   prompt.setAttribute('aria-label','查看'+label.textContent+'介绍')
  }
 }
 return {update,focus,open,tapFacade,get active(){return panel.open},get available(){return !prompt.hidden},close}
}
