// West gate to the workshop. The campus plan identifies 18 (逸夫楼), 9
// (校医院) and 20 (金工楼). Keep the three base rectangles and the short
// return of the clinic; model the elevations in metres. The evening walk fixes the
// glazed north entrance and stone bollards, already built by forecourt().
// Side elevations, setbacks and heights are estimates, not measurements.
import {SX,SZ} from './survey.mjs';
import {frontage,roofEdge} from './marketFront.mjs';
import {academicDoors} from './westAcademicPlan.mjs';

export const sciencePlots=[
 [-390,123,-343,148,4,0],
 [-390,172,-370,200,3,2],
 [-424,257,-354,278,3,0],
 [-370,175,-343,182,1,2]
];
const [hall,clinic,shop,wing]=sciencePlots.map(([l,n,r,b,f])=>({
 l:SX(l),n:SZ(n),r:SX(r),s:SZ(b),floors:f
}));
const {shopX}=academicDoors;

const sill=0xaba49b,steel=0x505960,trim=0xd8d3c6;

function shell(s,p,h,c,k){
 const {box,K}=s,{l,n,r,s:b}=p,x=(l+r)/2,z=(n+b)/2,w=r-l,d=b-n;
 box(c,k,x,-.42,z,w,h+.42,d);
 box(sill,K.stone,x,-.22,z,w+.112,.785,d+.112);
 box(0x777777,K.zinc,x,h,z,w+.078,.112,d+.078);
 roofEdge(s,p,h+.11)
}

// The east gable and corner lettering follow the university alumni archive
// (校园建筑·东区, 逸夫楼). The side lane in the recorded walk shows a quiet
// wall, a stone plinth and white guard bars on the ground-floor windows.
function scienceHall(s){
 const {l,n,r,s:b,floors}=hall,{K,box,group}=s;
 group('逸夫楼 · 西路门厅后楼体');
 const h=3.08*floors;
 shell(s,hall,h,0xb08a7b,K.ceramic);
 const south=frontage(s,'s',b),east=frontage(s,'e',r),west=frontage(s,'w',l);
 const pitch=(r-l-1.6)/9;
 for(let j=0;j<floors;j++){
  const y=3.08*j;
  south.pane(trim,K.stone,(r+l)/2,y+2.99,.054,r-l,.084);
  west.pane(trim,K.stone,(n+b)/2,y+2.99,.054,b-n,.084);
  east.pane(trim,K.stone,(n+b)/2,y+2.99,.054,b-n,.084);
  for(let i=0;i<9;i++){
   const u=l+.8+(i+.5)*pitch;
   south.window(u,y+.82,2.79,1.98,4,17*j+i,.06,j===0);
   if((i+2*j)%5===1)south.condenser(u-.7,y+.193)
  }
  for(let i=0;i<5;i++)west.window(n+3.55+i*4.4,y+.89,2.23,1.83,3,6*j+i);
  east.window(n+9.85,y+.68,1.56,2.2,2,j,.046,j===0);
  east.window(b-3.27,y+.79,2.75,1.97,3,j+5,.047,j===0)
 }
 group('逸夫楼 · 题字山墙');
 const inscription=east;
 for(const [i,ch] of [...'逸夫楼'].entries()){
  const z=n+4.27,y=10.38-i*2.06;
  inscription.label(ch,z+.051,y-.065,.11,1.42,1.56,'#583628');
  inscription.label(ch,z,y,.163,1.42,1.56,'#f0cd87')
 }
 // One band on the existing canopy, no second lobby, duplicate columns or door.
 box(0x56473d,K.frame,-391.54,3.754,132.277,4.58,.543,.094);
 box(0x463932,K.plain,-391.54,3.78,132.223,4.43,.491,.018);
 s.sign('理学院',-391.54,4.026,132.211,1.894,.434,'n','#e9d7ac')
}

