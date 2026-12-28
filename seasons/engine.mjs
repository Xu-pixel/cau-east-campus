// Native WebGPU forward renderer. An HDR scene, two cached solar projections
// and the post chain all stay on one GPUDevice.
import * as T from 'three/webgpu';
import * as N from 'three/tsl';
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js';
import {canopy,sway} from './canopy.mjs';
import {undergrowth,boxwood} from './planting.mjs';
import {presets,skyRig} from './daylight.mjs';
import {placeShadow,shadowReceivers} from './shadowGrid.mjs';
import {waterReceivers,channelY,pavingY} from './reflectionZones.mjs';
import {fieldTexture} from './field.mjs';
import {resources} from './resources.ts';
import {pavingSource} from './paving.mjs';
import {loadCampus} from './geometry.mjs';
import {compileCampus} from './compileCampus.mjs';
import {yieldToBrowser} from './yield.mjs';
import {campusMeshes,viewFilter} from '../grade/visibility.mjs';
import {galleryGlass} from './galleryGlass.mjs';
import {winterPlantTexture} from '../grade/winterBotany.mjs';
import {leafTexture} from '../grade/trees.mjs';
import {decodeInWorker} from './decode-worker.mjs';
import {materialBank} from './materials.mjs';
import {barkTexture} from '../grade/surface.mjs';
import {occlusionMap,textSigns} from './maps.mjs';
import {bakedLight,unpack} from './bakedLight.mjs';
import horizon from './horizon.wgsl';
import lamps from './lamps.wgsl';
import {lampShader} from './lampLayout.mjs';
import {prepareLampMap} from './lampField.mjs';
import radiance from './lighting.wgsl';
import cutout from './cutout.wgsl';
import skySource from './atmosphere.wgsl';
import finishes from './finishes.wgsl';
import weathering from './wear.wgsl';
import {westShade} from './westShade.mjs';
const lightingSource=radiance.replace('// @finishes',finishes).replace('// @wear',weathering).replace('// @lamps',lampShader(lamps)).replace('// @horizon',horizon).replace('// @westShade',westShade(true));
import {resolutionPlan,renderBudget} from './resolution.mjs';
import {replaceTextures,frameQueue,completeBatch,monitorDevice,uploadOperation,releaseUploadedPixels,resizeTarget2D,waitForGraphics} from './renderResources.mjs';
import {postChain} from './post.mjs';
import {CampusCamera,reverseDepth,drawPerspective} from './depth.mjs';
const {Fn,vec3,vec4,uniform,attribute,texture,uv,cameraPosition,positionWorld,normalLocal,select,mix,If,float,normalize,sampler,wgslFn}=N;
const v=(...a)=>new T.Vector3(...a);
const label=document.getElementById('status');
const progress=async s=>{label.textContent=s;await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))};
function previewSky(bytes){
 return {width:256,height:128,data:new Uint16Array(unpack(bytes,256*128*8).buffer)}
}
async function fullSkies(){
 const {dayFile,duskFile}=await resources();
 return decodeInWorker(()=>new Worker(new URL('./sky-worker.mjs',import.meta.url),{type:'module'}),
  [dayFile,duskFile],files=>files.map(bytes=>new HDRLoader().setDataType(T.HalfFloatType).parse(bytes.buffer)))
}
function hdr({width,height,data}){
 const src=new T.DataTexture(data,width,height,T.RGBAFormat,T.HalfFloatType);
 // The sky bake samples only mip zero. The baked atlas owns the mip chain.
 src.wrapS=T.RepeatWrapping;src.magFilter=src.minFilter=T.LinearFilter;src.needsUpdate=true;return src
}
function nodeMaterial(fragment){
 const m=new T.NodeMaterial();m.fragmentNode=fragment;m.side=T.DoubleSide;m.toneMapped=false;return m
}
const palettes=[
 // sun direction, RGB sunlight, diffuse skylight, environment, sunset mix, haze, exposure
 [[-.57,.79,.62],[2.54,2.32,2.02],[.47,.60,.81],2.04,0,.0034,.98],
 [[-.8,.076,.43],[.14,.11,.17],[.096,.136,.23],.18,1,.0046,1.23],
 [[-.62,.76,.5],[1.51,1.44,1.36],[.59,.71,.82],1.3,0,.0027,.97],
 [[-.59,.547,.834],[2.33,2.06,1.72],[.38,.51,.70],1.63,0,.0034,1.03],
 [[-.82,.258,.52],[3.29,1.69,.765],[.41,.47,.61],.85,1,.0046,1.03],
 [[-.92,.109,.26],[.52,.234,.193],[.31,.275,.46],.52,1,.0048,1.10],
 [[-.82,.46,.21],[.13,.17,.257],[.34,.43,.65],.77,0,.0045,1.03],
 [[-1,.095,.12],[.72,.21,.17],[.26,.205,.374],.525,1,.0049,1.16],
 [[-.38,.55,-.73],[.032,.044,.067],[.048,.061,.105],.031,0,.0038,1.32]
];
export function recommendedQuality(){
 // Use the temporal path for normal browsing. Film is an explicit
 // opt-in to 4x MSAA, even in a small or standard-DPI window.
 return 'auto'
}
export async function init(canvas,quality=recommendedQuality(),starter,lightChange,advance,options={}){
 const budget=renderBudget(options);
 let renderer,lifetime;
 try{
  if(!navigator.gpu)throw Error('WebGPU 不可用');
  renderer=new T.WebGPURenderer({canvas,alpha:false,antialias:false,powerPreference:'high-performance',trackTimestamp:false});
  lifetime=monitorDevice(renderer,canvas);
  await waitForGraphics(lifetime.run(()=>renderer.init()),20000,'WebGPU initialisation timed out');
  if(!renderer.backend.isWebGPUBackend)throw Error('浏览器没有提供原生 WebGPU');
 }catch(cause){
  lifetime?.check();
  throw Object.assign(Error('无法初始化 WebGPU',{cause}),{code:'WEBGPU_INIT'})
 }
 const device=renderer.backend.device;
 Object.assign(canvas.dataset,{renderBudget:budget.id,renderTargets:'1',retiredTextures:'0',gpuQueuePeak:'0',releasedDetailBytes:'0'});
 const queue=frameQueue(device.queue,budget.queue,peak=>{canvas.dataset.gpuQueuePeak=String(peak)});
 let frameError=null,entered=false;
 device.addEventListener('uncapturederror',e=>{
  if(lifetime.lost)return;
  const error=e.error;
  if(entered&&(error.constructor?.name==='GPUOutOfMemoryError'||error.constructor?.name==='GPUInternalError')){
   canvas.dispatchEvent(new CustomEvent('campus:render-failure',{detail:error}));
   return
  }
  frameError??=error;console.error(error.message)
 });
 const waitForQueue=()=>waitForGraphics(lifetime.run(()=>device.queue.onSubmittedWorkDone()),60000,
   '准备校园材质超时，请重试或切换到 WebGL 流畅版。');
 const gpu='WebGPU · '+[device.adapterInfo?.vendor,device.adapterInfo?.architecture,'TSL'].filter(Boolean).join(' · ');
 advance?.(30);
 const scene=new T.Scene(),cam=new CampusCamera(56,1,.14,1290);
 renderer.setClearColor(0xffffff,1);renderer.outputColorSpace=T.SRGBColorSpace;
 const lens={lock:false,ev:0,grain:1},shared={px:uniform(new T.Vector2())};
 const sun=uniform(v()),key=uniform(v()),sky=uniform(v()),look=uniform(new T.Vector4()),season=uniform(0),climate=uniform(new T.Vector4()),exposure=uniform(1);
 await lifetime.run(()=>progress('正在加载校园材质'));
 const [bank,skies]=await lifetime.run(()=>Promise.all([materialBank(T,starter,null,true),starter?starter.slice(17,19).map(previewSky):fullSkies()]));
 advance?.(33);
 await lifetime.run(()=>progress('正在加载树叶与地表纹理'));
 const day=texture(hdr(skies[0])),dusk=texture(hdr(skies[1]));
 const surfaces=texture(bank.surfaces);
 // Run the mesh worker in parallel with the procedural texture generators.
 async function plantTextures(){
  await lifetime.run(yieldToBrowser);
  const shrub=texture(boxwood());
  await lifetime.run(yieldToBrowser);
  const leaf=texture(leafTexture(T));
  await lifetime.run(yieldToBrowser);
  const winter=texture(winterPlantTexture(T));
  const markings=texture(fieldTexture(T));
  return {shrub,leaf,winter,markings}
 }
 const primary=new T.NodeMaterial();primary.side=T.DoubleSide;primary.toneMapped=false;
 const {parts,attach}=campusMeshes(scene,primary),visibility=viewFilter(parts);
 const patina=uniform(1),wind=uniform(new T.Vector4(0,.82,0,0));
 advance?.(37,240,'图书馆与广场');
 // WebGPU builds the same materials while the worker finishes trees and
 // terrain. Cached archives and the main-thread fallback have no early layout.
 let announce;
 const early=new Promise(resolve=>{announce=resolve});
 const model=loadCampus({gpu:true,wood:bank.wood?.image,mobile:options.device==='mobile'},
  mesh=>{lifetime.check();attach(mesh)},advance,options.store,announce);
 const [plan,{shrub,leaf,winter,markings}]=await lifetime.run(()=>
  Promise.all([Promise.race([early,model]),plantTextures()]));
 const {K,plazaBands}=plan;
 const cracks=texture(bank.cracks);
 // Compile only. Each distinct binding gets its own tiny, filterable
 // texture. No pixels are drawn before the real maps have replaced them.
 function pendingMap(){
  const t=new T.DataTexture(new Uint8Array(4),1,1);
  t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true;
  return texture(t)
 }
 const noise=pendingMap(),granite=pendingMap(),occ=pendingMap(),bounceMap=pendingMap();
 // Same binding layout for the procedural fallback and the PBR array.
 function fallbackBark(){
  const src=barkTexture(T),{data,width,height}=src.image;
  const tex=new T.DataArrayTexture(data,width,height,1);
  tex.generateMipmaps=true;tex.minFilter=src.minFilter;tex.magFilter=src.magFilter;
  tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.needsUpdate=true;
  return tex
 }
 const bark=texture(bank.wood??fallbackBark());
 // Only the lookup and its mip chain are sampled by the three main passes.
 const solar=uniform(new T.Vector3()),winterClear=uniform(0);
 const atlasSky=new T.RenderTarget(...budget.atlas,{type:T.HalfFloatType,depthBuffer:false});
 atlasSky.texture.wrapS=T.RepeatWrapping;
 atlasSky.texture.generateMipmaps=true;
 atlasSky.texture.minFilter=T.LinearMipmapLinearFilter;
 const environment=texture(atlasSky.texture);
 // The sky is baked into a panoramic target independently of the screen.
 // The full-screen triangle has a top-left UV origin in this pass.
 const skyPass=new T.QuadMesh(nodeMaterial(wgslFn(skySource)(uv(),solar,season,day,dusk,sampler(day),noise,sampler(noise),winterClear)));
 skyPass.material.depthTest=skyPass.material.depthWrite=false;
 const shadowCams=[194,976].map((span,i)=>{
  const size=budget.shadow,rt=new T.RenderTarget(size,size,{type:T.UnsignedByteType,depthBuffer:true});
  rt.texture.magFilter=rt.texture.minFilter=T.NearestFilter;
  const camera=new T.OrthographicCamera(-span/2,span/2,span/2,-span/2,1,2200);
  // Anchor the solar grid to the polar axis. A vertical up vector rotates
  // the shadow texels rapidly when the sun passes overhead.
  camera.up.set(0,.642788,-.766044);
  camera.coordinateSystem=T.WebGPUCoordinateSystem;
  return {span,rt,camera,matrix:uniform(new T.Matrix4()),tex:texture(rt.texture),center:v(1e4,0,1e4)}
 });
 const tint=attribute('tint','vec4'),id=tint.a.mul(255).round();
 // The alpha channel of the HDR buffer holds distance. Use stratified
 // coverage at cutout edges instead of writing sample coverage into alpha.
 const edgePhase=uniform(0);
 const foliage=(near=false,resolve=false)=>Fn(()=>{
  const a=uv(),cover=vec4(1).toVar();
  const gx=N.dFdx(a).toVar(),gy=N.dFdy(a).toVar();
  const sample=resolve?
   N.fract(N.fract(N.screenCoordinate.xy.floor().dot(N.vec2(.06711056,.00583715))).mul(52.982).add(edgePhase)).sub(.5).toVar():float(0);
  const s=positionWorld.x.add(positionWorld.z),h=positionWorld.y;
  const strands=N.vec2(s.add(h),s.sub(h)).mul(9).toVar();
  const spanWire=resolve?N.fwidth(strands).min(.14).toVar():N.vec2(0);
  If(id.equal(K.perforation),()=>{
   const dims=N.vec2(16,9);
   const pitch=gx.abs().add(gy.abs()).mul(dims).length().min(.34);
   a.mul(dims).fract().sub(.5).length().lessThan(sample.mul(pitch).add(.226)).discard()
  });
  If(id.equal(K.chain),()=>{
   const wire=strands.fract().sub(.5).abs().sub(spanWire.mul(sample));
   N.min(wire.x,wire.y).greaterThan(.032).discard()
  });
  If(id.equal(K.leaf).or(id.equal(K.needles)).or(id.equal(K.ginkgo)),()=>{
   cover.assign(leaf.sample(a).grad(gx,gy));
   const alpha=cover.a.toVar();
   if(near){
    // Strong alpha alone would leave solid cards amongst individual leaves.
    // Thin the masked shoot by its leaf pigment during the handoff.
    const f=N.smoothstep(wind.z.mul(.53),N.max(.01,wind.z),positionWorld.distance(cameraPosition));
    const base=cover.r.div(N.max(cover.a,.04));
    const amount=N.smoothstep(.13,.92,f.add(base.sub(.56).mul(.88)));
    alpha.assign(cover.a.mul(select(id.equal(K.needles).or(wind.z.lessThan(.1)),1,amount)));
   }
   // Preserve fine leaf edges as the alpha mask collapses into its mips.
   // Foreshortened cards can collapse to solid strips even at high
   // resolution. Measure projected anisotropy from the UV Jacobian and
   // thin only those fringes, leaving distant canopy coverage intact.
   const span=N.max(gx.length(),gy.length()).toVar();
   const area=N.abs(gx.x.mul(gy.y).sub(gx.y.mul(gy.x)));
   const ratio=area.div(N.max(.0000000001,span.mul(span)));
   const edge=float(1).sub(N.smoothstep(.045,.255,ratio));
   const threshold=mix(.334,.257,N.smoothstep(.001,.025,span));
   const fringe=edge.mul(mix(.46,.15,N.smoothstep(.05,.16,span)));
   const transition=mix(.09,.205,N.smoothstep(.001,.019,span));
   alpha.lessThan(threshold.add(fringe).add(sample.mul(transition))).discard();
  });
  If(id.equal(36).or(id.equal(37)).or(id.equal(39)),()=>{
   cover.assign(winter.sample(a).grad(gx,gy));cover.a.lessThan(select(id.equal(36),.108,.368).add(sample.mul(.105))).discard()
  });
  return cover
 })();
 const shadow=nodeMaterial(Fn(()=>{
  const cover=foliage();
  const z=float(.5).sub(positionWorld.dot(sun).div(2400)),d=z.mul(255);
  return vec4(d.floor().div(255),d.fract(),0,cover.a)
 })());
 const useBake=uniform(new URLSearchParams(location.search).get('gi')==='0'?0:1);
 const env=wgslFn(lightingSource+'\n'+pavingSource(plazaBands));
 const capturePlane=uniform(new T.Vector4()),surfacePlane=uniform(new T.Vector4());
 const mirrorTarget=()=>new T.RenderTarget(4,4,{type:T.HalfFloatType,depthTexture:new T.DepthTexture(4,4,T.FloatType)});
 const liquid=mirrorTarget(),facade=mirrorTarget();
 const waterVP=uniform(new T.Matrix4()),wallVP=uniform(new T.Matrix4());
 const fake=texture(granite.value),waterMap=texture(liquid.texture),wallMap=texture(facade.texture);
 const shade=(point,normal,base,mask,st,secondary=false)=>env(
  point,normal,base,mask,st,cameraPosition,sun,key,sky,look,season,climate,
  shadowCams[0].matrix,shadowCams[1].matrix,shadowCams[0].tex,shadowCams[1].tex,
  environment,sampler(environment),noise,granite,surfaces,bark,cracks,shrub,sampler(surfaces),occ,sampler(occ),markings,
  secondary?fake:waterMap,secondary?fake:wallMap,waterVP,wallVP,secondary?capturePlane:surfacePlane,patina,bounceMap,useBake
 );
 // A cell may mix opaque faces and cutouts. Classify indexed triangles
 // once rather than guessing from a group's name or rechecking per frame.
 const needsMask=new Uint8Array(256);
 for(const k of [K.perforation,K.chain,K.leaf,K.needles,K.ginkgo,K.twig,K.straw,K.dryleaf])needsMask[k]=1;
 const masked=wgslFn(cutout);
 const cutoutShade=(near,secondary)=>Fn(()=>{
  const cover=masked(positionWorld,normalLocal,id,foliage(near,!secondary),uv(),secondary?capturePlane:surfacePlane);
  return shade(positionWorld,normalLocal,tint,cover,uv(),secondary)
 })();
 primary.fragmentNode=Fn(()=>shade(positionWorld,normalLocal,tint,vec4(1),uv()))();
 const fixedMask=nodeMaterial(cutoutShade(false,false));
 const foliageMaterial=nodeMaterial(cutoutShade(true,false));
 foliageMaterial.positionNode=sway(N.positionLocal,id,uv(),wind,cameraPosition);
 // Wood still moves with its attached leaves. Its solid fragments can
 // write depth before the more expensive masked foliage around them.
 const glassRail=galleryGlass(T,nodeMaterial(Fn(()=>{
  const view=normalize(cameraPosition.sub(positionWorld));
  const angle=N.abs(N.dot(normalize(normalLocal),view)).clamp(0,1);
  const rim=N.pow(float(1).sub(angle),3);
  const skyTint=sky.mul(vec3(.78,1.09,1.19)).mul(uv().y.mul(.48).add(.72));
  return vec4(skyTint.add(key.mul(.087)),rim.mul(.349).add(.136))
 })()));
 const woodMaterial=nodeMaterial(primary.fragmentNode);
 woodMaterial.positionNode=foliageMaterial.positionNode;
 const reflected=nodeMaterial(cutoutShade(false,true));
 const dome=new T.Mesh(new T.SphereGeometry(1120,36,24),nodeMaterial(shade(positionWorld,vec3(0,1,0),vec4(1,1,1,1),vec4(1),vec2zero(),true)));
 function vec2zero(){return N.vec2(0)}
 dome.material.side=T.BackSide;dome.material.depthWrite=false;dome.renderOrder=5;dome.frustumCulled=false;
 // One depth format per quality path. Resize never changes the sample
 // count of a live pipeline or the dimensions of the display canvas twice.
 const makeTarget=samples=>new T.RenderTarget(4,4,{
  type:T.HalfFloatType,depthTexture:new T.DepthTexture(4,4,T.FloatType),samples
 });
 // Keep depth sample counts stable for the two pipelines. Movement never
 // reallocates the main target or changes the canvas dimensions.
 const single=makeTarget(0),film=makeTarget(4);
 const mirror=new CampusCamera();
 const shaders=[primary,woodMaterial,fixedMask,foliageMaterial];
 const prepared=new Set([...shaders,reflected,dome.material]);
 prepared.forEach(reverseDepth);
 // r180 can update cached sampler templates. Other backends, OPFS hits
 // and cooperative builds take the original final-compile path only.
 const overlap=!plan.data&&parts.length>0&&renderer._nodes?.nodeBuilderCache instanceof Map;
 function precompile(){
  if(!overlap)return;
  const geometry=parts.reduce((g,m)=>m.geometry.attributes.position.count<g.attributes.position.count?m.geometry:g,parts[0].geometry);
  geometry.attributes.tint.normalized=true;
  return compileCampus({renderer,scene,cam,mirror,parts:shaders.map(material=>({geometry,material})),
   dome,reflected,target:quality==='fine'?film:single,liquid})
 }
 const [{data,wear,surface,planting:roots,shoots:branchesByCell}]=await lifetime.run(()=>
  Promise.all([model,precompile()]));
 const hull=shadowReceivers(data);
 prepareLampMap(bank.cracks,data,parts);
 const tile=i=>{
  const {data,width:w}=surface;
  const a=new T.DataTexture(data.subarray(i*4*w*w,(i+1)*4*w*w),w,w);
  a.minFilter=T.LinearMipmapLinearFilter;a.magFilter=T.LinearFilter;a.generateMipmaps=true;
  a.wrapS=a.wrapT=T.RepeatWrapping;a.anisotropy=8;a.needsUpdate=true;return a
 };
 const planting=undergrowth(roots),crowns=canopy(branchesByCell);
 for(const m of parts){
  const attrs=m.geometry.attributes;
  attrs.normal.normalized=attrs.normal.itemSize===4;attrs.tint.normalized=true;
 }
 const irradiance=bakedLight(T,lightChange,data);
 await lifetime.run(yieldToBrowser);
 advance?.(81,240,'环境光照与标牌');
 const tiles=[tile(0),tile(1)],maps=[...tiles,tiles[1],occlusionMap(data,wear),irradiance.volume];
 replaceTextures([noise,granite,fake,occ,bounceMap],maps,overlap?renderer:null);
 await lifetime.run(yieldToBrowser);
 const {geometry,atlas}=textSigns(data);
 advance?.(85);
 await lifetime.run(()=>progress('正在加载天空与玻璃反射'));
 function hasMask(indices,colors){
  for(let j=0;j<indices.length;j++)if(needsMask[colors[4*indices[j]+3]])return true;
  return false
 }
 for(const m of parts){
  const g=m.geometry,colors=g.attributes.tint.array;
  if(m.userData.railing)m.material=glassRail;
  else if(m.userData.zone===14)m.material=m.name.includes('枝干_')?woodMaterial:foliageMaterial;
  else if(hasMask(g.index.array,colors))m.material=fixedMask;
  m.userData.mainMaterial=m.material
 }
 const signs=new T.Mesh(geometry,nodeMaterial(Fn(()=>{
  const a=texture(atlas);a.a.lessThan(.32).discard();
  const lit=N.max(sky.y.mul(1.5),attribute('shine','float').mul(2.13).add(.26));
  return vec4(a.rgb.pow(2.15).mul(lit),positionWorld.distance(cameraPosition))
 })()));
 signs.material.polygonOffset=true;signs.material.polygonOffsetFactor=-1;signs.material.polygonOffsetUnits=-1;
 signs.renderOrder=1;scene.add(signs);
 scene.add(dome);
 const sunlight=[sun,key,sky,look,climate,shadowCams[0].matrix,shadowCams[1].matrix,shadowCams[0].tex,shadowCams[1].tex];
 const hashSource=lightingSource.slice(lightingSource.indexOf('fn hash2('),lightingSource.indexOf('fn coverage('));
 const shadowFunctions=hashSource+lightingSource.slice(lightingSource.indexOf('fn filterSun('));
 const branches=crowns.attach(scene,wind,sunlight,hashSource,lightingSource.slice(lightingSource.indexOf('fn leafShadow(')));
 // TSL omits samplers on nearest-only textures. Use the same clamp sampler
 // as the main pass for gathers. Only the solar maps supply depth values.
 const garden=planting.attach(scene,[...sunlight,sampler(occ)],shadowFunctions,data.surface.sample,patina,occ.value.image.data,wind);
 // Include instanced vegetation, the dome and signed polygon offsets, but
 // leave the shadow override and screen-space passes outside this set.
 scene.traverse(o=>{
  if(o.isMesh&&!prepared.has(o.material)){
   reverseDepth(o.material);prepared.add(o.material)
  }
 });
 let target,layout,mirrorWidth,mirrorHeight;
 const sceneSize={width:0,height:0};
 const post=postChain(renderer,cam,{lens,shared,exposure,look,sun,key,solar,shadow:shadowCams[0]});
 let mode=-1,cut=true,dirty=true,skyDirty=false,frames=0;
 function resize(){
  if(lifetime.lost)return;
  const fine=quality==='fine';
  const {output,effects}=resolutionPlan(innerWidth,innerHeight,devicePixelRatio,quality,device.limits.maxTextureDimension2D,budget);
  const key=[quality,output.width,output.height,effects.width,effects.height].join('/');
  if(key===layout)return;
  layout=key;
  target=fine?film:single;
  const unused=fine?single:film;
  resizeTarget2D(target,output.width,output.height);
  Object.assign(sceneSize,output);
  cam.aspect=output.width/output.height;cam.updateProjectionMatrix();
  if(canvas.width!==output.width||canvas.height!==output.height){
   renderer.setSize(output.width,output.height,false);
   // r180 converts linear output to sRGB in its own fixed-sample target.
   // Its first allocation remains lazy. The canvas uses a pixel ratio of 1.
   const display=renderer._frameBufferTarget;
   if(display?.isPostProcessingRenderTarget)resizeTarget2D(display,canvas.width,canvas.height)
  }
  const {width:w,height:h}=effects;
  const scale=fine?.64:quality==='auto'?.52:quality==='eco'?.35:.41;
  const mw=Math.max(4,Math.round(w*scale)),mh=Math.max(4,Math.round(h*scale));
  // Retain valid 4px bindings for the shader even in a dry winter scene.
  // Grow each mirror only when its receiver actually enters the frustum.
  const current=renderer.getRenderTarget();
  try{
   // Shrinking the inactive quality path should release its large images
   // now, even if that quality is never selected again.
   if(resizeTarget2D(unused,4,4)){
    renderer.setRenderTarget(unused);renderer.clear(true,true,false)
   }
   for(const rt of [liquid,facade]){
    if(mirrorWidth!==undefined&&((rt.width===mw&&rt.height===mh)||(rt.width===4&&rt.height===4)))continue;
    resizeTarget2D(rt,4,4);
    renderer.setRenderTarget(rt);renderer.clear(true,true,false)
   }
  }finally{renderer.setRenderTarget(current)}
  mirrorWidth=mw;mirrorHeight=mh;
  post.resize(output,effects);cut=true
 }
 let envExposure=1,calendar=[1,690,0];
 function setMode(m,controls){
  if(!controls&&mode===m)return;
  mode=m;cut=dirty=true;
  calendar=controls||presets[m];
  if(calendar[2]===3)calendar=[3,calendar[1],3];
  irradiance.select(calendar);
  const [year,time,weather]=calendar;
  const rig=skyRig(year,time,weather,calendar[3]);
  const [dir,rgb,amb,power,sunset,haze,e]=controls?
    [rig.dir,rig.key,rig.sky,rig.power,rig.sunset,rig.haze,rig.exposure]:palettes[m];
  sun.value.set(...dir).normalize();sky.value.set(...amb);key.value.set(...rgb);
  season.value=m;climate.value.fromArray(rig.climate);
  // Preset shots use the artistic key above. Keep the visible sun aligned
  // with it while allowing twilight and night to cross the horizon.
  const twilight={1:-.08,5:-.019,6:-.047,7:-.04,8:-.4};
  const alt=controls?rig.altitude:(twilight[m]??sun.value.y);
  winterClear.value=year===3&&weather===0?1:0;
  solar.value.set(alt,controls?rig.overcast:m===6?.82:m===1?.43:0,Math.atan2(dir[2],dir[0]));
  look.value.set(power,sunset,haze,controls?rig.lamp:[1,5,6,7,8].includes(m)?1:0);
  envExposure=e;if(!lens.lock||!frames)exposure.value=e
 }
 function bake(){
  const cold=calendar[0]===3,snow=calendar[2]===3;
  const active=o=>{
   const d=o.userData;
   if(d.snow)return snow;
   if(d.peony)return calendar[0]<2;
   if(d.vine)return !cold;
   if(d.cover)return cold?d.zone===23:d.zone===8;
   if(d.zone===30&&cold)return false;
   if(o.name.includes('水渠休眠期'))return cold;
   return d.season!==(cold?-1:1)
  };
  visibility.restore(active);
  dome.visible=signs.visible=false;
  scene.overrideMaterial=shadow;
  for(let i=0;i<shadowCams.length;i++){
   const {span,rt,camera,matrix,center}=shadowCams[i];
   if(i&&!dirty)continue;
   if(i)center.set(-89,8,-38);
   else if(center.distanceToSquared(cam.position)>24**2){
    // Keep the same pivot on consecutive time-of-day updates and head turns.
    center.copy(cam.position).round()
   }
   placeShadow(camera,sun.value,center,1024,span,rt.width,i?hull:null);
   matrix.value.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
   for(const m of parts)m.visible=m.userData.active&&m.castShadow&&!m.userData.land;
   renderer.setRenderTarget(rt);renderer.render(scene,camera)
  }
  scene.overrideMaterial=null;dome.visible=signs.visible=true;dirty=false;visibility.restore(active)
 }
 function reflectCamera(source,out,axis,offset,side,plane){
  // The camera also sees foreground-only geometry such as the rider.
  // Mirror targets use the campus layer, matching the solar shadow cameras.
  out.copy(source);out.layers.set(0);out.position[axis]=offset*2-source.position[axis];
  const forward=source.getWorldDirection(v());forward[axis]*=-1;
  out.up.set(0,1,0).applyQuaternion(source.quaternion);out.up[axis]*=-1;
  out.lookAt(forward.add(out.position));out.updateMatrixWorld(true);
  plane.set(axis==='x'?side:0,axis==='y'?side:0,axis==='z'?side:0,-offset*side)
 }
 function mirrorScene(axis,offset,side,dst,mat){
  resizeTarget2D(dst,mirrorWidth,mirrorHeight);
  reflectCamera(cam,mirror,axis,offset,side,capturePlane.value);
  mat.value.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse);
  dome.position.copy(mirror.position);
  visibility.select(mirror,cam.position,true,axis==='y'?1:axis==='x'?3:2,capturePlane.value);
  drawPerspective(renderer,dst,scene,mirror)
 }
 // Tight receiver extents in the surveyed coordinates, including the 17.43 m
 // channel. Wet paving uses a separate reference height on rainy days.
 const box=(...b)=>new T.Box3(v(...b.slice(0,3)),v(...b.slice(3)));
 const mirrors=[
  {id:1,b:box(100.48,.6,-18.8,100.7,4.9,12.8),axis:'x',at:100.5,side:-1},
  {id:3,b:box(77,-.2,38.5,171,46,41.1),axis:'z',at:40.88,side:1},
  {id:2,b:box(-32,0,-46.4,54,35.9,-43.6),axis:'z',at:-45.34,side:1}
 ];
 const {channel,ground}=waterReceivers(T.Box3,T.Vector3);
 const frustum=new T.Frustum(),vp=new T.Matrix4();
 function surfacesInView(view){
  const {x,y,z}=view.position;
  frustum.setFromProjectionMatrix(vp.multiplyMatrices(view.projectionMatrix,view.matrixWorldInverse),view.coordinateSystem,view.reversedDepth);
  const visible=b=>frustum.intersectsBox(b);
  const wet=calendar[2]===2&&visible(ground);
  const pool=calendar[0]!==3&&y>.17&&channel.distanceToPoint(view.position)<108&&visible(channel);
  const wallHit=mirrors.find(({b,id})=>visible(b)&&(id===1?x>42&&x<100.5&&z>-45&&z<42:
    id===3?z>42&&z<96&&x>0:x>-78&&x<85&&z> -45.34&&z<79));
  // Keep the ground projection stable if the channel enters or leaves a wet view.
  const groundReflection=wet||!pool;
  const planeY=groundReflection?pavingY:channelY;
  return {pool,wet,wallHit,planeY}
 }
 function reflectViews(){
  const {pool,wet,wallHit,planeY}=surfacesInView(cam);
  surfacePlane.value.set(pool||wet?1:0,wallHit?.id||0,planeY,0);
  if(!wet&&!pool&&!wallHit)return;
  signs.visible=false;
  for(const m of parts)m.material=reflected;
  if(wet||pool)mirrorScene('y',planeY,1,liquid,waterVP);
  if(wallHit)mirrorScene(wallHit.axis,wallHit.at,wallHit.side,facade,wallVP);
  capturePlane.value.set(0,0,0,0);
  for(const m of parts)m.material=m.userData.mainMaterial;
  signs.visible=true
 }
 function inBreeze(){return wind.value.y>0&&calendar[0]!==3&&calendar[2]!==3&&mode!==2}
 function render(dt,walk,moving=false,capture=false,airStep=dt,streetMotion=false){
  if(lifetime.lost)return;
  const activeWind=inBreeze();
  if(activeWind&&!capture)wind.value.x+=Math.min(.15,airStep);
  wind.value.w=activeWind?1:0;
  garden.hide();branches.hide();cam.updateMatrixWorld();cam.updateProjectionMatrix();
  const q=shadowCams[0].center;
  if(dirty||skyDirty){
   renderer.setRenderTarget(atlasSky);skyPass.render(renderer);skyDirty=false
  }
  if(dirty||q.distanceToSquared(cam.position)>24**2)bake();
  if(cut||moving||capture)reflectViews();
  edgePhase.value=post.prepare(cut||(moving&&capture),moving&&!capture,(activeWind||streetMotion)&&!capture,target);
  dome.position.copy(cam.position);
  visibility.select(cam,cam.position,true,0);
  const cold=calendar[0]===3||calendar[2]===3;
  garden.prepare(cam,mode===2||calendar[2]===3,cold);
  branches.prepare(cam,mode===2?0:quality==='eco'?4.3:cold?5.3:quality==='smooth'?6.5:quality==='auto'?8.2:9.5,
   quality==='eco'?210:quality==='smooth'?330:quality==='auto'?590:800,cold);
  drawPerspective(renderer,target,scene,cam);
  post.render();frames++;cut=false;
  queue.submitted()
 }
 resize();
 label.textContent='正在计算日照与阴影';
 function prepareMaterials(){
  return lifetime.run(()=>compileCampus({renderer,scene,cam,mirror,parts,signs,dome,reflected,target,liquid}))
 }
 async function prepareTurns(){
  const {turnWarmup}=await lifetime.run(()=>import('./turnWarmup.mjs'));
  const warm=turnWarmup({T,renderer,scene,cam,mirror,reflected,surfaces,visibility,reflectCamera,surfacesInView,
   makeTarget,get samples(){return target.samples}});
  return (...args)=>!lifetime.lost&&warm(...args)
 }
 const upload=submit=>lifetime.run(()=>uploadOperation(device,submit));
 const nextFrame=()=>lifetime.run(()=>new Promise(requestAnimationFrame));
 // Limit each deferred upload to 8 MiB. Three owns the allocation and
 // mipmaps. Only the new, unbound RGBA8 banks and half-float sky are staged.
 async function stageMap(map){
  await nextFrame();
  const {width,height,depth=1,data}=map.image;
  const uploadBytes=8*1024*1024;
  if(data.byteLength<=uploadBytes||map.flipY||map.format!==T.RGBAFormat||
     !(map.type===T.UnsignedByteType||map.type===T.HalfFloatType)){
   return upload(()=>renderer.initTexture(map))
  }
  await upload(()=>{
   map.source.dataReady=false;
   try{renderer.initTexture(map)}finally{map.source.dataReady=true}
  });
  const texture=renderer.backend.get(map).texture;
  const bytesPerRow=width*4*data.BYTES_PER_ELEMENT;
  const rows=Math.max(1,Math.floor(uploadBytes/bytesPerRow));
  const layers=Math.max(1,Math.floor(rows/height));
  // Group whole array layers, or split a single large HDR into row bands.
  for(let z=0;z<depth;z+=layers)for(let y=0;y<height;y+=rows){
   await nextFrame();
   const h=Math.min(rows,height-y),count=Math.min(layers,depth-z);
   const offset=(z*height+y)*width*4;
   await upload(()=>device.queue.writeTexture({texture,origin:[0,y,z]},data.subarray(offset,offset+width*h*count*4),
    {bytesPerRow,rowsPerImage:h},[width,h,count]));
   // On a shared-memory GPU the browser may keep each write's staging
   // copy alive until the fence completes, even across multiple RAFs.
   if(budget.id!=='desktop')await waitForQueue()
  }
  if(map.generateMipmaps)await upload(()=>renderer.backend.generateMipmaps(map))
 }
 let uploading=false;
 async function enhance(notify){
  const [textures,skies]=await lifetime.run(()=>completeBatch([materialBank(T,null,notify,true),fullSkies()]));
  const skyMaps=skies.map(hdr);
  const next=[textures.surfaces,prepareLampMap(textures.cracks,data,parts,cracks.value),...skyMaps];
  const nodes=[surfaces,cracks,day,dusk];
  if(textures.wood){next.push(textures.wood);nodes.push(bark)}
  // Keep rendering the preview until every mip chain is complete.
  uploading=true;
  try{
   for(const map of next)await stageMap(map);
   await waitForQueue();
   lifetime.check();
   canvas.dataset.retiredTextures=String(replaceTextures(nodes,next,renderer))
  }catch(error){
   // These candidates have never been bound. Keep the active preview
   // usable (including lazy samplers) and release the aborted upgrade.
   for(const map of next)map.dispose();
   throw error
  }finally{uploading=false}
  canvas.dataset.releasedDetailBytes=String(releaseUploadedPixels(renderer,[textures.surfaces,textures.wood,...skyMaps]));
  // Swapping scans and HDRs changes the sky, not the solar depth maps.
  skyDirty=cut=true;
  return textures.surfaces.image.width
 }
 return {data,renderer,gpu,T,N,rideLights:{sun,key,sky},cam,scene,lens,shared,render,resize,setMode,enhance,irradiance,prepareMaterials,prepareTurns,
  sceneSize,
  get uploading(){return uploading},
  get refining(){return queue.refining},
  get backpressured(){return queue.backpressured},
  checkProgress:queue.checkProgress,
  get needsSamples(){return post.needsSamples()},
  inBreeze,setWind(v){wind.value.y=Math.min(1.6,Math.max(0,v));cut=true},
  get windState(){return wind.value.toArray()},
  setWear(v){patina.value=Math.min(1.4,Math.max(0,v));cut=true},
  resetExposure(){exposure.value=envExposure},
  get exposure(){return exposure.value},set exposure(value){exposure.value=value},
  discontinuity(){cut=true},setQuality(q){if(q!==quality){quality=q;resize()}},
  async ready(){
   await waitForQueue();
   if(frameError){
    const cause=frameError;frameError=null;
    throw Error(cause.message.slice(0,320),{cause})
   }
   entered=true
  }
 }
}
