// Photo-based street fronts. Widths, window counts and setbacks are approximate.
// Keep the old building entrances and the original survey control points.
import {DX,DZ} from './survey.mjs';
import {stripe} from './lanes.mjs';
import {bollard,directory,fence} from './westStreet.mjs';
const ash=0x43484c,dark=0x242d32,steel=0x58646c,pale=0xeae4d5,limestone=0xb2afa4;

function footprint(s,api,plan,x,z,w,d,h,t=0){
 const l=DX(x-w/2),r=DX(x+w/2),n=DZ(z-d/2),b=DZ(z+d/2);
 plan.buildings.push([l,n,r,b,t]);
 api.map.push([(l+r)/2,(n+b)/2,r-l,b-n,0,h,false,0x948b7b]);
 s.block(x,z,w,d,.53)
}
function glazing(s,x,z,dir,y,w,h,n,c=0x334754,k=s.K.glass){
 const {box,K}=s;
 box(c,k,x,y,z,w,h,.083);
 for(let i=0;i<=n;i++)box(0x8b9497,K.metal,x-w*.5+w*i/n,y,z+.06*dir,.054,h,.064);
 for(const f of [0,.69,1])box(0x7f8687,K.metal,x,y+h*f,z+.062*dir,w+.091,.045,.068)
}
function keepClear(s,x,z){
 const edge=(a,b,c,d)=>stripe(s,a,b,c,d,.084,.048,0xdeb340);
 for(const side of [-1,1]){
  edge(x-8,z-1.91*side,x+8,z-1.91*side);
  edge(x-8*side,z-1.91,x-8*side,z+1.91);
  for(let j=-2;j<10;j++){
   const u=x-8+j*1.62,l=Math.max(u,x-8),r=Math.min(u+3.82,x+8);
   if(r>l)edge(l,z+side*(l-u-1.91),r,z+side*(r-u-1.91))
  }
 }
}

