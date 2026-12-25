// Metres in the final survey. The bridge shares X/Z with the public
// footpath and the old gateway. Only an explicit upper pose has .deck.
import {altitude} from './relief.mjs';
import {followWalk,walkLook} from './marketPlan.mjs';
const {abs,hypot,min,max}=Math;
export const avenueBridge={
 east:-504.1,west:-541.7,z:116.5,half:1.8,stairHalf:1.4,
 floor:.04,deck:5.8,rise:.16,tread:.35,steps:12,landing:1.5,
 // The longer landing spans the portal. Both posts miss its centreline.
 south:125.4
};
const {east,west,z,half,stairHalf,floor,deck,rise,tread,steps,landing,south}=avenueBridge;
const arm=steps*tread,length=3*arm+2*landing,clearance=.29;
const rail=stairHalf-clearance;
export const avenueStairs=[];
for(const x of [east,west])for(const dir of [-1,1]){
 const head=x===east&&dir>0?south:z+dir*half;
 const foot=head+dir*length;
 avenueStairs.push({x,dir,foot,head,entry:[x,foot+dir*.75]})
}
const upper=(x,v)=>Object.assign([x,v],{deck:true});
const vertical=x=>abs(x-east)<=rail?east:abs(x-west)<=rail?west:undefined;
const band=(x,v)=>x>=west&&x<=east&&abs(v-z)<=half-clearance;
export const atAvenueDeck=p=>!!p.deck&&p[0]< -500;
// Only the sidewalk immediately in front of the existing opposite windows
// is paved there. Ground A* cannot cross the carriageway.
const farSide=p=>p[0]< -538&&p[0]> -544&&p[1]>94&&p[1]<140;
export const avenueTrip=(a,b)=>atAvenueDeck(a)||atAvenueDeck(b)||farSide(a)!==farSide(b);

export function avenueLevel(x,v){
 if(band(x,v))return deck;
 const end=vertical(x);
 if(end===undefined)return;
 const ramp=avenueStairs[(end===west?2:0)+(v>z?1:0)];
 const distance=ramp.dir*(ramp.foot-v);
 if(distance< -1e-8)return;
 if(distance>=length)return deck;
 // Interpolate only over the treads. Each rest remains level.
 const section=min(2,Math.floor(distance/(arm+landing)));
 return floor+rise*(section*steps+min(steps,max(0,distance-section*(arm+landing))/tread))
}

export function avenueStep(p,dx,dz){
 const [x,v]=p;
 if(x> -501||x< -544||v<98||v>142)return false;
 if(!p.deck){
  // Crossing a first riser enters the upper layer. Walking beneath the
  // span, or sidling past the stringer, has no effect on ground height.
  const start=avenueStairs.find(t=>t.dir*dz<0&&abs(x+dx-t.x)<=rail&&
   t.dir*(v-t.foot)>=-.2&&t.dir*(v+dz-t.foot)<0);
  if(!start)return false;
  p.deck=true
 }
 const move=(u,w)=>{
  if(avenueLevel(u,w)!==undefined){p[0]=u;p[1]=w;return true}
  if(!avenueStairs.some(t=>abs(u-t.x)<=rail&&abs(v-t.foot)<.21&&t.dir*(w-t.foot)>0))return false;
  p[0]=u;p[1]=w;delete p.deck;return true
 };
 if(!move(x+dx,v+dz)&&!move(x+dx,v))move(x,v+dz);
 return true
}

