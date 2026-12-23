// South frontage seen from the gym–west gate street. The axes of the
// two towers, door and tree beds are shared with the existing campus plan.
import {foodX as L,foodPorch as steps,landingTop} from './facultyPlan.mjs';
const ivory=0xe8dfcf,pale=0xd4cdc0,red=0xbd7760,ink=0x343b3f,alu=0xa5a9a5;
const {PI,sin,cos,abs}=Math;
const top=landingTop(steps);
function towers(s,footprint){
 const {group,K,box,sign}=s;
 group('食品学院 · 两翼楼梯塔');
 for(const side of [-1,1]){
  const x=L+side*11.234;
  const face=(c,k,u,y,v,w,h,d)=>box(c,k,x+u,y,101.32+v,w,h,d);
  footprint(x,91.59,7.9,19.46,22.87);
  box(red,K.brick,x,-.15,91.59,7.9,19.46,19.46);
  box(0xd8c9af,K.stone,x,-.14,91.62,7.97,1.07,19.52);
  box(ivory,K.stone,x,19.26,91.59,7.94,3.53,19.52);
  box(0xbcb8ae,K.frame,x,22.7,91.59,8.52,.148,20.19);
  box(0xf6eee1,K.stone,x,22.83,91.59,9.25,.298,20.99);
  box(0xa09b91,K.frame,x,23.13,91.59,8.73,.061,20.43);
  for(const y of [4.15,8.11,12.06,16,19.23,22.54]){
   box(pale,K.stone,x,y,91.59,8.118,.105,19.677);
   face(0x945d4c,K.frame,0,y-.046,.075,8.01,.046,.093)
  }
  for(const end of [-1,1]){
   for(let j=0;j<6;j++){
    const y=1.34+3.724*j;
    for(let i=0;i<4;i++){
     const z=84.58+i*4.57,u=x+end*3.986;
     if(i===0&&end===-side||j<3&&end===-side)continue;
     box(alu,K.metal,u,y,z,.128,1.69,2.31);
     box(0x354956,(i+2*j)%7?K.window:K.lit,u+end*.076,y+.063,z,.033,1.55,2.17);
     box(pale,K.metal,u+end*.114,y+.07,z,.053,1.56,.066);
     box(pale,K.metal,u+end*.11,y+1.24,z,.062,.066,2.2);
     box(pale,K.stone,u+end*.081,y-.075,z,.41,.094,2.5);
     if(end===side&&j>=1&&j<5&&(i+j)%3===1){
      box(0xd6ccba,K.metal,u+side*.38,y-.98,z+.22,.66,.659,.913);
      box(0xacaa9c,K.grille,u+side*.72,y-.937,z+.22,.044,.57,.81)
     }
    }
   }
  }
  // Square perforated stairwell screens stand off the wall. Deep reveals
  // catch daylight, with the shaded windows a full layer behind them.
  const screen=(base,n)=>{
   face(0x64483d,K.frame,0,base-.137,.125,4.33,1.014*n+.32,.334);
   face(0x37434b,K.glass,0,base,.33,4.06,1.014*n,.174);
   for(let i=-2;i<=2;i++)
    face(ivory,K.stone,i*1.014,base,.481,i===2||i===-2?.293:.489,n*1.014,.435);
   for(let j=0;j<=n;j++)
    face(ivory,K.stone,0,base+j*1.014-.242,.484,4.357,.484,.44);
   face(0xe7d3b7,K.stone,0,base-.353,.49,4.41,.148,.51);
   face(pale,K.stone,0,base+1.014*n+.196,.461,4.45,.101,.593);
   for(const dir of [-1,1])
    s.rod(0xa69583,K.metal,[x+dir*1.84,base-.373,102],[x+dir*1.84,base-1.046,101.354],.047)
  };
  screen(5.04,4);
  face(alu,K.frame,0,1.6,.066,2.67,2.39,.14);
  face(0x374956,K.window,0,1.66,.15,2.52,2.23,.031);
  face(ivory,K.metal,0,1.654,.19,.061,2.259,.05);
  face(ivory,K.metal,0,3.29,.19,2.567,.069,.05);
  for(let i=-2;i<=2;i++){
   face(pale,K.stone,i*1.129,20.01,.036,1.038,1.66,.156);
   face(0x354754,K.window,i*1.129,20.08,.127,.897,1.528,.056);
   face(0xc3bfb7,K.metal,i*1.129,21.16,.169,.926,.048,.074)
  }
  face(red,K.brick,0,10.011,.126,7.73,5.91,.155);
  const inscription=(text,y,w,h)=>{
   sign(text,x+.032,y-.035,101.551,w,h,'s','#321e18');
   sign(text,x,y,101.582,w,h,'s','#f7ebc9')
  };
  inscription('食品科学',14.84,3.63,.854);
  inscription('与营养工程学院',13.67,6.58,.856);
  for(const [i,t,w] of [[0,'COLLEGE OF',2.28],[1,'FOOD SCIENCE',2.96],[2,'AND NUTRITIONAL ENGINEERING',6.41]])
   sign(t,x,12.83-i*.577,101.559,w,.41,'s','#fff4db');
  for(const dir of [-1,1]){
   face(0x9e988d,K.metal,dir*2.35,4.184,.186,.14,.18,.385);
   face(0xe3d4b4,K.lantern,dir*2.35,4.32,.38,.21,.135,.167)
  }
 }
}

