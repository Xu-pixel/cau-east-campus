import {frontage} from './marketFront.mjs';
import {stalls,workshop} from './marketPlan.mjs';
import {planter} from './eastStreet.mjs';

const ivory=0xe6dfce,metal=0xbbb9b2,black=0x333433;
const ink='#fff0d2',red='#892b2b';
const {l,n,r,s:end}=stalls,mid=(n+end)/2;
// Facing east, left to right. Unreadable names are given as services
// only. Keep the shop sequence independent of the map destinations.
const bays=[
 [349.82,'金仁亮眼镜',0xb41f22,ink,0],
 [358.76,'博雅信诚超市',0xb32621,ink,-1],
 [367.18,'金光红文体店',0xe6dfd2,red,-1],
 [374.85,'晨梦园超市',0xe6a223,red,-1],
 [380.96,'电脑维修',0x8d332e,ink,1],
 [385.11,'日用百货',0xcf632c,ink,-1],
 [391.23,'水果店',0x789331,ink,1],
 [397.7,'益达通图书',0xb73f2b,ink,1],
 [403.383,'腾飞科技',0xae3125,ink,-1],
 [end,'',0xc3793f,ink,0]
];

export function shops(s,api){
 const {K,box,block,group,glow}=s,f=frontage(s,'w',l);
 group('沿街店面与连续雨棚');
 // Display recesses terminate just behind the glass line. The full
 // surveyed rectangle is solid to the walker, even at open-looking doors.
 box(0x9e9890,K.plaster,(l+r+.51)/2,-.59,mid,r-l-.51,4.18,end-n);
 box(0xa9a599,K.stone,(l+r-1.36)/2,3.15,mid,r-l+1.58,.24,end-n+.28);
 box(0x89837b,K.zinc,(l+r+.1)/2,3.57,mid,r-l+.12,.15,end-n+.13);
 for(const z of [n,end]){
  box(0xb4a999,K.plaster,(l+r)/2,-.34,z,r-l,3.94,.18);
  box(0xc7bbab,K.stone,(l+r-.27)/2,3.59,z,r-l+.34,.52,.258)
 }
 for(const x of [r-.03,l-1.45])box(0x797773,K.metal,x,3.606,mid,.157,.49,end-n+.43);
 box(0xd9d4c6,K.metal,l-.58,3.091,mid,1.81,.094,end-n+.18);
 box(0xa29d91,K.stone,l-.746,-.19,mid,1.573,.313,end-n+.15);
 box(0xd2ccbc,K.stone,l-1.515,.054,mid,.096,.084,end-n+.16);
 let z=n;
 for(const [i,[next,text,c,color,hinge]] of bays.entries()){
  const w=next-z,u=z+w/2;
  const door=u+hinge*(w*.5-(i===5?1.26:1.557));
  const half=i===1?1.183:.937;
  const fascia=i===1?0xd19636:c;
  f.slab(fascia,K.plain,u,3.149,1.556,w-.015,1.036,.182);
  if(i===1)f.slab(c,K.plain,u,3.157,1.648,w-1.73,1.023,.041);
  f.slab(0xb8ad9c,K.metal,u,4.183,1.55,w,.052,.246);
  // The supermarket has a second red panel. Project the frame past
  // its face so the two surfaces never share a depth at the lower edge.
  f.slab(0x51453b,K.metal,u,3.13,1.594,w,.045,.217);
  const width=Math.min(w-(i===1?2.08:.54),text.length*.969);
  if(text)f.label(text,u,3.664,1.706,width,.771,color,color===ink?'fascia':'carved');
  f.slab(ivory,K.frame,z+.025,2.963,.71,.136,.161,1.704);
  f.slab(0xaaa192,K.stone,z+.032,.106,-.178,.186,3.051,.781);
  f.slab(0xc3bbab,K.metal,z,.147,.236,.088,2.947,.102);
  for(const y of [.71,2.65])f.slab(0x867f73,K.metal,z,y,.238,.13,.053,.134);
  if(!text){
   // The last orange fascia disappears round the corner of the residence.
   // Keep that strip and its shutter, with no inferred letters.
   f.pane(0x68665f,K.grille,u,.123,-.011,w-.17,2.845);
   f.slab(metal,K.metal,u,2.763,.143,w-.22,.226,.306);
   f.slab(black,K.frame,u,.111,.064,w-.168,.116,.111);
   f.slab(metal,K.metal,u,.994,.077,.43,.089,.124);
   z=next;continue
  }
  // Shallow hinged door in a chrome surround, header lit under the overhang.
  f.slab(black,K.frame,door,.137,-.208,2*half+.166,2.941,.225);
  f.pane(0x514639,K.entry,door,.174,-.077,2*half,2.222);
  for(const a of [-1,1]){
   f.slab(metal,K.metal,door+a*(half+.014),.14,.002,.098,2.823,.182);
   f.slab(0xbdbeb6,K.metal,door+a*.045,.146,-.016,.049,2.314,.045);
   f.slab(0xd5cbb7,K.metal,door+a*.159,.921,.033,.034,.665,.063)
  }
  for(const y of [.143,2.45,2.936])f.slab(metal,K.metal,door,y,-.012,2*half,.06,.08);
  f.slab(0x615851,K.frame,door,.123,.365,2*half,.016,.641);
  if(i===1||i===3||i===6){
   for(const h of [2.876,2.909])f.pane(0x736e61,K.metal,door,h,.086,half*2,.021)
  }
  const header=['眼镜','欢迎光临','晨光文具','欢迎光临','手机维修','日用百货','欢迎光临','图书文具','打印复印'][i];
  f.pane(i===0?0x8c837a:i===6?0x6d803b:0x94231e,K.plain,door,2.518,-.057,2*half,.4);
  f.label(header,door,2.72,-.039,1.35,.285,ink,'lit');
  f.slab(0xffeed7,K.light,door,3.034,.795,1.21,.045,.109);
  glow(l-.877,door,4.17,3.17,.56);
  // Pool the light that spills from the long shop windows into the
  // shared ground texture, without adding a live light per doorway.
  const centre=u-hinge*.94,span=hinge?w-2.92:w*.66;
  f.slab(0x737373,K.metal,centre,3.034,1.337,span*.62,.062,.117);
  f.slab(0xffefc8,K.glow,centre,3.018,1.337,span*.606,.024,.092);
  glow(l-1.984,centre,6.674,w*.927,.39);
  display(s,f,z+.156,door-half-.066,i);
  display(s,f,door+half+.066,next-.095,i);
  if(i===0||i===2||i===4||i===6){
   const t=z+.321;
   f.slab(black,K.metal,t,2.971,1.331,.046,.187,.044);
   f.slab(0xffefcd,K.glow,t,2.887,1.318,.191,.069,.098)
  }
  z=next
 }
 block(l-.103,mid,.247,end-n+.2,.39);
 group('文具、饮品与沿街摊架');
 goods(s,f,api);
 laneEnd(s)
}

