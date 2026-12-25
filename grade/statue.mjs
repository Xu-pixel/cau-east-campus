// BLD-01 · 主楼前静态石雕。尺寸按用户提供的夜拍及校方无墙美术馆的
// 正、侧面照片估算。局部坐标以足底为零，向前为 +Z，图稿全高 388 单位。
// https://myjxzx.cau.edu.cn/art/2024/6/19/art_52037_27.html
import {sculptureMesh,spline} from './sculptureMesh.mjs';
const {sin,cos,abs,min,max,exp,PI,hypot}=Math,tau=2*PI;
const mix=(a,b,u)=>a+(b-a)*u;
const clamp=x=>max(0,min(1,x));
const step=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
const bell=(x,w)=>exp(-((x/w)**2));
const plus=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit=a=>mul(a,1/(hypot(...a)||1));
const lerp=(a,b,t)=>a.map((q,i)=>mix(q,b[i],t));
// Monotone cubic profile interpolation prevents ringing at the brow and lips.
function profile(rows){
 const m=rows.map((r,i)=>r.map((v,k)=>{
  const a=rows[i-1],b=rows[i+1];
  const l=a?(v-a[k])/(r[0]-a[0]):0,h=b?(b[k]-v)/(b[0]-r[0]):0;
  return l*h<=0?0:2*l*h/(l+h)
 }));
 return y=>{
  let i=0;while(i+2<rows.length&&y>rows[i+1][0])i++;
  const a=rows[i],b=rows[i+1],d=b[0]-a[0],s=clamp((y-a[0])/d);
  return a.map((q,j)=>mix(q,b[j],s*s*(3-2*s))+s*(1-s)*d*((1-s)*m[i][j]-s*m[i+1][j]))
 }
}
export function stoneFigure(api,x0,z0,y0){
 const name='25 校园/单栋 · 主楼前石雕@'+x0+','+z0;
 const {grid,finish}=sculptureMesh(api,name,api.K.plain,x0,y0,z0,6.22/388);
 function loft(rows,n,m,shade=1,warp=p=>p){
  // Normalise optional offsets before computing tangents at adjacent rows.
  const read=profile(rows.map(([y,w,d,x=0,z=0])=>[y,w,d,x,z]));
  grid(n,m,(u,v)=>{
   const y=mix(rows[0][0],rows.at(-1)[0],v),[,rx,rz,x=0,z=0]=read(y);
   const t=u*tau,a=sin(t),b=cos(t);
   return warp([x+rx*a,y,z+rz*b],a,b,t)
  },shade,true)
 }
 function oval(c,r,tint=1,n=14,m=9,transform=p=>p){
  grid(n,m,(u,v)=>{
   const a=tau*u,b=PI*(v-.5)*.995;
   return transform(plus(c,[r[0]*sin(a)*cos(b),r[1]*sin(b),r[2]*cos(a)*cos(b)]))
  },tint,true)
 }
 function line(points,r,tint=1,n=12,edges=7){
  grid(edges,n,(u,v)=>{
   const p=spline(points,v),d=unit(sub(spline(points,v+.001),spline(points,v-.001)));
   const b=unit(cross(d,abs(d[2])>.975?[1,0,0]:[0,0,1])),a=cross(b,d);
   const w=typeof r==='number'?r:r(v);
   return plus(p,plus(mul(a,w*cos(u*tau)),mul(b,w*sin(u*tau))))
  },tint,true)
 }
 const tools={grid,loft,line,oval};
 trousers(tools);
 overcoat(tools);
 collar(tools);
 head(tools);
 finish()
}

