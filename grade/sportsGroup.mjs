// West forecourt: a low planting island with the bronze sports group.
// Coordinates below are local to the plinth (right, up, towards the plaza).
// The silhouettes follow the field walk. Hidden surfaces are an interpretation.
import {sculptureMesh,spline} from './sculptureMesh.mjs';

export function sportsGroup({K,quad,box,glow,post},api,x,z){
 const {grid,finish:emit}=sculptureMesh(api,'25 校园/单栋 · 馆前体育群雕@'+x+','+z,K.metal);
 const P=([u,v,d])=>[x-d,v+.645,z+u];
 const {PI,sin,cos,hypot,abs}=Math;
 const brass=0x514c44,patina=0x4d4a40,shadow=0x403f37,stone=0x55504c;
 const unit=v=>{const h=hypot(...v)||1;return v.map(a=>a/h)};
 const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 // Parallel transport along each gesture, with a broad cast-metal profile
 // on the lower sweeps and a much narrower section approaching the wrists.
 function sweep(c,rows,n=10){
  const list=rows.map(([u,v,d,w,b=w])=>[u,v,d,w,b]);
  const steps=(list.length-1)*(n<7?2:4);
  let side=[0,0,1];
  const frames=[];
  for(let i=0;i<=steps;i++){
   const t=i/steps;
   const row=spline(list,t);
   const tangent=unit(sub(spline(list,t+.011),spline(list,t-.011)));
   const right=unit(cross(tangent,side));
   side=unit(cross(right,tangent));
   frames.push({row,right,side})
  }
  grid(n<7?6:n+6,steps,(u,v)=>{
   const {row,right,side}=frames[Math.round(v*steps)];
   const a=2*PI*u,s=cos(a)*row[3],t=sin(a)*row[4];
   return P(right.map((r,j)=>row[j]+r*s+side[j]*t))
  },1,true,true,c)
 }
 function finish(c,ps,n=9){
  const tip=(p,q)=>{
   const a=unit(sub(p,q)),len=p[3]*.71;
   return [p[0]+a[0]*len,p[1]+a[1]*len,p[2]+a[2]*len,.017,.016]
  };
  sweep(c,[tip(ps[0],ps[1]),...ps,tip(ps.at(-1),ps.at(-2))],n)
 }
 function orb(u,v,d,a,b,h,c=brass,n=15,shape){
  grid(n,n<9?7:13,(t,k)=>{
   const z=2*PI*t,y=PI*(k-.5)*.994;
   const p=[a*sin(z)*cos(y),b*sin(y),h*cos(z)*cos(y)];
   const q=shape?shape(...p):p;
   return P([u+q[0],v+q[1],d+q[2]])
  },1,true,false,c)
 }
 function head(u,v,d,tilt){
  const yaw=tilt*.79;
  const local=(x,y,z)=>{
   const l=x*cos(yaw)+z*sin(yaw);
   return [l*cos(tilt)-y*sin(tilt),l*sin(tilt)+y*cos(tilt),z*cos(yaw)-x*sin(yaw)]
  };
  const point=(...p)=>{const [i,j,k]=local(...p);return [u+i,v+j,d+k]};
  const bell=(v,h)=>Math.exp(-((v/h)**2));
  orb(u,v,d,.204,.269,.213,brass,25,(x,y,z)=>{
   if(z>0){
    const eye=abs(x)-.068;
    z+=.058*bell(x,.039)*bell(y+.04,.073)+.022*bell(x,.104)*bell(y+.164,.073);
    z+=.024*bell(eye,.066)*bell(y-.071,.024)-.033*bell(eye,.04)*bell(y-.023,.032);
    z-=.022*bell(x,.083)*bell(y+.115,.013)
   }
   return local(x*(1-.17*bell(y+.198,.068)),y,z+Math.max(0,-y)*.287)
  });
  for(const sign of [-1,1]){
   orb(...point(sign*.189,-.015,-.017),.033,.063,.038,patina,9,local);
   finish(shadow,[[...point(sign*.028,.035,.203),.012],[...point(sign*.081,.043,.181),.019],[...point(sign*.129,.031,.151),.013]],6)
  }
  orb(...point(0,.126,-.044),.219,.18,.204,shadow,18,(x,y,z)=>local(x,y+.072*z/.21,z))
 }
 function hand(x,y,z,t){
  const p=(a,b,c=0)=>[x+a*cos(t)-b*sin(t),y+a*sin(t)+b*cos(t),z+c];
  orb(x,y,z,.093,.115,.065,brass,11);
  for(let j=0;j<4;j++){
   const u=(j-1.5)*.04,l=.232-.024*abs(j-1);
   finish(brass,[[...p(u,.04),.031],[...p(u*1.37,l*.71,.025),.026],[...p(u*1.64,l,.046),.016]],6)
  }
  finish(patina,[[...p(.07,-.021),.044],[...p(.131,.051,.026),.038],[...p(.143,.117,.061),.024]],6)
 }
 // Three sloped returns on a dark granite block.
 const base=(u,v,d)=>[x-d,v,z+u];
 for(let f of [-1,1]){
  quad(stone,K.stone,base(f*3.61,.137,1.001),base(f*3.61,.137,-1.001),base(f*2.59,.65,-.87),base(f*2.59,.65,.87));
  quad(stone,K.stone,base(-3.61,.137,f*1.001),base(3.61,.137,f*1.001),base(2.59,.65,f*.87),base(-2.59,.65,f*.87))
 }
 box(0x55534d,K.metal,x,.636,z,1.765,.061,5.217);
 box(0x827a6d,K.stone,x,.082,z,2.064,.102,7.32);
 // Braced figure and the sweep of its lower body.
 finish(patina,[[.13,.025,.46,.104],[-.23,.207,.462,.201],[-1.34,.422,.46,.264,.312],[-2.054,.587,.41,.346,.342],[-2.448,.872,.233,.389,.359],[-2.607,1.25,.139,.398,.328],[-2.56,1.54,.17,.256]],12);
 finish(shadow,[[-.34,.086,-.393,.143],[-.883,.463,-.321,.166],[-1.421,.917,-.45,.217],[-2.267,1.17,-.27,.323]]);
 finish(brass,[[-2.55,1.127,.15,.292],[-2.689,1.57,.211,.339,.346],[-2.683,1.991,.278,.416,.37],[-2.639,2.489,.277,.517,.382],[-2.493,2.894,.133,.509,.399],[-2.332,3.224,.093,.212,.203]],12);
 head(-2.17,3.375,.103,-.624);
 finish(brass,[[-2.909,2.881,.219,.19],[-2.808,2.658,.61,.215],[-2.51,2.147,.713,.186],[-1.957,1.921,.719,.141],[-1.39,1.867,.563,.102]]);
 finish(patina,[[-2.168,2.928,-.03,.211],[-1.769,3.079,-.005,.206],[-1.449,3.029,.102,.162],[-.937,2.747,.171,.153],[-.646,2.494,.246,.117]]);
 orb(-2.734,2.821,.421,.267,.308,.244);
 orb(-2.226,2.907,.12,.244,.207,.289);
 finish(brass,[[-2.35,2.921,.093,.214],[-2.251,3.179,.104,.183],[-2.135,3.31,.105,.157]]);
 finish(patina,[[-.647,2.471,.244,.12],[-.768,2.359,.419,.1],[-.829,2.321,.511,.079]]);
 hand(-1.394,1.871,.604,-1.51);
 // Torso pitched across the front of the group, shoulders locked together.
 finish(patina,[[.4,1.09,.006,.18],[.07,1.35,.021,.319,.342],[-.366,1.603,.108,.356,.388],[-.637,1.814,.16,.472,.404],[-.944,2.145,.218,.511,.38],[-1.078,2.421,.3,.187,.187]],11);
 head(-1.16,2.494,.334,.764);
 finish(brass,[[-.861,2.112,.293,.21],[-1.053,2.329,.359,.149],[-1.167,2.487,.315,.136]]);
 orb(-.581,2.175,.26,.229,.196,.191,patina);
 finish(brass,[[-1.031,2.107,.451,.212],[-1.481,1.838,.623,.18],[-2.087,1.957,.537,.14],[-2.49,2.199,.417,.098]]);
 finish(shadow,[[-.548,2.124,.089,.194],[-.631,2.483,-.205,.167],[-.997,2.856,-.235,.163],[-1.658,3.005,-.143,.118]]);
 finish(patina,[[-.199,1.555,.194,.303],[.241,1.27,.31,.28],[.76,.968,.305,.223],[1.37,.249,.48,.196],[1.766,.024,.51,.105]]);
 finish(shadow,[[-.228,1.464,-.086,.301],[.242,1.037,-.254,.244],[.893,.58,-.428,.124],[1.34,.061,-.676,.082]]);
 // Seated volleyball player reaches up to the ball.
 finish(patina,[[2.658,.049,-.469,.089],[2.022,.57,-.459,.153],[1.498,.98,-.366,.216],[1.171,1.082,-.287,.24]]);
 finish(brass,[[1.956,.021,.015,.141],[1.73,.241,.038,.228],[1.313,.879,.056,.279],[1.063,1.212,-.121,.29]]);
 finish(brass,[[.976,.893,-.314,.153],[1.063,1.22,-.314,.291,.224],[1.159,1.568,-.324,.275,.186],[1.302,1.904,-.28,.429,.284],[1.39,2.179,-.306,.342,.229],[1.43,2.325,-.305,.13,.143]],11);
 head(1.423,2.486,-.316,.276);
 finish(brass,[[1.371,2.123,-.305,.19],[1.433,2.302,-.339,.134],[1.429,2.474,-.317,.125]]);
 for(let j of [-1,1]){
  orb(1.337+j*.291,2.038,-.27,.177,.193,.174)
 }
 finish(brass,[[1.097,2.035,-.275,.179],[.694,2.166,-.23,.149],[.355,2.469,-.294,.115],[.15,2.939,-.281,.127],[.03,3.225,-.237,.075]]);
 hand(.013,3.241,-.23,.76);
 orb(-.027,3.508,-.214,.281,.282,.281,0x897559,24);
 // Inset seams on the raised ball.
 for(let i=0;i<3;i++){
  const pts=[];
  for(let j=0;j<=24;j++){
   const a=i*PI/3+.45,b=j*PI/12,rad=.282;
   pts.push([-.027+rad*cos(a)*sin(b),3.508+rad*cos(b),-.214+rad*sin(a)*sin(b),.0046])
  }
  sweep(shadow,pts,5)
 }
 finish(patina,[[1.593,2.036,-.298,.162],[1.931,1.973,-.25,.138],[2.286,2.054,-.187,.127],[2.279,2.331,-.124,.115],[2.184,2.653,-.099,.068]]);
 hand(2.197,2.71,-.074,-.694);
 emit();
 for(const d of [-1,1])for(const u of [-1,1]){
  post(0x554c40,K.metal,x+d*1.21,.142,z+u*2.237,.145,.108,9);
  post(0xffe1ad,K.glow,x+d*1.21,.248,z+u*2.237,.113,.027,9);
  glow(x+d*1.21,z+u*2.237,2.97,3.742,.38)
 }
}