// The upper walk is the union of two straight stairs and one transverse
// span. Turn on the centreline to keep the visitor inside both parapets.
function across(a,b){
 const start=vertical(a[0]),finish=vertical(b[0]);
 if((start!==undefined&&start===finish)||(band(...a)&&band(...b)))return [b];
 const path=[];
 if(!band(...a))path.push(upper(start,z));
 if(!band(...b))path.push(upper(finish,z));
 path.push(b);
 return path
}
const lip=t=>upper(t.x,t.foot-.19*t.dir);
const dist=(a,b)=>hypot(a[0]-b[0],a[1]-b[1]);
export function avenueRoute(a,b,ground){
 if(atAvenueDeck(a)&&atAvenueDeck(b))return across(a,b);
 const access=p=>atAvenueDeck(p)?[null]:avenueStairs.filter(t=>(t.x===west)===farSide(p));
 const choices=[];
 for(const start of access(a))for(const end of access(b)){
  const first=start?lip(start):a,last=end?lip(end):b;
  const path=across(first,last);
  const score=(start?dist(a,start.entry):0)+(end?dist(b,end.entry):0)+
   path.reduce((sum,q,i)=>sum+dist(i?path[i-1]:first,q),0);
  choices.push({start,end,first,path,score})
 }
 for(const {start,end,first,path} of choices.sort((a,b)=>a.score-b.score)){
  const pre=start?ground(a,start.entry):[],post=end?ground(end.entry,b):[];
  if((start&&!pre.length&&dist(a,start.entry)>.12)||(end&&!post.length&&dist(b,end.entry)>.12))continue;
  return [...pre,...(start?[first]:[]),...path,...(end?[end.entry]:[]),...post]
 }
 return []
}

// A visitor descending from above can always reach the landing.
export function avenueBelow(x,v){
 if(avenueLevel(x,v)!==undefined)return upper(x,v)
}
// A map click between the pillars is for the gate at street level.
export function avenueMap(x,v){
 if(x>east+rail||x<west-rail||v<99||v>141.1)return;
 if(x>=east-rail&&v>z+half&&v<south)return;
 return avenueBelow(x,v)
}
export function avenuePick(p,eye,ray){
 if(!atAvenueDeck(p)&&!avenueStairs.some(t=>abs(p[0]-t.x)<3.8&&
  (p[1]-t.foot)*t.dir>=-.15&&(p[1]-t.foot)*t.dir<10&&ray.z*t.dir<0))return;
 for(let t=.1;t<55;t+=.074){
  const u=eye.x+t*ray.x,v=eye.z+t*ray.z,h=avenueLevel(u,v);
  if(h===undefined)continue;
  const d=eye.y+t*ray.y-altitude(u,v)-h;
  if(d<-.14)break;
  if(d<=0)return upper(u,v)
 }
}
export function drawAvenue(g){
 g.save();
 g.fillStyle='#778783';g.fillRect(west,z-half,east-west,2*half);
 for(const x of [east,west])g.fillRect(x-stairHalf,z-half,2*stairHalf,x===east?south-z+half:2*half);
 for(const t of avenueStairs){
  g.fillStyle='#97836c';g.fillRect(t.x-stairHalf,t.head,2*stairHalf,length*t.dir);
  g.fillStyle='#ded4bf';
  for(let i=0;i<3;i++)for(let j=0;j<steps;j+=2)
   g.fillRect(t.x-stairHalf,t.foot-t.dir*(i*(arm+landing)+j*tread),2*stairHalf,-t.dir*.12)
 }
 g.restore()
}
const view=upper(-522.7,116.48);
// The deck itself hides the portal from the middle of the span. At the
// east landing the camera can look over the rail directly at the lintel.
const overlook=upper(east+rail-.028,122.1);
const gateWalk=[-509.91,122.1],shopWalk=[-539.02,95.34];
const storefront=[
 [-507.881,177.28],[-507.863,151.37],[-508.31,145.63],[-507.465,130.64],[-507.465,115.41],
 [-507.935,97.69],[-507.41,92.02],[-507.606,70.71],[-507.56,11.62],[-507.601,-48.2],
 [-507.6,-104.9],[-507.239,-159.37],[-507.239,-190.12],[-507.794,-216.94],[-508.23,-231.04],
 [-507.173,-245.88],[-506.87,-259.17],[-505.24,-269.3]
];
export const avenueCourse=(nav,p,goal)=>followWalk([storefront],nav,p,goal);
// The pin marks the bridge, its destination is the south stair approach
// at ground level. This keeps ordinary map navigation out of traffic.
export const avenuePins=[
 ['学清路天桥',[-518.24,z],[east,144.42]],
 ['科贸楼',[-496.81,-108.6],[-507.6,-104.9]],
 ['同仁堂街角',[-496.8,-229.4],[-508.3,-243.4]],
 ['学清路公交站',[-508.72,208.1],[-505.19,195.2]]
];
export function avenueTitle(x,v){
 if(x> -500.36||x< -544||v< -281.7||v>313)return;
 if(x< -511&&v>94&&v<140)return '学清路天桥';
 if(x< -510.5)return;
 if(v>=118.6&&v<=125.3)return '西门';
 if(v>=95&&v<=145)return '学清路天桥';
 if(v>=189&&v<=220)return '学清路公交站';
 if(v<=-261)return '石板房南路口';
 if(v< -213&&v>=-248)return '同仁堂街角';
 if(v>=-187&&v<=-165)return '西北门';
 if(v>=-164&&v<=178)return '科贸楼';
 return '学清路'
}
export const avenueViews=[
 ['西门外 · 科贸楼',null,[-508.31,1.67,145.63,-500.61,2.91,141.68,70]],
 ['学清路 · 天桥南梯',null,[east,1.67,144.42,east,5.39,129.82,67]],
 ['天桥上看西门',null,[overlook[0],deck+1.67,overlook[1],-500.59,5.57,122.1,79]],
 ['学清路 · 天桥北梯',null,[east,1.67,95.88,-501.39,4.174,107.73,67]],
 ['科贸楼北段',null,[-507.6,1.67,-104.9,-500.6,2.64,-115.4,67]],
 ['同仁堂街角',null,[-508.3,1.67,-243.4,-500.49,3.63,-231.91,71]],
 ['石板房南路口',null,[-505.24,1.67,-269.3,-510.68,2.75,-286.5,66]],
 ['学清路 · 公交站',null,[-505.19,1.67,195.2,-507.5,2.58,209.35,66]],
 ['学清路对岸 · 沿街店铺',null,[shopWalk[0],1.67,shopWalk[1],-500.6,3.43,121.14,43]],
 ['西门 · 桥下通道',null,[gateWalk[0],1.67,gateWalk[1],-495.09,2.87,122.1,62]],
 ['学清路夜行 · 从西门到路口',null,[storefront[0][0],1.67,storefront[0][1],-500.63,3.112,141.68,64]]
];
export const avenueTargets=[view,view,avenueStairs[0].entry,view,
 [-504.78,-140.3],[-505.24,-269.3],[-508.3,-243.4],[-508.31,145.63],
 gateWalk,[-488.33,122.1],storefront.at(-1)];
