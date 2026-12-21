// The three lower treads extend beyond the old solid bell plinth. Share
// their footprint between the geometry, surface heights and walking tests.
import {SX,SZ} from './survey.mjs';
export const bellX=SX(103),bellZ=SZ(345);
export const treads=[
 [7.74,4.49,.084],[7.27,3.96,.17],[6.8,3.43,.254],[6.33,2.9,.338]
];

export function terraceLevel(x,z){
 const u=Math.abs(x-bellX),v=Math.abs(z-bellZ);
 if(u>treads[0][0]||v>treads[0][1])return;
 for(let i=treads.length-1;i>=0;i--){
  const [w,d,h]=treads[i];
  if(u<=w&&v<=d)return h
 }
}
