import {SX,SZ} from './survey.mjs';
import {frontage,roofEdge} from './marketFront.mjs';
import {residence,porch,sideDoor,curb,stairLevel} from './marketPlan.mjs';

const pearl=0xe5e5df,shade=0x68696a,aluminium=0xc6c9c7,red=0x986859;
const slate=[0x444449,0x414247,0x515157,0x494b51,0x48484c,0x4b4a50];

// Sliding sashes share a transom. Use a single layer for the aluminium
// frame so the wide banks still read as a continuous band from the lane.
function ribbon(f,K,u,y,w,panes,o,lit=false){
 const pitch=(w-.064)/panes;
 f.pane(0x5a5c5b,K.frame,u,y-.038,o,w+.071,1.927);
 f.pane(0xddddda,K.frame,u,y,o+.021,w,1.855);
 for(let j=0;j<panes;j++){
  const x=u+(j-(panes-1)/2)*pitch;
  f.pane(lit?0x77878b:[0x465562,0x596975,0x4a545d][j%3],lit?K.lit:K.window,x,y+.061,o+.044,pitch-.066,1.73)
 }
 f.pane(0xd7d8d6,K.metal,u,y+1.268,o+.068,w,.072)
}

// Both doors have a pair of small warning plaques on the right. The
// triangle and the dark line stay legible without another atlas entry.
function plaques(s,f,u,y,o){
 const {K}=s;
 for(const d of [-.193,.193]){
  const a=u+d;
  f.pane(0xf2efe3,K.panel,a,y,o,.33,.449);
  s.quad(d<0?0xefc952:0x414349,K.frame,f.point(a+.131,y+.142,o+.017),
   f.point(a-.131,y+.142,o+.017),f.point(a,y+.374,o+.017));
  f.pane(0x525357,K.frame,a,y+.059,o+.021,.245,.039)
 }
}