export function arcade(s,api,plan){
 const {box,flat,quad,rod,post,sign,pad,block,group,K}=s,L=-140.21;
 group('圆弧门厅与两翼');
 flat(0x9f988d,K.pave,L,.036,100.02,31.51,36.05);
 pad(L-15.75,81.99,L+15.75,118.05);
 // The two side returns frame a covered walk to the existing food college door.
 // No wall behind the colonnade. The map arrival stays at z=85.59.
 for(const dir of [-1,1]){
  const x=L+dir*11.234;
  footprint(s,api,plan,x,91.59,7.9,19.46,18.63);
  box(0x944937,K.brick,x,-.18,91.59,7.9,15.31,19.46);
  box(0xd5cfc1,K.stone,x,15.03,91.59,7.98,3.421,19.5);
  box(0xaca496,K.stone,x,18.41,91.59,8.3,.23,19.77);
  for(let j=0;j<5;j++){
   box(0xb1a695,K.stone,x,3.35*j+3.34,101.341,7.81,.074,.138);
   for(const q of [-1,1])glazing(s,x+q*1.711,101.372,1,.826+3.392*j,2.3,1.931,3,0x4d6671,(j===0&&q>0&&dir===1)||(j===2&&q<0&&dir<0)?K.lit:K.glass);
   for(const side of [-1,1])for(let b=0;b<5;b++){
    const u=x+side*3.962,z=83.98+b*3.78,y=j*3.392+.83;
    if(j<3&&side!==dir)continue;
    box(0x3e4e58,K.glass,u,y,z,.065,1.884,2.32);
    box(0x888e90,K.metal,u+side*.042,y,z,.061,1.873,.042);
    box(limestone,K.stone,u+side*.039,y-.092,z,.214,.094,2.42)
   }
  }
  box(0xc2bcb0,K.stone,x-dir*2.93,.015,101.423,.317,15.01,.207);
  for(let i=0;i<5;i++)box(0x353e3f,K.frame,x-dir*2.93,5.63+.23*i,101.54,.114,.11,.053);
  // Inner walls and light strips give the recess depth without occluding it.
  for(let i=0;i<4;i++){
   const u=L+dir*7.21,z=84.15+i*4.06;
   box(0x36494e,K.frame,u,.12,z,.227,4.17,3.81);
   box(i%3?0x4b6770:0x90a5a5,i%3?K.glass:K.lit,u-dir*.118,.36,z,.083,3.52,3.453);
   for(const j of [-1,0,1])box(steel,K.metal,u-dir*.18,.31,z+.86*j,.062,3.67,.055);
   box(0xdecbb0,K.lantern,L+dir*4.72,6.137,z,1.2,.06,.16)
  }
 }
 box(0x8f8170,K.stone,L,6.193,90.16,14.59,4.356,16.59);
 const arc=(a,r,y)=>[L+Math.sin(a)*r,y,90.2+Math.cos(a)*r];
 // Closed fan-shaped shell. Horizontal returns close the glazed setback
 // and the slight overhangs at the sill, cornice and roof.
 const profile=[[6.19,13.82,0xb2ab9a],[6.52,13.82,0xb2ab9a],[6.52,13.74,limestone],
  [7.15,13.74,limestone],[7.15,13.81,0xd4d0c7],[7.26,13.81,0xd4d0c7],
  [7.26,13.74,0x9a9992],[7.71,13.74,limestone],[7.71,13.835,limestone],
  [7.922,13.835,0xbab09f],[7.922,13.135,0x455165,K.lit],[10.422,13.135,steel],
  [10.422,13.48,steel],[10.632,13.48,steel]];
 for(let j=0;j<32;j++){
  const a=(j/16-1)*.65,b=a+.65/16;
  for(let i=0;i<profile.length-1;i++){
   let [y,r,c,k=K.stone]=profile[i];
   const [v,q]=profile[i+1];
   if(k===K.lit&&j%8===7)k=K.glass;
   quad(c,k,arc(a,r,y),arc(b,r,y),arc(b,q,v),arc(a,q,v))
  }
  if(!(j%2))rod(dark,K.metal,arc(a,13.151,7.922),arc(a,13.151,10.422),.045);
  rod(dark,K.metal,arc(a,13.16,9.656),arc(b,13.16,9.656),.05);
  quad(0x9b9486,K.stone,arc(a,13.82,6.19),arc(a,7.1,6.19),arc(b,7.1,6.19),arc(b,13.82,6.19));
  quad(0x918b83,K.frame,arc(a,13.48,10.632),arc(b,13.48,10.632),arc(b,7.1,10.632),arc(a,7.1,10.632))
 }
 for(const a of [-.52,-.295,.295,.52]){
  const [x,,z]=arc(a,12.94,0);
  post(0x776b66,K.stone,x,.035,z,.345,6.21,18);
  post(0xa09487,K.stone,x,.04,z,.401,.36,18);
  post(0xb8ac9f,K.stone,x,5.89,z,.37,.32,18,.445);
  block(x,z,.735,.735,.49)
 }
 keepClear(s,L,114.323);
 for(const x of [-151.37,-129.44])s.sedan(x,109,.039,0,api.pick([0x2b373e,0x474f53,0x253336]),false,0,.014);
 for(let i=0;i<7;i++)s.cycle(L-14.35+.931*i,103.38,.039,3,i%2===0);
 const x=-136.51,z=113.04;
 post(0x9a9992,K.metal,x,.032,z,.047,2.049);
 box(0x164576,K.plain,x,2.06,z+.06,2.173,.961,.091);
 block(x,z,.121,.121,.22);
 for(const [i,name] of ['请将车辆停放整齐','出口请勿停放'].entries())sign(name,x,2.734-.38*i,z+.119,1.655,.213,'s','#f1f2e9');
 s.glow(L,95.6,8.36,12.18,.61)
}

