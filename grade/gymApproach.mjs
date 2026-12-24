// The return leg from the low brick dormitories to the gym forecourt.
// Keep the established two axes. Only the missing four-metre turn is a
// new link in the surveyed network. Tree bays and luminaire spacing are
// estimated from the pedestrian footage.
import {siteTools} from './siteTools.mjs';
import {verge,lampPost,hedge} from './eastStreet.mjs';
import {parkedCycle} from './northernYard.mjs';

export function gymApproach(api,layout){
 const s=siteTools(api,layout,'学源步道'),{K,box,flat,pad}=s;
 const {R}=api;
 s.group('北侧树荫小道',false);
 // South-facing threshold of the old north row. Use a separate grade at
 // intersections so that the seams never flicker on the walk.
 const slab=(l,n,r,b,y,k=K.pave,c=0xb3a691)=>{
  flat(c,k,(l+r)*.5,y,(n+b)*.5,r-l,b-n);
  pad(l,n,r,b)
 };
 slab(-214.96,147.07,-200.72,150.04,.021);
 slab(-203.72,142.7,-200.72,148.61,.023);
 slab(-202.25,142.69,-96.86,146.28,.019);
 slab(-100.46,144.49,-96.85,171.75,.022);
 for(const z of [142.68,146.28]){
  for(const [l,r] of [[-200.72,-157.31],[-151.9,-100.46]])
   box(0xa19b87,K.stone,(l+r)*.5,-.151,z,r-l,.185,.104)
 }
 for(const x of [-100.46,-96.86])box(0xa59f8f,K.stone,x,-.158,157.29,.099,.193,21.92);

 s.group('林下灯与树池');
 for(let j=0;j<12;j++){
  const x=-196.13+8.328*j;
  if(Math.abs(x+154.55)<3)continue;
  verge(s,x,141.97,R(9.8,13.28),R(2.96,4.08),false,.018);
  if(j%2===0)lampPost(s,x+3.477,142.22,0,1.82,5.028);
  if(j!==8&&j!==6&&j!==4){
   s.tree(x+.55,148.51,R(7.27,9.43),R(2.251,3.12),j%3?0:1);
   hedge(s,api,x+1.12,147.26,6.06,.925,R(.39,.72),-.01)
  }
 }
 for(let j=0;j<3;j++){
  const z=149.49+j*6.96;
  verge(s,-96.13,z,R(8.86,12.47),R(3.03,4.044),false,.017);
  if(j%2===0)lampPost(s,-101.02,z+2.01,1.784,0,4.86)
 }
 lampPost(s,-207.68,146.64,0,1.83,4.817);

 // A paved sidewalk flanks the final approach. Leave the last tree well
 // and sign clear of the existing map pin and the north-south boulevard.
 s.group('体育馆对过 · 车道和人行砖',false);
 slab(-97.85,167.48,-61.68,172.28,.004,K.road,0x707579);
 slab(-97.43,172.28,-61.92,175.47,.021,K.pave,0xbab29d);
 slab(-96.77,164.97,-69.31,167.51,.018);
 for(const z of [167.54,172.26]){
  for(const [l,r] of [[-96.72,-85.67],[-83.1,-72.79],[-70.24,-62.04]]){
   box(0xb2a992,K.stone,(l+r)*.5,-.167,z,r-l,.204,.134)
  }
 }
 flat(0xdfc073,K.plain,-83.1,.013,167.89,26.983,.089);
 s.group('体育馆对过 · 白杨与停车区');
 for(const x of [-94.33,-87.37,-80.08,-72.05,-65.11]){
  verge(s,x,172.95,R(8.92,12.96),R(3.05,4),false,.023);
  if(x< -69)hedge(s,api,x+3.19,176.17,6.25,.86,.49,-.034)
 }
 for(const x of [-91.18,-75.01,-62.81])lampPost(s,x,174.63,0,-1.97,5.458);
 for(const [x,count] of [[-95.33,7],[-82.63,10]]){
  const width=1.038*count;
  for(const f of [-1,1]){
   flat(0xd4ccb2,K.paint,x+(width-1.038)*.5,.029,166.24+1.106*f,width,.065);
   flat(0xd4ccb2,K.paint,x+(width-1.038)*.5+f*width*.5,.029,166.24,.065,2.24)
  }
  for(let j=0;j<count;j++)if(j%4!==2){
   parkedCycle(api,x+j*1.038,166.24+j%3*.038,(j%4-2)*5,.022,
    [0x64564c,0x73948c,0xd5b66e,0xb3b5ae][j%4])
  }
 }
 s.group('路口导向牌');
 const x=-62.72,z=171.94;
 box(0x43483e,K.metal,x,-.11,z,.166,2.708,1.437);
 box(0x697461,K.frame,x+.087,.289,z,.024,2.183,1.257);
 box(0x233e3d,K.frame,x-.087,.511,z,.026,1.919,1.294);
 s.sign('体育馆',x-.108,1.992,z,1.06,.28,'w','#f9f3e1','lit');
 s.sign('GYMNASIUM',x-.108,1.722,z,1.031,.139,'w','#eee3c5');
 for(const f of [-1,1])s.rod(0xefd49e,K.plain,[x-.109,1.352,z],[x-.109,1.083,z+f*.239],.022,.022,5);
 s.rod(0xefd49e,K.plain,[x-.109,.773,z],[x-.109,1.32,z],.022,.022,5);
 s.block(x,z,.207,1.44,.24)
}
