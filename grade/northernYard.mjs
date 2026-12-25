// December walk 1. North side of the library, then clockwise along the river.
// Distances from the north bend follow the existing, surveyed road polyline.
import {DX,localZ,SX,SZ} from './survey.mjs';
import {siteTools} from './siteTools.mjs';
import {riverPoint} from './northernYardPlan.mjs';
import {riverBalconies} from './neBoundaryStreet.mjs';
export {northernTrail,northernViews} from './northernYardPlan.mjs';

const both=[-1,1],rad=Math.PI/180;
const steel=0xa4aaad,iron=0x444d54,dark=0x202931,ivory=0xe8e9e3;
// A separate north-south scale applies beside apartment 3. Convert at each
// vertex, including the ends of slanted rails and the sides of tyre rims.
function local([x,y,z]){
 const u=DX(x);
 return [u,y,localZ(u,z)]
}
function extent(api,x,z,w,d,light,...args){
 const l=DX(x-w/2),r=DX(x+w/2),u=(l+r)/2,n=localZ(u,z-d/2),s=localZ(u,z+d/2);
 if(light)api.halo(DX(x),localZ(DX(x),z),r-l,s-n,...args,true);
 else api.block(u,(n+s)/2,r-l,s-n,...args)
}
// Frame axes are right, up and back. Heading is clockwise from north.
function frame(api,x,z,heading=0,y=0){
 const a=heading*rad,C=Math.cos(a),S=Math.sin(a);
 const pt=(u,h,v)=>[x+C*u-S*v,y+h,z+S*u+C*v];
 const face=(c,k,...p)=>api.face(c,k,...p.map(q=>local(pt(...q))));
 const rod=(c,k,p,q,r,t=r,n=6,cap=false)=>api.tube(c,k,local(pt(...p)),local(pt(...q)),r,t,n,cap);
 function box(c,k,u,h,v,w,H,d){
  const l=u-w/2,r=u+w/2,n=v-d/2,s=v+d/2,t=h+H;
  face(c,k,[l,h,s],[r,h,s],[r,t,s],[l,t,s]);
  face(c,k,[r,h,n],[l,h,n],[l,t,n],[r,t,n]);
  face(c,k,[r,h,s],[r,h,n],[r,t,n],[r,t,s]);
  face(c,k,[l,h,n],[l,h,s],[l,t,s],[l,t,n]);
  face(c,k,[l,t,s],[r,t,s],[r,t,n],[l,t,n]);
  face(c,k,[l,h,n],[r,h,n],[r,h,s],[l,h,s])
 }
 const flat=(c,k,u,h,v,w,d)=>face(c,k,[u-w/2,h,v+d/2],[u+w/2,h,v+d/2],[u+w/2,h,v-d/2],[u-w/2,h,v-d/2]);
 function block(u,v,w,d,ao=0){
  const [X,,Z]=pt(u,0,v);
  const W=Math.abs(C)*w+Math.abs(S)*d,D=Math.abs(S)*w+Math.abs(C)*d;
  if(Math.min(Math.abs(C),Math.abs(S))<.002)return extent(api,X,Z,W,D,false,ao);
  // Clip the oriented footprint into thin horizontal slices. One axis-
  // aligned obstacle around a diagonal coach would block both lanes.
  const poly=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>pt(u+a*w/2,0,v+b*d/2));
  const count=Math.ceil(D/.39);
  for(let i=0;i<count;i++){
   const z0=Z-D/2+i*D/count,z1=z0+D/count;
   let l=Infinity,r=-Infinity;
   for(let j=0;j<4;j++){
    const [x0,,a]=poly[j],[x1,,b]=poly[(j+1)%4];
    if(Math.min(a,b)>z1+1e-7||Math.max(a,b)<z0-1e-7)continue;
    for(const q of [z0,z1]){
     const X=x0+(x1-x0)*Math.max(0,Math.min(1,(q-a)/(b-a)));
     l=Math.min(l,X);r=Math.max(r,X)
    }
   }
   extent(api,(l+r)/2,(z0+z1)/2,r-l,z1-z0,false,ao,.26)
  }
 }
 function glow(u,v,w,d,a){
  const [X,,Z]=pt(u,0,v);
  extent(api,X,Z,w,d,true,a)
 }
 return {pt,face,rod,box,flat,block,glow}
}

// The three dark brush characters on the flanks sit at arbitrary yaw.
// These short tapered strokes follow the paint instead of floating labels.
const lettering=[
 [[2,1,8,1],[.7,4,9.3,4],[5,1,4.7,4.6,3.1,7.5,.6,9],[5,4.1,6.5,6.7,9.5,9]],
 [[3.5,.6,.7,3.1],[3.7,3.3,.4,6.4],[2.4,5,2.4,9.7],[5,1.4,9,1.4],[4,4.1,9.8,4.1],[7.7,4.1,7.7,9,6.2,9]],
 [[2.2,.3,.3,4],[1.5,2,1.5,9.6],[2.6,1.8,4.2,1.8,2.8,4.5,4.3,4.5,3.9,7.4,2.4,9.6],
  [2.7,5.8,4.2,8.1,6,9,9.7,9],[5,1.4,8.7,1.4,8.7,4.3,5,4.3],[4.5,2.8,9.5,2.8],
  [4.9,5.5,8.9,5.5],[4.6,7,9.4,7],[6.7,.3,6.7,8.5]]
];
function coachLivery(side,s){
 for(let i=0;i<3;i++)for(const line of lettering[i])for(let j=2;j<line.length;j+=2){
  const u=line[j-2],h=line[j-1],U=line[j],H=line[j+1],d=Math.hypot(U-u,H-h);
  const end=(v,y,w)=>[-.7+s*((1-i)*.62-(v-5+w*(H-h)/d)*.043),1.695-(y-5-w*(U-u)/d)*.047];
  const p=[end(u,h,.42),end(U,H,.27),end(U,H,-.3),end(u,h,-.46)];
  side(0x1e2730,0,1.255,...(s>0?p:p.reverse()))
 }
}

