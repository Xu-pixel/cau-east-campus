import {frontage} from './marketFront.mjs';
import {stalls,workshop} from './marketPlan.mjs';
import {planter} from './eastStreet.mjs';

const ivory=0xe6dfce,metal=0xbbb9b2,black=0x333433;
const ink='#fff5de',red='#a7342d';
const {l,n,r,s:end}=stalls,mid=(n+end)/2;
// West elevation, north to south. The December walk shows one continuous
// fascia, two doors under 农泽学优, and a second general store after repairs.
// The last bend only shows the end bays obliquely. Retain the earlier names
// there and leave the shutter at the very end unlettered.
const bays=[
 [349.82,'金仁亮眼镜店','optics',0],
 [358.76,'博雅信诚超市','supermarket',-1],
 [367.18,'金光红文体店','stationery',-1],
 [374.85,'晨梦园超市','groceries',-1],
 [380.96,'农泽学优商贸中心','services',0],
 [385.11,'日用百货','sundries',0],
 [391.23,'水果店','fruit',1],
 [397.7,'益达通图书','books',1],
 [403.383,'腾飞科技','tech',-1],
 [end,'','shutter',0]
];

export function shops(s,api){
 const {K,box,block,group,glow}=s,f=frontage(s,'w',l);
 group('沿街店面与连续雨棚');
 // Display recesses terminate just behind the glass line. The full
 // surveyed rectangle is solid to the walker, even at open-looking doors.
 box(0x9e9890,K.plaster,(l+r+.487)/2,-.59,mid,r-l-.533,4.18,end-n);
 box(0xa9a599,K.stone,(l+r-1.36)/2,3.15,mid,r-l+1.58,.24,end-n+.28);
 box(0x89837b,K.zinc,(l+r+.1)/2,3.57,mid,r-l+.12,.15,end-n+.13);
 for(const z of [n,end]){
  box(0xb4a999,K.plaster,(l+r)/2,-.34,z,r-l,3.94,.18);
  box(0xc7bbab,K.stone,(l+r-.27)/2,3.59,z,r-l+.34,.52,.258)
 }
 for(const x of [r-.03,l-1.45])box(0x797773,K.metal,x,3.606,mid,.157,.49,end-n+.43);
 box(0xe5e1d4,K.plaster,l-.58,3.091,mid,1.81,.094,end-n+.131);
 box(0xa29d91,K.stone,l-.746,-.19,mid,1.573,.313,end-n+.15);
 box(0xd2ccbc,K.stone,l-1.515,.054,mid,.096,.084,end-n+.16);
 // The shop fascia is matte brown with vertical folds. The gym sheeting
 // would run its seams horizontally and reflect the violet evening sky.
 f.slab(0x654438,K.plain,mid,3.149,1.556,end-n+.19,1.036,.182);
 f.slab(0xac9e90,K.metal,mid,4.183,1.55,end-n+.23,.052,.246);
 // Return the lower trim over the ends of the ribs. A shiny, very thin
 // exposed edge here strobes as the camera moves across the shopfront.
 f.slab(0x9f8977,K.plain,mid,3.093,1.559,end-n+.23,.114,.254);
 let z=n;
 for(const [next,text,kind,hinge] of bays){
  const w=next-z,u=z+w/2;
  const lamp=kind==='supermarket';
  if(text){
   const width=Math.min(w-.86,text.length*.815);
   f.label(text,u,3.664,1.706,width,.758,lamp?ink:'#e1dcd4',lamp?'fascia':'')
  }
  // Low-contrast, face-only ribs stop short of the frame and lettering.
  const ribs=Math.round(w/.163);
  for(let j=0;j<ribs;j++)f.pane(0x50342b,K.plain,z+(j+.5)*w/ribs,3.215,1.664,.045,.954);
  f.slab(0x897262,K.plain,z,3.21,1.651,.044,.968,.049);
  // The uprights line the windows. The cantilevered beams leave the
  // narrow pavement under the canopy free of freestanding columns.
  f.slab(ivory,K.frame,z+.025,2.901,.71,.136,.191,1.704);
  f.slab(0xd9d2bf,K.stone,z+.032,.106,-.178,.186,3.051,.781);
  f.slab(0xcfcabe,K.metal,z,.147,.236,.088,2.947,.102);
  for(const y of [.71,2.65])f.slab(0x867f73,K.metal,z,y,.238,.13,.053,.134);
  if(kind==='shutter'){
   f.pane(0x68665f,K.grille,u,.123,-.011,w-.17,2.845);
   f.slab(metal,K.metal,u,2.763,.143,w-.22,.226,.306);
   f.slab(black,K.frame,u,.111,.064,w-.168,.116,.111);
   f.slab(metal,K.metal,u,.994,.077,.43,.089,.124);
   z=next;continue
  }
  if(kind==='services'){
   f.slab(ivory,K.frame,z+2.782,.108,-.114,.256,2.998,.463);
   shopWindow(s,f,z,z+2.751,'keys',z+1.704,.796);
   shopWindow(s,f,z+2.751,next,'repair',next-1.317,.869)
  }else{
   shopWindow(s,f,z,next,kind,u+hinge*(w*.5-1.557),lamp?1.183:.937)
  }
  if(w>5.5)f.slab(ivory,K.frame,u,2.947,.81,.122,.15,1.484);
  // Spill light onto the lane in the existing ground atlas, with no
  // extra scene lights. Use the same narrow fixtures along the soffit.
  for(const offset of (w>5.5?[-.237,.237]:[0])){
   const t=u+offset*w;
   f.slab(0x8d897e,K.metal,t,3.034,1.165,1.347,.062,.124);
   f.slab(0xfff6dc,K.glow,t,3.012,1.165,1.279,.026,.089)
  }
  glow(l-1.984,u,7.143,w*.957,.529);
  z=next
 }
 block(l-.103,mid,.247,end-n+.2,.39);
 group('文具、饮品与沿街摊架');
 goods(s,f,api);
 laneEnd(s)
}

