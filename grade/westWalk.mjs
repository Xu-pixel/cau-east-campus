// Gym west frontage → arcade → cross street → forecourt → lodge → street portal.
// All coordinates are metres in the existing campus survey (+x east, +z south).
// Street furniture and lighting are estimated from a winter evening walk.
import {westBays} from './westRoute.mjs';
import {addProps} from './props.mjs';
import {streetFronts} from './westFronts.mjs';
import {siteTools} from './siteTools.mjs';
import {gymTurn,treePit,streetLight,curbRamp,crossing,fence} from './westStreet.mjs';
import {arcade,forecourt,lodge,portal} from './westBuildings.mjs';

const centre=122.1;
const north=[[-485.53,-410.78],[-402.82,-356.64],[-348.76,-277.94],[-270.06,-223.29],[-213.41,-155.9],[-124.52,-72.49]];
const south=[[-484.31,-431.39],[-424.61,-412.16],[-370.91,-361.42],[-352.38,-223.29],[-213.41,-72.49]];
const inside=(spans,x,r=0)=>spans.some(([a,b])=>x>=a+r&&x<=b-r);
const near=(x,x0,step,d)=>Math.abs(x-x0-Math.round((x-x0)/step)*step)<d;
// Move the two lamps that fall inside branch roads to their near corners.
const lampAt=i=>({8:-211.61,16:-362.39,18:-395.23}[i]??-75.25-17.65*i);
const treeAt=i=>-73.1-7.35*i;

function sidewalks(s,api){
 const {flat,box,block,pad,K}=s;
 // Preserve all the north/south streets, including the smaller ones. Do
 // not pave across their road surface or place fences through junctions.
 // One connected walkable ribbon crosses each branch. The actual surface
 // remains the existing lowered road mesh in the gaps between paving panels.
 pad(-486.22,114.42,-72.49,118.056);
 pad(-485.44,126.18,-72.49,129.91);
 for(const [dir,spans] of [[-1,north],[1,south]]){
  const n=dir<0?114.42:126.18,b=dir<0?118.056:129.91,z=(n+b)/2;
  for(const [a,u] of spans){
   flat(dir<0?0xb1afa7:0xb7b3a7,K.pave,(a+u)/2,.022,z,u-a,b-n);
   flat(0xaba698,K.stone,(a+u)/2,.028,centre+dir*4.219,u-a,.232);
   // A low return at the lawn, with joints cut back from the curb.
   box(0x999688,K.frame,(a+u)/2,-.143,dir<0?n:b,u-a,.164,.074);
   for(let t=a+1.96;t<u-.1;t+=1.96)flat(0x8b897e,K.plain,t,.026,z,.017,b-n-.43)
  }
 }
 for(const [a,b] of [[-345.7,-278.19],[-269.91,-226.27]])fence(s,a,b,114.31,1.052);
 for(const [a,b] of [[-344.91,-315.15],[-309.64,-277.82],[-270.63,-228.31]]){
  for(let u=a;u<b;u+=3.3){
   const w=Math.min(3.3,b-u);
   box(api.pick([0x4f653c,0x475f3d,0x526b42]),K.hedge,u+w/2,-.032,129.71,w,api.R(.81,1.38),.92)
  }
  block((a+b)/2,129.71,b-a,.92,.2)
 }
 for(const dir of [-1,1]){
  const spans=dir<0?[[-210,-154.02],[-126,-73]]:[[-210,-73]];
  for(const [a,b] of spans)flat(0xc68e38,K.paint,(a+b)/2,-.112,centre+dir*3.881,b-a,.094)
 }
 // A short red and white rail on the curb beyond the arcade.
 const x=-154.8,z=118.39,n=15,gap=2.26;
 for(let j=0;j<=n;j++){
  const u=x-j*gap;
  box(0xe3ddcc,K.stone,u,-.125,z,.425,.375,.345);
  box(0x9b4435,K.plain,u,.25,z,.293,.076,.267);
  box(0xe3ddcc,K.plain,u,.326,z,.245,.193,.225);
  if(j<n)box(0xdad9ce,K.metal,u-gap/2,.374,z,gap,.065,.064)
 }
 block(x-n*gap/2,z,n*gap+.4,.345,.2)
}

