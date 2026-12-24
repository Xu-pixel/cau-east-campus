// Street corner looking north. The campus-side pavement continues
// over the zebra crossing. The distant blocks use estimated footprints.
// They have no named businesses, doors or map destinations.
import {DX,DZ} from './survey.mjs';
import {lamp} from './lanes.mjs';
import {parkedCycle} from './northernYard.mjs';

const pair=[-1,1];
function background(s,api,layout,x,z,w,d,n,seed){
 const {box,quad,block,K}=s;
 const h=n*3.13+1.683;
 const paint=[0xa48e7d,0x998d82,0x9f988d,0xb2afa4][seed%4];
 box(paint,K.stone,x,-.43,z,w,h+.43,d);
 box(0x74685d,K.stone,x,-.17,z,w+.29,1.882,d+.29);
 box(0xb2ae9f,K.stone,x,h,z,w+.644,.317,d+.644);
 box(0x818079,K.zinc,x+.84,h+.17,z+.943,w*.368,1.457,d*.467);
 block(x,z,w,d,.56);
 layout.buildings.push([DX(x-w/2),DZ(z-d/2),DX(x+w/2),DZ(z+d/2),3]);
 for(const alongX of [true,false]){
  const size=alongX?w:d,bays=Math.max(2,Math.floor(size/3.42));
  const f=alongX?1:x< -532?1:-1;
  const at=(u,v,y)=>alongX?[x+u,y,z+f*(d*.5+v)]:[x+f*(w*.5+v),y,z-u];
  const face=(c,k,u,v,y,a,b)=>{
   const one=f*a*.5;
   quad(c,k,at(u-one,v,y),at(u+one,v,y),at(u+one,v,y+b),at(u-one,v,y+b))
  };
  for(let j=0;j<n;j++){
   const y=2.132+j*3.13;
   face(0x938979,K.stone,0,.035,y-.172,size,.197);
   for(let i=0;i<bays;i++){
    const u=((i+.5)/bays-.5)*size,t=(i*89+j*47+seed*53+i*j)%19;
    const on=t<6,light=t%2?0xb4afa0:0xa18e74,a=i%3?1.927:1.534;
    face(on?light:0x4e5960,on?K.lit:K.window,u,.091,y,a,1.866);
    face(0x928b7f,K.frame,u,.125,y,.072,1.866);
    if(i%3===0)face(0xb4ae9e,K.stone,u,.157,y+.021,2.312,.547)
   }
  }
 }
}
function approach(s,api,layout){
 const {group,flat,box,tree,K,post}=s;
 group('石板房南路 · 对街楼群');
 for(const [i,b] of [
  [-478.37,-345.22,41.86,18.47,5],[-478.75,-380.19,39.4,17.16,7],
  [-465.62,-426.42,67.81,17.39,8],[-440.97,-329.68,28.16,17.16,4],
  [-554.61,-335.82,16.07,35.33,6],[-551,-391.74,13.86,49.78,9],
  [-555.11,-251.67,16.82,47.14,5],[-553.81,-196.82,17.41,42.82,8],
  [-554.64,-112.75,17.88,68.24,5],[-554.45,-21.11,16.98,82.45,7],
  [-554.89,57.43,16.42,47.83,6],[-554.98,117.84,17.04,52.88,6],
  [-555.51,183.96,16.85,42.34,7],[-555.77,238.16,16.66,42.53,6]
 ].entries())background(s,api,layout,...b,i);
 group('石板房南路 · 路口远侧和过街道',false);
 for(const [x,w,z,d] of [
  [-505.59,9.62,-364.52,112.59],[-544.75,3.02,-366.87,117.24],
  [-541.67,5.42,-94.14,375.67],[-541.67,5.42,231.12,181.92]
 ])flat(0x9a968d,K.pave,x,.014,z,w,d);
 // A receding median and dashed lane lines continue past the crossing.
 for(const f of pair)flat(0xc3a966,K.paint,-527+f*.876,-.043,-378.652,.135,138.75);
 for(let i=0;i<16;i++){
  const z=-312.75-8.42*i;
  box(0xaaa99a,K.stone,-527,-.184,z,1.44,.351,8.3);
  box(0x546847,K.hedge,-527,.154,z,1.271,.526,8.271);
  for(const f of pair)for(const a of [4.41,8.48,12.4])
   flat(0xdad7cd,K.paint,-527+f*a,-.046,z,.142,3.482)
 }
 for(let i=0;i<25;i++)flat(0xe7e4db,K.paint,-505.67,-.053,-282.013-i*1.064,4.016,.489);
 // Touch down on the paved side of the road. The tapered two ends meet
 // the kerb at grade. The carriageway beside the crossing stays closed.
 s.pad(-510.39,-420.78,-500.78,-308.23);
 s.pad(-507.62,-309.48,-503.72,-280.71);
 flat(0xb7aca0,K.pave,-505.67,-.061,-307.675,4.033,1.126);
 flat(0xb7aca0,K.pave,-505.67,-.062,-281.686,4.033,.257);
 flat(0xf5f3e9,K.paint,-496.4,-.05,-284.33,11.562,.166);
 for(const v of [-316.74,-342.99,-373.39,-407.67])lamp(s,-509.92,v,-3.16,0,8.71);
 group('路口 · 对街行道树与小路灯');
 for(let i=0;i<14;i++){
  const z=-313.51-i*7.793;
  for(const x of [-542.64,-508.677])tree(x+i%2*.23,z,9.44+i%4*.59,3.477+.211*(i%3),i%4===1?1:0)
 }
 for(let i=0;i<9;i++){
  const x=-500.47+i*8.414;
  tree(x,-311.22+(i%3)*.49,8.71+i%3,3.38,i%4===1?1:0);
  if(i%3===1)lamp(s,x+3.94,-309.05,0,2.649,7.528)
 }
 for(let i=0;i<47;i++){
  const z=-272.89+11.75*i;
  if(z>88&&z<147)continue;
  tree(-542.31+(i%3)*.42,z,8.68+1.21*(i%4),3.412+.138*(i%5),i%3?6:1);
  if(i%3===0)lamp(s,-539.46,z+3.415,2.882,0,8.14)
 }
 // Opposing traffic lights. Keep the eastern campus-side sign unobscured.
 const x=-541.66,z=-309.51;
 post(0x717978,K.metal,x,-.187,z,.11,6.313,8,.076);
 box(0x818687,K.metal,x+5.45,5.945,z,11.05,.102,.161);
 for(const u of [x+6.612,x+10.179]){
  box(0x3b4443,K.frame,u,5.336,z,1.229,.55,.383);
  for(let j=-1;j<=1;j++)s.rod(j===-1?0xad2c23:0x353e38,j===-1?K.lantern:K.plain,
   [u+j*.348,5.625,z+.17],[u+j*.348,5.625,z+.253],.125,.125,10,true)
 }
}
export function avenueCorner(s,api,layout){
 approach(s,api,layout);
 const {K,group,box,tree}=s;
 group('石板房南路 · 校园墙后松柏');
 for(let j=0;j<9;j++){
  const x=-493.78+j%3*3.73,z=-276.81+j*4.16;
  tree(x,z,8.837+(j%4)*1.27,3.117+j%3*.295,j%3?1:6)
 }
 for(let i=0;i<7;i++){
  const z=-277.75+i*5.312;
  box(0x4b6237,K.hedge,-499.24,-.183,z,1.704,1.238,5.073)
 }
 group('行道树下 · 自行车与停车架');
 for(const [v,n] of [[-265.38,7],[-251.216,5],[-146.62,6],[82.252,5],[157.828,6]]){
  for(let j=0;j<n;j++){
   if((n+j)%4===1)continue;
   const paint=[0xd5b255,0x6a998e,0x8daabc,0xd2aa44,0x598baf][(j+n)%5];
   parkedCycle(api,-502.819+.134*(j%2),v+(j-(n-1)/2)*.612,87+(j%3)*3,.066,paint)
  }
 }
}