// A little depth behind the glazing gives parallax while passing the
// windows. Small items share a single forward-facing quad per package.
function display(s,f,a,b,i){
 const {K}=s,w=b-a,u=(b+a)/2;
 if(w<.04)return;
 f.slab(i===1?0xe1b358:0xaca29a,K.plaster,u,.103,-.203,w,.739,.652);
 if(i===1)f.slab(0xa12d26,K.frame,u,.17,.131,w,.246,.038);
 f.slab(metal,K.metal,u,.818,.086,w,.082,.26);
 f.pane(0x293638,K.window,u,.853,-.437,w,2.187);
 f.pane(0x546466,K.glass,u,2.366,-.113,w,.604);
 for(const h of [2.296,2.954])f.slab(metal,K.metal,u,h,.021,w,.064,.101);
 if(w<.62)return;
 // Each trade has a different silhouette through the glass.
 if(i===3&&w>2)poster(s,f,u,w);
 else if((i===4||i===8)&&w>2)repairs(s,f,u,w);
 else if(i===6&&w>2){
  f.pane(0x495444,K.window,u,.88,-.236,w-.035,1.429);
  f.slab(0x88714b,K.wood,u,.883,-.116,w-.09,.467,.16);
  for(let j=0;j<4;j++)f.slab(j%2?0x8d553c:0x5e7044,K.plain,u+w*(j-1.5)*.24,1.341,-.138,.651,.253,.18);
  f.slab(0xffedc5,K.glow,u,2.177,-.22,w*.83,.041,.116)
 }else if(i===0)optics(s,f,u,w);
 else shelves(s,f,a,w,i);
 const panels=Math.ceil(w/1.91);
 for(let j=1;j<panels;j++)f.slab(metal,K.metal,a+j*w/panels,.849,.02,.053,2.124,.086);
 if(i===5||i===8){
  const k=i===5?'配钥匙   缝衣服':'打印复印   手机维修';
  f.pane(0xa43125,K.frame,u,2.296,.081,w-.072,.467);
  f.label(k,u,2.524,.099,w-.192,.301,ink,'lit')
 }
 if(i===2&&w>2){
  f.slab(0xa63832,K.frame,u,2.433,.023,w,.451,.08);
  f.label('文具  纸品  美术用品',u,2.651,.077,w*.827,.316,ink)
 }
 f.slab(0xffedcd,K.glow,u,2.798,-.193,w*.7,.042,.069)
}

