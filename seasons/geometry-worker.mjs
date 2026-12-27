import {archiveFile,removeArchive,withArchiveLock} from './sceneStorage.mjs';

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
  // A failed read can fall back late. Keep the visible percent monotonic
  // while still showing what is being rebuilt.
  progress[0]=Math.max(last,progress[0]);
  if(progress[0]===last&&!progress[2])return;
  last=progress[0];
  self.postMessage({progress})
 }
 try{
  // Blob builds await mesh downloads during module evaluation. Register the
  // handler first or the initial message can arrive while imports are pending.
  advance(34,260,'校园道路与校徽数据');
  let result,archive;
  if(data.archive==='write'){
    const {archiveKey,writeArchive}=await import('./sceneArchive.mjs');
    const key=archiveKey(self.location.pathname,data);
    const written=await withArchiveLock(async()=>{
     const {generateCampus}=await import('./geometry-builder.mjs');
     const root=await navigator.storage.getDirectory();
     // Only the lock owner can mark a file as pending or clean up a write.
     self.postMessage({writing:true});
     const file=await root.getFileHandle(archiveFile,{create:true});
     return writeArchive(await file.createWritable(),key,
      (save,drain)=>generateCampus(data,save,()=>{},drain),storing=>self.postMessage({storing}))
    });
    self.postMessage({written});return
  }
  if(data.archive==='read'){
   // Read everything into the worker before attaching. Corruption, evicted
   // storage and stale build keys all fall back to the normal builder.
   try{
    const {archiveKey,readArchive}=await import('./sceneArchive.mjs');
    const key=archiveKey(self.location.pathname,data);
    const cached=await withArchiveLock(async()=>{
     const root=await navigator.storage.getDirectory();
     try{
      const file=await root.getFileHandle(archiveFile);
      advance(35,210,'读取本机预存');
      return await readArchive(await file.getFile(),key,f=>advance(35+Math.floor(f*39),210))
     }catch(error){
      if(error.name==='NotFoundError')return null;
      // Access can be revoked temporarily. Do not erase a valid archive
      // merely because its handle or stream is currently unavailable.
      if(error instanceof DOMException&&error.name!=='DataError')throw error;
      await removeArchive();return null
     }
    });
    if(cached){
     result=cached.result;archive={status:'hit',bytes:cached.bytes};
     advance(76,220,'复原校园场景');
     for(const batch of cached.batches)for(const mesh of batch)emit(mesh);
     advance(80,240,'路面纹理与磨损')
    }else archive={status:'invalid'}
   }catch(error){
    if(result)throw error;
    archive={status:'unavailable'}
   }
  }
  if(!result){
   const {generateCampus}=await import('./geometry-builder.mjs');
   result=await generateCampus(data,emit,advance,undefined,
    data.layout?layout=>self.postMessage({layout}):null)
  }
  flush();
  const {planting,shoots}=result;
  include(result.wear);include(result.surface.data);
  for(const grid of [result.data.surface,planting?.cells,planting?.backdrop]){
   if(grid){include(grid.indices);include(grid.planes)}
  }
  for(const row of shoots.values())include(row);
  self.postMessage({result,archive},buffers)
 }catch(error){
  self.postMessage({error:error.message||String(error)})
 }
};
