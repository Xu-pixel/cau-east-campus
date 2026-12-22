// Final site metres. Align the tower with the east end of the teaching hall
// and the court with the north garden paths, not the offset text in the PDF.
import {altitude} from './relief.mjs';
const {PI,sin,cos,hypot,abs,min,max,atan2}=Math;
export const garden={x:-109,court:229,tower:270,radius:11.35,half:1.28,segments:56,
 floor:.052,deck:3.72,top:5.23,steps:22,run:7.7};
const {x,court:z,tower,radius:r,half,segments,floor,deck,top,run}=garden;
const mouth=(r+half)*cos(2*PI/segments);
export const railWidth=(r+half)*sin(2*PI/segments);
const head=x+mouth+1.06,foot=head+run;
export const stair={head,foot,join:x+mouth,begin:z+mouth,end:tower-3.62};
export const stairEntry=[foot+.62,z];
export const ringPoint=a=>[x+r*cos(a),z+r*sin(a)];
export const bridgeLevel=b=>deck+(top-deck)*min(1,max(0,(b-stair.begin)/(stair.end-stair.begin)));
const margin=.235,limit=railWidth-margin;
// Two walkable levels share X/Z. An upper location is tagged only while
// climbing or walking upstairs. Map clicks and ordinary A* stay on the ground.
const upstairs=(u,v)=>Object.assign([u,v],{deck:true});
export function galleryLevel(u,v){
 const dx=u-x,dz=v-z;
 if(abs(dz)<=limit&&u>=stair.join-.4&&u<=foot)
  return deck-(deck-floor)*max(0,(u-head)/run);
 if(abs(dx)<=limit&&v>=stair.begin-.4&&v<=stair.end-.52)return bridgeLevel(v);
 if(abs(hypot(dx,dz)-r)<=half-margin)return deck
}

export function galleryStep(p,du,dv){
 const [a,b]=p;
 if(!p.deck){
  // The ground collider leaves a small lip in front of the first riser.
  // A diagonal approach can first stop on that lip outside the rail gap.
  if(du>=0||a<foot-.2||a+du>=foot||abs(b+dv-z)>limit)return false;
  p.deck=true
 }
 // The only open edge is the bottom riser. Keep movement tangential at
 // the curved parapets, including when running diagonally into the rails.
 const move=(u,v)=>{
  if(a>head&&u>=foot&&abs(v-z)<=limit){p[0]=u;p[1]=v;delete p.deck;return true}
  if(galleryLevel(u,v)===undefined)return false;
  p[0]=u;p[1]=v;return true
 };
 if(move(a+du,b+dv))return true;
 const d=hypot(a-x,b-z);
 if(abs(d-r)<=half-margin+.001){
  const k=min(r+half-margin-.0001,max(r-half+margin+.0001,hypot(a+du-x,b+dv-z)));
  const t=atan2(b+dv-z,a+du-x);
  if(move(x+k*cos(t),z+k*sin(t)))return true
 }
 if(!move(a+du,b))move(a,b+dv);
 return true
}

// Follow chords that stay inside the balustrades. Walk along the stair
// centreline and only change floors at its foot, never across the courtyard.
function nearestArc([u,v]){
 if(u>=stair.join-.4&&abs(v-z)<=limit)return {a:0,spur:[[min(head,u),z]]};
 if(v>=stair.begin-.4&&abs(u-x)<=limit)return {a:PI/2,spur:[[x,v]]};
 return {a:atan2(v-z,u-x),spur:[]}
}
function across(a,b){
 if(a[0]>=head&&b[0]>=head)return [b];
 if(a[1]>=stair.begin&&b[1]>=stair.begin)return [b];
 const start=nearestArc(a),end=nearestArc(b),sweep=atan2(sin(end.a-start.a),cos(end.a-start.a));
 const n=Math.ceil(abs(sweep)/.235),path=[...start.spur,ringPoint(start.a)];
 for(let i=1;i<=n;i++)path.push(ringPoint(start.a+sweep*i/n));
 return [...path,...end.spur,b].filter(([u,v],i,list)=>!i||hypot(u-list[i-1][0],v-list[i-1][1])>.05)
}
export function galleryRoute(a,b,ground){
 if(a.deck&&b.deck)return across(a,b);
 const bottom=[foot-.1,z];
 if(b.deck){
  const path=ground(a,stairEntry);
  return path.length?[...path,bottom,...across(bottom,b)]:[]
 }
 const rest=ground(stairEntry,b);
 return rest.length?[...across(a,bottom),stairEntry,...rest]:[]
}