// The survey fixes the footprint, not the floor count. The north side is
// identified by enclosed white bays on a recessed terracotta ground floor.
export function studentHouse(s){
 const {l,n,r,s:b}=residence,{x}=porch;
 const {box,K,group,block,glow}=s;
 const f=frontage(s,'n',n),w=r-l,mid=(n+b)/2,rise=3.106,base=3.79,H=base+5*rise;
 group('留学生公寓 · 连窗与白色阳台');
 box(red,K.plaster,x,-.65,mid,w,H+.65,b-n);
 box(shade,K.stone,x,-.32,mid,w+.094,1.52,b-n+.12);
 box(0x793f35,K.frame,x,1.196,n-.062,w,.073,.053);
 box(pearl,K.stone,x+.156,H,mid-.37,w+.808,.276,b-n+1.309);
 box(0x8f8b80,K.zinc,x,H+.271,mid,w-.12,.073,b-n-.159);
 roofEdge(s,{l,n:n-.89,r:r+.348,s:b},H+.259);
 box(0xb8b6af,K.panel,x,H+.28,mid,5.863,1.875,4.73);
 box(pearl,K.stone,x,H+2.122,mid,6.173,.136,5.1);
 // The east end faces the shops. Its glazed return, red stairwell
 // and flush side door are visible together when turning into the lane.
 const g=frontage(s,'e',r),west=frontage(s,'w',l);
 g.slab(pearl,K.panel,mid,base-.13,.162,b-n+.049,H-base+.21,.38);
 for(let i=0;i<6;i++){
  const y=i===0?1.287:base+.97+(i-1)*rise;
  west.window(mid-1.92,y,1.481,1.73,2,i+3,.083);
  west.window(mid+1.94,y,1.777,1.73,2,i+6,.083);
  west.condenser(mid+.013,y+.84,.044);
  if(!i){
   for(const d of [-1,1])g.window(mid+d*1.845,y,1.76,1.73,2,2,.083)
  }else{
   ribbon(g,K,mid,y,b-n-.37,8,.383,i===1);
   for(const d of [-1,1])g.condenser(mid+d*3.765,y-.718,.376)
  }
 }
 for(const t of [mid-3.663,mid+3.61])west.slab(0xa19485,K.metal,t,.16,.132,.096,H,.108);
 const stair=x+9.684;
 for(const d of [-1,1]){
  for(const u of [4.332,7.601,d<0?10.921:11.534,d<0?14.121:14.458]){
   f.window(x+d*u,1.267,1.73,1.738,2,d>0?2:5,.096)
  }
  f.slab(0x816c5f,K.metal,x+d*6.49,.182,.092,.094,3.5,.116);
  for(const u of [5.887,d<0?12.528:12.996])f.condenser(x+d*u,2.273,.114);
  if(d<0)for(const u of [9.345,12.528])f.condenser(x-u,1.541,.114)
 }
 f.slab(0x8b4a3e,K.plaster,stair,3.6,.0745,3.304,H-3.6,.149);
 for(let i=0;i<5;i++){
  const y=base+i*rise;
  for(const d of [-1,1]){
   const u=stair+d*.89;
   f.pane(0xcdccc1,K.frame,u,y+1.204,.18,1.321,1.46);
   f.pane(0x748388,K.lit,u,y+1.268,.204,1.211,1.331);
   f.pane(0xc9c5b8,K.metal,u,y+2.232,.226,1.25,.054)
  }
 }
 f.slab(pearl,K.worn,stair,3.68,.442,3.309,1.051,1.035);
 f.slab(0x4a4140,K.frame,stair,.126,.097,1.627,2.99,.169);
 f.pane(0x736f66,K.entry,stair,.179,.205,1.504,2.865);
 f.pane(0x473f3c,K.metal,stair,.174,.228,.066,2.301);
 f.pane(0x4e4643,K.metal,stair,2.432,.232,1.56,.095);
 f.slab(0x9a958e,K.stone,stair,curb,.287,1.984,.118,.59);
 // On the west the stair landing opens onto a stack of square loggias.
 // To the east the lower white strip wraps around the projecting bays.
 const loggia=x-4.375;
 f.slab(pearl,K.panel,loggia-1.525,base,.436,.348,H-base,.872);
 for(let i=0;i<5;i++){
  const y=base+i*rise;
  f.window(loggia,y+.903,1.816,1.849,2,i===0?2:i+3);
  f.slab(pearl,K.panel,loggia,y-.126,.439,3.284,1.167,.973);
  f.pane(0xa3a7a1,K.metal,loggia,y+1,.955,3.282,.045)
 }
 function gallery(a,b,bays,units,illuminated){
  const width=b-a,u=x+(a+b)/2,step=width/bays;
  f.slab(pearl,K.panel,u,base-.141,.458,width,H-base+.184,.916);
  for(let i=0;i<5;i++){
   const y=base+i*rise;
   for(let j=0;j<bays;j++){
    const m=x+a+(j+.5)*step;
    ribbon(f,K,m,y+1.044,step-.131,3,.946,illuminated(i,j));
    if(j&&!i)f.pane(0xaaa9a1,K.frame,m-step/2,base-.094,.947,.047,H-base)
   }
   for(const dx of units)f.condenser(x+dx,y+.239,.944)
  }
  f.slab(0xa9a698,K.metal,u,H-.041,.866,width+.083,.094,.369)
 }
 gallery(-w/2,-5.938,4,[-13.77,-12.786,-8.794,-7.812],(i,j)=>i===3&&j<2);
 gallery(2.73,8.067,2,[4.89,5.892],(i,j)=>j===1&&i<3);
 gallery(11.302,w/2,2,[11.938,14.963],(i,j)=>i===1&&j===0);
 f.slab(pearl,K.panel,x,base+rise-.061,.444,5.501,H-base-rise+.082,.991);
 for(let i=1;i<5;i++){
  const y=base+i*rise;
  ribbon(f,K,x,y+1.044,5.313,6,.974,i===3);
  for(const d of [-1,1])f.condenser(x+d*.496,y+.314,.97)
 }
 const back=frontage(s,'s',b);
 for(let i=0;i<6;i++){
  const y=i===0?1.29:base+1.06+(i-1)*rise;
  for(let j=-4;j<=4;j++){
   const u=x+3.42*j;
   back.window(u,y,2.084,1.72,2,i*9+j+4,.069);
   if(i>0&&j%2===0)back.condenser(u+.6,y-.78)
  }
  back.slab(0xd8cbbb,K.stone,x,y+1.919,.1215,w,.145,.243)
 }
 group('留学生公寓 · 白色拱廊与玻璃门');
 const top=stairLevel(porch,3);
 f.slab(0xd1b5a2,K.plaster,x,.16,.061,6.087,3.42,.206);
 f.slab(0x9e9a91,K.stone,x,.158,.128,6.103,.869,.156);
 f.slab(shade,K.frame,x,.329,.191,3.997,3.014,.158);
 f.pane(0xa5b0a9,K.entry,x,top,.292,3.885,2.802);
 for(let j=-2;j<=2;j++){
  f.slab(0xdddacf,K.metal,x+j*.954,top,.332,.067,2.809,.074);
  if(Math.abs(j)===1)f.slab(0xd5d1c2,K.metal,x+j*.107,1.252,.359,.041,.668,.15)
 }
 for(const y of [top,2.702,3.198])f.pane(pearl,K.metal,x,y,.392,3.903,.063);
 f.pane(0xba3830,K.frame,x,1.771,.386,3.871,.057);
 f.pane(0xeac943,K.panel,x+.544,.792,.411,.665,.897);
 f.pane(0xa68945,K.frame,x+.544,1.555,.428,.469,.052);
 for(const d of [-1,1])f.slab(0x403a35,K.metal,x+d*2.151,1.526,.231,.137,.211,.093);
 plaques(s,f,x-2.45,1.948,.199);
 // The near face of the balcony is plain white in the current street view.
 f.slab(pearl,K.stone,x,3.531,1.057,6.282,.196,2.257);
 f.slab(0xefece4,K.panel,x,3.663,1.085,6.32,1.413,2.262);
 for(const d of [-1,1])f.slab(0xfff0d5,K.glow,x+d*1.1,3.477,1.373,1.744,.061,.102);
 // A dark, recessed landing just above the door contrasts with the
 // straight balcony below. The lip and soffit share the curved edge.
 f.pane(0x583933,K.plaster,x,4.988,.036,4.661,1.899);
 f.window(x,5.144,1.586,1.236,2,3,.068);
 const point=(i,o)=>f.point(x-2.32*Math.cos(Math.PI*i/16),6.074+.716*Math.sin(Math.PI*i/16),o);
 for(let j=0;j<16;j++){
  const a=point(j,1.299),b=point(j+1,1.299);
  s.quad(pearl,K.panel,b,a,[a[0],7.829,a[2]],[b[0],7.829,b[2]]);
  s.quad(0xaaa59d,K.stone,a,b,point(j+1,.044),point(j,.044))
 }
 s.quad(pearl,K.panel,f.point(x-2.32,7.829,.92),f.point(x+2.32,7.829,.92),
  f.point(x+2.32,7.829,1.299),f.point(x-2.32,7.829,1.299));
 for(const d of [-1,1])f.slab(pearl,K.panel,x+d*2.55,5.057,.624,.485,2.775,1.291);
 for(let i=0;i<porch.count;i++){
  const start=porch.z+i*porch.run,depth=n-start;
  box(0x989692,K.stone,x,curb+i*porch.rise,n-depth/2,porch.half*2,porch.rise,depth);
  box(0xd7d2c3,K.stone,x,curb+(i+1)*porch.rise-.035,start,porch.half*2-.024,.042,.089)
 }
 block(x,n-.114,4.22,.341,.28);
 glow(x,n-1.754,6.81,5.127,.87)
}

