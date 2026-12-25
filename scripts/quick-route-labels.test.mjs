// CPU-only check of the actual overview, baked routes and canvas calls.
import {test} from 'bun:test';
import assert from 'node:assert/strict';
import {showQuickMap} from '../seasons/quickAtlas.mjs';
import {loadPaths} from '../seasons/paths.mjs';
import {campus,localName} from '../seasons/campus.mjs';

const colors=['#128259','#336aa2','#aa5637'];
async function plot(w,h,from,to,plan){
 const lines=[],labels=[],stops=[];
 let points,rect;
 const g={
  setTransform(){lines.length=labels.length=stops.length=0},
  save(){},restore(){},translate(){},scale(){},fillRect(){},fill(){},
  beginPath(){points=[]},moveTo(x,y){points.push([x,y])},lineTo(x,y){points.push([x,y])},
  stroke(){if(this.lineWidth===4.5&&colors.includes(this.strokeStyle))lines.push(points)},
  arc(x,y,r){if(r===7)stops.push([x,y])},
  roundRect(x,y,w,h){rect=[x,y,x+w,y+h]},
  fillText(name){if(name!=='N')labels.push([name,...rect])},
  measureText(s){
   // CSS pixels. The control uses a full em for ideographs.
   const em=parseInt(this.font.replace('bold ',''));
   return {width:[...s].reduce((t,c)=>t+em*(c.charCodeAt(0)>128?1:.57),0)}
  }
 };
 const controls={'#aCanvas':{clientWidth:w,clientHeight:h,getContext:()=>g,addEventListener(){}}};
 const slot={querySelector:id=>controls[id]??(controls[id]={}),querySelectorAll:()=>[]};
 const globals={ResizeObserver:class{observe(){}disconnect(){}},devicePixelRatio:w<400?2:1};
 const saved=Object.getOwnPropertyDescriptors(globalThis);
 let close;
 try{
  Object.assign(globalThis,globals);
  close=showQuickMap(slot,plan,()=>{},{from,to})
 }finally{
  for(const k of Object.keys(globals)){
   if(saved[k])Object.defineProperty(globalThis,k,saved[k]);else delete globalThis[k]
  }
 }
 await loadPaths();
 close();
 return {lines,labels,stops}
}

async function verify(w,h,from,to,plan){
 const names=plan?[from,campus.checkIn,plan.dorm,plan.meal]:[from,to];
 const title=w+'×'+h+' '+names.join(' → ');
 const {lines,labels,stops}=await plot(w,h,from,to,plan);
 assert.equal(lines.length,names.length-1,title);
 assert.equal(stops.length,names.length,title);
 for(const name of names)assert(labels.some(([s])=>s===localName(name)),title+' missing '+name);
 for(const [x,y] of stops){
  assert(x>=7&&x<=w-7&&y>=7&&y<=h-7,title+' marker clipped');
  assert(!(x>w-63&&y>h-151)&&!(x<166&&y>h-48)&&!(x<38&&y<50),title+' marker under controls')
 }
 for(const [j,[name,l,t,r,b]] of labels.entries()){
  assert(l>=0&&t>=0&&r<=w&&b<=h,title+' clipped '+name);
  for(const [s,L,T,R,B] of labels.slice(j+1))
   assert(l>=R||r<=L||t>=B||b<=T,title+' '+name+' overlaps '+s);
  for(const [x,y] of stops)
   assert(x<=l-7||x>=r+7||y<=t-7||y>=b+7,title+' marker under '+name);
  // Sample independently of the layout's segment/box intersection code.
  // Reserve the full white border, including the outside of a bend.
  for(const route of lines)for(let k=1;k<route.length;k++){
   const [x,y]=route[k-1],[X,Y]=route[k];
   if(Math.max(x,X)<l-4||Math.min(x,X)>r+4||Math.max(y,Y)<t-4||Math.min(y,Y)>b+4)continue;
   const n=Math.ceil(Math.hypot(X-x,Y-y))||1;
   for(let i=0;i<=n;i++){
    const u=x+(X-x)*i/n,v=y+(Y-y)*i/n;
    if(u>l-4&&u<r+4&&v>t-4&&v<b+4)assert.fail(title+' route under '+name)
   }
  }
 }
 return stops
}

test('quick map keeps endpoints and the route visible at the northern gates',async()=>{
 for(const [w,h] of [[981,813],[354,453],[284,246]]){
  for(const [from,to] of [['北门','图书馆'],['北门','水院'],['东门','31号楼'],['北区家属院','水院'],
   ['北门','东门'],['41号楼','图书馆']])await verify(w,h,from,to)
 }
});

test('a short walk uses the available map without hiding the last turn',async()=>{
 const [[x,y],[X,Y]]=await verify(354,453,'42号楼','水院东侧闸机');
 assert(Math.hypot(X-x,Y-y)>70)
});

test('check-in, housing and meal labels remain clear on small maps',async()=>{
 for(const [w,h] of [[292,186],[284,246],[354,453],[981,813]]){
  for(const [spawn,dorm,meal] of [['东南门','三号公寓','公寓二食堂'],['北门','一号公寓','公寓一食堂'],
   ['西北门','二号公寓','风味餐厅'],['东门','三号公寓','公寓三食堂']]){
   await verify(w,h,spawn,meal,{role:'fresh',spawn,dorm,meal})
  }
 }
});
