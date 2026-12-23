// One teaching hall north garden. Paths use the same metric centrelines for
// the rendered paving, walking limits and the campus map.
import {siteTools} from './siteTools.mjs';
import {DX,DZ} from './survey.mjs';
import {series} from './treeForms.mjs';
import {garden} from './northGardenPlan.mjs';
import {waterTower} from './oldWaterTower.mjs';
import {granary} from './granary.mjs';
import {gardenBeds} from './gardenBeds.mjs';

const {PI,cos,sin,abs,sqrt,hypot}=Math,tau=2*PI;
const {x,court,tower,floor}=garden;
function gardenTools(api,layout){
 const s=siteTools(api,layout,'一教北花园');
 const {block,quad}=s;
 const polar=(u,v,r,h,a)=>[u+cos(a)*r,h,v+sin(a)*r];
 // Each profile runs from the foot up the outside, then in across the top.
 // Open sweeps allow the seats and stairs to interrupt a circular plinth.
 function band(c,k,u,v,r,y,t,h,n=56,from=0,to=tau){
  const at=(j,d,l)=>polar(u,v,d,l,from+j*(to-from)/n);
  for(let i=0;i<n;i++){
   const a=at(i,r,y),b=at(i+1,r,y),p=at(i,t,h),q=at(i+1,t,h);
   if(!t)quad(c,k,b,a,p);
   else if(!r)quad(c,k,a,p,q);
   else quad(c,k,b,a,p,q)
  }
 }
 // Inscribed strips keep the curved outline walkable from every side.
 function solid(u,v,r,n=8){
  for(let i=0;i<n;i++){
   const w=r/n,d=(i+.5)*w;
   block(u,v,2*sqrt(r*r-d*d),2*(i+1)*w)
  }
 }
 const walk=(width,points)=>layout.ways.push({kind:'walk',width,points:points.map(([a,b])=>[DX(a),DZ(b)])});
 return {...s,band,polar,solid,walk,tone:api.tone,info:(u,h,v,q)=>api.info.push([DX(u),h,DZ(v),q])}
}

function walks({K,walk,group,band,quad,flat,pad}){
 group('院路与塔前铺石',false);
 // Use a continuous strip with shared mitres instead of overlapping tiles
 // at the outside of a turn. Leave the existing cross street clear.
 function path(width,h,...line){
  walk(width,line);
  const normal=([a,b],[c,d])=>{const len=hypot(c-a,d-b);return [(b-d)/len,(c-a)/len]};
  let prev;
  for(let i=0;i<line.length;i++){
   const p=line[i],a=i&&normal(line[i-1],p),b=i+1<line.length&&normal(p,line[i+1]);
   const u=a||b,v=b||a,k=width*.5/(1+u[0]*v[0]+u[1]*v[1]);
   const edge=f=>[p[0]+f*k*(u[0]+v[0]),h,p[1]+f*k*(u[1]+v[1])];
   const pair=[edge(-1),edge(1)];
   if(prev)quad(0xcfc0a9,K.pave,prev[0],prev[1],pair[1],pair[0]);
   prev=pair
  }
 }
 walk(3.85,[[-113.25,307.5],[-111.89,304.12]]);
 path(3.85,.034,[-111.89,304.12],[-110.12,299.9],[-109.4,294.2],[-109.4,282.3],[-109.12,275]);
 path(3.6,.041,[-109.25,300],[-100.6,293.12],[-97.8,290.35],[-98.25,285.2],[-100.55,280.32],[-104.54,275.58]);
 path(2.9,.033,[-109.4,289.8],[-103.05,287.3],[-98.25,285.2],[-91.7,284.08],[-84,285.63],[-75.4,287],[-66.12,286.19],[-62.6,286.19]);
 path(3.1,.037,[-109.1,278.95],[-103.66,276.91],[-102.34,274.3],[-102.28,270.66],[-103.39,265.75]);
 path(2.75,.043,[-103,274.6],[-97.5,272.6],[-93.25,272.65],[-83.63,277.8]);
 path(2.9,.028,[-154,266.06],[-134.2,267.65],[-120.63,268.64],[-113.52,269.5]);
 // The grade drops below the lane. Connect its pavements without raising asphalt.
 walk(3.1,[[-103.39,266.3],[-103.74,257.88]]);
 path(3.8,.029,[-103.74,258.45],[-103.65,252.65],[-105.48,247.76],[-105.03,242.1]);
 path(3.26,.038,[x,258.5],[x,246.4],[x,241.06]);
 path(2.65,.039,[-104,255],[-97.55,251.31],[-93.6,245.9],[-89.75,238.9],[-88.04,231.25]);
 path(2.5,.036,[-112.8,245.9],[-122.6,247.32],[-129.66,252.2],[-135.96,253.3],[-145.31,251.11],[-154.25,246.3]);
 path(3.15,.04,[-137.17,257.9],[-137.22,237.16],[-130.34,230.62],[-130.34,216.1]);
 path(3.1,.034,[x,217.2],[-108.23,214.1],[-103.57,211.3]);
 path(2.75,.046,[-94.6,228.92],[-90.17,224.38],[-87.14,218.94],[-83.14,215.35]);
 flat(0xc9bba5,K.pave,-90.01,.052,court,15.24,5.07);
 pad(-97.63,court-2.52,-82.39,court+2.52);
 flat(0xc9bba5,K.pave,-106.67,.031,244.5,6.51,3.4);
 pad(-109.93,242.8,-103.41,246.2);
 for(const [u,v,r] of [[x,tower,7.46],[x,court,14.65]]){
  // A zero-length capsule is a disk in the road index.
  walk(2*r,[[u,v],[u,v]])
 }
 band(0x9d8a74,K.plain,x,tower,7.5,floor,0,floor);
 band(0xaa8b6e,K.stone,x,tower,7.55,-.081,7.52,floor);
 band(0xb0997b,K.stone,x,tower,7.52,floor,7.36,floor);
 band(0x94806b,K.stone,x,tower,4.43,floor+.009,4.02,floor+.009);
 // Dark setts mark the entrance, interrupted where the access paths meet.
 for(let i=0;i<68;i++){
  const a=i*tau/68;
  if(abs(cos(a))<.16&&sin(a)>0)continue;
  band(i%4?0xb39979:0x9d856e,K.stone,x,tower,4.71,.065,4.45,.065,1,a,a+.088)
 }
}

