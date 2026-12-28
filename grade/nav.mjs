import {hallLevel} from './hallPlan.mjs';
import {courtLevel} from './streetProfile.mjs';
import {facultyHeight} from './facultyPlan.mjs';
import {annexHeight} from './diningAnnex.mjs';
import {diningHeight} from './diningPlan.mjs';
import {marketHeight} from './marketPlan.mjs';
import {secondLevel} from './secondHallPlan.mjs';
import {courtLevelAt,galleryStep,galleryRoute,galleryLevel} from './northGardenPlan.mjs';
import {icbHeight} from './icbAccess.mjs';
import {terraceLevel} from './eastTerrace.mjs';
import {altitude} from './relief.mjs';
import {alumniHeight} from './lanternWalkPlan.mjs';
import {gateWalkHeight} from './gateWalkPlan.mjs';
import {avenueTrip,avenueRoute,avenueStep,avenueLevel} from './outerAvenuePlan.mjs';
import {DX,localZ} from './survey.mjs';
import {neWalls} from './neBoundary.mjs';
import {boundaryGrid} from './boundaryGrid.mjs';
const fenced=boundaryGrid(neWalls);
// Disc-to-rectangle collision. Short substeps prevent tunnelling at low framerates.
// A* uses the same obstacles with a little more clearance for smooth paths.
export function navigation(data){
 const [xmin,xmax,zmin,zmax]=data.bounds;
 const step=.46, W=Math.ceil((xmax-xmin)/step)+1, H=Math.ceil((zmax-zmin)/step)+1, N=W*H;
 const grid=new Uint8Array(N),bucket=new Map();
 const idx=(x,z)=>Math.floor(x/5)+Math.floor(z/5)*1000;
 // Bucket both hand-traced road segments and detailed hardscape by 5 m cells.
 const walks=new Map();
 function index(l,n,r,s,part){
  for(let j=Math.floor(n/5);j<=Math.floor(s/5);j++)for(let i=Math.floor(l/5);i<=Math.floor(r/5);i++){
   let k=i+j*1000;if(!walks.has(k))walks.set(k,[]);walks.get(k).push(part)
  }
 }
 if(data.layout){
  for(const [l,n,r,s] of data.layout.pads)index(l,n,r,s,[l,n,r,s,0]);
  for(const {points,kind,width} of data.layout.ways){
   if(kind==='street')continue;
   const radius=width/2+(kind==='road'?1.44:0);
   for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[a,b]=points[i],u=a-x,v=b-z;
    index(Math.min(x,a)-radius,Math.min(z,b)-radius,Math.max(x,a)+radius,Math.max(z,b)+radius,[x,z,u,v,radius,1/(u*u+v*v||1)])
   }
  }
 }
 function paved(x,z,edge){
  const parts=walks.get(idx(x,z));if(!parts)return false;
  for(let b of parts){
   if(!b[4]){if(x>=b[0]+edge&&z>=b[1]+edge&&x<=b[2]-edge&&z<=b[3]-edge)return true;continue}
   const u=x-b[0],v=z-b[1],t=Math.min(1,Math.max(0,(b[2]*u+b[3]*v)*b[5]));
   if((u-t*b[2])**2+(v-t*b[3])**2<(b[4]-.045-edge)**2)return true
  }
  return false
 }
 const world=i=>[xmin+i%W*step,zmin+Math.floor(i/W)*step];
 const close=(x,z)=>Math.max(0,Math.min(W-1,Math.round((x-xmin)/step)))+Math.max(0,Math.min(H-1,Math.round((z-zmin)/step)))*W;
 for(let rect of data.obstacles){
  let [l,b,r,f]=rect;
  for(let j=Math.floor((b-.7)/5);j<=Math.floor((f+.7)/5);j++)for(let i=Math.floor((l-.7)/5);i<=Math.floor((r+.7)/5);i++){
   let k=i+j*1000;if(!bucket.has(k))bucket.set(k,[]);bucket.get(k).push(rect)
  }
 }
 function open(x,z,pad=.286){
  if(!(x>=xmin+pad&&x<=xmax-pad&&z>=zmin+pad&&z<=zmax-pad))return false;
  if(data.layout&&!paved(x,z,pad>=.366?.34:pad>.30?.125:0))return false;
  if(data.layout&&fenced(x,z,pad))return false;
  let list=bucket.get(idx(x,z));if(!list)return true;
  for(let [l,b,r,f] of list){
   let u=Math.max(l-x,x-r,0),v=Math.max(b-z,z-f,0);
   if(u*u+v*v<pad*pad)return false
  }return true
 }
 function move(p,dx,dz){
  const stepOpen=(x,z)=>open(x,z)&&Math.abs(height(x,z)-height(p[0],p[1]))<=.245;
  let n=Math.ceil(Math.hypot(dx,dz)/.1);
  if(!Number.isSafeInteger(n))return;
  for(let i=0;i<n;i++){
   if(avenueStep(p,dx/n,dz/n))continue;
   if(galleryStep(p,dx/n,dz/n))continue;
   if(stepOpen(p[0]+dx/n,p[1]+dz/n)){p[0]+=dx/n;p[1]+=dz/n;continue}
   if(stepOpen(p[0]+dx/n,p[1]))p[0]+=dx/n;
   if(stepOpen(p[0],p[1]+dz/n))p[1]+=dz/n
  }
 }
 function clear(a,b,pad=.304){
  let x=b[0]-a[0],z=b[1]-a[1],k=Math.ceil(Math.hypot(x,z)/.112);
  if(!Number.isSafeInteger(k))return false;
  let y=height(a[0],a[1]);
  for(let i=1;i<=k;i++){
   const u=a[0]+i*x/k,v=a[1]+i*z/k;
   if(!open(u,v,pad))return false;
   const next=height(u,v);if(Math.abs(next-y)>.245)return false;
   y=next
  }
  return true
 }
 // Cache obstacle checks only where the visitor has requested a route.
 // Walking and straight paths never need to rasterise the entire campus.
 function passable(i){
  if(i<0||i>=N)return false;
  if(!grid[i])grid[i]=open(...world(i),.366)?1:2;
  return grid[i]===1
 }
 function nearest(x,z,limit=40,radius=Infinity,accept){
  const id=close(x,z);
  let best=-1,dist=radius*radius;
  for(let i=0;i<limit;i++){
   // Visit only the ring perimeter. For a landing, continue until even
   // the nearest point in the next ring cannot improve the distance.
   for(let v=-i;v<=i;v++)for(let u=-i;u<=i;u+=Math.abs(v)===i?1:2*i){
    if(id%W+u<0||id%W+u>=W)continue;
    let k=id+v*W+u;if(!passable(k))continue;
    let p=world(k),l=(p[0]-x)**2+(p[1]-z)**2;
    if(l<dist&&(!accept||accept(...p))){dist=l;best=k}
   }
   if(best>=0&&(radius===Infinity||dist<=((i+.5)*step)**2))break
  }return best
 }
 function landing(x,z,accept,radius=80){
  if(!(x>=xmin&&x<=xmax&&z>=zmin&&z<=zmax))return null;
  if(open(x,z)&&(!accept||accept(x,z)))return [x,z];
  const k=nearest(x,z,Math.ceil(radius/step)+1,radius,accept);
  return k<0?null:world(k)
 }
 const neighbors=[1,-1,W,-W,1+W,1-W,-1+W,-1-W];
 let from,g,seen,sequence=0;
 function route(a,b){
  if(!Number.isFinite(a[0])||!Number.isFinite(a[1])||!Number.isFinite(b[0])||!Number.isFinite(b[1]))return [];
  if(avenueTrip(a,b))return avenueRoute(a,b,route);
  if(a.deck||b.deck)return galleryRoute(a,b,route);
  if(clear(a,b))return [b];
  let start=nearest(...a),end=nearest(...b,9);
  if(start<0||end<0)return [];
  // Positive stamps denote open nodes, negative stamps closed nodes. Reuse
  // the same arrays between waypoints instead of clearing megabytes each time.
  if(!seen){from=new Int32Array(N);g=new Float32Array(N);seen=new Int32Array(N)}
  if(sequence===2147483647){seen.fill(0);sequence=0}
  const stamp=++sequence,heap=[];
  function push(i){
   let dx=Math.abs(i%W-end%W),dz=Math.abs(Math.floor(i/W)-Math.floor(end/W)),cost=g[i]+1.31*(Math.max(dx,dz)+.41421356*Math.min(dx,dz));
   let k=heap.length;
   while(k>0){let p=(k-1)>>1;if(heap[p][1]<=cost)break;heap[k]=heap[p];k=p}
   heap[k]=[i,cost];
  }
  function pop(){
   let top=heap[0],q=heap.pop();
   if(heap.length){
    let i=0;
    while(2*i+1<heap.length){
     let a=2*i+1;
     if(a+1<heap.length&&heap[a+1][1]<heap[a][1])a++;
     if(q[1]<=heap[a][1])break;
     heap[i]=heap[a];i=a
    }
    heap[i]=q
   }
   return top[0]
  }
  g[start]=0;from[start]=-1;seen[start]=stamp;push(start);
  while(heap.length){
   let i=pop();if(seen[i]===-stamp)continue;
   if(i===end)break;
   seen[i]=-stamp;
   for(let t of neighbors){
    let k=i+t;if(seen[k]===-stamp||!passable(k))continue;
    let diag=Math.abs(t)>1&&Math.abs(t)!==W;
    if(diag&&(!passable(i+Math.sign(t)*W)||!passable(k-Math.sign(t)*W)))continue;
    let q=g[i]+(diag?Math.SQRT2:1);
    if(seen[k]!==stamp||q<g[k]){seen[k]=stamp;g[k]=q;from[k]=i;push(k)}
   }
  }
  if(seen[end]!==stamp)return [];
  let rev=[];for(let u=end;u!==-1;u=from[u])rev.push(world(u));
  let path=[],p=a;
  while(rev.length){
   let i=rev.length-1;
   if(!clear(p,rev[i],.286))return [];
   while(i>0&&clear(p,rev[i-1],.34))i--;
   path.push(p=rev[i]);rev.length=i;
  }
  if(open(...b)&&clear(p,b))path.push(b);
  return path
 }
 function footHeight(p){
  return p.deck?altitude(...p)+(avenueLevel(...p)??galleryLevel(...p)):height(...p)
 }
 function height(x,z){
  const level=altitude(x,z),stepHeight=courtLevel(x,z);
  const gateFloor=gateWalkHeight(x,z);
  if(gateFloor!==undefined)return level+gateFloor;
  if(stepHeight!==undefined)return level+stepHeight;
  if(x< -225&&z>141&&z<144){
   const landing=alumniHeight(x,z);
   if(landing!==undefined)return level+landing
  }
  if(x>152&&z>386){
   const stoop=marketHeight(x,z);
   if(stoop!==undefined)return level+stoop
  }
  if(x>253&&x<274&&z>243&&z<248){
   const entry=diningHeight(x,z);
   if(entry!==undefined)return level+entry
  }
  if(z>289&&z<293){
   const stoop=annexHeight(x,z);
   if(stoop!==undefined)return level+stoop
  }
  const school=facultyHeight(x,z);
  if(school!==undefined)return level+school;
  const court=courtLevelAt(x,z);
  if(court!==undefined)return level+court;
  const porch=secondLevel(x,z);
  if(porch!==undefined)return level+porch;
  const landing=hallLevel(x,z);
  if(landing!==undefined)return level+landing;
  if(x>=-143.6&&x<=-132.22&&z>9.93&&z<16.5)
   return level+Math.min(.668,.127*(1+Math.floor((z-9.93)/.364))+.035);
  if(x> -32.055&&x< -9.565&&z>240.913&&z<245.633)return level+.11;
  const terrace=terraceLevel(x,z);
  if(terrace!==undefined)return level+terrace;
  const lobby=icbHeight(x,z);
  if(lobby!==undefined)return level+lobby;
  if(x>=97.72&&x<=99.423&&z>=-14.14&&z< -6.27)return .34+.018+Math.max(0,Math.min(1,(z+14.14)/7.87))*.489;
  if(x>=96.18&&x<100.1&&Math.abs(z+3.02)<=3.255)return .34+.012+Math.min(4,1+Math.floor((x-96.18)/.38))*.123;
  if(x>=75.35&&x<102.2&&z>=-45.3&&z<=39.68)return level+.012;
  const y=data.surface?.sample(x,z);
  if(Number.isFinite(y))return y;
  return level+baseHeight(x,z);
 }
 function baseHeight(x,z){
  if(x>=-215.12&&x< -59.91&&z>=-8.89&&z<100){
   if(z>3.59&&z<9.372)return -.013;
   if(z>37&&z<62.24&&x>=-84.16)return -.002;
   return -.018
  }
  if(x>=-49.09&&x< -46.8&&z>=-41.5&&z<55.4)return -.023;
  x=DX(x);z=localZ(x,z);
  if(x< -58&&x> -72.4&&z>=-84&&z<=-41.8)return -.043;
  if(x>=-32.15&&x<-25.7&&Math.abs(z+99.22)<7.515)return .021+Math.min(3,Math.floor((x+32.15)/.427))*.106;
  if(x>=103&&z>=50.54)return .012;
  if(z<=-260)return z> -270.6&&Math.abs(x+78.5)>5.5?.047:-.051;
  if(x< -151||z>232||x>208)return -.045;
  if(x>=-44.5&&x<=-29.4&&z< -111&&z>=-139)return z>=-133?.026:0;
  if(z<=-169.5&&x>=-55.38&&x<=-44.1)return Math.abs(x+50.5)>3.75?.03:-.042;
  if(x<-47&&z<-129.1&&z>-174){
   if(x>-97&&x<-58.5&&z<-143.2&&z>-166.8)return .11;
   return -.028
  }
  if(z>51)return -.02;
  if(x<-43||x>59||z>43||z<-133)return -.078;
  for(let [X,Z,w,d,t] of data.map)if(t===1&&Math.abs(X-x)<w/2&&Math.abs(Z-z)<d/2)return .175;
  return .015
 }
 return {open,move,route,clear,height,footHeight,landing,spawn:(x,z)=>{if(open(x,z))return [x,z];let k=nearest(x,z,93);return k>=0?world(k):[1,2]}}
}
