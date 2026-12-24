// 奥运主题群雕 · 摔跤与坐式排球。西立面轮廓参照校方《校园守望者（东区篇）》第六图，
// https://news.sina.com.cn/c/2021-11-04/doc-iktzscyy3683389.shtml
// 绿岛和侧向遮挡按夜间步行实拍。局部单位为厘米，u 向南，v 向下，d 向西。
// 三个镂空共用承力的带状铸件。不可见的背面及深度为估计值。
import {sculptureMesh,spline} from './sculptureMesh.mjs';
const {PI,abs,hypot,sin,cos,exp,max,round}=Math;
const tau=2*PI,blend=(a,b,t)=>a+(b-a)*t,bell=(a,w)=>exp(-((a/w)**2));
const bronze=0x48443f,warm=0x504a42,dark=0x373430,oxidised=0x40413e;
const ledge=u=>u<282?421+.426*(282-u):421+.179*(u-282);

export function sportsGroup({K,quad,box,glow,post,rod},api,x,z){
 const {grid,triangle,finish}=sculptureMesh(api,'25 校园/单栋 · 馆前体育群雕@'+x+','+z,K.bronze);
 const P=([u,v,d])=>[x-.01*d,(549-v)*.01,z+.01*(u-420)];
 const at=(u,v,d)=>P([u,v,d]);

 // The raised crest is under the wrestlers. The long inclined face carries
 // both the open loop and the very tip at the other end.
 box(0x4e4946,K.stone,x,.113,z,2.01,.115,7.54);
 const slab=(u,v,d,h=0)=>at(u,ledge(u)+v,d*(91+h));
 const course=[51,282,789];
 for(let i=1;i<course.length;i++){
  const a=course[i-1],b=course[i];
  quad(0x49463f,K.metal,slab(a,0,1),slab(b,0,1),slab(b,0,-1),slab(a,0,-1));
  for(const side of [-1,1]){
   const face=(c,k,p,q,r,s)=>side===1?quad(c,k,p,q,r,s):quad(c,k,q,p,s,r);
   face(0x595448,K.metal,slab(a,0,side),slab(a,3.2,side),slab(b,3.2,side),slab(b,0,side));
   face(0x343334,K.stone,slab(a,3.2,side),at(a,527,91*side),at(b,527,91*side),slab(b,3.2,side));
   face(0x544e45,K.metal,slab(a,0,side),slab(b,0,side),slab(b,0,side,.9),slab(a,0,side,.9));
   for(let u=a+73;u<b-20;u+=73)rod(0x262629,K.frame,slab(u,3.4,side,.25),at(u,526,91.25*side),.0055,.0055,5)
  }
 }
 for(const u of [51,789]){
  const s=u===51?1:-1;
  quad(0x403f3f,K.stone,slab(u,0,s),slab(u,0,-s),at(u,527,-91*s),at(u,527,91*s))
 }
 // Thin silvery joints along the slabs of the short return.
 for(const u of [119,195,261])
  rod(0x99988c,K.metal,slab(u,-.43,-1),slab(u,-.43,1),.0065,.0065,5);
 for(const d of [-32,31])
  rod(0x8e8b7f,K.metal,at(53,ledge(53)-.45,d),at(281,421-.45,d),.006,.006,5);

 // Each pair of edge curves is joined by broad planes, with a bevel on
 // both arrises. Sharing exact endpoints avoids cracks at the creases.
 const bevel=[[1,0],[.938,.49],[.604,.83],[-.104,1],[-.722,.69],[-.963,.37],[-1,0],
  [-.894,-.53],[-.54,-.86],[.067,-1],[.761,-.71],[.974,-.304],[1,0]];
 function strip(c,keys,n=3,chest=false){
  const count=(keys.length-1)*n;
  const rows=Array.from({length:count+1},(_,j)=>spline(keys,j/count));
  const point=(j,k)=>{
   const [l,t,r,b,d,radius,twist=0]=rows[j], [a,h]=bevel[k];
   const v=j/count;
   // A low sternum, shallow clavicle and two broad scapular planes. Keep
   // both edges of the ribbon coincident at their shared bevel vertices.
   const plane=chest?bell(v-.389,.159)*(.167*bell(abs(a)-.48,.37)-.087*bell(a,.246))
     -.046*bell(v-.272-.052*abs(a),.046)+.048*bell(v-.666,.14)*bell(a,.41):0;
   return at(blend(l,r,.5+.5*a),blend(t,b,.5+.5*a),d+twist*a+h*radius*(1+plane))
  };
  for(let k=0;k<12;k++)grid(1,count,(u,v)=>{
   const j=round(v*count),p=point(j,k+u);
   return [...p,.928+.041*cos((k+u)*.52+j*.33)+.022*sin(j*2.36+k+u)]
  },1,false,false,c);
  for(const j of [0,count]){
   const [l,t,r,b,d]=rows[j],p=at((l+r)*.5,(t+b)*.5,d);
   for(let k=0;k<12;k++)triangle(c,p,point(j,k+(j?0:1)),point(j,k+(j?1:0)),.87)
  }
 }
 // A muscle section sweeps around the arm, with the radial base following
 // the run of the humerus. Avoid quaternion flips near the elbow.
 function limb(c,keys,n=12,steps=3){
  const shape=keys.map(([u,v,d,a,b=a])=>[u,v,d,a,b]),m=(keys.length-1)*steps;
  const frames=Array.from({length:m+1},(_,i)=>{
   const t=i/m,L=spline(shape,t-.003),R=spline(shape,t+.003);
   const dx=R[0]-L[0],dy=R[1]-L[1],h=hypot(dx,dy)||1;
   return [...spline(shape,t),dy/h,-dx/h]
  });
  const pt=(i,t)=>{
   const [u,v,d,a,b,rx,ry]=frames[i],angle=tau*t;
   const width=a*cos(angle)*(1+.04*sin(3*angle+2*i/m));
   return at(u+rx*width,v+ry*width,d+b*sin(angle)*(1+.052*sin(4*angle-i/m)))
  };
  grid(n,m,(u,v)=>{
   const i=round(m*v);
   return [...pt(i,u),.948+.039*cos(5*tau*u+v*2)+.024*cos(7*tau*u-9*v)]
  },1,true,false,c);
  for(const j of [0,m]){
   const p=P(frames[j]);
   for(let i=0;i<n;i++)triangle(c,p,pt(j,(i+(j?0:1))/n),pt(j,(i+(j?1:0))/n),.92)
  }
 }
 function ellipsoid(c,o,size,rotate=q=>q,n=14,m=10){
  grid(n,m,(u,v)=>{
   const a=u*tau,t=(v-.5)*PI*.992;
   const [i,j,k]=rotate([size[0]*sin(a)*cos(t),size[1]*sin(t),size[2]*cos(a)*cos(t)]);
   return at(o[0]+i,o[1]-j,o[2]+k)
  },1,true,false,c)
 }
 function head(cx,cy,cz,yaw,roll,pitch){
  const turn=([x,y,z])=>{
   const h=y*cos(pitch)+z*sin(pitch),f=z*cos(pitch)-y*sin(pitch);
   const a=x*cos(yaw)+f*sin(yaw);
   return [a*cos(roll)-h*sin(roll),a*sin(roll)+h*cos(roll),f*cos(yaw)-x*sin(yaw)]
  };
  const loc=(...p)=>{const [i,j,k]=turn(p);return [cx+i,cy-j,cz+k]};
  const profile=[[-21.8,3.7,6.3,6],[-19,10.2,12.1,4.6],[-14,14.5,15.3,2.7],[-7,16.6,18,1],
   [1,18.2,19.8,.6],[11.5,17.8,20.2,-.4],[18,14.6,16.5,-1.3],[21.8,8.4,11.5,-2.2],[23,1,1.3,-2]];
  grid(36,32,(u,v)=>{
   const [y,w,h,off]=spline(profile,v),t=tau*u,x=w*sin(t);
   const X=abs(x),a=X-7.42,front=max(0,cos(t));
   const eye=bell(a,4.73)*bell(y-2.98,1.68),mouth=bell(x,6.15)*bell(y+11.41,.84);
   let z=off+h*cos(t);
   z+=front*(2.7*bell(a,5.21)*bell(y-6.12,2.13)-2.92*eye
     +5.61*bell(x,3.11)*bell(y+.88,7.13)+2.34*bell(x,4.5)*bell(y+5.27,1.8)
     +3.01*bell(X-9.86,5.7)*bell(y+1.19,3.34)+1.43*bell(x,6.6)*bell(y+10.9,2.69)-1.87*mouth
     +1.12*bell(x,6.8)*bell(y+16.96,2.1));
   return [...P(loc(x,y,z)),.94-front*(.47*eye+.32*mouth+.19*bell(y+6.1,1.51)*bell(x,4.76))]
  },1,true,false,bronze);
  for(const f of [-1,1]){
   ellipsoid(warm,loc(f*17.36,-.63,.65),[2.6,4.79,3],turn,10,8);
   limb(dark,[[...loc(3*f,3.52,18.2),.52],[...loc(7*f,3.92,16.8),.85],[...loc(11.5*f,3.4,14.2),.37]],6,2)
  }
  grid(23,11,(u,v)=>{
   const t=u*tau,a=sin(t),b=cos(t),q=blend(-.48+.98*max(b,0)**1.8,1.557,v);
   const h=1.025+.039*sin(t*9+v*5)+.034*cos(t*5+v*8);
   return [...P(loc(a*20.2*cos(q)*h,4.81+19.59*sin(q),-1.21+b*23.26*cos(q)*h)),h-.03]
  },1,true,false,dark)
 }
 // The negative space beneath the wrestlers is a crescent. A single
 // broad edge, set behind the locked arms, becomes the narrow foot.
 strip(oxidised,[
  [167,282,237,274,-6,27,-7],[163,320,260,308,-4,38,-4],
  [169,357,271,352,-4,36,4],[181,394,290,379,0,31,5],
  [220,400,313,392,4,26,4],[273,405,345,405,5,20,3],
  [342,421,383,417,6,14,-1],[397,446,412,449,6,9,1]
 ],4);
 strip(bronze,[
  [341,286,376,305,3,24,9],[302,316,360,327,4,32,6],[295,356,352,352,8,34,5],
  [300,380,362,376,8,30,5],[321,407,378,402,10,22,6],
  [355,427,394,428,9,17,5],[398,447,413,450,8,9,1]
 ],4);
 // Sloping shoulders of the high figure, swept toward the lower head.
 strip(bronze,[
  [186,172,218,162,-13,19,-2],[151,195,235,181,-10,34,-3],
  [129,220,251,196,-8,40,-6],[144,248,248,232,-7,43,-9],
  [159,279,242,264,-7,38,-7],[167,311,253,303,-4,31,-4],[180,335,243,325,-5,25,-2]
 ],5,true);
 limb(bronze,[[184,202,-12,22],[205,179,-9,17],[216,162,-3,14]]);
 head(212,166,3,.57,-.51,-.52);
 limb(warm,[[215,176,-13,14],[238,180,-19,16,19],[267,189,-21,15.3],[291,195,-20,13],[308,201,-14,12],
  [317,212,-7,12.7],[330,220,1,10],[344,232,15,7],[359,242,19,8,6],[371,246,19,5]],14);
 // One athlete extends horizontally into the taper at the volleyball player.
 strip(warm,[
  [268,278,278,245,-3,15,4],[296,307,314,236,0,31,2],[335,327,353,233,4,35,5],
  [371,345,391,249,4,36,3],[402,345,417,267,4,32,2],[432,351,447,291,4,26,3],
  [462,363,475,316,2,21,3],[492,376,502,340,0,14,2],[513,384,527,358,-4,7,2]
 ],4);
 limb(bronze,[[323,259,5,19],[300,248,4,17],[292,237,7,14]]);
 head(294,236,13,-.69,.52,-.349);
 // Far arm disappears behind the upper body and returns over the back.
 limb(oxidised,[[319,254,-13,14],[303,246,-29,18],[273,246,-38,16],[246,253,-30,16],
  [232,234,-27,11],[238,219,-19,9],[249,206,-11,6]],12);
 limb(bronze,[[338,229,17,6],[352,236,20,6],[363,244,23,5.5],[372,249,24,3.9]],10);
 // The two near arms weave at different depths. Hands wrap the forearms.
 limb(bronze,[[157,217,5,16],[139,227,18,20,22],[142,243,29,20,21],[154,265,35,19.6],
  [162,281,38,14],[171,300,38,16.8],[187,309,38,15.5],[215,304,39,12.1],[246,294,37,8.1]],15);
 limb(warm,[[346,264,19,15],[323,277,31,22],[305,294,43,18],[285,304,47,16.7],[267,312,49,12.6],
  [247,313,51,16],[230,303,54,15],[209,287,47,9.8],[193,274,39,8.6]],16);
 function grasp(x,y,d,dx,dy){
  const aim=(a,b,z=0)=>[x+dx*a-dy*b,y+dy*a+dx*b,d+z];
  limb(bronze,[[...aim(-5,0,-1),8,6],[...aim(3,0),9,7],[...aim(10,0,2),7,5]],10);
  for(let i=0;i<4;i++){
   const r=(i-1.5)*3.43,l=17-abs(i-1.25);
   limb(warm,[[...aim(6,r,3),2.06],[...aim(12,r,5),1.95],[...aim(l,r,2.4),1.77],[...aim(l+1,r,-2),1.33]],7,2)
  }
  limb(warm,[[...aim(1,-5,3),3.71],[...aim(5,-10,5),2.94],[...aim(11,-10,1),2.2]],8,2)
 }
 grasp(201,280,40,-.77,-.637);grasp(236,296,43,.97,.24);
 grasp(349,236,21,.85,.51);

 // The seat is an open, folded ring. The far shoulder is joined to a
 // long tapered edge landing at the far end of the inclined plinth.
 strip(oxidised,[
  [493,353,529,351,-6,13,1],[490,372,544,371,-5,26,6],
  [493,397,536,394,-4,29,6],[505,427,544,424,-1,26,6],
  [524,453,556,444,1,22,4],[546,475,578,460,1,17,2],
  [582,481,603,464,0,13,0],[596,484,618,486,-5,9,-3]
 ],4);
 strip(dark,[
  [531,379,553,364,-22,12,2],[558,390,578,377,-21,17,3],
  [575,415,598,400,-20,16,4],[586,446,615,428,-18,13,2],
  [588,469,623,458,-12,13,5],[584,481,617,485,-8,8,1]
 ],4);
 strip(bronze,[
  [517,377,525,351,-9,16,2],[551,386,556,358,-7,22,5],[601,408,601,380,-6,20,3],
  [648,436,655,418,-6,14,2],[697,469,702,458,-6,9,2],[749,508,762,508,-5,5,0]
 ],4);
 strip(bronze,[
  [539,265,562,255,-10,11,1],[519,274,577,269,-7,22,5],
  [506,293,597,286,-6,27,2],[505,313,585,310,-7,26,4],
  [509,337,569,337,-7,22,3],[504,359,556,360,-7,22,3],[511,367,550,365,-7,18,1]
 ],5,true);
 limb(warm,[[544,285,-4,14],[552,265,-6,12.7],[557,248,-4,12]]);
 head(557,250,-2,-.67,.19,.43);
 limb(bronze,[[523,285,-6,17],[506,278,-6,14.8],[484,264,-3,12.5],[474,252,1,10.4],
  [468,235,3,10.2],[461,214,6,6.6],[458,204,8,5.7]],14);
 limb(warm,[[578,287,-5,14],[594,288,-3,16.6],[609,291,1,13.4],[628,290,4,11.4],
  [636,282,8,10.8],[632,265,12,11.1],[625,248,12,8.2],[618,232,13,5.9]],14);
 // A turned palm supports a plain ball. The open hand opposite has a
 // shallow bend at the fingers rather than a radial fan.
 limb(warm,[[459,208,7,6],[453,201,9,9,8.8],[445,194,11,6,10],[439,185,10,3,8]],11);
 for(let i=0;i<4;i++){
  const d=1+i*4.1;
  limb(bronze,[[442,192,d,2.25],[436,186,d,2.12],[433,179+abs(i-1.2),d,1.64]],7,2)
 }
 limb(warm,[[457,202,13,3.6],[455,197,18,3.1],[451,190,21,2]],8);
 ellipsoid(0x514d46,[455,179,6],[19.6,19.6,19.6],undefined,30,18);
 limb(warm,[[619,236,13,5.8,6.4],[618,230,13,6.3,8],[624,223,13,5.6,8.9],[629,218,13,4.2,7.3]],11);
 for(let i=0;i<4;i++){
  const d=7.23+i*3.82,l=abs(i-1.18)*2;
  limb(warm,[[627,220,d,2.2],[633,214,d-.42,1.98],[638-l*.57,205+l,d-1,1.62],[638-l*.55,202+l,d-1.6,1]],7,2)
 }
 limb(warm,[[619,231,17,3.91],[624,227,20,3.2],[630,223,21,2.64],[632,219,20,1.53]],9,2);
 finish();
 for(const d of [-1,1])for(const u of [-1,1]){
  post(0x554c40,K.metal,x+d*1.21,.142,z+u*2.237,.145,.108,9);
  post(0xffe1ad,K.glow,x+d*1.21,.248,z+u*2.237,.113,.027,9);
  glow(x+d*1.21,z+u*2.237,2.97,3.742,.38)
 }
}
