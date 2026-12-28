import {arenaSquare} from './arenaSquare.mjs';
import {international} from './international.mjs';
// RES-03. Site metres throughout this module (+X east, +Z south).
// Keep the shared survey and road mesh intact. Each edge goes back to the
// authoring grid separately: an east/west bay can straddle a survey break.
import {DX,DZ,SX,SZ} from './survey.mjs';
import {siteTools} from './siteTools.mjs';
import {minzhu} from './southeastPlan.mjs';
import {treeBeds,bellPlaza,longSeats,courtLayout} from './southCourtPlan.mjs';

// The massing, colour bands and relative positions are photo-based. Widths,
// openings, plantings and small furnishings still need an on-site check.
export function southCampus(api,plan){
 const s=siteTools(api,plan);
 southGate(s,api);
 minzhuBuilding(s);
 apartment(s,api);
 courts(s,plan);
 plaza(s,api);
 international(s,api);
 arenaSquare(s,api);
}

// Reusable light, with the curved short bracket visible against the skyline.
function lightPole(s,x,z,dir=1){
 const {post,rod,box,block,glow,K}=s;
 const c=0xc3c6bc;
 post(0x545e61,K.metal,x,-.19,z,.185,.66);
 post(c,K.metal,x,.38,z,.099,6.87,8,.06);
 rod(c,K.metal,[x,6.36,z],[x+dir*1.03,6.96,z],.055);
 rod(c,K.metal,[x,6.63,z],[x+dir*1.76,7.14,z],.06,.038);
 post(0xf3e4b9,K.glow,x,7.19,z,.09,.14);
 box(0x696f72,K.metal,x+dir*1.85,7.06,z,.74,.15,.31);
 box(0xfff9dc,K.light,x+dir*1.85,7.02,z,.56,.045,.25);
 block(x,z,.34,.34,.36);glow(x+dir*1.85,z,6.2,7.6,.75)
}

