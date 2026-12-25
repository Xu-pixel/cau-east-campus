// Match videoSite / north: these dimensions are in the original block grid.
// Only navigation and camera paths use final survey metres.
import {DX,DZ,SX,SZ} from './survey.mjs';
import {followWalk,walkLook} from './marketPlan.mjs';

export const portico={x:-72.578,door:-172.605,toe:-170.12,half:2.36,steps:4,rise:.137,tread:.34,base:.042};
export const ramp41={l:-85.467,r:-84.084,n:-240.342,bend:-237.046,toe:-229.477,base:.04,rise:.561,
 tread:.325,steps:4};
export const turnstile={west:-52.80,middle:-51.672,east:-50.04,z:-186.06};
export const lawnEdge={x:-56.389,n:-167.48,s:-142.829,r:2.454,y:.116};
export function gateWalkHeight(x,z){
 if(x< -109||x> -60||z< -265||z> -151)return;
 const u=DX(x),v=DZ(z),p=portico,r=ramp41,g=lawnEdge;
 if(v<=p.toe&&v>=p.door&&Math.abs(u-p.x)<=p.half)
  return p.base+p.rise*Math.min(p.steps,1+Math.floor((p.toe-v)/p.tread));
 if(v<=r.toe&&v>=r.n&&u>=r.l){
  if(u<=r.r)return r.base+r.rise*Math.min(1,(r.toe-v)/(r.toe-r.bend));
  if(v<=r.bend&&u<r.r+r.tread*r.steps)
   return r.base+r.rise*(r.steps-Math.floor((u-r.r)/r.tread))/r.steps
 }
 if(u>=-97.105&&u<=g.x&&v>=g.n&&v<=g.s){
  const a=Math.max(0,u-g.x+g.r),b=Math.max(0,g.n+g.r-v,v-g.s+g.r);
  if(a*a+b*b<=g.r*g.r)return g.y
 }
}

// The outward walk takes the open side of the readers, then the narrow
// path between the west gate pillar and the separator facing the road.
const reader=(turnstile.middle+turnstile.east)/2;
const entrance=[reader,-181],lawn=[-54.74,-151.34],walk=[-82.42,-221.24];
const lampPost=[-84.36,-215.21],board=[-84.64,-224.53],corner=[-56.98,-168.23];
const porticoView=[-65.41,-162.06],apron=[portico.x,-171.64];
// Walk to the paved threshold on the campus side of the residential fence.
export const waterEntrance=[portico.x,-169.63];
const lane=[-54.28,-197],gate=[-82.25,-244.77],outside=[-82.71,-270.02];
const path=[
 [-35.33,-43.68],[-35.33,-78.48],[-35.33,-99.06],[-36.67,-109.61],[-39.44,-110.52],
 [-39.44,-119.63],[-40.03,-120.34],[-45.51,-120.34],[-45.51,-133.71],
 [-49.8,-138.99],[-56.26,-139.24],[-58.11,-141.58],[-55.52,-143.28],
 lawn,[-55.28,-163.79],corner,[-57.18,-169.1],[-55.67,-171.43],[-53.28,-173.63],[reader,-178.86],
 entrance,[reader,turnstile.z+2],[reader,turnstile.z-2],[reader,-191.88],
 lane,[-68.75,-200.03],[-78.5,-213],[-80.58,-214.79],[-81.61,-214.94],walk,
 [-82.12,-232],[-81.45,-238.63],gate,[-82.8,-250.23],[-82.82,-256.81],
 [-82.82,-264.37],[-82.82,-268.11],outside
];
const site=([x,z])=>[SX(x),SZ(z)];
export const gateWalkRoute=path.map(site);
// The map label sits on the building. From the lawn look at its south door.
const gateDoor=site([portico.x,portico.door]),gateEye=site(porticoView);
export const waterForecourt=[...gateEye,Math.atan2(5.04-1.67,
 Math.hypot(gateDoor[0]-gateEye[0],gateDoor[1]-gateEye[1])),gateDoor];
