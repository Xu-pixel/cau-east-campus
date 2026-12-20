// Local contact shade for the west side, outside the ground texture coverage.
// Share the model's parking positions, without allocating another texture or
// changing the resolution of the existing campus atlas.
import {westBays} from '../grade/westRoute.mjs';

export function westShade(webGPU){
 const scalar=webGPU?'let':'float',light=webGPU?'col':'c';
 const nearest=westBays.map(x=>'abs(p.x+'+(-x).toFixed(2)+')').reduce((a,b)=>'min('+a+','+b+')');
 return `
 if(p.x< -197. && p.x> -506. && p.z>110. && p.z<140. && p.y<2.24 && ng.y>.55){
  if(k==14 && p.x> -344. && p.x< -226. && p.z>116. && p.z<122.){
   ${scalar} carX=${nearest};
   ${scalar} carZ=abs(p.z-119.29);
   ${scalar} shadowX=1.-smoothstep(1.57,2.91,carX);
   ${scalar} shadowZ=1.-smoothstep(.52,1.57,carZ);
   ${scalar} tyre=(1.-smoothstep(.04,.4,abs(carZ-.84)))*(1.-smoothstep(.12,.54,abs(carX-1.41)));
   ${light}*=1.-.63*shadowX*shadowZ-.24*tyre;
  }
  if((k==4 || k==1) && p.x> -485. && p.z>112. && p.z<133.){
   ${scalar} pitX=abs(fract((p.x+73.1)/7.35+.5)-.5)*7.35;
   ${scalar} curbZ=min(abs(p.z-117.49),abs(p.z-128.67));
   ${scalar} vergeShade=exp(-1.55*pitX*pitX-1.65*curbZ*curbZ);
   ${scalar} lodgeShade=exp(-.093*(p.x+428.)*(p.x+428.)-.38*(p.z-126.36)*(p.z-126.36));
   ${light}*=1.-.28*vergeShade-.36*lodgeShade;
  }
 }`
}