// 12 m single-deck coach. The corners and roof are swept, the lower
// skirts have real wheel openings, and the driver side differs from the
// door side. The primer, blank plate and reflections stay legible by day.
export function parkedCoach(api,x,z,heading,{y=-.121,lit=false,detail=true}={}){
 const {K,group}=api;
 const {plain,metal,frame:trim,light,window,lantern,slat}=K;
 const {face,rod,box,block,glow}=frame(api,x,z,heading,y);
 const blue=0x38609a,navy=0x213f72,white=0xf3f3ef,black=0x141b22,glass=0x243745;
 const front=-5.53,rear=5.59,R=1.241;
 group('25 校园/实拍客车 · 流线车身与内凹轮拱');
 block(0,0,2.46,11.81,.47);
 box(black,trim,0,.294,0,2.04,.894,11.22);
 // The cap-height dip and horizontal convexity belong to the glass too.
 const nose=(u,h)=>front-.44*Math.sqrt(Math.max(0,1-(u/R)**2))+.073*Math.max(0,h-1.12);
 const shifts=[-1,-.946,-.77,-.43,0,.43,.77,.946,1];
 function shell(s){
  const end=s<0?front:rear;
  const contours=s<0?
   [[.226,1,white,plain],[.5,1,white,plain],[.612,1,white,plain],[1.106,1,black,trim],[1.233,1,glass,window],[2.927,1,0x263947,window],[3.151,.99,black,trim],[3.278,.96,white,plain],[3.388,.874]]:
   [[.226,1,navy,plain],[.595,1,blue,plain],[1.33,1,white,plain],[1.912,1,black,trim],[2.047,1,glass,window],[3.151,.99,black,trim],[3.278,.96,white,plain],[3.388,.874]];
  function q(i,u){
   const [h,w]=contours[i],H=h+(s<0&&(i===3||i===4)?.151*u*u:0),U=u*R*w;
   return [U,H,s<0?nose(u*R,H):end+.237*Math.sqrt(1-u*u)]
  }
  for(let j=0;j<shifts.length-1;j++){
   const a=s*shifts[j],b=s*shifts[j+1];
   for(let i=0;i<contours.length-1;i++){
    const [,,c,k]=contours[i];
    face(c,k,q(i,a),q(i,b),q(i+1,b),q(i+1,a))
   }
   const p=q(contours.length-1,a),r=q(contours.length-1,b);
   if(Math.abs(a)===1||Math.abs(b)===1){
    const tip=Math.abs(a)===1?r:p;
    face(white,plain,p,r,[tip[0],tip[1],end])
   }else face(white,plain,p,r,[r[0],r[1],end],[p[0],p[1],end])
  }
 }
 shell(-1);shell(1);
 // Roof cove, rooftop A/C pod, inlet louvres and emergency hatches.
 face(white,plain,[-1.085,3.388,rear],[1.085,3.388,rear],[1.085,3.388,front],[-1.085,3.388,front]);
 box(0xd2d6d5,metal,0,3.384,.21,1.78,.143,3.92);
 box(white,plain,0,3.52,.2,1.7,.064,3.72);
 for(const v of [-3.33,3.91])box(0xbbc3c3,metal,0,3.382,v,.915,.051,.718);
 if(detail)for(const s of both)for(let j=0;j<6;j++)box(iron,slat,s*.438,3.582,-.92+j*.287,.65,.009,.101);
 // The front trim follows the slope and the curved glass, even at the edges.
 function frontBand(c,k,a,b,h,H,r,t,off=.014){
  const f=(q,y)=>[q,y,nose(q,y)-off];
  face(c,k,f(b,r),f(a,h),f(a,H),f(b,t))
 }
 for(const s of both){
  const strip=(c,k,a,b,h,H,r=h,t=H,d)=>s<0?frontBand(c,k,-b,-a,r,t,h,H,d):frontBand(c,k,a,b,h,H,r,t,d);
  strip(black,trim,0,.59,.213,.433,.213,.435);
  strip(black,trim,.59,.865,.213,.435,.209,.231);
  strip(iron,metal,0,.7,.524,.567,.551,.591);
  strip(black,trim,.697,.968,.535,.606,.57,.779);
  strip(black,trim,.968,1.157,.57,.779,.738,.988);
  strip(0xabbcc6,metal,.732,.958,.563,.593,.601,.724,.029);
  strip(0xd0dde2,metal,.958,1.145,.6,.724,.75,.919,.033);
  strip(black,trim,.84,1.136,.336,.384,.315,.456);
  strip(0xb4c4ce,metal,.942,1.077,.342,.358,.356,.393,.038);
  strip(0xe0ad5a,plain,1.137,1.17,.734,.906,.798,.936,.04);
  if(detail){
   const f=(u,h)=>[u,h,nose(u,h)-.061];
   rod(black,trim,f(s*.12,1.19),f(s*.777,1.462),.015,.015,5);
   rod(black,trim,f(s*.393,1.301),f(s*.893,1.644),.014,.012,5);
   rod(black,trim,[s*1.174,2.894,-5.48],[s*1.479,2.861,-6.049],.04,.033);
   rod(black,trim,[s*1.479,2.861,-6.049],[s*1.479,2.322,-6.08],.032,.024);
   box(black,trim,s*1.473,2.191,-6.089,.171,.427,.127);
   box(0x536474,metal,s*1.473,2.236,-6.018,.133,.32,.017)
  }
 }
 box(0x347c4c,metal,0,.281,-5.995,.449,.147,.042);
 rod(dark,metal,[0,.823,-5.96],[0,.823,-6.007],.09,.081,12,true);
 rod(steel,metal,[0,.823,-6.004],[0,.823,-6.013],.041,.044,10,true);
 if(lit){
  frontBand(0x121b22,trim,.219,.996,1.48,1.647,1.509,1.676,.051);
  for(let i=0;i<8;i++){
   const u=.26+i*.087;
   frontBand(0xe6f3ff,light,u,u+.068,1.51,1.618,1.513,1.621,.081)
  }
  glow(.52,-6.85,3.18,3.18,.47)
 }
 for(const s of both){
  function side(c,k,u,...pts){
   const p=pts.map(([v,h])=>[s*u,h,v]);
   face(c,k,...(s>0?p.reverse():p))
  }
  const pane=(c,k,u,v,V,h,H)=>side(c,k,u,[v,h],[V,h],[V,H],[v,H]);
  const cover=(a,b,c,k)=>{
   const p=[a[0]*s,a[1],front+a[2]],q=[a[0]*s,a[1],rear],r=[b[0]*s,b[1],rear],t=[b[0]*s,b[1],front+b[2]];
   face(c,k,...(s>0?[q,p,t,r]:[p,q,r,t]))
  };
  // Dark window gasket, individual panes, shallow upper reveals and a
  // short raked driver's window. A double-leaf door is on the right only.
  cover([R,1.924,.07],[R*.99,3.151,.148],black,trim);
  cover([R*.99,3.151,.148],[R*.96,3.278,.157],black,trim);
  cover([R*.96,3.278,.157],[R*.874,3.388,.166],white,plain);
  for(let j=0;j<7;j++){
   const v=-3.954+j*1.354;
   pane(j%3?glass:0x2a414c,window,R+.003,v,v+1.303,1.982,3.113);
   pane(0x52606a,metal,R+.005,v,v+1.303,3.058,3.084);
   if(detail){
    const end=v+1.29;
    side(0x415364,trim,R+.008,[end-.159,2.013],[end,2.013],[end,3.041],[end-.131,3.041]);
    pane(0x617281,metal,R+.014,end-.176,end-.162,2.68,3.023)
   }
  }
  pane(white,plain,R,front,rear,1.143,1.925);
  side(black,trim,R+.005,[front,.994],[-3.823,1.929],[-3.823,2.024],[front+.05,2.024]);
  side(glass,window,R+.009,[front+.068,1.181],[-4.071,1.991],[-4.071,3.115],[front+.186,3.115]);
  // Open arch rings, deep tyre barrels, turned metal hubs and dark bolts.
  const centers=[-3.102,3.024];
  const segment=(v,V,c)=>{
   pane(c,plain,R,v,V,.225,1.145);
   if(c===blue){
    pane(navy,plain,R+.004,v,V,.231,.435);
    pane(0x688cab,metal,R+.004,v,V,1.031,1.116)
   }
  };
  segment(front,centers[0]-.622,white);
  segment(centers[0]+.622,centers[1]-.622,blue);
  segment(centers[1]+.622,rear,blue);
  for(let j=0;j<2;j++){
   const v=centers[j],c=j?blue:white;
   const p=(i,r=.62)=>[v-r*Math.cos(Math.PI*i/10),.512+r*Math.sin(Math.PI*i/10)];
   for(let i=0;i<10;i++){
    const a=p(i),b=p(i+1);
    side(c,plain,R,a,b,[b[0],1.145],[a[0],1.145]);
    side(0x394146,trim,R+.003,p(i,.568),p(i+1,.568),b,a)
   }
   for(const t of both){
    const q=v+t*.594;
    pane(0x313539,trim,R-.011,q-.026,q+.026,.224,.514)
   }
   const n=detail?16:10;
   const circle=(i,r,u)=>[s*u,.515+Math.cos(i*2*Math.PI/n)*r,v+Math.sin(i*2*Math.PI/n)*r];
   for(let i=0;i<n;i++){
    const a=s*i,b=s*(i+1);
    for(const [u,r,U,t,C,k] of [[.923,.508,1.198,.508,0x1f2226,trim],[1.198,.508,1.216,.323,0x292d31,trim],[1.216,.323,1.177,.25,steel,metal]]){
     face(C,k,circle(a,r,u),circle(b,r,u),circle(b,t,U),circle(a,t,U))
    }
    face(i%2?0x777f82:0x6a737a,metal,circle(a,.25,1.177),circle(b,.25,1.177),[s*1.184,.515,v])
   }
   if(detail){
    rod(steel,metal,[s*1.174,.515,v],[s*1.227,.515,v],.128,.115,10,true);
    for(let i=0;i<8;i++){
     const [,h,z]=circle(i*2,.196,1.182);
     pane(0x252c30,trim,1.191,z-.024,z+.024,h-.025,h+.025)
    }
   }
  }
  pane(blue,plain,R+.005,1.86,rear,1.145,1.44);
  side(blue,plain,R+.008,[1.687,1.144],[1.862,1.144],[1.862,1.44]);
  for(const v of [-2.376,-1.009,.36,1.696,2.335,3.732,5.406]){
   pane(0x1e3854,trim,R+.011,v,v+.016,.273,1.145);
   if(v<2.2)pane(0xb5bcc1,metal,R+.013,v+.596,v+.777,.94,.978)
  }
  for(const v of [-4.034,-2.15,1.896,5.259])pane(0xe6a94b,plain,R+.017,v,v+.117,.509,.567);
  for(let j=0;j<8;j++)pane(0x25394f,slat,R+.014,4.063,5.211,.57+.073*j,.606+.073*j);
  if(s>0){
   pane(black,trim,1.263,-5.391,-4.145,.278,2.94);
   for(let i=0;i<2;i++)pane(0x263642,window,1.268,-5.317+i*.56,-4.803+i*.56,.493,2.84);
   pane(steel,metal,1.276,-5.31,-4.282,.297,.358)
  }
  if(detail){
   coachLivery(side,s);
   for(let j=0;j<12;j++){
    const p=i=>[-2.012+.134*Math.cos(i*Math.PI/6),1.663+.212*Math.sin(i*Math.PI/6)];
    side(0x977353,metal,1.257,[-2.012,1.663],p(j),p(j+1))
   }
   pane(ivory,plain,1.261,-2.036,-1.989,1.514,1.821)
  }
  box(0x7b2526,trim,s*1.095,.588,5.709,.123,.812,.074);
  for(let j=0;j<3;j++)box(j===1?0xeaab51:0xce3d35,plain,s*1.095,.691+j*.168,5.75,.102,.119,.023);
  if(lit)box(0xfcedc3,lantern,s*1.089,3.205,-5.455,.092,.032,.117)
 }
 box(0x43775b,metal,0,.602,5.837,.452,.153,.024);
 for(let i=0;i<4;i++)box(iron,slat,0,.896+i*.076,5.82,1.042,.032,.038)
}

