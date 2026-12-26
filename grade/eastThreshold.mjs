import {siteTools} from './siteTools.mjs';
import {lampPost} from './eastStreet.mjs';
import {SX,SZ} from './survey.mjs';

// Keep the gate centre and the end of the walk from campus unchanged. The
// diagonal avenue, planted setback and river edge outside it are background
// context estimated from the campus plan, not a navigable street survey.
const X=SX(209),Z=SZ(44.7);
const side=z=>236.5+.70*(z-Z);
const stone=0xbcb29d,iron=0x3d494b,light=0xffe0a5;
function threshold(s){
 const {K,box,post,glow,fixture}=s;
 s.group('门柱与翼墙');
 for(const d of [-1,1]){
  const u=SZ(44.7+5.1*d);
  const w=SZ(44.7+14.74*d),span=Math.abs(u-w),v=(w+u)/2;
  box(0x80796b,K.stone,X,-.187,u,1.137,.542,1.516);
  box(0xd7ceba,K.stone,X,.341,u,1.161,.102,1.492);
  box(0xc9baa0,K.stone,X,2.689,u,1.148,.121,1.452);
  box(0x59564e,K.metal,X,2.783,u,1.211,.049,1.565);
  post(0x444845,K.frame,X,3.026,u,.288,.062,12,.207);
  post(0xe8e2ce,K.lantern,X,3.063,u,.209,.336,12,.189);
  post(iron,K.metal,X,3.406,u,.234,.072,12,.056);
  for(const f of [-1,1]){
   box(iron,K.metal,X+f*.536,1.532,u,.072,.421,.205);
   box(light,K.light,X+f*.582,1.582,u,.044,.321,.136)
  }
  box(0x8f8879,K.stone,X,.017,v,.721,.324,span-.528);
  box(stone,K.stone,X,1.795,v,.674,.109,span-.545);
  box(0x918776,K.metal,X,1.895,v,.694,.047,span-.537);
  for(let j=1;j<6;j++)box(0x9e9684,K.stone,X-.272,.348,u+d*j*span/6,.029,1.439,.026);
  glow(X,u,5.765,5.112,.744);
  fixture(X,3.219,u,.408)
 }
}
function avenue(s){
 const {K,quad,box}=s;
 s.group('沿河路口与路缘',false);
 function band(c,k,a,b,l,r,h){
  const p=(z,d)=>[side(z)+d,h,z];
  quad(c,k,p(a,l),p(b,l),p(b,r),p(a,r))
 }
 // Level apron from the end of the campus paving to the edge of the T.
 const a=Z-3.07,b=Z+3.07;
 quad(0xaaa295,K.pave,[222.767,.012,a],[222.767,.012,b],[side(b)-6.16,.012,b],[side(a)-6.16,.012,a]);
 for(const [lo,hi] of [[-8,a],[a,b],[b,122]]){
  band(0x5b6062,K.road,lo,hi,-6.18,6.18,-.012);
  for(const d of [-1,1]){
   if(d===-1&&lo===a)continue;
   const u=d*6.18;
   band(0xb8ac9b,K.pave,lo,hi,Math.min(u,d*9),Math.max(u,d*9),.024);
   band(0xd5c8b0,K.stone,lo,hi,u-.072,u+.072,.069);
   band(0xd5d0bb,K.paint,lo,hi,d*5.66-.074,d*5.66+.074,.009)
  }
  band(0xd4ad66,K.paint,lo,hi,-.096,.096,.007)
 }
 // The two column bases are protected by low fixed posts outside the clear opening.
 for(const d of [-1,1])for(const x of [212.68,215.13]){
  const z=Z+d*3.992;
  s.post(iron,K.metal,x,-.116,z,.091,.927,10);
  s.post(0xebd9aa,K.metal,x,.622,z,.094,.071,10);
  box(0x565d5d,K.frame,x,.023,z,.237,.057,.238);
  s.block(x,z,.215,.215,.19)
 }
}
function riverside(api,s){
 const {K,rod,box,block,post,tree}=s;
 s.group('河岸树列与慢行护栏');
 for(let i=0;i<15;i++){
  const z=-2.5+i*8.301,x=side(z);
  for(const d of [10.978,21.15]){
   if(d<15&&i%4===0)continue;
   const v=z+(d>15?2.486:.0),u=x+d;
   tree(u,v,api.R(7.762,11.34),api.R(2.965,3.914),i%4===2?2:6)
  }
  if(i%4===0)lampPost(s,x+9.42,z,-1.76,0,6.92,.774);
  for(let j=0;j<3;j++){
   const v=z+j*2.767,u=side(v)+13.61;
   box(0x635e50,K.stone,u,-.193,v,1.811,.471,2.914);
   box(j===1?0x4b653e:0x546842,K.hedge,u,.237,v,1.687,.615+.095*Math.cos(j+i),2.89)
  }
 }
 for(let i=0;i<27;i++){
  const z=14.13+i*3.06,x=side(z)+17.2;
  post(iron,K.metal,x,-.145,z,.063,1.238,7);
  for(const h of [.38,.976])rod(iron,K.metal,[x,h,z],[x+2.142,h,z+3.06],.046)
 }
 // No out-of-bounds paths or selectable landmarks are added.
 for(const z of [37.62,45.68,70.93,81.96,98.37]){
  const x=side(z)-10.528;
  tree(x,z,8.3,2.684,6);
  box(0x797367,K.stone,x,.008,z,1.392,.194,1.48);
  box(0x546838,K.hedge,x,.17,z,1.317,.478,1.35);
  block(x,z,1.393,1.478,.153)
 }
}
export function eastThreshold(api,layout){
 const s=siteTools(api,layout,'东门');
 threshold(s);avenue(s);riverside(api,s)
}
