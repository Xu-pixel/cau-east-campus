// BLD-02 · From the west hall towards the north door of 马锦明大楼.
// The 2024 walk (BV1DZ421M76w) supplies the garden and cabinet profiles.
// Keep the newer winter sightlines clear. All dimensions are estimates.
import {DX,DZ,SX,SZ} from './survey.mjs';
import {series} from './treeForms.mjs';
import {pit,bannerLamp} from './teachingDetails.mjs';

const both=[-1,1],sand=0xb9b09e,lip=0xd6cebb,trim=0x827c6f;

export function bulletins(s,api){
 const {box,flat,pad,block,K}=s;
 // The stone cases turn the corner at the foot of the north–south walk.
 // On the end case retain the historical headline, omitting dates and small print.
 function run(x,z,dx,dz,n,pitch){
  const len=n*pitch;
  function slab(c,k,u,y,v,w,h,d){
   box(c,k,x+dz*u+dx*v,y,z-dx*u+dz*v,dx?d:w,h,dx?w:d)
  }
  function paper(c,u,y,w,h){
   const point=(t,b)=>[x+dz*t+dx*.18,b,z-dx*t+dz*.18];
   const l=u-w/2,r=u+w/2;
   s.quad(c,K.plain,point(l,y),point(r,y),point(r,y+h),point(l,y+h))
  }
  slab(sand,K.stone,0,-.126,0,len+.263,.275,.524);
  slab(sand,K.stone,0,.661,0,len,.143,.405);
  slab(sand,K.stone,0,2.093,0,len+.426,.22,.633);
  slab(lip,K.stone,0,2.308,0,len+.56,.088,.813);
  for(let i=0;i<=n;i++){
   const u=(i-.5*n)*pitch;
   slab(sand,K.stone,u,.103,0,.233,2.032,.441);
   slab(lip,K.stone,u,.082,0,.269,.31,.492);
   slab(trim,K.stone,u,2.062,.266,.323,.08,.054);
   if(i===n)break;
   const a=u+pitch*.5,w=pitch-.29;
   slab(trim,K.frame,a,.788,0,w+.069,1.33,.232);
   slab(0xaba593,K.metal,a,.833,.123,w,1.227,.044);
   const end=dz===1&&i===n-1;
   slab(end?0xeac6b5:0xe0d8c5,K.plain,a,.89,.156,w-.11,1.113,.028);
   for(const d of both)slab(trim,K.frame,a+d*.627,2.142,.325,.39,.071,.027);
   if(end){
    paper(0xc88e76,a,1.034,w-.111,.062);
    paper(0xb87761,a,1.876,w-.111,.037);
    paper(0x9d5142,a,1.706,.536,.102);
    for(const d of both)paper(0xd9a28d,a+d*1.527,1.116,.179,.716);
    s.sign('强国先强农  农大作先锋',x+a,1.473,z+.194,2.742,.276,'s','#662c24','serif');
    s.sign('中国农业大学',x+a,1.186,z+.194,.87,.142,'s','#81483e','serif');
    continue
   }
   paper(0x9f4338,a,1.836,w-.116,i===0?.059:.16);
   const count=i%3===0?3:5;
   for(let j=0;j<count;j++){
    const width=(w-.186)/count,b=a+width*(j-(count-1)*.5);
    const c=[0xad6d59,0x90856d,0x728786,0x916356,0xb89968][(j+i*3)%5];
    paper(c,b,1.686,width*.86,.037);
    const img=(j+i)%3!==2;
    if(img)paper(c,b,1.319,width*.757,.31);
    for(let k=0;k<(img?3:6);k++)
     paper(0xb0a692,b,1.012+k*.103,width*(k%3===0?.617:.842),.024)
   }
  }
  block(x,z,dx?.53:len+.26,dx?len+.26:.53,.27)
 }
 // Extend only the pedestrian strips. Both original kerbs stay exposed.
 for(const [l,r,b] of [[-228.59,-223.433,297.31],[-213.268,-210.72,301.42]]){
  flat(0xb3a796,K.pave,(l+r)*.5,.023,(b+275.75)*.5,r-l,b-275.75);
  pad(l,275.77,r,b)
 }
 const west=-227.447,east=-211.402;
 run(-235.672,298.805,0,1,4,3.739);
 run(west,287.846,1,0,5,4.103);
 run(east,287.846,-1,0,5,4.103);
 // Keep the existing trees on the walk side of the two rows of cases.
 for(const p of api.plants){
  const x=SX(p[0]),z=SZ(p[1]);
  if(z<275.8||z>296||Math.min(Math.abs(x-west),Math.abs(x-east))>2)continue;
  const u=x< -218?-224.105:-213.005;
  p[0]=DX(u);p[2]=15.226+.666*Math.sin(z);p[3]=3.27;p[4]=6;
  block(u,z,.502,.502,.203);
  pit(s,u,z,.023)
 }
 for(const u of [-224.105,-213.005]){
  s.tree(u,296.62,14.154,3.17,6);
  pit(s,u,296.62,.023)
 }
 bannerLamp(s,api,-212.498,301.758,true);
 bannerLamp(s,api,-232.649,302.06)
}

