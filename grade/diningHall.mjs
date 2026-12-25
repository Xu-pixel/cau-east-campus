import {frontage,roofEdge} from './marketFront.mjs';
import {diningHall as hall,northWing,southWing} from './diningPlan.mjs';

const ivory=0xe2dfd4,silver=0xc6c8c4;
const dark=0x504e50,brass=0xc1a571;
const floor=3.102,base=9.42,height=base+11*floor;

// The white bands return round the red stair cores. Most of the glazing
// is one layer per plane; reserve depth for the slab edges and the vents.
function upper(s,dir,v,l,r,count,red=false,back=false){
 const {K}=s,f=frontage(s,dir,v),w=r-l,u=(l+r)/2;
 const bay=(w-.34)/count;
 for(let j=0;j<11;j++){
  const y=base+j*floor;
  f.slab(ivory,K.panel,u,y,.117,w+.235,.763,.383);
  f.pane(0x85837e,K.frame,u,y+.753,.205,w,.081);
  f.pane(0xb4afa6,K.panel,u,y+.878,.033,w,2.191);
  for(let i=0;i<count;i++){
   const a=l+.17+(i+.5)*bay,seed=i*713+j*117+count*5,lit=seed%13===3||seed%17===4;
   const c=[0x4b565f,0x78858b,0x606e78,0x485660,0x65737a][(seed%23)%5];
   const b=a-.39,g=bay-1.03;
   f.pane(0x373c40,K.frame,b,y+.88,.085,g,2.072);
   if(back){
    f.pane(c,lit?K.lit:K.window,b,y+.984,.107,g-.16,1.864);
    f.pane(ivory,K.metal,b,y+.945,.13,.087,1.93)
   }else{
    for(let q=-1;q<=1;q++){
     const m=b+q*(g-.083)/3;
     f.pane(c,lit?K.lit:K.window,m,y+.96,.112,(g-.083)/3-.069,1.89);
     if((seed+q)%7===0)f.pane(0xa79c8d,K.blind,m,y+1.97,.142,(g-.083)/3-.074,.884)
    }
    f.pane(0xbbbcb8,K.frame,b,y+2.334,.163,g,.052)
   }
   const shaft=a+bay/2-.397;
   f.pane(0x444849,K.frame,shaft,y+.494,.236,.78,2.6);
   if(!back){
    f.pane(0xbcbdb5,K.fan,shaft,y+.951,.262,.69,.507);
    f.pane(0x949695,K.grille,shaft,y+1.524,.256,.684,1.43)
   }
  }
 }
 for(let i=0;i<=count;i++){
  f.slab(i===0||i===count?ivory:0xdad9d1,K.panel,l+.17+i*bay,base,.189,.197,height-base,.286)
 }
 f.slab(ivory,K.stone,u,height-.521,.117,w+.43,.564,.58);
 if(red){
  const m=l+w*.764;
  for(const d of [-1,1]){
   f.slab(d>0?0xad604a:0xb86750,K.plaster,m+d*2.375,base-.14,.397,4.67,height-base+.61,.661);
   f.slab(0xd6cec0,K.panel,m+d*4.8,base,.471,.238,height-base+.59,.69)
  }
  f.slab(0x473d3b,K.frame,m,base,.418,.26,height-base+.38,.203);
  f.slab(ivory,K.stone,m,height+.34,.465,9.94,.194,1.016)
 }
}

