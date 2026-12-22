import {surfacePixels} from '../grade/surface.mjs';
import {build,buildInteractive,K} from '../grade/site.mjs';
import {partitionMesh} from '../grade/partition.mjs';
import {curbSnow} from './drifts.mjs';
import {snowPack} from './snowpack.mjs';
import {displaceBark} from './bark.mjs';
import {closePavingGaps} from './paving.mjs';
import {useFields,roadInlets,fallenLeaves} from './wear.mjs';
import {shootIndex} from './leaf-template.mjs';
import {plantingIndex} from './planting-index.mjs';

function patchGeometry(b){
 const p=b.position;
 const n=new Float32Array(p.length);
 for(let i=0;i<n.length;i++)n[i]=b.normal[i]/127;
 const coords=Uint16Array.from(b.uv,x=>x*257);
 return {...b,normal:n,uv:coords}
}

// Shared by the module worker and the cooperative fallback. Mesh order,
// survey coordinates and LOD ranges must match the offline scene.
export async function generateCampus({gpu,wood},emit,advance,pause){
 const use=useFields(),crowns=shootIndex(),planting=plantingIndex(),plazaBands=[];
 const send=b=>emit(partitionMesh(gpu?patchGeometry(b):b));
 const options={filteredJoints:gpu,plazaBands:gpu?plazaBands:null,emit(b){
  if(gpu){
   displaceBark(b,K,wood);
   closePavingGaps(b,plazaBands)
  }
  use.collect(b);
  if(gpu){
   crowns.collect(b);
   if(!planting.collect(b))return
  }
  send(b)
 }};
 const data=pause?await buildInteractive(options,advance,pause):build(options,advance);
 advance(79,240,'路缘与地表细节');
 if(gpu)use.inlets.push(...roadInlets(data,use.markings,send));
 curbSnow(data,use.edges,use.inlets,send);
 if(pause)await pause();
 snowPack(data,send);
 if(gpu)fallenLeaves(data,use.edges,send);
 data.surface=data.surface.snapshot();
 // The CPU wear pass touches only B/A. Preserve the original canvas R/G
 // lighting on the page, including its renderer-specific lamp footprints.
 advance(80,240,'路面纹理与磨损');
 const width=1792,height=2048,wear=new Uint8ClampedArray(width*height*4);
 use.bake(data,wear,width,height);
 if(pause)await pause();
 const surface=surfacePixels();
 return {data,K,plazaBands,wear,surface,planting:gpu?planting.snapshot():null,shoots:crowns.seal()}
}
