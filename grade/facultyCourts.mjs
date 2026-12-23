// West approach to the two teaching courtyards. The double columns, disc
// and planting are placed from the walk, rather than measured dimensions.
import {siteTools} from './siteTools.mjs';
import {monument} from './facultyPlan.mjs';
import {series,weepingPagoda} from './treeForms.mjs';
import {lamp} from './lanes.mjs';
import {engineeringCourt} from './engineeringCourt.mjs';

const {sin,cos,PI}=Math;
const limestone=0xdbcdb3,granite=0xb7a88e,steel=0xb5bcb8,dark=0x353633;

function campusSculpture(s){
 const {group,box,post,rod,quad,block,K}=s;
 const [x,z]=monument;
 group('三教西庭 · 花岗岩双柱与银球');
 block(x,z,4.71,5.63,.81);
 for(const [w,h,y,c] of [[5.14,.081,.042,0xb2ada1],[4.76,.15,.121,0x8d897f],[4.32,.25,.269,0x383838],[3.79,.58,.514,0x212527]]){
  box(c,K.stone,x,y,z,w-.94,h,w);
  box(c,K.granite,x,y+h-.048,z,w-.9,.052,w+.04)
 }
 const A=(side,top)=>[x-(top?1.426:1.816),top?1.08:.52,z+side*1.886];
 quad(0x171d1f,K.granite,A(-1,0),A(1,0),A(1,1),A(-1,1));
 for(const side of [-1,1])quad(0x24272a,K.stone,A(side,0),A(side,1),[x-1.423,.52,z+side*1.886]);
 // Fine, restrained cuts on the sloping tablet. The inscription is not
 // legible in the source, so there is no guessed dedication or date.
 for(const [y,offset,n,size] of [[.96,-1.54,7,.04],[.787,-1.14,16,.097],[.64,.64,10,.042]]){
  const u=x-1.816+(y-.52)*.39/.56-.016;
  for(let i=0;i<n;i++)box(0xb7a376,K.metal,u,y,z+offset+i*size*1.42,.024,size*.64,size*.77)
 }
 const rings=[[-1,6.871],[1,7.42]];
 for(const [side,h] of rings){
  const v=z+side*1.06;
  post(granite,K.stone,x,1.09,v,.445,h-1.09,24);
  post(0xb9a88a,K.stone,x,h-.032,v,.447,.054,24);
  // Grain motif carved around the lower drums, using two mirrored arcs.
  for(let row=0;row<3;row++){
   const y=1.73+row*.708;
   for(let j=0;j<9;j++){
    const point=(i,lift)=>[x+.448*cos((j+i)*PI*2/9),y+lift,v+.448*sin((j+i)*PI*2/9)];
    for(let k=0;k<4;k++){
     const t=k/4;
     for(const dir of [-1,1]){
      const leaf=u=>point(u,.068*u+dir*.066*sin(PI*u));
      rod(0x796b57,K.frame,leaf(t),leaf(t+.25),.012,.012,4)
     }
    }
    rod(0x857862,K.frame,point(.991,.112),point(.991,.475),.011,.011,4)
   }
  }
  for(const y of [1.51,3.63])post(0x857963,K.stone,x,y,v,.45,.023,24);
  box(0x92826d,K.stone,x+.161,1.09,z+side*.535,.375,3.25,.524)
 }
 box(0x877760,K.granite,x+.195,1.09,z,.36,3.02,.67);
 for(const [i,c] of [0x4a8284,0xc2a256,0xb47857].entries()){
  const v=z+(i-1)*.15;
  rod(c,K.gymBadge,[x-.032,1.08,v],[x-.032,4.39,v],.039,.039,8);
  rod(c,K.gymBadge,[x+.048,6.32,v],[x+.048,7.09-i*.079,v],.031,.031,8)
 }
 for(const y of [4.164,5.974]){
  box(0x827865,K.metal,x,y,z,.464,.246,1.893);
  box(0xd4c3a3,K.stone,x,y+.213,z,.47,.059,1.94)
 }
 for(const side of [-1,1])rod(0x777c72,K.metal,[x,5.15,z+side*.54],[x,5.15,z+side*.769],.076,.076,10);
 rod(0x818573,K.metal,[x,4.28,z],[x,6.04,z],.044);
 sphere(s,x-.026,5.172,z,.59);
 for(const side of [-1,1]){
  const w=2.26,d=2.75;
  for(let i=-2;i<=2;i++){
   const u=x+side*w,v=z+i*d/2;
   post(0x8a8677,K.metal,u,.038,v,.077,.083,10);
   post(steel,K.steel,u,.038,v,.046,.41,10);
   post(0xaeab9f,K.steel,u,.432,v,.069,.091,10,.018);
   if(i<2)post(steel,K.steel,x+i*w/2,.047,z+side*d,.043,.389,9)
  }
  for(const y of [.138,.377]){
   rod(steel,K.steel,[x+side*w,y,z-d],[x+side*w,y,z+d],.032,.032,7);
   rod(steel,K.steel,[x-w,y,z+side*d],[x+w,y,z+side*d],.032,.032,7)
  }
  s.glow(x-.67,z+side,3.75,3.81,.49)
 }
}
function sphere(s,x,y,z,r){
 const {sin,cos,PI}=Math;
 const at=(i,j)=>{
  const a=i*PI/18-PI/2,t=j*PI/16;
  return [x+cos(a)*cos(t)*r,y+sin(a)*r,z+cos(a)*sin(t)*r]
 };
 for(let i=0;i<18;i++)for(let j=0;j<32;j++){
  const a=at(i,j),b=at(i+1,j),c=at(i+1,j+1),d=at(i,j+1);
  const k=s.K.gymBadge,color=i<7?0x837b65:i<10?0x69786c:0xa5b6bd;
  if(i===0)s.quad(color,k,a,b,c);
  else if(i===17)s.quad(color,k,a,b,d);
  else s.quad(color,k,a,b,c,d)
 }
}

