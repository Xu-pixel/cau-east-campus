// Parking west of Southeast Gate. The two aprons have independent access
// from the cross street. Keep the bay layout in sync with parkingPlan.mjs.
import {siteTools} from './siteTools.mjs';
import {stripe} from './lanes.mjs';
import {parkingAprons,bayRows,lotHeight,bayWidth,bayDepth} from './southeastPlan.mjs';

export function southeastParking(api,plan){
 const s=siteTools(api,plan,'东南门');
 const {box,flat,group,post,sign,tree,block,glow,pad,K}=s;
 const y=lotHeight,paint=y+.012,white=0xe6e3d8,metal=0x555e61;
 group('停车场 · 两排树池和车位线',false);
 for(const [l,n,r,b] of parkingAprons){
  // Overlap the existing footpaths slightly, without covering the road kerbs.
  pad(l-.97,n-1.31,r+1.12,b+1.45);
  flat(0x66696a,K.road,(l+r)/2,y,(n+b)/2,r-l,b-n);
  for(const x of [l+.127,r-.127])flat(0xa19e92,K.stone,x,paint,(n+b)/2,.174,b-n-.03);
 }
 // Drop the plot boundary at each approach. The aisle opens straight
 // towards the opposite row instead of ending at a wall of painted bays.
 for(const [x,z,count,dir] of bayRows){
  const lip=x+dir*bayDepth/2,back=x-dir*(bayDepth/2-.19);
  flat(white,K.plain,lip,paint,z+count*bayWidth/2,.103,bayWidth*count);
  for(let j=0;j<=count;j++){
   const v=z+j*bayWidth;
   flat(white,K.plain,x,paint,v,bayDepth,.079);
   if(j===count)continue;
   for(const a of [-1,1]){
    const u=v+bayWidth/2+a*.756;
    box(0x363c3e,K.frame,back,y,u,.153,.111,.479);
    box(0xdfb049,K.frame,back,y+.111,u,.146,.009,.236)
   }
  }
 }
 // Curve the last line into the southern aisle and repeat the small
 // rectangular storm grates near the turning areas.
 for(let row=4;row<bayRows.length;row+=2){
  const x=(bayRows[row][0]+bayRows[row+1][0])*.5;
  for(const [u,n,count,d] of [bayRows[row],bayRows[row+1]]){
   const start=u+d*bayDepth/2,z=n+count*bayWidth;
   const p=t=>[start-d*1.31*(1-Math.cos(t*Math.PI/14)),z+1.31*Math.sin(t*Math.PI/14)];
   for(let i=0;i<7;i++)stripe(s,...p(i),...p(i+1),.104,paint,white)
  }
  flat(0x414647,K.metal,x,paint,404.51,.591,.398);
  for(let i=0;i<6;i++)flat(0x838a87,K.metal,x-.227+i*.091,paint+.006,404.51,.032,.372)
 }
 group('停车场 · 木花箱、行道树与路灯');
 function planter(x,z){
  box(0x503f34,K.frame,x,y,z,1.058,.469,3.31);
  for(let j=0;j<4;j++)box(0x936043,K.wood,x,y+.075+j*.109,z,1.09,.085,3.343);
  box(0x687c46,K.hedge,x,.43,z,.999,.516,3.277);
  for(const a of [-1,1])box(0x526541,K.hedge,x+a*.064,.832,z+a*.833,.877,.19,1.516);
  block(x,z,1.1,3.35,.25)
 }
 for(const [x,z] of [[-138.64,365.82],[-138.64,378],[-138.64,396.32],[-138.64,408.39],[-119.07,397.13],[-119.07,407.78],[-98.76,396.17],[-98.76,408.64]])planter(x,z);
 for(const [x,z,h] of [[-138.64,372,11.7],[-138.64,402.33,12.48],[-119.07,402.53,9.76],[-98.76,402.91,11.56],[-158.64,370.38,12.31],[-158.63,400.58,10.82],[-79.11,396.57,9.8]]){
  box(0xb6afa0,K.stone,x,y,z,1.196,.122,1.45);
  box(0x73614a,K.plain,x,.103,z,1.029,.021,1.267);
  tree(x,z,h,2.957,2)
 }
 for(const [x,z] of [[-138.64,369.37],[-138.64,399.78],[-119.07,405.08],[-98.76,399.74]]){
  post(metal,K.metal,x,y,z,.124,5.78,8,.064);
  post(0xffebc3,K.light,x,5.728,z,.148,.164,10,.465);
  post(metal,K.metal,x,5.89,z,.526,.091,10,.354);
  glow(x,z,6.42,6.42,.47);block(x,z,.278,.278,.26)
 }
 // A simple P, readable from the gate. No claimed capacity or access rules.
 for(const [x,z] of [[-79.19,407.07],[-79.19,393.9]]){
  post(metal,K.metal,x,y,z,.072,2.973,8);
  box(0xeae8d9,K.frame,x,1.776,z,.134,1.27,1.103);
  box(0x225989,K.plain,x+.073,1.815,z,.038,1.191,1.029);
  sign('P',x+.101,2.406,z,.878,1.097,'e','#ffffff','strong');
  block(x,z,.22,.281,.28)
 }
}