function optics(s,f,u,w){
 const {K}=s;
 f.pane(0x546865,K.glass,u,.861,-.226,w,1.536);
 f.slab(0xddd5bc,K.frame,u,.932,-.146,w-.025,.123,.236);
 for(let j=0;j<3;j++){
  const c=0xccb282,y=1.255+j*.317;
  f.slab(c,K.metal,u,y,-.053,w-.057,.038,.179);
  for(const t of [-.29,0,.29]){
   const at=u+w*t;
   f.pane(0xd8d1b9,K.plain,at,y+.026,-.011,.271,.061);
   for(const d of [-1,1]){
    f.pane(0x302a25,K.plain,at+d*.063,y+.084,-.003,.104,.066);
    f.pane(0x897358,K.plain,at+d*.064,y+.097,.004,.074,.031)
   }
  }
 }
 // Two metal rims suspended under the clear transom.
 const x=u,step=Math.min(.301,w*.151);
 for(const d of [-1,1]){
  const pt=j=>f.point(x+d*step+.251*Math.cos(j*Math.PI/6),2.637+.184*Math.sin(j*Math.PI/6),.094);
  for(let k=0;k<12;k++)s.rod(0xd9bb77,K.metal,pt(k),pt(k+1),.019,.019,4)
 }
 f.slab(0xd9bb77,K.metal,x,2.627,.093,.18,.033,.034)
}

function repairs(s,f,u,w){
 const {K}=s;
 for(const d of [-1,1]){
  const t=u+d*w*.219;
  f.slab(0x292b2b,K.metal,t,1.055,-.196,1.006,.611,.095);
  f.pane(0x6d8a9a,K.glass,t,1.11,-.137,.935,.491);
  f.slab(0x252828,K.frame,t,.898,-.166,.18,.226,.068);
  f.slab(0x3e4041,K.frame,t,.906,-.164,.626,.034,.166)
 }
 f.pane(0xc3b8a3,K.plain,u,1.905,-.114,w-.233,.284);
 f.label('电脑维修',u,2.05,-.091,w*.53,.322,red)
}

