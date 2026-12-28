// Two minutes in four seasons. These are exterior camera rails, not paths
// for pedestrians. All metres here are site coordinates. Low rails follow
// the terrain while aerial heights are absolute.
const reel=(place,light,sky,ev,a,b)=>({place,light,sky,ev,a,b});
export const reels=[
 reel('春 · 主楼晨光',5,[0,389,0],-.13,
  [-165,83,493,-210,13,283,52],[-200,52,438,-221,13,311,47]),
 reel('春 · 老水塔',5,[0,557,0],-.06,
  [-92.1,2.17,294.66,-109,10.55,270,56],[-99.12,2.14,290.27,-109,10.73,270,62]),
 reel('春 · 谷仓',5,[0,652,0],-.07,
  [-98.2,27,253.9,-109,3.4,229,52],[-126.8,23.1,251,-109,4.6,229,57]),
 reel('夏 · 图书馆',0,[1,642,0],-.09,
  [44,29,48,5,12,-72,50],[13,12,28,0,13,-62,54]),
 reel('夏 · 旗台',0,[1,759,0],-.06,
  [-33.8,12.5,243,-21.75,15.75,229.3,44],[-25.45,17.54,239.8,-22.42,15.19,229.9,46]),
 reel('夏 · 国际学院',4,[1,941,0],-.04,
  [184,3.12,252.45,203,7,268,58],[202.49,1.91,252.8,206,7.75,268,60]),
 reel('秋 · 西门林荫道',7,[2,899,0],-.06,
  [-476.56,2.1,122.6,-422,5.48,122,54],[-452.85,2.27,122.47,-393,6.8,122,52]),
 reel('秋 · 老图书馆',7,[2,963,0],-.05,
  [-218.66,27,224,-270,10,191.4,46],[-222.6,16.3,175.31,-270,9,192,49]),
 reel('秋 · 工学院',7,[2,1015,0],-.06,
  [20,23,10,-83,14,-23,44],[-2.76,14,8.44,-91,13.08,-30,48]),
 reel('冬 · 公三门前路',6,[3,745,3],-.02,
  [70.38,1.73,41.2,70.16,2.78,0,55],[70.35,2.83,19.1,71,3.75,-18.4,57]),
 reel('冬 · 奥运体育馆',6,[3,1000,3],.03,
  [-67.2,57.8,75.5,42.3,12.92,165.42,50],[-65.3,36.8,137.83,33.42,14.57,165.42,59]),
 reel('冬 · 灯火',8,[3,1190,0],.15,
  [-153.65,65.3,24.2,15.6,9,5.23,48],[-89.4,51.2,56.6,14.4,8.97,-9.86,52])
];
export const reelSeconds=10,cinemaDuration=reels.length*reelSeconds;
export function cinemaFrame(seconds,nav){
 const time=((seconds%cinemaDuration)+cinemaDuration)%cinemaDuration;
 const k=Math.floor(time/reelSeconds),clip=reels[k],t=time/reelSeconds-k;
 const u=.66*t+.34*t*t*(3-2*t);
 const pose=clip.a.map((v,i)=>v+(clip.b[i]-v)*u);
 if(clip.a[1]<8){
  const dx=clip.b[0]-clip.a[0],dz=clip.b[2]-clip.a[2],d=Math.hypot(dx,dz)||1;
  for(let i=-4;i<=4;i++)pose[1]+=(5-Math.abs(i))/25*nav.height(pose[0]+dx*i*.18/d,pose[2]+dz*i*.18/d)
 }
 return {k,pose,light:clip.light,settings:clip.sky,ev:clip.ev,phase:t}
}

// One bounded copy of the outgoing frame, shared by every dissolve. The
// incoming shot uses the existing renderer, not a second campus or GPU.
export function dissolve(view,compact){
 const canvas=document.createElement('canvas');
 canvas.id='cinemaFrame';canvas.setAttribute('aria-hidden','true');
 const context=canvas.getContext('2d',{alpha:false});
 let stored=false,animation=null;
 function capture(){
  if(!context)return;
  const scale=Math.min(1,Math.sqrt((compact?460800:1440000)/(view.width*view.height)));
  const w=Math.max(1,Math.round(view.width*scale)),h=Math.max(1,Math.round(view.height*scale));
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  try{
   context.drawImage(view,0,0,w,h);
   stored=true
  }catch{stored=false}
 }
 function show(){
  if(!stored)return;
  stored=false;
  animation?.cancel();
  if(!canvas.isConnected)document.body.append(canvas);
  animation=canvas.animate([{opacity:1},{opacity:1,offset:.08},{opacity:0}],
   {duration:1020,easing:'ease-in-out'});
  animation.onfinish=()=>canvas.remove()
 }
 function dispose(){
  animation?.cancel();canvas.remove();canvas.width=canvas.height=1
 }
 return {capture,show,dispose}
}
