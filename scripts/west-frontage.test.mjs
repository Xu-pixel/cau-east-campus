import {test} from 'bun:test';
import assert from 'node:assert/strict';
import {K} from '../grade/site.mjs';
import {grounds} from '../grade/grounds.mjs';
import {SX,SZ} from '../grade/survey.mjs';
import {altitude} from '../grade/relief.mjs';
import {navigation} from '../grade/nav.mjs';
import {westWalkViews} from '../grade/westWalkViews.mjs';
import {withRideParking} from '../seasons/rideCourse.mjs';
import {releaseLayout} from './release-layout.mjs';

// 直接使用总图中的尺寸和楼号。只收集单栋组的垂直墙片，省去整校网格、
// 铺地和树木。立面跟随楼体锚点抬高，文字随它自己所在位置抬高。
const blocks=[],skip=()=>{};
let current;
grounds({
 K,engineeringFootprint:[],map:[],info:[],snowSupports:[],R:(a,b)=>(a+b)/2,tone:c=>c,
 block:skip,box:skip,tube:skip,post:skip,flat:skip,front:skip,tree:skip,
 halo:skip,planting:skip,vacantBed:skip,
 group(name){
  current=null;
  if(!name.startsWith('25 校园/单栋@'))return;
  const [x,z]=name.split('@')[1].split(',').map(Number);
  current={x,z,level:altitude(x,z),faces:[],labels:[]};
  blocks.push(current)
 },
 face(c,k,...points){
  if(!current||points.length!==4)return;
  const [a,b]=points;
  if(a[1]!==b[1])return;
  const dir=a[0]===b[0]?a[2]>b[2]?'e':'w':a[0]<b[0]?'s':'n';
  const p=points.map(([x,y,z])=>local(dir,x,y+current.level,z));
  if(p.some(q=>Math.abs(q.depth-p[0].depth)>.0001))return;
  const us=p.map(q=>q.u),ys=p.map(q=>q.y);
  current.faces.push({dir,k,l:Math.min(...us),r:Math.max(...us),
   low:Math.min(...ys),high:Math.max(...ys),depth:p[0].depth})
 },
 sign(text,x,y,z,w,h,dir,color,style){
  if(!current||style!=='housing'&&style!=='gable')return;
  const [axis,v]=dir==='s'||dir==='n'?[SX,x]:[SZ,z];
  current.labels.push({dir,text,w:axis(v+w/2)-axis(v-w/2),h,style,
   ...local(dir,x,y+altitude(SX(x),SZ(z)),z)})
 }
});
function local(dir,x,y,z){
 const across=dir==='s'||dir==='n',out=dir==='s'||dir==='e'?1:-1;
 return {u:across?SX(x):SZ(z),y,depth:out*(across?SZ(z):SX(x))}
}

test('西区住宅楼梯窗不遮楼号，保留四向楼牌及四栋专用沿街面',()=>{
 const numbers=[];
 for(const {faces,labels} of blocks){
  const primary=labels.filter(p=>p.style==='housing');
  const no=parseInt(primary.map(p=>p.text).join(''));
  if(!(no>=9&&no<=30))continue;
  numbers.push(no);
  assert.deepEqual(new Set(labels.map(p=>p.dir)),new Set('senw'));
  const frontage=[9,10,11,15].includes(no)?'n':primary[0].dir;
  const heads=faces.filter(q=>q.k===K.grille);
  assert(heads.length&&heads.every(q=>q.dir===frontage),no+' 号楼屋面百叶朝向');
  for(const p of labels){
   const side=faces.filter(q=>q.dir===p.dir);
   for(const i of [-.45,0,.45])for(const j of [-.45,0,.45]){
    const u=p.u+p.w*i,y=p.y+p.h*j;
    const hits=side.filter(q=>u>=q.l&&u<=q.r&&y>=q.low&&y<=q.high).map(q=>q.depth-p.depth);
    assert(hits.some(d=>d<-.003&&d>-.4),no+' 号楼牌面缺少支撑 '+p.dir);
    assert(!hits.some(d=>d>.001&&d<1.75),no+' 号楼牌面受遮挡 '+p.dir)
   }
  }
 }
 assert.deepEqual(numbers.sort((a,b)=>a-b),Array.from({length:22},(_,i)=>i+9))
});

test('金工楼西南两翼遮阳板避开门厅和共墙，首层保持净高',()=>{
 for(const [l,r,s,dir,floors] of [[-463,-419,366,'n',7],[-453,-411,387,'s',5]]){
  const {faces,level}=blocks.find(b=>b.x===SX((l+r)/2)&&b.z===SZ(s));
  const wall=faces.find(q=>q.k===K.city&&q.dir===dir);
  const top=faces.find(q=>q.k===K.grille);
  assert.equal(top.dir,dir);
  const center=(top.l+top.r)/2;
  const shades=faces.filter(q=>q.dir===dir&&q.k===K.stone&&q.r-q.l>5&&
   q.depth-wall.depth>.38&&q.low-level>2.85&&q.high<=wall.high&&q.high-q.low<.2);
  assert.equal(shades.length,2*floors);
  for(const q of shades)assert(q.l>=center+3||q.r<=center-3);
  const back=dir==='s'?'n':'s';
  assert(!faces.some(q=>q.dir===back&&q.k===K.glass))
 }
});

