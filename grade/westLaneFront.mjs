// 西侧林荫路 04:38–05:00（录屏时间）。按原五层占地保留体量。
// 可见的是西面方砖、首两层窗栅和门斗。东廊及端墙按相邻开间推算。
import {SX,SZ} from './survey.mjs';
import {frontage,roofEdge} from './marketFront.mjs';

const l=SX(-325),r=SX(-308),n=SZ(151),b=SZ(227);
const x=(l+r)/2,z=(n+b)/2,w=r-l,d=b-n;
const pitch=(d-1.68)/13,floor=3.1,top=5*floor;
const white=0xd6d3c7,shade=0xbcbdb5,trim=0xe2dfd3,steel=0x666b68;

// Keep the guard bars on a single plane per row; only the projecting
// sill and the hood need thickness when seen lengthwise from the lane.
function ribbon(f,K,u,y,id,guard){
 const span=pitch-.59;
 f.pane(0x454644,K.frame,u,y,-.116,span,1.69);
 f.pane(0xb9b9ad,K.frame,u,y+.055,-.101,span-.09,1.58);
 const step=(span-.14)/5;
 for(let j=-2;j<=2;j++){
  const c=[0x505b59,0x435055,0x566364,0x475453,0x596365][(id+7+j*3)%5];
  f.pane(c,id%9===4?K.lit:K.window,u+j*step,y+.101,-.083,step-.055,1.475)
 }
 f.pane(shade,K.metal,u,y+1.184,-.064,span-.1,.047);
 if(guard){
  const count=Math.ceil(span/.169);
  for(let i=0;i<count;i++)f.pane(0xc5c3b7,K.metal,u+span*((i+.5)/count-.5),y,.036,.026,1.69);
  f.pane(shade,K.metal,u,y+.565,.048,span,.043)
 }
 f.slab(shade,K.ceramic,u,y-.091,-.014,span+.058,.094,.279)
}

function portal(f,K){
 f.slab(0x8e8980,K.stone,z,0,.246,5.84,.135,.878);
 f.slab(0xb8b4a7,K.stone,z,.134,.108,5.57,.135,.593);
 f.pane(0x333b3d,K.frame,z,.268,.034,4.72,2.758);
 for(const i of [-1,0,1]){
  const u=z+i*1.52;
  f.pane(0x556264,K.glass,u,.341,.058,1.442,2.04);
  f.pane(0x788483,K.glass,u,2.448,.058,1.442,.488);
  f.pane(0xc5c3b7,K.metal,u,1.22,.081,1.44,.056)
 }
 f.slab(steel,K.frame,z,.27,.078,.065,2.135,.091);
 for(const side of [-1,1]){
  f.slab(trim,K.metal,z+side*.135,.936,.133,.04,.641,.058);
  f.slab(white,K.ceramic,z+side*2.671,.13,.109,.555,2.92,.643)
 }
 f.slab(white,K.panel,z,3.02,.584,6.61,.675,1.582);
 f.slab(0x7d7e75,K.zinc,z,3.69,.584,6.69,.072,1.651);
 f.pane(0x54403a,K.frame,z,3.039,1.39,5.98,.378)
}

export function westLaneFront(s,api,plan){
 const {box,K}=s;
 api.group('25 校园/单栋 · 西路白砖楼@'+x+','+z);
 box(white,K.ceramic,x,-1.52,z,w-.32,top+1.52,d);
 box(0x97948c,K.stone,x,-.24,z,w+.029,.758,d+.09);
 box(0x888984,K.zinc,x,top,z,w+.162,.109,d+.162);
 roofEdge(s,{l,n,r,s:b},top+.107);
 const west=frontage(s,'w',l),east=frontage(s,'e',r);
 for(let i=-6;i<=7;i++){
  const u=z+(i-.5)*pitch,shaft=i===-5||i===6;
  west.slab(shaft?trim:white,K.ceramic,u,.51,shaft?.051:-.018,shaft?.91:.46,top-.517,shaft?.488:.354);
  east.slab(shade,K.ceramic,u,.51,-.058,.32,top-.52,.25)
 }
 for(let j=0;j<5;j++){
  const y=j*floor;
  // Leave the transom clear underneath the projecting entrance canopy.
  const run=j?d-.79:(d-.79-5.06)/2;
  for(const side of j?[0]:[-1,1]){
   const u=z+side*(run+5.06)/2;
   west.slab(white,K.ceramic,u,y+2.625,-.033,run,.421,.372);
   west.slab(trim,K.stone,u,y+2.607,.063,run+.07,.067,.318)
  }
  east.slab(white,K.ceramic,z,y+2.698,-.052,d-.522,.276,.295);
  for(let i=-6;i<=6;i++){
   const u=z+i*pitch,id=13*j+i+6;
   if(j||i)ribbon(west,K,u,y+.862,id,j<2);
   const end=Math.abs(i)===5;
   east.window(u,y+(end?.73:1.037),end?1.713:pitch-.817,end?1.859:1.428,end?2:4,id+51,-.118);
   if(end&&j>0)east.condenser(u+1.625,y+.751,-.124);
   if(j>0&&(i===-4||i===3||i===6))west.condenser(u-1.615,y+.112,.014)
  }
 }
 portal(west,K);
 for(const dir of ['n','s']){
  const end=frontage(s,dir,dir==='n'?n:b);
  for(let j=0;j<5;j++){
   end.pane(shade,K.ceramic,x,j*floor+2.995,.027,w-.32,.098);
   for(const side of [-1,1])end.window(x+side*5.382,j*floor+1.083,2.388,1.423,3,j*2+side+8,.025,j===0)
  }
 }
}