function poster(s,f,u,w){
 const {K}=s;
 f.slab(0xe9ae29,K.plain,u,.897,.021,w-.089,1.017,.042);
 f.pane(0x244874,K.plain,u-w*.225,.914,.049,1.241,.974);
 // A printed citrus slice, with the white rind behind the segments.
 const orange=(r,a)=>f.point(u-w*.195+r*Math.cos(a),1.395+r*Math.sin(a),.068);
 for(let j=0;j<16;j++){
  const a=j*Math.PI/8,b=(j+1)*Math.PI/8;
  s.quad(0xffeec4,K.plain,orange(.357,a),orange(.409,a),orange(.409,b),orange(.357,b));
  s.quad(j%4<2?0xd88721:0xfbb528,K.plain,orange(.027,a),orange(.354,a),orange(.354,b),orange(.027,b))
 }
 f.label('清凉一夏',u+.691,1.415,.067,w*.379,.397,'#fff4ca')
}

function shelves(s,f,a,w,i){
 const {K}=s;
 const stationery=i===2||i===7,drinks=i===1;
 const palette=drinks?[0xbc3926,0x6c9837,0xec9e2b,0xe7d8b4,0x378081]:
  [0x864330,0x7b966e,0x416786,0xca9748,0xeae0cd,0x38585b];
 for(let j=0;j<4;j++){
  const y=.948+j*.32,m=Math.floor(w/(stationery?.192:.287));
  f.slab(0xb2aa95,K.metal,a+w/2,y,-.238,w-.039,.047,.29);
  for(let k=0;k<m;k++){
   const id=(i*27+j*11+k*31+Math.trunc(k/3))%37;
   if(id%12===1)continue;
   const u=a+(k+.5)*w/m,h=.154+.019*(id%7);
   if(drinks&&j<3){
    const tint=palette[(Math.floor(k/3)+j*2)%palette.length];
    for(const d of [-1,1]){
     const p=u+d*.06;
     f.pane(tint,K.plain,p,y+.049,-.157,.096,h*.839);
     f.pane(tint,K.plain,p,y+.047+h*.822,-.157,.048,h*.177);
     f.pane(0xede9cf,K.plain,p,y+.068+h*.22,-.143,.096,.056)
    }
   }else{
    f.pane(palette[(id+j)%palette.length],i===7?K.book:K.plain,u,y+.049,-.157,w/m*.901,h);
    if(id%3===0||stationery)f.pane(0xe8ddc1,K.plain,u,y+.09+h*.421,-.136,w/m*.778,.033)
   }
  }
 }
}

function goods(s,f,api){
 const {K,box,post,block,quad}=s;
 // Cooler and crates beside the supermarket doors, clear of the corridor.
 for(const z of [353.31,370.53]){
  box(0xc9c7b9,K.metal,l-.54,.124,z,.651,.866,1.146);
  box(0x455a68,K.frame,l-.54,.976,z,.677,.085,1.175);
  for(const d of [-1,1])box(0x98b3bb,K.glass,l-.531,1.055,z+d*.277,.588,.015,.482);
  f.pane(0x4e7896,K.frame,z,.403,.874,.9,.373);
  f.label('冷饮',z,.581,.893,.533,.254,ink);
  block(l-.54,z,.67,1.17,.25);
  for(const dz of [-1,1]){
   box(0x993c2a,K.frame,l-.335,.128,z+.871+dz*.123,.37,.281,.231);
   for(const j of [-1,0,1])post(0x809484,K.metal,l-.335+j*.106,.391,z+.871+dz*.123,.037,.098,5)
  }
  block(l-.335,z+.871,.38,.51,.17)
 }
 // Projecting vertical lettering reads from the approach as well as
 // from in front of the two doors.
 const z=377.92;
 box(0x722a24,K.metal,l-.611,.615,z,.634,2.009,.113);
 for(const dir of ['n','s']){
  const g=frontage(s,dir,z);
  g.pane(0xefe2c8,K.frame,l-.611,.646,.061,.56,1.941);
  for(const [i,ch] of [...'电脑维修'].entries())g.label(ch,l-.611,2.326-i*.472,.083,.45,.54,red,'serif')
 }
 planter(s,api,l-.596,z,.716,.64);
 for(const t of [357.97,366.634,380.43,384.56,391.85,397.87,402.79])planter(s,api,l-.572,t,.682,.713);
 for(const [j,c] of [0xb34027,0xd79031,0x91a853].entries()){
  const t=386.11+j*.91;
  box(0x5c4631,K.wood,l-.74,.125,t,.72,.621,.835);
  for(let i=0;i<3;i++)box(0x966238,K.wood,l-1.11,.184+i*.202,t,.049,.133,.826);
  box(0x463e27,K.frame,l-.74,.718,t,.745,.049,.862);
  for(let i=0;i<4;i++)for(let k=0;k<5;k++){
   const x=l-.978+i*.153,u=t-.324+k*.157,y=.803+.033*Math.sin(i+k);
   const a=[x-.077,y,u],b=[x,y,u+.078],d=[x+.079,y,u],e=[x,y,u-.074];
   const top=[x,y+.084,u];
   for(const [p,q] of [[a,b],[b,d],[d,e],[e,a]])quad(c,K.plain,p,q,top)
  }
  f.pane(0xf0dfac,K.frame,t,.538,1.144,.272,.152)
 }
 block(l-.756,387.02,.76,2.72,.44);
 // The book stand sits under the window, to the left of the doorway.
 const shelf=393.93;
 for(const dz of [-.558,.558])box(black,K.metal,l-.693,.127,shelf+dz,.64,.98,.066);
 for(let j=0;j<4;j++){
  const a=.629-.101*j;
  f.slab(0xb7a273,K.wood,shelf,.254+.253*j,a,1.26,.051,.87);
  f.pane(j%2?0x9f7b5f:0x697b89,K.book,shelf,.31+.253*j,a+.386,1.09,.187)
 }
 block(l-.639,shelf,.977,1.255,.44)
}