// The paired rows of windows, garage opening and main library shell already
// exist in streetDetail, west and site. Fit new pieces to their actual edges.
function serviceLane(api,layout){
 const {box,post,rod,flat,block,quad,pad,glow,group,K}=siteTools(api,layout,'图书馆北路');
 const {metal,window,stone,frame:rim,light,plain,lantern}=K;
 const front=SZ(-146.12);
 // The two original pavement bounds meet at the east edge of the ramp.
 // Bridge the navigation inset at that seam on solid, level paving only.
 pad(-1.91,front+.016,2.16,-153.45);
 group('附楼灯窗、机架和检修梯');
 const south=(c,k,x,y,z,w,h)=>quad(c,k,[x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z]);
 for(let i=0;i<7;i++){
  const X=-16.275+1.88+3.734*i,x=SX(X);
  if(i!==1&&i!==4)for(let j=-1;j<=1;j++){
   const u=SX(X+j*.778);
   south(j===1?0xc9d5d3:0xe0e5db,K.lit,u,1.338,front+.151,.652,1.603);
   if(i===3||i===6)for(let m=-1;m<=1;m++)south(iron,rim,u+m*.171,1.307,front+.174,.021,1.682)
  }
  for(const h of [1.188,4.866])box(0xc3c8c8,metal,x,h,front+.086,2.57,.064,.179);
  if(i%2===0){
   const u=SX(X+1.366);
   for(const t of both)box(iron,metal,u+.297*t,4.458,front+.196,.047,.064,.524);
   rod(iron,rim,[u+.297,4.438,front+.34],[u+.297,4.201,front+.058],.025);
   rod(0x818587,metal,[u-.298,4.678,front+.228],[u-.302,5.164,front+.189],.021);
   rod(0x818587,metal,[u-.302,5.164,front+.189],[u-.129,6.304,front+.184],.021)
  }
 }
 for(const x of [-34.08,-24.79,-11.37,-.049,5.995,9.667]){
  const u=SX(x),z=front+(x< -16?.193:.098);
  post(0x71777b,metal,u,-.136,z,.058,8.36,7);
  for(const y of [.36,2.753,4.176,6.995])box(steel,metal,u,y,z,.146,.039,.144);
  rod(iron,metal,[u,.33,z],[u,.123,z+.047],.046)
 }
 for(const h of [3.23,3.292,3.91])rod(0x756f63,rim,[-38.43,h,front+.195],[9.74,h,front+.173],.017,.017,4);
 // Ladder and the inset door beneath its projecting condenser.
 for(const x of [5.13,5.52])box(iron,metal,x,2.474,front+.233,.04,6.161,.051);
 for(let i=0;i<20;i++)box(iron,metal,5.322,2.52+i*.304,front+.233,.429,.029,.036);
 box(0x85898b,metal,7.967,3.293,front+.517,2.623,.119,1.319);
 box(0x454e51,rim,7.967,3.213,front+.512,2.58,.08,1.278);
 box(0xf6efe0,lantern,7.963,3.189,front+.935,.893,.047,.127);
 box(0xa9a59a,stone,8.002,-.178,front+.432,2.812,.345,.974);
 box(0xbabbbb,metal,8.007,.163,front+.206,2.85,3.008,.177);
 box(iron,rim,7.898,.17,front+.299,1.439,2.793,.067);
 box(0x606a70,metal,7.897,.202,front+.34,1.328,2.687,.056);
 south(0xc7ddde,window,7.899,1.988,front+.388,1.144,.674);
 box(steel,metal,8.425,1.128,front+.404,.041,.299,.084);
 box(0x284878,metal,6.937,1.818,front+.318,.33,.269,.047);
 box(0xd4d6d1,metal,7.327,3.41,front+.46,1.164,.773,.661);
 south(iron,K.ac,7.206,3.479,front+.797,.784,.643);
 block(8.002,front+.432,2.83,.976,.36);
 glow(7.94,front+1.2,4.63,3.71,.39);
 group('坡道的花岗石裙墙与深窗');
 const z=SZ(-138.8);
 for(let i=0;i<27;i++){
  const X=-1+i*1.75,l=SX(X-.87),r=SX(X+.87),x=(l+r)/2,h=Math.min(4,.55+(26-i)*.225);
  const top=Math.min(1.116,h-.095);
  box(i%4===2?0xa5a399:0xb3aea3,K.granite,x,-.092,z+.057,r-l-.011,top+.092,.219);
  box(0x86867d,metal,x,top-.036,z+.023,r-l,.06,.264);
  if(h>1.57){
   const w=r-l-.25;
   box(dark,rim,x,top+.021,z+.097,w,h-top-.064,.223);
   box(0x34424c,window,x,top+.034,z-.031,w-.153,h-top-.173,.045);
   box(0xb7b4a8,stone,l+.046,top,z+.077,.256,h-top,.403);
   if(h>2.41)box(iron,rim,x,top+.692,z-.069,w,.045,.036)
  }
  box(iron,metal,x,h+1.342,z+.108,r-l+.016,.044,.072)
 }
 // Steel pavement repairs, lids and the lighter broken aggregate seen
 // through the old asphalt. Stay on the generated asphalt surface.
 group('路面补缝与检查井',false);
 for(const [x,w,d] of [[3.473,2.11,3.56],[6.119,2.454,3.53],[9.205,2.681,3.563],[12.489,2.449,3.562],[23.342,1.573,1.198]]){
  const Z=x>20?-152.639:-151.637;
  flat(0x404244,rim,x,-.107,Z,w,d);
  flat(x>20?0x686962:0x5d5953,plain,x,-.098,Z,w-.083,d-.09);
  for(const t of both){
   const u=x+t*(w/2-.115);
   flat(0x3e4241,rim,u,-.094,Z,.029,d-.137);
   for(let i=-2;i<=2;i++)post(0x555653,rim,u,-.098,Z+i*(d-.273)/4,.023,.009,6)
  }
  if(x<20)for(let i=-5;i<=5;i++){
   const a=x+i*.152;
   flat(i%2?0x635e56:0x575751,plain,a,-.095,Z+Math.sin(i*3.6)*.302,.047,1.24+.285*Math.cos(i))
  }
 }
 for(const [x,Z] of [[16.69,-150.95],[32.14,-152.66],[50.62,-151.83]]){
  post(0x444a48,metal,x,-.126,Z,.344,.027,20);
  post(0x52524e,rim,x,-.102,Z,.295,.011,20);
  for(let i=-2;i<=2;i++)flat(iron,rim,x+.086*i,-.09,Z,.017,.342)
 }
 for(const x of [4.14,29.24,50.16]){
  const Z=-148.93;
  post(iron,metal,x,.008,Z,.118,.371,8,.095);
  post(iron,metal,x,.332,Z,.076,6.412,8,.045);
  rod(iron,metal,[x,6.11,Z],[x,6.731,Z-1.384],.051,.037);
  box(iron,metal,x,6.69,Z-1.449,.251,.133,.731);
  box(0xfff6dc,light,x,6.66,Z-1.499,.204,.032,.574);
  glow(x,Z-1.57,7.749,6.312,.826);
  block(x,Z,.202,.212,.31)
 }
 group('绿色围挡与土方作业区');
 const fence=-154.561,a=10.051,b=52.44;
 box(0x1a4337,metal,(a+b)/2,-.176,fence-.074,b-a,2.446,.126);
 for(let j=0;j<28;j++){
  const x=a+(j+.5)*(b-a)/28,w=(b-a)/28;
  south([0x19543f,0x215947,0x1f5742,0x225748][j%4],metal,x,-.11,fence,w-.011,2.334);
  box(0x34614d,metal,x-w*.5,-.112,fence+.016,.039,2.396,.078);
  for(let i=-3;i<=3;i++)south(0x35634e,metal,x+i*w/8,-.086,fence+.008,.021,2.248)
 }
 for(const h of [.061,2.218])box(0x355e49,metal,(a+b)/2,h,fence-.097,b-a+.06,.059,.212);
 for(const X of [a,b]){
  box(0x184c3a,metal,X,-.16,fence-4.95,.133,2.455,9.919);
  for(let i=0;i<7;i++)box(0x34614d,metal,X,-.114,fence-.728-1.401*i,.176,2.396,.042)
 }
 // The enclosed works area has one fixed footprint; the existing north
 // road stays available behind it. Keep the screen low against the skyline.
 block((a+b)/2,fence-4.951,b-a+.11,10.08,.35);
 flat(0x77654f,K.litter,(a+b)/2,-.061,fence-4.89,b-a,9.77);
 for(let i=0;i<12;i++){
  const u=a+.193+i*2.771,v=u+2.772,h=2.948+Math.cos(i*.9)*.683,H=2.948+Math.cos((i+1)*.9)*.683;
  quad(0x366954,K.fabric,[u,.027,fence-.369],[v,.027,fence-.369],[v,H,-159.15],[u,h,-159.15]);
  quad(0x2d5944,K.fabric,[u,h,-159.15],[v,H,-159.15],[v,.049,-163.808],[u,.049,-163.808])
 }
 const arm=[[33.3,1.778,-161.487],[30.35,4.784,-160.886],[24.447,5.54,-160.19],[23.751,2.734,-159.582]];
 for(let j=0;j<3;j++){
  const p=arm[j],q=arm[j+1];
  rod(0x995231,metal,p,q,.329-j*.042,.278-j*.04,5,true);
  rod(iron,metal,[p[0],p[1]-.282,p[2]+.171],[q[0],q[1]-.267,q[2]+.194],.079,.073)
 }
 box(0x6a4a37,metal,33.74,1.07,-161.286,3.928,1.077,2.51);
 box(dark,window,34.23,2.139,-161.65,1.576,1.57,1.526);
 box(0x7e5140,metal,34.22,3.645,-161.651,1.729,.115,1.751);
 for(let i=0;i<5;i++){
  const X=47.263+i*.57;
  rod(0x394048,metal,[X,.273,-163.01],[X,.273,-156.296],.259,.259,10,true)
 }
 group('街角砖铺地与带轮回收箱');
 for(let i=0;i<2;i++){
  const z=-147.69+.754*i,x=52.264;
  box(0x264939,plain,x,.014,z,.623,.881,.638);
  box(0x315d47,plain,x,.849,z,.703,.103,.718);
  box(0x35694f,plain,x+.012,.95,z,.611,.045,.659);
  for(const s of both){
   rod(dark,rim,[x+.243,.072,z+s*.276],[x+.243,.072,z+s*.34],.091,.091,8,true);
   box(0x3d7655,plain,x-.318,.253,z+s*.177,.029,.551,.042)
  }
  block(x,z,.675,.704,.447)
 }
}

