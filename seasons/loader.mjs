import {isEnglish} from './locale.mjs';
import {englishUI} from './chromeLocale.mjs';

const loader=document.getElementById('loader');
const bar=document.getElementById('progress');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const school=document.getElementById('school');
const icon=document.getElementById('emblem');
const fill=bar.querySelector('.fill'),digits=bar.querySelector('.digits');
let fillMotion,numberMotion,from=0,target=0;

// The progress fill and the number travel on the same compositor timeline.
// Resume from the displayed value if a download finishes ahead of schedule.
export function advance(percent,duration=240,asset){
  // Other startup requests can still report progress after one has failed.
  if(bar.hidden||loader.classList.contains('graphicsLost'))return;
  if(asset)document.getElementById('status').textContent='正在加载'+asset;
  if(percent<=target)return;
  const elapsed=fillMotion?.effect.getComputedTiming().progress??1;
  from=Math.floor(from+(target-from)*elapsed);
  target=percent;
  bar.setAttribute('aria-valuenow',String(target));
  fillMotion?.cancel();
  numberMotion?.cancel();
  const timing={duration:reduced.matches?0:duration,fill:'forwards'};
  const reveal=n=>'inset(0 '+(100-n)+'% 0 0 round 3px)';
  fillMotion=fill.animate({clipPath:[reveal(from),reveal(target)]},timing);
  const number=n=>'translateY('+(-n*100)+'%)';
  numberMotion=digits.animate({transform:[number(from),number(target)]},
    {...timing,easing:'steps('+(target-from)+',end)'});
}

// The SVG owns its clock. Neither progress updates nor preview restarts
// seek it. All shape and mask tracks share one cycle, including visibility.
function startEmblem(vortex){
  icon.innerHTML=vortex;
  const svg=icon.firstElementChild;
  svg.pauseAnimations();
  const poses=4,secondsPerPose=1.2,transitionShare=.13;
  for(const track of svg.querySelectorAll('[keyTimes]')){
    track.setAttribute('dur',poses*secondsPerPose+'s');
    if(track.getAttribute('calcMode')!=='spline')continue;
    const keys=track.getAttribute('keyTimes').split(';').map(Number);
    if(reduced.matches){
      // Keep only the four resting shapes. Skip rotation and morphing.
      const values=track.getAttribute('values').split(';');
      const stops=Array.from({length:poses+1},(_,i)=>i/poses);
      track.setAttribute('values',stops.map(t=>values[keys.findLastIndex(k=>k<=t)]).join(';'));
      track.setAttribute('calcMode','discrete');
      track.removeAttribute('keySplines');
      track.setAttribute('keyTimes',stops.join(';'));
      continue;
    }
    const times=keys.map(value=>{
      const phase=value*poses;
      if(Number.isInteger(phase))return value;
      const middle=Math.floor(phase)+.5;
      return (middle+(phase-middle)*transitionShare)/poses;
    });
    track.setAttribute('keyTimes',times.join(';'));
  }
  svg.setCurrentTime(0);
  svg.unpauseAnimations();
}

// The map and welcome pages used to download the full (780 kB) animation
// even when it stayed behind a full-screen poster for the entire session.
// Keep a small, static wheat ear if the decorative chunk is late or absent.
function emblem(compact){
  const wheat='<svg viewBox="0 0 48 48" width="48" height="48" aria-hidden="true">'+
    '<path d="M24 1Q15 12 24 18Q33 12 24 1M10 9Q10 22 22 23Q22 13 10 9M38 9Q38 22 26 23Q26 13 38 9M9 19Q9 32 22 33Q22 23 9 19M39 19Q39 32 26 33Q26 23 39 19M10 29Q12 41 22 42Q22 33 10 29M38 29Q36 41 26 42Q26 33 38 29"/>'+
    '<path stroke="white" stroke-width="2" stroke-linecap="round" d="M24 16V46"/></svg>';
  icon.innerHTML=wheat;
  if(compact||loader.inert||reduced.matches)return;
  try{if(navigator.connection?.saveData)return}catch{}
  const pending=icon.firstElementChild;
  import('./vortex-d1.svg?raw').then(({default:source})=>{
    if(icon.firstElementChild!==pending||icon.hidden||loader.hidden||loader.inert||bar.hidden||
       loader.classList.contains('opening')||loader.classList.contains('graphicsLost'))return;
    try{startEmblem(source)}
    catch{icon.replaceChildren(pending)}
  },()=>{/* Leave the static icon in place. */})
}

export function startLoader(compact=false){
  emblem(compact);
  digits.textContent=Array.from({length:101},(_,i)=>i+'%').join('\n');
  advance(5);
}

// Demonstrate a complete load without importing either scene renderer.
export function previewLoader(){
  document.body.replaceChildren(loader);
  const stages=[
    [21,850,'基础材质'],[37,850,'树叶与地表纹理'],[52,900,'校园建筑'],
    [68,900,'校园道路与广场'],[79,950,'校园树木'],[90,850,'环境光照与标牌'],
    [100,450,'校园场景']
  ];
  let step=0;
  function next(){
    if(step===stages.length){
      from=target=step=0;
      fillMotion.cancel();
      numberMotion.cancel();
      fillMotion=numberMotion=null;
    }
    const [percent,ms,asset]=stages[step++];
    advance(percent,ms,asset);
    setTimeout(next,ms+(percent===100?250:0));
  }
  next();
}

function dispose(){
  for(const animation of school.getAnimations({subtree:true}))animation.cancel();
  icon.replaceChildren();
  fillMotion=numberMotion=null;
}

export async function hideLoader(onHidden){
  if(bar.hidden||loader.classList.contains('graphicsLost'))return;
  advance(100,140);
  // The render loop has already painted the first frame behind both leaves.
  // Only wait for the covers, never for the looping wheat or progress indicator.
  loader.classList.add('opening');
  const folds=[...loader.querySelectorAll('.cover')].flatMap(leaf=>leaf.getAnimations());
  await Promise.allSettled(folds.map(animation=>animation.finished));
  if(!loader.classList.contains('opening'))return; // Device loss has restored the cover.
  loader.hidden=true;
  dispose();
  onHidden();
}

export function fail(error,message){
  if(loader.classList.contains('graphicsLost'))return;
  loader.classList.remove('opening');
  dispose();
  loader.hidden=false;
  icon.hidden=bar.hidden=true;
  const reason=navigator.onLine
    ? message||error?.message||'请开启浏览器图形加速后重试。'
    : '网络已断开，请恢复连接后重试。';
  // Developer details stay in the console even for unrecognised loader errors.
  document.getElementById('status').textContent=isEnglish()&&/[\u3400-\u9fff]/.test(englishUI(reason))
    ? '校园资源加载失败，请重新加载。' : reason;
  document.getElementById('retry').hidden=false;
  document.getElementById('recoverMap').hidden=false;
  const fallback=document.getElementById('fallback');
  if(fallback)fallback.hidden=false;
  console.error(error);
}