function gardenLamp({box,K,block},api,x,z){
 const metal=0x918e81;
 box(trim,K.metal,x,.023,z,.457,.388,.387);
 for(const d of both){
  box(metal,K.metal,x+d*.146,.212,z,.097,5.858,.161);
  box(metal,K.metal,x,.212,z+d*.133,.095,5.853,.093);
  box(metal,K.metal,x+d*.451,5.586,z,.915,.057,.064);
  box(0x575852,K.frame,x+d*.82,5.074,z,.172,.514,.171);
  box(0xf2e5ba,K.light,x+d*.82,5.061,z,.152,.081,.153)
 }
 for(const i of [-3,-2,-1,0,1,2,3]){
  const span=i%3===0?.071:.047;
  box(metal,K.metal,x+.278*i,6.021,z,span,.089,1.735);
  box(metal,K.metal,x,6.044,z+.278*i,1.732,.07,span)
 }
 block(x,z,.471,.404,.25);
 api.info.push([DX(x),5.052,DZ(z),.778])
}

// Small warm-season flowers share the existing ground-cover visibility rule.
// Each clump grows from the soil to a tilted whorl, with lighter outer petals.
export function flowers({quad,K},x,z,r,y,n,gold=false){
 const rand=series(Math.round(7537*x+31*z));
 for(let i=0;i<n;i++){
  const a=i*2.39996,t=r*Math.sqrt((i+.5)/n);
  const u=x+Math.cos(a)*t,v=z+Math.sin(a)*t;
  const h=y+rand(.022,.149)-.12*(t/r)**2;
  const pt=(j,d,b)=>[u+d*Math.cos(a+j),h+b,v+d*Math.sin(a+j)];
  const root=pt(0,.024,-.562),centre=pt(0,0,0);
  for(let j=0;j<4;j++){
   const b=j*1.571,off=rand(.121,.284);
   quad([0x657738,0x93a345,0x596b2c,0x83934a][j],K.plain,
    root,pt(b+.48,.112,-.211),pt(b,off,rand(-.172,-.048)),pt(b-.33,.096,-.283))
  }
  quad(0x566831,K.plain,root,pt(1,.034,-.34),centre);
  const w=gold?rand(.046,.071):rand(.06,.098),lean=rand(-.054,.057);
  const palette=gold?[0xe6b755,0xffe1a1,0xe8ba67]:[0xaf241e,0xe34432,0xc83120];
  for(let j=0;j<5;j++){
   const b=-j*1.25664,dy=.022+lean*Math.cos(b);
   quad(palette[(i+j)%3],K.plain,centre,pt(b+.762,w*.59,dy*.33),
    pt(b,w,dy+rand(-.01,.03)),pt(b-.762,w*.59,dy*.42))
  }
 }
}

export function northGarden(s,api){
 const {box,block,K,tree}=s;
 s.group('主楼北侧石花带与方格灯');
 const strips=[[-277.91,-268.318,.546],[-268.318,-235.56,.23],[-212.52,-201.47,.23]];
 const z=316.942;
 for(const [a,b,h] of strips){
  const x=(a+b)*.5,w=b-a,d=3.401;
  box(0xa59d8b,K.stone,x,-.062,z,w,h+.057,d);
  box(lip,K.stone,x,h-.044,z,w+.024,.094,d+.054);
  box(0x605943,K.plain,x,h+.042,z,w-.352,.042,d-.362);
  box(0x777b48,K.grass,x,h+.079,z,w-.479,.065,d-.499);
  block(x,z,w+.04,d+.064,.158)
 }
 for(const a of [-234.567,-213.587])gardenLamp(s,api,a,315.543);
 tree(-284.64,z,6.7,2.22,4);
 pit(s,-284.64,z,.026);
 api.group('08 绿地/地被细节 · 二教对面主楼花带',false);
 for(const [a,b,h] of strips){
  for(let i=0;i<Math.floor((b-a)/.887);i++){
   const x=a+.604+i*.887;
   for(let j=-1;j<=1;j++)flowers(s,x,z+.862*j,.497,h+.485,6,j<0||x< -254)
  }
 }
}