// Pin markers sit on the features. Their landing coordinates remain in
// the clear, in the same local grid as layout.pins before fitData.
export const gateWalkPins=[
 ['水院草坪',-58.94,-151.91,...lawn,2],
 ['水院东侧闸机',turnstile.middle,turnstile.z,...entrance,2],
 ['家属区步道',...board,...walk,2]
];
const view=(name,eye,look,h,fov=62)=>{
 const [x,z]=site(eye),[u,v]=site(look);
 return [name,null,[x,1.67,z,u,h,v,fov]]
};
export const gateWalkViews=[
 view('图书馆西侧 · 漫步至北门',path[0],[-34.27,-72.58],3.57,63),
 view('水院草坪 · 院训与实验楼',lawn,[-58.94,-151.91],1.13,68),
 view('水院南门 · 弧形雨棚',porticoView,[portico.x,portico.door],5.04,68),
 view('水院东侧 · 穿过闸机',entrance,[reader,turnstile.z],1.41,70),
 view('家属区步道 · 41 号楼坡道',walk,board,1.54,66),
 view('北门 · 沿石柱走到街边',gate,[-83.87,-266.89],2.72,60)
];
const r=ramp41,middle=-84.887;
const rampExit=[-81.45,-238.63];
const along=(a,b)=>path.slice(path.indexOf(a),path.indexOf(b)+1);
const lines=[
 gateWalkRoute,
 [...along(lawn,corner),[-58.35,-169.53],[-67.69,-169.61],[-71.85,-169.51],[portico.x,-170.01],apron].map(site),
 [porticoView,[-70.13,-166.05],waterEntrance,apron].map(site),
 along(entrance,lane).map(site),
 [walk,[-82.78,-226.34],[middle,r.toe+1],[middle,r.toe],[middle,r.bend],[middle,rampExit[1]],rampExit].map(site),
 along(gate,outside).map(site)
];
export const gateWalkTargets=lines.map(line=>line.at(-1));
export const gateWalkCourse=(nav,p,goal)=>followWalk(lines,nav,p,goal);

export function gateWalkTitle(x,z){
 if(x> -34||x< -107||z> -44||z< -294)return;
 const u=DX(x),v=DZ(z);
 if(v> -112&&u> -40&&u< -31)return '图书馆西侧';
 if(v< -143&&v> -167.5&&u> -97.2&&u< -53.5)return '水院草坪';
 if(v<= -167.5&&v>= -173&&u> -79&&u< -66)return '水院南门';
 if(v< -173&&v> -192&&u> -55.4&&u< -49.43)return '水院东侧闸机';
 if(v>= -226&&v< -213&&u> -85&&u< -80.6)return '家属区步道';
 if(v< -226&&v>= -244&&u> -86&&u< -80.6)return '41 号楼东侧';
 if(v< -244&&v> -267.4&&u> -84.2&&u< -81.35)return '北门步行通道';
 if(v<= -267.4&&u> -85&&u< -77)return '北门 · 石板房南路'
}
export function gateWalkGaze(path,p){
 if(!path.length)return;
 const [x,z]=p,u=DX(x),v=DZ(z),{yaw,glance,fade}=walkLook(path,p,5.12);
 const focus=([l,n],pitch,weight)=>{
  const a=SX(l),b=SZ(n),dot=Math.cos(Math.atan2(a-x,z-b)-yaw);
  return glance(a,b,pitch,weight*Math.min(1,Math.max(0,(dot+.59)/.55)))
 };
 if(v> -90&&u> -40)return focus([-29.92,-72.35],.25,.67*fade(v,-78,-56,7));
 if(v> -110&&u> -40)return focus([-29.78,-99.2],.17,.7*fade(v,-106,-90,5));
 if(v> -145&&v< -128&&u< -44)return focus([-100.38,-155.45],.195,.73*fade(u,-65,-44,5)*fade(v,-145,-128,4));
 if(v<= -145&&v> -160&&u> -60)return focus([-58.94,-151.91],-.088,.95*fade(v,-159,-145,5));
 if(v<= -160&&v> -173&&u< -53){
  const w=fade(v,-173,-160,4.8);
  return focus([portico.x,portico.door],.204,.96*w)
 }
 if(v< -176&&v> -192)return [yaw,.056-.139*fade(v,-192,-176,5)];
 if(v< -194&&v> -212)return focus([-90.1,-225.4],.252,.69*fade(v,-212,-194,6));
 if(v< -212&&v> -219)return focus(lampPost,.093,.66*fade(v,-219,-212,2.7));
 if(v<= -219&&v> -227)return focus(board,.027,.71*fade(v,-227,-219,3.2));
 if(v<= -227&&v> -241&&u> -83.59)return focus([-84.95,-235.9],-.056,.74*fade(v,-241,-227,5)*fade(u,-83.59,-78,1.5));
 if(v< -249&&v> -257)return focus([-84.55,-253.1],.049,.59*fade(v,-257,-249,3));
 if(v< -257&&v> -267)return focus([-84.12,-267],.243,.63*fade(v,-267,-257,3.5));
 return [yaw,.049]
}