export function avenuePose(i){
 const [x,y,v]=avenueViews[i][2];
 return y>deck?upper(x,v):[x,v]
}
export function avenueGaze(path,p){
 if(!path.length)return;
 const [x,v]=p,[u,w]=path[0];
 const stair=avenueStairs.find(t=>abs(t.x-x)<1.47&&t.dir*(v-t.head)>-.25&&t.dir*(v-t.foot)<2.6);
 if(stair)return [Math.atan2(u-x,v-w),(w-v)*stair.dir<0?.29:-.39];
 if(atAvenueDeck(p))return [Math.atan2(u-x,v-w),-.07];
 if(x> -510&&x< -505&&abs(v-w)>.01){
  const {yaw,glance}=walkLook(path,p,5.71);
  for(const [stop,u,pitch,turn] of [
   [145.13,-500.92,.172,.8],[122.1,-496.51,.239,.85],[104.02,-500.87,.163,.74],
   [76.52,-500.89,.282,.68],[-108.6,-500.86,.292,.69],[-176.36,-494.03,.151,.74],
   [-229.74,-500.93,.229,.873],[-277.19,-508.76,.122,.717]
  ]){
   const offset=(stop-v)*Math.sign(w-v);
   if(offset<=-3||offset>20)continue;
   const weight=turn*min(1,(offset+3)/6,(20-offset)/11);
   return glance(u,stop,pitch,weight)
  }
  return [yaw,.053]
 }
}
