import {bellX,bellZ,treads} from './eastTerrace.mjs';
import {bikes,cover,drain,hedge,lampPost,rail} from './eastStreet.mjs';

// Upper massing remains on the surveyed footprint. Render the podium against
// the *same* level datum as its building, then drape the plaza separately.
export function residence(s,api){
 frontage(s,api);
 terrace(s);
 forecourt(s,api);
 benches(s,api);
 controls(s)
}

function frontage(s,api){
 const {K,box,post,rod,sign,glow,block}=s;
 const mid=83.35762,z=388.545;
 api.group('25 校园/单栋 · 东南路 一号公寓北立面@'+mid+','+z);
 const metal=0x6e7678,stone=0x595b5d;
 for(const d of [-1,1]){
  const X=u=>mid+d*u;
  // A masonry apron with three distinct window bands. Clear glazed
  // stairwells break each long run, and the canopies project in front.
  const lo=8.32,hi=57.82;
  for(const y of [.06,3.432,7.382,10.921]){
   const h=y===.06?.221:y>10?.83:.828;
   box(stone,K.stone,X((lo+hi)*.5),y,z-.386,hi-lo,h,.216);
   box(0x86898a,K.metal,X((lo+hi)*.5),y+h-.086,z-.51,hi-lo,.092,.133)
  }
  for(let j=0;j<=9;j++){
   const x=X(7.65+j*50.71/9);
   if(Math.abs(x-X(35.5))<4)continue;
   box(0x55595a,K.stone,x,.043,z-.38,.644,11.634,.339);
   for(const y of [3.26,7.163,11.086])box(0x81837f,K.frame,x,y,z-.559,.68,.079,.114)
  }
  for(const u of [11,15.35,20.81,26.62,44.11,50.78,56.03]){
   const x=X(u);
   box(0x344048,K.frame,x,3.31,z-.538,.314,.17,.194);
   box(0xffdb9f,K.glow,x,3.262,z-.586,.251,.049,.078);
   glow(x,z-.98,3.78,2.47,.326)
  }
  const side=X(61.35762);
  // Projecting vertical bay on each white end panel.
  for(let j=0;j<3;j++){
   const y=.514+j*3.72;
   box(0x383e46,K.frame,side,y,z-.477,3.648,2.681,.133);
   for(const a of [-1,1]){
    box(0x648089,j===1||d===-1?K.lit:K.window,side+a*.882,y+.063,z-.559,1.708,2.556,.036);
    box(0xadafae,K.frame,side+a*.887,y+1.844,z-.601,1.736,.072,.069)
   }
  }
  for(const m of [-1,1]){
   box(0xd9d6c7,K.metal,side+m*1.948,-.123,z-.447,.156,11.818,.314);
   for(let j=0;j<4;j++)box(0x777d81,K.frame,side+m*1.948,.33+j*2.983,z-.611,.154,.036,.032)
  }
  // Rows of outdoor condensers in recessed bays, not uniform bright strips.
  for(let i=0;i<14;i++){
   const y=12.76+i*3.02;
   for(let t=0;t<4;t++){
    const x=X(20.87+t*8.19);
    if((i+t*2)%5===3)continue;
    box(0xa9aaa0,K.frame,x,y,z+8.12,.868,.584,.37);
    box(0x737976,K.slat,x,y+.084,z+7.918,.62,.392,.064);
    box(0x9c9890,K.metal,x,y-.067,z+8.071,1.042,.073,.541)
   }
  }
  // The side entrances have shelter wings with strip lights and ramp rails.
  const center=X(35.5);
  box(0x373f48,K.metal,center,3.491,z-2.733,8.365,.526,.217);
  box(0xededcf,K.light,center,3.435,z-2.803,7.39,.036,.064);
  for(const j of [-1,1]){
   const x=center+j*3.556;
   box(0x83857e,K.frame,x,.05,z-2,.223,3.27,.969);
   for(const dz of [1.46,3.14,4.586])post(0x979d99,K.metal,x,.016,z-dz,.034,.865,7);
   for(const y of [.436,.878])rod(0xa8aba5,K.metal,[x,y,z-1.45],[x,y-.101,z-4.596],.039);
   block(x,z-3.43,.104,2.44,.19)
  }
  for(const a of [-1,1]){
   const x=center+a*1.59;
   box(0x39464d,K.frame,x,.196,z-.982,.968,1.45,.074);
   box(0xb7c5c1,K.lit,x,.224,z-1.026,.867,1.149,.034);
   box(0x8e4835,K.frame,x,.972,z-1.051,.867,.167,.037)
  }
 }
 // Frame and recess the screen. A band of grain and a horizon distinguish
 // it at night even when viewed from the far side of the square.
 for(const d of [-1,1]){
  box(0x262e32,K.frame,mid+6.965*d,4.091,z-.413,.343,7.47,.597);
  box(0x626363,K.metal,mid+7.19*d,4.12,z-.545,.075,7.39,.281)
 }
 for(let j=0;j<49;j++){
  const x=mid+(j-24)*.267,h=.113+.052*Math.cos(.34*j);
  box(j%2?0xa8b275:0x406956,K.metal,x,10.665,z-.59,.26,h,.053)
 }
 box(0x293e47,K.frame,mid,3.346,z-3.297,17.084,.593,.166);
 for(const [shift,label] of [[-5.7,'公寓二食堂 · 2F'],[0,'一号学生公寓'],[5.7,'公寓一食堂 · 1F']]){
  const x=mid+shift;
  box(0x373d3a,K.frame,x,3.429,z-3.41,4.968,.417,.067);
  sign(label,x,3.64,z-3.457,shift?3.688:3.274,.414,'n','#fff3ca','lit');
  box(0xffebbe,K.light,x,3.297,z-3.236,4.614,.043,.048);
  glow(x,z-3.56,5.68,4.166,.72)
 }
 for(let j=0;j<8;j++)box(0x838785,K.frame,mid,3.231,z-1.254-j*.241,15.2,.062,.034);
 for(const d of [-1,1]){
  box(0x9a9c96,K.metal,mid+d*6.91,.031,z-1.091,1.018,2.069,.182);
  box(0x31546b,K.frame,mid+d*6.91,1.342,z-1.207,.915,.646,.062);
  for(let i=0;i<4;i++)box(0x7d8383,K.frame,mid+d*6.91,.291+i*.204,z-1.199,.671,.049,.042)
 }
}