// Positive u looks toward the apartments and negative v follows the walk.
function atRoad(api,s,r=0,turn=0,y=0){
 const [x,z,a]=riverPoint(s,r);
 return frame(api,x,z,a+turn,y)
}
function riverBank(api){
 const {K,group}=api;
 const {metal,frame:rim,light,stone,lantern}=K;
 group('25 校园/河畔 · 对岸住宅的错层檐口');
 // Reuse the roof corners of the five existing blocks in grounds.
 for(const [x,z,h] of [[73,-206,31],[91,-188,34],[113,-174,29],[144,-159,36],[158,-126,30]]){
  riverBalconies(api,x,z,h);
  const box=(c,k,dx,y,dz,w,H,d)=>api.box(c,k,x+dx,y,z+dz,w,H,d);
  box(0xdfdbc9,stone,0,h+.232,0,16.56,.47,24.71);
  box(0xb4b7af,rim,0,h+.685,0,16.692,.151,24.85);
  box(0xf7edd5,lantern,0,h+.757,0,16.823,.19,24.992);
  box(0x949796,metal,1.02,h+.933,-1.54,6.266,1.112,8.2);
  for(const sign of both){
   box(0xefe7d4,lantern,sign*8.253,h-.693,0,.127,.198,24.8);
   box(0xf3ead8,lantern,0,h-.69,sign*12.353,16.62,.198,.085);
   box(0xd8d5c9,stone,sign*6.938,.035,12.12,.61,h-.044,.43);
   box(0xddd9ce,stone,-8.243,.035,sign*5.74,.517,h-.044,.623)
  }
 }
 group('25 校园/沿河路 · 折臂路灯与河岸树列');
 for(const s of [5,26,47,68,88,110,129,151,174,195,216,235]){
  const {rod,box,block,glow}=atRoad(api,s,-4.35);
  const pale=s<115?0xa3abb1:0xd8dad9;
  rod(iron,metal,[0,-.068,0],[0,.338,0],.136,.112,8,true);
  rod(pale,metal,[0,.325,0],[0,6.292,0],.087,.051,8);
  rod(pale,metal,[0,6.26,0],[.203,6.809,0],.055,.052);
  rod(pale,metal,[.194,6.79,0],[.643,7.24,0],.051,.047);
  rod(pale,metal,[.625,7.233,0],[1.362,7.498,0],.047,.039);
  box(iron,metal,1.518,7.42,0,.729,.125,.248);
  box(0xfff7dd,light,1.541,7.376,0,.59,.051,.215);
  box(steel,metal,.031,2.19,0,.134,.385,.145);
  block(0,0,.246,.241);
  glow(1.82,0,8.1,8.1,.89)
 }
 for(let i=0;i<24;i++){
  const [x,z]=riverPoint(3.1+9.71*i,-7.47-.76*Math.cos(i*4.249)),u=DX(x);
  api.tree(u,localZ(u,z),8.724+1.657*Math.sin(i*6.736),2.54+.52*Math.sin(i*.693),i%4?0:1)
 }
 // The river fence, including its high/low transition and east return,
 // is built once from the shared road offset in neBoundaryScene.mjs.
}

