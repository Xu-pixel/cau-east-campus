// Details on the four existing north elevations along the lane. Widths are
// derived from the same blocks as grounds.mjs. Avoid new doors or map pins
// on elevations where the evening footage does not identify an entrance.
import {bollard} from './westStreet.mjs';
import {SX,SZ} from './survey.mjs';

function facade(s,api,l,r,levels,paint,bays,narrow=false){
 const {box,quad,K}=s,f=SZ(116),left=SX(l),right=SX(r),span=right-left;
 const x=(left+right)/2,w=(span-1.18)/bays,h=levels*3.1;
 // Share the original block's level datum so the long cornice stays level.
 api.group('25 校园/单栋@'+SX((l+r)/2)+','+SZ(levels===3?124:127));
 box(paint,narrow?K.brick:K.stone,x,-.23,f-.042,span+.028,h+.263,.133);
 box(0x948f82,K.stone,x,-.25,f-.096,span+.104,.819,.174);
 box(0xbfb7a6,K.stone,x,h-.222,f-.104,span+.151,.278,.243);
 box(0x696661,K.metal,x,h-.287,f-.114,span+.15,.081,.186);
 const panel=(c,k,u,v,d,b,t)=>{
  const lo=u-b/2,hi=u+b/2;
  quad(c,k,[hi,v,d],[lo,v,d],[lo,v+t,d],[hi,v+t,d])
 };
 for(let j=0;j<levels;j++){
  const y=.852+3.1*j;
  box(0xb9b2a5,K.stone,x,y+1.981,f-.112,span+.05,.107,.156);
  for(let i=0;i<bays;i++){
   const u=left+.59+(i+.5)*w,b=Math.min(2.434,w*(narrow?.62:.67));
   const on=(i*17+j*5+levels)%13===1;
   panel(0x42494a,K.frame,u,y-.072,f-.127,b+.145,1.99);
   panel(on?0xc9b493:0x384b59,on?K.lit:K.glass,u,y,f-.145,b,1.85);
   for(const d of [-1,1])box(0x777b78,K.metal,u+d*b*.164,y,f-.172,.044,1.85,.037);
   box(0x89918f,K.metal,u,y+1.327,f-.174,b,.047,.054);
   box(0xa9a496,K.stone,u,y-.103,f-.176,b+.19,.097,.222);
   if(!i||i===bays-1||i%5===0)box(0xa69a87,K.stone,u+(i===bays-1?1:-1)*w*.484,y-.296,f-.123,.183,2.974,.177);
   // Vary the window shade rather than repeating the same lit square.
   if((i*5+j*3)%7===0)panel(0x777f82,K.frame,u,y+1.093,f-.156,b,.754)
  }
 }
 s.block(x,f-.101,span,.205,.14)
}

// Keep end walls visible across branch roads in character with the long
// facades. The more distant blocks have shallower reveals and sparser lights.
function returnWalls(s,l,n,r,b,levels,c,front=false){
 const {K,box}=s,x0=SX(l),x1=SX(r),z0=SZ(n),z1=SZ(b);
 const h=levels*3.1;
 function wall(x,z,length,dir,count){
  const side=dir!==0,d=side?dir:1,w=length/count;
  const strip=(u,y,offset,span,height,thickness,paint,k)=>{
   const a=side?x+offset*d:x+u,v=side?z+u:z+offset;
   box(paint,k,a,y,v,side?thickness:span,height,side?span:thickness)
  };
  strip(0,-.17,.045,length+.013,h+.184,.109,c,K.stone);
  strip(0,-.213,.104,length+.044,.74,.128,0x8e8575,K.stone);
  for(let j=0;j<levels;j++){
   const y=.874+j*3.1;
   strip(0,y+1.956,.132,length+.085,.137,.184,0xc1b8aa,K.stone);
   for(let i=0;i<count;i++){
    const t=(i+.5)*w-length/2,W=Math.min(w*.57,2.03);
    if(!side&&Math.abs(t)<3.21&&j===0)continue;
    const lit=(i*11+j*7+r)%9===0;
    strip(t,y,.125,W+.108,1.932,.075,0x485058,K.frame);
    strip(t,y+.066,.171,W,1.794,.044,lit?0x998068:0x374e59,lit?K.lit:K.glass);
    strip(t,y+.052,.209,.06,1.825,.048,0x828788,K.metal);
    strip(t,y+1.345,.214,W,.053,.051,0x858786,K.metal);
    strip(t,y-.089,.179,W+.192,.083,.249,0xb7ad9c,K.stone)
   }
  }
  strip(0,h-.203,.124,length+.084,.277,.198,0xc5bba8,K.stone)
 }
 wall(x0,(z0+z1)/2,z1-z0,-1,3);
 wall(x1,(z0+z1)/2,z1-z0,1,3);
 if(front){
  wall((x0+x1)/2,z1,x1-x0,0,Math.max(5,Math.round((x1-x0)/3.52)));
  // Preserve the exact surveyed door of the original mass.
  const u=SX((l+r)/2);
  box(0x475557,K.frame,u,-.12,z1+.189,5.91,3.25,.23);
  for(let j=-2;j<=2;j++){
   box(0x344753,K.glass,u+1.112*j,.22,z1+.323,1.039,2.72,.058);
   box(0xa49d8b,K.metal,u+1.112*j,2.342,z1+.37,1.107,.044,.048)
  }
  box(0xc3b9a8,K.stone,u,3.131,z1+.731,7.011,.351,1.898)
 }
}