// A short single-storey wing reaches east from the courtyard. The walk
// past the computing centre shows a muted rose end, a pale door surround
// and a low overhang. Leave the adjacent lane clear.
function campusClinic(s){
 const {K,box,block,group}=s,{l,n,r,s:b}=clinic;
 group('校医院 · 西楼与小院');
 shell(s,clinic,3.1*clinic.floors,0xc19b87,K.plaster);
 for(const [dir,v,a,end,count] of [['w',l,n,b,7],['e',r,n,b,7],['n',n,l,r,4],['s',b,l,r,4]]){
  const f=frontage(s,dir,v),span=(end-a)/count;
  for(let j=0;j<clinic.floors;j++){
   for(let i=0;i<count;i++){
    const u=a+(i+.5)*span;
    if(dir==='e'&&j<2&&u>wing.n-span/2&&u<wing.s+span/2)continue;
    f.window(u,.867+j*3.1,2.01,1.77,3,4*i+j,.047,false);
    if(dir==='e'&&(i===3||i===5))f.condenser(u+.25,.247+j*3.1)
   }
  }
 }
 group('校医院 · 粉墙东翼');
 const m=(wing.n+wing.s)/2;
 shell(s,wing,4.08,0xae7376,K.plaster);
 for(const [dir,v] of [['n',wing.n],['s',wing.s]]){
  const f=frontage(s,dir,v);
  for(let i=0;i<5;i++)f.window(wing.l+(i+.5)*(wing.r-wing.l)/5,.94,2.19,2.28,3,2*i,.041,true);
  f.slab(trim,K.stone,(wing.r+wing.l)/2,3.91,.16,wing.r-wing.l,.207,.437)
 }
 const f=frontage(s,'e',wing.r);
 f.slab(trim,K.stone,m,.024,.068,2.47,3.04,.231);
 f.pane(steel,K.frame,m,.14,.207,2.149,2.781);
 for(const side of [-1,1]){
  f.pane(0x576669,K.glass,m+side*.51,.236,.228,.975,2.524);
  f.slab(trim,K.metal,m+side*.123,1.038,.283,.045,.505,.068)
 }
 f.slab(trim,K.panel,m,2.963,.724,3.51,.215,1.69);
 f.slab(0x8d595f,K.frame,m,3.49,.076,2.26,.507,.108);
 f.label('校医院',m,3.748,.151,1.527,.369,'#f4e6cb');
 box(sill,K.stone,wing.r+.365,-.126,m,.761,.273,3.3);
 block(wing.r+.332,m,.701,3.35,.21)
}

// Workshop: on the walk north past the second hall, the end gable,
// white upper frames and canopy are visible behind the low brick bays.
// Preserve the southern approach; the main door and fenestration are
// inferred. The temporary site hoarding is not part of the building.
function shopRoof(s,base){
 const {K,quad,box}=s,{l,n,r,s:b}=shop,m=(n+b)/2,top=base+2.827;
 for(const [edge,dir] of [[n,-1],[b,1]]){
  const e=edge+dir*.46;
  const a=[l-.42,base,e],c=[r+.42,base,e],d=[r+.42,top,m],f=[l-.42,top,m];
  if(dir===1)quad(0x89969c,K.zinc,a,c,d,f);
  else quad(0x909da2,K.zinc,c,a,f,d);
  // Return the soffit into the gable so no daylight shows under the eaves.
  const underside=([x,y,z])=>[x,y-.165,z];
  quad(0x777671,K.metal,...(dir===1?[c,a,f,d]:[a,c,d,f]).map(underside));
  box(trim,K.metal,(l+r)/2,base-.197,e,r-l+.84,.202,.117)
 }
 for(const [v,dir] of [[l,-1],[r,1]]){
  const a=[v,base,n],c=[v,base,b],p=[v,top-.035,m];
  if(dir===1)quad(0xc78464,K.plaster,c,a,p);
  else quad(0xc78464,K.plaster,a,c,p);
  const end=frontage(s,dir===1?'e':'w',v);
  end.pane(0x735951,K.frame,m,base+.713,.039,1.46,1.038);
  end.pane(0xaf7965,K.grille,m,base+.801,.065,1.307,.899);
  for(const z of [n-.46,b+.46]){
   const X=v+dir*.424,y=base-.18;
   const q=[X,y,z],t=[X,y+.204,z],u=[X,top+.024,m],w=[X,top-.18,m];
   if((z>m)!==(dir===1))quad(trim,K.metal,q,t,u,w);
   else quad(trim,K.metal,t,q,w,u)
  }
 }
 box(0x959e9f,K.zinc,(l+r)/2,top-.026,m,r-l+.91,.095,.328)
}