test('两翼门前的石板路接入原人行道，保留两侧草地和建筑碰撞',()=>{
 const nav=navigation(withRideParking(releaseLayout)),{surface,plants}=releaseLayout;
 for(const [name,dir,wall,walk] of [['高翼北门',-1,SZ(312),312.56],['低翼南门',1,SZ(387),410.1]]){
  const [,[cx,,cz,x]]=westWalkViews.find(([title])=>title===name);
  const door=[x,wall+dir*.64];
  assert(!nav.open(x,wall-dir*.1),name+' 穿墙');
  for(const u of [-1.4,0,1.4]){
   const from=[x+u,walk],to=[x+u,door[1]];
   assert(nav.clear(from,to,.37)&&nav.clear(to,from,.37),name+' 步道中断');
   let h=nav.height(...from);
   const n=Math.ceil(Math.abs(walk-to[1])/.04);
   for(let j=0;j<=n;j++){
    const p=[x+u,walk+(to[1]-walk)*j/n];
    assert([K.pave,K.stone].includes(surface.material(...p)),name+' 缺少铺装 '+p);
    const y=nav.height(...p);
    assert(Math.abs(y-h)<.025,name+' 铺装接缝高差 '+p);h=y
   }
  }
  for(const side of [-1,1]){
   assert(nav.open(x+side*3.45,wall+dir*1.32,.37),name+' 门前未放宽');
   const lawn=[x+side*2.42,wall+dir*4.12];
   assert(!nav.open(...lawn)&&surface.material(...lawn)===-1,name+' 占用侧边草地')
  }
  for(const [u,v] of plants)if((v-wall)*(v-walk)<0)
   assert(Math.abs(u-x)>2.2,name+' 步道穿过树干');
  const p=[cx,cz];
  for(const target of [door,[cx,cz]]){
   for(const next of nav.route(p,target)){
    const dx=next[0]-p[0],dz=next[1]-p[1];
    nav.move(p,dx,dz);
    assert(Math.hypot(p[0]-next[0],p[1]-next[1])<.015,name+' 转角受阻')
   }
   assert(Math.hypot(p[0]-target[0],p[1]-target[1])<.05,name+' 无法往返')
  }
 }
});

test('学源西侧的四个门厅只在内院加砖柱和窗框',()=>{
 for(const [l,r,s,dir] of [[-179,-96,124,'s'],[-186,-175,172,'e'],[-105,-94,172,'w'],[-174,-106,188,'n']]){
  const {faces}=blocks.find(b=>b.x===SX((l+r)/2)&&b.z===SZ(s));
  const front=faces.filter(q=>q.k===K.brick&&q.r-q.l>5);
  assert.equal(front.length,1);
  assert.equal(front[0].dir,dir)
 }
});

test('西线六个取景点可以原地落脚，自动散步往返全程有铺地',()=>{
 const nav=navigation(withRideParking(releaseLayout));
 const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
 assert.equal(westWalkViews.length,6);
 assert.equal(new Set(westWalkViews.map(([name])=>name)).size,6);
 for(const [name,eye,end] of westWalkViews){
  assert(eye.length===7&&eye.every(Number.isFinite),name+' 机位参数');
  assert(end.length===2&&end.every(Number.isFinite),name+' 终点坐标');
  const [x,y,z]=eye;
  const start=[x,z],p=nav.spawn(x,z);
  assert.deepEqual(p,start,name+' 机位被挪动');
  assert(Math.abs(y-nav.height(x,z)-1.67)<.02,name+' 眼高');
  for(const goal of [end,start]){
   assert(nav.open(...goal,.37),name+' 落脚点 '+goal);
   let length=0;
   for(const next of nav.route(p,goal)){
    const d=distance(p,next);
    if(d<.047)continue;
    assert(nav.clear(p,next,.34),name+' 受阻 '+p+' → '+next);
    const n=Math.ceil(d/.08),dx=(next[0]-p[0])/n,dz=(next[1]-p[1])/n;
    for(let i=0;i<n;i++){
     const h=nav.height(...p);
     nav.move(p,dx,dz);
     assert(Number.isFinite(releaseLayout.surface.sample(...p)),name+' 缺少铺地 '+p);
     assert(Math.abs(nav.height(...p)-h)<.18,name+' 高差 '+p)
    }
    assert(distance(p,next)<.01,name+' 未走到转角 '+next);
    length+=d
   }
   assert(length>=30&&length<=80,name+' 散步距离 '+length);
   assert(distance(p,goal)<.047,name+' 未到达 '+goal)
  }
 }
},15000);