export function northGarden(api,layout){
 const s=gardenTools(api,layout);
 walks(s);
 flagstones(s,series(2123));
 waterTower(s,series(1952));
 granary(s,series(2024));
 gardenBeds(s,series(12025))
}


// Broken sandstone round the tower, as in the recording. Clip a jittered
// lattice once at scene creation. The joints are real gaps over a darker
// bed, so the glass and road shaders do not need another texture.
function flagstones({K,quad,group,tone},rnd){
 group('月迹 · 乱拼石板',false);
 const spacing=.586,rows=new Map(),level=floor+.006;
 const key=(i,j)=>i*100+j;
 for(let j=-16;j<=16;j++)for(let i=-16;i<=16;i++)
  rows.set(key(i,j),[(i+rnd(-.386,.386))*spacing,(j+rnd(-.386,.386))*spacing]);
 function clip(p,u,v,d){
  const out=[];
  for(let i=0;i<p.length;i++){
   const a=p[i],b=p[(i+1)%p.length],lo=u*a[0]+v*a[1]-d,hi=u*b[0]+v*b[1]-d;
   if(lo<=0)out.push(a);
   if((lo<0&&hi>0)||(lo>0&&hi<0)){
    const k=lo/(lo-hi);
    out.push([a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k])
   }
  }
  return out
 }
 for(let j=-14;j<=14;j++)for(let i=-14;i<=14;i++){
  const [u,v]=rows.get(key(i,j)),dist=hypot(u,v);
  if(dist<3.69||dist>8.089)continue;
  let p=[[u-.95,v-.95],[u-.95,v+.95],[u+.95,v+.95],[u+.95,v-.95]];
  for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){
   if(!a&&!b)continue;
   const [d,e]=rows.get(key(i+a,j+b));
   p=clip(p,d-u,e-v,(d*d+e*e-u*u-v*v)/2)
  }
  if(dist>6.47)for(let n=0;n<56;n++){
   const angle=tau*(n+.5)/56;
   p=clip(p,cos(angle),sin(angle),7.376*cos(PI/56))
  }
  if(p.length<3)continue;
  const color=tone([0xc9b69a,0xb59a7a,0xc8ab8d,0xb9a891][Math.floor(rnd(0,4))],rnd(.946,1.055));
  const points=p.map(([a,b])=>[x+a*.979+u*.021,level,tower+b*.979+v*.021]);
  for(let k=2;k<p.length;k++){
   const a=points[0],b=points[k-1],c=points[k];
   // Corners clipped twice against the round kerb can coincide after
   // conversion to float32. Discard those tiny slivers before upload.
   const area=(b[0]-a[0])*(c[2]-a[2])-(b[2]-a[2])*(c[0]-a[0]);
   if(abs(area)>.000052)quad(color,K.plain,a,b,c)
  }
 }
}
