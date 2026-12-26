// Northern family compound. The street follows the existing survey polyline.
// Street furniture in the green strip is a design estimate, not a new POI.
import {siteTools} from './siteTools.mjs';
import {SX,SZ} from './survey.mjs';
import {lampPost} from './eastStreet.mjs';

const iron=0x374440,alloy=0x888e86,wood=0x886447;
function seat(s,x,z){
 const {K,box,rod,block}=s;
 for(const d of [-.73,.73]){
  const a=z+d;
  box(iron,K.metal,x,-.183,a,.476,.596,.084);
  rod(iron,K.metal,[x+.135,.323,a],[x+.293,.884,a],.037)
 }
 for(let i=-2;i<=2;i++)box(wood,K.plain,x+i*.096,.41,z,.086,.053,1.97);
 for(let i=0;i<3;i++)box(wood,K.plain,x+.213+i*.029,.534+i*.11,z,.065,.091,1.97);
 block(x,z,.597,1.948,.16)
}
function shelter(api,s,parkedCycle,x,z){
 const {K,box,quad,glow,block}=s;
 s.group('树下自行车棚');
 box(0x978e7f,K.pave,x,-.284,z,3.486,.349,7.728);
 const point=(i,u)=>[x+Math.cos(i*Math.PI/12)*1.826,2.36+.591*Math.sin(i*Math.PI/12),z+u];
 for(const dz of [-3.646,0,3.646]){
  for(const dx of [-1.43,1.43]){
   box(iron,K.metal,x+dx,-.32,z+dz,.093,2.757,.104);
   box(0x878579,K.stone,x+dx,-.23,z+dz,.24,.447,.224);
   s.rod(iron,K.metal,[x+dx,1.908,z+dz],[x+dx*.664,2.38,z+dz],.034)
  }
  box(iron,K.metal,x,2.311,z+dz,3.576,.115,.095)
 }
 for(let i=0;i<12;i++){
  const a=point(i,-3.88),b=point(i+1,-3.88),c=point(i+1,3.88),d=point(i,3.88);
  quad(0x466863,K.fabric,a,b,c,d);quad(0x324e52,K.fabric,d,c,b,a);
  for(let j=-2;j<=2;j++)s.rod(alloy,K.metal,point(i,j*1.928),point(i+1,j*1.928),.032)
 }
 for(const v of [-1.784,1.784]){
  box(iron,K.frame,x+v,2.331,z,.115,.111,7.814);
  box(0xffeac5,K.light,x-.644,2.386,z+v,.147,.068,1.026);
  glow(x-1.67,z+v,4.67,3.631,.526)
 }
 for(const [i,c] of [0x495959,0x587087,0xad8063,0x3b5054,0xc7bfb1,0x698375].entries()){
  parkedCycle(api,x-.09+.127*Math.sin(i*3),z-2.845+i*1.12,81+i*3,.069,c)
 }
 block(x,z,3.41,7.683,.381)
}
function planter(s,x,z,w,d){
 const {K,box,block}=s;
 box(0x85786b,K.stone,x,-.301,z,w,.577,d);
 box(0xb9ae9b,K.stone,x,.242,z,w+.054,.085,d+.053);
 box(0x483e36,K.plain,x,.32,z,w-.172,.045,d-.174);
 box(0x4d643d,K.hedge,x,.351,z,w-.266,.355,d-.281);
 for(const i of [-1,0,1])box(i===0?0x556c43:0x667345,K.hedge,x,.613,z+i*d*.275,w*.736,.169+.074*i,d*.3);
 block(x,z,w,d,.264)
}
export function northLane(api,layout,parkedCycle){
 const s=siteTools(api,layout,'北区家属院'),{K,box,post,glow}=s;
 s.group('弯道灯与路缘');
 const path=[[-126.3,-382.2],[-155.8,-438],[-173.5,-482.8],[-193.1,-530.9],[-202.7,-586.8],[-223.8,-619],[-240.8,-622.9],[-253.8,-662.8],[-265.8,-701.4]].map(([x,z])=>[SX(x),SZ(z)]);
 for(let i=1;i<path.length;i++){
  const [x,z]=path[i-1],[a,b]=path[i],len=Math.hypot(a-x,b-z);
  const count=Math.ceil(len/23);
  for(let j=0;j<count;j++){
   const t=(j+.43)/count,X=x+(a-x)*t-(b-z)*5.186/len,Z=z+(b-z)*t+(a-x)*5.186/len;
   lampPost(s,X,Z,-1.605,0,5.146,.97);
   post(iron,K.metal,X,.067,Z,.143,.783,9,.097);
   for(const h of [.532,.652])post(0xdec795,K.metal,X,h,Z,.124,.052,9);
   glow(X-3.79,Z,7.36,7.876,.35)
  }
 }
 // Short front gardens with gaps for pedestrian desire lines. All props stay
 // outside the 6 m carriageway and the existing paths along both curbs.
 s.group('楼前小园与休息凳');
 for(const [x,z] of [[-181.2,-492.3],[-184.26,-501.13],[-192.364,-524.79],[-195.79,-536.21],[-197.647,-551.37],[-200.43,-568.46],[-202.108,-580.823]]){
  planter(s,x,z,1.562,3.228);
  seat(s,x+.83,z-2.96)
 }
 for(const [x,z] of [[-178.86,-493.37],[-182.243,-502.65],[-189.47,-522.453],[-192.46,-532.557],[-196.223,-547.32],[-211.11,-605.711],[-183.229,-549.84],[-181.38,-496.1],[-176.968,-508.733]]){
  s.tree(x,z,api.R(7.045,10.691),api.R(2.284,3.581),6)
 }
 // Two small sheltered clusters, away from the bends and cross streets.
 shelter(api,s,parkedCycle,-183.646,-513.584);
 shelter(api,s,parkedCycle,-195.667,-559.812);
 s.group('单元门灯与窗下花台');
 for(const [x,z] of [[-203.07,-513.12],[-187.36,-466.458],[-223.31,-568.258]]){
  for(const dz of [-2.407,2.407]){
   const u=z+dz;
   box(iron,K.frame,x+.149,2.664,u,.361,.072,.254);
   box(0xffe2b5,K.light,x+.237,2.314,u,.153,.369,.162);
   box(iron,K.frame,x+.237,2.275,u,.198,.05,.198);
   glow(x+1.215,u,4.81,4.377,.496)
  }
 }
}
