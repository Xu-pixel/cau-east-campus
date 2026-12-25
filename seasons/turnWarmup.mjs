// Three r180 keys draw resources by mesh, material, scene/camera and attachment
// format. A zero instance count keeps pipeline and binding preparation on
// the private target but makes getDrawParameters return null before encoding
// a GPU draw. Never change the live geometry's index range.
function prepareBatch(renderer,scene,camera,target,material,list){
 const deadline=performance.now()+3,batch=list.splice(-48);
 const previous=renderer.getRenderTarget(),children=scene.children;
 const saved=[],originalDraw=renderer.getRenderObjectFunction();
 let started=false;
 try{
  // All campus cells are direct children. Restrict this synchronous traversal
  // to the batch, without reparenting anything or walking the entire campus.
  scene.children=batch;
  for(const mesh of batch){
   saved.push([mesh,mesh.visible,mesh.frustumCulled,mesh.material]);
   mesh.visible=true;mesh.frustumCulled=false;
   if(material)mesh.material=material
  }
  // A new pipeline can be slower than a cached object. Check the clock
  // between objects, and always allow one to avoid starving a slow device.
  renderer.setRenderObjectFunction((mesh,...args)=>{
   if(started&&performance.now()>=deadline){list.push(mesh);return}
   started=true;
   const instanced=mesh.geometry.isInstancedBufferGeometry;
   const owner=instanced?mesh.geometry:mesh,key=instanced?'instanceCount':'count';
   const count=owner[key];owner[key]=0;
   try{renderer.renderObject(mesh,...args)}finally{owner[key]=count}
  });
  renderer.setRenderTarget(target);
  renderer.render(scene,camera)
 }finally{
  renderer.setRenderObjectFunction(originalDraw);
  scene.children=children;
  for(const [mesh,visible,culled,original] of saved){
   mesh.visible=visible;mesh.frustumCulled=culled;
   mesh.material=original
  }
  renderer.setRenderTarget(previous)
 }
}

function* prepareViews(state,targets){
 const {T,renderer,scene,cam,mirror,reflected,visibility,surfacesInView,reflectCamera,makeTarget}=state;
 // Only the visibility queries use copies. Five overlapping sectors cover a
 // full turn even on narrow screens. Start across the plaza from the spawn.
 const probe=cam.clone(),bounce=mirror.clone(),clip=new T.Vector4();
 const yaw=probe.rotation.y,seen=new Set(),mirrored=new Set();
 // Keep the vertical field of view that determines the live LOD thresholds.
 // Widen only the horizontal coverage, including on portrait viewports.
 probe.clearViewOffset();
 probe.aspect=Math.max(probe.aspect,1.28/Math.tan(probe.fov*Math.PI/360));
 probe.updateProjectionMatrix();
 for(const degrees of [150,75,-135,-65,0]){
  probe.rotation.set(probe.rotation.x,yaw+degrees*Math.PI/180,0,'YXZ');
  probe.updateMatrixWorld();
  const main=[],reflection=[];
  visibility.select(probe,probe.position,true,0,null,m=>{
   if(!m.visible&&!seen.has(m)){seen.add(m);main.push(m)}
  });
  yield;
  const {wet,pool,planeY,wallHit}=surfacesInView(probe);
  function collect(axis,at,side){
   reflectCamera(probe,bounce,axis,at,side,clip);
   visibility.select(bounce,probe.position,true,axis==='y'?1:axis==='x'?3:2,clip,m=>{
    if(!mirrored.has(m)){mirrored.add(m);reflection.push(m)}
   })
  }
  if(wet||pool)collect('y',planeY,1);
  if(wallHit)collect(wallHit.axis,wallHit.at,wallHit.side);
  yield;
  // Alternate the two passes so even a partial warm-up benefits both.
  while(main.length||reflection.length){
   for(const list of [main,reflection]){
    if(!list.length)continue;
    const secondary=list===reflection;
    const samples=secondary?0:state.samples;
    if(!targets.has(samples))targets.set(samples,makeTarget(samples));
    prepareBatch(renderer,scene,secondary?mirror:cam,targets.get(samples),secondary?reflected:null,list);
    yield
   }
  }
 }
}

export function turnWarmup(state){
 const targets=new Map();
 let work=prepareViews(state,targets),atlas=state.surfaces.value,resume=0;
 return (now,active,loading=false)=>{
  if(active)resume=now+160;
  if(now<resume||performance.now()-now>8)return true;
  // The starter can be usable for a long time on a slow link. When the
  // full atlas arrives, refresh the bindings for the new textures once.
  if(atlas!==state.surfaces.value){
   atlas=state.surfaces.value;
   work=prepareViews(state,targets)
  }
  if(!work)return loading;
  try{
   if(!work.next().done)return true
  }catch(error){console.warn('已停止视角预热',error);loading=false}
  work=null;
  for(const target of targets.values())target.dispose();
  targets.clear();
  return loading
 }
}
