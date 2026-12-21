// Street furniture for the walk west from the gym. Positions are in site metres.
import {DX,DZ} from './survey.mjs';
import {roadHump} from './lanes.mjs';
const dark=0x344044,silver=0x9da49f,blue=0x194779,cream=0xeee9d9;
const {sin,cos,PI}=Math;

export function directory(s,x,z,side=1){
 const {box,block,sign,K}=s;
 box(0x283338,K.frame,x,.013,z,.278,2.32,1.08);
 box(0xabc3bd,K.lit,x+side*.145,.43,z,.039,1.79,.951);
 box(blue,K.frame,x+side*.168,1.72,z,.026,.439,.95);
 box(0xebe9d1,K.lantern,x+side*.188,2.143,z,.032,.023,.942);
 for(let k=0;k<6;k++)box(0x486364,K.frame,x+side*.17,.64+k*.16,z+.032,.034,.037,k%2?.61:.74);
 sign('校园导览',x+side*.187,1.924,z,.768,.161,side===1?'e':'w','#f5f1dc');
 box(0x4a5356,K.metal,x,.031,z,.415,.081,1.21);
 block(x,z,.38,1.14,.4)
}

export function fence(s,a,b,z,h=1.28){
 const {box,block,K}=s,n=Math.ceil((b-a)/2.54),w=(b-a)/n;
 for(let j=0;j<=n;j++){
  const x=a+j*w;
  box(0x404b49,K.metal,x,-.062,z,.095,h+.174,.093);
  if(j===n)break;
  for(const y of [.14,h-.07,h])box(0x434e51,K.metal,x+w/2,y,z,w,.041,.051);
  const pickets=Math.ceil(w/.205);
  for(let i=1;i<pickets;i++)box(0x3b464a,K.metal,x+w*i/pickets,.15,z,.033,h-.14,.035)
 }
 block((a+b)/2,z,b-a+.08,.11,.18)
}

// Round granite bollards. Rotate the profile after conversion to metres:
// the survey scale changes substantially across the west forecourt.
export function bollard(s,x,z,y=.036){
 const {post,quad,block,K}=s;
 post(0xa09c8d,K.stone,x,y-.02,z,.251,.085,12);
 post(0xd2cbbd,K.stone,x,y+.057,z,.226,.105,12,.177);
 const pt=(i,j)=>{
  const a=i*PI/7,b=j*PI/7,r=.254*sin(a);
  return [x+cos(b)*r,y+.358+.254*cos(a),z+sin(b)*r]
 };
 for(let j=0;j<14;j++){
  quad(0xcbc6ba,K.stone,pt(0,j),pt(1,j+1),pt(1,j));
  for(let i=1;i<6;i++)quad(0xcbc6ba,K.stone,pt(i,j),pt(i,j+1),pt(i+1,j+1),pt(i+1,j));
  quad(0xcbc6ba,K.stone,pt(6,j),pt(6,j+1),pt(7,j))
 }
 block(x,z,.465,.465,.38)
}

export function streetLight(s,api,x,z=127.16,h=7.24){
 const {post,rod,box,block,K}=s;
 post(0x43484c,K.metal,x,-.023,z,.153,.809,10,.119);
 post(0x939997,K.metal,x,.72,z,.092,h-.72,9,.057);
 rod(silver,K.metal,[x,h-.259,z],[x,h+.15,z-1.07],.062,.054,7);
 box(0x43484c,K.metal,x,h+.071,z-1.33,.365,.148,.788);
 box(0xfff0cd,K.lantern,x,h+.04,z-1.33,.313,.063,.673);
 api.info.push([DX(x),h+.04,DZ(z-1.33),1.46]);
 block(x,z,.267,.267,.3)
}

