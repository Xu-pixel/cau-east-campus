import {SX,SZ} from './survey.mjs';
import {frontage,roofEdge} from './marketFront.mjs';
import {residence,porch,sideDoor,curb,stairLevel} from './marketPlan.mjs';

const pearl=0xdeddd5,shade=0x595b5d,aluminium=0xbcbeb8,red=0x9d5242;
const slate=[0x67676b,0x66666b,0x727478,0x6e7075,0x6b6b6e,0x767579];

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
 box(pearl,K.stone,x,H,mid-.37,w+.49,.276,b-n+1.309);
 box(0x8f8b80,K.zinc,x,H+.271,mid,w-.12,.073,b-n-.159);
 roofEdge(s,{l,n:n-.89,r,s:b},H+.259);
 box(0xb8b6af,K.panel,x,H+.28,mid,5.863,1.875,4.73);
 box(pearl,K.stone,x,H+2.122,mid,6.173,.136,5.1);
 for(const d of [-1,1]){
  const g=frontage(s,d===-1?'w':'e',d===-1?l:r);
  for(let i=0;i<6;i++){
   const y=i===0?1.263:base+.97+(i-1)*rise;
   g.window(mid-1.92,y,1.481,1.73,2,i+3,.083);
   g.window(mid+1.94,y,1.777,1.73,2,i+6,.083);
   g.condenser(mid+.013,y+.84,.044)
  }
  for(const t of [mid-3.663,mid+3.61])g.slab(0xa19485,K.metal,t,.16,.132,.096,H,.108);
  f.slab(0x764438,K.metal,x+d*14.618,.196,.078,.114,3.66,.112);
  f.slab(0x764438,K.metal,x+d*6.31,.212,.098,.121,H-.24,.11);
  for(const u of [4.381,7.721,11.442,14.382]){
   const a=x+d*u;
   f.window(a,1.27,1.783,1.678,2,Math.floor(a),.096);
   if(u===4.381||u===7.721)f.condenser(a+d*1.613,2.294,.071)
  }
  f.condenser(x+d*9.417,1.586,.058);
  f.slab(0xb6aea0,K.stone,x+d*9.501,3.587,.159,12.029,.156,.353);
  // Columns flank a stack of recessed red landings. The two surrounding
  // banks of enclosed balconies alternate small sliders and wide panes.
  const west=d===-1;
  const a=x+d*10.815,width=9.583;
  f.slab(pearl,K.panel,a,base-.141,.434,width,H-base+.23,.964);
  for(const j of [-1,1])f.slab(pearl,K.panel,x+d*4.436+j*1.531,base,.447,.408,H-base,.966);
  for(let i=0;i<5;i++){
   const y=base+i*rise,u=x+d*4.436,id=i*9+(west?3:6);
   f.window(u,y+.817,1.71,1.82,2,id);
   f.slab(pearl,K.panel,u,y-.13,.58,3.059,1.073,.771);
   f.pane(0x929793,K.metal,u,y+.923,.981,3.037,.037);
   for(let j=0;j<3;j++){
    const m=a+(j-1)*width/3;
    f.window(m,y+1.058,width/3-.116,1.789,3,id+j,.927);
    if(j!==0)f.pane(0xacada6,K.frame,m-width/6,y-.106,.933,.024,1.07);
    f.pane(0xb5b5ae,K.stone,m,y+.21,.936,.036,.056)
   }
   f.slab(0xbebeb6,K.frame,a,y+2.911,.968,width,.068,.134);
   f.condenser(a-2.441,y+.266,.94);
   f.condenser(a+(i%3===1?1.061:2.538),y+.199,.955)
  }
  f.slab(pearl,K.panel,a,H-.045,.844,width+.157,.286,.484);
  f.slab(0x9f9c94,K.metal,a,H+.225,.931,width+.163,.057,.4)
 }
 for(let i=0;i<5;i++){
  const y=base+i*rise;
  for(const d of [-1,1])f.window(x+d*1.15,y+.663,1.317,1.854,2,1+2*i);
  if(i===0)continue;
  f.slab(pearl,K.panel,x,y-.18,.554,5.764,1.162,.885);
  f.slab(aluminium,K.metal,x,y+.952,.546,5.773,.083,.97)
 }
 const back=frontage(s,'s',b);
 for(let i=0;i<6;i++){
  const y=i===0?1.29:base+1.06+(i-1)*rise;
  for(let j=-4;j<=4;j++){
   const u=x+3.42*j;
   back.window(u,y,2.084,1.72,2,i*9+j+4,.069);
   if(i>0&&j%2===0)back.condenser(u+.6,y-.78)
  }
  back.slab(0xd8cbbb,K.stone,x,y+1.919,.1,w,.145,.286)
 }
 group('留学生公寓 · 弧口与双语门头');
 const top=stairLevel(porch,3);
 f.slab(shade,K.frame,x,.24,.057,4.291,3.189,.205);
 f.pane(0x495050,K.entry,x,top,.177,4.11,2.843);
 for(let j=-2;j<=2;j++){
  f.slab(0xc7bb9e,K.metal,x+j,top,.215,.108,2.811,.138);
  if(j!==0)f.slab(0xd4cbba,K.metal,x+j*.206,1.273,.307,.039,.649,.042)
 }
 for(const y of [top,1.738,2.781,3.194])f.slab(0xd7cdb3,K.metal,x,y,.228,4.136,.09,.134);
 for(const d of [-1,1]){
  f.slab(0xe0dccf,K.stone,x+d*2.558,1.89,.118,.623,.546,.095);
  f.pane(0x524844,K.metal,x+d*2.558,2.135,.176,.451,.063)
 }
 f.slab(pearl,K.stone,x,3.568,1.064,6.278,.247,2.241);
 f.slab(0xeee8dc,K.panel,x,3.66,2.023,6.32,1.504,.349);
 f.slab(0xffe7bf,K.light,x,3.519,1.784,5.716,.057,.116);
 for(const [name,y,w,h] of [['留学生公寓',4.586,4.347,.922],['Foreign students apartment',3.947,5.615,.479]]){
  f.label(name,x,y,2.227,w,h,'#87271f','carved')
 }
 // Segmented arch with a continuous soffit and a straight parapet.
 const y=6.527,half=2.958;
 const point=(i,o)=>f.point(x-half*Math.cos(Math.PI*i/16),y+.815*Math.sin(Math.PI*i/16),o);
 for(let j=0;j<16;j++){
  const a=point(j,1.082),b=point(j+1,1.082);
  s.quad(pearl,K.stone,b,a,[a[0],7.866,a[2]],[b[0],7.866,b[2]]);
  s.quad(0xb7afa1,K.stone,a,b,point(j+1,.035),point(j,.035))
 }
 for(const d of [-1,1])f.slab(pearl,K.stone,x+d*2.921,5.127,.638,.221,1.446,.877);
 for(let i=0;i<porch.count;i++){
  const start=porch.z+i*porch.run,depth=n-start;
  box(0xaaa49a,K.stone,x,curb+i*porch.rise,n-depth/2,porch.half*2,porch.rise,depth);
  box(0xd7ccbc,K.stone,x,curb+(i+1)*porch.rise-.035,start,porch.half*2,.034,.089)
 }
 block(x,n-.114,4.22,.341,.28);
 glow(x,n-1.754,6.81,5.127,.72)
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
 for(let j=0;j<5;j++){
  const u=n+1.64+2.446*j;
  for(const y of [1.574,5.233]){
   f.pane(0x323438,K.frame,u,y,.15,.649,1.933);
   f.pane(0x96a5a3,K.window,u,y+.031,.168,.495,1.731);
   f.pane(0xd0ccbc,K.metal,u+.254,y+.047,.193,.054,1.741);
   f.slab(0x9f9e9b,K.stone,u,y,.19,.627,.057,.186);
   if(j%3===2)f.pane(0xb5ab97,K.grille,u,y+1.43,.214,.475,.416)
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
 block(east+.652,pipe,1.28,1.664,.24);
 f.slab(0x3a3837,K.frame,z,.041,.219,6.44,8.432,.18);
 f.pane(0x525350,K.entry,z,top,.341,4.464,3.046);
 for(let j=-3;j<=3;j++)f.slab(aluminium,K.metal,z+j*.731,top,.396,.055,3.013,.069);
 for(const y of [1.771,3.09,3.719])f.slab(aluminium,K.metal,z,y,.401,4.431,.079,.066);
 f.slab(0x83352b,K.frame,z,2.372,.404,3.55,.262,.025);
 f.slab(0x666567,K.stone,z,4.392,.457,5.947,3.728,.67);
 f.window(z,5.031,2.664,2.242,3,6,.791);
 f.slab(0x444348,K.metal,z,4.089,.988,5.95,.35,1.487);
 f.slab(0xb5ae9d,K.metal,z,3.989,1.021,5.899,.109,1.416);
 for(const d of [-1,1]){
  // The northern jamb stops behind the inner edge of the ramp.
  const a=z+d*2.866,depth=d<0?.473:1.149;
  f.slab(0x525258,K.stone,a,-.208,depth/2,.574,4.467,depth);
  f.slab(0xffedce,K.light,z+d*1.136,3.957,1.026,.53,.041,.466);
  f.slab(0xd1c7ad,K.frame,a,2.256,depth+.017,.456,.69,.081);
  f.pane(0x37678d,K.frame,a,2.269,depth+.067,.408,.191);
  block(east+depth/2,a,depth+.071,.569,.22);
  for(let j=0;j<2;j++)f.window(z+4.396+j*2.416,1.548+(d===1?3.71:0),1.661,1.915,2,4+j,.143)
 }
 block(east+.201,z,.425,5.636,.31);
 glow(east+2.137,z,6.852,5.743,.73);
 group('公主楼东入口 · 石阶与无障碍坡道');
 for(let i=0;i<count;i++){
  const a=x-i*run;
  box(0xa49c8e,K.stone,(east+a)/2,curb+i*rise,z,a-east,rise,half*2);
  box(0xcac2ad,K.stone,a,curb+(i+1)*rise-.038,z,.061,.038,half*2)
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
 // Low green panels along the ramp and a freestanding red collection box.
 for(let i=0;i<3;i++){
  const u=start+1.241+i*2.572;
  f.slab(0xadb898,K.frame,u,.097,1.792,2.525,1.04,.093);
  f.pane(i===0?0x478762:0x356b56,K.frame,u,.149,1.852,2.426,.935);
  f.pane(0xe2d6ab,K.frame,u+.733,.175,1.873,.73,.841);
  for(let j=0;j<3;j++)f.pane(0xeae5c5,K.frame,u-.462,.422+j*.169,1.878,1.204-.127*j,.048)
 }
 block(east+1.799,start+3.842,.145,7.741,.071);
 const boxZ=start-1.438;
 f.slab(0xb43330,K.frame,boxZ,.044,.84,.921,1.547,.751);
 f.slab(0x94352e,K.metal,boxZ,1.562,.91,1.047,.153,.917);
 f.pane(0x412d28,K.frame,boxZ,1.27,1.236,.693,.117);
 f.pane(0xffdfac,K.metal,boxZ,.836,1.237,.497,.081);
 block(east+.88,boxZ,.976,1.056,.341)
}
