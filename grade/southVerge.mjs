import {siteTools} from './siteTools.mjs';
import {lampPost} from './eastStreet.mjs';
import {SX,SZ} from './survey.mjs';

// The map already provides the east-west carriageway at the three gates.
// Its far curb and the planted frontage are visual context. Preserve the
// existing entrances and walking extents. No invented businesses or pins.
export function southVerge(api,layout){
 const {K,R}=api,s=siteTools(api,layout,'南侧街景');
 const {group,flat,box,glow}=s;
 const mid=SZ(434),edge=mid+12,left=-371.34,right=75.14;
 const width=right-left,x=(right+left)*.5;
 const gates=[SX(-279),SX(-216),SX(-50.5)];
 const clear=(u,gap)=>gates.every(g=>Math.abs(u-g)>gap);
 group('道路边线与人行道',false);
 flat(0xb5aea1,K.pave,x,.027,edge+2.758,width,5.531);
 box(0xbab6a9,K.stone,x,-.154,edge-.016,width,.205,.184);
 for(const d of [-1,1]){
  flat(0xd2ac65,K.paint,x,-.077,mid+d*.119,width,.112);
  flat(0xd1d1c8,K.paint,x,-.072,mid+d*9.981,width,.112);
  for(let i=0;i<49;i++){
   const u=left+4+i*9.08;
   if(!clear(u,13.4))continue;
   for(const z of [3.458,6.733])flat(0xcfcfc8,K.paint,u,-.073,mid+d*z,3.69,.124)
  }
 }
 group('路侧绿带与灯杆');
 for(let i=0;i<52;i++){
  const u=left+4.27+8.54*i;
  // Far-side tree row, behind the through carriageway. Use the background
  // growth profile and vary the crown break so the street reads at foot level.
  const first=i%3!==1;
  const z=first?edge+1.43:edge+7.713;
  s.tree(u,z,R(8.722,12.114),R(3.29,4.727),2);
  if(first){
   box(0x86816c,K.stone,u,-.031,z,1.671,.194,1.633);
   box(0x536e38,K.hedge,u,.119,z,1.539,.394,1.5)
  }
  if(i%3===0)lampPost(s,u+3.282,edge+.686,0,-2.345,8.524,.93);
  if(!clear(u,10.48))continue;
  box(0x726b60,K.stone,u,-.183,edge+5.714,8.543,.764,.584);
  box(0xc2b7a4,K.stone,u,.547,edge+5.714,8.548,.112,.661);
  box(0x48603f,K.hedge,u,.117,edge+6.047,8.552,R(1.19,1.838),1.167);
  box(0x667857,K.hedge,u+2.823,.384,edge+5.52,2.797,R(.547,.895),.46);
  if(i%2===0)box(0x948b7c,K.stone,u-4.23,-.15,edge+5.617,.481,2.135,.648)
 }
 group('慢行护栏和树荫');
 for(let i=0;i<66;i++){
  const u=left+3.236+6.731*i;
  if(clear(u,13.71)){
   const z=mid-9.867;
   for(const h of [.27,.916])box(0xe3e3db,K.frame,u,h,z,6.739,.061,.058);
   for(let j=0;j<2;j++){
    const l=u+(j-.5)*3.366;
    box(0xaaa9a2,K.metal,l,-.111,z,.108,1.184,.119);
    box(0xb48f4f,K.paint,l,.963,z,.123,.062,.137)
   }
  }
  if(i%3===1){
   const v=u+1.647;
   s.tree(v,edge+16.783,R(12.221,15.545),R(4.317,5.327),2)
  }
 }
 // A gentle pool on the outbound side of the booth at the southeast gate.
 group('东南门岗亭背面');
 const u=SX(-50.5)-1.32;
 box(0x576164,K.metal,u,2.419,427.967,.921,.087,.097);
 box(0xffe5b8,K.light,u,2.417,427.907,.753,.032,.043);
 glow(u,427.411,3.296,2.527,.44)
}
