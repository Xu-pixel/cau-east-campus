import vortex from './vortex-d1.svg?raw';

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
  if(loader.classList.contains('graphicsLost'))return;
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
function startEmblem(){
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

export function startLoader(){
  startEmblem();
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
  if(loader.classList.contains('graphicsLost'))return;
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
  document.getElementById('status').textContent=navigator.onLine
    ? message||error.message||'请开启浏览器图形加速后重试。'
    : '网络已断开，请恢复连接后重试。';
  document.getElementById('retry').hidden=false;
  document.getElementById('recoverMap').hidden=false;
  const fallback=document.getElementById('fallback');
  if(fallback)fallback.hidden=false;
  console.error(error);
}