// The parking apron and the cabin are rotated with the road, in metres.
// Give the broad paving its own walkable area, clipped to the visible edges.
function yardApron(api,layout){
 const {group,K}=api;
 const {metal,plain,window,frame:rim,stone}=K;
 group('25 校园/沿河车场 · 停车线和隔离栏');
 const parking=atRoad(api,52.5,9.58);
 parking.flat(0x565b60,K.road,0,-.058,0,8.82,35.76);
 const corners=[[-4.65,-17.71],[4.26,-17.71],[4.26,17.71],[-4.65,17.71]]
  .map(([a,b])=>parking.pt(a,0,b));
 // Intersect each horizontal band with the two long edges. The new walk
 // joins the pavement without opening an invisible route across the grass.
 const z0=Math.min(...corners.map(p=>p[2])),z1=Math.max(...corners.map(p=>p[2]));
 for(let z=z0+.42;z<z1-.2;z+=.71){
  const xs=[];
  corners.forEach(([x,,a],i)=>{
   const [X,,b]=corners[(i+1)%4];
   if(z>=Math.min(a,b)&&z<=Math.max(a,b))xs.push(x+(X-x)*(z-a)/(b-a))
  });
  if(xs.length!==2)continue;
  const l=DX(Math.min(...xs)),r=DX(Math.max(...xs));
  layout.pads.push([l,localZ(l,z-.369),r,localZ(r,z+.369),'pave'])
 }
 for(const v of [-.16,13.33]){
  parking.flat(0xe4e0d4,K.paint,0,-.046,v,8.45,.095)
 }
 for(const u of [-3.92,-.228,3.458]){
  parking.flat(0xe7e4d9,K.paint,u,-.046,6.56,.103,13.52);
  parking.flat(0xe9e8df,K.paint,u,-.046,-3.11,.091,5.58)
 }
 const rail=atRoad(api,56.88,4.02);
 for(const h of [.192,.924])rail.box(steel,metal,0,h,0,.061,.052,22.48);
 for(let i=0;i<=9;i++){
  const v=-11.25+2.5*i;
  rail.box(steel,metal,0,.049,v,.066,.985,.066);
  rail.box(iron,metal,0,.02,v,.487,.079,.154);
  rail.box(ivory,plain,0,.989,v,.108,.086,.108);
  if(i<9)for(let j=1;j<10;j++)rail.box(0x999f9d,metal,0,.225,v+j*.25,.022,.693,.026)
 }
 rail.block(0,0,.132,22.5);
 group('25 校园/沿河车场 · 白色值班房');
 const {box,block,glow}=atRoad(api,64.1,8.83);
 box(0x777777,stone,0,-.131,0,4.965,.297,11.67);
 box(0xd6d9d6,K.plaster,0,.162,0,4.843,2.942,11.573);
 box(0x949c9d,metal,0,3.076,0,5.253,.176,11.951);
 box(0x586261,rim,0,3.245,0,5.166,.064,11.853);
 for(const v of [-5.728,-3,-.34,2.41,5.728]){
  box(0xa4acad,metal,-2.449,.174,v,.091,2.91,.078)
 }
 for(const v of [-4.364,-1.69,3.98]){
  box(0xadb5b3,metal,-2.473,.987,v,.116,1.389,1.793);
  box(v<0?0x526971:0xd6dfd7,v<0?window:K.lit,-2.548,1.054,v,.062,1.228,1.636);
  box(ivory,metal,-2.582,1.849,v,.035,.052,1.694);
  box(ivory,metal,-2.591,1.052,v,.039,1.228,.062);
  for(let j=-3;j<=3;j++)box(0x696e70,metal,-2.633,1.026,v+j*.209,.023,1.333,.023)
 }
 box(0x868e90,rim,-2.467,.173,1.05,.111,2.252,1.16);
 box(0xe2e0da,metal,-2.531,.184,1.05,.063,2.185,1.076);
 box(steel,metal,-2.587,1.038,1.45,.104,.217,.047);
 box(0xd0d3d3,metal,-2.816,2.512,.966,.825,.079,2.33);
 box(0xf8f6e9,K.light,-2.898,2.467,.946,.115,.042,.785);
 for(const u of [-1.309,1.015]){
  box(ivory,metal,u,.973,5.804,1.709,1.433,.067);
  box(u<0?0xc5d9e1:0x5b6a71,u<0?K.lit:window,u,1.029,5.851,1.607,1.298,.063);
  box(ivory,metal,u,1.023,5.895,.054,1.309,.027);
  box(ivory,metal,u,1.967,5.895,1.65,.051,.027)
 }
 block(0,0,4.924,11.62,.413);
 glow(-2.72,1,3.8,3.8,.46)
}