function terrace(s){
 const {K,box,glow,group}=s,x=bellX,z=bellZ;
 group('智农园 · 校钟前的发光台地');
 for(const [j,[w,d,h]] of treads.entries()){
  const bottom=j?treads[j-1][2]:-.035;
  box(0x858176,K.stone,x,bottom,z,w*2-.09,h-bottom-.026,d*2-.08);
  box(0xbcb7a8,K.stone,x,h-.026,z,2*w,.026,2*d);
  for(const f of [-1,1]){
   for(let i=-2;i<=2;i++)box(0xffdfaa,K.glow,x+i*.39*w,h-.064,z+f*(d-.033),.384*w,.025,.028);
   box(0xffdba2,K.glow,x+f*(w-.038),h-.064,z,.021,.026,2*d-.236)
  }
 }
 for(let i=-3;i<=3;i++){
  box(0x827e73,K.plain,x+i*1.59,.3385,z,.024,.002,5.77);
  glow(x+i*2.12,z-4.51,2.68,1.973,.63);
  glow(x+i*2.12,z+4.51,2.68,1.973,.455)
 }
}

function forecourt(s,api){
 const {K,group,box,flat,block,post,sign,glow,pad}=s;
 group('一号公寓 · 广场靠楼的非机动车区');
 for(const [x,w] of [[20.58,10.69],[34.47,13.83],[59.13,10.16],[69.32,6.9],[104.99,19.45],[132.51,16.889],[148.36,7.01]]){
  flat(0x8e8d87,K.pave,x,.023,384.55,w,2.71);
  for(const d of [-1,1]){
   flat(0xd7d3c1,K.plain,x,.028,384.55+d*1.275,w,.064);
   flat(0xd7d3c1,K.plain,x+d*w*.5,.028,384.55,.055,2.61)
  }
  for(let j=0;j<w/2-1;j++)box(0x8c8c83,K.frame,x-w*.5+1+j*2,.028,385.561,1.91,.06,.16)
 }
 const clusters=[[16.62,5],[28.72,12],[60.05,4],[66.83,6],[97.18,10],[126.09,11],[145.62,6]];
 for(const [a,count] of clusters){
  api.group('09 小品/东南路 · 楼前停车 '+a);
  for(let j=0;j<count;j++){
   if(j===4||j===8)continue;
   const X=a+j*.912+api.R(-.026,.026);
   s.cycle(X,384.47+api.R(-.104,.104),.03,j%4===0?3:1,api.rnd()<.53)
  }
 }
 group('一号公寓 · 北门外廊');
 for(const [x,d] of [[47.858,2.59],[83.358,3.24],[118.858,2.59]]){
  const w=d>3?14.4:6.37;
  flat(0x928c81,K.stone,x,.041,386.39,w,2.93);
  for(const f of [-1,1]){
   const u=x+f*w*.211;
   flat(0x4a4c4a,K.plain,u,.057,386.946,2.53,1.36);
   for(let j=0;j<6;j++)flat(0x66645f,K.plain,u,.061,386.476+j*.173,2.338,.041)
  }
  for(const f of [-1,1]){
   const u=x+f*(w*.511+.41);
   box(0x514f48,K.frame,u,.023,382.76,.478,.361,.443);
   box(0xafa591,K.stone,u,.383,382.76,.512,.055,.481);
   post(0x535b43,K.hedge,u,.439,382.76,.18,.31,7,.258);
   block(u,382.76,.522,.491,.42)
  }
 }
 for(const x of [31,74.6,92.4,139]){
  for(const d of [-1,1]){
   const u=x+d*.221;
   box(0x47524f,K.frame,u,.018,378.226,.421,.81,.403);
   box(d>0?0x365779:0x478065,K.frame,u,.436,378.226,.431,.071,.418);
   box(0x202a29,K.frame,u,.645,378.007,.29,.128,.044)
  }
  box(0x8c938b,K.metal,x,.831,378.22,1.02,.065,.531);
  block(x,378.22,1.01,.527,.46)
 }
 // A light-coloured glass pavilion at the eastern end of the open square.
 // No shop or service name is assumed from the indistinct lettering.
 group('一号公寓 · 广场东端玻璃亭');
 const x=136.454,z=361.847;
 pad(132,357.2,140.7,365.66);
 flat(0xbfbcb4,K.pave,x,.028,z,6.541,5.138);
 box(0xada89f,K.stone,x,.034,z,4.934,.177,3.29);
 box(0x6f8589,K.glass,x,.211,z,4.738,2.51,3.11);
 for(const d of [-1,1]){
  for(let j=-2;j<=2;j++){
   const X=x+j*.919;
   box(0x788784,j===-1||j===0?K.lit:K.glass,X,.328,z+d*1.57,.856,2.264,.034);
   box(0xc1c5bf,K.metal,X+.441,.21,z+d*1.614,.056,2.586,.071)
  }
  for(const h of [.291,1.203,2.33])box(0xb6bbba,K.frame,x,h,z+d*1.607,4.731,.063,.062);
  for(let j=-1;j<=1;j++)box(0xbfc3bc,K.metal,x+d*2.382,.198,z+j*.91,.093,2.539,.062);
  for(let j of [-1,1])box(0xe3dec9,K.frame,x+d*2.348,.16,z+j*1.539,.139,2.593,.134);
  box(0xabb5b1,K.frame,x+d*2.393,.213,z,.091,.475,3.172)
 }
 box(0xc2c3b7,K.metal,x,2.693,z,5.03,.193,3.456);
 box(0x6a7876,K.metal,x,2.886,z,5.114,.057,3.524);
 box(0xffe8b8,K.glow,x,2.652,z-1.641,4.41,.042,.052);
 block(x,z,4.867,3.247,.69);
 glow(x,z-1.568,5.72,4.5,.41);
 group('一号公寓 · 楼前树岛和冬夜庭灯');
 for(const [x,z,d] of [[20.34,362.51,-1],[44.87,362.38,-1],[66.91,362.67,-1],
  [84.21,362.34,-1],[114.46,362.36,-1],[144.47,362.59,-1],
  [20.34,375.51,1],[43.16,375.32,1],[67.76,375.52,1],[95.24,375.55,1],[125.72,375.48,1],[144,375.5,1]]){
  post(0x353b3b,K.metal,x,.012,z,.093,.581,9);
  post(0xffddaa,K.glow,x,.592,z,.089,.183,9);
  post(0x3c4646,K.frame,x,.775,z,.113,.055,9);
  block(x,z,.221,.22,.246);glow(x,z-d*.283,4.35,4.143,.572)
 }
 for(const x of [18.21,39.27,61.15,85.024,128.8,149.19]){
  const X=x===85.024?90.83:x;
  box(0xddbd86,K.wood,X,.361,363.89,2.072,.092,.528);
  box(0xffc975,K.glow,X,.229,364.05,2.026,.044,.045);
  glow(X,364.357,2.23,1.746,.327)
 }
 rail(s,33.62,381.948,6.24,true);rail(s,64.44,381.948,5.46,true);rail(s,134.67,381.948,8.35,true);
 for(let j=0;j<6;j++)drain(s,19.72+j*24.96,357.231,-.096,true);
 // Service road markings are interrupted at the east courtyard entrance.
 for(const u of [37.1,92.44,143.33])cover(s,u,353.722)
}

