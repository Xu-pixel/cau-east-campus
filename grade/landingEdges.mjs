import {entranceRamp,hallSteps,hallToe} from './hallPlan.mjs';
import {porch,residence} from './marketPlan.mjs';
import {stepEdge,terrace} from './streetProfile.mjs';

// Add only the exposed sides of raised landings in final site metres.
// The same barriers constrain free walking, path simplification and spawning.
export function protectLandings({obstacles}){
 const across=(l,r,z)=>obstacles.push([l,z-.025,r,z+.025]);
 const along=(x,n,s)=>obstacles.push([x-.025,n,x+.025,s]);

 // The six treads face east. Keep the opening between the two ramp rails.
 const {west,east,north}=entranceRamp;
 const {back,centerZ,half}=hallSteps;
 across(back,hallToe,centerZ-half);
 across(back,west,north);
 across(east,hallToe,north);

 // International student residence: approach from the north, not sideways.
 for(const x of [porch.x-porch.half,porch.x+porch.half])
  along(x,porch.z,residence.n);

 // The south court transitions to level ground at the back. Leave the
 // street-facing steps open along their entire usable width.
 for(const x of [terrace.start,terrace.end])
  along(x,terrace.north,stepEdge(x)-terrace.depth)
}
