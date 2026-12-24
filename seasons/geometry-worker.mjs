// Transfer each attribute once, even when multiple cells share it. Bound
// each message so the page can attach the previous batch while we build.
self.onmessage=async({data})=>{
 let meshes=[],buffers=[],bytes=0;
 function include(view){
  buffers.push(view.buffer);
  bytes+=view.byteLength
 }
 function flush(){
  if(!meshes.length)return;
  self.postMessage({meshes},buffers);
  meshes=[];buffers=[];bytes=0
 }
 function emit(mesh){
  meshes.push(mesh);
  include(mesh.position);include(mesh.normal);include(mesh.color);include(mesh.uv);
  for(const c of mesh.cells)include(c.index);
  if(bytes>=4*1024*1024||meshes.length>=32)flush()
 }
 let last=-1;
 function advance(...progress){
  // Many tree cells can finish within the same percentage point.
  if(progress[0]===last&&!progress[2])return;
  last=progress[0];
  self.postMessage({progress})
 }
 try{
  // Blob builds await mesh downloads during module evaluation. Register the
  // handler first or the initial message can arrive while imports are pending.
  advance(34,260,'校园道路与校徽数据');
  const {generateCampus}=await import('./geometry-builder.mjs');
  const result=await generateCampus(data,emit,advance);
  flush();
  const {planting,shoots}=result;
  include(result.wear);include(result.surface.data);
  for(const grid of [result.data.surface,planting?.cells,planting?.backdrop]){
   if(grid){include(grid.indices);include(grid.planes)}
  }
  for(const row of shoots.values())include(row);
  self.postMessage({result},buffers)
 }catch(error){
  self.postMessage({error:error.message||String(error)})
 }
};
