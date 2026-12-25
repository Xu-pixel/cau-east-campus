import {DX,DZ,SZ} from './survey.mjs';
import {siteTools} from './siteTools.mjs';
import {teachingYard} from './neBoundaryCourt.mjs';

const both=[-1,1],ivory=0xe1d9c8,dark=0x36403f,alloy=0x8e9999;

// The two south-facing balcony rows are already built in streetDetail.
// Stop at the closed lobby door. Extend both the walking mask and the
// paving only to the existing pavement, with raised beds on either side.
function porch(api,s,num,x,south,lane){
 const {K,group,box,flat,sign,block,pad,post,glow}=s;
 const z=SZ(south)+1.445,edge=lane-3.015;
 group(num+' 号楼 · 入口与树池');
 const wall=(c,k,u,h,v,w,t,d)=>box(c,k,x+u,h,z+v,w,t,d);
 const leaf=(c,k,u,h,v,w,t)=>wall(c,k,u,h,v,w,t,.038);
 const front=0x756958;
 wall(0xaea38d,K.granite,0,-.196,-.74,5.38,3.381,1.58);
 wall(dark,K.frame,0,-.089,.074,3.232,3.079,.126);
 for(const j of both){
  leaf(0x425960,K.glass,.754*j,.047,.15,1.429,2.236);
  leaf(0xa5b6ad,K.glass,.754*j,2.358,.15,1.429,.477);
  leaf(0x65776e,K.metal,.748*j,.243,.189,1.46,.183);
  leaf(alloy,K.metal,.748*j,1.087,.189,1.46,.078);
  wall(ivory,K.stone,j*2.396,-.19,.056,.378,3.178,.486);
  wall(alloy,K.steel,j*.17,.758,.252,.048,.613,.068);
  wall(0x50544e,K.metal,j*2.398,2.303,.351,.19,.375,.122);
  leaf(0xfff1d5,K.lantern,j*2.398,2.356,.424,.099,.27)
 }
 wall(front,K.stone,0,2.951,.387,5.77,.181,2.56);
 wall(0x304a43,K.metal,0,3.128,.387,5.838,.532,2.615);
 wall(0xcac6b9,K.zinc,0,3.651,.363,6.003,.093,2.737);
 for(let i=-2;i<=2;i++)wall(0xf8edd2,K.light,i*.759,2.923,.916,.508,.042,.111);
 sign(num+'号楼',x,3.386,z+1.718,1.559,.412,'s','#fff5d5','lit');
 wall(0x455154,K.frame,1.858,1.27,.105,.25,.426,.092);
 leaf(0x96c9bf,K.light,1.858,1.537,.17,.179,.101);
 block(x,z-.562,5.417,1.716,.67);
 glow(x,z+1.42,6.9,5.8,.59);
 pad(x-2.305,z+.354,x+2.305,edge+.609);
 const length=edge-z,middle=(edge+z)/2;
 flat(0x9f9f98,K.pave,x,.015,middle,4.764,length);
 flat(0x847e75,K.granite,x,.027,z+.836,4.676,1.111);
 for(const j of both){
  box(0xb9b2a1,K.granite,x+2.407*j,-.186,middle,.153,.263,length);
  box(0x939188,K.granite,x+2.558*j,-.182,middle,.179,.212,length);
  for(let i=0;i<2;i++){
   const u=x+j*(4.741+i*8.848),v=middle-.472+i*.416;
   box(0x817b68,K.stone,u,-.219,v,3.687,.43,1.953);
   box(0x7b7155,K.litter,u,.21,v,3.417,.031,1.694);
   block(u,v,3.694,1.961,.236);
   for(const t of both)box(0x455d38,K.hedge,u+t*1.048,.223,v,.998,.422,.878);
   api.tree(DX(u),DZ(v),6.31+i*.726,2.15+i*.463,i?2:0);
   post(0xded7c8,K.trunk,u,.231,v,.137,.961,8,.107)
  }
 }
 const u=x+2.86,v=edge-1.71;
 post(dark,K.metal,u,-.172,v,.122,.538,8,.081);
 post(alloy,K.metal,u,.365,v,.072,3.582,8,.054);
 post(0x555d5a,K.metal,u,3.924,v,.364,.079,10,.271);
 post(0xf6ebcf,K.lantern,u,3.783,v,.167,.141,10,.304);
 block(u,v,.25,.25,.27);glow(u,v,5.4,5.4,.54);
 // A glazed community case has separately coloured sheets. No invented
 // body text, contact details or residents' identities are drawn.
 const A=x-4.86,B=edge-1.79;
 for(const j of both)box(dark,K.metal,A+1.302*j,-.196,B,.092,2.315,.091);
 box(0xacb0a4,K.metal,A,.76,B,2.721,1.308,.118);
 box(0x3c6356,K.frame,A,.819,B+.065,2.614,1.191,.043);
 for(let i=0;i<5;i++){
  const a=A+(i-2)*.482;
  box(i%2?0xe8ddbc:0xe6e3dc,K.plain,a,1.029,B+.096,.384,.693,.022);
  box(i%2?0x89675a:0x607b84,K.plain,a,1.593,B+.113,.304,.05,.018);
  for(let q=0;q<3;q++)box(0x9b9a90,K.plain,a,1.397-.065*q,B+.11,.24+.039*q,.016,.015)
 }
 box(0x356153,K.metal,A,2.101,B,2.954,.114,.493);
 block(A,B,2.73,.218,.14)
}