function safetyDetails(api){
 const {group,K}=api;
 const {metal,frame:rim,plain}=K;
 group('25 校园/沿河路 · 凸面镜与双减速带');
 const {rod,face,block}=atRoad(api,94,-4.61,18);
 rod(steel,metal,[0,-.065,0],[0,2.43,0],.044,.038,7,true);
 rod(0xa74931,plain,[0,2.114,-.027],[0,2.114,.11],.525,.551,24,true);
 const lens=(i,r)=>[r*Math.cos(i*Math.PI/12),2.114+r*Math.sin(i*Math.PI/12),.224-r*r*.392];
 for(let j=0;j<24;j++){
  const color=j<12?0xadbfc5:0x7b8280;
  face(color,metal,lens(j,0),lens(j,.324),lens(j+1,.324));
  face(j<12?0x8d9fa6:0x6e7574,metal,lens(j,.324),lens(j,.509),lens(j+1,.509),lens(j+1,.324))
 }
 block(0,0,.149,.149);
 const board=atRoad(api,80.71,-4.27);
 board.rod(iron,metal,[0,-.016,0],[0,2.462,0],.041,.036,7,true);
 board.box(0xe0e0dd,metal,0,1.948,.025,.812,1.253,.083);
 board.box(0x30538b,plain,0,1.991,.073,.737,1.167,.026);
 for(const u of [-.171,.171]){
  board.box(ivory,plain,u,2.133,.096,.041,.639,.012);
  const t=u<0?-1:1;
  for(const s of both)board.rod(ivory,plain,[u,2.462+t*.343,.103],[u+s*.115,2.462+t*.166,.103],.023,.018,4)
 }
 board.block(0,0,.16,.164);
 for(const s of [94.61,106.7]){
  const {face,box}=atRoad(api,s);
  box(0x343536,rim,0,-.119,0,6.422,.014,.373);
  for(let i=0;i<26;i++){
   const u=(i-13)*.246+.003,U=u+.239;
   const bands=[[-.176,-.104],[-.096,-.067],[.096,-.067],[.176,-.104]];
   for(let j=1;j<4;j++){
    const [a,y]=bands[j-1],[b,Y]=bands[j];
    face(i%2?0xc7ab51:0x303235,plain,[u,Y,b],[U,Y,b],[U,y,a],[u,y,a])
   }
   if(i%2)box(0x807960,metal,u+.113,-.069,0,.034,.009,.039)
  }
 }
 for(const [s,r] of [[102.9,-.489],[105.58,1.164],[154.81,.874],[174.805,1.99],[191.346,.239],[205.44,1.14],[226,1.468]]){
  const {rod,flat}=atRoad(api,s,r);
  rod(iron,rim,[0,-.124,0],[0,-.104,0],.349,.349,18,true);
  rod(0x70716d,metal,[0,-.106,0],[0,-.098,0],.308,.308,18,true);
  for(let i=-3;i<=3;i++)flat(0x585956,rim,i*.072,-.096,0,.014,Math.sqrt(.079-(i*.072)**2)*1.754)
 }
 for(const s of [122.7,142.6,156.2,176.4,194.6,212.67]){
  const drain=atRoad(api,s,3.153);
  drain.flat(iron,rim,0,-.11,0,.413,.682);
  for(let j=-4;j<=4;j++)drain.flat(0x80817a,metal,0,-.103,j*.067,.402,.023)
 }
}