function shopWindow(s,f,a,b,kind,door,half){
 const {K}=s;
 f.slab(black,K.frame,door,.137,-.208,2*half+.166,2.941,.225);
 f.pane(0x776b58,K.entry,door,.174,-.077,2*half,2.222);
 for(const d of [-1,1]){
  f.slab(metal,K.metal,door+d*(half+.014),.14,.002,.098,2.823,.182);
  f.slab(0xbdbeb6,K.metal,door+d*.045,.146,-.016,.049,2.314,.045);
  f.slab(0xd5cbb7,K.metal,door+d*.159,.921,.033,.034,.665,.063)
 }
 for(const y of [.143,2.45,2.936])f.slab(metal,K.metal,door,y,-.012,2*half,.06,.08);
 f.slab(0x615851,K.frame,door,.123,.365,2*half,.016,.641);
 const supplies=kind==='stationery',keys=kind==='keys';
 f.pane(supplies?0xeee5d1:0xb8b8ac,supplies?K.plain:K.lit,door,2.514,-.057,2*half,.413);
 if(kind==='repair'){
  f.label('手机维修',door,2.82,-.034,1.197,.189,red);
  f.label('电脑维修',door,2.624,-.034,1.197,.189,red)
 }else{
  const title={supermarket:'欢迎光临',stationery:'M&G 晨光文具',sundries:'日用百货',tech:'打印复印'}[kind];
  if(title)f.label(title,door,2.721,-.035,supplies?1.67:1.3,.318,supplies?'#40364b':red)
 }
 if(supplies||keys){
  for(const d of [-1,1]){
   const t=door+d*half*.5;
   f.pane(supplies?0xaa342e:0x34835f,K.plain,t,1.026,-.041,half-.042,.139);
   f.label(supplies?'晨光文具':'欢迎光临',t+d*.061,1.094,-.024,.462,.111,ink)
  }
 }
 f.slab(0xffeed7,K.light,door,3.034,.72,.254,.045,.141);
 s.glow(l-.877,door,4.21,3.23,.637);
 display(s,f,a+.156,door-half-.066,kind);
 display(s,f,door+half+.066,b-.095,kind)
}