function drum(s){
 const {box,quad,block,rod,K,group}=s;
 group('圆弧门厅 · 扇形檐口与镂空窗');
 const P=(a,r,y)=>[L+sin(a)*r,y,95.53+cos(a)*r];
 const span=.983,segments=40;
 // A masonry drum over the open porch. The radial pilasters frame the
 // curved glass and lattice. Preserve a clear central approach.
 const profile=[[6.69,8.69,0x9c8b72],[6.93,8.69,ivory],[6.93,8.56,pale],[7.48,8.56,0xb4aa97],
 [7.48,8.71,ivory],[7.58,8.71,0xc6bda9],[7.58,8.57,0xb7ac98],[8.01,8.57,ivory],
 [8.01,8.825,ivory],[8.235,8.825,0xbbb4a5],[8.235,8.17,0x3f5966,K.glass],
 [10.748,8.17,alu],[10.748,8.35,pale],[10.957,8.35,0x837d73]];
 box(0xa89881,K.stone,L,6.705,91.11,14.62,4.216,18.49);
 for(let j=0;j<segments;j++){
  const a=span*(2*j/segments-1),b=a+span*2/segments;
  for(let i=0;i<profile.length-1;i++){
   const [y,r,c,k=K.stone]=profile[i],[v,u]=profile[i+1];
   quad(c,k,P(a,r,y),P(b,r,y),P(b,u,v),P(a,u,v))
  }
  quad(0xc5baa4,K.stone,P(a,8.69,6.69),P(a,3.61,6.69),P(b,3.61,6.69),P(b,8.69,6.69));
  quad(0x918b81,K.frame,P(a,8.35,10.957),P(b,8.35,10.957),P(b,3.22,10.957),P(a,3.22,10.957));
  quad(0x4c4b42,K.frame,P(a,8.035,4.851),P(b,8.035,4.851),P(b,8.035,6.694),P(a,8.035,6.694));
  quad(0xddd9cb,K.metal,P(a,8.118,4.698),P(b,8.118,4.698),P(b,8.118,4.983),P(a,8.118,4.983));
  if(j%2===0)rod(alu,K.metal,P(a,8.197,8.24),P(a,8.197,10.79),.038);
  rod(alu,K.metal,P(a,8.207,9.67),P(b,8.207,9.67),.046)
 }
 for(const i of [-2,-1,1,2]){
  const a=Math.sign(i)*(abs(i)===1?.273:.757);
  const [x,,z]=P(a,8.15,0);
  const panel=(w,d,h,y,c,k,r=8.15)=>{
   const angle=w/(2*8.15),pt=(i,j,b)=>P(a+angle*i,r+d*j/2,y+b*h);
   for(const i of [-1,1]){
    quad(c,k,pt(-i,i,0),pt(i,i,0),pt(i,i,1),pt(-i,i,1));
    quad(c,k,pt(i,i,0),pt(i,-i,0),pt(i,-i,1),pt(i,i,1))
   }
   quad(c,k,pt(-1,1,1),pt(1,1,1),pt(1,-1,1),pt(-1,-1,1))
  };
  panel(1.36,1.02,5.76,top,red,K.brick);
  panel(1.54,1.09,.39,top,0xb19d87,K.stone);
  panel(1.628,1.17,.21,6.38,ivory,K.stone);
  block(x,z,1.557,1.37,.66)
 }
 for(let j=-10;j<=10;j++){
  const a=j*.089;
  if(abs(abs(a)-.27)<.072||abs(abs(a)-.757)<.07)continue;
  for(const y of [5.414,6.14])for(const dir of [-1,1]){
   const mid=P(a,8.113,y+dir*.351);
   for(const side of [-1,1])rod(0xb69e74,K.metal,mid,P(a+.043*side,8.113,y),.022,.022,5)
  }
 }
 for(let i=-4;i<=4;i++){
  const [x,y,z]=P(i*.208,7.136,6.573);
  s.post(0xffe5b1,K.lantern,x,y,z,.127,.103,10)
 }
 for(const side of [-1,1])for(let j=0;j<4;j++){
  const z=84.801+4.49*j,x=L+side*7.212;
  box(ink,K.frame,x,top,z,.187,4.94,4.436);
  box(0x425463,K.glass,x-side*.117,top+.159,z,.078,4.44,4.207);
  for(let i=-1;i<2;i++)box(alu,K.metal,x-side*.187,top+.12,z+1.087*i,.061,4.623,.061);
  box(0xffe5c0,K.lantern,L+side*4.214,6.615,z,.842,.105,.22);
  s.glow(L+side*3.7,z,5.34,5.6,.7)
 }
}