function serviceTruck(api){
 const {K}=api,{plain,frame:rim,metal,window}=K;
 api.group('25 校园/公三东路 · 白色厢式作业车');
 const {box,rod,block,face}=atRoad(api,127.4,-2.34,180,-.121);
 const white=0xe7e8df;
 box(dark,rim,0,.308,0,1.58,.279,5.04);
 box(white,plain,0,.478,-1.83,1.876,.731,1.61);
 box(white,plain,0,1.198,-1.668,1.841,.993,1.237);
 box(0x2d4049,window,0,1.251,-2.369,1.765,.717,.332);
 face(0x304650,window,[.896,1.148,-2.612],[-.896,1.148,-2.612],[-.896,2.115,-2.356],[.896,2.115,-2.356]);
 box(ivory,plain,0,2.098,-1.739,1.936,.137,1.393);
 box(0x323b3f,rim,0,.73,-2.649,.98,.29,.032);
 box(white,metal,0,.373,-2.61,1.936,.201,.147);
 box(0x3b7057,metal,0,.451,-2.693,.406,.138,.032);
 box(0xcdcec7,metal,0,.601,.882,2.01,2.169,3.629);
 box(0xe4e2db,metal,0,2.733,.899,2.09,.141,3.643);
 for(const s of both){
  box(0xcad4d8,metal,s*.721,.708,-2.638,.343,.263,.064);
  box(0x374955,window,s*.926,1.272,-1.684,.025,.767,.944);
  box(dark,rim,s*1.057,1.405,-2.508,.135,.325,.092);
  rod(iron,rim,[s*.881,1.393,-2.43],[s*1.065,1.421,-2.524],.022);
  for(const v of [-1.831,1.736]){
   rod(0x262a2b,rim,[s*.697,.367,v],[s*.995,.367,v],.363,.363,12,true);
   rod(steel,metal,[s*.997,.367,v],[s*1.004,.367,v],.218,.218,12,true);
   rod(iron,metal,[s*1.002,.367,v],[s*1.016,.367,v],.101,.095,8,true)
  }
  for(const v of [-.874,.082,1.574,2.614])box(steel,metal,s*1.021,.716,v,.068,1.988,.074);
  box(0x9a4030,plain,s*1.012,.777,.891,.023,.055,3.471);
  box(0x894233,plain,s*.771,.495,2.699,.26,.131,.047);
  box(steel,metal,s*.352,.937,2.724,.05,1.631,.056)
 }
 block(0,0,2.014,5.316,.36)
}

// Curved covers at the near edge of the apartment court. Their backs
// face the residence, the open sides look onto the river walk.
// The frame transform keeps the same wheel gauge and collision footprint
// on the river road and on either axis of the survey grid.
function bicycle(K,bike,paint){
 const {metal,frame:rim}=K;
 for(const v of [-.562,.562]){
  const hub=[0,.307,v],rimPt=j=>[0,.307+.293*Math.cos(j*Math.PI/6),v+.293*Math.sin(j*Math.PI/6)];
  for(let j=0;j<12;j++){
   bike.rod(dark,rim,rimPt(j),rimPt(j+1),.026,.026,4);
   if(j%2===0)bike.rod(steel,metal,hub,rimPt(j),.008,.007,3)
  }
 }
 const line=(a,b,r=.026,c=paint)=>bike.rod(c,metal,[0,...a],[0,...b],r,r,5);
 line([.312,.562],[.29,.06]);line([.312,.562],[.69,.203],.018);
 line([.29,.06],[.877,.219]);line([.29,.06],[.544,-.384],.047);
 line([.307,-.562],[1.026,-.318]);line([.414,.103],[.696,-.386],.028);
 bike.box(iron,rim,0,.837,.213,.212,.079,.243);
 bike.box(0x686c70,K.perforated,0,.659,-.601,.316,.21,.246);
 bike.rod(iron,rim,[-.259,1.02,-.318],[.259,1.02,-.318],.022,.022,5);
 bike.block(0,0,.354,1.602)
}
export function parkedCycle(api,x,z,heading,y,paint){
 bicycle(api.K,frame(api,x,z,heading,y),paint)
}
function courtEdge(api){
 const {K,group}=api,{metal,frame:rim,plain}=K;
 group('25 校园/公三东路 · 蓝棚、车架与警示锥');
 const shed=atRoad(api,181.24,6.54);
 for(const v of [-3.58,0,3.58]){
  for(const u of [-1.056,1.056]){
   shed.box(iron,metal,u,-.074,v,.059,2.246,.062);
   shed.box(steel,metal,u,.019,v,.132,.082,.142)
  }
  for(const y of [.166,.803,1.766])shed.box(steel,metal,0,y,v,2.12,.041,.042)
 }
 const pt=(j,v)=>[-1.24*Math.cos(j*Math.PI/10),2.168+Math.sin(j*Math.PI/10)*.437,v];
 for(let j=0;j<10;j++){
  const a=pt(j,3.83),b=pt(j+1,3.83),c=pt(j+1,-3.83),d=pt(j,-3.83);
  shed.face(0x345878,K.fabric,a,b,c,d);shed.face(0x263b51,K.fabric,d,c,b,a);
  for(const v of [-3.61,0,3.61])shed.rod(steel,metal,pt(j,v),pt(j+1,v),.023,.023,4)
 }
 shed.box(0x355574,K.fabric,1.047,.461,0,.051,1.684,7.206);
 shed.block(0,0,2.14,7.14,.39);
 for(const [s,r] of [[171.55,3.81],[176.72,4.291],[201.22,4.367]]){
  const q=atRoad(api,s,r);
  q.box(dark,rim,0,.019,0,.381,.069,.384);
  for(let j=0;j<6;j++)q.rod(j%2?dark:0xe7c967,plain,[0,.084+j*.111,0],[0,.195+j*.111,0],.173-.023*j,.15-.023*j,8,true);
  q.block(0,0,.26,.26)
 }
 // Compact bicycles with open spokes, a stepped down tube, basket and saddle.
 for(let i=0;i<8;i++){
  const s=i<5?139.81+i*.883:187.6+(i-5)*1.135;
  const bike=atRoad(api,s,i<5?4.89:5.976,78+i%3*6,i<5?.012:-.026);
  const paint=[0xc88183,0xe9d6ca,0xbcbab0,0x809898][i%4];
  bicycle(K,bike,paint)
 }
 group('25 校园/公三东路 · 车棚旁绿色防尘罩');
 for(let i=0;i<6;i++){
  const q=atRoad(api,220.878+i*1.48,5.94,84,-.032);
  const point=(j,v)=>{
   const a=j*Math.PI/8;
   return [-.644*Math.cos(a),1.229+.481*Math.sin(a)+.056*Math.sin(i*3.77)+v*.096,v]
  };
  const color=[0x2c5945,0x376650,0x254b43][i%3];
  for(let j=0;j<8;j++){
   q.face(color,K.fabric,point(j,1.117),point(j+1,1.117),point(j+1,-1.117),point(j,-1.117));
   for(const t of both){
    const a=point(j,t*1.117),b=point(j+1,t*1.117),p=[0,.608,t*1.147];
    q.face(color,K.fabric,...(t>0?[p,b,a]:[p,a,b]))
   }
  }
  for(const t of both){
   q.box(color,K.fabric,t*.619,.092,0,.067,1.252,2.248);
   q.box(0x252928,rim,t*.311,.012,0,.092,.183,1.826);
   q.box(color,K.fabric,0,.091,t*1.096,1.254,1.145,.068)
  }
  q.block(0,0,1.266,2.241,.327)
 }
}