function trousers({loft}){
 for(const f of [-1,1]){
  const x=23.2*f+1.78,w=f<0?4:0;
  // A wide trouser cuff breaks on each shoe. The two feet have different toe-out.
  const pivot=([u,y,z])=>[x+u+z*f*.139,y,z-u*f*.139+w];
  loft([[.05,14.7,23.4,0,5],[1.44,19.51,30.95,0,8],[3.91,19.27,30.8,0,8],[4.68,18.46,30.62,0,8]],28,6,.81,pivot);
  loft([[3.54,18.17,30.38,0,7.96],[7.44,18.19,29.81,0,7.29],[11.11,17.6,26.63,0,4.75],[17.65,15.7,20.4,0,1.4],[23.18,15.3,17.47,0,-2.79]],32,15,.94,([a,y,z])=>pivot([a,y+1.7*bell(z-9,5.1),z]));
  loft([[8.97,21.84,22.64,x,-1+w],[14,22.86,24.61,x,-1+w],[23,21.12,21.51,x,1+w],[50,22.15,22.21,x-.64*f,1+w],[85,22.79,24.41,x-1.26*f,1+w],[108,24.59,25.92,22*f,2+w],[151,24.98,27.21,19*f,1],[180,24,26.31,17*f,1]],32,35,.983,([a,y,z],s,c,t)=>{
   const cuff=step(29,10,y),k=bell(y-22+10*s,6.2);
   const crease=bell(y-26.2+13.65*s*f,4.05)-.76*bell(y-21.3+13.91*s*f,3.35);
   const fold=(1.2*cos(7*t+y*.018)+1.38*sin(3*t+f*.8))*(.64+.35*k)+1.95*k+2.57*crease*max(c,0);
   const ridge=bell(s+(.17-.14*step(43,101,y))*f,.195)*step(.49,.87,c);
   return [a+fold*s,y+cuff*(1.9+5.75*s*f+1.63*c),z+c*fold+ridge*2.39+.81*c*bell(y-44+f*s*13,5.1),.967+.023*fold-.08*cuff]
  });
 }
}
function overcoat({grid,loft,line,oval}){
 // The viewer-left facing curls away below the last button, exposing the
 // lining, then returns behind the knee. The other skirt falls almost straight.
 const body=profile([[80,59.19,41,1,-4],[101,57.45,40,-.44,-3],[128,54.8,38,-1,-2],
  [159,51.74,36,-1.5,-1],[189,49.9,35.53,-.83,0],[214,49.88,35.81,-.42,.26],
  [239,48.98,35.37,0,1.1],[269,49.84,34.72,0,1.21],[293,52.26,33.19,0,.13],
  [310,54.69,29.67,0,-.68],[318,52,26.86,0,-1],[325,35.4,23.47,0,-1],[331,21.18,17.9,0,-1],[337,17,15.3,0,-1]]);
 const flap=profile([[82,9,1.52],[95,21,13.63],[110,37,18.9],[122,47,20],[134,40,18.1],[149,26.31,13],[163,11.6,6.7],[181,3.26,3.19],[205,0,0],[337,0,0]]);
 const seam=profile([[81,-66.9,13.2],[90,-79.7,20],[101,-89.1,28.5],[119,-100.8,37.2],[130,-94.1,42.9],[145,-73.9,49.7],[160,-41.1,47.15],[178,-12.5,41.2],[193,-6.8,39.42],[222,-5.56,38.61],[270,-5.52,37.9],[296,-5.31,35.8],[319,-2.6,28.25],[337,-.1,16.7]]);
 function rim(y){
  const [,x,z]=seam(y);
  return [x,y,z]
 }
 function panel(f,u,y){
  const [,rx,rz,cx,cz]=body(y),[,wind,sway]=flap(y);
  const t=u*PI,a=sin(t),b=cos(t),hang=step(198,82,y);
  let x=cx+f*rx*a,z=cz+rz*b;
  const push=f<0?bell(t-1.07,.925):.035;
  x-=wind*push;z+=sway*push;
  const p=rim(y),k=f<0?step(202,111,y):0;
  const d=-5.46+step(190,89,y)*18.75;
  if(f===1){
   x+=d*bell(t,.78); z+=2.54*bell(t,.14)+.63*bell(t-.22,.047)-.69*bell(t-.188,.033);
  }else{
   const toEdge=step(1.56,.0,t);
   const reach=1.41*wind*a*bell(t,.91);
   x+=toEdge*(p[0]-cx+wind*bell(1.07,.925))+reach;
   z+=toEdge*(p[2]-cz-rz-sway*bell(1.07,.925))-14.32*k*bell(t-.42,.29)+4.55*k*bell(t-.62,.26);
  }
  const gather=bell(y-190,58),sweep=f<0?.69:0;
  // Diagonal tension from the fastener fans out in opposite directions.
  const ridge=(d,w)=>bell(d,w)-.76*bell(d-1.23*w,w*.67);
  const drift=step(200,70,y);
  const bias=f<0?ridge(t-.21-.96*step(234,151,y),.121)*bell(y-187,38)
   +.75*ridge(t-.44-.73*step(257,161,y),.139)*bell(y-201,44)
   +.72*ridge(t-.058-.63*step(185,115,y),.098)*bell(y-155,23)
   :ridge(t-.063-1.21*drift,.16)*bell(y-132,65)
   +.84*ridge(t-.41-1.45*step(257,62,y),.179)*bell(y-154,74)
   +.69*ridge(t-.089-.47*drift,.12)*bell(y-111,44);
  const chest=bell(y-259,46)*(.58*ridge(t-.91+.28*step(295,225,y),.088)
   +.88*ridge(t-1.17+.28*step(316,213,y),.161));
  const crease=1.41*bell(t-.168-.178*gather,.127)+1.02*bell(t-.49-.125*gather,.137)-1.12*bell(t-.305-.16*gather,.094);
  const pull=sin(17*t-2.11*sin((y-130)*.013)-.03*y*sweep)+.38*sin(34*t-.025*y);
  const folds=((.36+hang*.51+.48*gather)*pull+crease*(.37+hang*.37)+bias*(f>0?4.08:3.12)+1.71*chest)*step(3.14,2.76,t);
  const curl=f<0?step(0,.145,t)*step(1.35,.47,t)*bell(y-147,37):0;
  x+=f*folds*a;z+=folds*b-curl*5.26;
  if(f<0)z+=2.56*bell(t-.25,.092)*bell(y-153,31)-3.42*bell(t-.15,.062)*bell(y-147,28);
  // At the upturned lower corner the facing doubles back. Guide the
  // section from the windward lip to the centre back, in depth order.
  // This keeps the facing, lining and hem from crossing at the knee.
  if(f<0&&y<184){
   const s=step(184,141,y),run=p[0]-4.85-4.1*bell(y-148,18),depth=p[2]-cz+rz;
   const [swing,back]=spline([[p[0],0],[run+.58,.053],[run+1.77,.138],
    [run+1.06,.264],[mix(run,cx-rx,.37),.429],[mix(run,cx-rx,.72),.61],
    [mix(run,cx-rx,.96)+3,.78],[cx-rx*.653,.934],[cx,1]],u);
   const ripple=sin(PI*u)*(.63*sin(23*u+.036*y)+1.03*bell(u-.52-.0018*(y-112),.046));
   x=mix(x,swing+ripple,s);z=mix(z,p[2]-depth*back,s)
  }
  const shade=.963+.022*folds-.048*curl-.114*step(.21,0,t)*step(162,84,y);
  return [x,y,z,shade]
 }
 for(const f of [-1,1]){
  function cloth(u,v){
   const hem=f<0?80.51+39.64*step(.42,0,u)+1.84*sin(u*10):84.17+2.87*sin(u*9)+1.93*bell(u-.32,.095);
   const y=mix(hem,335.4,v);
   return panel(f,u,y)
  }
  grid(62,76,cloth,1,false,f<0);
  // Shade the inside of the garment, retaining a solid lower edge.
  function lining(u,v){
   const [x,y,z]=cloth(u,v*.49);
   return [x*.968,y+.43,z*.931]
  }
  grid(28,18,lining,.81,false,f>0);
  grid(62,3,(u,v)=>lerp(cloth(u,0).slice(0,3),lining(u,0),v),.886,false,f<0);
  grid(5,28,(u,v)=>lerp(cloth(0,v*.49).slice(0,3),lining(0,v),u),.91,false,f<0)
 }
 // Recessed undercoat, visible at the opening between the legs and cloth.
 loft([[111,46,25,0,0],[141,47,29,0,1],[213,43,28],[300,45,24],[332,20,14]],38,13,.811);
 // Raised overlap following the diagonal of the free edge.
 const lip=t=>panel(-1,0,120.15+184*t);
 grid(13,76,(u,t)=>{
  const [x,y,z]=lip(t),span=step(.22,.47,t);
  const width=2.07+9.11*span;
  return [x+u*width,y-1.96*u*(1-span),z+1.23*sin(u*PI)+.69-.49*u,.953+.052*sin(PI*u)-.174*step(.84,1,u)]
 });
 const edge=Array.from({length:30},(_,i)=>lip(i/29));
 line(edge,t=>1.02+.79*bell(t-.15,.12),1.019,54,8);
 for(const f of [-1,1]){
  // The elbows sit behind the side seams, with sleeves returning to the cuffs.
  loft([[195,1.8,1.6,31*f,-38],[199,8.58,8.96,34*f,-34.27],[206,12.89,12.84,40.81*f,-27.85],
   [214,13.76,13.68,46.46*f,-22.67],[232,14,14.58,54.47*f,-14.38],
   [245,14.15,15.13,57.02*f,-7.8],[275,13.97,16.8,54.54*f,-.58],[303,13,17.44,50.4*f,.45],[316,11.66,15.3,47*f,.71],[322,6.81,9.12,44*f,.55],[323.46,5,7.4,41*f,.54],[325.6,1.21,2.47,32*f,.56]],28,37,1,([x,y,z],a,b,t)=>{
    const elbow=bell(y-236+5.9*b,3.68)*1.29-bell(y-231+4.5*b,3.31)*1.01;
    const tension=bell(y-249-.8*f+9.81*b,6.91)-.71*bell(y-253+9.8*b,4.32);
    const fold=sin(t*6+.92*f+.019*y)*.65+elbow+.94*tension+.37*cos(t*3-.068*y);
    return [x+fold*a,y,z+fold*b,.953+.024*fold]
   });
  // A closed cuff around each wrist, with a small return at its lip.
  const sleeve=profile([[17.8,1.2,1],[18.22,9.45,8.79],[18.81,10.63,9.96],
    [19.68,10.87,10.31],[20.31,10.41,9.84],[26,10.97,10.91],[35.6,11.92,11.46],
    [42.02,10.56,9.86],[48.14,6.11,6.03],[52.14,1.76,1.46]]);
  grid(22,35,(u,v)=>{
   const x=17.8+(52.14-17.8)*v**1.57,t=u*tau;
   const [,ry,rz]=sleeve(x),c=cos(t),a=sin(t),b=step(21,57,x);
   const y=202.52-.56*f+16.61*b-.55*sin(v*PI);
   const z=-41.94-.89*f+20.29*b;
   const fold=(.59*sin(5*t-3*v+f)+.7*bell(v-.81+.12*a,.054))*step(.04,.37,v);
   return [f*(x-.148*ry*c-.214*rz*a),y+c*(ry+fold),z+a*(rz+fold),
    .932+.039*fold-.165*bell(x-20.39,.34)]
  },1,true,f<0);
  oval([f*17.61,202.34-.74*f,-42.33-.86*f],[7.4,6.92,6.01],.876,18,14)
 }
 // Hands at the small of the back. One palm lies inside the other. The
 // fingertips turn back towards the coat instead of ending in open tubes.
 oval([-7.85,201.2,-43.29],[12.94,8.68,5.93],.936,28,19,([x,y,z])=>[x,y-.121*(x+8),z]);
 oval([8.41,201.94,-46.81],[13.81,8.41,5.17],.954,31,19,([x,y,z])=>
  [x,y+.061*(x-4),z+.243*(x-8)]);
 const digit=(points,r)=>{
  line(points,t=>r*(1.07-.25*t+.063*cos(4.7*PI*t)),.974,21,11);
  oval(points.at(-1),[r*.81,r*.79,r*.776],.957,12,8)
 };
 for(let k=0;k<4;k++){
  const y=195.53+k*3.71,end=[-11.6,-14.46,-15.29,-13.82][k],lift=k*.27;
  const z=-50.79-1.36*sin(k*1.01);
  digit([[8.76,y+.95,-48.19],[2.28,y,z+.32],[-3.18,y-.34,z],
   [end*.719,y+.44+lift*.86,z+1.73],[end,y+1.47+lift,-45.74]],k===0?1.81:2.055)
 }
 // Interlocked thumbs overlap the heel of the opposite hand.
 digit([[-16.88,205.03,-43.68],[-11.08,209.64,-45.79],[-5.48,210.74,-46.81],[.92,210.53,-45.25]],2.67);
 digit([[14.7,205.48,-45.04],[9.11,209.05,-48.11],[4.31,210.32,-48.71],[-2.44,210.51,-47.23]],2.52);
 line([[0,208,-36],[0,238,-34.2],[.16,268,-33.7],[0,302,-31.5],[0,321,-26]],.51,.892,24)
}
function collar({grid,line,oval,loft}){
 // A high folded tunic collar, partly hidden by the overcoat. Give the
 // returned edges a bevel and a solid underside, including at the notches.
 loft([[293,19.5,25,0,6.1],[301,19.72,25.74,0,4.21],[312,24.97,29.08,0,3.97],[324,22,24.6,0,4.91],[330,18.65,19.88,0,3.94],[333.52,16.38,16.33,0,2.55]],46,24,.929);
 loft([[326,18.12,19.22,0,2.97],[331.7,16.86,17.51,0,2.5],[336.1,14.77,15.53,0,2.27],[341.06,13.73,15.01,0,.61]],34,15,.922);
 for(const f of [-1,1]){
  function fold(lower,upper,rise,width,shadow,back=5.31){
   function surface(u,v){
    const [x,y,z]=lerp(spline(lower,v),spline(upper,v),u);
    const corner=step(.88,1,v),roll=step(.125,0,u);
    return [x*f,y-.37*roll,z+rise*sin(PI*u)-.73*roll-.39*corner,
     .981-.052*roll+shadow*sin(PI*u)-.027*corner]
   }
   function returnEdge(u,v,w){
    const [x,y,z]=surface(u,v);
    return [x*(1-.046*w),y-width*w,z-back*w,.92-.17*w]
   }
   const h=(lower.length-1)*6;
   grid(14,h,surface,1,false,f<0);
   for(const e of [0,1]){
    grid(5,h,(w,v)=>returnEdge(e,v,w),1,false,(f<0)!==(e===0));
    grid(14,5,(u,w)=>returnEdge(u,e,w),1,false,(f<0)!==(e===0))
   }
   grid(6,h,(u,v)=>returnEdge(u,v,1),.979,false,f>0);
   if(back>4&&back<6){
    const edge=Array.from({length:13},(_,j)=>{
     const [x,y,z]=surface(.097,j/12);return [x,y+.117,z+.11]
    });
    line(edge,t=>.24+.45*step(0,.141,t)*step(1,.88,t),.988,32)
   }
  }
  fold([[.32,332.39,23.84],[2.81,326.26,30.39],[7.22,320.01,32.98],[8.13,319.93,33.21],[15.87,322.05,28.31]],
   [[.17,333.84,22.98],[4.6,334.23,22.73],[11.38,334.75,18.47],[13.16,335.44,16.06],[17.52,335.31,4.04]],.91,1.12,.019,3.31);
  const hi=[[21.32,318.77,30.48],[19.57,324.23,26.37],[17.38,330.84,18.51],[15.32,337.28,7.23],[13.83,338.08,-12.01]];
  const lo=[[35.03,311.52,23.89],[34.7,317.22,22.74],[32.67,325.18,15.74],[24.42,331.12,3.23],[21.17,331.35,-12.87]];
  fold(lo,hi,1.87,2.17,.006,6.75);
  line([[13.73*f,335.08,-8.43],[13*f,334.61,-15.92],[0,334.38,-18.83]],2.82,.961);
  if(f>0){
   fold([[-5.84,295.6,39.41],[-1.17,300.65,40.16],[6.22,303.48,39.28],[16.75,305.22,35.91],[27.34,311.43,30.67]],
    [[-5.02,298.52,38.72],[-1.95,306.54,37.78],[5.32,313.8,35.43],[14.49,319.13,32.49],[19.24,326.63,25.72]],1.67,1.16,.011,5.22)
  }else{
   fold([[-1.96,301.32,35.75],[7,302.72,36.47],[17.72,305.23,34.37],[28.19,309.59,29.87]],
    [[-.42,304.35,35.73],[7.08,313.72,33.69],[16.72,320.17,30.21],[19.03,326.61,25.68]],1.17,1.69,.014,4.75)
  }
 }
 oval([.67,319.72,32.95],[3.45,2.85,1.54],.831,21,10);
 oval([.66,319.88,33.98],[2.73,2.08,1.17],1.029,20,10)
}