function landing(s){
 const {group,box,block,K,rod,flat}=s;
 group('食品学院 · 花岗岩踏步与栏杆');
 const {start,half,run,rise,base,count}=steps,end=start-run*count;
 box(0xb6a791,K.stone,L,.031,(81.86+end)/2,14.59,top-.031,end-81.86);
 for(let i=0;i<count;i++){
  const z=start-i*run,y=base+rise*(i+1);
  box(i%2?0xb6a893:0xbba995,K.stone,L,.035,z-run/2,half*2,y-.035,run);
  box(0xe3d6bf,K.stone,L,y-.04,z-.018,half*2,.04,.061);
  for(let j=-4;j<=4;j++)flat(0x968771,K.frame,L+j*1.27,y+.003,z-run/2,.009,run-.064)
 }
 for(const side of [-1,1]){
  const x=L+side*6.34;
  box(0xad9f8e,K.stone,x,.04,104.882,.588,1.096,6.92);
  box(0xd6c6ac,K.stone,x,1.134,104.86,.638,.075,6.999);
  block(x,104.882,.614,6.92,.53);
  for(const y of [1.48,1.97])rod(0xbbc2bd,K.metal,[x,y+.055,102],[x,y,107.84],.039,.039,8);
  for(let j=0;j<6;j++)s.post(alu,K.metal,x,1.2,102+1.16*j,.031,.823,6);
  box(0x9e9283,K.stone,L+side*11.1,.033,103.87,8.877,1.285,4.556);
  block(L+side*11.1,103.87,8.877,4.556,.59);
  box(0xc6bcac,K.stone,L+side*11.1,1.288,103.87,8.931,.116,4.623);
  for(let j=0;j<6;j++){
   const a=L+side*(7.3+j*1.431);
   s.post(0xb0b3af,K.metal,a,1.402,102.27,.034,.484,6)
  }
  rod(alu,K.metal,[L+side*7.3,1.865,102.27],[L+side*14.48,1.865,102.27],.045)
 }
}

