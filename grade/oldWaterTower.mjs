import {garden} from './northGardenPlan.mjs';

const {PI,sin,cos,max,abs}=Math,tau=2*PI;
const {x,tower:z,floor}=garden;
const radius=h=>4.10-.076*h;
const face=(a,d,u,h)=>[x+cos(a)*d+sin(a)*u,h,z+sin(a)*d-cos(a)*u];
const iron=0x453731;

// The former waterworks. A tapered brick shaft, recessed lights, and
// corbelled courses under the projecting tank. No interior is modelled.
export function waterTower(s,rnd){
 const {K,quad,band,solid,block,group,rod,polar,tone}=s;
 group('老水塔 · 收分砖筒与挑檐');
 solid(x,z,4.07,14);block(x,z,5.78,5.78,.93);
 const shell=(c,k,r,y,d,h,n=72)=>band(c,k,x,z,r,y,d,h,n);
 shell(0x725444,K.worn,4.17,-.11,4.17,.215);
 shell(0x9b7962,K.stone,4.17,.215,radius(.224),.224);
 // Break the silhouette only at the courses and actually inset the four
 // reveals. Each jamb joins the correct radius at both the head and sill.
 const step=tau/72;
 function shaft(lo,hi,centres=[]){
  const point=(j,h,d=0)=>polar(x,z,radius(h)+d,h,j*step);
  for(let j=0;j<72;j++){
   const w=centres.includes(j);
   if(centres.includes((j+71)%72))continue;
   if(!w){
    quad(tone(0x915039,rnd(.984,1.017)),K.towerBrick,
     point(j+1,lo),point(j,lo),point(j,hi),point(j+1,hi));
    continue
   }
   const a=point(j,lo),b=point(j+2,lo),p=point(j,hi),q=point(j+2,hi);
   const A=point(j,lo,-.255),B=point(j+2,lo,-.255),P=point(j,hi,-.255),Q=point(j+2,hi,-.255);
   quad(0x4b3027,K.brick,a,A,P,p);quad(0x553329,K.brick,B,b,q,Q);
   quad(0x9a7652,K.stone,a,b,B,A);quad(iron,K.stone,p,P,Q,q);
   quad(0x384142,K.glass,B,A,P,Q);
   for(let k=0;k<=2;k++)rod(iron,K.frame,point(j+k,lo,-.214),point(j+k,hi,-.214),k===1?.017:.029);
   for(const h of [lo+.036,lo+(hi-lo)*.72,hi-.036])rod(iron,K.frame,point(j,h,-.212),point(j+2,h,-.212),.023);
   band(0x673928,K.clay,x,z,radius(hi)+.044,hi,radius(hi+.165)+.038,hi+.165,4,(j-.43)*step,(j+2.43)*step);
   band(0xaa8267,K.stone,x,z,radius(lo)+.08,lo-.07,radius(lo)+.08,lo+.012,4,(j-.31)*step,(j+2.31)*step)
  }
 }
 shaft(.224,5.78);shaft(5.78,6.73,[3,21,39,57]);shaft(6.73,10.42);
 shaft(10.42,11.52,[6,24,42,60]);shaft(11.52,15.27);
 shaft(15.27,16.4,[3,21,39,57]);shaft(16.4,18.64);
 const skirt=[[2.681,18.64],[2.75,18.69],[2.75,18.84],[2.88,18.87],[2.88,18.98],
  [3.02,19.04],[3.12,19.26],[3.39,19.49],[3.56,19.52],[3.56,19.73],
  [3.48,19.78],[3.48,22.8],[3.54,22.87],[3.54,23.02],[3.73,23.07],[3.73,23.22],
  [3.68,23.26],[3.43,23.29],[.35,23.68],[0,23.68]];
 for(let i=1;i<skirt.length;i++){
  const body=i===11,roof=i>16;
  shell(roof?0x605a51:body?0x844b36:i%3?0x83513c:0x654334,roof?K.zinc:body?K.towerBrick:K.clay,...skirt[i-1],...skirt[i])
 }
 for(const y of [19.97,22.51])shell(0x5b4438,K.metal,3.5,y,3.5,y+.052);
 for(let j=0;j<16;j++){
  const a=j*tau/16;
  const p=(u,h)=>face(a,3.5,u,h);
  quad(0x3a302e,K.frame,p(-.13,22.07),p(.13,22.07),p(.13,22.28),p(-.13,22.28));
  for(let i=0;i<3;i++)rod(0x74533d,K.metal,p(-.142,22.1+.07*i),p(.142,22.1+.07*i),.011)
 }
 s.post(0x70675a,K.metal,x,23.59,z,.36,.28,20);
 s.post(0x605e5a,K.metal,x,23.86,z,.032,1.24,7,.012);
 entrance(s);medallion(s);vines(s,rnd)
}

