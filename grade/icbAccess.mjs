// The slab, staircase and west ramp share these dimensions with the navigator.
// Metres on the final campus survey. The lobby faces the running track (-Z).
export const icb={
 x:206.62,half:7.86,stepZ:259.11,steps:6,tread:.394,rise:.161,base:.021,
 rampX:185.78,rampN:261.88,rampS:263.64,landingX:197.42
};
const {x,half,stepZ,steps,tread,rise,base,rampX,rampN,rampS,landingX}=icb;
export const landingHeight=base+rise*steps;
export const rampLevel=u=>base+rise*steps*Math.max(0,Math.min(1,(u-rampX)/(landingX-rampX)));
export function icbHeight(u,v){
 if(v<stepZ||v>266.9||u<rampX||u>x+half)return;
 if(u>=x-half)return base+Math.min(steps,Math.floor((v-stepZ)/tread)+1)*rise;
 if(v>=rampN&&v<=rampS)return rampLevel(u)
}