// Stepped granite gateposts, a slim traffic island and a covered walk to
// the east. The original #37 position looks out, the new arrival looks in.
function southGate(s,api){
 const {K,group,box,post,block,flat,tree,pad,sign,glow}=s;
 const x=SX(-50.5),z=SZ(413),ash=0x8c8984,ice=0xcac8bc,steel=0x465159;
 group('东南门 · 门柱与校界');
 for(const d of [-1,1]){
  const u=x+d*8.65;
  box(ash,K.stone,u,-.28,z,2.22,.55,2.22);
  box(0xa19e95,K.stone,u,.27,z,2.05,.27,2.05);
  for(let i=0;i<6;i++){
   box(i%2?0xaaa9a3:0x9e9e97,K.stone,u,.54+i*.595,z,1.73,.575,1.73)
  }
  for(const a of [-1,1]){
   box(0x716f68,K.stone,u,.5,z+a*.894,.79,3.68,.14);
   box(0xc3c1b6,K.stone,u,.59,z+a*.976,.63,3.45,.073)
  }
  for(let i=0;i<3;i++){
   const w=2.12-.17*i;
   box(0x6d6b67,K.stone,u,4.06+i*.55,z,1.4,.23,1.4);
   box(0x9c9d97,K.stone,u,4.22+i*.55,z,w,.38,w);
   box(0xb2b1aa,K.stone,u,4.56+i*.55,z,w+.045,.058,w+.045)
  }
  box(0x9a9992,K.stone,u,5.72,z,1.38,.24,1.38);
  block(u,z,2.22,2.22,.85);
  glow(u,z+1.41,4.2,4.8,.41);
  if(d<0)[...'中国农业大学'].forEach((ch,i)=>sign(ch,u,3.72-i*.536,z+1.032,.43,.56,'s','#312b26','serif'));
  // Leave the eastern pedestrian turnstile open into the campus.
  const setback=d<0?10:12.13,len=d<0?24.4:49.87,off=x+d*(setback+len/2);
  box(0xa5a195,K.stone,off,-.31,z,len,.94,.54);
  box(0xd0ccbc,K.stone,off,.60,z,len,.105,.68);
  for(const y of [.78,1.94])box(steel,K.metal,off,y,z,len,.07,.09);
  for(let j=0;j<len/.26;j++)box(steel,K.metal,x+d*(setback+.04+j*.26),.68,z,.029,1.45,.044);
  for(let j=0;j<=len-2;j+=5.4){
   const X=x+d*(setback+j);
   box(ash,K.stone,X,-.26,z,.52,2.45,.6);
   box(ice,K.stone,X,2.18,z,.64,.13,.74)
  }
  block(off,z,len,.58);
  lightPole(s,x+d*14.2,z+6,-d);
  lightPole(s,x+d*7.7,409,-d);
  for(let j=0;j<(d<0?4:7);j++){
   const X=x+d*(13.35+j*(d<0?6:7.3));
   tree(X,423.1,9.3+1.6*Math.sin(j*2),3.5+j%2*.6);
   const trim=d>0&&j===0?2.27:0;
   box(0x58723d,K.hedge,X+trim/2,-.16,423.82,6.8-trim,1.22,1.28);
   block(X+trim/2,423.82,6.8-trim,1.28)
  }
 }
 group('东南门 · 门廊和门前铺地');
 const booth=x-1.32;
 pad(x-12.7,421.1,x+16.5,439);
 // Keep the street crown and its flush crossing below the two sidewalks.
 for(const d of [-1,1]){
  const w=d>0?9.8:5.95;
  flat(0xbabab4,K.pave,x+d*(6.76+w/2),.026,430.1,w,17.55);
  flat(0xc0bfb9,K.pave,x+d*6.1,.041,430.1,1.34,17.55)
 }
 for(let j=-8;j<=8;j++){
  // The existing road lies 12 cm below the two paved shoulders.
  flat(0xe3e1d9,K.paint,x+j*1.26,Math.abs(j)<=4?-.107:.051,436.29,.58,2.24)
 }
 const hut=(u,v,w,d,h)=>{
  box(steel,K.frame,u,-.15,v,w,h+.15,d);
  box(0xced3cc,K.metal,u,.06,v,w+.04,.87,d+.04);
  box(0x355264,K.glass,u,1.01,v,w+.04,h-1.24,d+.04);
  for(const a of [-1,1]){
   for(const b of [-1,1])box(ice,K.metal,u+a*w/2,.9,v+b*d/2,.093,h-.9,.093);
   box(ice,K.frame,u,.88,v+a*(d/2+.036),.057,h-.94,.046);
   box(ice,K.frame,u+a*(w/2+.036),.88,v,.046,h-.94,.057)
  }
  box(0xa2a69f,K.metal,u,h,v,w+.22,.13,d+.24);
  block(u,v,w+.06,d+.06,.56)
 };
 hut(booth,429,1.23,1.96,2.56);
 box(0x8998a1,K.metal,booth,-.16,428.65,1.56,.23,5.52);
 block(booth,428.65,1.56,5.52);
 box(0x235682,K.frame,booth,1.39,430.06,.69,1.12,.088);
 sign('P',booth,2.12,430.12,.37,.44,'s','#ffffff');
 for(let j=0;j<3;j++)box(0xd5dede,K.plain,booth,1.57+j*.106,430.115,.45,.026,.012);
 const walk=x+9.96;
 hut(walk+3.35,429.3,2.37,3.84,2.92);
 box(0x3b464f,K.frame,walk,2.92,429.35,9.64,.5,4.62);
 box(0x68717b,K.metal,walk,3.42,429.35,9.78,.096,4.76);
 box(0x262e36,K.frame,walk,3.08,431.68,9.57,.09,.06);
 box(0xcfd2cb,K.frame,walk,2.865,429.35,9.49,.079,4.5);
 sign('中国农业大学',walk-.7,3.25,431.71,2.05,.29,'s','#e6e8dc','serif');
 sign('东南门',walk-.72,3.21,426.996,1.41,.39,'n');
 for(const v of [427.55,431.03]){
  for(const u of [walk-4.37,walk+1.86]){
   box(steel,K.frame,u,-.09,v,.23,3.1,.23);block(u,v,.25,.25)
  }
  box(0xffeccf,K.light,walk-1,2.85,v,4.8,.03,.11)
 }
 glow(walk-1.2,429.37,7.7,6.7,.69);
 glow(booth,431.3,6.2,6.2,.25);
 glow(x,436.2,10.54,5,.147);
 for(let j=0;j<4;j++){
  const u=walk-4+j*1.82;
  box(0x929994,K.metal,u,.02,429.4,.34,.87,1.51);
  box(steel,K.frame,u,.89,429.4,.365,.147,1.54);
  box(0x85c296,K.glow,u,.947,430.18,.17,.045,.043);
  block(u,429.4,.36,1.55,.4)
 }
 for(const u of [x-5.27,x+5.16]){
  for(let j=0;j<=4;j++){
   const v=422.96+j*2.44;
   box(0xe5e4dc,K.metal,u,-.09,v,.095,.92,.096);
   box(0x45515a,K.metal,u,-.129,v,.35,.13,.43);
   box(0xe3ad37,K.paint,u,.84,v,.118,.075,.118);
   if(j<4){
    for(const h of [.146,.72])box(0xe9ebe4,K.metal,u,h,v+1.22,.05,.057,2.45);
    for(let i=1;i<12;i++)box(0xe6e6de,K.frame,u,.17,v+i*.203,.021,.56,.026)
   }
  }
  block(u,427.84,.13,9.92);
  for(const a of [-1,1]){
   const t=u+a*(u>x&&a===1?2.33:1.41);
   box(0x292b2b,K.frame,t,-.124,433.64,.51,.39,.48);
   box(0xe5ae2f,K.paint,t,.088,433.64,.526,.104,.498);
   block(t,433.64,.54,.5,.38)
  }
 }
 for(let i=0;i<16;i++)box(i%2?0xe7be53:0x383936,K.plain,x-4.79+i*.63,-.127,431.78,.624,.065,.28);
 // Frame the turn from the tree-lined north/south drive to the apartment.
 group('东南门 · 路口');
 for(let j=0;j<7;j++){
  tree(-39.4+j*5.65,411.86,7.8+1.67*Math.cos(j),2.93);
  box(0xc3bcb0,K.stone,-39.4+j*5.65,-.16,411.86,4.99,.42,2.05);
  box(0x697e39,K.hedge,-39.4+j*5.65,.22,411.86,4.71,.62,1.84);
  block(-39.4+j*5.65,411.86,5,2.02)
 }
 // Extend the existing low fence along the south side of the apartment
 // block; keep a setback for the street pavement on both sides.
 for(const [a,b] of [[7.12,54.5],[54.5,104],[104,161.3]]){
  const w=b-a,X=(a+b)/2;
  box(0x918c82,K.stone,X,-.3,z,w,.93,.51);
  box(0xbeb8ab,K.stone,X,.62,z,w,.108,.62);
  for(const y of [.8,1.85])box(steel,K.metal,X,y,z,w,.05,.069);
  const bays=Math.ceil(w/6);
  for(let j=0;j<bays;j++){
   const X=a+w*(j+.5)/bays;
   box(0x928e87,K.stone,X,-.25,z,.48,2.35,.54);
   box(0xbbb7b2,K.stone,X,2.08,z,.62,.15,.66);
   for(let i=0;i<18;i++){
    const t=a+(i+.5+18*j)*w/(18*bays);
    box(steel,K.metal,t,.71,z,.033,1.28,.046)
   }
   if(j%2===0){
    tree(X,423.74,8.91+Math.sin(X),3.49);
    box(0x4f6f41,K.hedge,X,-.19,424.26,8.3,1.33,1.35)
   }
  }
  block(X,z,w,.56)
 }
 for(const X of [-29,-10,6.65,39,72,101,145])lightPole(s,X,422.96,-1);
 for(const Z of [399,378,358,337])lightPole(s,5.36,Z,1);
 for(const X of [-10.5,7.14]){
  for(const Z of [363.5,375,389,403.7])tree(X,Z,8.74+Math.sin(Z),3.24)
 }
 for(let i=0;i<4;i++)api.cycle(DX(x+12.95+i*.92),DZ(433.28),.027,i%2?1:3,false);
}