function cycleBay(api,s,parkedCycle){
 const {K,box,block,group,quad,flat}=s;
 group('42 号楼 · 车棚和停放架');
 const x=-67.84,z=-230.88;
 flat(0x978f81,K.pave,x,.015,z,8.07,3.729);
 for(const u of [-3.695,0,3.695]){
  for(const v of both)box(dark,K.metal,x+u,-.183,z+v*1.36,.095,2.588,.095);
  box(alloy,K.metal,x+u,2.334,z,.096,.093,3.156)
 }
 for(const j of both)box(dark,K.metal,x,2.319,z+j*1.436,7.842,.102,.141);
 const p=(i,u)=>[x+u,2.395+.452*Math.sin(i*Math.PI/10),z-1.65*Math.cos(i*Math.PI/10)];
 for(let i=0;i<10;i++){
  const a=p(i,-4.063),b=p(i+1,-4.063),c=p(i+1,4.063),d=p(i,4.063);
  quad(0x40647a,K.fabric,a,b,c,d);quad(0x344654,K.fabric,d,c,b,a)
 }
 block(x,z,7.611,2.919,.362);
 const paints=[0x334047,0x737978,0xb36648,0x475f8d,0xa4ada5,0x555e67];
 for(const [j,tint] of paints.entries()){
  parkedCycle(api,x-2.943+j*1.095,z+.136*Math.sin(2.6*j),-9+4*j,.017,tint)
 }
}

export function northeastStreets(api,layout,parkedCycle){
 const s=siteTools(api,layout,'东北街巷');
 porch(api,s,41,-142.21,-226.278,-222.32);
 porch(api,s,42,-46.8,-216.98,-223.35);
 cycleBay(api,s,parkedCycle);
 // A few small clusters between the existing angled rows, outside
 // public lanes. Style 2 uses the lighter, distant winter branch set.
 s.group('北区入口 · 树带和低矮砖边');
 for(const [x,z] of [[-144.72,-337.31],[-167.7,-336.81],[-189.21,-331.75],
  [-93.61,-344.97],[-77.35,-337.44],[-69.64,-357.21],[-118.8,-412.62],
  [-138.71,-442.25],[-166.5,-485.62],[-252.34,-538.62],[-249.51,-599.51]]){
  api.tree(DX(x),DZ(z),8.14+1.17*Math.cos(z),2.71+.27*Math.sin(x),2);
  s.box(0x8b7860,s.K.brick,x,-.219,z,3.57,.432,2.245);
  s.box(0x58663b,s.K.hedge,x,.196,z,3.317,.439,1.996);
  s.block(x,z,3.57,2.245,.225)
 }
 teachingYard(api,s)
}

// The five existing river-facing towers share the local block coordinates
// used in grounds and northernYard. Add depth to the lit silhouettes seen
// in the first walk, without moving the footprint or adding destinations.
export function riverBalconies(api,x,z,h){
 const {K,box,face}=api;
 const levels=Math.round(h/3.1),storey=h/levels;
 for(const side of [0,1]){
  const p=(u,y,v)=>side?[x-8-v,y,z+u]:[x+u,y,z+12+v];
  const relief=(c,k,u,y,v,w,H,d)=>box(c,k,...p(u,y,v),side?d:w,H,side?w:d);
  function pane(c,k,u,y,v,w,H){
   face(c,k,p(u-w/2,y,v),p(u+w/2,y,v),p(u+w/2,y+H,v),p(u-w/2,y+H,v))
  }
  const offset=side?3.298:3.761,span=side?3.744:4.65;
  for(const dir of both){
   const u=dir*offset;
   relief(0x6a6964,K.panel,u,.18,.219,span,h-.598,.48);
   for(let j=0;j<levels;j++){
    const y=j*storey,tint=(j*7+x+dir+side*9)%11;
    pane(0x414b50,K.frame,u,y+.316,.482,span-.16,storey-.441);
    for(const q of both){
     const on=tint===(q>0?3:1)||tint===9;
     pane(on?0xddd9bb:0x4d616b,on?K.lit:K.window,u+q*span*.223,y+.57,.51,span*.428,storey-.819)
    }
    relief(0xbfb8a8,K.stone,u,y+.231,.422,span+.084,.18,.356);
    pane(0x818785,K.metal,u,y+storey*.72,.528,span-.184,.067)
   }
   for(const t of both)relief(0xd0c5b0,K.stone,u+t*(span*.5-.071),.037,.499,.134,h-.213,.202)
  }
  relief(0xa59c88,K.stone,0,h-.122,.335,2*offset+span+.197,.387,.886);
  relief(0xffefdb,K.lantern,0,h+.195,.784,2*offset+span+.273,.156,.12)
 }
}