// Wide temples, swept hair, prominent brow, soft cheeks and rounded chin.
// Sculpt the nose, eyelids and lips into one continuous facial surface.
function head({grid,loft,oval}){
 const turn=-.139;
 const place=([x,y,z,v=1])=>{
  const t=turn*step(327,352,y);
  return [x*cos(t)+z*sin(t),y+.014*(z-1)+.61*step(374,388,y),z*cos(t)-x*sin(t)+2.25,v]
 };
 loft([[304,18,16,0,-1],[320,17.8,17.7],[337,14.72,13.94,0,-1],[349,15.55,15.1,0,.5]],28,14,.86);
 const skull=profile([
  [331.2,4.37,8,1.62],[334.34,8.56,12.91,3.56],[336.82,11.79,16.94,3.26],[340.85,14.41,19.12,2.49],
  [346,16.63,20.56,1.27],[353,18.67,21.24,.67],[359.8,19.43,21.47,.46],[365.5,19.09,21.37,.27],
  [372.7,18.54,21.56,-.09],[378.9,17.05,20.07,-.47],[382.1,15.28,17.63,-1],
  [385.8,10.51,12.58,-1.6],[387.6,5.11,6.69,-2],[388.2,.68,1.21,-2.61]
 ]);
 const nose=profile([[354,.02,1.44],[355.12,1.13,1.97],[356.51,4.53,3.14],[358.46,6.57,3.59],
  [359.39,6.47,3.47],[362.77,4.43,2.65],[366.5,2.14,2.04],[369.8,1.52,2.27],[373.5,0,2.73]]);
 function countenance(x,y,z){
  const X=abs(x),a=X-7.79;
  const arch=370.48+1.19*bell(X-9.04,4.49)-.32*max(0,X-11)+.012*x;
  const eye=366.58+.347*bell(a+.37,3.15)-.161*max(0,a-1.6)+.019*a+.009*x;
  let shade=.978;
  // Broad planes of the forehead and cheekbones. Shallow changes catch
  // grazing light without drawing lines on the surface.
  const fore=step(370,375.41,y)*step(383.59,379.51,y)*bell(x,11.7);
  z+=fore*(.069*cos((y+.012*x*x)*2.27)-.023*sin(3.1*y));
  z+=.56*bell(X-12.67,3.15)*bell(y-360.48,3.21);
  const mask=(w,k,h)=>bell(a,w)*bell(y-k,h);
  // Flatten the frontal plane and articulate the cheek and brow underneath.
  z+=.0126*X*X*step(18.5,10.1,X)*step(336,351,y)*step(385,376,y);
  z+=.49*bell(y-377,6.2)*bell(x,13.4);
  z+=1.83*mask(5.48,360.29,3.72)+1.85*mask(6.52,355.14,5.14);
  const tail=step(1.1,4.42,X)*step(15.21,11.57,X);
  z+=1.29*tail*mask(5.66,arch,1.27)-1.68*mask(5.48,367.89,2.16);
  z+=.76*bell(x,2.95)*bell(y-371.11,2.49);
  z-=.274*bell(X-1.94-.093*(y-372.25),.64)*bell(y-372.25,2.04);
  z+=1.39*bell(X-11.23,4.39)*bell(y-351.84,6.76)-.22*bell(X-15.48,2.74)*bell(y-355.64,3.12);
  shade-=.079*mask(4.78,369.13,1.21)+.145*tail*mask(5.47,arch+.53,.574);
  // The almond aperture is cut into the stone. Iris relief stays monochrome.
  const lens=Math.sqrt(max(0,1-(a/4.11)**2)),upper=eye+1.23*lens,lower=eye-1.09*lens;
  const lid=step(4.93,3.08,abs(a));
  z+=lid*(1.52*bell(y-eye,1.85)+.611*bell(y-upper-.17,.61)+.305*bell(y-lower+.07,.58));
  z-=lid*(.219*bell(y-upper-1.02,.41)+.32*bell(y-upper+.31,.27));
  z+=.729*mask(5.03,364.01+.038*a*a,1.61)-.327*mask(5.05,362.69+.051*a*a,.64);
  z+=.324*mask(4.81,362.43+.058*a*a,.97)-.138*mask(4.76,361.86+.074*a*a,.53);
  z-=.26*bell(X-12.07,1.94)*bell(y-365.68+.125*(X-11.79),.392);
  const iris=hypot(a+.23+.086*Math.sign(x),y-eye+.072);
  const open=lid*step(lower-.17,lower+.14,y)*step(upper+.14,upper-.16,y);
  z-=open*(.48*bell(iris,.79)+.218*bell(iris-1.203,.26));
  shade-=open*(.284*step(1.35,.967,iris)+.276*step(.882,.23,iris)+.098*bell(iris-1.17,.295));
  shade-=lid*(.31*bell(y-upper+.27,.37)+.091*bell(y-lower+.37,.29)+.073*bell(y-upper-1.01,.43));
  shade-=.085*bell(X-3.48,.73)*bell(y-367.02,.58);
  shade-=.068*mask(4.8,363.07+.054*a*a,.59)+.032*mask(3.58,361.97+.068*a*a,.48);
  if(y<374&&y>353.9){
   const [,rise,w]=nose(y);
   z+=rise*bell(x,w)+1.02*bell(x,w*1.39)*bell(y-361.12,5.81)*step(354,355,y);
   z+=.514*bell(x,1.44)*bell(y-355.41,.961);
   z+=2.36*bell(X-3.35,1.73)*bell(y-357.49,1.66)+.48*bell(x,1.94)*bell(y-358.21,1.32);
   z-=.38*bell(X-5.37,.89)*bell(y-357.23,1.72);
   const nostril=bell(X-2.87,1.09)*bell(y-356.13-.125*X,.505);
   z-=.98*nostril;shade-=.31*nostril+.038*bell(y-355.22,.56)*bell(X,4.69)
  }
  // The smile crease turns out into the cheek and dissolves at the
  // lip corner. A groove running to the jaw reads as a stripe from below.
  const drop=356.9-y,foldX=5.07+drop*.743-.032*drop**2;
  const fold=bell(X-foldX,1.11)*bell(y-352.57,4.75);
  z-=.411*fold;shade-=.044*fold;
  z+=.62*bell(X-foldX-1.76,2.24)*bell(y-353.61,4.78);
  z+=.38*bell(X-8.77,3.7)*bell(y-348.23,3.78);
  z+=.61*bell(x,1.34)*bell(y-354.83,1.44);
  z+=1.54*bell(x,9.28)*bell(y-351.42,5.51)+.232*bell(X-1.18,.79)*bell(y-353.43,1.63);
  const gap=349.91+.223*bell(X-1.84,1.44)+.092*bell(X-4.32,1.58)+.776*(X/6.89)**2-.289*(X/7.21)**4+.012*x;
  const mouth=step(7.21,3.48,X);
  z+=mouth*(1.124*bell(y-gap-.77,.924)+1.34*bell(y-gap+1.01,1.218)-.38*bell(y-gap,.341));
  z-=.282*bell(y-gap+.03,.783)*bell(X-6.28,1.14);
  shade-=mouth*(.302*bell(y-gap,.336)+.074*bell(y-gap-.73,.64))+.102*bell(X-6.44,.921)*bell(y-gap,.77);
  z-=.47*bell(y-346.15,1.06)*bell(x,5.62);
  z+=1.67*bell(y-342.32,3.79)*bell(x,7.54)-.946*bell(y-337.44+.019*x*x,1.68)*bell(x,9.98);
  shade-=.041*bell(y-345.82,1.04)*bell(x,5.49)+.123*bell(y-337.77+.019*x*x,1.39)*bell(x,10.46);
  z+=.513*bell(x-4.59,.676)*bell(y-344.37,.69);
  shade-=.108*bell(x-4.59,.567)*bell(y-344.29,.644);
  return [z,shade]
 }
 // Spend samples on the face and very few behind the ears.
 grid(160,138,(u,v)=>{
  // Pack rows over the eyes and lips. The hair and the hidden back of
  // the head use a much coarser step while keeping one continuous surface.
  const a=2*u-1,t=a*(.807+(PI-.807)*a**4),y=mix(331.2,388.2,v+.052*sin(tau*v));
  const [,rx,rz,d]=skull(y),x=rx*sin(t),z=d+rz*cos(t);
  if(cos(t)<.08)return place([x,y,z,.951]);
  const [front,value]=countenance(x,y,z),weight=step(.08,.5,cos(t));
  return place([x,y,mix(z,front,weight),mix(.951,value,weight)])
 },1,true);
 for(const f of [-1,1]){
  // One continuous pinna, nested under the swept hair. Cut a concha
  // inside the helix and taper the inner ridge into the earlobe.
  grid(34,28,(u,v)=>{
   const t=u*tau,tilt=(v-.5)*PI*.995;
   const high=sin(tilt),side=f*sin(t)*cos(tilt),front=cos(t)*cos(tilt);
   const y=357.87+7.62*high;
   const z=.038+front*(3.96+.63*high)-1.67*high;
   const out=step(0,.415,side),d=hypot(high,front);
   const rim=.823*bell(d-.812,.139)*step(-.78,-.22,high);
   const hollow=bell(front-.14,.459)*bell(high-.117,.531);
   const ridge=bell(front+.241-.26*high-.167*high*high,.131)*bell(high-.078,.487);
   const tragus=bell(front-.558,.184)*bell(high+.168,.226);
   const lobe=bell(front-.04,.56)*bell(high+.652,.283);
   const fold=rim-1.28*hollow+.672*ridge+.777*tragus+.499*lobe;
   const x=f*(18.66+side*2.86-.46*front-.232*high*high+fold*out);
   return place([x,y,z,.966+out*(.042*rim-.269*hollow+.109*ridge-.122*bell(d-.658,.101))])
  },.966,true)
 }
 // Receding high forehead, broad rolled locks over the temples, a shorter nape.
 grid(144,37,(u,v)=>{
  const t=u*tau,a=sin(t),b=cos(t);
  // Sweep back at the part and round the overhang above either ear.
  const part=bell(a+.189,.244)*step(.68,.94,b);
  const hairline=349.76+12.91*step(-.78,.12,b)+15.11*step(.103,.71,b)
   +4.78*step(.72,.983,b)+1.32*part+.68*a-.45*sin(8*t+.57)*step(.47,.94,b);
  const y=mix(hairline,388.32,v),[,rx,rz,d]=skull(y);
  const m=step(0,.154,v)*step(1,.74,v);
  const wave=bell(y-375.02,7.81)*bell(b-.36,.61);
  const bridge=bell(y-366.94,3.38)*bell(b-.045,.262);
  const bulk=(1.05+3.92*wave+1.07*bell(b+.33,.54)-.54*part)*m+.86*bridge;
  const roll=1.42*wave*bell(v-.31,.22)*(.69+.31*cos(16*t+11*v));
  const sweep=cos(t*2-.56)+.62*sin(3*t+v*3)+1.91*v*step(.21,-.68,b);
  const flow=t*21+(a+.29)*(1.72*v+1.98*v*v)*4.86+1.47*sweep;
  const lock=sin(flow)+.4*cos(flow*2)+.24*sin(t*43+v*11);
  const groove=.536*lock*m*(.69+.38*step(-.44,.16,b));
  const off=bulk+groove+roll-.29*step(.13,0,v)+.19;
  return place([a*(rx+off),y+.73*v+1.92*wave*m+.61*roll+.76*m*step(.8,1,b),d+b*(rz+off)+.36*v,.931+.147*groove])
 },.961,true);
 oval([0,387.76,-2.18],[5.47,1.36,7.02],.958,22,9,place)
}