// The grey 1950s brick block between the gate and No. 1 is an important
// foreground cue. The later east addition is pink. The bay rhythm and
// entrances are approximate, within the original outline of the building.
function minzhuBuilding(s){
 const {K,box,block,group,sign,quad}=s;
 const {west:L,east:R,north:N,south:B,z:entry,half:h,soffit:H}=minzhu;
 const x=(L+R)/2,z=(N+B)/2,w=R-L,d=B-N;
 const brick=0x979796,sill=0xc7c5b9,rose=0xd9ac99,stone=0x807c74,trim=0xe4e2d6;
 group('民主楼 · 青灰砖墙和东侧附楼');
 // Both the original shell and the later east addition span the passage.
 // Split the plinth too: a low continuous base still blocks the sightline.
 for(const [a,b] of [[N,entry-h],[entry+h,B]]){
  const v=(a+b)/2,len=b-a,side=a===N?-1:1;
  box(brick,K.brick,x,-1.13,v,w,H+1.13,len);
  box(rose,K.plaster,R-2.71,.36,v+side*.0175,5.49,H-.36,len+.035);
  box(stone,K.stone,x,-.38,v+side*.07,w+.26,1.06,len+.14)
 }
 box(brick,K.brick,x,H,z,w,11.04-H,d);
 box(rose,K.plaster,R-2.71,H,z,5.49,10.9-H,d+.07);
 box(sill,K.stone,x,10.93,z,w+.76,.31,d+.84);
 box(0x686865,K.stone,x,11.23,z,w+.23,.15,d+.26);
 box(brick,K.brick,x,11.35,z,w+.09,.49,d+.08);
 box(0xa9a99f,K.stone,x,11.82,z,w+.26,.19,d+.28);
 box(0x6a6a63,K.frame,x,12.015,z,w-.61,.045,d-.65);
 function pane(u,v,side,offset,y){
  const col=(Math.round(Math.abs(u+v+y)*4)%7===1)?0x617078:0x4a5b60;
  function panel(c,k,a,b,dy,h,r){
   if(side)quad(c,k,[u+r*offset,y+dy,v+a],[u+r*offset,y+dy,v+b],[u+r*offset,y+dy+h,v+b],[u+r*offset,y+dy+h,v+a]);
   else quad(c,k,[u+a,y+dy,v+r*offset],[u+b,y+dy,v+r*offset],[u+b,y+dy+h,v+r*offset],[u+a,y+dy+h,v+r*offset])
  }
  panel(trim,K.frame,-.91,.91,0,2.19,.12);
  panel(col,K.window,-.827,.827,.094,1.993,.142);
  for(const a of [-.305,.305])panel(trim,K.frame,a-.029,a+.029,.093,2.02,.164);
  panel(trim,K.frame,-.85,.85,1.47,.063,.171);
  box(sill,K.stone,u+(side?offset*.164:0),y-.07,v+(side?0:offset*.164),side?.31:2.09,.117,side?2.09:.31)
 }
 for(const a of [-1,1]){
  const X=a<0?L:R,V=a<0?N:B;
  // Lay out the west windows independently on each side so a partial
  // window or sill cannot protrude from behind the entrance.
  const bays=a<0?[[N,entry-minzhu.portalHalf],[entry+minzhu.portalHalf,B]]:[[N,B]];
  for(const [n,b] of bays){
   const count=Math.round((b-n)/3.58);
   for(let i=0;i<count;i++){
    const v=n+(i+.5)*(b-n)/count;
    const first=a>0&&Math.abs(v-entry)<h+1.07?1:0;
    for(let j=first;j<3;j++)pane(X,v,true,a,1.02+j*3.41);
    if(a<0){
     box(0xbab6ad,K.stone,X-.14,10.58,v,.39,.38,.42);
     if(i%3===0)for(let j=0;j<6;j++)box(0x797774,K.brick,X-.047,1.35+j*1.51,v+1.46,.19,.59,.285)
    }
   }
  }
  for(let i=0;i<6;i++){
   if(i===2&&a>0)continue;
   for(let j=0;j<3;j++)pane(L+2.02+i*3.61,V,false,a,1.02+j*3.41)
  }
  box(0xafa89d,K.stone,L-.048,.57,V-a*.22,.29,10.33,.44)
 }
 passage(s,pane);
 const gable=L+9.24;
 box(0x787971,K.brick,gable,.56,B+.114,3.97,10.33,.35);
 box(sill,K.stone,gable,10.81,B+.15,4.35,.38,.66);
 for(const y of [1.36,4.68,7.91])pane(gable,B+.31,false,1,y);
 box(0x644939,K.frame,gable-2.17,2.81,B+.215,.88,2.74,.21);
 [...'民主楼'].forEach((ch,j)=>sign(ch,gable-2.17,5.01-j*.77,B+.346,.68,.86,'s','#f3e2b8','serif'));
 // Keep the low strip between the front walk and the tree row visible.
 for(const [a,b] of [[N+2,entry-4.65],[entry+4.65,B-2]]){
  box(0x627542,K.hedge,L-4.32,-.14,(a+b)/2,1.43,.85,b-a);
  block(L-4.32,(a+b)/2,1.44,b-a)
 }
}