export function treePit(s,api,x,z,canopy){
 const {flat,box,post,rod,K}=s,{R}=api;
 flat(0x5b5345,K.plain,x,.034,z,1.15,1.02);
 for(const d of [-1,1]){
  box(0x8f8a7e,K.stone,x,.018,z+d*.515,1.21,.026,.065);
  box(0xa0998a,K.stone,x+d*.58,.018,z,.06,.026,.97)
 }
 if(canopy){
  // A seasonal crown from the existing plant library. No second trunk.
  s.tree(x,z,R(5.45,7.21),R(1.94,2.48),2);
  post(0xccc9bc,K.plaster,x,.024,z,.164,1.13,9,.145);
  return
 }
 s.block(x,z,.293,.293,.37);
 post(0xcecbbb,K.plaster,x,.024,z,.152,1.15,9,.129);
 post(0x62504a,K.bark,x,1.17,z,.129,2.05,8,.074);
 for(let j=0;j<4;j++){
  const a=j*PI/2+R(-.4,.4),u=x+cos(a)*.82,v=z+sin(a)*.69,h=R(3.25,3.96);
  rod(0x665247,K.bark,[x,2.14+j*.125,z],[u,h,v],.074,.035,6);
  for(const f of [-.72,.06,.85]){
   const b=a+f,t=u+cos(b)*R(.62,1.45),o=v+sin(b)*R(.58,1.5),l=h+R(.31,.89);
   rod(0x584b40,K.bark,[u,h,v],[t,l,o],.039,.014,4);
   rod(0x625244,K.bark,[t,l,o],[t+cos(b)*.47,l-R(.23,.78),o+sin(b)*.49],.018,.004,4);
   rod(0x706051,K.bark,[t,l,o],[t+cos(b+.68)*.495,l+R(.03,.62),o+sin(b+.68)*.52],.016,.005,4)
  }
 }
}

// The short ribbed wedges at the cycle bays run up the curb, not across the lane.
export function curbRamp(s,x,edge,d){
 const {quad,rod,K}=s,a=edge-.421*d,b=edge+.041*d,w=.314;
 const A=[x-w,-.11,a],B=[x+w,-.11,a],C=[x+w,.038,b],D=[x-w,.038,b];
 quad(0x938667,K.metal,...(d>0?[D,C,B,A]:[A,B,C,D]));
 for(const i of [-1,1]){
  const u=x+w*i,v=[u,-.12,b],p=[u,-.11,a],q=[u,.037,b];
  quad(dark,K.frame,...(i*d>0?[p,v,q]:[p,q,v]))
 }
 for(let n=0;n<3;n++){
  const y=-.083+.049*n,z=a+d*(.08+.152*n);
  rod(0x4b4940,K.plain,[x-.29,y,z],[x+.29,y,z],.016,.016,5)
 }
}

export function gymTurn(s,api){
 const {box,block,post,K}=s;
 roadHump(s,-55.04,85.36,10.03,-.12);
 for(let z=68;z<111;z+=2.57){
  box(api.pick([0x4f6946,0x577348,0x475c38]),K.hedge,-44.32,.022,z,1.73,api.R(.88,1.17),2.59);
  box(0x999992,K.stone,-45.32,-.042,z,.17,.271,2.575)
 }
 block(-44.445,88.56,1.916,43.7,.31);
 for(let z=124;z<200;z+=2.38){
  post(0xd2d1c4,K.stone,-48.34,-.028,z,.216,.608,12,.182);
  post(0xa5a497,K.stone,-48.34,.574,z,.18,.024,12,.16);
  block(-48.34,z,.38,.38,.22)
 }
 directory(s,-62.74,111.75)
}

export function crossing(s){
 const {post,box,sign,block,K}=s;
 for(let i=0;i<24;i++){
  const z=122.1+(i-11.5)*.321;
  box(i%2?0x262c30:0xdcb342,K.frame,-213,-.128,z,.36,.048,.317);
  box(i%2?0x31353a:0xf2bd35,K.frame,-213,-.084,z,.243,.017,.303)
 }
 directory(s,-225.35,126.92);
 const x=-224.66,z=117.372;
 post(0x646a6c,K.metal,x,.022,z,.051,2.92);
 box(blue,K.plain,x,1.98,z,.132,1.071,.826);
 for(let k=-1;k<2;k++)box(cream,K.metal,x+.077,2.146+k*.065,z,.024,.029,.622);
 sign('慢',x+.083,2.636,z,.412,.394,'e','#fff4ae');
 block(x,z,.137,.137,.29)
}