function rows(s,api){
 // Each tree pit takes a curb bay, never the pedestrian strip behind it.
 // The lodge has its own downlights instead of a pole through the roof.
 for(let j=0;j<24;j++)if(j!==20)streetLight(s,api,lampAt(j));
 for(let i=0;i<56;i++){
  const x=treeAt(i);
  if(i%8===0)api.group('09 小品/西路 · 树池 '+(i/8+1));
  if(inside(north,x,.76)&&x> -479.28&&Math.abs(x+224.66)>1.53)
   treePit(s,api,x,117.49,(x< -223&&x> -415)||i%5===2);
  if(inside(south,x,.76)&&x> -468.31&&Math.abs(x+225.35)>1.58)
   treePit(s,api,x,128.67,x> -354||i%3===0)
 }
}

function cycleBays(s,api){
 const {R,rnd}=api;
 for(const dir of [-1,1]){
  const edge=centre+dir*4;
  for(let i=0;i<92;i++){
   const x=-75.3-i*1.163;
   if(i%23===0)api.group('09 小品/西路 · '+(dir===1?'南':'北')+'侧车带 '+(i/23+1));
   if(dir<0&&x< -165||!inside(dir<0?north:south,x,.55))continue;
   if(Math.abs(x+84)<1.47||Math.abs(x+161)<3.5||Math.abs(x+115)<2.05||rnd()<.134)continue;
   if(near(x,treeAt(0),7.35,.86)||dir>0&&near(x,lampAt(0),17.65,.65))continue;
   const z=edge+dir*(dir<0?1.062:1.457);
   s.cycle(x,z+R(-.074,.074),.026,rnd()<.24?(dir===1?1:3):(dir===1?3:1),rnd()<.56);
   if(i<40||i%3!==2)curbRamp(s,x,edge,dir)
  }
 }
}

function carBays(s,api){
 const paint=[0x3c4851,0xc0c8c6,0xf4f3ed,0x353942,0x3b4548,0xe5ebea];
 for(const [i,x] of westBays.entries()){
  const z=119.29+api.R(-.091,.094);
  s.sedan(x,z,-.121,i%3===2?0:2,api.pick(paint),false,1,api.R(-.027,.027));
  for(const t of [-1,1]){
   s.flat(0xddd8c3,s.K.plain,x+t*3.46,-.11,120.033,.078,.65);
   s.flat(0xddd8c3,s.K.plain,x+t*3.19,-.11,120.348,.61,.079)
  }
 }
}

export function westWalk(api,plan){
 const metric=siteTools(api,plan,'西路');
 // Build the tyre circles, car bodies and collision boxes in the same units.
 // Even within one bay the old block-to-survey scale can jump from 0.74 to 2.13.
 const fleet=addProps({...api,...metric,face:metric.quad,
  tube:(c,k,a,b,r,t,n,cap)=>api.tube(c,k,a,b,r,t,n,cap,metric.quad)
 },{fleetOnly:true});
 const s={...metric,...fleet};
 api.group('09 小品/西路 · 体育馆路口');
 gymTurn(s,api);
 api.group('09 小品/西路 · 人行道与分隔带');
 sidewalks(s,api);
 api.group('09 小品/西路 · 路灯');
 rows(s,api);
 cycleBays(s,api);
 api.group('09 小品/西路 · 中段十字路口');
 crossing(s);
 carBays(s,api);
 arcade(s,api,plan);
 forecourt(s,api);
 lodge(s,api,plan);
 portal(s,api,plan);
 streetFronts(s,api)
}