// A covered outdoor crossing, open at BOTH ends. The side doors are
// facade details; the rooms and both wings keep their solid footprint.
function passage(s,pane){
 const {box,flat,group,glow,sign,block,pad,K}=s;
 const {west:L,east:R,z,half:h,soffit:H}=minzhu;
 const width=R-L,x=(L+R)/2;
 const granite=0xbdb9ab,rim=0x88847c,frame=0x464849,cream=0xe3decb;
 group('民主楼 · 东西穿堂');
 // The west portal steps forward from the brick elevation. Carry the two
 // upper floors over the void without extending a wall through the first.
 box(0x989793,K.brick,L-.35,H,z,1,11.66-H,minzhu.portalHalf*2);
 box(granite,K.stone,L-.38,11.63,z,1.47,.39,8.97);
 for(const a of [-1,1]){
  const depth=minzhu.portalHalf-h,mid=z+a*(h+depth*.5);
  box(0x908f8c,K.brick,L-.35,-.2,mid,1,H+.2,depth);
  box(0x827f78,K.stone,L-.84,-.2,z+a*3.49,.46,11.86,.82);
  block(L-.545,mid,1.09,depth,.47);
  for(const y of [4.43,7.84])pane(L-.89,z+a*1.42,true,-1,y);
  // Side walls: granite base, warm plaster, door reveals and a slim rail.
  const edge=z+a*h;
  box(0xccc7b8,K.plaster,x-.349,.074,edge-a*.018,width+.71,H-.1,.055);
  box(0x918c80,K.stone,x-.348,.037,edge-a*.057,width+.72,.782,.057);
  box(0x686661,K.frame,x-.333,.815,edge-a*.089,width+.75,.077,.059);
  for(const t of [L+3.78,R-4.62]){
   box(0x787469,K.stone,t,.038,edge-a*.106,2.45,2.69,.072);
   box(frame,K.frame,t,.052,edge-a*.156,2.21,2.52,.058);
   for(const d of [-1,1]){
    box(0x42585b,K.glass,t+d*.518,.46,edge-a*.195,.934,1.74,.035);
    box(0xbdb5a3,K.metal,t+d*.122,.93,edge-a*.238,.033,.46,.05)
   }
   box(0xe3ddc9,K.stone,t,2.305,edge-a*.193,2.096,.138,.04)
  }
  for(const [u,d] of [[L-1,-1],[R+.145,1]]){
   box(granite,K.stone,u,-.035,edge+a*.187,.42,H+.123,.395);
   box(rim,K.stone,u,.013,edge+a*.217,.49,.49,.448);
   box(cream,K.stone,u,.48,edge+a*.217,.51,.087,.458);
   box(0x554f47,K.frame,u+d*.244,2.12,edge+a*.21,.092,.63,.196);
   box(0xffe8ba,K.light,u+d*.302,2.18,edge+a*.21,.038,.487,.118)
  }
 }
 // A level, kerb-free strip between the zebra crossing and the east lane.
 pad(L-4.61,z-h,R+3.1,z+h);
 flat(0xb7b3a9,K.pave,(L-49)/2,-.003,z,L+49,7.12);
 flat(0xb9b6ad,K.pave,x-.65,.014,z,width+2.16,h*2);
 flat(0xbcb6a6,K.pave,R+4.67,.016,z,8.48,3.38);
 for(const a of [-1,1]){
  flat(0x7b776f,K.plain,x-.65,.026,z+a*1.712,width+2.153,.129);
  flat(0xf2e7ce,K.plain,x-.65,.029,z+a*1.605,width+2.151,.042)
 }
 // Concealed soffit lights and shaded transverse beams break the long
 // tunnel into bays. There are no per-vehicle or point-light passes.
 box(0xb6b09f,K.plaster,x-.339,H-.091,z,width+.97,.093,2*h);
 for(let i=0;i<5;i++){
  const u=L+(i+.5)*width/5;
  box(frame,K.metal,u,H-.17,z,.417,.079,1.32);
  box(0xffedc8,K.light,u,H-.194,z,.334,.029,1.186);
  if(i%2===0)glow(u,z,3.74,2.99,.46);
  if(i!==4)box(0xa8a398,K.stone,L+(i+1)*width/5,H-.229,z,.26,.145,2*h)
 }
 for(const [u,a,reach] of [[L,-1,2.67],[R,1,1.23]]){
  const lip=u+a*reach;
  box(granite,K.stone,(u+lip)*.5,3.32,z,reach+.14,.259,5.85);
  box(0x554938,K.plain,lip,3.38,z,.171,.644,4.348);
  sign('民主楼',lip+a*.096,3.707,z,2.273,.644,a<0?'w':'e','#f3dcc0','serif');
  box(0xffe8bc,K.light,lip-a*.34,3.291,z,.14,.047,3.644);
  glow(lip,z,4.39,4.86,.59)
 }
}