export function forecourt(s,api){
 const {box,flat,post,block,pad,group,K}=s,x=-391.54;
 group('石球前庭与玻璃门厅');
 flat(0xbfb9ad,K.pave,x,.036,131.95,41.31,11.37);
 pad(-412.19,126.26,-370.89,137.64);
 for(let n=0;n<19;n++){
  const u=-372.66-2.09*n;
  if(Math.abs(u-x)>2.53)bollard(s,u,126.61)
 }
 // Face the four existing floors rather than extending above the roof.
 box(0x877e73,K.stone,x,-.197,137.23,34.585,12.612,.515);
 box(0xcac1af,K.stone,x,12.37,137.06,34.922,.388,.928);
 block(x,137.056,34.59,.62,.29);
 for(let i=0;i<4;i++){
  for(let j=0;j<9;j++){
   const u=x+(j-4)*3.72,y=i*3.08+.916;
   if(j>=3&&j<=5&&i<2)continue;
   const on=[[1,8],[2,2],[2,3],[3,1],[3,5],[3,6],[3,7]].some(([p,q])=>i===p&&j===q);
   glazing(s,u,136.891,-1,y,2.947,1.931,5,0x425763,on?K.lit:K.glass);
   box(0x9a9992,K.stone,u,y-.12,136.82,3.001,.137,.26)
  }
  box(0x9b9181,K.stone,x,.24+3.08*i,136.91,34.622,.185,.23)
 }
 box(ash,K.frame,x,-.085,136.045,11.44,6.485,1.92);
 glazing(s,x,135.046,-1,4.26,10.16,1.912,12,0x3b4952,K.glass);
 glazing(s,x,135.05,-1,.204,8.2,3.501,8,0xb3bfc0,K.lit);
 block(x,135.96,11.44,1.982,.51);
 box(0x544e4a,K.frame,x,3.803,133.91,11.72,.439,3.21);
 box(0x968b7a,K.stone,x,-.07,134.32,8.23,.264,1.59);
 box(0xb5ada2,K.stone,x,-.08,133.38,8.23,.197,.317);
 for(const dir of [-1,1]){
  const u=x+dir*4.5;
  box(0xacaba1,K.stone,u,.032,134,.51,3.8,2.653);
  block(u,134,.51,2.65,.37);
  for(let i=0;i<2;i++)box(pale,K.lantern,x+dir*(1.24+i*1.581),3.738,132.922,.237,.076,.256);
  for(let i=0;i<4;i++)box(steel,K.metal,x+dir*(i+1)*1.02,1.24,134.883,.036,.583,.104)
 }
 for(let i=0;i<11;i++){
  s.cycle(-407.06+.878*i,133.7+api.R(-.143,.12),.041,1,i%3===0);
  s.cycle(-384.64+.925*i,132.39+api.R(-.42,.21),.04,i%4?1:3,i%2===1)
 }
 for(const u of [-369.6,-367.3,-364.88]){
  post(limestone,K.plain,u,-.119,125.82,.21,.104,7);
  post(0xc24936,K.plain,u,-.02,125.82,.153,.49,8,.047);
  post(pale,K.plain,u,.171,125.82,.119,.102,8,.101);
  block(u,125.82,.27,.27,.17)
 }
}

export function lodge(s,api,plan){
 const {box,flat,block,pad,group,K}=s,x=-428,z=126.36;
 group('西门内侧 · 门岗与低雨棚');
 // A single booth on the south side of the lane. Leave both directions
 // clear down the middle and an uninterrupted path north of the awning.
 footprint(s,api,plan,x,z,4.48,2.712,3.03);
 box(0x51585b,K.metal,x,-.172,z,4.32,3.08,2.587);
 for(const t of [-1,1]){
  const u=x+t*2.176;
  box(0xaeb9b3,K.metal,u,.979,z,.099,1.403,2.188);
  for(const j of [-1,1])box(0x45575f,K.glass,u+t*.057,1.098,z+j*.52,.035,1.168,.961);
  box(0xaab4b4,K.metal,u+t*.058,.938,z,.147,.069,2.342);
  for(let j=0;j<8;j++)box(0x77817e,K.metal,u+t*.052,j*.126-.016,z,.012,.021,2.34);
  const side=z+t*1.304;
  box(0x9babae,K.metal,x,1.041,side,3.851,1.366,.07);
  for(const j of [-1,0,1])box(0x45575d,K.glass,x+1.23*j,1.12,side+t*.06,1.13,1.221,.088)
 }
 box(0x555557,K.frame,x,2.66,z,4.59,.346,2.831);
 box(0xbcb7ab,K.stone,x,-.142,z,6.82,.179,3.52);
 pad(x-3.41,z-1.76,x+3.41,z+1.76);
 bollard(s,x+3.081,z-.97);
 flat(0xb9b3a6,K.pave,x,.024,129.03,7.06,3.02);
 pad(x-3.53,127.52,x+3.53,130.54);
 for(const t of [-1,1]){
  box(0x3a474a,K.metal,x+t*1.799,-.12,118.544,.245,3.206,.211);
  block(x+t*1.799,118.544,.245,.211,.39)
 }
 box(0x353b40,K.frame,x,2.95,122.1,4.633,.534,11.41);
 box(0xdddcd4,K.stone,x,2.884,122.1,4.56,.085,10.85);
 for(const i of [-1,1])for(const k of [-1,0,1])box(0xf4f6e8,K.flood,x+i*1.426,2.838,122.1+k*2.18,.33,.055,.353);
 for(const v of [119.36,120.81,123.39,124.72]){
  box(0x596369,K.metal,x,-.132,v,1.675,.966,.216);
  box(0x353b44,K.frame,x,.817,v,1.667,.087,.225);
  for(const i of [-1,1])box(0x28e18c,K.lantern,x+i*.849,.209,v,.035,.614,.053);
  block(x,v,1.721,.231,.26)
 }
 for(let i=0;i<9;i++)flat(0xf2e6ca,K.paint,-432-i*6.93,-.111,122.1,3.07,.115);
 fence(s,-483.61,-431.73,114.29,1.69);
 fence(s,-483.61,-431.73,129.61,1.69);
 for(let i=0;i<10;i++)s.cycle(-469.43-i*.879,128.29+.06*Math.cos(i),.03,3,i%3===0);
 directory(s,-478.94,127.24)
}

