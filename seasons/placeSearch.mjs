import {campus,placeByName} from './campus.mjs';
const groups=campus.categories;
const notes=new Map(campus.places.map(([name,,,,note])=>[name,note]));
const normalize=s=>s.normalize('NFKC').toLowerCase().replace(/[\s·'_-]+/g,'');
const categoryTerms={0:'进校 入校',2:'寝室',3:'吃饭 吃饭的地方 餐厅 饭堂 食堂 餐饮 shitang st chifan 饭馆'};
export function mapPins(layout){
 const existing=new Set(layout.pins.map(p=>p[0]));
 const additions=campus.approaches.filter(([name,x,z])=>{
  if(existing.has(name))return false;
  if(name==='校医院')return layout.buildings?.some(([l,n,r,s])=>x>=l-.1&&x<=r+.1&&z>=n&&z<=s);
  return true
 });
 return [...layout.pins,...additions]
}
export function directory(pins,gates=[]){
 const entrances=new Set(gates.map(p=>p[0]));
 return pins.map(([name],i)=>{
  const [,group,py,aliases]=placeByName.get(name)||[name,entrances.has(name)?0:5,'',''];
  const initials=py.split(' ').map(s=>s[0]).join('');
  const terms=[name,...(aliases||'').split(' '),groups[group],...(categoryTerms[group]||'').split(' '),py,initials].filter(Boolean).map(normalize);
  return {name,i,group,terms:[...new Set(terms)]}
 }).sort((a,b)=>a.group-b.group||a.i-b.i)
}
function typo(a,b){
 if(a.length<3||b.length<3||Math.abs(a.length-b.length)>1)return false;
 let i=0;
 while(i<a.length&&a[i]===b[i])i++;
 if(a.length===b.length)return a.slice(i+1)===b.slice(i+1)||
  (a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2));
 return a.length>b.length?a.slice(i+1)===b.slice(i):a.slice(i)===b.slice(i+1)
}
export function matches(rows,query){
 const q=normalize(query);
 if(!q||q.length>80)return [];
 const scored=[];
 for(const row of rows){
  const score=row.terms[0]===q?0:row.terms.includes(q)?1:row.terms.some(term=>term.startsWith(q))?2:row.terms.some(term=>term.includes(q))?3:4;
  if(score<4)scored.push({row,score})
 }
 if(!scored.length&&q.length>=3)return rows.filter(r=>r.terms.some(t=>typo(t,q))).slice(0,6);
 return scored.sort((a,b)=>a.score-b.score).map(m=>m.row)
}
export function bindPlaces(pins,gates,pinTitle,visit){
 const field=document.getElementById('placeSearch'),select=document.getElementById('destinations'),list=document.getElementById('placeResults');
 const rows=directory(pins,gates);
 let category;
 for(const {i,group} of rows){
  if(category?.label!==groups[group]){
   category=document.createElement('optgroup');category.label=groups[group];select.add(category)
  }
  category.append(new Option(pinTitle(pins[i]),String(i)))
 }
 let active=-1,found=[];
 function reset(){
  field.value='';list.replaceChildren();list.hidden=true;found=[];active=-1;
  field.setAttribute('aria-expanded','false');field.removeAttribute('aria-activedescendant')
 }
 function choose(i){
  const pin=pins[i];reset();visit(pin)
 }
 select.onchange=()=>{
  if(select.value==='')return;
  const i=Number(select.value);select.value='';choose(i)
 };
 function highlight(i){
  if(active>=0)list.children[active]?.setAttribute('aria-selected','false');
  active=i;
  const item=list.children[i];
  item.setAttribute('aria-selected','true');field.setAttribute('aria-activedescendant',item.id);
  if(item.offsetTop<list.scrollTop)list.scrollTop=item.offsetTop;
  else if(item.offsetTop+item.offsetHeight>list.scrollTop+list.clientHeight)
   list.scrollTop=item.offsetTop+item.offsetHeight-list.clientHeight
 }
 function search(){
  if(!field.value.trim()){reset();return}
  found=matches(rows,field.value);
  list.replaceChildren();active=-1;list.scrollTop=0;
  list.hidden=false;field.setAttribute('aria-expanded','true');field.removeAttribute('aria-activedescendant');
  if(!found.length){
   const empty=document.createElement('div');
   empty.textContent='地图暂未收录，试试楼名或简称';empty.role='option';empty.setAttribute('aria-disabled','true');list.append(empty);return
  }
  for(const {i,name,group} of found){
   const item=document.createElement('button'),detail=document.createElement('span');
   item.type='button';item.tabIndex=-1;item.role='option';item.id='match-'+i;
   item.textContent=name;detail.textContent=notes.get(name)||groups[group];item.append(detail);
   item.onmousedown=e=>e.preventDefault();item.onclick=()=>choose(i);list.append(item)
  }
  highlight(0)
 }
 field.oninput=search;
 field.onkeydown=e=>{
  // Typing "M", Space, etc. must not drive the camera or close the map.
  if(e.isComposing||e.keyCode===229){e.stopPropagation();return}
  if(e.key==='Escape'&&!field.value)return;
  e.stopPropagation();
  if(e.key==='Escape'){e.preventDefault();reset();return}
  if(!found.length)return;
  if(e.key==='Enter'){e.preventDefault();choose(found[active].i)}
  else if(e.key==='ArrowDown'||e.key==='ArrowUp'){
   e.preventDefault();highlight((active+(e.key==='ArrowDown'?1:-1)+found.length)%found.length)
  }
 };
 field.onfocus=search;
 // Move focus to the chosen row before hiding the popup on touch devices.
 field.onblur=e=>{if(!list.contains(e.relatedTarget))reset()};
 document.getElementById('mapBox').addEventListener('pointerdown',e=>{
  if(e.target!==field&&!list.contains(e.target))reset()
 },true);
 return reset
}