// The two 18-storey towers meet only at a three-storey public podium.
// End wings project towards the square, the long galleries are set back.
// Keep all upper floor lines level across the slight east/west ground fall.
function apartment(s,api){
 const {K,box,block,quad,sign,pad,flat,glow}=s;
 const L=SX(14),R=SX(151),N=SZ(366),B=SZ(390),S=SZ(400);
 const mid=(L+R)/2,H=11.85,rise=3.02,top=H+15*rise;
 const clay=0xc78370,red=0xb76c5d,chalk=0xe5e2d9,edge=0xd0d1c9,trim=0x747a7e,slate=0x66686e,dark=0x34434e;
 // An inset strip of glazing framed by two pale concrete bands, with
 // alternating panes. Flat panes avoid thousands of box backs in the tower.
 function windows(axis,v,a,b,y,h,num,out){
  const step=(b-a)/num;
  function band(c,k,lo,hi,d,f,o){
   const u=v+out*o;
   if(axis==='x'){
    const [l,r]=out>0?[lo,hi]:[hi,lo];
    quad(c,k,[l,d,u],[r,d,u],[r,f,u],[l,f,u])
   }else{
    const [l,r]=out>0?[hi,lo]:[lo,hi];
    quad(c,k,[u,d,l],[u,d,r],[u,f,r],[u,f,l])
   }
  }
  band(0x6d777d,K.frame,a,b,y-.08,y+h+.045,.045);
  for(let j=0;j<num;j++){
   const at=a+step*j,hash=(j*13+Math.floor(y*2)*47+Math.floor(v))%19;
   const col=[0x475c67,0x78909c,0x59727f,0x809095,0x586774][Math.abs(hash)%5];
   band(col,hash%4===0?K.lit:K.window,at+.1,at+step-.1,y,y+h,.064);
   band(edge,K.frame,at-.061,at+.094,y-.09,y+h+.075,.087);
   band(0xc1c6c3,K.frame,at+step*.57-.023,at+step*.57+.022,y,y+h,.083)
  }
  band(edge,K.frame,b-.11,b+.06,y-.09,y+h+.075,.087);
  band(0xc8cdcc,K.frame,a,b,y+h*.68,y+h*.68+.046,.092)
 }
 api.group('25 校园/单栋 · 一号公寓双塔@'+mid+','+N);
 for(const dir of [-1,1]){
  const X=t=>mid+dir*t;
  const side=(R-L)/2;
  const slab=(c,k,a,b,y,h,z,f)=>box(c,k,X((a+b)/2),y,(z+f)/2,b-a,h,f-z);
  const glassRow=(a,b,v,y,h,n,out)=>windows('x',v,Math.min(X(a),X(b)),Math.max(X(a),X(b)),y,h,n,out);
  const front=N+8.35,inner=10.1,core=16.45,wing=side-16.2;
  slab(chalk,K.stone,core,wing,H,top-H,front,B);
  slab(red,K.stone,inner,core,H,top-H+1.27,front-.72,B);
  slab(clay,K.stone,wing,side,H,top-H+.88,N,S);
  // White stair recess on each end wall and a high-level lift overrun.
  slab(edge,K.stone,side-10.09,side-5.96,H,top-H-.83,N-.32,N+.06);
  slab(clay,K.stone,side-13.6,side-6.47,top+.87,2.25,N+3.4,N+9.33);
  slab(0xd1cec7,K.stone,side-13.81,side-6.26,top+3.11,.22,N+3.2,N+9.53);
  slab(0xa95f50,K.stone,inner+1,core+1,top+1.26,1.42,front+.2,B-.18);
  for(const [a,b,z,f,h] of [[inner,core,front-.72,B,1.27],[core,wing,front,B,0],[wing,side,N,S,.88]]){
   slab(chalk,K.stone,a-.15,b+.15,top+h,.235,z-.19,f+.18)
  }
  for(let j=0;j<15;j++){
   const y=H+j*rise;
   glassRow(core+.08,wing-.12,front,y+.74,1.68,15,-1);
   glassRow(core+.19,wing-.16,B,y+.81,1.65,13,1);
   glassRow(side-9.58,side-6.5,N-.32,y+.79,1.46,2,-1);
   glassRow(wing+.7,side-.7,S,y+.78,1.76,6,1);
   windows('z',X(side),N+1.25,S-1.17,y+.69,1.84,9,dir);
   windows('z',X(wing),N+.59,front-.08,y+.72,1.71,3,-dir);
   slab(0xb7bdbb,K.metal,core,wing,y+.56,.12,front-.18,front+.06);
   slab(chalk,K.stone,side-10.39,side-5.65,y+.45,.33,N-.54,N-.24);
   // Projecting galleries along the two edges of the sky gap.
   slab(trim,K.frame,inner-1.31,inner+.01,y+.15,.21,front+1.2,B-.5);
   slab(0x4a5457,K.metal,inner-1.35,inner-1.26,y+1.04,.08,front+1.2,B-.5);
   slab(dark,K.window,core-1.75,core-1.19,y+.78,1.59,front-.81,front-.68);
   if(j%2===0){
    slab(0xe0d5c6,K.stone,wing-.05,side+.06,y+.18,.139,N-.085,S+.072);
    slab(0xd6c6b8,K.stone,inner-.04,core+.05,y+.18,.105,front-.8,B+.052)
   }
  }
  for(const z of [front+1.27,B-.57])slab(0x596369,K.metal,inner-1.35,inner-1.25,H,top-H+.16,z,z+.12);
  for(let j=0;j<5;j++)slab(0xd8d6cf,K.stone,core+.71+j*6,core+2.04+j*6,top+.24,.68,front+3.1,front+4.33)
 }
 api.group('25 校园/单栋 · 公主楼裙房@'+mid+','+N);
 box(slate,K.stone,mid,-1.58,(N+B)/2,R-L,H+1.58,B-N);
 box(0xaba9a6,K.stone,mid,H-.26,(N+B)/2,R-L+.4,.31,B-N+.54);
 box(0x888b8d,K.metal,mid,H+.04,(N+B)/2,R-L-.37,.21,B-N-.52);
 for(const [l,r] of [[L,SX(52)],[SX(117),R]]){
  box(slate,K.stone,(l+r)/2,-1.58,(B+S)/2,r-l,H+1.58,S-B);
  box(0xb5b2a6,K.stone,(l+r)/2,H-.23,(B+S)/2,r-l+.26,.31,S-B+.27);
  for(let j=0;j<3;j++)windows('x',S,l+1.3,r-1.3,.91+j*3.74,2.2,12,1)
 }
 for(const [x,d] of [[L,-1],[R,1]]){
  // Narrow east slots and the recessed entrance are fitted in marketHousing.mjs.
  if(d<0)for(let j=0;j<3;j++)windows('z',x,N+.93,S-.95,.89+j*3.68,2.25,10,d);
  box(0xe5e1d7,K.stone,x-d*8.02,.12,N-.19,4.15,H-.12,.43);
  for(let j=0;j<3;j++)windows('x',N-.41,x-d*8.02-1.6,x-d*8.02+1.6,.68+j*3.72,2.15,2,-1)
 }
 windows('x',B,SX(52)+.16,SX(117)-.16,4.66,2.38,21,1);
 windows('x',B,SX(52)+.16,SX(117)-.16,8.44,2.43,21,1);
 for(const d of [-1,1]){
  const lo=d===-1?L+11:mid+7.65,hi=d===-1?mid-7.65:R-11;
  for(let j=0;j<3;j++)windows('x',N,lo,hi,.39+3.91*j,j===0?2.99:2.36,18,-1);
  for(let j=0;j<=9;j++){
   const X=lo+(hi-lo)*j/9;
   box(0x8b8987,K.stone,X,-.38,N-.19,.47,H-.01,.41)
  }
  for(const y of [3.54,7.43])box(0x8b8b88,K.metal,(lo+hi)/2,y,N-.15,hi-lo,.24,.44);
  box(0x55595f,K.frame,mid+d*20.5,H+.18,N+4.5,9,.89,5);
  box(0x96938c,K.metal,mid+d*20.5,H+1.02,N+4.5,9.16,.15,5.2)
 }
 // A north-facing LED board, subdued rather than a new floating map label.
 box(0x383b42,K.frame,mid,4.33,N-.22,13.84,7.07,.51);
 box(0x1d3d49,K.frame,mid,4.56,N-.50,13.38,6.57,.094);
 for(let j=0;j<15;j++){
  const h=.5+.4*Math.cos(j*.47)+.23*Math.sin(j*1.6);
  box(0x537f72,K.frame,mid+(j-7)*.857,4.63,N-.556,.83,h,.048)
 }
 sign('中国农业大学',mid,8.37,N-.609,8.73,1.87,'n','#f4e6c3','lit');
 sign('CHINA AGRICULTURAL UNIVERSITY',mid,6.86,N-.608,8.96,.56,'n','#e4dac4','lit');
 for(const [shift,w] of [[-35.5,7.65],[0,16.3],[35.5,7.65]]){
  const x=mid+shift;
  box(0x393f46,K.frame,x,-.23,N-.27,w,3.89,.66);
  windows('x',N-.61,x-w/2+.22,x+w/2-.22,.02,3.37,shift?6:12,-1);
  for(const m of [-1,1]){
   const door=x+m*(shift?1.66:3.17);
   box(0x203642,K.frame,door,-.24,N-.75,2.77,2.98,.17);
   for(const e of [-1,1]){
    box(0x4e6971,K.entry,door+e*.64,.016,N-.858,1.226,2.59,.065);
    box(0xbcbab1,K.metal,door+e*.123,.74,N-.941,.039,.82,.07)
   }
   box(0xe2e0c8,K.frame,door,.988,N-.901,2.535,.084,.024);
   block(door,N-.774,2.79,.383)
  }
  for(let d of [-1,1]){
   const u=x+d*(w/2-.26);
   box(0x96948d,K.stone,u,-.44,N-1.9,.39,4.08,.54);
   block(u,N-1.9,.43,.58,.5)
  }
  const depth=shift?2.59:3.24;
  box(0xbdbeb7,K.metal,x,3.32,N-depth/2,w+.67,.44,depth);
  box(dark,K.frame,x,3.42,N-depth,w+.69,.39,.15);
  box(0xffebce,K.light,x,3.27,N-depth+.35,w-.48,.07,.096);
  glow(x,N-depth*.72,w,3.8,.88);
  // Door fascia, canopy lighting and signs are in eastResidence.mjs.
 }
 block(mid,N-.29,R-L,.61,.31);
 pad(4.2,379.6,R+9.4,N+.1);
 pad(4.05,357.2,5.6,382.15);
 flat(0xbebcba,K.pave,mid,.012,385.24,R-L+5.92,6.45);
 flat(0xb3b1af,K.pave,mid,.009,381.98,R-L+5.92,.35);
}