const overlook=upstairs(x,stair.begin+6.25);
export const gardenViews=[
 ['一教北侧 · 老水塔',null,[-97.8,1.67,290.35,x,10.28,tower,64]],
 ['月迹 · 水塔拱门',null,[-108.64,1.67,280.85,x,3.43,tower+2.65,67]],
 ['牡丹花径',null,[-90.64,1.67,284.49,x+2.74,4.23,tower,58]],
 ['林下连廊',null,[-102.67,1.67,256.24,x-1.9,2.67,z+2.1,58]],
 ['谷仓环廊',null,[-103.94,1.67,248.18,x-.45,3.39,z+1.4,62]],
 ['谷仓庭院',null,[-103.74,1.67,233.96,x+1.8,1.76,z+5.48,75]],
 ['环廊东梯',null,[foot+4.44,1.67,z+.15,x,3.92,z,61]],
 ['环廊上望水塔',null,[x+4.05,deck+1.67,z+10.61,x,9.55,tower-1,57]],
 ['空中步道望谷仓',null,[x,bridgeLevel(257)+1.67,257,x,2.99,z+1.23,58]],
 ['谷仓树下',null,[-108.15,1.67,231.35,x-1.4,2.17,z-6.25,72]],
 ['一教北花园全景',[-43.83,54.45,280.82,x-2,2.59,248.42,47],[-102.67,1.67,256.24,x-1.9,2.67,z+2.1,58]]
];
const gate=[-104,245.95],mail=[-103.74,233.96];
export const gardenTargets=[overlook,gate,gate,mail,mail,stairEntry,overlook,overlook,gate,stairEntry,mail];
export function gardenPose(i){
 const [u,y,v]=gardenViews[i][2];
 return y>deck?upstairs(u,v):[u,v]
}

export function courtLevelAt(u,v){
 if(abs(u-x)>16||abs(v-z)>16)return;
 const d=hypot(u-x,v-z);
 if(d<8.52)return floor;
 if(d<8.82)return floor+.106;
 if(d<13.2)return floor+.212;
 if(d<15)return floor+.212*(15-d)/1.8
}
// Space at the tower follows the video into the garden. Enter the ring
// at ground level first, then use the east stairs. A map destination or a
// walk started elsewhere remains a normal point-to-point trip.
export function gardenCourse(nav,p,goal){
 const origin=gardenPose(0);
 if(p.deck||!goal.deck||hypot(p[0]-origin[0],p[1]-origin[1])>1.25)return;
 const result=[];
 let start=p;
 for(const stop of [[-102.67,275.91],[-103.72,256.6],gate,[-104.87,238.49],goal]){
  const leg=nav.route(start,stop);
  if(!leg.length||hypot(leg.at(-1)[0]-stop[0],leg.at(-1)[1]-stop[1])>.12)return;
  result.push(...leg);
  start=stop
 }
 return result
}

// Double-clicking a visible tread or the deck should not silently send
// someone downstairs. A visitor below the bridge still picks the ground.
export function galleryPick(p,eye,ray){
 const entry=p[0]>=foot&&p[0]<foot+8&&abs(p[1]-z)<railWidth+2&&ray.x<0;
 if(!p.deck&&!entry)return;
 for(let t=.09;t<56;t+=.078){
  const u=eye.x+t*ray.x,v=eye.z+t*ray.z,y=galleryLevel(u,v);
  if(y===undefined)continue;
  const delta=eye.y+t*ray.y-altitude(u,v)-y;
  if(delta<-.12)break;
  if(delta<=0)return upstairs(u,v)
 }
}

export function gardenGaze(path,p){
 const [u,v]=p,[a,b]=path[0];
 const smooth=q=>{const t=min(1,max(0,q));return t*t*(3-2*t)};
 if(p.deck){
  if(u>=head-.25)return [a<u?-PI/2:PI/2,a<u?.32:-.42];
  if(v>stair.begin-.15)return b>=v?[PI,.297]:[0,-.105];
  const [c,d]=path[1]||[a,b];
  return [atan2(a-u+(c-a)*.67,v-b+(b-d)*.67),-.093]
 }
 // Turn into the staircase while still walking past the stringer.
 if(path.at(-1).deck&&v>z-1&&v<z+3.85&&u>foot-6){
  const t=smooth((u-foot+6)/6);
  return [PI*(.5-t),.031+.205*t]
 }
 if(abs(v-z)<2&&u>foot&&a<=foot+.63)return [-PI/2,.186];
 if(v>=z+7&&v<z+12&&u<x+6.5&&b<=v+.5)return [atan2(x+2.63-u,v-z-5.75),.007];
 if(v>z+9&&b<v&&u>x-2&&u<x+14){
  // Let the tower recede before the path passes its wall. At the lane
  // the line of sight is already beneath the bridge, towards the silo.
  const t=smooth((v-tower-1.1)/7.45);
  const door=atan2(x+1.3-u,max(3.61,v-tower-.8));
  return [atan2(x-u,v-z)*(1-t)+door*t,.073+.163*t+.065*smooth((v-280)/9)]
 }
 return null
}

export function drawGarden(g){
 const {court}=garden,tau=2*PI;
 const disk=(u,v,r,color)=>{g.fillStyle=color;g.beginPath();g.arc(u,v,r,0,tau);g.fill()};
 const strip=(a,b,w,d,c)=>{g.fillStyle=c;g.fillRect(a,b,w,d)};
 disk(x,tower,7.48,'#e8dfcc');
 disk(x,court,14.3,'#eae3d4');
 disk(x,court,garden.radius+garden.half,'#778f85');
 disk(x,court,garden.radius-garden.half,'#eae3d4');
 disk(x,court,8.45,'#dbb79a');
 strip(x-1.25,stair.begin-.4,2.5,stair.end-stair.begin+.4,'#93735b');
 strip(stair.join-.34,court-1.3,stair.foot-stair.join+.34,2.6,'#778f85');
 disk(x,court+5.37,1.96,'#8b8174');
 disk(x,tower,4.16,'#a76146')
}
