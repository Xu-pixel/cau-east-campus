import {climbing,climbAccess} from './climbing.mjs';
import {vertexWriter} from './vertexWriter.mjs';
import {protectLandings} from './landingEdges.mjs';
import {rx,rz,eastCourt} from './residence.mjs';
import {SX,SZ,DX,localZ,fitMesh,fitData} from './survey.mjs';
import {arena} from './venue.mjs';
import {grounds} from './grounds.mjs';
import {mainHall} from './mainHall.mjs';
import {firstHall} from './firstHall.mjs';
import {firstApproach} from './firstApproach.mjs';
import {secondHall} from './secondHall.mjs';
import {secondApproach} from './secondApproach.mjs';
import {facultyCourts} from './facultyCourts.mjs';
import {market} from './market.mjs';
import {dining} from './dining.mjs';
import {westAcademic} from './westAcademic.mjs';
import {oldGate} from './oldGate.mjs';
import {lanternWalk} from './lanternWalk.mjs';
import {gateWalk} from './gateWalk.mjs';
import {northernYard,parkedCycle} from './northernYard.mjs';
import {neBoundaryScene} from './neBoundaryScene.mjs';
import {northeastStreets} from './neBoundaryStreet.mjs';
import {northLane} from './northLane.mjs';
import {eastThreshold} from './eastThreshold.mjs';
import {southVerge} from './southVerge.mjs';
import {southeastParking} from './southeastParking.mjs';
import {outerAvenue} from './outerAvenue.mjs';
import {northGarden} from './northGarden.mjs';
import {westWalk} from './westWalk.mjs';
import {eastWalk} from './eastWalk.mjs';
import {southCampus} from './south.mjs';
import {westCorner} from './west.mjs';
import {streetDetail} from './streetDetail.mjs';
import {dorm} from './dorm.mjs';
import {libraryPlanters} from './life.mjs';
import {winterSite,plazaDetails} from './winterSite.mjs';
import {engineering} from './engineering.mjs';
import {garden} from './garden.mjs';
import {insignia} from './insignia.template.mjs';
import {groveBatches} from './trees.mjs';
import {cityDetail} from './city.mjs';
import {addProps} from './props.mjs';
// 东区图书馆室外模型 · 米制。X 向东，Y 向上，Z 向南。
// 设计图比例尺推算，非实测坐标。Three.js 的 WebGPU 和 WebGL 渲染器共用这些参数。
import {kerb} from './kerb.mjs';
import {portal} from './portal.mjs';
import {videoSite} from './videoSite.mjs';
export const K={plain:0,stone:1,glass:2,frame:3,pave:4,strip:5,brick:6,hedge:7,grass:8,leaf:9,metal:10,light:11,window:12,water:13,road:14,spandrel:15,bark:16,city:17,slat:18,glow:19,wood:20,lit:21,lantern:22,tile:23,curtain:24,entry:25,inlay:26,tartan:27,turf:28,paint:29,flood:30,plaster:31,lobby:32,ac:33,wrap:34,plane:35,twig:36,straw:37,snow:38,dryleaf:39,perforated:40,wintercoat:41,worn:42,cedar:43,terrazzo:44,wire:45,fabric:46,gymNorth:47,gymGrille:48,gymSouth:49,blossom:50,gymClerestory:51,gymRoof:52,gymPearl:53,gymGraphite:54,gymDiffuser:55,gymBadge:56,gymEnd:57,gymReturn:58,rockPanel:59,resin:60,crashPad:61,gripBolt:62,needles:65,ginkgo:66,panel:67,wideJoint:68,
 ceramic:69,splitStone:70,blind:71,studio:72,fan:73,book:74,flagA:75,flagB:76,directory:77,slow:78,
 zinc:79,thaw:80,boxleaf:81,granite:82,litter:83,trunk:84,grille:85,seal:86,emergency:87,riser:88,clay:89,tar:90,slabs:91,led:92,marble:93,perforation:94,glazing:95,steel:96,foyer:97,chain:98,pineBark:99,furrow:100,towerBrick:101,bronze:102,ivy:103};