// Real gaps in both the mesh and collision strips. Thin wires are sheets
// (double-sided in both renderers), reserving solid steel for the uprights.
function fence(s,x,z,u,v,h=3.84){
 const {K,box,block,quad}=s;
 const dx=u-x,dz=v-z,len=Math.hypot(dx,dz),width=Math.abs(dx),depth=Math.abs(dz);
 const color=0x20504e,wire=0x436966;
 const point=(t,y)=>[x+t*dx,y,z+t*dz];
 const count=Math.ceil(len/3.4),cols=count*10;
 for(let j=0;j<=count;j++){
  const [X,,Z]=point(j/count,0);
  box(color,K.metal,X,-.16,Z,.092,h+.29,.092)
 }
 for(const y of [.085,h*.52,h])box(color,K.metal,(x+u)/2,y,(z+v)/2,width+.062,.057,depth+.062);
 for(let i=1;i<cols;i++){
  if(i%10===0)continue;
  const a=(i-.019)/cols,b=(i+.019)/cols;
  quad(wire,K.frame,point(a,.13),point(b,.13),point(b,h),point(a,h))
 }
 for(let y=.34;y<h;y+=.305)quad(wire,K.frame,point(0,y),point(1,y),point(1,y+.011),point(0,y+.011));
 block((x+u)/2,(z+v)/2,width+.1,depth+.1)
}