// Sliding lattice runs parallel to the river. It stops before the turn
// to the existing east gate and leaves the campus entrance passable.
function gateRail(api){
 const {K}=api,{metal,frame:rim}=K;
 api.group('25 校园/公三东路 · 伸缩栅栏');
 const gate=atRoad(api,229.63,-4.119),count=30,step=.403;
 for(let j=0;j<=count;j++){
  const v=(j-count*.5)*step;
  gate.box(steel,metal,0,.101,v,.104,1.368,.073);
  gate.box(dark,rim,0,1.448,v,.126,.067,.096);
  gate.box(iron,rim,0,.057,v,.319,.064,.136);
  if(j%2===0)for(const u of [-.109,.109]){
   gate.rod(dark,rim,[u-.032,.083,v],[u+.032,.083,v],.066,.066,6,true)
  }
  if(j===count)continue;
  for(let k=0;k<3;k++){
   const y=.227+k*.336;
   gate.rod(0x838c92,metal,[.016,y,v],[.016,y+.373,v+step],.027,.024,4);
   gate.rod(0xc0c4c3,metal,[-.016,y+.373,v],[-.016,y,v+step],.026,.024,4)
  }
 }
 gate.block(0,0,.211,count*step);
 gate.box(0x82898e,metal,0,.028,6.263,.536,1.513,.424);
 gate.box(iron,rim,.254,.247,6.269,.049,1.211,.321);
 gate.box(0xdb493b,K.lantern,.281,1.077,6.268,.027,.224,.259);
 gate.box(iron,rim,0,1.515,6.263,.586,.091,.453);
 for(const u of both){
  gate.box(0xe2b357,K.plain,u*.273,.392,6.269,.028,.079,.327);
  gate.box(0xe2b357,K.plain,u*.273,.625,6.269,.028,.079,.327)
 }
 for(let j=0;j<5;j++)gate.box(dark,rim,0,.639+j*.067,6.49,.384,.035,.027);
 gate.block(0,6.263,.539,.47);
 const hut=atRoad(api,237.28,-5.823);
 hut.box(0xdce0db,K.plaster,0,-.137,0,3.437,2.951,3.594);
 hut.box(0x8b9698,metal,0,2.81,0,3.825,.173,4.11);
 hut.box(0x40515d,K.window,1.734,1.103,0,.098,1.246,3.169);
 hut.box(0x425862,K.window,0,1.103,1.819,3.114,1.237,.103);
 // On the two sides facing the road, return the steel flashing and
 // stone base around the corner. Keep loose props out of the turn.
 hut.box(0x706e64,K.granite,0,-.154,0,3.512,.531,3.652);
 hut.box(0x788781,rim,0,.361,0,3.53,.067,3.668);
 hut.box(0x3a5756,rim,0,2.639,0,3.481,.124,3.623);
 for(const end of [0,1]){
  const wall=(c,k,u,y,v,w,h,d)=>end?
   hut.box(c,k,u,y,1.797+v,w,h,d):hut.box(c,k,1.719+v,y,u,d,h,w);
  const W=end?3.15:3.21;
  for(const j of both)wall(iron,rim,W*j*.5,1.048,.075,.077,1.365,.139);
  wall(iron,rim,0,2.327,.086,W,.079,.142);
  wall(ivory,metal,0,2.03,.106,W,.045,.071);
  wall(0x718787,rim,0,1.018,.134,W+.171,.101,.341);
  wall(0xd1d2c8,metal,0,1.097,.139,W+.211,.031,.352);
  wall(0xf3e9cc,K.plain,-1.153,1.333,.084,.408,.546,.025);
  wall(0x5b847f,K.plain,-1.153,1.782,.104,.365,.044,.021);
  for(let j=0;j<5;j++)wall(0x999b90,K.plain,-1.169,1.676-j*.053,.104,.31-j*.012,.014,.02)
 }
 hut.box(iron,rim,.711,.532,1.831,1.134,.356,.071);
 for(let j=0;j<5;j++)hut.box(steel,metal,.711,.567+j*.062,1.881,1.076,.027,.057);
 for(let i=-1;i<=1;i++){
  hut.box(ivory,metal,1.802,1.052,i*.792,.053,1.363,.043);
  hut.box(ivory,metal,i*.751,1.052,1.884,.041,1.363,.052)
 }
 hut.box(0xfaf6db,K.light,1.791,2.756,0,.143,.053,.738);
 hut.glow(2.07,0,4.172,4.172,.428);
 hut.block(0,0,3.523,3.677,.329)
}

export function northernYard(api,layout){
 serviceLane(api,layout);
 riverBank(api);
 yardApron(api,layout);
 safetyDetails(api);
 serviceTruck(api);
 courtEdge(api);
 gateRail(api);
 // Three coaches nose upstream on the river side, one in each yard.
 // Only the middle roadside coach has an illuminated destination display.
 for(const [s,r,angle,y,lit] of [
  [45.62,10.98,180,-.058,false],[138.91,-2.037,180,-.121,false],
  [164.15,-2.057,180,-.121,true],[202.75,-2.029,180,-.121,false],
  [212.64,11.864,-90,-.031,false]
 ]){
  const [x,z,heading]=riverPoint(s,r);
  parkedCoach(api,x,z,heading+angle,{y,lit})
 }
 const pair=([x,z])=>[DX(x),localZ(DX(x),z)];
 for(const [name,mark,walk] of [
  ['图书馆北路',[26.68,-151.61],[32.92,-151.62]],
  ['沿河车场',riverPoint(54,9.421),riverPoint(53,1.056)],
  ['公三东路',riverPoint(167),riverPoint(160,1.11)]
 ])layout.pins.push([name,...pair(mark),...pair(walk),2])
}