// Set the lit rear pane back behind the goods so the frames and counter
// stay visible at a shallow angle. All the shops share the blue-grey plinth.
function display(s,f,a,b,kind){
 const {K}=s,w=b-a,u=(b+a)/2;
 if(w<.04)return;
 f.slab(0x7489a6,K.plaster,u,.103,-.203,w,.715,.652);
 f.slab(0x4e5258,K.metal,u,.818,.086,w,.066,.26);
 // The optician and stationer have open, bright display windows.
 const open=kind==='optics'||kind==='stationery';
 f.pane(open?0xe8e1cd:0x9d9c8e,open?K.entry:K.lit,u,.875,-.437,w,2.165);
 f.slab(metal,K.metal,u,2.954,.021,w,.064,.101);
 if(w<.56)return;
 if(kind==='keys'){
  f.slab(0xe7decf,K.plain,u,1.391,.115,w-.044,1.339,.249);
  for(const [i,line] of ['配钥匙','日用','百货'].entries())
   f.label(line,u,2.486-i*.416,.26,w-.104,i?.394:.257,red)
 }else if(kind==='fruit'&&w>2){
  f.slab(0x88714b,K.wood,u,.883,-.116,w-.09,.467,.16);
  for(let j=0;j<4;j++)f.slab(j%2?0x8d553c:0x5e7044,K.plain,u+w*(j-1.5)*.24,1.341,-.138,.651,.253,.18)
 }else if(kind==='optics')optics(s,f,u,w);
 else if(kind==='tech'&&w>2)repairs(s,f,u,w);
 else shelves(s,f,a,w,kind);
 const panels=Math.ceil(w/2.126);
 for(let j=1;j<panels;j++)f.slab(metal,K.metal,a+j*w/panels,.849,.02,.053,2.124,.086);
 f.slab(0xfff3d4,K.glow,u,2.807,-.224,w*.62,.037,.087)
}