export function residenceWings(s){
 const {group,K,box}=s;
 group('公寓高层 · 白色窗带与赭红楼梯间');
 for(const wing of [northWing,southWing]){
  const {l,r,n,s:b}=wing,w=r-l,d=b-n,x=(l+r)/2,z=(n+b)/2;
  box(0xb6b2a8,K.plaster,x,base-.05,z,w,height-base+.05,d);
  box(wing===northWing?0x82817b:0x916f60,K.panel,x,-.46,z,w,base+.46,d);
  box(0x777578,K.zinc,x,height,z,w+.15,.109,d+.147);
  roofEdge(s,wing,height+.104);
  box(0xb4afa5,K.panel,x+1.41,height+.073,z,8.15,2.067,5.5);
  box(0xddd7ca,K.stone,x+1.41,height+2.13,z,8.68,.175,5.97)
 }
 const a=northWing,b=southWing;
 upper(s,'w',b.l,b.n,b.s,8,true);
 upper(s,'s',b.s,b.l,b.r,9);
 upper(s,'w',a.l,a.n,a.s,3);
 upper(s,'s',a.s,a.l,b.l,3);
 upper(s,'n',a.n,a.l,a.r,12,false,true);
 upper(s,'e',b.r,b.n,b.s,8,false,true);
 upper(s,'e',a.r,a.n,a.s,3,false,true);
 for(const [dir,v,l,r,n] of [['w',a.l,a.n,a.s,3],['n',a.n,a.l,a.r,12],
  ['e',a.r,a.n,a.s,3],['e',b.r,b.n,b.s,8],['s',a.s,a.l,hall.l,1]]){
  const f=frontage(s,dir,v),step=(r-l)/n;
  for(let j=0;j<2;j++)for(let i=0;i<n;i++)
   f.window(l+(i+.5)*step,1.02+j*4.371,step*.703,2.392,3,17*i+j);
  f.slab(ivory,K.panel,(l+r)/2,4.16,.053,r-l,.376,.199)
 }
}

function seals(s,f,u,y,lower){
 const {K,rod}=s;
 const coin=(o,r,c,d)=>rod(c,K.metal,f.point(u,y,o),f.point(u,y,o+d),r,r,24,true);
 coin(.773,.48,0xb59e78,.07);
 coin(.853,.426,lower?0x567761:0x4f6b69,.052);
 coin(.914,.334,0xd6c9a2,.027);
 coin(.949,.306,lower?0x829675:0x587777,.026);
 // The two badges are distinct marks in the footage. Indicate the pale
 // motifs at this scale without inventing illegible lettering.
 const line=(a,b,c,d)=>rod(0xf4e9c9,K.plain,f.point(u+a,y+b,.99),f.point(u+c,y+d,.99),.022,.022,5);
 if(lower){
  line(-.008,-.19,-.01,.189);
  for(const side of [-1,1])for(const v of [-.143,-.036,.067])line(0,v,side*.126,v+.115)
 }else{
  line(-.222,-.083,.222,-.083);line(-.223,.085,.223,.085);
  for(const v of [-.149,-.045,.045,.149])line(v,-.085,v,.084);
  line(-.17,.118,0,.185);line(0,.185,.17,.118)
 }
}

function plaque(s,f){
 const {axis:u}=hall,{K}=s;
 f.slab(0x453931,K.frame,u,6.072,.401,7.096,3.384,.543);
 f.slab(0x806957,K.metal,u,6.116,.643,6.973,3.293,.177);
 for(const y of [6.093,9.354]){
  f.slab(brass,K.metal,u,y,.621,7.326,.109,.426);
  f.pane(0xe4c888,K.plain,u,y+.052,.836,7.25,.039)
 }
 for(const [title,y,lower] of [['风味餐厅',8.411,false],['公寓四食堂',7.104,true]]){
  f.label(title,u-.655,y,.786,4.898,1.132,'#f5e0ad','fascia');
  seals(s,f,u+2.532,y,lower)
 }
}

