import sketch from './overview.json' with {type:'json'};
import {roundedBox} from './roundedBox.mjs';
import {campus,localName} from './campus.mjs';
import {matches,directory} from './placeSearch.mjs';
import {icon} from './journeyIcons.mjs';
import {pathLength,loadPaths} from './paths.mjs';
import {drawBoundary} from './mapBoundary.mjs';
import {drawSports} from './mapAthletics.mjs';
import {drawSoutheast} from './mapSoutheast.mjs';
import {crosses} from './mapLabels.mjs';
import {pinchButtons} from './pinchButtons.mjs';
import {copyLink,readRoute,routeURL,routeBar} from './shareLink.mjs';
import {isEnglish,onLanguage,tr} from './locale.mjs';
import {englishName,shortEnglishName} from './placeEnglish.mjs';
const pins=sketch.pins,rows=directory(pins,campus.gates.map(n=>[n]));
const door=name=>pins.find(([t])=>t===name).slice(3,5);
const {min,max,abs,hypot}=Math,clamp=(x,l,h)=>min(h,max(l,x));
const field=id=>`<div><i></i><input id="${id}" type="search" autocomplete="off" role="combobox" aria-controls="${id}List" aria-expanded="false"><div class="a-match" role="listbox" id="${id}List" hidden></div>${id==='aTo'?'<button type="button" id="aRead" aria-haspopup="dialog"></button>':''}</div>`;
const displayName=n=>tr(localName(n),englishName(n));
// One exterior destination serves two different floors.
const searchTitle=n=>n==='风味餐厅'?tr('风味餐厅 2F · 公寓四食堂 1F','Fengwei 2F · Dining Hall 4 1F'):displayName(n);
const compactName=n=>tr(localName(n),shortEnglishName(n));
export function showQuickMap(slot,plan,launch,freeRoute={}){
 const $=id=>slot.querySelector('#'+id);
 const share=plan?null:slot.parentElement?.querySelector('#aShare'),bar=share&&routeBar();
 const save=share&&slot.parentElement.querySelector('#aPrintRoute');
 if(share)Object.assign(freeRoute,readRoute(new URL(location.href),pins));
 let from=plan?.spawn||freeRoute.from||campus.gates[0];
 let to=plan?(plan.role==='fresh'?campus.checkIn:plan.spawn):freeRoute.to||campus.checkIn;
 let names=[from,to],trail=[],mesh,pan=null,dpr=1,w=0,h=0,zoom=1,cx=-110,cz=60,focused='to',boxes=[],dead=false,printing=false;
 const sequence=plan?.role==='fresh'?[from,campus.checkIn,plan.dorm,plan.meal].filter(Boolean):[from];
 slot.innerHTML=`<div class="a-aside">${plan?'<div id="aSequence"></div>':
 `<div class="a-fields">${field('aFrom')}${field('aTo')}<button id="aSwap">${icon('swap')}</button></div>`}
 <div id="aResult" role="status"></div>
 <button class="a-action" id="aGoMap"></button>
 <p class="a-disclaimer"></p></div>
 <div class="a-plot"><canvas id="aCanvas"></canvas><div class="a-map-info mapLegend"></div><div class="a-map-btn">${['plus','minus','view'].map((s,i)=>`<button data-zoom="${i}">${icon(s)}</button>`).join('')}</div></div>`;
 const canvas=$('aCanvas'),g=canvas.getContext('2d'),result=$('aResult'),fields=[];
 let status=()=>tr('正在规划步行路线…','Finding a walking route…'),exploring=false;
 // Translate in place to preserve the search query, cursor and map viewport.
 function labels(){
  if(plan)$('aSequence').innerHTML=sequence.map((n,i)=>`<span title="${displayName(n)}">${i+1} · ${compactName(n)}</span>`).join('');
  else{
   $('aSwap').ariaLabel=tr('交换起终点','Swap start and destination');
   for(const label of fields)label()
  }
  $('aGoMap').innerHTML=(plan?tr('确认出发','Start'):tr('进入三维','Enter 3D'))+icon('arrow');
  slot.querySelector('.a-disclaimer').textContent=(plan?tr('图中位置与距离来自校园模型。','Distances are based on the campus model.'):
   tr('模拟路线。点选地标可更换终点，支持拖动和缩放。','Simulated route. Pick a landmark to change your destination. Drag or zoom to explore.'))+
   (plan?.role==='fresh'&&!plan.meal?tr('入住后任选一个食堂。',' Choose a dining hall after moving in.'):'');
  canvas.ariaLabel=tr('东校区步行路线图','East Campus walking route');
  slot.querySelector('.a-map-info').innerHTML=tr('<i></i>校界<i></i>家属区分界','<i></i>Campus<i></i>Housing');
  const actions=tr(['放大','缩小','查看全程'],['Zoom in','Zoom out','Fit route']);
  slot.querySelectorAll('[data-zoom]').forEach((button,i)=>button.ariaLabel=actions[i]);
  result.textContent=status();
  draw()
 }
 function calculate(refit=true){
  trail=[];
  names=plan?sequence:[from,to];
  let length=0,valid=true;
  if(mesh)for(let i=1;i<names.length;i++){
   const [a,b]=names.slice(i-1,i+1).map(door);if(names[i]===names[i-1])continue;
   const route=mesh.route(a,b);
   if(!route.length){valid=false;break}
   trail.push([a,...route]);length+=pathLength(a,route)
  }
  if(mesh){
   const m=Math.round(length),minutes=Math.max(1,Math.round(length/1.82/60));
   status=()=>!valid?tr('暂未连通，请换一个起点','No route. Try another start.'):
    length?tr('约 '+m+' 米　步行 '+minutes+' 分钟','≈ '+m+' m · '+minutes+' min walk'):
    plan?tr('从这里进入校园','Start here'):tr('起点和终点相同','Start and destination are the same');
   result.textContent=status()
  }
  $('aGoMap').disabled=!!mesh&&!valid&&!plan;
  if(share){
   share.disabled=!mesh||!valid;
   if(save)save.disabled=printing||share.disabled||!length;
   bar.update(from,to)
  }
  if(refit)fit();else draw()
 }
 function extent(){
  const pts=[...names.map(door),...trail.flat()];
  const xs=pts.map(p=>p[0]),zs=pts.map(p=>p[1]);
  const cx=(min(...xs)+max(...xs))*.5,cz=(min(...zs)+max(...zs))*.5;
  // Leave a neighbourhood around a single stop. On a short walk the
  // approach and the last turn should occupy a useful part of the map.
  const single=names.every(n=>n===names[0]);
  const dx=max(single?150:82,max(...xs)-min(...xs)),dz=max(single?125:72,max(...zs)-min(...zs));
  return {cx,cz,dx,dz}
 }
 function fit(){
  exploring=false;
  const bounds=extent();cx=bounds.cx;cz=bounds.cz;
  zoom=clamp(min((w-min(134,w*.48))/bounds.dx,(h-min(112,h*.54))/bounds.dz),.12,4.2);draw()
 }
 function draw(){
  if(w&&h)boxes=render(g,{w,h,cx,cz,zoom,dpr})
 }
 // Print a fresh, fitted view independent of the current zoom. The same path,
 // labels and collision-free label placement are used on paper and on screen.
 function render(g,{w,h,cx,cz,zoom,dpr,left=0,top=0,paper=false}){
  if(!w||!h)return;
  const X=x=>w*.5+(x-cx)*zoom,Z=z=>h*.5+(z-cz)*zoom;
  g.setTransform(dpr,0,0,dpr,left,top);g.fillStyle='#e0ead6';g.fillRect(0,0,w,h);
  g.lineCap='round';g.lineJoin='round';
  const line=(pts,width,color)=>{
   g.beginPath();g.lineWidth=width;g.strokeStyle=color;
   pts.forEach(([x,y],i)=>i?g.lineTo(X(x),Z(y)):g.moveTo(X(x),Z(y)));g.stroke()
  };
  const rect=([x,z,e,f],color,o=0)=>{g.fillStyle=color;g.fillRect(X(x)+o,Z(z)+o,(e-x)*zoom,(f-z)*zoom)};
  for(const p of sketch.parks)rect(p,'#bcd9ad');
  line(sketch.river,10*zoom,'#a0cccf');
  for(const [kind,width,pts] of sketch.ways)line(pts,max(1,(width+(kind==='road'?2:0))*zoom),kind==='street'?'#b8c4be':kind==='lane'?'#efede3':'#fffdf5');
  for(const box of sketch.buildings){rect(box,'#bdc1ac',2);rect(box,['#c99b84','#c7846e','#abb6ad','#d1b78e'][box[4]]||'#d4b290')}
  g.save();g.translate(X(0),Z(0));g.scale(zoom,zoom);
  drawSports(g,sketch.courts,zoom);drawSoutheast(g,zoom);
  drawBoundary(g,sketch,zoom);g.restore();
  trail.forEach((t,i)=>{line(t,8,'#fffdf4');line(t,4.5,['#128259','#336aa2','#aa5637'][i])});
  // Screen-space segments match the white 8 px stroke, regardless of
  // zoom or device pixel ratio. Avoid joining separate legs implicitly.
  const segments=[];
  for(const leg of trail){
   const p=leg.map(([x,z])=>[X(x),Z(z)]);
   for(let i=1;i<p.length;i++)segments.push([p[i-1],p[i]])
  }
  const circle=(x,z,size,color)=>{g.fillStyle=color;g.beginPath();g.arc(x,z,size,0,Math.PI*2);g.fill()};
  const labels=[],markers=[];
  const compact=w<336||h<275;
  const font=picked=>(picked?(compact?'bold 12':'bold 13'):'12')+'px "Microsoft YaHei UI", sans-serif';
  const primary=new Set(names),stops=Array.from(primary,n=>pins.find(a=>a[0]===n));
  const ordered=[...stops,...pins.filter(a=>!primary.has(a[0])).sort((a,b)=>a[5]-b[5])];
  // Reserve all stops before placing any text, including stops drawn later.
  const legend=isEnglish()?[98,h-25,176,32]:[87,h-25,154,32];
  const boxes=paper?[[25,27,24,44],[w-66,21,126,38]]:[[w-34,h-78,48,136],legend,[25,27,24,44]];
  for(const [,,,x,z] of stops)boxes.push([X(x),Z(z),14,14]);
  g.textAlign='center';g.textBaseline='middle';
  for(const [name,mx,mz,ax,az,level] of ordered){
   const picked=primary.has(name);
   if(!picked&&(level>1&&zoom<(paper?1.08:1.8)||level===1&&zoom<(paper?.52:.65)))continue;
   const x=X(picked?ax:mx),z=Z(picked?az:mz);
   if(x<0||x>w||z<0||z>h)continue;
   const prefix=paper&&picked?(name===names[0]?tr('起 · ','Start · '):tr('终 · ','End · ')):'';
   const title=prefix+(picked?compactName(name):tr(name,shortEnglishName(name)));
   g.font=font(picked);
   const width=g.measureText(title).width+(compact?12:14),height=picked?(compact?22:26):21;
   const blocked=(x,z)=>boxes.some(([u,v,a,b])=>abs(x-u)<(a+width)/2+3&&abs(z-v)<(b+height)/2+3);
   const color=picked?(name===names[0]?'#096747':name===names[names.length-1]?'#ac4830':'#275485'):'#485e52';
   if(picked)markers.push([x,z,color]);
   let pos,best=Infinity,fallback;
   // Side labels still identify a door on a vertical leg. Only a
   // selected stop can use the fallback when all clear slots are full.
   const side=width/2+12;
   const offsets=picked?[0,34,-34,side,-side,84,-84,114,-114]:[0,side,-side];
   function consider(u,v){
    const distance=hypot(u-x,v-z);
    if(distance>=best||blocked(u,v))return;
    if(segments.some(([a,b])=>crosses(u,v,width/2+5,height/2+5,a,b))){
     if(picked&&(!fallback||distance<fallback[2]))fallback=[u,v,distance];
     return
    }
    pos=[u,v];best=distance
   }
   for(const dy of picked?[-26,26,0,-40,40,-57,57,-86,86]:[0,18,-18]){
    if(abs(dy)>=best)continue;
    const v=z+dy;
    if(v<height/2+3||v>h-height/2-3)continue;
    for(const dx of offsets)consider(clamp(x+dx,width/2+3,w-width/2-3),v);
    if(best<=(picked?26:0))break
   }
   // A very small screen can put several registration stops in the
   // same corner. Probe the remaining nearby space for those stops only.
   if(picked&&!pos){
    const r=width*.5+3,t=height*.5+3;
    for(let v=max(t,z-140);v<=min(h-t,z+140);v+=6)
     for(let u=max(r,x-152);u<=min(w-r,x+152);u+=7)consider(u,v)
   }
   pos??=fallback;
   if(!pos)continue;
   const [u,v]=pos;boxes.push([u,v,width,height,name]);
   labels.push({title,u,v,width,height,picked,color});
   if(picked||abs(u-x)>width*.5||abs(v-z)>height*.5){
    g.strokeStyle=picked?color:'#426256a8';g.lineWidth=picked?1.4:1;
    g.beginPath();g.moveTo(x,z);g.lineTo(u,v);g.stroke()
   }
  }
  // Leaders sit below the text. Render all stop dots last so no
  // subsequent label or leader can paint over their white rings.
  for(const {title,u,v,width,height,picked,color} of labels){
   g.font=font(picked);
   g.fillStyle=picked?color:'#fffdf4eb';g.beginPath();roundedBox(g,u-width/2,v-height/2,width,height,7);g.fill();
   g.fillStyle=picked?'#fff':color;g.fillText(title,u,v+1)
  }
  for(const [x,z,color] of markers){circle(x,z,7,'#fff');circle(x,z,4.5,color)}
  g.fillStyle='#244d3d';g.font='bold 14px sans-serif';g.fillText('N',25,17);
  g.beginPath();g.moveTo(25,29);g.lineTo(18,45);g.lineTo(25,41);g.lineTo(32,45);g.fill();
  if(paper){
   const distance=[200,100,50,25,10,5].find(d=>zoom*d<77)||5;
   const x=w-distance*zoom-15;
   g.fillStyle='#fffdf4ec';g.beginPath();roundedBox(g,x-46,9,w-x+37,23,6);g.fill();
   g.fillStyle=g.strokeStyle='#244d3d';g.font='bold 11px sans-serif';g.fillText(distance+' m',x-23,21);
   g.lineWidth=1.6;g.beginPath();g.moveTo(x,18);g.lineTo(x,23);g.lineTo(w-15,23);g.lineTo(w-15,18);g.stroke()
  }
  return boxes
 }
 function fullRoute(){
  const {cx,cz,dx,dz}=extent(),w=448,h=2*Math.round(clamp(w*dz/dx,360,634)/2);
  const zoom=min((w-120)/dx,(h-110)/dz,4.2);
  return {
   from,to,summary:result.textContent,height:h*2.5,
   draw:(g,left,top)=>render(g,{w,h,cx,cz,zoom,dpr:2.5,left,top,paper:true})
  }
 }
 function resize(){
  w=canvas.clientWidth;h=canvas.clientHeight;dpr=min(devicePixelRatio,2);
  canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
  if(exploring)draw();else fit()
 }
 const observer=new ResizeObserver(resize);observer.observe(canvas);resize();
 function magnify(f,x=w/2,y=h/2){
  exploring=true;
  const before=zoom;zoom=clamp(zoom*f,.12,19);
  cx+=(x-w/2)*(1/before-1/zoom);cz+=(y-h/2)*(1/before-1/zoom);draw()
 }
 slot.querySelectorAll('[data-zoom]').forEach((button,i)=>button.onclick=()=>i===2?fit():magnify(i===0?1.4:1/1.4));
 canvas.onwheel=e=>{e.preventDefault();magnify(Math.exp(clamp(-e.deltaY*.002,-.32,.32)),e.offsetX,e.offsetY)};
 const touches=new Map();
 const pinch=()=>{const [p,q]=touches.values();return hypot(p[0]-q[0],p[1]-q[1])};
 canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId);touches.set(e.pointerId,[e.offsetX,e.offsetY]);
  pan=touches.size===1?[e.offsetX,e.offsetY]:null
 };
 canvas.onpointermove=e=>{
  const p=touches.get(e.pointerId);if(!p)return;
  const prev=touches.size===2?pinch():0;
  exploring=true;
  touches.set(e.pointerId,[e.offsetX,e.offsetY]);
  if(prev>1)magnify(pinch()/prev);
  else {cx=clamp(cx-(e.offsetX-p[0])/zoom,-570,370);cz=clamp(cz-(e.offsetY-p[1])/zoom,-770,480);draw()}
 };
 canvas.onpointerup=e=>{
  touches.delete(e.pointerId);
  if(!plan&&pan&&hypot(pan[0]-e.offsetX,pan[1]-e.offsetY)<6){
   const hit=boxes.find(([x,y,u,v,name])=>name&&abs(x-e.offsetX)<u/2+4&&abs(y-e.offsetY)<v/2+4);
   if(hit)select(focused,hit[4])
  }
  pan=null
 };
 canvas.onpointercancel=canvas.onlostpointercapture=e=>{touches.delete(e.pointerId);pan=null};
 function showField(field,name){
  const full=tr(name==='月迹'?'月迹 · 老水塔':name,englishName(name));
  field.value=full.length>18?compactName(name):full;
  field.title=full
 }
 function select(key,name){
  if(key==='from')from=name;else to=name;
  freeRoute.from=from;freeRoute.to=to;
  showField($('aFrom'),from);showField($('aTo'),to);focused='to';calculate()
 }
 if(!plan){
  for(const [id,key] of [['aFrom','from'],['aTo','to']]){
   const field=$(id),list=$(id+'List');let found=[],index=-1,editing=false;
   const current=()=>key==='from'?from:to;
   const close=()=>{editing=false;showField(field,current());list.hidden=true;field.setAttribute('aria-expanded','false');field.removeAttribute('aria-activedescendant')};
   const empty=()=>tr('试试楼名或拼音','Try a name or pinyin');
   fields.push(()=>{
    field.ariaLabel=key==='from'?tr('路线起点','Starting point'):tr('路线终点','Destination');
    field.placeholder=tr('楼名、拼音或简称','Name, pinyin or initials');
    if(!editing)showField(field,current());
    if(list.hidden===false){
     if(!editing)field.select();
     if(!found.length)list.textContent=empty();
     else found.forEach(({name},i)=>list.children[i].textContent=searchTitle(name))
    }
   });
   const highlight=idx=>{
    index=idx;[...list.children].forEach((b,i)=>b.setAttribute('aria-selected',String(i===idx)));
    const option=list.children[idx];
    if(option){option.scrollIntoView({block:'nearest'});field.setAttribute('aria-activedescendant',option.id)}
   };
   const pick=(i,touch=false)=>{
    if(found[i])select(key,found[i].name);
    close();
    if(touch||globalThis.matchMedia?.('(pointer:coarse)')?.matches)field.blur();
    else field.select()
   };
   const search=q=>{
    // On focus Enter confirms the displayed stop, even when it isn't a gate.
    found=q?matches(rows,q):[current(),...campus.gates,...campus.dorms.map(d=>d[0]),...campus.meals,...pins.map(p=>p[0])].filter((n,i,a)=>i===a.indexOf(n)).map(name=>({name}));
    list.textContent='';list.hidden=false;field.setAttribute('aria-expanded','true');
    field.removeAttribute('aria-activedescendant');
    if(!found.length){list.textContent=empty();index=-1;return}
    found.forEach(({name},i)=>{
     const b=document.createElement('button');b.type='button';b.setAttribute('role','option');b.tabIndex=-1;b.id=id+'-opt-'+i;b.textContent=searchTitle(name);
     // WebKit can send a compatibility mousedown after pointerdown.
     // Prevent both focus changes so blur cannot hide the button before click.
     b.onmousedown=b.onpointerdown=e=>e.preventDefault();
     b.onclick=e=>pick(i,e.pointerType==='touch');list.append(b)
    });
    highlight(0)
   };
   const open=()=>{focused=key;field.select();search('')};
   field.onfocus=open;
   field.onclick=()=>{if(list.hidden)open()};
   field.oninput=()=>{focused=key;editing=true;search(field.value)};
   field.onblur=close;
   field.onkeydown=e=>{
    if(e.isComposing||e.keyCode===229)return;
    if(e.key==='Escape'&&!list.hidden){
     e.preventDefault();close();field.select();focused='to';return
    }
    if(list.hidden&&(e.key==='ArrowDown'||e.key==='ArrowUp'))open();
    if(list.hidden)return;
    if(found.length&&['ArrowDown','ArrowUp','Enter'].includes(e.key)){
     e.preventDefault();if(e.key==='Enter')pick(index);
     else highlight((index+(e.key==='ArrowDown'?1:-1)+found.length)%found.length)
    }
   }
  }
  $('aSwap').onclick=()=>{const old=from;from=to;select('to',old)}
  if(share)share.onclick=()=>copyLink(share,routeURL(location.origin,from,to))
  if(save)save.onclick=async()=>{
   if(printing||save.disabled)return;
   save.disabled=printing=true;
   const route=routeURL(location.origin,from,to);
   try{
    const {openCard}=await import('./postcard.mjs');
    if(dead||route!==routeURL(location.origin,from,to))return;
    const start=tr(from,englishName(from)),end=tr(to,englishName(to));
    openCard(null,{url:route,route:fullRoute(),label:start+' → '+end,name:tr('东校区-'+from+'到'+to,'East Campus - '+start+' to '+end)+'.png'})
   }catch{
    if(!dead){
     status=()=>tr('未能生成路线图，请复制路线链接','Map export failed. Copy the route link instead.');
     result.textContent=status()
    }
   }finally{
    printing=false;save.disabled=share.disabled||!trail.length
   }
  }
 }
 $('aGoMap').onclick=()=>launch(from,to);
 pinchButtons([canvas],slot.querySelectorAll('.a-map-btn button,#aSwap'));
 labels();calculate();
 const off=onLanguage(labels);
 loadPaths().then(m=>{if(dead)return;mesh=m;calculate(!exploring)}).catch(()=>{
  if(dead)return;
  status=()=>tr('在三维场景内继续规划路线','Continue planning in 3D');
  result.textContent=status()
 });
 return ()=>{dead=true;off();observer.disconnect();bar?.close()}
}