function optics(s,f,u,w){
 const {K}=s;
 f.slab(0xddd5bc,K.frame,u,.932,-.146,w-.025,.123,.236);
 for(let j=0;j<3;j++){
  const y=1.255+j*.317;
  f.slab(0xccb282,K.metal,u,y,-.053,w-.057,.038,.179);
  for(const t of [-.29,0,.29]){
   const at=u+w*t;
   f.pane(0xd8d1b9,K.plain,at,y+.039,-.011,.271,.048);
   for(const d of [-1,1]){
    f.pane(0x302a25,K.plain,at+d*.063,y+.084,-.003,.104,.066);
    f.pane(0x897358,K.plain,at+d*.064,y+.097,.008,.074,.031)
   }
  }
 }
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

function shelves(s,f,a,w,kind){
 const {K}=s,stationery=kind==='stationery'||kind==='books';
 const drinks=kind==='supermarket',repair=kind==='repair';
 const palette=repair?[0x373c3c,0x686d6c,0x999892,0xd7d4cc]:
  drinks?[0xbc3926,0x6c9837,0xec9e2b,0xe7d8b4,0x378081]:
  [0x864330,0x7b966e,0x416786,0xca9748,0xeae0cd,0x38585b];
 for(let j=0;j<4;j++){
  const y=.948+j*.34,m=Math.floor(w/(stationery?.207:.305));
  f.slab(0xb2aa95,K.metal,a+w/2,y,-.238,w-.039,.047,.29);
  for(let k=0;k<m;k++){
   const id=(Math.floor(a)*27+j*11+k*31+Math.trunc(k/3))%37;
   if(id%12===1)continue;
   const u=a+(k+.5)*w/m,h=.154+.019*(id%7);
   if(drinks&&j<3){
    const tint=palette[(Math.floor(k/3)+j*2)%palette.length];
    for(const d of [-1,1]){
     const p=u+d*.06;
     f.pane(tint,K.plain,p,y+.049,-.157,.096,h*.83);
     f.pane(tint,K.plain,p,y+.049+h*.83,-.157,.048,h*.17);
     f.pane(0xede9cf,K.plain,p,y+.068+h*.22,-.143,.096,.056)
    }
   }else{
    f.pane(palette[(id+j)%palette.length],kind==='books'?K.book:K.plain,u,y+.049,-.157,w/m*.901,h);
    if(id%3===0||stationery)f.pane(0xe8ddc1,K.plain,u,y+.09+h*.421,-.136,w/m*.778,.033)
   }
  }
 }
 if(stationery||repair)for(const u of [a+.038,a+w-.038])f.slab(black,K.metal,u,.887,-.089,.047,1.526,.074)
}

function goods(s,f,api){
 const {K,box,post,block,quad}=s;
 // Folded ladder, extinguisher and rainwater shoes along the low sill.
 for(const t of [367.18,380.96]){
  f.slab(0xc6c1ac,K.metal,t,.128,.713,.118,.123,1.026);
  f.pane(black,K.frame,t,.15,1.233,.083,.082)
 }
 for(const y of [.166,.526])f.slab(0x605544,K.metal,372.53,y,.373,1.696,.048,.112);
 for(let j=-3;j<=3;j++)f.slab(metal,K.metal,372.53+j*.237,.214,.373,.061,.312,.086);
 block(l-.398,372.53,.22,1.726,.071);
 post(0xb52e21,K.plain,l-.345,.125,367.571,.098,.417,7);
 post(0x363639,K.frame,l-.345,.542,367.571,.065,.083,5);
 f.slab(black,K.metal,367.618,.616,.345,.193,.037,.042);
 f.pane(0xe6d8ac,K.plain,367.571,.219,.449,.124,.148);
 // Repeated cardboard seams and a few water jugs pick out the service
 // entrance. Keep all goods on the raised apron, clear of the kerb.
 for(const [t,count] of [[359.01,2],[370.382,2],[374.01,1],[377.75,4]]){
  for(let i=0;i<count;i++){
   const y=.123+.318*i;
   box(i%2?0xb18e62:0xc5a06d,K.plain,l-.566,y,t,.444,.318,.503);
   f.pane(0xd6b784,K.plain,t,y+.004,.793,.07,.309);
   f.pane(0x785b44,K.frame,t,y+.262,.798,.497,.017);
   if(!i)f.pane(0xe2ded3,K.plain,t-.122,y+.066,.803,.134,.086)
  }
  block(l-.566,t,.454,.507,.087)
 }
 for(const t of [377.474,377.717,377.96]){
  const a=l-1.055;
  post(0xb7cacc,K.glass,a,.125,t,.113,.282,7);
  post(0xe7e4d3,K.plain,a,.222,t,.116,.086,7);
  post(0xd1d6ca,K.glass,a,.407,t,.113,.071,7,.041);
  post(0xb13730,K.plain,a,.478,t,.043,.038,6)
 }
 block(l-1.055,377.717,.239,.729,.075);
 // The repair board projects perpendicular to the glazing. It reads
 // north and south from the narrow passage between the two buildings.
 const z=378.409,stand=l-.935;
 box(0x755749,K.metal,stand,.615,z,.634,2.084,.113);
 for(const dir of ['n','s']){
  const g=frontage(s,dir,z);
  g.pane(0xefe9d8,K.frame,stand,.646,.061,.56,2.014);
  for(const [i,ch] of [...'电脑维修'].entries())g.label(ch,stand,2.439-i*.466,.083,.45,.534,red,'serif')
 }
 planter(s,api,stand,z,.716,.592);
 for(const t of [349.226,353.013,361.682,375.273,381.54,384.566,391.85])planter(s,api,l-.572,t,.682,.676);
 for(const [j,c] of [0xb34027,0xd79031,0x91a853].entries()){
  const t=386.11+j*.91;
  box(0x5c4631,K.wood,l-.74,.125,t,.72,.621,.835);
  for(let i=0;i<3;i++)box(0x966238,K.wood,l-1.11,.184+i*.202,t,.049,.133,.826);
  box(0x463e27,K.frame,l-.74,.718,t,.745,.049,.862);
  for(let i=0;i<4;i++)for(let k=0;k<5;k++){
   const x=l-.978+i*.153,u=t-.324+k*.157+.018*(i%2);
   const seed=(i*13+k*17+j)%11;
   const ring=(y,r)=>[[x-r,y,u],[x,y,u+r],[x+r,y,u],[x,y,u-r]];
   const base=ring(.755,.076),top=ring(.824+.003*seed,.048+.001*seed);
   const tint=seed%3?c:c+0x161817;
   for(let a=0;a<4;a++){
    const b=(a+1)%4;
    quad(tint,K.plain,base[a],base[b],top[b],top[a])
   }
   quad(tint,K.plain,...top)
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