function courts(s,plan){
 const {K,group,flat,box,quad,rod,post,block,pad,glow}=s;
 const white=0xd9e1cf,paint=0xe3e5d5,green=0x236054;
 // Markings follow the slope. Short arcs are quads rather than tube meshes.
 function arc(x,z,r,a,b,n){
  const pt=(t,q)=>[x+Math.cos(t)*q,.022,z+Math.sin(t)*q];
  for(let i=0;i<n;i++){
   const t=a+i*(b-a)/n,u=a+(i+1)*(b-a)/n;
   quad(paint,K.paint,pt(t,r-.052),pt(u,r-.052),pt(u,r+.052),pt(t,r+.052))
  }
 }
 function basket(x,z,d){
  const back=z+d*1.17;
  box(green,K.metal,x,.021,z,.98,.49,1.39);
  box(0x26645a,K.frame,x,.52,z,.39,2.14,.36);
  rod(green,K.metal,[x,2.36,z],[x,3.35,back],.129,.084);
  rod(green,K.metal,[x,1.25,z],[x,3.25,z+d*.84],.064);
  box(white,K.frame,x,2.93,back,1.83,1.07,.079);
  box(0x477a78,K.glass,x,3.015,back,1.69,.916,.086);
  for(const t of [-1,1]){
   box(white,K.frame,x+t*.29,3.11,back,.037,.44,.092);
   box(white,K.frame,x,3.32+t*.21,back,.597,.037,.097)
  }
  const rim=a=>[x+.23*Math.sin(a),3.074,back+d*.35+.23*Math.cos(a)];
  for(let j=0;j<10;j++)rod(0xdf5322,K.metal,rim(j*Math.PI/5),rim((j+1)*Math.PI/5),.023,.023,4);
  box(0xd15430,K.frame,x,3.045,back+d*.085,.14,.06,.21);
  block(x,z,1,1.39,.54)
 }
 function volleyball(x,z){
  const net=0x345053;
  flat(0xb16e55,K.plain,x,-.02,z,9,18);
  flat(white,K.paint,x,.011,z,9,.087);
  for(const d of [-1,1]){
   flat(white,K.paint,x+4.5*d,.015,z,.092,18.09);
   for(const a of [3,9])flat(white,K.paint,x,.01,z+d*a,9,.092);
   post(0x26625f,K.metal,x+5.43*d,-.08,z,.068,2.65,7);
   post(0x29597c,K.frame,x+5.43*d,-.06,z,.132,1.42,8)
  }
  box(white,K.frame,x,2.325,z,10.91,.086,.03);
  box(white,K.frame,x,1.38,z,9.87,.057,.026);
  for(let j=0;j<48;j++){
   const u=x+(j-23.5)*.207;
   quad(net,K.frame,[u,1.42,z],[u+.014,1.42,z],[u+.014,2.341,z],[u,2.341,z])
  }
  for(let j=1;j<5;j++){
   const y=1.42+j*.182;
   quad(net,K.frame,[x-4.91,y,z],[x+4.91,y,z],[x+4.91,y+.012,z],[x-4.91,y+.012,z])
  }
  block(x,z,11.08,.227)
 }
 for(const [l,n,r,b] of plan.courts){
  const left=SX(l),right=SX(r),north=SZ(n),south=SZ(b);
  const cx=(left+right)/2,cz=(north+south)/2,w=right-left,d=south-north;
  // Existing pitch rectangles, not a cadastral survey. OSM ways
  // 167166122 (west) and 167166118 (east) distinguish the two uses.
  const {west,courts}=courtLayout(left,north,right,south),gap=2.16;
  group((west?'西':'东')+'球场 · 围网与开口');
  // Keep a way in from the central lane as well as the promenade.
  for(const x of [left,right]){
   fence(s,x,north,x,cz-gap);
   fence(s,x,cz+gap,x,south);
   pad(x-4.1,cz-gap,x+4.1,cz+gap);
   flat(0x969a99,K.pave,x,-.003,cz,6.89,gap*2);
   for(const z of [north+10.83,south-10.83]){
    const side=x===left?1:-1;
    post(0x7b8784,K.metal,x,.02,z,.135,9.96,7,.081);
    box(0x304440,K.metal,x,9.84,z,.25,.2,2.46);
    for(const j of [-1,0,1]){
     box(0x394b50,K.frame,x,9.87,z+j*.77,.35,.49,.634);
     box(0xffedd5,K.flood,x+side*.18,9.89,z+j*.77,.04,.40,.539);
     box(0xf3e7c6,K.glow,x,9.843,z+j*.77,.28,.048,.552)
    }
    glow(x+side*5.8,z,11,15,.71)
   }
  }
  for(const z of [north,south]){
   const gates=z===north?[cx]:west?[23.7,62.4]:[107.77,141.5];
   let a=left;
   for(const opening of gates){
    fence(s,a,z,opening-gap,z);
    a=opening+gap;
    const reach=z===north?10.35:1;
    pad(opening-gap,z-reach,opening+gap,z+5.17);
    flat(0xaaafa9,K.pave,opening,-.007,z+(z===north?-4.59:2.012),gap*2,z===north?9.2:4.06)
   }
   fence(s,a,z,right,z)
  }
  group(west?'西排球场 · 场线和网柱':'东篮球场 · 场线与篮架');
  flat(0x628f81,K.plain,cx,-.043,cz,w,d);
  for(const [x,z,j] of courts){
   if(west){
    flat(0x49807b,K.plain,x,-.032,z,14.9,31);
    volleyball(x,z);
    continue
   }
   flat(j%2?0x467877:0x497f7a,K.plain,x,-.021,z,15,28);
   flat(white,K.paint,x,.012,z,15,.108);
   arc(x,z,1.81,0,Math.PI*2,24);
   for(const a of [-1,1]){
    flat(white,K.paint,x+a*7.5,.012,z,.097,28.08);
    flat(white,K.paint,x,.013,z+a*14,15.1,.1);
    flat(0x9e6754,K.plain,x,-.003,z+a*11.12,4.9,5.67);
    flat(white,K.paint,x,.016,z+a*8.22,4.94,.1);
    for(const p of [-1,1])flat(white,K.paint,x+p*2.45,.015,z+a*11.07,.093,5.76);
    arc(x,z+a*8.22,1.79,0,Math.PI*2,22);
    arc(x,z+a*12.45,6.7,0,-a*Math.PI,30);
    basket(x,z+a*14.36,-a)
   }
  }
 }
}

