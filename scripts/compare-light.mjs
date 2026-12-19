// Generate a self-contained comparison from matching offline captures.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {dirname,resolve} from 'node:path';
import {clock,months,weathers} from '../seasons/daylight.mjs';

const nature=process.argv[5]==='nature';
const snow=process.argv[5]==='snow';
const title=snow?'厚雪与灯位':nature?'风与雪':'光影';
const initial=snow?64:44;
const shots=snow?[
 ['70.3_1077_3','灯位','雪径东望'],
 ['70.3_728_3','步道','雪径东望'],
 ['70.1_748_0','夏日','花园东望'],
 ['69.3_671_3','绿篱','水畔园路'],
 ['58.3_768_3','花坛','水渠草坪'],
 ['60.3_841_3','午后','水畔花园'],
 ['42.3_668_3','路缘','工院南路'],
 ['42.3_1018_3','路灯','工院南路'],
 ['2.3_1020_3','广场','中轴西望'],
 ['67.3_920_3','树下','银杏近枝'],
 ['3.3_1090_3','雪夜','图书馆前']
]:nature?[
 ['67.2_505_0','扇叶','银杏近枝'],
 ['68.0_588_0','叶脉','水畔树荫'],
 ['58.1_542_0','夏草','水渠草坪'],
 ['42.2_447_0','远冠','工院南路'],
 ['60.2_408_0','晨风','水畔花园'],
 ['42.3_668_3','松雪','工院南路'],
 ['58.3_768_3','雪层','水渠草坪'],
 ['69.3_671_3','冬枝','水畔园路'],
 ['42.3_1018_3','灯影','工院南路'],
 ['2.3_1020_3','雪暮','中轴西望'],
 ['67.3_920_3','落尽','银杏近枝']
]:[
 ['1.2_383_0','初曙','图书馆广场'],
 ['60.2_408_0','水镜','水畔花园'],
 ['42.2_447_0','金叶','工院南路'],
 ['58.1_555_0','草木','水渠草坪'],
 ['42.0_1072_0','林间','工院南路'],
 ['2.1_1125_0','余晖','中轴西望'],
 ['2.2_1096_0','晚霞','中轴西望'],
 ['8.2_1106_0','入夜','盾徽广场'],
 ['3.3_1090_3','雪夜','图书馆前'],
 ['52.3_1245_0','灯下','男生楼西南侧'],
 ['66.2_388_0','阶前','体育馆北侧']
];
const [old='before',current='after',dest='artifacts/校园光影·同机位对照.html']=process.argv.slice(2);
if(![old,current].every(k=>/^[\w-]+$/.test(k))||old===current)throw Error('Choose two separate capture labels.');
const dir=resolve('artifacts/checks');
function picture(label,id){
 const bytes=readFileSync(resolve(dir,label,id+'.jpg'));
 return 'data:image/jpeg;base64,'+bytes.toString('base64')
}
const captures=shots.map(([id,tag,name])=>{
 const [place,weather]=id.split('.');
 const [season,minutes,sky]=weather.split('_').map(Number);
 return {place,tag,name,time:clock(minutes),season:months[season],sky:weathers[sky],
  before:picture(old,id),after:picture(current,id)}
});
const html=`<!doctype html>
<html lang="zh-CN"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>东校区 · ${title}对照</title>
<style>
*{box-sizing:border-box}
:root{color-scheme:dark;--gold:#f3d098;--pale:#f6f2e9;--text:#aeb5bc}
body{margin:0;background:#101316;color:var(--pale);font:14px/1.55 "Segoe UI","Microsoft YaHei",sans-serif;font-variant-numeric:tabular-nums}
main{margin:auto;width:min(95vw,1600px,max(740px,calc((100svh - 226px)*16/9)));padding:20px 0}
header,section,footer,.tools,header>div,.tabs,.modes,.tags{display:flex;align-items:center}
header,section,footer{justify-content:space-between;gap:10px}
header{padding-bottom:14px}header>div{gap:13px}
h1,h2,p{margin:0;font-size:inherit;font-weight:500}
h1{letter-spacing:.14em;font-size:17px}
header p,footer,p,small{color:var(--text);font-size:12px}
header p{letter-spacing:.08em}
h2{font-size:20px;letter-spacing:.08em;line-height:1.5}
svg{color:var(--gold);display:block}
button{color:inherit;background:none;border:none;font:inherit;cursor:pointer;touch-action:manipulation;padding:0}
button:focus-visible,.stage:focus-within{outline:2px solid var(--gold);outline-offset:3px}
button:hover{color:white;background:#ffffff0c}
figure{margin:0;position:relative;overflow:hidden;border-radius:12px;isolation:isolate;aspect-ratio:16/9;background:#090d12;--pos:${initial}%;user-select:none;-webkit-user-select:none}
figure img{position:absolute;inset:0;object-fit:cover;width:100%;height:100%;pointer-events:none}
#old{clip-path:inset(0 calc(100% - var(--pos)) 0 0)}
.tags{position:absolute;top:17px;left:18px;right:18px;justify-content:space-between}
.tags span{padding:5px 12px;border-radius:7px;background:#101319ad;font-size:12px;color:white;letter-spacing:.09em;backdrop-filter:blur(12px)}
#split{position:absolute;top:0;bottom:0;width:2px;left:var(--pos);transform:translateX(-50%);background:#fff9e8;box-shadow:0 0 5px #1212126b}
#split b{font:21px/1.3 Arial;position:absolute;top:50%;transform:translate(-48%,-50%);background:#101319ba;border:2px solid #fff9e8;display:grid;place-items:center;width:41px;height:41px;border-radius:50%}
#slider{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:ew-resize;touch-action:pan-y}
figure input[type=range]{appearance:none}figure input::-webkit-slider-thumb{appearance:none;width:1px;height:100%}
section{padding:14px 0}#meta{display:flex;align-items:baseline;gap:14px}#detail{color:var(--gold);letter-spacing:.065em}
.tools{gap:10px}
.modes{background:#090c0f;padding:3px;border:1px solid #ffffff17;border-radius:20px}
.modes button{font-size:13px;padding:4px 15px;color:#c3c8cc;border-radius:18px}
.modes button[aria-pressed=true]{background:#e7dfcf;color:#282521}
.tools>button{border:1px solid #ffffff32;width:34px;height:34px;font:22px/1.1 Georgia;border-radius:50%}
.tabs{overflow-x:auto;gap:9px;padding:4px;margin:-4px;scrollbar-width:thin;scroll-snap-type:x proximity}
.tabs button{position:relative;flex:1;min-width:85px;aspect-ratio:1.92;border-radius:7px;overflow:hidden;scroll-snap-align:start;background:#20252b;box-shadow:inset 0 0 0 1px #ffffff15}
.tabs img{width:100%;height:100%;object-fit:cover;opacity:.73;display:block}
.tabs button:hover img,.tabs button[aria-pressed=true] img{opacity:1}
.tabs button[aria-pressed=true]{outline:2px solid var(--gold);outline-offset:1px}
.tabs span{position:absolute;inset:auto 0 0 0;text-align:left;font-size:12px;color:#fff;padding:12px 8px 4px;background:linear-gradient(transparent,#080d13cd);letter-spacing:.12em}
footer{padding:12px 0 0}footer small{color:#a4aeb7}
@media(max-width:770px){main{width:94vw}section{align-items:start;flex-wrap:wrap}#meta{flex-wrap:wrap;gap:4px 14px}h2{font-size:17px}.tools{width:100%;justify-content:space-between}.tabs button{min-width:104px}header p{display:none}footer{flex-wrap:wrap}#split b{width:31px;height:31px;font-size:17px}.tags{top:8px;left:8px;right:8px}.tags span{padding:3px 8px;font-size:11px}}
</style></head>
<body><main>
<header><div><svg aria-hidden="true" viewBox="0 0 36 28" width="34" height="28" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M2 19h32m-28 4h24m-18 4h11M8 19a10 10 0 1 1 20 0M18 1v4M6 6l3 3m21-3-3 3M2 13l4 1m28-1-4 1"/></svg>
<h1>东校区 · ${title}对照</h1></div><p>同一机位　同一时刻　1600 × 900</p></header>
<figure class="stage" id="stage">
<img id="current" alt="优化版"><img id="old" alt="原版">
<div class="tags"><span id="beforeTag">原版</span><span id="afterTag">优化版</span></div>
<div id="split"><b>↔</b></div>
<input aria-label="原版画面占比" id="slider" type="range" min="0" max="100" step="1" value="${initial}">
</figure>
<section><div id="meta" aria-live="polite"><h2 id="scene"></h2><p id="detail"></p></div>
<div class="tools"><button id="prev" aria-label="上一组">‹</button>
<div class="modes"><button data-pos="100">原版</button><button data-pos="50">拖动对照</button><button data-pos="0">优化版</button></div>
<button id="next" aria-label="下一组">›</button></div></section>
<nav id="gallery" class="tabs" aria-label="选择光影机位"></nav>
<footer><span>拖动画面切换版本，点选下方缩略图更换机位。</span><small id="count"></small></footer>
</main>
<script>
const frames=${JSON.stringify(captures)};
const by=id=>document.getElementById(id);
const slider=by('slider'),modes=[...document.querySelectorAll('[data-pos]')],gallery=by('gallery');
let active=0;
function split(p){
 slider.value=p;
 slider.setAttribute('aria-valuetext','原版 '+p+'%，优化版 '+(100-p)+'%');
 by('stage').style.setProperty('--pos',p+'%');
 by('split').hidden=p===0||p===100;
 by('beforeTag').style.visibility=p<14?'hidden':'visible';
 by('afterTag').style.visibility=p>86?'hidden':'visible';
 for(const b of modes)b.setAttribute('aria-pressed',+b.dataset.pos===(p===100||p===0?p:50));
}
function choose(i){
 active=(i+frames.length)%frames.length;
 const f=frames[active];
 by('scene').textContent=f.name;
 by('detail').textContent=f.season+'　'+f.time+'　'+f.sky;
 by('count').textContent=String(active+1).padStart(2,'0')+' / '+frames.length+'　·　漫游机位 '+String(f.place).padStart(2,'0');
 by('old').src=f.before;by('current').src=f.after;
 Array.from(gallery.children).forEach((b,j)=>b.setAttribute('aria-pressed',active===j));
 const b=gallery.children[active];
 gallery.scrollLeft=Math.max(0,b.offsetLeft-gallery.offsetLeft-(gallery.clientWidth-b.clientWidth)/2);
}
frames.forEach((f,i)=>{
 const b=document.createElement('button'),img=new Image(),label=document.createElement('span');
 img.alt='';img.src=f.after;label.textContent=f.tag;
 b.title=f.name+' · '+f.season+' '+f.time;
 b.setAttribute('aria-label',b.title);b.append(img,label);b.onclick=()=>choose(i);gallery.append(b)
});
by('prev').onclick=()=>choose(active-1);
by('next').onclick=()=>choose(active+1);
for(const b of modes)b.onclick=()=>split(+b.dataset.pos);
slider.oninput=()=>split(+slider.value);
window.addEventListener('keydown',e=>{
 if(e.target===slider||e.altKey||e.metaKey||e.ctrlKey)return;
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();choose(active+(e.key==='ArrowLeft'?-1:1))}
});
choose(0);split(${initial});
</script></body></html>`;
mkdirSync(dirname(dest),{recursive:true});
writeFileSync(dest,html);
console.log(dest,shots.length,'views');