function wordmark(s){
 const {group,K,box,quad,block,sign}=s;
 group('食品学院 · 红心与 FOOD 立体字');
 const x=L-11.27,z=106.69,w=0xf8f5ed;
 box(0x1d5090,K.plain,x,.038,z-.231,7.63,.489,.651);
 box(0x3e78af,K.metal,x,.492,z-.239,7.659,.042,.68);
 sign('食品科学与营养工程学院',x-2.177,.332,z+.112,2.41,.186,'s','#f8f3eb');
 sign('COLLEGE OF FOOD SCIENCE',x-2.177,.156,z+.112,2.38,.084,'s','#d0e3f3');
 sign('民以食为天　我为食争先',x+1.34,.29,z+.117,4.276,.291,'s','#f5f4eb');
 block(x,z-.23,7.62,.65,.32);
 for(const r of [.201,.141,.074])s.rod(r===.141?0x2d5991:w,K.plain,[x-3.51,.283,z+.092],[x-3.51,.283,z+.157-r*.16],r,r,18,true);
 // Closed, extruded profiles. Looking down the street the letter edges
 // remain visible against the retaining wall, even without the sign atlas.
 const P=([u,v],back=0)=>[x+u,.535+v,z-.14-.327*back];
 function strip(a,b,c,d,color=w){
  quad(color,K.plain,P(a),P(b),P(c),P(d));
  quad(color,K.plain,P(b,1),P(a,1),P(d,1),P(c,1));
  for(const [p,q] of [[a,b],[c,d]])quad(0xd4d0c6,K.stone,P(q),P(p),P(p,1),P(q,1))
 }
 const heart=i=>{
  const t=2*PI*i/52;
  return [-2.787+.662*sin(t)**3,.724+.0386*(13*cos(t)-5*cos(2*t)-2*cos(3*t)-cos(4*t))]
 };
 for(let i=0;i<52;i++){
  const a=heart(i),b=heart(i+1),c=[-2.787,.682];
  quad(0xd9253a,K.plain,P(b),P(a),P(c));quad(0xb2222c,K.plain,P(a,1),P(b,1),P(c,1));
  quad(0x9d202f,K.plain,P(a),P(b),P(b,1),P(a,1))
 }
 const bar=(l,r,y,h)=>box(w,K.plain,x+(l+r)*.5,y+.535,z-.303,r-l,h,.326);
 bar(-1.98,-1.698,0,1.283);
 for(const y of [.478,1.001])bar(-1.698,-.839,y,.282);
 for(const u of [-.057,1.443,2.944]){
  const letter=u>2;
  const ring=(i,inset)=>{
   const k=Math.floor(i/7)%4,signX=k===0||k===3?1:-1,signY=k<2?1:-1,t=(k+(i%7)/6)*PI/2;
   const r=letter?(signX<0?.018:.521):.29;
   const a=letter?(signX<0?.011:.277):.248;
   return [u+signX*(.666-r-(inset? .259-a:0))+(r-(inset?a:0))*cos(t),.644+signY*(.641-r-(inset?.264-a:0))+(r-(inset?a:0))*sin(t)]
  };
  for(let i=0;i<28;i++)strip(ring(i,0),ring(i+1,0),ring(i+1,1),ring(i,1))
 }
}

export function foodEntrance(s,footprint){
 const {flat,pad,group,K}=s;
 group('食品学院 · 浅色广场与青灰分格',false);
 flat(0xcfbda5,K.pave,L,.036,100.02,31.51,36.05);
 pad(L-15.75,81.99,L+15.75,118.05);
 for(let i=-4;i<=4;i++)flat(0x827e79,K.strip,L+i*3.62,.040,113.107,.234,9.829);
 for(let i=0;i<=2;i++)flat(0x857e7b,K.strip,L,.043,109.63+3.606*i,31.43,.237);
 towers(s,footprint);
 drum(s);
 landing(s);
 wordmark(s)
}
