// Three views of the climbing area at the south-east end of residence 3.
// Width and height are estimates from the adjacent storeys. The editable
// section lines are dimensioned against the 602 x 791 front survey. Each
// joint has an independent offset from the corner plane in site metres.
import {altitude} from './relief.mjs';
const {sin,cos,PI,floor,round,hypot,max,min,sqrt}=Math;
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const mul=(a,t)=>[a[0]*t,a[1]*t,a[2]*t];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit=a=>mul(a,1/(hypot(...a)||1));
const mix=(a,b,t)=>add(a,mul(sub(b,a),t));
const up=[0,1,0],sn=.4,cs=sqrt(1-sn*sn),right=[cs,0,-sn],out=[sn,0,cs];
const D=24.2, focal=41.65*D;
const joint=(X,Y,depth,height=null)=>{
 const width=(X-300)*(D-depth)/focal;
 const p=add([166.50,height??1.65+(675-Y)*(D-depth)/focal,39.77],add(mul(right,width),mul(out,depth)));
 p.xy=[X,Y];return p
};
const ground=(x,z)=>altitude(x,z)-.34-.031;
const foot=(X,d)=>{let p=joint(X,746,d);p[1]=ground(p[0],p[2])-.018;return p};
const withY=(p,h)=>[p[0],h,p[2]];
const groundPt=(x,z,offset=0)=>[x,ground(x,z)+offset,z];
const back=[170.35,0,31.02],height=15.27;
const railLine=[[163.44,39.47],[162.9,42.68],[162.9,44.20],[164.56,44.24],[167.80,42.04],[170.32,37.88],[170.41,33.05],[167.17,33.05]];
export function climbAccess(data){
 const barriers=[[163.42,35.44,169.57,40.49],[167.15,30.86,170.6,36.12],
 [162.66,38.61,169.34,41.99],[162.68,41.70,168.32,43.05],[162.67,42.65,166.51,44.34],
 [168.34,36.14,170.53,39.42],[166.26,40.46,168.88,42.16]];
 data.obstacles.push(...barriers,[173.28,41.13,173.60,41.45]);
 data.lights.push([173.44,41.29,5.76,6.36,.235],[160.18,41.64,6.3,5.51,.174]);
 for(const [a,b,c,d] of barriers.slice(0,2)){
  data.ao.push([(a+c)/2,(b+d)/2,c-a,d-b,.63,.45]);
  data.layout.buildings.push([a,b,c,d,3])
 }
 for(let i=1;i<railLine.length;i++){
  const [x,z]=railLine[i-1],[u,v]=railLine[i];
  let count=Math.ceil(hypot(x-u,z-v)/.24);
  for(let j=0;j<=count;j++){
   const a=x+(u-x)*j/count,b=z+(v-z)*j/count;
   data.obstacles.push([a-.081,b-.081,a+.081,b+.081])
  }
 }
 data.layout.pads.push([162.4,30.68,175.05,47.1,'pave']);
 data.layout.pins.push(['攀岩墙',166.9,39.9,168.4,46.12,1])
}
export function climbing(api){
 const {face,box,tube,tone,group,K}=api;
 const {rockPanel:paint,resin,crashPad:pad,gripBolt:bolt,metal}=K;
 const stage=name=>group('11 东翼实尺/公三攀岩场 · '+name);
 let state=1217409;
 const rand=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
 const pick=a=>a[floor(rand()*a.length)],range=(a,b)=>a+rand()*(b-a);
 const bar=(a,b,r=.023,c=0x62676a,n=7,cap=false)=>tube(c,metal,a,b,r,r,n,cap);
 const trim=0x242d37,rail=0x424b56,galv=0xa3aeb6;
 const lagoon=0x18ccb9,mint=0x63e0ce,cyan=0x32b4dd,ice=0xb0e5ee,
       sea=0x1a92c4,blue=0x2177b1,navy=0x184c83,lemon=0xf0db85,
       lime=0xe1eaa1,coral=0xf05f99,pink=0xf693b5,lilac=0xd9b9e4,
       fog=0xf4f4e6,orchid=0xd6a6d8;
 const surfaces=[],edges=new Map();
 function side(a,b){
  const key=p=>p.map(j=>j.toFixed(3)).join('/');
  const id=[key(a),key(b)].sort().join('|');
  if(!edges.has(id))edges.set(id,[a,b])
 }
 // Store the actual tangent frame of each facet. The hold bases and the
 // countersunk bolt rings use exactly the same plane as the painted sheet.
 function tri(c,a,b,d,which='front'){
  const A=sub(b,a),B=sub(d,a),ab=cross(A,B),size=hypot(...ab)/2;
  if(size<.00004)return;
  const n=unit(ab),e=unit(cross(up,n)),f=cross(n,e);
  face(c,paint,a,b,d);
  surfaces.push({a,b,d,n,e,f,size,which})
 }
 function panel(c,points,which='front'){
  for(let j=0;j<points.length;j++){
   let a=points[j],b=points[(j+1)%points.length];side(a,b);
   if(j&&j+1<points.length)tri(c,points[0],a,b,which)
  }
 }
 const P=(c,...points)=>panel(c,points);
 const R=(c,...points)=>panel(c,points,'east');
 const W=(c,...points)=>panel(c,points,'west');
 stage('折面与两翼');
 const A=foot(180,.18),B=foot(264,.56),C=foot(352,.72),E=foot(425,-.46);
 const a=joint(180,590,.18),b=joint(282,576,.63),c=joint(366,520,.88),e=joint(425,537,-.46);
 const l=joint(161,546,1.08),m=joint(264,526,1.48);
 const L=joint(135,404,1.56),M=joint(239,371,2.33),N=joint(380,415,1.65),O=joint(445,447,-.12);
 const F=joint(71,272,2.81),G=joint(172,218,3.29),I=joint(241,225,3.92),J=joint(390,230,3.54),K1=joint(435,275,2.56),V=joint(494,317,1.36);
 const p=joint(21,186,1.61),q=joint(122,115,3.89),r=joint(193,114,3.22),s=joint(399,128,2.81),
       t=joint(498,132,3.51),u=joint(554,192,.05);
 const H=(x,y,v)=>joint(x,y,v,height);
 const T=[H(18,69,1.61),H(114,16,3.89),H(150,46,2.66),H(313,34,3.19),H(451,70,1.88),H(499,54,3.51),H(550,123,-.18)];
 // Low vertical bouldering panels. The break does not run horizontally
 // across the entire wall. It rises from the left into the blue point.
 P(ice,A,B,b,a);P(0x62c9ee,B,C,c,b);P(mint,C,E,e,c);
 P(sea,a,b,m,l);P(navy,b,c,m);
 P(mint,l,m,M,L);P(0x1abcd2,m,c,M);P(sea,c,N,M);P(0x79cfec,c,e,O,N);
 P(lime,L,M,G,F);P(fog,M,I,G);P(coral,M,N,J,I);
 P(lagoon,N,K1,J);P(lemon,N,O,V,K1);
 P(sea,F,G,q,p);P(0x69bfe8,G,r,q);P(lilac,G,I,r);
 P(lime,I,J,s,r);P(pink,J,t,s);P(mint,J,K1,t);P(blue,K1,V,u,t);
 panel(orchid,[p,q,T[1],T[0]],'sign');
 P(ice,q,r,T[2],T[1]);P(0xdaa8dc,r,s,T[4],T[3],T[2]);P(lilac,s,t,T[5],T[4]);
 panel(orchid,[t,u,T[6],T[5]],'sign');
 const back0=withY(back,-.056),back1=withY(back,3.37),back2=withY(back,7.09),back3=withY(back,10.21),back4=withY(back,12.37);
 const e1=mix(e,back1,.56),e0=mix(E,back0,.56),e2=mix(O,back2,.56),e3=mix(V,back3,.56);
 R(0x66899e,E,e0,e1,e);R(0x617f95,e0,back0,back1,e1);
 R(0x6f89a6,e,e1,e2,O);R(0x718eab,e1,back1,back2,e2);
 R(0x7792b9,O,e2,e3,V);R(0x7088a5,e2,back2,back3,e3);
 const knee=[170.35,12.37,35.36],tip=[170.35,height,35.36];
 R(0x526d91,V,e3,knee,u);R(0x809aca,e3,back3,back4,knee);R(0x6e9ac4,u,knee,tip,T[6]);
 // The short return into the south bay has its own profile.
 const w0=[163.33,-.058,39.45],w1=withY(w0,a[1]),w2=withY(w0,l[1]),w3=withY(w0,L[1]),w4=withY(w0,F[1]),w5=withY(w0,p[1]),w6=withY(w0,height);
 W(0x58bbdf,w0,A,a,w1);W(blue,w1,a,l,w2);W(lagoon,w2,l,L,w3);
 W(0xedd57f,w3,L,F,w4);W(0x2272a5,w4,F,p,w5);W(0xbea1d7,w5,p,T[0],w6);
 // Enclose the back of the wall and cap the stepped projection.
 const rear=[167.15,0,31.02],end=[167.15,0,35.36];
 const flange=(x,X,y,Y,z)=>face(0x455d70,metal,[X,y,z],[x,y,z],[x,Y,z],[X,Y,z]);
 flange(167.15,170.35,-.056,12.37,31.02);flange(167.15,170.35,12.37,height,35.36);
 face(0x586475,metal,knee,back4,withY(rear,12.37),withY(end,12.37));
 const outline=[w6,...T,tip,withY(end,height),[163.33,height,35.36]];
 face(0x526473,metal,w0,w6,outline.at(-1),withY(outline.at(-1),-.056));
 face(0x4d657b,metal,withY(outline.at(-1),-.056),outline.at(-1),withY(end,height),withY(end,-.056));

 stage('面板分缝与包边');
 // Thin raised joints run across paint boundaries as well as along folds.
 for(const [a,b] of edges.values())bar(a,b,.009,0xa8b6bf,5);
 const seam=(f,a,b)=>{
  const line=(x,y)=>add(x,mul(f.n,y));
  bar(line(a,.002),line(b,.002),.0062,0x9dabb0,5);
 };
 for(const g of surfaces){
  if(g.which==='sign')continue;
  for(const [axis,step] of [[up,1.24],[g.which==='front'?right:[0,0,1],1.185]]){
   const points=[g.a,g.b,g.d],v=points.map(p=>dot(p,axis));
   for(let h=Math.ceil((min(...v)-.067)/step)*step+.067;h<max(...v);h+=step){
    const pts=[];
    for(let i=0;i<3;i++){
     const j=(i+1)%3;
     if((v[i]<h)!==(v[j]<h))pts.push(mix(points[i],points[j],(h-v[i])/(v[j]-v[i])))
    }
    if(pts.length===2&&hypot(...sub(...pts))>.012)seam(g,...pts)
   }
  }
 }
 // Continuous folded steel sill, anti-slip platform, kickboards, paired handrails.
 stage('顶层检修平台和护栏');
 const deck=(...points)=>{
  const z=points.map(p=>withY(p,height+.079));
  for(let i=1;i<points.length-1;i++){
   face(0x485463,metal,z[0],z[i],z[i+1]);
   face(0x252f39,metal,points[0],points[i+1],points[i])
  }
 };
 deck(w6,T[0],T[1],T[2]);deck(outline.at(-1),w6,T[2],T[3],T[4],tip);deck(T[4],T[5],T[6],tip);
 function railRun(a,b,level=height){
  const n=max(1,Math.ceil(hypot(...sub(b,a))/1.49)),Y=h=>level+h;
  const line=(u,h)=>withY(mix(a,b,u),Y(h));
  const shift=mul(unit(cross(sub(b,a),up)),.088);
  const a0=line(0,-.069),b0=line(1,-.069),a1=line(0,.168),b1=line(1,.168);
  face(0x283242,metal,a0,b0,b1,a1);
  face(0x344454,metal,sub(a1,shift),sub(b1,shift),b1,a1);
  for(const h of [.013,.174,.49,.747,1.098])bar(line(0,h),line(1,h),h<.2?.048:h>1?.033:.021,h<.2?trim:rail,8,true);
  for(let j=0;j<n;j++){
   bar(line(j/n,.078),line(j/n,1.112),.032,rail,8);
   bar(line(j/n,.10),line(j/n,.195),.052,trim);
  }
  bar(b1,line(1,1.1),.029,rail);
 }
 for(let i=1;i<outline.length;i++)railRun(outline[i-1],outline[i]);
 railRun(knee,back4,12.37);railRun(back4,withY(rear,12.37),12.37);
 // Pairs of belay rings below the edge instead of flags or event banners.
 for(let i=1;i<=7;i++){
  const a=outline[i],b=outline[i+1];
  for(const t of [.32,.72]){
   const origin=add(mix(a,b,t),mul(unit(cross(sub(b,a),up)),.093));
   const base=withY(origin,height-.074),u=unit(sub(b,a));
   for(let j=0;j<10;j++){
    const point=k=>add(add(base,mul(u,.063*cos(k*.2*PI))),[0,.089*sin(k*.2*PI),0]);
    bar(point(j),point(j+1),.012,galv,5)
   }
  }
 }
 // Dark angular summit emblem on each outer cap. No temporary event copy.
 stage('翼端山形标记');
 for(const [bl,br,tr,tl] of [[p,q,T[1],T[0]],[t,u,T[6],T[5]]]){
  const n=unit(cross(sub(br,bl),sub(tl,bl)));
  const pt=(x,y)=>add(mix(mix(bl,br,x),mix(tl,tr,x),y),mul(n,.026));
  const piece=(...p)=>face(0x142337,resin,...p.map(a=>pt(...a)));
  piece([.245,.251],[.458,.699],[.487,.531],[.36,.252]);
  piece([.466,.547],[.525,.728],[.781,.255],[.662,.255]);
  piece([.326,.255],[.657,.255],[.604,.351],[.385,.322]);
  piece([.633,.402],[.777,.464],[.729,.36]);
  for(let i=0;i<9;i++){
   let pt2=j=>pt(.535+.037*cos(j*.69813),.801+.045*sin(j*.69813));
   face(0x152332,resin,pt(.535,.801),pt2(i),pt2(i+1))
  }
  for(const [x,w] of [[.26,.116],[.393,.075],[.489,.202],[.705,.063]])piece([x,.136],[x+w,.136],[x+w,.189],[x,.189])
 }

 // Recess, socket and fixing plate are separate meshes. Scattered holds are
 // deterministic in metre space. No colour or geometry depends on screen size.
 stage('仿岩点、螺母孔和大造型');
 const grid=new Map(),grips=[0x23344b,0x454751,0x27568b,0x384854,0x614e55,0x3c4472,
  0x263c43,0x779197,0x79475e,0x375f58,0x39675b,0x876453,0xaeb4a2,0xa04364,
  0xaa7664,0x546e78,0x264890,0x775742,0x53998c,0x334255,0xd2cca5];
 const key=(i,j,k)=>i+2048*(j+256*k);
 function clear(p,r,commit){
  const [i,j,k]=p.map(q=>Math.floor(q/.82));
  for(let x=i-1;x<=i+1;x++)for(let y=j-1;y<=j+1;y++)for(let z=k-1;z<=k+1;z++){
   const a=grid.get(key(x,y,z));
   if(a)for(const [q,w] of a){
    if((q[0]-p[0])**2+(q[1]-p[1])**2+(q[2]-p[2])**2<(r+w+.026)**2)return false
   }
  }
  if(commit){
   const id=key(i,j,k);if(!grid.has(id))grid.set(id,[]);
   grid.get(id).push([p,r])
  }
  return true
 }
 function basis(g,p,angle){
  const U=add(mul(g.e,cos(angle)),mul(g.f,sin(angle)));
  const V=cross(g.n,U);
  return (a,b,c)=>add(add(p,mul(U,a)),add(mul(V,b),mul(g.n,c)))
 }
 function disk(p,g,r,c,k=bolt,n=8){
  let p1=add(p,mul(g.e,r));
  for(let i=1;i<=n;i++){
   const phi=2*PI*i/n;
   let p2=add(p,add(mul(g.e,r*cos(phi)),mul(g.f,r*sin(phi))));
   face(c,k,p,p1,p2);p1=p2
  }
 }
 function fix(p,g,size){
  const bump=t=>add(p,mul(g.n,t));
  disk(bump(.0015),g,size,0x1b232c);
  if(size>.011){
   disk(bump(.003),g,size*.74,0x98a1a2);
   disk(bump(.004),g,size*.362,0x212b35,bolt,6)
  }
 }
 function join(a,b,c,shade){
  for(let j=0;j<a.length;j++){
   let i=(j+1)%a.length;
   face(tone(c,shade*(.98+.02*cos(j*2.2))),resin,a[j],a[i],b[i],b[j])
  }
 }
 function hold(g,p,w,c,tilt,kind,st=.72){
  const at=basis(g,p,tilt),large=w>.119;
  // Bevelled polyhedral volumes, rolled deep jugs, edges and rounded slopers.
  if(kind===3){
   const outline=[[-.95,-.54],[.91,-.79],[.18,1.068]];
   const ring=(s,d,t)=>outline.map(([x,y])=>at(w*(x*s+t*.076),w*(y*s-.038*t),w*d));
   const r0=ring(1,-.013,0),r1=ring(.946,.082,0),r2=ring(.225,.48,1);
   join(r0,r1,c,.729);join(r1,r2,c,1);
   face(tone(c,1.13),resin,...r2);
   for(const [x,y] of outline)fix(at(x*w*.83,y*w*.83,w*.157),g,w*.037);
   fix(at(.087*w,-.067*w,w*.48),g,min(.027,.077*w));return
  }
  if(kind===2){
   let prev;
   const warp=x=>.426*(2*x*x-1);
   for(let i=0;i<=13;i++){
    const x=-1+i*2/13;
    const t=.13+.88*Math.pow(1-x*x,.64);
    const section=[];
    for(let j=0;j<10;j++){
     const phi=2*PI*j/10;
     section.push(at(w*x,w*(warp(x)+.32*t*sin(phi)),w*t*(.255+.289*cos(phi))))
    }
    if(prev)join(prev,section,c,1);
    if(!i||i===13)for(let j=0;j<10;j++)face(c,resin,at(w*x,w*warp(x),w*t*.255),section[j],section[(j+1)%10]);
    prev=section
   }
   fix(at(0,-.426*w,w*.55),g,min(.026,.16*w));return
  }
  const count=large?15:w>.067?9:7,h=kind===0?.483:kind===1?.65:.54;
  const phase=range(0,PI*2),shift=range(-.19,.19);
  const outline=Array.from({length:count},(_,i)=>{
   const t=i*2*PI/count;
   const r=1+.131*sin(2*t+phase)+.08*sin(3*t+phase*.47)+.04*cos(5*t+phase);
   return [r*cos(t),st*r*sin(t)]
  });
  const profile=kind===1?[[.79,-.042,0],[.92,.27,.17],[1,.69,.36],[.76,.92,.29],[.28,1,0]]:
   large?[[.962,-.023,0],[.993,.32,.02],[.86,.71,.072],[.56,.926,.052],[.255,1,0]]:
   [[1,-.071,0],[.94,.56,.04],[.56,.94,.05],[.252,1,0]];
  let last;
  for(const [s,d,off] of profile){
   const ring=outline.map(([x,y])=>at(w*(x*s+shift*d),w*(y*s+off),w*h*d*(1+.081*x*(1-d))));
   if(last)join(last,ring,c,d>.79?1:d>.5?.944:.76);last=ring
  }
  const mid=at(shift*w,0,w*h);
  for(let i=0;i<count;i++)face(c,resin,mid,last[i],last[(i+1)%count]);
  fix(mid,g,min(.022,w*.173));
 }
 // Project only the hand-measured centres of the distinctive individual holds,
 // then solve for their 3D positions on the corresponding triangles.
 const eye=add([166.5,1.65,39.77],mul(out,D));
 function aim(x,y){
  const dir=sub(joint(x,y,0),eye);
  let closest=Infinity,hit;
  for(const g of surfaces){
   if(g.which!=='front')continue;
   const den=dot(g.n,dir);if(den>=-.0001)continue;
   const t=dot(g.n,sub(g.a,eye))/den;
   if(t<=0||t>=closest)continue;
   const p=add(eye,mul(dir,t));
   const pts=[g.a,g.b,g.d];
   if(pts.some((o,i)=>dot(cross(sub(pts[(i+1)%3],o),sub(p,o)),g.n)<-.0001))continue;
   closest=t;hit=[g,p]
  }
  return hit
 }
 const marked=[
  [127,204,.193,0x438561,.99,1],[154,249,.226,0x1d2432,-.39,2],[114,278,.20,0x783651,.066,3],
  [188,332,.17,0x3e5a7c,1.27,0],[336,249,.235,0x233b6b,.69,2],[322,265,.103,0x395688,-.32,0],
  [355,296,.191,0xb6b5bd,-.81,0],[327,312,.122,0x163350,.37,2],[337,366,.272,0x81385d,-1.18,1,.4],
  [463,327,.191,0x973957,.72,3],[438,361,.189,0x996b68,-.63,3],[450,389,.213,0x393039,.46,3],
  [196,397,.174,0x394353,-.34,1],[282,389,.095,0x63688a,.14,0],[357,414,.121,0xa84c75,.08,0],
  [193,444,.201,0x1b2d36,.018,1,.55],[229,469,.155,0x258872,-.11,0],
  [216,498,.142,0x242747,1.12,1],[231,522,.17,0x3b4052,-.4,0,.3],
  [332,443,.292,0x315191,.29,3],[412,519,.153,0x222b48,-.28,3],
  [219,603,.234,0x9c254b,.53,2],[258,609,.189,0xa3b4b7,-.34,2],
  [228,649,.182,0xad2146,1.18,1],[304,631,.201,0x9897a2,.45,0],
  [304,668,.261,0x1b416e,.47,3],[338,669,.348,0x13689b,.75,3],
  [402,597,.154,0x2d7f78,1.11,0]
 ];
 for(let [x,y,size,c,tilt,kind,st] of marked){
  const hit=aim(x,y);if(!hit)continue;
  if(clear(hit[1],size*1.14,true))hold(...hit,size,c,tilt,kind,st)
 }
 for(const g of surfaces){
  if(g.which==='sign')continue;
  const {a,b,d,n,size}=g;
  const u=sub(b,a),v=sub(d,a),mean=(a[1]+b[1]+d[1])/3;
  const density=mean<3.31?11.3:mean<5.6?6.1:mean<9?3.17:mean<12.3?2.58:1.92;
  const count=floor(size*density+rand()),extra=mean>5?.07:.034;
  const edgeLengths=[hypot(...u),hypot(...v),hypot(...sub(d,b))];
  for(let j=0;j<count;j++){
   for(let attempt=0;attempt<5;attempt++){
    let s=rand(),t=rand();if(s+t>1){s=1-s;t=1-t}
    const p=add(a,add(mul(u,s),mul(v,t)));
    if(p[1]<.205||p[1]>height-.126)continue;
    const width=range(.031,.073)+extra*rand()**4;
    if(2*size*min(t/edgeLengths[0],s/edgeLengths[1],(1-s-t)/edgeLengths[2])<width*.81)continue;
    if(!clear(p,width,true))continue;
    const shape=rand(),large=width>.095;
    hold(g,p,width,pick(grips),range(-PI,PI),large&&shape<.15?3:large&&shape<.23?2:shape>.73?1:0,range(.43,.956));break
   }
  }
  // Unoccupied threaded sockets in a staggered panel grid.
  const originU=dot(g.a,g.e),originV=dot(g.a,g.f),u1=dot(u,g.e),u2=dot(v,g.e),v1=dot(u,g.f),v2=dot(v,g.f);
  const det=u1*v2-u2*v1;
  for(let i=Math.ceil((originV+min(0,v1,v2))/.278);i<=(originV+max(0,v1,v2))/.278;i++){
   const y=i*.278-originV;
   for(let j=Math.floor((originU+min(0,u1,u2))/.298)-1;j<=(originU+max(0,u1,u2))/.298;j++){
    const x=j*.298+(i%2?.149:0)-originU;
    const s=(x*v2-y*u2)/det,t=(u1*y-v1*x)/det;
    if(s<=0||t<=0||s+t>=1)continue;
    const p=add(a,add(mul(u,s),mul(v,t)));
    if(clear(p,.015,false))disk(add(p,mul(n,.0038)),g,.0125,0x384451,bolt,6)
   }
  }
 }

 // Thin, draped rubber apron. Move the grade breaks with the existing
 // terrain so contact shadows meet the base even on the south crossfall.
 stage('灰蓝缓冲地坪');
 const strip=(a,b,k=pad,c=0x697f89)=>{
  let [x,z]=a,[X,Z]=b;
  face(c,k,groundPt(x,z,.009),groundPt(x,Z,.009),groundPt(X,Z,.009),groundPt(X,z,.009))
 };
 for(const [x,X,z,Z] of [[163.53,172,31,41],[161.35,163.53,41,46.13],[163.53,172,41,46.13]]){
  const w=Math.ceil((X-x)/.8),h=Math.ceil((Z-z)/.8);
  for(let i=0;i<w;i++)for(let j=0;j<h;j++){
   strip([x+i*(X-x)/w,z+j*(Z-z)/h],[x+(i+1)*(X-x)/w,z+(j+1)*(Z-z)/h]);
  }
 }
 // Drain with cast surround and a recessed grooved lid.
 const X=168.14,Z=45.33;
 const circ=(r,t,d=.014)=>groundPt(X+cos(t)*r,Z+sin(t)*r,d);
 for(let i=0;i<36;i++){
  let a=i*PI/18,b=a+PI/18;
  face(0x4c555c,metal,circ(.312,a),circ(.362,a),circ(.362,b),circ(.312,b));
  face(0x41464a,metal,circ(.312,a),circ(.312,b),circ(0,0))
 }
 for(let i=-5;i<=5;i++){
  let q=i*.049,d=sqrt(.282**2-q*q);
  bar(groundPt(X+q,Z-d,.016),groundPt(X+q,Z+d,.016),.006,0x65717c,5)
 }
 stage('拼色落地垫');
 function mat(x,z,width,len,h,col,rotation){
  const s=sin(rotation),c=cos(rotation);
  const at=(u,v,y)=>{
   let X=x+c*u-s*v,Z=z+s*u+c*v;
   return groundPt(X,Z,y+.013)
  };
  const loop=(inset,dy)=>{
   const w=width*.5-inset,d=len*.5-inset,r=.049;
   return [[-w+r,d],[w-r,d],[w,d-r],[w,-d+r],[w-r,-d],[-w+r,-d],[-w,-d+r],[-w,d-r]].map(([u,v])=>at(u,v,dy))
  };
  let last;
  for(let [offset,dy] of [[.021,0],[0,.018],[0,h-.029],[.021,h]]){
   const a=loop(offset,dy);
   if(last)for(let j=0;j<a.length;j++){
    let l=(j+1)%a.length;face(tone(col,dy<h?.86:1.02),pad,last[j],last[l],a[l],a[j])
   }
   last=a
  }
  for(let j=0;j<8;j++)face(col,pad,at(0,0,h+.009),last[j],last[(j+1)%8]);
  for(let side of [-1,1]){
   const v=side*(len/2+.002);
   for(const u of [-.19,.19]){
    face(0x333849,pad,at(u-.025,v,.026),at(u+.025,v,.026),at(u+.025,v,h-.034),at(u-.025,v,h-.034));
   }
   face(0x293142,pad,at(-.202,v+.005*side,h-.064),at(.202,v+.005*side,h-.064),at(.202,v+.005*side,h-.031),at(-.202,v+.005*side,h-.031))
  }
 }
 mat(164.07,42.46,1.66,2.411,.228,0x24549e,-.025);
 mat(165.48,42.023,1.05,2.186,.221,0xdbac46,-.025);
 mat(166.55,41.52,1.04,1.477,.231,0x25579a,-.074);
 mat(167.58,41.07,.93,1.30,.174,0x2e66a6,-.185);
 // Interlocking galvanised barriers. Each panel is a separate bent tube with
 // small saddles and two bowed feet sitting on the actual paving.
 stage('镀锌隔离栏与弧形脚架');
 function barricade(x,z,X,Z){
  const length=hypot(X-x,Z-z),dx=(X-x)/length,dz=(Z-z)/length;
  const point=(u,y,v=0)=>groundPt(x+u*dx-v*dz,z+u*dz+v*dx,y+.012);
  const line=(a,b,r=.021,col=galv)=>bar(a,b,r,col,8);
  const sides=[1,-1],width=length-.065,lo=.034,hi=lo+width;
  let y=.239,Y=1.148,rounding=.108;
  line(point(lo,y),point(hi,y));
  line(point(lo+rounding,Y),point(hi-rounding,Y));
  for(let side of sides){
   const u=side===1?hi:lo;
   line(point(u,.139),point(u,Y-rounding));
   for(let i=0;i<6;i++){
    const curve=j=>point(u+side*rounding*(cos(j*PI/12)-1),Y-rounding+rounding*sin(j*PI/12));
    line(curve(i),curve(i+1));
   }
   const post=u-side*.164;
   line(point(post,.146),point(post,y));
   for(let i=0;i<12;i++){
    const p=j=>point(post,.026+.14*sin(j*PI/12),.224*cos(j*PI/12));
    line(p(i),p(i+1),.019,0x727c83);
   }
   for(const k of sides)bar(point(post,.013,k*.224),point(post,.044,k*.224),.03,0x393e43,8,true);
  }
  let n=round(width/.163);
  for(let i=1;i<n;i++){
   let u=lo+width*i/n;
   line(point(u,y),point(u,Y),.0094,0x8e989e)
  }
  for(const h of [.397,.895])line(point(hi,h),point(length+.027,h),.012,0x7c8081);
 }
 for(let j=1;j<railLine.length;j++){
  const [x,z]=railLine[j-1],[X,Z]=railLine[j];
  const n=Math.ceil(hypot(X-x,Z-z)/2.51);
  for(let i=0;i<n;i++){
   barricade(x+(X-x)*i/n,z+(Z-z)*i/n,x+(X-x)*(i+1)/n,z+(Z-z)*(i+1)/n)
  }
 }

 // Cylindrical path light on the east approach.
 stage('东侧步道灯');
 const lightX=173.44,lightZ=41.29;
 const ly=ground(lightX,lightZ);
 const st=(y,r,Y,R,col,k=metal,n=16)=>tube(col,k,[lightX,y,lightZ],[lightX,Y,lightZ],r,R,n);
 st(ly-.088,.187,ly+.119,.174,0x404953);
 st(ly+.119,.107,5.06,.064,0x66717a);
 st(5.04,.074,5.166,.229,0x343c45);
 st(5.166,.216,5.41,.284,0xfff4cd,K.light);
 st(5.41,.344,5.476,.344,0x434e58);
 st(5.476,.344,5.556,.063,0x343a40);

}
