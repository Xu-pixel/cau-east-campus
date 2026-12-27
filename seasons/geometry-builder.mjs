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
 // snorm8x4 is a native WebGPU vertex format. Preserve the source
 // signed bytes exactly and leave the fourth component unused.
 const n=new Int8Array(b.position.length/3*4);
 for(let i=0,j=0;i<b.normal.length;i+=3,j+=4){
  n[j]=b.normal[i];n[j+1]=b.normal[i+1];n[j+2]=b.normal[i+2]
 }
 // Widen the byte range exactly without allocating an iterator result
 // and calling a mapper for every UV component of the campus.
 const coords=new Uint16Array(b.uv.length);
 for(let i=0;i<coords.length;i++)coords[i]=b.uv[i]*257;
 return {...b,normal:n,uv:coords}
}

// A vertex may belong to several cells. Keep their union in source order,
// including all four corners of every live leaf card.
function compactGeometry(mesh,cells=mesh.cells){
 const count=mesh.position.length/3,used=new Uint32Array(count);
 for(const {index} of cells)for(let i=0;i<index.length;i++){
  const v=index[i];
  if(v>=count)throw RangeError('植被顶点索引越界');
  used[v]=1
 }
 let size=0;
 for(let v=0;v<count;v++)if(used[v])used[v]=++size;
 if(size!==count){
  for(const [name,stride] of [['position',3],['normal',3],['color',4],['uv',2]]){
   const src=mesh[name],dst=new src.constructor(size*stride);
   let j=0;
   for(let v=0;v<count;v++)if(used[v]){
    for(let k=0;k<stride;k++)dst[j++]=src[v*stride+k]
   }
   mesh[name]=dst
  }
 }
 for(const cell of cells){
  const src=cell.index;
  // A filtered single-cell mesh may still point into a full-size buffer.
  // Transfer just the live indices, preserving Uint16/Uint32 and draw order.
  if(size===count&&src.byteLength===src.buffer.byteLength)continue;
  const dst=new src.constructor(src.length);
  for(let j=0;j<src.length;j++)dst[j]=used[src[j]]-1;
  cell.index=dst
 }
}

// Reuse the authored medium crown in the mobile budget. Thin only the
// near-only tier. The connected trunk and the distant prefix survive, as do
// every tree position, seasonal group and collider. Trim before shootIndex
// so removed quads never sprout floating 3D leaves in close-up.
export function mobileGrove(b){
 if(!(b.name.startsWith('14 树木/')||b.name.startsWith('23 冬季/乔木 '))||
    !b.lodCount||b.lodCount>=b.index.length)return;
 b.index=b.index.subarray(0,b.lodCount);
 compactGeometry(b,[b]);
 if(b.index.BYTES_PER_ELEMENT===4&&b.position.length/3<65535)b.index=new Uint16Array(b.index)
}

export function prepareMesh(b,gpu){
 const mesh=partitionMesh(b);
 if(!gpu)return mesh;
 // Partition ground cover before removing unused vertices to keep the
 // original grid origin, cell bounds and every LOD range unchanged.
 if(b.name.startsWith('08 景观/地被细节')||b.name.startsWith('23 冬季/地被细节'))compactGeometry(mesh);
 return patchGeometry(mesh)
}

// Shared by the module worker and the cooperative fallback. Mesh order,
// survey coordinates and LOD ranges must match the offline scene.
export async function generateCampus({gpu,wood,mobile=false},emit,advance,pause,layout){
 const use=useFields(),crowns=shootIndex(),planting=plantingIndex(),plazaBands=[];
 const send=b=>emit(prepareMesh(b,gpu));
 const options={trimNearTrees:mobile,filteredJoints:gpu,plazaBands:gpu?plazaBands:null,emit(b){
  if(mobile)mobileGrove(b);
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
 // The plaza is complete at the first batch boundary after its rows
 // appear. Its pigments and material IDs are the only generated WGSL inputs.
 const report=layout?(...args)=>{
  if(layout&&plazaBands.length){layout({K,plazaBands});layout=null}
  advance(...args)
 }:advance;
 const data=pause?await buildInteractive(options,report,pause):build(options,report);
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