function entrance({K,quad,box,rod,block,glow,info}){
 const sill=z+4,front=z+5.07,spring=2.19;
 block(x,z+4.22,2.23,1.71,.81);
 const arch=(a,r,d)=>[x+r*cos(a),spring+r*sin(a),d];
 // A folded, weathering-steel hood, with an actual shadowed soffit.
 for(const side of [-1,1]){
  box(0x663225,K.plain,x+side*1.041,-.045,z+4.27,.096,spring+.045,1.6);
  box(0x8a3d2b,K.plain,x+side*1.041,floor,front,.124,spring-floor,.071);
  box(iron,K.wood,x+side*.878,.12,z+4.173,.108,2.08,.135);
  box(0x372921,K.wood,x+side*.435,.12,z+4.142,.818,2.08,.087);
  box(0x333935,K.glass,x+side*.444,.79,z+4.194,.675,1.245,.024);
  for(const y of [.35,.673,1.765,2.101])box(0x5e3825,K.wood,x+side*.43,y,z+4.201,.806,.061,.054);
  rod(0xb8985b,K.metal,[x+.125*side,.835,z+4.253],[x+.125*side,1.385,z+4.253],.024);
  box(0x393531,K.metal,x+side*1.33,1.73,z+3.804,.139,.245,.225);
  box(0xf7c587,K.light,x+side*1.33,1.765,z+3.922,.105,.158,.024)
 }
 for(let i=0;i<24;i++){
  const a=i*PI/24,b=a+PI/24;
  const shell=(c,k,r,d,t,h)=>quad(c,k,arch(a,r,d),arch(b,r,d),arch(b,t,h),arch(a,t,h));
  shell(0x81402e,K.plain,1.09,z+3.44,1.09,front);
  shell(0x40241b,K.plain,.985,front,.985,z+3.62);
  shell(0x80402c,K.plain,.985,front,1.09,front);
  shell(0x422b20,K.wood,.89,z+4.202,1.01,z+4.202);
  quad(0x252e2c,K.glass,[x,spring,z+4.176],arch(a,.9,z+4.176),arch(b,.9,z+4.176));
  if(i%4===0)rod(0x603629,K.wood,[x,spring,z+4.207],arch(a,.914,z+4.207),.023)
 }
 box(0x492919,K.wood,x,2.14,z+4.2,1.96,.106,.072);
 box(0x9b7a5d,K.stone,x,.042,z+4.57,2.05,.119,.975);
 box(0xffda95,K.light,x,3.068,z+4.726,.407,.048,.106);
 // North bridge landing ends against the tower, not inside it.
 box(0x552f23,K.wood,x,5.18,z-3.709,1.66,2.51,.202);
 box(0x263633,K.glass,x,5.43,z-3.827,1.404,2.002,.049);
 box(0x503224,K.wood,x,5.27,z-3.871,.065,2.272,.104);
 box(0x834332,K.plain,x,7.669,z-3.793,1.859,.11,.767);
 info(x,2.98,z+4.92,.33);glow(x,z+5.12,3.7,3.25,.76)
}

function medallion({quad,K,sign,rod}){
 const a=.687,y=4.39;
 const p=(r,v,d)=>face(a,d,r*cos(v),y+r*sin(v));
 const disc=(c,r,d,t,f)=>{
  for(let i=0;i<40;i++){
   const u=i*tau/40,v=(i+1)*tau/40;
   if(t)quad(c,K.plain,p(r,u,d),p(r,v,d),p(t,v,f),p(t,u,f));
   else quad(c,K.plain,p(r,u,d),p(r,v,d),p(0,0,f))
  }
 };
 disc(0x775744,.765,3.645,.765,3.944);
 disc(0xe2bb8e,.765,3.944,.73,3.981);
 disc(0xa42b30,.73,3.981,0,3.981);
 disc(0xf7deb6,.702,3.987,.689,3.987);
 disc(0xb83232,.644,3.987,.593,4.034);
 disc(0xeabf99,.595,4.035,.573,4.035);
 disc(0xb5272d,.573,4.034,0,4.034);
 const letter=(w,h,label,dy)=>{
  const [u,b,v]=face(a,4.05,0,y+dy);
  sign(label,u,b,v,w,h,a,'#fff1d9')
 };
 letter(.703,.334,'Cafe',-.032);
 letter(.41,.093,'1952',-.335);
 for(const u of [-1,1])rod(0xecc6a3,K.plain,face(a,4.05,.081*u,y+.242),face(a,4.05,.116*u,y+.352),.013)
}

function vines({group,quad,K,rod,tone},rnd){
 const leaves=[];
 group('老水塔 · 攀缘枝条',false);
 for(let j=0;j<8;j++){
  const side=j%2?1:-1;
  let a=[1.943,1.33,2.74,3.41,4.25,5.6,.17,2.28][j];
  const at=(h,t,f=.038)=>face(t,radius(h)+f,0,h);
  for(let i=0;i<32;i++){
   const y=1+i*.55;
   const next=a+.038*sin(.44*i+j)+rnd(-.037,.037);
   if(i>0)rod(0x493722,K.bark,at(y-.55,a),at(y,next),.026-i*.0005,.024-i*.00055,4);
   if(i>2&&rnd()<.62){
    let p=at(y,next);
    const t=side*rnd(.084,.162)*(i%2?1:-1);
    for(let k=1;k<=3;k++){
     const h=y+k*.27+rnd(-.17,.14),theta=next+k*t;
     const q=at(h,theta,.059);
     rod(0x4b3421,K.bark,p,q,.012,.008,4);p=q;
     if(i>5&&rnd()<.84)leaves.push([theta,h])
    }
   }
   a=next
  }
 }
 group('水塔攀藤叶',false);
 for(const [a,y] of leaves)for(let i=0;i<8;i++){
  const t=a+rnd(-.081,.081),h=y+rnd(-.25,.25),r=radius(h)+rnd(.077,.14),size=rnd(.069,.179);
  const point=(d,l,m)=>face(t,r+d*size,l*size,h+m*size);
  const c=tone(i%6?0x546925:0x806c28,rnd(.76,1.19)),tip=point(.64,rnd(-.5,.5),-1.16);
  const top=point(0,0,.48);
  quad(c,K.plain,top,point(.19,-.7,.69),point(.25,-.87,-.082),tip);
  quad(c,K.plain,tip,point(.49,.79,-.054),point(.31,.63,.74),top)
 }
}