export function portal(s,api,plan){
 const {box,post,block,group,K}=s,x=-496.8;
 group('西门 · 临街楼洞');
 for(const dir of [-1,1]){
  const z=122.1+8.347*dir;
  footprint(s,api,plan,x,z,7.59,6.128,8.5);
  box(0x43484d,K.stone,x,-.246,z,7.163,4.706,6.091);
  for(let j=0;j<4;j++)box(0xd0caba,K.stone,x,.258+1.121*j,z,7.197,.395,6.128);
  // Matching reveals face both the campus and the street.
  for(const side of [-1,1]){
   const u=x+side*3.61;
   box(0xbbbbb2,K.stone,u,.932,z,.187,1.901,4.586);
   for(const j of [-1,0,1])box(0x293a42,K.glass,u+side*.135,1.054,z+1.425*j,.096,1.647,1.347);
   box(0x98968f,K.metal,u+side*.245,.951,z,.48,.174,4.826)
  }
  // Keep the north/south lane at x=-489 clear. Bikes stand before the junction.
  for(let k=0;k<5;k++){
   const u=-484.62+k*1.036;
   if(dir>0&&Math.abs(u+481.2)<.65)continue;
   s.cycle(u,122.1+5.023*dir,.026,dir>0?1:3,k%2===1)
  }
  for(let n=0;n<7;n++){
   const v=122.1+dir*(3.31+1.97*n);
   post(0x555854,K.metal,-506,-.06,v,.054,1.26);
   for(const y of [.14,1.13])box(0x9e9c8e,K.metal,-506,y,v+dir*.985,.057,.043,2.01);
   for(let t=0;t<8;t++)box(0x898676,K.metal,-506,.14,v+dir*t*.246,.028,1.013,.031)
  }
  block(-506,122.1+dir*10.2,.124,13.78,.24)
 }
 box(0x9c9993,K.stone,x,4.318,122.1,7.426,4.182,23.125);
 box(0xb8b5ab,K.metal,x,8.495,122.1,7.845,.284,23.86);
 box(0xb5b4a9,K.stone,x,4.195,122.1,7.515,.133,22.991);
 for(let j=-5;j<=5;j++){
  const z=122.1+2.02*j;
  for(const side of [-1,1]){
   box(0xc8c3b7,K.stone,x+side*3.758,5.922,z,.122,1.657,1.074);
   box(0x30434a,K.glass,x+side*3.825,6.023,z,.066,1.473,.912);
   box(0xa9a79a,K.metal,x+side*3.857,5.96,z,.148,.063,1.139)
  }
 }
 for(let n=-3;n<=3;n++)for(const u of [-2.3,2.3])box(0xeadcc2,K.flood,x+u,4.125,122.1+1.437*n,.411,.078,.309);
 // Across the public road only the glow, colour bands and window bays are
 // discernible. The shopfronts are scenery, with no invented names or interiors.
 group('西门 · 街对面橱窗',false);
 for(let n=-5;n<=5;n++){
  const z=122.1+n*4.311;
  box(0x645748,K.frame,-545.83,-.41,z,2.956,5.2,4.31);
  box(api.pick([0x768e8c,pale,0xb07464,0xd9bb91]),K.lit,-544.303,.26,z,.151,2.779,4);
  box(api.pick([0x7d443c,0x426067,0x4a566a,0x934842]),K.plain,-544.16,3.109,z,.317,.89,4.223);
  box(0xafa596,K.stone,-544.281,4.136,z,.661,.128,4.31);
  for(let k=-2;k<=2;k++){
   box(pale,k%2?K.lit:K.glow,-543.967,3.328,z+k*.601,.072,.404,.35);
   box(dark,K.frame,-544.212,.01,z+k*.891,.092,3.073,.079)
  }
 }
}