function winterDoors(s,f){
 const {K,box,block,glow}=s,{l,axis:u}=hall,w=13.34,o=1.795;
 // A shallow glass windbreak, with a grey ribbed winter curtain across
 // the moving leaves. The two ends stay glazed down to the plinth.
 f.slab(0x858784,K.metal,u,.039,.894,w,.205,1.85);
 f.slab(0x81908f,K.glass,u,.237,.943,w-.117,2.969,1.649);
 for(const side of [-1,1]){
  const g=frontage(s,side>0?'s':'n',u+side*(w/2-.055));
  g.pane(0x9ca7a4,K.glazing,l-.92,.217,.033,1.65,2.924);
  for(const d of [.083,.903,1.773])g.slab(silver,K.metal,l-d,.121,.036,.072,3.052,.082);
  g.pane(0x9c493e,K.frame,l-.925,1.278,.103,1.69,.079)
 }
 for(let i=-5;i<=5;i++){
  const a=u+i*1.203;
  f.pane(0xa3aaa0,K.entry,a,.224,o,1.18,2.214);
  f.pane(0xb0b3a1,K.lit,a,2.515,o,1.167,.604);
  f.slab(silver,K.metal,a-.6015,.113,o+.033,.052,3.053,.069);
  f.pane(0x86493e,K.frame,a,1.219,o+.021,1.172,.086);
  f.pane(0xeee2bb,K.plain,a,1.246,o+.037,.255,.022)
 }
 f.slab(silver,K.metal,u+6.61,.117,o+.032,.059,3.036,.078);
 for(const y of [.149,2.428,3.084])f.slab(silver,K.metal,u,y,o+.043,w,.085,.121);
 for(let j=-2;j<=2;j++){
  const a=u+j*.961;
  f.slab(0x797d7b,K.metal,a,.096,o+.094,.956,2.533,.111);
  f.pane(0x8e918f,K.curtain,a,.164,o+.157,.883,2.332);
  for(let i=-5;i<=5;i++)f.pane(0xa4a49d,K.metal,a+i*.079,.178,o+.171,.018,2.236);
  f.pane(0xe2d9b8,K.plain,a,1.305,o+.186,.401,.571);
  f.pane(0xc9af7d,K.frame,a,1.727,o+.205,.371,.059)
 }
 f.slab(0x777875,K.frame,u,3.111,.985,w+.484,.147,2.384);
 f.slab(silver,K.metal,u,3.251,1.071,w+.672,.111,2.401);
 f.pane(0xd8dbd1,K.plain,u,3.288,2.286,w+.708,.054);
 for(let i=-3;i<=3;i++){
  box(0xffedcf,K.light,l-2.001,3.073,u+i*1.877,.163,.05,.347);
  if(i%2===0)glow(l-2.34,u+i*1.877,4.28,4.671,.619)
 }
 block(l-.985,u,1.97,w,.374)
}

export function diningFront(s){
 const {K,group,box}=s,{l,n,r,s:b,axis}=hall;
 const f=frontage(s,'w',l),z=(n+b)/2,d=b-n,x=(l+r)/2;
 group('风味餐厅 · 深灰二层裙房');
 box(dark,K.panel,x,-.412,z,r-l,9.85,d);
 box(0x787777,K.zinc,x,9.438,z,r-l,.115,d);
 roofEdge(s,hall,9.543);
 f.slab(0x424044,K.frame,z,8.98,.083,d+.133,.557,.366);
 f.slab(0x777778,K.metal,z,9.504,.087,d+.185,.097,.417);
 f.slab(0x595658,K.slat,z,3.022,.035,d,3.203,.134);
 for(let j=0;j<15;j++)f.pane(0x4b494c,K.frame,z,3.129+j*.204,.112,d,.021);
 const step=(d-.46)/20;
 for(let i=0;i<20;i++){
  const a=n+.23+step*(i+.5);
  f.pane(0x95a3aa,K.glazing,a,6.189,.123,step-.057,2.779);
  f.pane(i%3===0?0xa3aeb2:0x96a2aa,i%5===3?K.lit:K.window,a,6.243,.14,step-.11,2.686);
  f.slab(0xd3d6d2,K.metal,a-step/2,6.121,.179,.099,2.872,.377);
  f.pane(0xb3bcb9,K.metal,a,7.032,.184,step,.046);
  if(i%2===0)f.pane(0xf2e9d2,K.light,a,7.947,.166,.426,.055)
 }
 f.slab(0xc0bfb9,K.metal,z,6.111,.126,d-.42,.11,.254);
 for(const side of [-1,1]){
  // The entrance masks the centre. Side windows continue round the return.
  const edge=axis+side*6.578,finish=side<0?n+.139:b-.139,W=Math.abs(edge-finish)/3;
  for(let i=0;i<3;i++){
   const a=edge+side*(i+.5)*W;
   f.pane(0x414548,K.frame,a,.422,.043,W-.134,2.568);
   for(let k=-1;k<=1;k++){
    const u=a+k*(W-.264)/3;
    f.pane(0x9ea499,K.entry,u,.543,.071,(W-.264)/3-.069,1.834);
    f.pane(0xb6b7a2,K.lit,u,2.436,.071,(W-.264)/3-.07,.411);
    f.pane(0x7a807d,K.frame,u,1.537,.085,(W-.264)/3-.06,.049)
   }
   f.slab(0x494649,K.frame,a+side*W/2,.357,.102,.214,2.683,.223);
   f.slab(0x868383,K.stone,a,.419,.123,W-.118,.112,.281);
   s.glow(l-.64,a,4.85,4.03,.291)
  }
 }
 group('风味餐厅 · 铜色双行门牌与玻璃门斗');
 plaque(s,f);
 winterDoors(s,f)
}