function workshop(s){
 const {l,n,r,s:b,floors}=shop,{K,group,box,flat,block,pad}=s;
 const h=floors*3.29,x=(l+r)/2,z=(n+b)/2;
 group('金工楼 · 砖墙、竖窗与山墙');
 box(0xbd8063,K.brick,x,-.375,z,r-l,h+.375,b-n);
 box(0x958b81,K.stone,x,-.257,z,r-l+.148,.912,b-n+.148);
 shopRoof(s,h);
 for(const [dir,v,a,end,count] of [['s',b,l,r,13],['n',n,l,r,13],['e',r,n,b,7],['w',l,n,b,7]]){
  const f=frontage(s,dir,v),span=(end-a)/count;
  for(let i=0;i<count;i++){
   const u=a+(i+.5)*span;
   if(i>0)f.slab(0xb37457,K.brick,a+i*span,.422,.078,.373,h-.563,.213);
   for(let j=0;j<floors;j++){
    if(dir==='s'&&Math.abs(u-shopX)<5.21&&j===0)continue;
    if(dir==='e'&&j===0&&i>=3)continue;
    const y=.84+j*3.29,w=span*(dir==='e'?.56:.647);
    f.window(u,y,w,2.335,3,i*4+j,.054)
   }
  }
  f.slab(trim,K.stone,(a+end)/2,h-.289,.129,end-a+.289,.212,.369)
 }
 group('金工楼 · 南门与金属雨篷');
 const f=frontage(s,'s',b);
 f.slab(0x554f49,K.frame,shopX,.014,.249,7.74,3.449,.58);
 block(shopX,b+.274,7.8,.568,.317);
 for(let i=-3;i<=3;i++){
  const u=shopX+i*1.053;
  f.pane(0x526269,i===0||i===1?K.lit:K.glass,u,.182,.577,.984,2.584);
  f.pane(0x8b9596,K.metal,u,2.16,.605,1.05,.065)
 }
 for(const side of [-1,1]){
  const u=shopX+side*4.021;
  f.slab(0x955641,K.brick,u,-.161,.413,.481,3.467,.986);
  block(u,b+.413,.489,.989,.28);
  f.slab(0xe4e1d0,K.lantern,u,2.391,.951,.193,.426,.137)
 }
 for(const side of [-1,1]){
  f.slab(0xabaca5,K.metal,shopX+.52+side*.107,.94,.646,.043,.692,.056);
  for(let j=0;j<4;j++)f.slab(0x777d78,K.frame,shopX+side*(.53+j*1.053),.16,.594,.064,2.63,.072);
  f.slab(0xf1e4c2,K.light,shopX+side*2.246,3.011,1.664,1.15,.066,.18)
 }
 f.slab(steel,K.zinc,shopX,3.063,1.206,9.154,.273,2.632);
 f.slab(0x6f4437,K.frame,shopX,2.969,2.536,3.91,.561,.122);
 f.pane(0x674237,K.plain,shopX,3.012,2.609,3.801,.472);
 f.label('金工楼',shopX,3.236,2.632,1.881,.428,'#ffebc1');
 s.glow(shopX,b+1.67,7.34,3.45,.52);
 flat(0xb1aea5,K.pave,shopX,.029,b+2.191,13.048,4.389);
 pad(shopX-6.524,b,shopX+6.524,b+4.386);
 group('金工楼 · 东端低跨');
 // Match the offset brick end seen at the turning into the lab lane.
 const m=z+4.23;
 box(0xa16552,K.brick,r+1.37,-.212,m,2.81,4.052,12.289);
 block(r+1.37,m,2.81,12.289,.378);
 box(0x7a7d75,K.zinc,r+1.584,3.789,m,3.427,.178,12.91);
 const end=frontage(s,'e',r+2.775);
 for(const i of [-1,0,1])end.window(m+i*3.842,1.091,2.527,2.061,3,5+i,.033,true);
 const south=frontage(s,'s',m+6.145);
 south.window(r+1.436,1.087,1.739,2.061,2,5,.042,true)
}

export function westScience(s,api,plan){
 scienceHall(s);
 campusClinic(s);
 workshop(s)
}