function westCourt(s){
 const {K,group,flat,box,post,rod,block,pad}=s;
 group('三教西庭 · 路口与分格地砖',false);
 pad(-215.57,37.94,-192.24,61.88);
 flat(0xd8c6a7,K.pave,-204.59,.017,49.882,21.41,23.43);
 for(let j=-3;j<=3;j++){
  flat(0x88847a,K.strip,-204.71,.024,49.85+j*3.68,21.13,.233);
  flat(0x88847a,K.strip,-204.71+j*3.21,.027,49.85,.226,23.35)
 }
 for(let i=0;i<9;i++)flat(0xc8b89e,K.pave,-173.53,.006,47.831+i*.534,37.15,.506);
 for(let i=0;i<12;i++)flat(0x90867c,K.strip,-191.84+i*3.38,.013,49.88,.15,4.94);
 group('三教西庭 · 连廊石柱、双层檐口与筒灯');
 for(const sign of [-1,1]){
  const a=-194.21+sign*1.847;
  for(const [y,d,c] of [[3.742,.212,limestone],[4.016,.172,granite],[4.398,.195,limestone],[4.784,.088,0x988973]])
   box(c,K.stone,a,y,49.84,.165,d,24.687);
  for(const j of [0,1,4,5]){
   const v=38.02+j*4.719,u=-194.21+sign*1.451;
   for(let k=0;k<7;k++)box(0xd2c6b2,K.stone,u,k*.539+.063,v,.561,.523,.638);
   box(0xb8a994,K.stone,u,.003,v,.63,.226,.723);
   box(limestone,K.stone,u,3.608,v,.737,.281,.851);
   block(u,v,.567,.638)
  }
  for(let i=0;i<10;i++){
   const v=39.158+2.378*i;
   post(dark,K.frame,-194.21+sign*1.143,3.796,v,.121,.097,12);
   post(0xffe6bd,K.lantern,-194.21+sign*1.143,3.778,v,.095,.027,10)
  }
 }
 // Return of the low white classroom wing facing the plaza.
 box(0xe0d9cd,K.stone,-203.431,-.078,38.397,15.78,8.722,1.932);
 block(-203.431,38.397,15.78,1.932,1.12);
 box(0xf0eae0,K.stone,-203.431,8.617,38.48,16.193,.246,2.253);
 for(let j=0;j<2;j++)for(let i=0;i<3;i++){
  const u=-208.49+i*5.08,y=1.021+j*4.031;
  box(0x87867e,K.frame,u,y,39.409,4.491,2.52,.15);
  box(0x445662,j===1&&i===0?K.lit:K.window,u,y+.059,39.494,4.368,2.386,.03);
  for(let k=-3;k<=3;k++)box(steel,K.metal,u+k*.608,y+.045,39.531,.058,2.39,.063);
  box(steel,K.metal,u,y+1.799,39.532,4.45,.062,.061);
  box(0xb2a997,K.stone,u,y-.084,39.461,4.597,.101,.407)
 }
 for(const y of [8.98,9.62])rod(0x786a55,K.metal,[-211.14,y,39.22],[-195.84,y,39.22],.04);
 for(let i=0;i<=10;i++)post(0x82705a,K.metal,-211.14+i*1.53,8.81,39.22,.026,.861,6);
 for(let i=-3;i<=3;i++){
  const v=49.8+i*2.516;
  if(i===0)continue;
  const x=-214.211;
  post(0x3c3931,K.metal,x,.005,v,.095,.757,10);
  for(const y of [.378,.594])post(0xf1b537,K.paint,x,y,v,.097,.107,10);
  post(dark,K.frame,x,.005,v,.164,.09,10);
  block(x,v,.213,.213,.38)
 }
 campusSculpture(s)
}