// Completed in 2024, the long yellow benches follow the edge of the courts.
// Keep a break at every gate and generous space for the cross-campus paths.
function plaza(s,api){
 const {K,group,box,flat,quad,block,tree,glow,sign,pad}=s;
 const straw=0xe6a339,ochre=0xba7931;
 group('智农园 · 拾光之廊');
 for(const [l,r] of longSeats){
  const w=r-l,x=(l+r)/2;
  pad(l,346.42,r,351.63);
  flat(0xb3a28c,K.pave,x,.026,348.22,w,3.3);
  for(let j=0;j<12;j++)flat(0x897360,K.plain,x,.035,346.75+j*.26,w,.019);
  const bays=Math.max(1,Math.round(w/8.7)),step=w/bays;
  for(let i=0;i<bays;i++){
   const cx=l+step*(i+.5),z=347.53+(i%2)*.35,len=step-.23;
   const y=.44;
   box(ochre,K.metal,cx,.027,z,len,.362,.55);
   box(straw,K.metal,cx,y-.054,z,len+.09,.099,.74);
   box(0xffd787,K.glow,cx,.107,z+.294,len-.1,.057,.045);
   box(0xf8c063,K.frame,cx,.332,z+.311,len,.035,.021);
   // Folded backs and sloped end cheeks evoke the wheat motif.
   const a=cx-len/2,b=cx+len/2;
   quad(straw,K.metal,[a,y,z-.28],[b,y,z-.28],[b,1.03,z-.54],[a,1.03,z-.54]);
   box(straw,K.metal,cx,1.014,z-.54,len,.058,.089);
   for(const X of [a,b])quad(straw,K.metal,[X,.04,z+.36],[X,.479,z+.36],[X,1.054,z-.56],[X,.04,z-.5]);
   block(cx,z-.04,len,.94,.43);
   glow(cx,z+.74,step,1.9,.62);
   const X=cx+Math.min(2.78,step*.33);
   tree(X,349.25,9.85+(i%3)*.59,3.76);
   box(0x71844b,K.hedge,X,.033,349.28,1.82,.34,1.04);
   block(X,349.28,1.84,1.07);
   if(i%2===0){
    box(0xbb7d3b,K.metal,cx-1.45,.041,349.18,.55,.425,.61);
    box(0xe9b560,K.metal,cx-1.45,.46,349.18,.575,.05,.63);
    block(cx-1.45,349.18,.57,.62,.38)
   }
  }
 }
 group('智农园 · 广场与树岛');
 flat(0xc2bdb3,K.pave,bellPlaza[0],-.02,...bellPlaza.slice(1));
 for(const z of [360.6,361.32,365.41,372.13,376.36,377.09,379.6]){
  flat(0xe0dbcc,K.plain,82,.011,z,153.22,.27)
 }
 for(let j=0;j<25;j++){
  const x=10+j*5.96;
  flat(0xa8a29b,K.plain,x,.008,368.68,.19,20.3);
  for(const z of [362.83,374.94])flat(0x7e807c,K.plain,x+1.6,.012,z,1.06,.42)
 }
 // Trees are gathered into islands, leaving sightlines to the glass doors,
 // both towers, and the principal north-south gap by the bell.
 for(const [x,z,w] of treeBeds){
  const d=z<365?3.2:2.62;
  box(0xb8ad99,K.stone,x,-.14,z,w,.47,d);
  box(0x708846,K.grass,x,.33,z,w-.32,.058,d-.33);
  box(0x5a733c,K.hedge,x,.39,z,w-.78,.367,d-.9);
  box(0xdfc9a2,K.wood,x,.34,z+(z<365?1:-1)*d*.48,w,.09,.34);
  for(const a of [-1,1])tree(x+a*w*.278,z,8.73+1.07*a,3.37);
  block(x,z,w+.06,d+.28,.5);
  api.map.push([DX(x),DZ(z),DX(x+w*.5)-DX(x-w*.5),DZ(z+d*.5)-DZ(z-d*.5),1,.39])
 }
 for(const x of [11,32,54,72,100,119,143,158])lightPole(s,x,358.39,-1);
 for(const u of [22,56,111,137]){
  for(let j=0;j<4;j++)api.cycle(DX(u+j*.96),DZ(384.58),.012,j%2?1:3,j===2)
 }
 // Stone pillars, sun and wheat reliefs, four green lintel rails. The
 // university gives the bell a 1.50 m height and a 1.20 m lower diameter.
 group('智农园 · 百年校钟');
 const x=SX(103),z=SZ(345),c=0x5b5142,bronze=0x735039,metal=0x3c534c;
 const {post,rod}=s;
 block(x,z,5.12,2.47,.62);
 // The shared illuminated treads in eastTerrace replace the old plinth.
 box(0x756b5c,K.frame,x,.32,z,4.46,.11,1.82);
 for(const a of [-1,1]){
  const X=x+a*1.38;
  box(0x924d35,K.stone,X,.42,z,.89,.74,.85);
  box(0xbab0a0,K.stone,X,1.16,z,.747,3.44,.75);
  box(0x8b7c67,K.stone,X,4.57,z,.84,.115,.84);
  for(const d of [-1,1]){
   const Z=z+d*.39;
   box(0x827968,K.stone,X,1.23,Z,.595,2.81,.047);
   rod(0xe0d1ae,K.stone,[X,3.66,Z],[X,3.66,Z+d*.08],.148,.149,15,true);
   for(let j=0;j<8;j++){
    const t=j*Math.PI/4;
    rod(0xd4c7a8,K.stone,[X+.157*Math.sin(t),3.66+.157*Math.cos(t),Z+d*.05],[X+.29*Math.sin(t),3.66+.29*Math.cos(t),Z+d*.05],.024,.008,4)
   }
   for(let i=0;i<7;i++)for(const r of [-1,1]){
    const y=1.32+i*.188;
    rod(0xcebc96,K.stone,[X,y,Z+d*.026],[X+r*.205,y+.198,Z+d*.049],.042,.014,5)
   }
  }
 }
 for(let i=0;i<4;i++)box(metal,K.metal,x,4.071+i*.156,z,3.59,.048,.847);
 box(0xb8aa93,K.stone,x,3.54,z,2.08,.57,.7);
 box(0x80422e,K.stone,x,3.56,z,.78,.54,.766);
 sign('百年校钟',x,3.83,z-.404,.73,.203,'n','#ebcc8c','serif');
 for(let i=0;i<3;i++)for(const d of [-1,1])box(metal,K.frame,x+d*(.753+i*.1),3.51,z,.038,.63,.765);
 post(0x4e4336,K.metal,x,3.06,z,.07,.51);
 post(bronze,K.metal,x,3.115,z,.151,.18,12,.084);
 const profile=[[1.63,.6],[1.715,.594],[1.94,.452],[2.34,.37],[2.95,.33],[3.08,.234],[3.13,.1]];
 for(let i=1;i<profile.length;i++){
  const [y,r]=profile[i-1],[t,q]=profile[i];
  post(c,K.metal,x,y,z,r,t-y,24,q)
 }
 for(const [y,r] of [[1.62,.611],[1.704,.607],[1.947,.471],[2.295,.398],[2.74,.369],[2.92,.349]]){
  post(0x88745a,K.metal,x,y,z,r,.031,24)
 }
 post(0x34312b,K.metal,x,1.606,z,.548,.014,24);
 for(let i=0;i<12;i++){
  const t=i*Math.PI/6,u=Math.sin(t),v=Math.cos(t);
  rod(0x8e7653,K.metal,[x+.39*u,2.32,z+.39*v],[x+.348*u,2.75,z+.348*v],.012,.012,5)
 }
 glow(x,z-1.28,4.1,3.24,.5)
}
