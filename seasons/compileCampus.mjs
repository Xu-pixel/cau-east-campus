import {Group,Mesh} from 'three/webgpu';

// Campus cells share a vertex layout. Asking WebGPU to compile an entire
// scene would upload thousands of buffers up front. Submit only one small
// cell per material, plus the two meshes with their own layouts. These
// stand-ins use the live geometries without touching parents or visibility.
function sample(geometry,material){
 const mesh=new Mesh(geometry,material);
 mesh.frustumCulled=false;
 return mesh
}

export async function compileCampus({renderer,scene,cam,mirror,parts,signs,dome,reflected,target,liquid},timeout=60000){
 const cells=new Map();
 for(const {geometry,material} of parts){
  const old=cells.get(material);
  if(!old||geometry.index.count<old.index.count)cells.set(material,geometry)
 }
 const main=new Group();
 for(const [material,geometry] of cells)main.add(sample(geometry,material));
 // Signs are generated after geometry and join the mandatory final pass.
 if(signs)main.add(sample(signs.geometry,signs.material));
 main.add(sample(dome.geometry,dome.material));
 const previous=renderer.getRenderTarget(),jobs=[];
 // r180 collects the pipelines synchronously on an initialized renderer.
 // Start both compiles before the first draw, which would otherwise serialize
 // the work. Reflections always use a single sample, including in film mode.
 try{
  renderer.setRenderTarget(target);
  jobs.push(renderer.compileAsync(main,cam,scene));
  if(cells.size){
   renderer.setRenderTarget(liquid);
   jobs.push(renderer.compileAsync(sample(cells.values().next().value,reflected),mirror,scene))
  }
 }finally{
  renderer.setRenderTarget(previous)
 }
 // Never draw with a half-built pipeline. If the driver stops responding,
 // return to the loader's retry / WebGL actions instead of trapping the user.
 let timer;
 try{
  await Promise.race([
   Promise.all(jobs),
   new Promise((_,reject)=>{
    timer=setTimeout(()=>reject(Error('准备校园材质超时，请重试或切换到 WebGL 流畅版。')),timeout)
   })
  ])
 }finally{clearTimeout(timer)}
}