// The east end of the existing three-storey podium. The tower, north
// side and main entrance continue to come from south.mjs.
export function podium(s){
 const {box,K,group,block,rod,quad,post,glow}=s;
 const east=SX(151),n=SZ(366),end=SZ(400),f=frontage(s,'e',east);
 const {x,z,half,count,rise,run}=sideDoor,top=stairLevel(sideDoor,3);
 group('公主楼东入口 · 石材分缝、窄窗与门厅');
 // Only the skin of each panel is needed, including above the opening.
 const w=(end-n)/22;
 f.slab(0x424345,K.frame,(n+end)/2,-.314,.047,end-n,11.805,.131);
 for(let i=0;i<22;i++){
  const u=n+(i+.5)*w;
  for(let j=0;j<16;j++){
   const v=.104+j*.71;
   f.pane(slate[(i*3+j*5+Math.floor((i+2*j)/5))%slate.length],K.stone,u,v,.126,w-.018,.691)
  }
 }
 // Staggered narrow slots punctuate the charcoal stone on the ramp side.
 for(let j=0;j<5;j++){
  const u=n+1.64+2.228*j;
  for(const y of [1.574,5.233]){
   const lit=y<2?j===2:j!==2;
   f.pane(0x29282b,K.frame,u,y,.151,.627,1.933);
   f.pane(0xb6b5af,K.metal,u,y+.052,.173,.523,1.811);
   f.pane(lit?0x83806f:0x36404a,lit?K.lit:K.window,u,y+.103,.196,.452,1.712);
   f.pane(0xadaea8,K.metal,u,y+1.203,.218,.466,.062);
   if(j%3===2)f.pane(0x686966,K.grille,u,y+1.295,.224,.464,.512)
  }
  f.slab(0x434241,K.grille,u,.124,.154,1.823,.639,.176)
 }
 for(let i=0;i<9;i++){
  const u=n+1.541+i*2.724;
  f.window(u,8.907,1.339,1.55,2,i+1,.155);
  if(i%3===0)f.slab(0x9b9993,K.grille,u+1.096,8.092,.365,.69,2.492,.44)
 }
 const pipe=n+1.162;
 post(0x898b87,K.metal,east+.685,1.285,pipe,.452,10.515,14);
 for(const y of [1.266,3.702,7.26,10.226])post(0xbcbcbc,K.metal,east+.685,y,pipe,.476,.074,14);
 f.slab(0x4b4b4b,K.perforated,pipe,.117,.639,1.614,1.193,1.187);
 // The low guard around the downpipe marks the end of the ramp.
 for(const h of [.128,.944])f.slab(pearl,K.metal,pipe,h,1.365,1.718,.049,.061);
 for(let j=-4;j<=4;j++){
  const u=pipe+j*.207;
  f.slab(pearl,K.metal,u,.066,1.366,.031,.935,.044);
  if(j%2===0)f.pane(0xba4536,K.frame,u,.498,1.417,.047,.19)
 }
 block(east+.717,pipe,1.457,1.752,.24);
 // Deep white reveals behind the dark stone. Keep the uphill end of
 // the real ramp open to the landing, even underneath the northern jamb.
 f.slab(0x333337,K.marble,z,.041,.219,6.211,8.432,.18);
 f.slab(0x464648,K.marble,z,4.32,.365,5.956,3.998,.594);
 f.pane(0x272627,K.frame,z,4.96,.698,2.897,2.587);
 f.pane(0x839497,K.lit,z,5.061,.733,2.717,2.395);
 for(const d of [-.5,.5])f.pane(0x848681,K.metal,z+d*.926,5.05,.768,.048,2.426);
 for(const h of [5.755,6.966])f.pane(0x96978e,K.metal,z,h,.778,2.76,.063);
 f.slab(0x38393f,K.stone,z,4.208,.991,6.01,.217,1.673);
 f.slab(0xf2eee3,K.panel,z,4.111,1.023,5.638,.108,1.538);
 f.pane(0xe4e5dd,K.panel,z,top,.348,5.231,3.379);
 f.pane(0xa3aeae,K.entry,z,top+.033,.377,4.875,3.272);
 for(let j=-3;j<=3;j++)f.slab(aluminium,K.metal,z+j*.801,top,.421,.053,3.296,.085);
 for(const y of [top,1.904,2.957,3.956])f.pane(aluminium,K.metal,z,y,.469,4.877,.071);
 f.pane(0xab524d,K.frame,z,1.815,.48,4.811,.037);
 for(const d of [-1,1])f.slab(0xd0cebd,K.metal,z+d*.124,1.484,.471,.046,.617,.203);
 f.pane(0xede7d7,K.panel,z,3.057,.492,3.121,.836);
 f.label('女生公寓',z,3.46,.531,2.707,.766,'#c43836','lit');
 for(const d of [-1,1]){
  const a=z+d*2.858,depth=d<0?.473:1.821;
  f.slab(0x404145,K.marble,a,-.208,depth/2-.016,.514,4.455,depth+.032);
  f.slab(0xe8e9df,K.panel,a-d*.31,top,depth/2,.129,3.382,depth+.023);
  for(const o of [.819,1.509])f.slab(0xfff8df,K.flood,z+d*1.37,4.072,o,.151,.046,.143);
  block(east+depth/2,a,depth+.071,.569,.22);
  for(let j=0;j<2;j++)f.window(z+4.396+j*2.416,1.548+(d===1?3.71:0),1.661,1.915,2,4+j,.143)
 }
 f.slab(0x433f40,K.frame,z,4.147,1.894,.159,.164,.208);
 f.pane(0xdadcd7,K.panel,z+3.857,3.217,.217,.923,.512);
 f.pane(0x465776,K.frame,z-3.491,2.364,.187,.53,.242);
 plaques(s,f,z-3.55,3.185,.186);
 block(east+.201,z,.425,5.636,.31);
 glow(east+1.83,z,6.915,6.194,.924);
 group('公主楼东入口 · 石阶与无障碍坡道');
 for(let i=0;i<count;i++){
  const a=x-i*run;
  box(0xa49c8e,K.stone,(east+a)/2,curb+i*rise,z,a-east,rise,half*2);
  box(0xcac2ad,K.stone,a,curb+(i+1)*rise-.038,z,.061,.045,half*2-.024)
 }
 const start=z-11,finish=z-half,L=east+.149,R=east+1.71;
 quad(0xb3ada3,K.stone,[L,top,finish],[R,top,finish],[R,curb,start],[L,curb,start]);
 quad(0x827b71,K.stone,[R,-.204,finish],[R,-.204,start],[R,curb,start],[R,top,finish]);
 const y=t=>curb+(top-curb)*t;
 for(const a of [L+.133,R-.055]){
  for(let j=0;j<=7;j++)post(aluminium,K.metal,a,y(j/7),start+(finish-start)*j/7,.034,.977,6);
  for(const h of [.54,.961])rod(aluminium,K.metal,[a,curb+h,start],[a,top+h,finish],.039);
  block(a,(start+finish)/2,.079,finish-start,.08)
 }
 for(const d of [-1,1]){
  const u=z+d*(half-.08),a=x-count*run;
  for(const t of [0,.5,1])post(aluminium,K.metal,x-(x-a)*t,y(t),u,.038,1.032,7);
  rod(aluminium,K.metal,[x,curb+1.028,u],[a,top+1.028,u],.046);
  block((x+a)/2,u,x-a+.071,.107,.126)
 }
 // The poster strip changes from green to a pale picture grid. Keep it
 // below the handrail so the slope is visible at eye level.
 const board=start+3.843;
 f.slab(0x858789,K.stone,board,.048,1.79,7.71,.844,.093);
 f.pane(0x769459,K.panel,board-2.451,.196,1.864,2.776,.644);
 f.pane(0xd2d7b5,K.panel,board+1.39,.196,1.864,4.862,.644);
 for(let j=0;j<3;j++)f.pane(0xe4e7bc,K.panel,board-2.376,.322+j*.152,1.885,1.681-j*.189,.058);
 for(let j=0;j<9;j++)f.pane([0x58636e,0x865755,0x414c56][j%3],K.frame,board+.737+j*.321,.259,1.889,.256,.262);
 for(let j=0;j<6;j++)f.pane(0x426652,K.frame,board+.965+j*.391,.658,1.895,.29,.071);
 f.pane(0xbfcfd2,K.panel,board-.217,.216,1.891,1.433,.611);
 for(let j=0;j<3;j++)f.pane(0x8aa97e,K.panel,board-.751+j*.422,.32+.106*(j%2),1.924,.274,.254);
 block(east+1.799,board,.145,7.741,.071);
 const boxZ=start-1.438;
 f.slab(0xb43330,K.frame,boxZ,.044,.84,.921,1.547,.751);
 f.slab(0x94352e,K.metal,boxZ,1.562,.91,1.047,.153,.917);
 f.pane(0x412d28,K.frame,boxZ,1.27,1.236,.693,.117);
 f.pane(0xffdfac,K.metal,boxZ,.836,1.237,.497,.081);
 block(east+.88,boxZ,.976,1.056,.341)
}