// Low planted verges screen the empty rear yards. Breaks follow the streets
// and the existing building axes. No changes to the paths north of the lane.
function plantedEdge(s,api,x0,x1,z,hedge,h=8.32){
 const {K,box,block}=s,{pick,R}=api;
 if(hedge){
  const w=x1-x0,n=Math.ceil(w/3.24);
  for(let i=0;i<n;i++){
   const x=x0+(i+.5)*w/n;
   box(pick([0x425738,0x4b5f38,0x485d3e]),K.hedge,x,-.079,z,w/n+.008,R(.69,1.12),1.13)
  }
  block((x0+x1)/2,z,w,1.13,.19)
 }
 const row=Math.max(1,Math.round((x1-x0)/8.63));
 for(let i=0;i<row;i++){
  const x=x0+(i+R(.32,.68))*(x1-x0)/row;
  const v=z+(hedge?(z>122?1:-1)*R(1.62,3.17):R(-.95,.92));
  s.tree(x,v,h+R(-.94,1.26),R(2.31,3.17),2)
 }
}

export function streetFronts(s,api){
 facade(s,api,-179,-96,3,0xa58d74,23);
 returnWalls(s,-179,116,-96,124,3,0xa38c73);
 for(const [l,r,c,n] of [[-319,-295,0x99604b,8],[-284,-260,0xab9076,7],[-245,-221,0x955943,8]]){
  facade(s,api,l,r,2,c,n,c!==0xab9076);
  returnWalls(s,l,116,r,127,2,c)
 }
 for(const [l,r,f,c] of [[-467,-399,5,0xa79278],[-380,-334,5,0x9c7862],[-319,-275,3,0xab9371],[-251,-220,3,0xa08770]]){
  api.group('25 校园/单栋@'+SX((l+r)/2)+','+SZ(77));
  returnWalls(s,l,66,r,77,f,c,true)
 }
 api.group('09 小品/西路 · 路口与院落绿化');
 // Backfill only outside of the surveyed sidewalks, roads and building pads.
 plantedEdge(s,api,-104.18,-79.45,131.56,true);
 plantedEdge(s,api,-97.34,-71.53,138.9,false,9.31);
 for(const [a,b] of [[-344.34,-322.96],[-310.85,-280.26],[-267.2,-254.18],[-240.91,-227.12]])
  plantedEdge(s,api,a,b,111.37,true,8.89);
 for(const [a,b] of [[-398.1,-391.48],[-377.3,-359.6],[-472.6,-448.8],[-433.58,-416.82]])
  plantedEdge(s,api,a,b,110.88,true,8.36);
 plantedEdge(s,api,-480.45,-452.18,132.42,true,9.64);
 plantedEdge(s,api,-449.92,-435.1,132.56,true,8.67);
 plantedEdge(s,api,-480.28,-417.3,145.26,false,10.03);
 plantedEdge(s,api,-432.09,-414.55,139.04,false,8.44);
 // Paved return behind the lodge, with space to walk around its south end.
 const x=-423.67,z=132.31;
 s.flat(0xb0ac9f,s.K.pave,x,.022,z,15.99,5.12);
 s.pad(x-7.99,z-2.56,x+7.99,z+2.56);
 for(let j=0;j<4;j++)bollard(s,x-3.32+j*2.21,z+2.12,.022)
}