function laneEnd(s){
 const {box,K,group,block,glow}=s;
 const {l,r,n,s:b}=workshop,x=(l+r)/2,z=(n+b)/2;
 const f=frontage(s,'n',n);
 group('街尾 · 暖灰矮楼、设备平台与明管');
 box(0xb6a08c,K.plaster,x,-.24,z,r-l,6.622,b-n);
 box(0xa29a89,K.stone,x,-.23,z-.142,r-l+.162,2.803,b-n+.44);
 box(0x9e968b,K.stone,x,6.362,z,r-l+.168,.203,b-n+.174);
 box(0xc2b5a2,K.stone,x,6.551,z,r-l+.338,.123,b-n+.264);
 f.slab(0xc98354,K.plaster,x-.94,3.625,.044,4.559,2.156,.196);
 f.slab(0xa99785,K.stone,x,3.511,.099,r-l+.152,.171,.459);
 f.slab(0x857d71,K.metal,x,2.447,.424,r-l+.079,.13,.682);
 f.slab(0x7a6556,K.frame,x+.318,.094,.401,1.429,1.958,.172);
 f.pane(0x978a78,K.grille,x+.318,.153,.518,1.308,1.804);
 for(const [j,u] of [208.356,211.956,215.436,219.433].entries()){
  f.window(u,3.717,j===0?1.756:1.488,1.573,2,3+j,.169);
  if(j!==1)f.condenser(u+.142,2.731,.136);
  f.slab(0x5e5446,K.metal,u-.669,2.988,.303,.075,.459,.072);
  f.slab(0x585144,K.metal,u-.309,3.282,.293,.763,.056,.057)
 }
 for(const u of [208.986,216.628,220.57]){
  f.slab(0xd4cdbb,K.metal,u,2.517,.336,.138,4.061,.142);
  f.slab(0xcdc6b2,K.metal,u+.167,6.48,.244,.436,.139,.341)
 }
 for(const y of [2.868,3.084]){
  f.slab(0x504d45,K.metal,x,y,.216,r-l-.315,.039,.054)
 }
 for(const a of [208.67,216.772]){
  f.slab(0x514b41,K.grille,a,.785,.412,1.58,.527,.114);
  f.slab(0xffe2ae,K.light,a,2.364,.533,.673,.071,.158);
  glow(a,n-.699,4.24,2.621,.27)
 }
 block(x,n-.269,r-l,.62,.097)
}
