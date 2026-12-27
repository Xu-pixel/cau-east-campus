import {replaceAddress} from './shareLink.mjs';
// These are existing camera positions, not an autoplay or a new path through
// the buildings. A visitor may look around, move, or take a card at any stop.
export const nightStops=[79,167,171,38,39,202];
export function nightAlbum({stations,jump,lighting,makeCard,release,focus}){
 const $=id=>document.getElementById(id);
 const panel=$('nightStrip'),go=$('nightStart'),counter=$('nightCount'),title=$('nightTitle');
 const light=$('nightLight'),prev=$('nightPrev'),next=$('nightNext'),done=$('nightDone');
 let index=-1,day=false,switching=false;
 const names=nightStops.map(id=>stations[id-1][0]);
 function syncAddress(){
  const url=new URL(location.href);
  for(const key of ['shot','map','from','to','story','start'])url.searchParams.delete(key);
  url.searchParams.set('night','1');
  if(day)url.searchParams.set('light','3');else url.searchParams.delete('light');
  url.hash=String(nightStops[index]);
  if(url.href!==location.href)replaceAddress(url)
 }
 function syncLight(){
  lighting(day?3:8);
  light.setAttribute('aria-pressed',String(day));
  light.setAttribute('aria-label',day?'切回冬夜':'看同一机位的白天');
  light.title=day?'切回冬夜':'看同一机位的白天'
 }
 function show(i){
  switching=true;
  try{
   release();
   document.body.classList.remove('hide');
   index=(i+names.length)%names.length;
   jump(nightStops[index]-1,true);
   syncLight();
   counter.textContent=String(index+1).padStart(2,'0')+' / 0'+names.length;
   title.textContent=names[index];title.title=names[index];
   prev.title='上一站 · '+names.at(index-1);
   next.title='下一站 · '+names[(index+1)%names.length];
   panel.style.setProperty('--at',(index+1)*100/names.length+'%');
   panel.hidden=false;
   syncAddress()
  }finally{switching=false}
 }
 function close(){
  if(switching||index<0)return;
  index=-1;panel.hidden=true;
  const url=new URL(location.href);
  if(url.searchParams.get('night')==='1'){
   url.searchParams.delete('night');url.searchParams.set('light',day?'3':'8');
   replaceAddress(url)
  }
 }
 function open(id){
  day=id!==undefined&&new URL(location.href).searchParams.get('light')==='3';
  show(Math.max(0,nightStops.indexOf(id)))
 }
 go.onclick=()=>open();
 prev.onclick=()=>{show(index-1);prev.focus({preventScroll:true})};
 next.onclick=()=>{show(index+1);next.focus({preventScroll:true})};
 done.onclick=()=>{close();focus()};
 light.onclick=()=>{
  switching=true;
  try{day=!day;syncLight();syncAddress()}finally{switching=false}
 };
 $('nightCard').onclick=makeCard;
 return {open,close,get active(){return index>=0}}
}