function westLane(s,rand){
 const {tree,K,group,flat,box,pad,block,rod,post,sign}=s;
 group('三教西庭 · 林荫路和食院西门');
 // Continue the east footway round the corner, with an open crossing at
 // the court. Do not cover the lowered asphalt or the west portal streets.
 for(const [n,b] of [[7.21,37.99],[61.64,113.77]]){
  flat(0xbbb7aa,K.pave,-213.412,.021,(n+b)/2,2.667,b-n);
  pad(-215.46,n,-212.12,b);
  for(let v=n+.72;v<b;v+=1.512)flat(0xa8a29a,K.strip,-213.41,.027,v,2.606,.019)
 }
 flat(0xb6ae9e,K.pave,-211.121,.027,90.29,7.714,9.105);
 pad(-215.21,85.72,-207.39,94.99);
 for(const side of [-1,1]){
  const x=side<0?-223.36:-211.49;
  for(let i=0;i<10;i++){
   const z=10.3+i*10.86+side*1.37;
   if(side>0&&(z<39||z>39&&z<64||z>84&&z<101))continue;
   tree(x,z,rand(11.5,15.93),rand(3.635,4.36),i%2===0?0:6);
   post(0xc8c3ab,K.plaster,x,-.09,z,.199,1.448,9,.172)
  }
 }
 for(const [x,z] of [[-212.81,14.05],[-212.72,25.74],[-212.63,35.44]]){
  tree(x,z,rand(14.29,15.138),4.17,6);
  post(0xd5cdbb,K.plaster,x,-.04,z,.201,1.244,9,.185)
 }
 for(const z of [16.27,68.15,107.9])lamp(s,-212.56,z,-1.54,0,5.87);
 for(const z of [66.25,74.52,81,102.88,108.63]){
  const h=z===66.25?4.09:3.96;
  tree(-209.75,z,rand(9.5,13.63),3.32,0);
  box(0x79924b,K.grass,-209.366,-.062,z,4.774,.148,h+1.062);
  box(0x637640,K.hedge,-210.9,.079,z,1.36,.612,h);
  block(-210.9,z,1.36,h,.28)
 }
 // Wide western side entrance, split glazed doors, stone jambs and ramp.
 const z=90.29;
 box(0x8c4d3f,K.brick,-208.326,-.09,z,1.98,5.938,11.31);
 box(0x8c8476,K.stone,-209.382,.02,z,.286,4.129,9.628);
 box(0x343938,K.frame,-209.524,.483,z,.135,3.139,7.288);
 for(let i=-3;i<=3;i++){
  const v=z+i*1.007;
  box(0x305163,i===0?K.lit:K.glass,-209.631,.544,v,.051,2.965,.943);
  box(steel,K.metal,-209.672,.553,v-.471,.047,2.914,.051);
  if(Math.abs(i)<3)box(0xd5cfc3,K.metal,-209.72,1.51,v+.364,.066,.638,.046)
 }
 box(steel,K.metal,-209.665,2.86,z,.1,.052,7.3);
 for(let i=0;i<4;i++)box(granite,K.stone,-211.24+i*.451,.025,z,.455,.115*(1+i),7.003);
 box(limestone,K.stone,-209.736,4.02,z,2.664,.32,10.141);
 box(0xc4bdb1,K.stone,-209.344,4.39,z,.193,1.186,9.52);
 box(0x575451,K.frame,-209.49,4.559,z,.137,.841,6.53);
 sign('食品科学与营养工程学院',-209.588,4.986,z,5.484,.521,'w','#ecdfca');
 block(-209.42,z,4.36,10.647,.72);
 for(const [x,z] of [[-170.47,112.91],[-187.15,113.34],[-204.51,112.92],[-109.35,113.27],[-94.61,113.566]]){
  tree(x,z,rand(5.81,6.89),rand(2.741,3.37),weepingPagoda)
 }
 for(const a of [-182.73,-159.29,-120.55,-97.63]){
  for(let i=0;i<3;i++){
   const x=a+rand(-.9,.9),z=98.51+3.929*i;
   tree(x,z,rand(4.38,6.815),rand(1.85,2.613),i?7:4)
  }
 }
 // Small roadside disc, viewed from the east along the street.
 const u=-157.01,v=114.219;
 post(steel,K.metal,u,.03,v,.043,2.694,9);
 for(const [i,c] of [0x655f55,0xb03324,0xe9e3d0].entries()){
  const r=[.446,.428,.344][i],b=u+i*.032;
  rod(c,K.plain,[b,2.58,v],[b+.036,2.58,v],r,r,24,true)
 }
 sign('15',u+.108,2.585,v,.479,.452,'e','#20201c');
 block(u,v,.096,.096,.33);
 for(const [u,v] of [[-209.3,57.71],[-207.6,57.71],[-205.9,57.71],[-204.2,57.71]]){
  for(const side of [-1,1]){
   const a=u+side*.367;
   rod(0x848786,K.steel,[a,.014,v],[a,.72,v],.036);
   post(dark,K.frame,a,.021,v,.099,.042,7)
  }
  rod(0x848786,K.steel,[u-.37,.704,v],[u+.37,.704,v],.036);
  block(u,v,.799,.09,.24)
 }
}

export function facultyCourts(api,layout){
 const s=siteTools(api,layout,'食院与三教'),rand=series(39116);
 // Metric circular details keep their proportions across survey knots.
 s.rod=(c,k,a,b,r,t=r,n=6,cap=false)=>api.tube(c,k,a,b,r,t,n,cap,s.quad);
 api.planting(true);
 westLane(s,rand);
 westCourt(s);
 engineeringCourt(s,rand);
 api.planting(false)
}