function benches(s,api){
 const {group,K,box,flat,post,glow,block,tree,pad}=s;
 group('球场边 · 穿孔黄椅和树下坐凳');
 pad(4.32,346.49,158.11,352.92);
 // Carry the apron through the breaks between the seating bays.
 for(const [l,r] of [[4.43,74.55],[83.31,158.34]]){
  flat(0xb3aba0,K.pave,(l+r)/2,.014,348.17,r-l,3.713)
 }
 for(const [a,b] of [[6,21.1],[26.4,59.7],[65.3,71.4],[85.1,105],[110.5,138.8],[144.1,157.45]]){
  // Match the sections of the low steel seat on the existing court mesh.
  const count=Math.max(1,Math.round((b-a)/8.7)),step=(b-a)/count;
  for(let j=0;j<count;j++){
   const X=a+step*(j+.5),z=347.53+j%2*.35;
   const length=step-.31;
   box(0x71592e,K.frame,X,.194,z+.285,length,.094,.05);
   box(0xf6c463,K.glow,X,.201,z+.317,length-.192,.035,.013);
   for(let n=-1;n<=1;n++)box(0x976927,K.frame,X+n*length*.278,.494,z+.098,.042,.034,.57);
   if(j%2===0){
    const x=X+.11;
    for(let h=0;h<2;h++){
     const u=x+h*.763;
     post(0x494439,K.frame,u,.038,349.143,.096,.351,8);
     post(0xda9a28,K.metal,u,.374,349.143,.252,.078,10);
     post(0xf4c15e,K.metal,u,.452,349.143,.254,.038,10);
     block(u,349.143,.49,.49,.14)
    }
   }
   const x=X+Math.min(2.78,step*.33);
   post(0xc7baa4,K.plaster,x,.41,349.25,.208,.87,10,.166)
  }
  flat(0xa9a492,K.pave,(a+b)/2,.033,350.607,b-a,1.413);
  flat(0x827e73,K.plain,(a+b)/2,.04,351.22,b-a,.057);
  for(let j=0;j<3;j++)flat(0xbfad77,K.plain,(a+b)/2,.043,350.361+.096*j,b-a,.041)
 }
 // Extend the repeated lights around the clock and towards the red gable.
 for(const x of [85.81,98.12,111.16,125.14,138,154.59])lampPost(s,x,350.93,.0,1.437,5.614,.83);
 for(const x of [13.459,48.619,91.67,132.218,150.579])glow(x,351.63,6.58,7.38,.231)
}

function controls(s){
 const {K,group,post,glow,flat,box}=s;
 group('民主楼东口 · 警示灯与升降柱');
 for(const x of [-2.27,0,2.27]){
  post(0xb01d23,K.lantern,x,.517,346.71,.124,.065,12);
  for(let j=-1;j<=1;j++){
   const X=x+j*.057;
   box(0xe3482d,K.lantern,X,.511,346.615,.032,.044,.044)
  }
  glow(x,346.21,.73,1.84,.28)
 }
 flat(0xede6cc,K.plain,0,-.093,344.61,6.17,.131);
 for(let j=0;j<9;j++)flat(0xe5e0d5,K.plain,-2.738+j*.683,-.094,350.44,.332,2.291)
}
