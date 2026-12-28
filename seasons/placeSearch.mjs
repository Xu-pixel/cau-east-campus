import {campus,placeByName} from './campus.mjs';
import {englishName,shortEnglishName,englishCategory} from './placeEnglish.mjs';
import {isEnglish,onLanguage,tr} from './locale.mjs';
const groups=campus.categories;
const notes=new Map(campus.places.map(([name,,,,note])=>[name,note]));
const englishNotes={
 '体育馆':'Check-in','主楼':'Ma Jinming Building','一号公寓':'Princess Hall','国际学院':'ICB',
 '人发学院':'Democracy Building','月迹':'Old water tower','风味餐厅':'2F · Dining Hall 4 on 1F',
 '公寓一食堂':'Hall 1 · North · 1F','公寓二食堂':'Hall 1 · North · 2F',
 '公寓三食堂':'Hall 3 · B1 · West canopy','校医院':'East wing entrance'
};
const normalize=s=>s.normalize('NFKC').toLowerCase().replaceAll('&','and').replace(/\bno\.?\s*(?=\d)/g,'').replace(/[\s·'’_.,#()-]+/g,'');
const categoryTerms={
 0:'进校 入校 gate entrance',
 2:'寝室 dorm dorms dormitory dormitories residence housing apartment hostel',
 3:'吃饭 吃饭的地方 餐厅 饭堂 食堂 餐饮 shitang st chifan 饭馆 canteen cafeteria restaurant meals food breakfast lunch dinner',
 6:'residential housing'
};
// Keep terms in both languages in one index so switching the UI cannot
// change the order of a search already in progress.
const synonyms={
 '图书馆':['东区图书馆','东校区图书馆','中国农业大学东区图书馆','new library','lib','new lib','library south plaza','图书馆南广场'],
 '老图书馆':['old lib','former library'],
 '老校门':['old campus gate','old south gate','historic gate','poplar avenue'],
 '东南门':['freshman entrance','new student entrance','south east entrance'],
 '体育馆':['奥运体育馆','中国农业大学体育馆','gym','central gymnasium','sports center','sports centre','olympic venue','olympic gym','arena','wrestling','check-in','registration','orientation','new student registration'],
 '体育馆南公交站':['shuttle','shuttle stop','campus bus','gym south stop'],
 '东操场':['running track','athletics field','track and field','playground','stadium'],
 '攀岩墙':['rock climbing','climbing'],
 '国际学院':['international college','international college of beijing'],
 '工学院':['coe','engineering college'],
 '水院':['cwrie','cwrce','college of water resources and intelligence engineering','water resources and civil engineering','water college','水利与智能工程学院'],
 '水利实验室':['hydraulic laboratory','water lab'],
 '信电学院':['electrical engineering'],
 '人发学院':['development studies','minzhu building'],
 '经管院':['economics','management'],
 '食品学院':['food science','cfsne'],
 '训练中心':['workshop'],
 '主楼':['ma jinming building','ma kam ming','ma kam ming building'],
 '理学院':['yifu building','run run shaw building'],
 '一号公寓':['women’s dorm','girls dorm','female dorm','princess building'],
 '三号公寓':['men’s dorm','boys dorm','male dorm','prince hall','prince building','王子楼'],
 '留学生公寓':['international dorm','international student dormitory','international residence','international students apartment','foreign student dorm'],
 '风味餐厅':['风味餐厅 2F · 公寓四食堂 1F','Fengwei 2F · Dining Hall 4 1F','flavor restaurant','flavour restaurant','specialty restaurant','fengwei canteen'],
 '月迹':['月迹 · 老水塔','yueji','water tower','old water tower'],
 '谷仓':['granary','granary gallery','谷仓环廊'],
 '百年校钟':['centenary bell','campus bell','centennial commemorative bell','百年校庆纪念钟'],
 '商业街':['market street','commercial street','supermarket','stores'],
 '壹品图文':['copy shop','printing','printing shop','photocopy'],
 '曾宪梓报告厅':['auditorium','zeng xianzi lecture hall'],
 '校友之家':['alumni center','alumni centre','alumni home'],
 '校医院':['university hospital','campus clinic','health center','health centre','medical center','infirmary'],
 '北区家属院':['north family housing','north staff housing'],
 '西区家属院':['west family housing','west staff housing'],
 '地库入口':['underground parking','underground garage'],
 '沿河车场':['car park','parking lot'],
 '学清路天桥':['pedestrian bridge','overpass','west gate bridge'],
 '学清路公交站':['west gate bus stop'],
 '西门厅':['library west entrance']
};
for(const [i,number] of ['一','二','三'].entries()){
 const n=i+1,ordinal=['first','second','third'][i],side=['east','west'][i];
 synonyms['第'+number+'教学楼']=['tb'+n,'teaching bldg '+n,'classroom building '+n,ordinal+' teaching building',...(side?[side+' building']:[])];
 synonyms[number+'号公寓']=[...(synonyms[number+'号公寓']||[]),'dorm '+n,'dormitory '+n,'residence '+n,'apartment '+n,'student apartment '+n,'rh'+n,ordinal+' residence hall']
}
for(const [i,name] of campus.meals.entries()){
 const n=i+1;
 synonyms[name]=[...(synonyms[name]||[]),'dining hall '+n,'dining '+n,'canteen '+n,'cafeteria '+n,'dh'+n]
}
for(const name of campus.gates){
 const title=englishName(name);
 synonyms[name]=[...(synonyms[name]||[]),title.replace(/Gate$/,'Entrance'),'campus '+title]
}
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
  const keys=(aliases||'').split(' ').filter(Boolean);
  const building=/^(\d+)号楼$/.exec(name)?.[1]??(name==='八号楼'?'8':null);
  const terms=[name,...keys,groups[group],...(categoryTerms[group]||'').split(' '),py,initials,
   englishName(name),shortEnglishName(name),englishCategory(group),...keys.map(englishName),
   ...(Object.hasOwn(synonyms,name)?synonyms[name]:[]),building
  ].filter(Boolean).map(normalize);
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
 // Never turn an unknown building or hall number into another destination.
 if(!scored.length&&q.length>=3&&!/\d/.test(q))return rows.filter(r=>r.terms.some(t=>typo(t,q))).slice(0,6);
 return scored.sort((a,b)=>a.score-b.score).map(m=>m.row)
}
export function bindPlaces(pins,gates,pinTitle,visit){
 const field=document.getElementById('placeSearch'),select=document.getElementById('destinations'),list=document.getElementById('placeResults');
 const rows=directory(pins,gates),categories=new Map(),options=new Map();
 for(const {i,group} of rows){
  if(!categories.has(group)){
   const category=document.createElement('optgroup');
   categories.set(group,category);select.add(category)
  }
  const option=new Option('',String(i));
  categories.get(group).append(option);options.set(i,option)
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
 function resultLabel(item,row){
  if(!row){
   item.textContent=tr('地图暂未收录，试试楼名或简称','No matches. Try a building name or abbreviation.');
   return
  }
  const {name,group}=row;
  item.firstChild.nodeValue=isEnglish()?englishName(name):name;
  item.lastChild.textContent=isEnglish()?englishNotes[name]||englishCategory(group):notes.get(name)||groups[group]
 }
 function translate(){
  field.placeholder=tr('楼名、拼音或简称','Name, pinyin or initials');
  field.setAttribute('aria-label',tr('搜索校园地标','Search campus landmarks'));
  select.setAttribute('aria-label',tr('选择地标','Choose a landmark'));
  select.options[0].textContent=tr('选地标','Places');
  list.setAttribute('aria-label',tr('匹配的地标','Matching landmarks'));
  for(const [group,category] of categories)category.label=tr(groups[group],englishCategory(group));
  for(const [i,option] of options){
   const label=pinTitle(pins[i]);
   option.textContent=isEnglish()?englishName(label):label
  }
  // Preserve the live combobox, selection and the active option's ID.
  for(const [index,item] of Array.from(list.children).entries())resultLabel(item,found[index]);
  if(active>=0)highlight(active)
 }
 translate();onLanguage(translate);
 function search(){
  if(!field.value.trim()){reset();return}
  found=matches(rows,field.value);
  list.replaceChildren();active=-1;list.scrollTop=0;
  list.hidden=false;field.setAttribute('aria-expanded','true');field.removeAttribute('aria-activedescendant');
  if(!found.length){
   const empty=document.createElement('div');
   resultLabel(empty);empty.role='option';empty.setAttribute('aria-disabled','true');list.append(empty);return
  }
  for(const row of found){
   const {i}=row;
   const item=document.createElement('button'),detail=document.createElement('span');
   item.type='button';item.tabIndex=-1;item.role='option';item.id='match-'+i;
   item.append(document.createTextNode(''),detail);resultLabel(item,row);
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
 field.onfocus=()=>{if(list.hidden)search()};
 // WebKit blurs a text field with no relatedTarget when a button is
 // tapped. Dismiss on the actual focus/pointer destination instead, so
 // tapping the language button or a result never clears it before click.
 const languageSwitch=target=>target?.closest?.('#localeToggle,#aLanguage');
 document.getElementById('localeToggle')?.addEventListener('pointerdown',e=>{
  if(document.activeElement===field)e.preventDefault()
 });
 const dismiss=e=>{
  if(!list.hidden&&e.target!==field&&!list.contains(e.target)&&!languageSwitch(e.target))reset()
 };
 document.getElementById('mapBox').addEventListener('pointerdown',dismiss,true);
 document.addEventListener('focusin',dismiss);
 return reset
}