export const bounds=[SX(-550),SX(373),SZ(-766),SZ(464)];
const {PI,sin,cos,sqrt,max,min,abs,floor,round,ceil}=Math, TAU=2*PI;
const mix=(a,b,t)=>a+(b-a)*t;
function tone(c,f){return (min(255,round((c>>16)*f))<<16)+(min(255,round(((c>>8)&255)*f))<<8)+min(255,round((c&255)*f))}
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit=p=>{let l=Math.hypot(...p)||1;return p.map(a=>a/l)};
const mul=(a,b)=>[a[0]*b,a[1]*b,a[2]*b];
const zN=[0,0,1],zS=[0,0,-1],xP=[1,0,0],xM=[-1,0,0],top=[0,1,0],btm=[0,-1,0];
import {fieldWalk} from './fieldWalk.mjs';
import {altitude} from './relief.mjs';
import {installGrade} from './terrain.mjs';
// The worker and offline tools consume the same ordered batches. Only
// the fallback for blocked workers yields between batches on the page.
export function build(options,advance){
 const steps=siteBatches(options);
 let step;
 do{
  step=steps.next();
  if(!step.done&&step.value)advance?.(...step.value)
 }while(!step.done);
 return step.value
}
export async function buildInteractive(options,advance,yieldToBrowser){
 const steps=siteBatches(options);
 let deadline=performance.now()+12;
 for(;;){
  const step=steps.next();
  if(step.done)return step.value;
  if(step.value)advance?.(...step.value);
  if(!step.value?.[2]&&performance.now()<deadline)continue;
  await yieldToBrowser();
  deadline=performance.now()+12
 }
}
function* siteBatches({emit=()=>{},undraped=false,filteredJoints=false,plazaBands=null,trimNearTrees=false}={}){
// WebGPU integrates panel joints over a pixel. The WebGL path uses geometry.
const terrain=undraped?null:installGrade(),output=emit;
emit=b=>{b=fitMesh(b);output(terrain?terrain.lift(b):b)};
let seed=11092019;
function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
let R=(a,b)=>mix(a,b,rnd()),pick=a=>a[floor(rnd()*a.length)];
let customPlanting=false;
const obstacles=[],ao=[],lights=[],signs=[],plants=[],info=[],map=[],snowSupports=[];
const {plain,stone,glass,frame,pave,strip,brick,hedge,grass,leaf,metal,light,window,water,road,spandrel,bark,city,slat,glow,wood,lit,lantern,tile}=K;
const packed=vertexWriter(150004),{vertex}=packed;
// Keep the scratch stream across mesh flushes. Allow six indices per
// four vertices, and grow on demand for welded arena bands.
let I=new Uint32Array(150004/4*6),indexCount=0,name='',shadow=true;
function triangle(a,b,c){
 if(indexCount+3>I.length){
  const next=new Uint32Array(I.length*2);next.set(I);I=next
 }
 I[indexCount++]=a;I[indexCount++]=b;I[indexCount++]=c
}
function flush(){
 if(packed.size){
  const Idx=packed.size<65535?Uint16Array:Uint32Array;
  emit({name,shadow,...packed.take(),index:new Idx(I.subarray(0,indexCount))})
 }
 indexCount=0
}
// A welded torus can reuse its vertices at both seams. Keep the normals per
// vertex so moving highlights don't skip at the edge of each radial segment.
function arenaBand(c,rows,cols,at){
 if(packed.size+rows*cols>150000)flush();
 const start=packed.size,ix=(j,k)=>start+(j%rows)*cols+(k%cols);
 for(let j=0;j<rows;j++)for(let k=0;k<cols;k++){
  const [point,normal]=at(TAU*j/rows,TAU*k/cols);
  vertex(point,normal,c,K.gymBadge);
  const a=ix(j,k),b=ix(j+1,k),d=ix(j+1,k+1),e=ix(j,k+1);
  triangle(a,b,d);triangle(a,d,e)
 }
}
function group(n,s=true){flush();name=n;shadow=s}
function face(c,k,a,b,d,e=null,n=null,other=null){
 if(terrain&&a[1]<=.081&&a[1]>=-.255&&!name.startsWith('29 地形')&&terrain.reserve(name,c,k,a,b,d,e))return;
 if(!n)n=unit(cross(sub(b,a),sub(d,a)));
 // The outer two vertices of a round shaft share the next meridian's
 // normal. End caps and mechanical joints keep their hard edges.
 const i=vertex(a,n,c,k);
 vertex(b,other||n,c,k,255,0);vertex(d,other||n,c,k,255,255);
 triangle(i,i+1,i+2);
 if(e){vertex(e,n,c,k,0,255);triangle(i,i+2,i+3)}
 if(packed.size>150000)flush()
}
// All box heights start at y. Faces use a consistent outward winding.
function box(c,k,x,y,z,w,h,d){
 let l=x-w/2,r=x+w/2,f=z+d/2,b=z-d/2,t=y+h;
 let a=[l,y,f],u=[r,y,f],v=[r,t,f],s=[l,t,f],A=[l,y,b],U=[r,y,b],V=[r,t,b],S=[l,t,b];
 face(c,k,a,u,v,s,zN);face(c,k,U,A,S,V,zS);face(c,k,u,U,V,v,xP);face(c,k,A,a,s,S,xM);face(c,k,s,v,V,S,top);face(c,k,A,U,u,a,btm)
}
function flat(c,k,x,y,z,w,d){face(c,k,[x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2],top)}
function rect(c,k,l,r,y,b,f){flat(c,k,(l+r)/2,y,(b+f)/2,r-l,f-b)}
function front(c,k,x,y,z,w,h){face(c,k,[x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z],zN)}
function rib(c,k,x,w,y,z,Y,Z,d){ // sloping soffit, back and reveals
 let a=[x-w/2,y,z],b=[x+w/2,y,z],u=[x+w/2,Y,Z],v=[x-w/2,Y,Z],D=[0,0,-d],A=add(a,D),B=add(b,D),U=add(u,D),V=add(v,D);
 face(c,k,v,u,b,a);face(c,k,A,B,U,V);face(c,k,u,U,B,b);face(c,k,V,v,a,A);face(c,k,a,b,B,A);face(c,k,V,U,u,v)
}
function tube(c,k,a,b,r,r2=r,n=7,cap=true,draw=face){
 let ax=unit(sub(b,a)),u=unit(cross(ax,abs(ax[1])<.9?top:zN)),v=cross(ax,u),p,q,pp,qq;
 const roundShaft=k===metal&&n>=10,tilt=roundShaft?mul(ax,(r-r2)/max(.0001,Math.hypot(...sub(b,a)))):null;
 let prev=null;
 for(let i=0;i<=n;i++){
  const t=TAU*i/n,dir=add(mul(u,cos(t)),mul(v,sin(t)));
  p=add(a,mul(dir,r));q=add(b,mul(dir,r2));
  const normal=tilt?unit(add(dir,tilt)):null;
  if(i){
   draw(c,k,pp,p,q,qq,prev,normal);
   if(cap){draw(c,k,a,p,pp);draw(c,k,b,qq,q)}
  }
  pp=p;qq=q;prev=normal
 }
}
function post(c,k,x,y,z,r,h,n=10,r2=r){tube(c,k,[x,y,z],[x,y+h,z],r,r2,n)}
function hoop(c,k,x,y,z,r,s,axis='z',n=24){
 let last;for(let i=0;i<=n;i++){let t=TAU*i/n,p=axis==='z'?[x+r*cos(t),y+r*sin(t),z]:axis==='x'?[x,y+r*cos(t),z+r*sin(t)]:[x+r*cos(t),y,z+r*sin(t)];if(i)tube(c,k,last,p,s,s,5,false);last=p}
}
function oval(c,k,x,y,z,w,h,d,n=7,m=5,jitter=0){
 let row=[];for(let j=0;j<=m;j++){let a=PI*(j/m-.5),next=[];
 for(let i=0;i<n;i++){let t=TAU*i/n+j*.24,rf=1+R(-jitter,jitter);next.push([x+cos(t)*cos(a)*w*rf,y+sin(a)*h*(j>0&&j<m?rf:1),z+sin(t)*cos(a)*d*rf])}
 if(j)for(let i=0;i<n;i++){let l=(i+1)%n;if(j===1)face(c,k,row[i],next[i],next[l]);else if(j===m)face(c,k,row[l],row[i],next[i]);else face(c,k,row[l],row[i],next[i],next[l])}row=next}
}
function block(x,z,w,d,fade=.65,depth=.53){obstacles.push([x-w/2,z-d/2,x+w/2,z+d/2]);if(fade)ao.push([x,z,w,d,fade,depth])}
function halo(x,z,w,d,a=.7,anchor=false){
 const span=[x,z,w,d,a];
 if(anchor)span.anchor=true;
 lights.push(span)
}
function sign(text,x,y,z,w,h,dir='s',color='#f1e5c7',style=''){signs.push({text,x,y,z,w,h,dir,color,style})}
const white=0xeae7df,sand=0xd8d1c4,lt=0xe0dcd1,rail=0x596169,iron=0x343d43,ink=0x24323a,crystal=0x476474,bronze=0x935938,limestone=0xe5dfd0,plant=0x678241;
const L=-29.4,E=49.4,F=-40,B=-133,H=36.6;
group('01 图书馆/主体与屋面');
// Leave a real recess for the single centre drum at ground level.
// Reserve the recessed west entrance behind the stone piers as well.
box(0x687479,plain,11.9,3.27,-88.5,72.5,H-4.72,85.05);
box(0x465358,plain,11.9,-.1,-90.35,72.5,3.37,81.35);
for(const [a,b] of [[-131,-106.85],[-91.59,-49.675]])box(0x505c61,plain,-26.25,-.1,(a+b)*.5,3.8,9.7,b-a);
box(0x687479,plain,-26.25,9.56,-88.5,3.8,H-11.01,85.05);
box(0xb5b4af,plain,10,H-1.5,-86.5,76.8,.32,90.7);
for(let z of [-41,-132])box(rail,metal,10,H-1.33,z,77.3,.45,.23);
for(let x of [-28.2,48.2])box(rail,metal,x,H-1.3,-86.5,.26,.45,90.8);
block(11.84,-86.5,75.12,81,4,.77);
for(const [a,b] of [[-127,-106.85],[-91.59,-46]])block(-27.56,(a+b)*.5,3.68,b-a,2.7,.58);
block(-20.975,-43,16.85,6,2.6,.75);
block(-11.665,-43.45,1.77,5.16,.69,.25);block(30.84,-43,37.12,6,2.6,.75);
block(11.297,-43.4,2.05,5.15,0); // fixed glazing at the eastern edge of the portal
ao.push([0,-45,25,2.8,4.3,.6]);
block(10,-130,78.8,6,2.1,.7);
group('01 图书馆/天窗与屋顶花园');
box(0x506069,metal,10,35.12,-86.5,23,.5,41);
for(let i=0;i<6;i++){
 let z=-103+i*6.55;
 for(let j=0;j<8;j++){let x=.35+2.75*j;box(0x9badb0,glass,x,35.63,z,2.55,.26,6.35);
 if((i+j)%3!==1)box(0x8d9f53,grass,x,35.9,z+((i+j)%2?1:-1),2.31,.17,3.53)}
 box(white,stone,10,35.88,z+2.84,22.7,.13,.81);
}
for(let x of [-15,35])for(let z of [-115,-62]){
 box(0xbcbcb5,stone,x,35.4,z,10,1.3,8);box(rail,metal,x,36.7,z,10.12,.15,8.12);
 for(let i=-1;i<=1;i++){box(0xaaaead,metal,x+2.8*i,36.88,z,2.48,1.01,3.3);post(rail,metal,x+2.8*i,37.9,z,1,.05,16)}
}
for(let j=0;j<6;j++)for(let x of [-5.3,25.2])box(white,stone,x,35.1,-106+j*7.9,2,.38,7);
const bars=[[156,187],[196,213],[226,234],[239,263],[273,282],[292,305],[309,313],[318,331],[340,351],[362,369],[377,393],[397,405],[409,417],[425,440],[448,456],[465,485],[492,503],[519,530],[536,553],[560,579]].map(a=>a.map(u=>L+(u-156)*(E-L)/423));
bars[8][0]=5.1;
function panels(x,w,y,h,z,d,idx){
 let nx=max(1,round(w/1.11)),ny=round(h/1.15),dh=h/ny,dw=w/nx;
 box(0x776f62,plain,x,y,z-d/2-.053,w-.018,h,d-.061);
 for(let j=0;j<ny;j++){
 let y0=y+dh*j,grey=tone(limestone,R(.964,1.02));
 for(let i=0;i<nx;i++){
 let lo=x-w/2+dw*i,hi=lo+dw;
 if(i>0)lo+=.204*dw*Math.sin(j*2.217+i*3.733);
 if(i<nx-1)hi+=.204*dw*Math.sin(j*2.217+(i+1)*3.733);
 let rowgap=j%4===0&&idx===0?.052:.015;
 let color=tone(grey,R(.966,1.022)),gapY=rowgap;
 function clad(c,a,b,gap){
  if(filteredJoints){
   const t=y+dh*(j+1),f=z+.002;
   face(c,gapY>.03?K.wideJoint:K.panel,[a,y0,f],[b,y0,f],[b,t,f],[a,t,f],zN)
  }else box(c,stone,(a+b)*.5,y0+gapY,z-.043,b-a-gap,dh-gapY,.09)
 }
 if((j*13+i*5+idx*17)%4===1&&hi-lo>.74){
  let divider=lo+.245*(hi-lo);
  clad(tone(color,.976),lo,divider,.011);
  clad(color,divider,hi,.011);
 }else clad(color,lo,hi,.014);
 }
 for(let s of [-1,1]){
  const lip=filteredJoints?.081:0;
  box(tone(grey,.936),stone,x+s*(w/2-.022),y0+.018,z-(d+.08-lip)/2,.043,dh-.021,d-.085+lip)
 }
 }
}
function fold(x,w,start,end,k,c){
 let n=round((start-end)/1.1),nx=k===glass?max(1,round(w/.55)):max(1,round(w/1.12));
 rib(0x687178,frame,x,w,start,F-.061,end,F-5.75,.44);
 if(k===glass){
   for(let j=0;j<=nx;j++){
     const u=x+(j/nx-.5)*w;
     rib(0x222c31,frame,u,.044,start,F+.013,end,F-5.687,.079);
   }
   for(let u of [.304,.424,.698,.985]){
     let y=mix(start,end,u),z=F-5.7*u;
     rib(0x20313a,frame,x,w,y,z+.019,y-.052,z-.019,.065);
   }
 }
 for(let j=0;j<n;j++)for(let a=0;a<nx;a++){
 let t=j/n,u=(j+1)/n-.003,xx=x-w/2+w/nx*(a+.5);
 rib(tone(c,R(.94,1)),k,xx,w/nx-(k===glass?.047:.017),mix(start,end,t),F-5.7*t,mix(start,end,u),F-5.7*u,.16)}
}
for(let i=0;i<bars.length;i++){
 let [l,r]=bars[i],w=r-l,x=(l+r)/2,start=i>=3&&i<=7?18.3:i===8?14.25:i===9?8.6:0,end=i<=7?10.38:i===8?6.55:2.97;
 group('02 南立面/石材竖带 '+String(i+1).padStart(2,'0'));
 if(i===3){
  const ret=-12.55;
  panels((l+ret)/2,ret-l,0,H,F,1,i);
  panels((ret+r)/2,r-ret,start,H-start,F,1,i);
  fold((ret+r)/2,r-ret,start,end,stone,limestone);
 }
 else{panels(x,w,start,H-start,F,1.04,i);if(start)fold(x,w,start,end,stone,limestone)}
 if(i===8||i===9)panels(x,w,0,end,F-5.51,.32,i);
 if(i===bars.length-1)break;
 let g=bars[i+1][0]-r,gx=r+g/2;
 group('03 南立面/竖向玻璃与龙骨');
 let foot=i>=3&&i<=6?18.3:i===7?14.25:i===8?8.6:0;
 let m=max(2,round(g/.58)),nz=ceil((H-foot)/4.66),dz=(H-foot-.97)/nz;
 box(ink,frame,gx,foot,F-1.14,g,H-foot-1,.21);
 for(let j=0;j<nz;j++){
 let y=foot+j*dz,litup=rnd()>.43;
 box(tone(crystal,R(.8,1.15)),litup?lit:glass,gx,y+.09,F-.995,g-.035,dz-.14,.06);
 if(j>0)box(0x303d45,spandrel,gx,y-.05,F-.944,g,.85,.05);
 for(let q=1;q<4;q++)box(ink,frame,gx,y+q*dz/4,F-.88,g,.038,.09)
 }
 for(let j=0;j<=m;j++)box(ink,frame,r+g*j/m,foot,F-.85,.057,H-foot-.98,.21);
 if(foot)fold(gx,g,foot,foot===18.3?10.38:foot===14.25?6.55:2.97,glass,crystal);
}
// Keep the rest of the site's procedural landscaping independent of the entrance.
group('02 南立面/西端馆徽与竖排馆名');
front(0xd6c9b0,K.seal,-26.51,32.298,F+.038,2.81,2.76);
for(const [i,glyph] of Array.from('图书馆').entries()){
 const y=27.74-4.857*i;
 sign(glyph,-26.514,y-.037,F+.043,2.085,2.311,'s','#987f6b','serif');
 sign(glyph,-26.55,y,F+.096,2.086,2.31,'s','#392e29','serif')
}
group('04 南门/侧墙与折板收边');
for(let [x,a,b,A,B] of [[3.2,18.3,10.38,14.25,6.55],[6.93,14.25,6.55,8.6,2.97]]){
 const left=[x,b,F-5.7],right=[x,a,F],tip=[x,A,F],heel=[x,B,F-5.7];
 face(0xaea99c,stone,left,right,tip,heel);
}
for(let x of [-10.78,10.28]){
 const s=x<0?-1:1;
 if(x<0){
  panels(-11.18,.8,0,16.96,F-.964,.41,0);
  box(white,stone,-11.18,.01,F-3.45,.8,16.8,4.23);
  box(rail,frame,-12.065,0,F-1.15,.964,16.98,.224);
 }else box(white,stone,x+s*.45,0,F-3.23,.91,18.5,4.48);
}
seed=3699889319;
for(let x of [-13.82,15.43]){
 box(white,stone,x,0,F+1.8,.7,.25,4.57);block(x,F+1.8,.7,4.57);

}

box(0x444b51,plain,10,18.31,-43.6,76.1,16.79,4.46);
for(let x of [-19.6,30.15])box(0x4d595e,plain,x,0,-43.62,x<0?17.3:35.9,18.31,4.5);
// 书架立面：错缝板块、通高玻璃、金属压条
for(let s of [-1,1]){
 let X=s<0?L:E,side=s<0?'西':'东',at=(off,y,z,w,h,d,c,k)=>box(c,k,X+s*off,y,z,w,h,d);
 group('05 '+side+'立面/落地玻璃与窗裙');
 const curtain=s<0?[[9.7,16.6],[26.1,41.8],[59.3,74.8]]:[[17.8,32.2],[50.5,66.1],[75.9,82.9]];
 if(s<0){
  for(const [a,b] of [[-132.83,-106.85],[-91.59,-40.17]])at(-1.09,0,(a+b)*.5,.42,9.56,b-a,ink,plain);
  at(-1.09,9.56,-86.5,.42,H-10.86,92.66,ink,plain)
 }else at(-1.09,0,-86.5,.42,H-1.3,92.66,ink,plain);
 for(let j=0;j<7;j++){
 let y=[0,5.9,10.9,15.7,20.5,25.3,30.1,35.5][j],dh=j===0?5.9:j===1?5:j===6?5.4:4.8;
 for(let i=0;i<65;i++){
 let z=B+(i+.5)*93/65;
 const paneTint=tone(0x55717c,R(.86,1.09)),paneMode=rnd()>.58?lit:glass;
 if(s<0&&j<2&&z>-107.42&&z<-91.12)continue;
 at(-.75,y+.07,z,.12,dh-.14,93/65-.064,paneTint,paneMode);
 at(-.626,y,z-.71,.141,dh,.068,ink,metal);
 }
 if(s<0&&j===0){
  for(const [a,b] of [[-132.83,-106.85],[-91.59,-40.17]])at(-.612,y+dh-.58,(a+b)*.5,.094,.58,b-a,0x39474b,spandrel)
 }else at(-.612,y+dh-.58,-86.5,.094,.58,92.53,0x39474b,spandrel);
 if(s<0&&j<2){
  for(const [a,b] of [[-132.83,-106.85],[-91.59,-40.17]])at(-.57,y+dh*.56,(a+b)*.5,.112,.05,b-a,iron,metal)
 }else at(-.57,y+dh*.56,-86.5,.112,.05,92.53,iron,metal);
 }
 group('05 '+side+'立面/错动的书架板块');
 function stack(l,r,y,h,offset){
 let n=max(1,round((r-l)/1.17)),m=max(1,round(h/1.18)),w=(r-l)/n,dh=h/m;
 const lip=filteredJoints?.045:0;
 at(offset-.46+lip/2,y,(l+r)/2+B,.83+lip,h,r-l,0xa7a496,plain);
 for(let j=0;j<m;j++)for(let i=0;i<n;i++){
  const c=tone(limestone,R(.943,1.026));
  if(filteredJoints){
   const x=X+s*(offset+.0035),b=y+j*dh,t=y+(j+1)*dh;
   const a=B+l+(s<0?i:i+1)*w,d=B+l+(s<0?i+1:i)*w;
   face(c,K.panel,[x,b,a],[x,b,d],[x,t,d],[x,t,a],s<0?xM:xP)
  }else at(offset-.043,y+j*dh,B+l+(i+.5)*w,.093,dh-.017,w-.017,c,stone)
 }
 }
 for(let j=0;j<5;j++){
 let y=10.84+j*4.76,h=j===4?H-y:4.68;
 let parts=[],start=0;for(let pair of curtain){parts.push([start,pair[0]]);start=pair[1]}parts.push([start,93]);
 for(let [a,b] of parts){
 let n=round((b-a)/3.45),w=(b-a)/n;
 for(let i=0;i<n;i++){
 let left=a+i*w+.14+.92*rnd(),right=a+(i+1)*w-.18*rnd();
 if(!i)left=a;if(i===n-1)right=b;
 stack(left,right,y,h,R(-.21,0));
 }}
 for(let [a,b] of curtain)for(let i=a+1.26;i<b-.33;i+=2.84)at(-.412,y,i+B,.34,h-.25,.13,ink,metal)
 }
 stack(0,93,9.56,1.22,0);
 const start=s<0?26.15:51.2;
 for(let [a,b] of [[0,start],[start+15.26,93]]){
 let n=round((b-a)/4.08);
 for(let i=0;i<n;i++){let z=mix(a,b,i/n);stack(z,z+(b-a)/n*R(.42,.69),.01,9.55,0)}
 stack(b-1,b,0,9.55,0);
 }
 group('05 '+side+'立面/侧门与雨棚');
 if(s<0)continue; // west portal and steps are built in videoSite
 at(-.27,0,start+B+7.63,.44,1,15.26,0x36444d,plain);
 for(let i=0;i<3;i++){
 let z=B+start+2.62+i*4.96;
 at(-.3,0,z,.37,3.1,3.75,ink,frame);at(-.066,.1,z,.13,2.75,3.41,crystal,glass);
 for(let a of [-1,1])at(.03,.7,z+a*.24,.14,1.25,.047,white,metal);
 at(1.04,3.14,z,2.56,.21,5.07,rail,frame);
 }
 halo(X+s*1.2,B+start+7.63,4.35,16,.52)
}
group('06 北立面/竹简格栅');
box(ink,frame,10,0,B+.83,78.25,H-1.1,.57);
for(let j=0;j<7;j++)for(let i=0;i<56;i++){
 let x=L+.7+(E-L)/56*i;
 box(tone(crystal,R(.84,1.08)),rnd()<.4?lit:glass,x,j*5+.21,B+.41,1.35,4.62,.16)
}
for(let i=0;i<54;i++){
 let x=-28.15+i*1.44,h=29.4+2.93*sin(i*.126+1.74),d=1.07+.9*cos(i*.092);
 box(lt,stone,x,1.1,B+.59-d/2,.75,h,d);
 if(i<20)box(0x82776e,frame,x-.389,1.08,B+.43-d/2,.069,h-.07,d-.18);
 for(let j=0;j<8;j++)box(0xb4b1a6,plain,x,3+j*3.15,B+.57-d,.761,.04,.086);
}
for(let j=0;j<17;j++)box(rail,slat,10,31.06+j*.23,B+.179,77.6,.081,.18);
box(white,stone,10,35,B-.1,78.78,1.61,1.4);
for(let s of [-1,1])box(lt,stone,10+s*38.68,0,B-.12,1.38,35,.84);
group('06 北立面/缓坡与玻璃栏板');
for(let i=0;i<27;i++){
 let x=-1+i*1.75,h=min(4,.55+(26-i)*.225);
 box(0xa89f90,stone,x,0,B-2.66,1.76,h,5.68);box(crystal,glass,x,.36,B-5.53,1.53,max(.1,h-.7),.19);
 box(white,stone,x,h,B-2.62,1.82,.28,6.36);box(0x9aafb2,glass,x,h+.28,B-5.72,1.71,1.08,.08);
}
block(21.75,B-2.88,47.4,5.85,1.57);
yield;
group('07 广场/铺地底板与道路',false);
// Keep the surface open where the ramp drops under the north elevation.
rect(0x788653,grass,-1100,1100,-.17,-1100,-145.3);
rect(0x788653,grass,-1100,1100,-.17,-135.9,1010);
rect(0x788653,grass,-1100,-17.7,-.17,-145.3,-135.9);
rect(0x788653,grass,-1.95,1100,-.17,-145.3,-135.9);
rect(0xb8b6af,pave,-43,59,0,-133,43);
rect(0xbbbab1,pave,-32,51,.002,-46,-39.85);
rect(0xb8b8b3,pave,-43,206,-.072,51,231);
rect(0xa3a4a1,pave,-150,-58,-.068,-130,-6);
rect(0xb5b5ae,pave,59,162,-.066,-57,37);
rect(0x9a9d98,pave,-44,-17.7,-.049,-146.2,-133);
rect(0x9a9d98,pave,-17.7,60,-.051,-135.9,-133);
rect(0x9a9d98,pave,-1.95,60,-.049,-145.3,-135.9);
rect(0xb0afa9,pave,-44,60,-.12,-166,-145.3);
// Sidewalk and curb generated from the same final centre line.
group('07 广场/入口纵带与浅色石铺地',false);
// The long north–south bands drift west as they approach the gym.
for(let [b,f,a,e] of [[-39.68,-9.5,-23.8,12.48],[-7.78,4.25,-23.8,12.48],[6,16,-26.2,10.5],[17.82,29.8,-28.3,8.8],[31.5,42.92,-31.6,6.3]]){
 const bands=[];
 if(plazaBands)plazaBands.push({north:SZ(b),south:SZ(f),west:SX(a),east:SX(e),bands});
 function bandRect(c,l,r){
  if(plazaBands)bands.push({left:SX(l),right:SX(r),color:c});
  rect(c,strip,l,r,.009,b,f)
 }
 let w=(e-a)/17;
 for(let i=0;i<17;i++){
 let x=a+(i+.5)*w,c=i%2?pick([0x797c81,0x73767b,0x777a7c]):pick([0xc3c1ba,0xbebdb6,0xbebcb6]);
 if(b>-7.78 || i===0)bandRect(c,x-w*.498,x+w*.498);
 }
 if(b< -7.78){
  // Align two pale courses with the centre of the entrance. Single dark strips separate them.
  for(let n=-11;n<6;n++){
   const left=Math.max(-21.67,.625+2.15*n),right=Math.min(12.48,.625+2.15*(n+1));
   if(right-left>.01)bandRect((n+12)%3===1?0x565b61:0xc3c3bc,left,right);
  }
 }else if(b===-7.78){
  for(let n=-11;n<6;n++){
   const left=Math.max(-21.67,.625+2.15*n),right=Math.min(12.48,.625+2.15*(n+1));
   const band=n===3||n===-4||n===-7||n===-10;
   if(right-left>.01)bandRect(band?0x535963:0xc5c3bb,left,right);
  }
 }
}
for(let z of [-8.67,5.08,16.88,30.65])rect(0x7c8085,pave,-42.96,59,.013,z-.85,z+.85);
for(let x of [-42.65,58.6])rect(0x7a7e80,pave,x-.32,x+.32,.015,-39.68,42.92);
for(let x of [-35,-25,20,34,46])rect(0xcccac3,strip,x-5,x+5,.017,-7.75,4.21);
for(let z of [-7.62,4.1])rect(0xddd9cb,tile,-42.72,58.6,.019,z-.084,z+.084);
for(let x=-42.1;x<59;x+=4.62){
 for(let z of [-8.62,5.06]){if(Math.abs(x-.625)<6.74)continue;flat(0x484e51,frame,x,.022,z,.57,.48);for(let k=-2;k<=2;k++)flat(0x888c8d,metal,x+k*.094,.024,z,.031,.42)}
}
insignia({group,face,flat,sign,rect,K});
group('07 广场/地灯与盖板',false);
for(let i=0;i<8;i++)for(let j=0;j<6;j++){
 let x=-19.91+i*4.21,z=-12.1-j*4.27-((i+2*j)%3)*.95;
 flat(0x585657,frame,x,.021,z,.21,1.21);flat(0xffedc1,light,x,.027,z,.15,1.08);
 halo(x,z,1.35,2.25,.71)
}
for(let i=0;i<8;i++)flat(ink,frame,-18.74+i*4.21,.023,-37.86,.062,3.4);
// Sidewalk joints continue along the direction of travel.
for(let z of [-9.5,5.96,16,31.45])for(let x of [-30,17,43])flat(0x4b5151,frame,x,.024,z,1.3,.078);

// Low plant boxes, hedgerows, paved shortcuts and site furniture
function tree(x,z,h,r=h*.34,style=0){
 // Leave the laboratory forecourt, library south-east sightline and playing field clear.
 if(style===2&&((x>-161&&x<-46&&z<-111&&z>-195)||(x>-46&&x<6&&z< -146&&z>-195)||(x>95&&x<211&&z>-49)))return;
 if(x>-61&&x<-58&&z>103&&z<113)return;
 if((x>60&&z>60&&z<62)||(x>98&&x<206&&z>41&&z<232))return;
 // The third teaching block has its own surveyed tree plan, after the original rows.
 if(!customPlanting && ((x< -57.95&&x> -206&&z>-8.05&&z<99.5)||(x< -58.4&&x>-61.15&&z> -13.8&&z<=-8.05)))return;
 plants.push([x,z,h,r,style]);
 // Collision follows every trunk. Keep the old AO footprint unchanged.
 const inCourtyard=x>-68&&x<69&&z>-150&&z<153;
 block(x,z,.36,.36,inCourtyard?1.12:0,.72)
}
function planter(x,z,w,d,h=.52,border=false,extent=d){
 const c=pick([0x6d8537,0x748942,0x5e7833,0x789044,0x556c32]);
 box(border?0x995636:tone(c,.75),border?wood:hedge,x,.025,z,w,h*.68,d);box(c,hedge,x,h*.63,z,w-.055,h*.39,d-.04);
 let n=ceil(max(w,extent)/.42);
 for(let j=0;j<n;j++){
 let t=(j+.5)/n-.5;
 box(tone(c,R(.92,1.12)),hedge,x+(w>d?t*w:0),h*.87,z+(d>=w?t*d:0),w>d?w/n+.019:w*R(.95,1.01),h*R(.13,.19),w>d?d*R(.95,1.04):d/n+.018)
 }
 block(x,z,w,d,.64,.57);map.push([x,z,w,d,0,h,border,c]);
}
function lawn(x,z,w,d){box(0xb7b4a5,stone,x,.022,z,w,.108,d);box(pick([0x81914d,0x8d9b58,0x79904f]),grass,x,.13,z,w-.17,.047,d-.17);map.push([x,z,w,d,1,.177]);ao.push([x,z,w,d,.42,.23])}
function bench(x,z,len=3.9,along=true){
 function b(c,k,dy,height,D,a=0,t=0,l=len){box(c,k,x+(along?a:t),dy,z+(along?t:a),along?l:D,height,along?D:l)}
 b(0x87817a,K.worn,.018,.377,.405,0,0,len-.23);
 b(0x423a33,frame,.373,.036,.421,0,0,len-.13);
 for(let i=-1;i<=1;i++)b(i?0x896447:0x967961,wood,.406,.063,.154,0,i*.166);
 for(let a of [-1,1])for(let i=-1;i<=1;i++)post(0x4a4640,metal,x+(along?a*(len*.5-.19):i*.166),.468,z+(along?i*.166:a*(len*.5-.19)),.011,.004,6);
 snowSupports.push([x,z,along?len:.486,along?.486:len,.469,'seat']);
 block(x,z,along?len:.7,along?.7:len,.76);halo(x,z,along?len+1:1.51,along?1.51:len+1,.56)
}
function screen(x,z,len=8.5){
 // Rolled corten sheet with a turned foot. Lettering faces the east approach.
 const h=1.004,start=z-len/2;
 box(0x583829,metal,x,.04,z,.172,h,len);
 for(let i=0;i<3;i++){
  const l=start+len*i/3,r=l+len/3-.012;
  face(0x7e4736,K.book,[x+.093,.148,r],[x+.093,.148,l],[x+.093,h+.029,l],[x+.093,h+.029,r]);
  box(0x744533,metal,x,.971,(l+r)/2,.193,.083,r-l);
  face(0x663d2e,metal,[x+.166,.04,r],[x+.166,.04,l],[x+.094,.155,l],[x+.094,.155,r]);
  box(0x634333,metal,x+.109,.028,(l+r)/2,.151,.044,r-l)
 }
 snowSupports.push([x,z,.19,len,1.054,'screen']);
 block(x,z,.34,len,.67);halo(x,z,1.73,len+.7,.43)
}
yield;
group('08 景观/中轴花箱与西街口');
plazaDetails({box,flat,face,front,post,tube,hoop,block,halo,tone,group,R,rnd,map,K});
for(let i=0;i<8;i++)planter(-42.16,-7+i*1.5,1.04,1.28,.46,true);
group('08 景观/南门西侧与条带花园');
for(let x of [-40.1,-35.26,-29.68]){
 for(let [z,d] of [[-31.2,12.35],[-16.65,11.56]]){
 if(x===-29.68&&z< -30)continue;
 let w=x===-35.26?4.15:2.15;
 lawn(x,z,w,d);
 if(x===-29.68)planter(x+.838,z,.254,d-.41,.273);
 else planter(x-.18,z,d>12?.94:1.05,d-.41,.58);
 if(x!==-35.26)tree(x+.36,z+R(-2.5,2.5),R(7.42,10.81),R(1.49,2.17),1)
 }}
bench(-32.39,-15.74,5.1,false);
for(let [x,w,z,d] of [[15.4,2.88,-23.55,24.27],[20.3,3.52,-27.5,19.4],[25.3,3.26,-21.18,21.1],[30.37,3.72,-28.75,18.45],[35.46,3.53,-22.95,24.35],[40.18,3.44,-20.0,19],[45.08,3.66,-27.21,20.63],[50.21,3.82,-21.61,20.65],[55.93,2.67,-26.14,21.52]]){
 lawn(x,z,w,d);planter(x-w*.29,z,.97,d-1.23,R(.45,.69));
 for(let j=-1;j<=1;j+=2){
 let Z=z+j*d*.32;
 tree(x+.46,Z,R(7.11,10.34),R(1.62,2.36),j===1?1:0);
 }
 if(x===25.3||x===40.18||x===50.21)bench(x-.97,-34.83,4.91,false);
 if(x===20.3||x===30.37||x===45.08)bench(x,-13.13,4.56,false);
}
group('08 景观/南侧树阵与坐凳');
for(let x of [-40.2,-35.5,-30.6,14.77,20.45,27.4,35.37,43.08,49.5,55.51]){
 for(let [z,d] of [[10.96,9.15],[23.66,11.17],[37.1,10.37]]){
 if((x===27.4||x===35.37)&&z===23.66)continue;
 if(x===-30.6&&z===37.1)continue;
 let X=x+R(-.54,.54),w=x<0?2.81:R(2.63,3.97);
 // Leave a straight walk between the book garden and the roadside tree line.
 const extent=d;
 if(z===37.1){
  // Keep the original foundation registered with the road mesh. The last
  // strip of each bed now carries paving rather than raised ground cover.
  box(0xb7b4a5,stone,X,.022,z,w,.013,d);
  d=8.67;
  z-=(extent-d)/2
 }
 lawn(X,z,w,d);
 if(rnd()>.21){
  const inset=R(.39,2.56);
  planter(X-w*.21,z,1.03,d-inset,.48,false,extent-inset)
 }
 tree(X+.51,z+R(-1.22,1.22),R(7.32,10.52),R(1.79,2.66),x===14.77||x<0||z===10.96?1:0);
 if(rnd()>.61&&x>0)bench(X+w/2+.37,z,4.54,false);
 }}
screen(-33.7,21.9,8);screen(12.15,22.6,8.65);screen(39.8,36.78,8.77);
for(let z of [8,12.81,19.73,26.05,33.72,40.6])bench(9.32,z,2.67,false);
for(let x of [-38,-29,22,38,53])bench(x,30.3,3.5,true);
group('08 景观/镜面水渠与石墩');
box(0x817d74,stone,30.4,.02,23.5,15.92,.14,2.62);flat(0x426465,water,30.4,.171,23.5,15.55,2.32);
block(30.4,23.5,15.9,2.62,.42);map.push([30.4,23.5,15.9,2.62,2]);
for(let i=0;i<11;i++)for(let s of [-1,1]){
 let x=22.87+i*1.51,z=23.5+s*1.58;
 post(iron,metal,x,.025,z,.135,.083);post(0x31383a,metal,x,.106,z,.084,.41);
 post(0x444749,metal,x,.5,z,.11,.065);oval(iron,metal,x,.63,z,.109,.117,.109);
 block(x,z,.22,.22,.26);
 if(s===1){post(ink,metal,x,.163,23.5,.083,.031);halo(x,23.5,.93,.93,.3)}
}
group('08 景观/侧院与林荫道');
for(let s of [-1,1])for(let j=0;j<5;j++){
 let z=-48.36-j*18.77,x=s===-1?-38.97:55.8;
 if(s===-1&&j>=3||s===1&&j===2)continue;
 lawn(x,z,4.31,15.3);planter(x-.32,z,.98,15.12,.55);
 for(let a of [-1,1])tree(x+1.02,z+a*4.1,R(7.36,10.55),R(2.1,3.0));
 bench(x-2.63,z,5.54,false)
}
for(let z=-129;z<144;z+=8.2){
 if(abs(z)<7||abs(z-47)<6)continue;
 tree(-59.96,z,R(6.6,9.81));if(z>53){
  const h=R(7.2,9.81);
  if(z>126)tree(-41.12,z,h)
 }
}
for(let x=-158;x<-62;x+=7.37)for(let z of [-6.8,7.3])tree(x,z,R(8.3,13.32),R(2.45,4.8));
for(let x=-37.2;x<62;x+=8.94){
 const h=R(6.5,9.47),r=R(1.97,2.7);
 if(x<50)tree(x,53.85,h,r)
}
for(let x=3;x<57;x+=6.8)tree(x,-147.75,R(7.8,11.5));
function lamp(x,z,h=6,arm=.95){
 post(rail,metal,x,0,z,.144,.54,9);post(0x81847f,metal,x,.52,z,.078,h-.55,18,.052);
 tube(rail,metal,[x,h-.18,z],[x+arm,h+.17,z],.056,.045);
 box(rail,metal,x+arm,h+.1,z,.76,.137,.28);box(0xffebbd,lantern,x+arm,h+.07,z,.69,.056,.261);
 block(x,z,.24,.24,.59);info.push([x+arm,h+.05,z,1.06,arm>0?1:2])
}
group('09 小品/路灯与导视牌');
for(let z=-126;z<141;z+=18.5)if(abs(z)>6&&abs(z-47)>5){if(z<53||z>126)lamp(-42.6,z,6.62,-1.25);lamp(58.26,z,6.56,1.11)}
// The planted verge and streetlights on the westward arm are constructed together in teaching.mjs.
for(let x=-34.8;x<58;x+=18.76){
 lamp(x,42.3,5.99,.21);
 for(const s of [-1,1]){
  const Z=42.3+s*.339;
  box(0x9c342b,frame,x,2.275,Z,.066,1.59,.513);
  face(0xae543f,s>0?K.flagA:K.flagB,[x+.037,2.28,Z+.256],[x+.037,2.28,Z-.256],[x+.037,3.86,Z-.256],[x+.037,3.86,Z+.256]);
  face(0xae543f,s>0?K.flagB:K.flagA,[x-.037,2.28,Z-.256],[x-.037,2.28,Z+.256],[x-.037,3.86,Z+.256],[x-.037,3.86,Z-.256]);
  for(const h of [2.26,3.876])box(0x8d8580,metal,x,h,Z,.054,.033,.706)
 }
}
// Short path lights sit within the planted corners, off the north/south shortcuts.
for(const [x,z] of [
 [-30.21,-11.42],[15.4,-11.98],[35.37,-11.25],[51.62,-11.87],
 [-29.52,15.02],[13.79,15.11],[35.09,15.04],[50.14,15.04],
 [-34.64,32.42],[15.4,32.42],[34.11,32.42],[50.87,32.42]
]){
 const y=.177;
 box(rail,metal,x,y,z,.36,.74,.32);box(0xffe19d,lantern,x,y+.74,z,.33,.144,.31);box(rail,metal,x,y+.88,z,.388,.058,.352);
 block(x,z,.36,.32,.42);halo(x,z,2.8,2.76,.61,true);
}
for(let [x,z,t] of [[-24.8,-12,'图书馆  ↑'],[15.9,7.06,'奥运体育馆  ↓'],[-40.6,-9.92,'工学院  ←'],[56.13,-40.81,'图书馆  ←']]){
 box(iron,metal,x,0,z,.92,1.87,.133);box(0x835846,metal,x,1.87,z,.92,.31,.133);
 sign(t,x,1.6,z+.071,.84,.223);sign('CAU',x,2.012,z+.071,.6,.184);
 for(let j=0;j<5;j++)box(0xa6a197,metal,x-.16,.88+j*.105,z+.071,.42,.013,.015);
 block(x,z,.92,.14,.52)
}

// The engineering school is a single connected building with an eastern courtyard.
yield [40,240,'工学院与体育馆'];
const engineeringFootprint=engineering({box,flat,face,front,tube,post,oval,hoop,block,halo,sign,tree,group,pick,tone,R,rnd,K,info});
for(let x of [-64,-74])for(let z of [-119,12,28,52])tree(x,z,R(7.9,12.1));
for(let z of [-106.9,-98.9,-91.7,-37.3,-18.6])tree(-62.4,z,R(7.6,10.5),2.63,1);
seed=312343;
// Same venue footprint and walk context, revised façades and split roof.
yield;
arena({K,group,face,box,block,tone,tube,halo,sign,arenaBand});
const GX=8,GZ=65.6;
// Three speculative flagstaffs were in front of the left-hand lettering in the
// old model. The west elevation in the supplied photographs is unobstructed.
group('12 体育馆/北侧副馆侧梯');
for(let z of [GZ-3.1]){
 if(z<100)block(19.01,z,10.288,5.21);
 for(let j=0;j<27;j++)box(0xc1bdb6,stone,GX+6+j*.37,0,z,.38,.175*(j+1),5.23);
 for(let s of [-1,1]){let Z=z+2.5*s;for(let j=0;j<27;j+=3)post(rail,metal,GX+6+j*.37,.175*j,Z,.045,1.26);
 tube(white,metal,[GX+6,1.16,Z],[GX+15.99,5.89,Z],.079)}
}
// Independent seed at the edge of the venue. Same planting and skyline as the
// previous survey, independent of the number of end caps in the venue mesh.
seed=2305147485;
for(let j=0;j<12;j++){tree(GX-4.7,GZ+3.92+j*7.4,R(5.1,6.18),1.97);tree(GX+4.2+j*5.14,GZ-4.1,5.42,1.78)}

yield;
cityDetail({box,flat,face,front,tube,post,oval,hoop,block,halo,sign,tree,group,pick,tone,R,rnd,K,info});
const furniture=addProps({box,flat,block,group,K});
// Preserve the planting stream independently of parking occupancy.
const seedBeforeVideo=37126288;
seed=seedBeforeVideo;
yield;
videoSite({box,flat,face,front,tube,post,oval,hoop,block,halo,sign,tree,group,pick,tone,R,rnd,K,info,map,plants,...furniture});
seed=seedBeforeVideo;
// Ground luminaires stay in their original beds when a planting is removed.
const emptyBeds=[];
const sharedApi={snowSupports,vacantBed:()=>emptyBeds.push(plants.length),planting:v=>customPlanting=v,engineeringFootprint,box,flat,face,front,tube,post,oval,hoop,block,halo,sign,tree,group,pick,tone,R,rnd,K,info,map,plants,...furniture,lawn,bench,planter};
seed=204915;
yield;
winterSite(sharedApi);
seed=seedBeforeVideo;
// Keep entrance collisions, lights, trees, shelters and the map on
// the same grid as the building, including the two small service wings.
function courtSpan(){
 const rows=[obstacles,ao,lights,signs,info,map,snowSupports],counts=rows.map(a=>a.length),n=plants.length;
 return ()=>{
  rows.forEach((a,k)=>{for(let i=counts[k];i<a.length;i++)a[i].court=true});
  for(let i=n;i<plants.length;i++){
   const p=plants[i]; p[0]=DX(rx(p[0]));p[1]=localZ(p[0],rz(p[1]))
  }
 }
}
yield [44,240,'宿舍与教学楼'];
const closeDorm=courtSpan();
dorm(sharedApi);closeDorm();
yield;
eastCourt(sharedApi);
yield;
climbing(sharedApi);
libraryPlanters(sharedApi);
seed=172971;
yield;
streetDetail(sharedApi);
seed=50712;
yield [48,240,'校园道路与广场'];
const layout=grounds(sharedApi);
yield;
westCorner(sharedApi,layout);
yield [52,240,'草坪与灌木'];
yield* garden({face,group,tone,K,map,plants,emit});
kerb({box,flat,face,front,tube,post,oval,hoop,block,halo,sign,tree,group,pick,tone,R,rnd,K,info,map,plants});
yield;
fieldWalk(sharedApi,layout);
portal({box,flat,face,front,tube,post,oval,hoop,block,halo,sign,tree,group,pick,tone,R,rnd,K,info,map,plants});
// Append these trees last so existing plant slots, props and seeds stay fixed.
const beforeSouth=seed;seed=20241016;
yield [60,240,'南区建筑'];
southCampus({...sharedApi,emit},layout);
yield;
mainHall({...sharedApi,emit});
seed=12677;
yield [64,240,'东西区步道'];
westWalk(sharedApi,layout);
seed=481723;
yield;
eastWalk(sharedApi,layout);
firstHall(sharedApi,layout);
firstApproach(sharedApi,layout);
seed=195312;
secondHall(sharedApi,layout);
secondApproach(sharedApi,layout);
northGarden(sharedApi,layout);
facultyCourts(sharedApi,layout);
yield;
seed=68721;
market(sharedApi,layout);
seed=20261223;
dining(sharedApi,layout);
yield;
seed=20261224;
westAcademic(sharedApi,layout);
yield;
seed=318476;
lanternWalk(sharedApi,layout);
yield;
seed=418172;
gateWalk(sharedApi,layout);
yield;
seed=946132;
northernYard(sharedApi,layout);
yield;
seed=729513;
outerAvenue(sharedApi,layout);
seed=219219;
oldGate(sharedApi,layout);
yield;
neBoundaryScene(sharedApi,layout);
northeastStreets(sharedApi,layout,parkedCycle);
seed=693715;
northLane(sharedApi,layout,parkedCycle);
seed=858631;
eastThreshold(sharedApi,layout);
seed=197282;
southVerge(sharedApi,layout);
southeastParking(sharedApi,layout);
seed=beforeSouth;
group('09 小品/埋地照树灯');
for(let j=0;j<plants.length;j++){
 let [x,z,h,r,style]=plants[j];
 const slot=j+emptyBeds.filter(i=>i<=j).length;
 if(style===2||z<-126||z>58||x>62||x<-66||slot%3!==0)continue;
 let xx=x+.39,zz=z-.41,y=map.some(([a,b,w,d,t])=>t===1&&abs(a-xx)<w/2&&abs(b-zz)<d/2)?.175:(x<-43||x>59||z>43?-.021:.03);
 post(0x4a5150,metal,xx,y-.025,zz,.146,.048,14);
 post(0xead9b5,light,xx,y+.023,zz,.098,.014,14);halo(xx,zz,1.85,1.85,.57);
 info.push([xx,y+.08,zz,.46]);
}
flush();
yield [68,240,'地形与路面'];
const surface=terrain?.finish(face,group);flush();
yield [71,240,'校园树木'];
const data=fitData({obstacles,ao,lights,signs,plants,info,map,snowSupports,bounds,layout});
// Survey the planting points once. Fitting each branch vertex independently
// stretches trunks into ellipses and shears crowns across the grid breaks.
for(const fraction of groveBatches({plants:data.plants,trimNearTrees,emit:b=>output(terrain?terrain.lift(b):b),tone,K})){
 yield [71+Math.floor(fraction*7),160];
}
if(terrain){
 data.surface=surface;
 for(const t of data.signs)t.y+=altitude(t.x,t.z);
 for(const i of data.info)i[1]+=altitude(i[0],i[2]);
}
climbAccess(data);
protectLandings(data);
return data;
}
