// Native WebGPU forward renderer. An HDR scene, two cached solar projections
// and the post chain all stay on one GPUDevice.
import * as T from 'three/webgpu';
import * as N from 'three/tsl';
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js';
import {undergrowth,boxwood} from './planting.mjs';
import {presets,skyRig} from './daylight.mjs';
import grassColor from './assets/grass_ground_diff_4k.jpg';
import grassNormal from './assets/grass_ground_nor_gl_2k.jpg';
import crackedFile from './assets/asphalt_02_diff_1k.jpg';
import dayFile from './assets/kloofendal_48d_partly_cloudy_puresky_2k.hdr';
import duskFile from './assets/qwantani_sunset_puresky_1k.hdr';
import {build,K} from '../grade/site.mjs';
import {campusMeshes,viewFilter} from '../grade/visibility.mjs';
import {winterPlantTexture} from '../grade/winterBotany.mjs';
import {leafTexture} from '../grade/trees.mjs';
import {makeSurfaceTexture} from '../grade/surface.mjs';
import {occlusionMap,textSigns} from './maps.mjs';
import radiance from './lighting.wgsl';
import weathering from './wear.wgsl';
import {useFields,fallenLeaves,roadInlets} from './wear.mjs';
const lightingSource=radiance.replace('// @wear',weathering);
import {postChain} from './post.mjs';
const {Fn,vec3,vec4,uniform,attribute,texture,uv,cameraPosition,positionWorld,normalLocal,select,mix,If,float,normalize,sampler,wgslFn}=N;
const v=(...a)=>new T.Vector3(...a);
const label=document.getElementById('status');
const progress=async s=>{label.textContent=s;await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))};
function hdr(bytes){
 const {width,height,data}=new HDRLoader().setDataType(T.HalfFloatType).parse(bytes.buffer);
 const src=new T.DataTexture(data,width,height,T.RGBAFormat,T.HalfFloatType);
 src.wrapS=T.RepeatWrapping;src.magFilter=T.LinearFilter;src.minFilter=T.LinearMipmapLinearFilter;src.generateMipmaps=true;src.needsUpdate=true;return src
}
function nodeMaterial(fragment){
 const m=new T.NodeMaterial();m.fragmentNode=fragment;m.side=T.DoubleSide;m.toneMapped=false;return m
}
function patchGeometry(b){
 const p=b.position;
 const n=new Float32Array(p.length);
 for(let i=0;i<n.length;i++)n[i]=b.normal[i]/127;
 const coords=Uint16Array.from(b.uv,x=>x*257);
 return {...b,normal:n,uv:coords}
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
export async function init(canvas){
 if(!navigator.gpu)throw Error('这里没有可用的 WebGPU。请用开启图形加速的 Edge 或 Chrome 打开，或使用离线包里的流畅版。');
 const renderer=new T.WebGPURenderer({canvas,alpha:false,antialias:false,powerPreference:'high-performance',trackTimestamp:false});
 await renderer.init();
 if(!renderer.backend.isWebGPUBackend)throw Error('浏览器没有提供原生 WebGPU，请开启硬件加速或打开流畅版。');
 const device=renderer.backend.device;
 let error=null;
 device.addEventListener('uncapturederror',e=>{error??=e.error;console.error(e.error.message)});
 renderer.onDeviceLost=()=>canvas.dispatchEvent(new Event('gpucontextlost'));
 const gpu='WebGPU · '+[device.adapterInfo?.vendor,device.adapterInfo?.architecture,'TSL'].filter(Boolean).join(' · ');
 await progress('正在建立地形与建筑');
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(56,1,.14,1290);
 cam.coordinateSystem=T.WebGPUCoordinateSystem;
 renderer.setClearColor(0xffffff,1);renderer.outputColorSpace=T.SRGBColorSpace;
 const lens={lock:false,ev:0,grain:1},shared={px:uniform(new T.Vector2())};
 const sun=uniform(v()),key=uniform(v()),sky=uniform(v()),look=uniform(new T.Vector4()),season=uniform(0),climate=uniform(new T.Vector4()),exposure=uniform(1);
 const day=texture(hdr(dayFile)),dusk=texture(hdr(duskFile));
 await progress('正在载入 4K 草坪与绿篱');
 const [lawn,lawnN]=await Promise.all([grassColor,grassNormal].map(async payload=>{
  const t=new T.Texture(await createImageBitmap(new Blob([payload],{type:'image/jpeg'})));
  t.flipY=false;t.anisotropy=12;t.wrapS=t.wrapT=T.RepeatWrapping;t.needsUpdate=true;
  return texture(t)
 }));
 const shrub=texture(boxwood());
 const leaf=texture(leafTexture(T)),winter=texture(winterPlantTexture(T));
 const scan=new T.Texture(await createImageBitmap(new Blob([crackedFile],{type:'image/jpeg'})));
 scan.flipY=false;scan.wrapS=scan.wrapT=T.RepeatWrapping;scan.anisotropy=12;scan.needsUpdate=true;
 const asphalt=texture(scan);
 const surface=makeSurfaceTexture(T);
 const tile=i=>{
  const {data,width:w}=surface.image;
  const a=new T.DataTexture(data.subarray(i*4*w*w,(i+1)*4*w*w),w,w);
  a.minFilter=T.LinearMipmapLinearFilter;a.magFilter=T.LinearFilter;a.generateMipmaps=true;
  a.wrapS=a.wrapT=T.RepeatWrapping;a.anisotropy=8;a.needsUpdate=true;return texture(a)
 };
 const noise=tile(0),granite=tile(1),stone=tile(2);
 const shadowCams=[194,976].map((span,i)=>{
  const size=i?4096:4096,rt=new T.RenderTarget(size,size,{type:T.UnsignedByteType,depthBuffer:true});
  rt.texture.magFilter=rt.texture.minFilter=T.NearestFilter;
  const camera=new T.OrthographicCamera(-span/2,span/2,span/2,-span/2,1,2200);
  camera.coordinateSystem=T.WebGPUCoordinateSystem;
  return {span,rt,camera,matrix:uniform(new T.Matrix4()),tex:texture(rt.texture),center:v(1e4,0,1e4)}
 });
 const primary=new T.NodeMaterial();primary.side=T.DoubleSide;primary.toneMapped=false;
 const {parts,emit}=campusMeshes(scene,primary),visibility=viewFilter(parts);
 const use=useFields(),patina=uniform(1),planting=undergrowth();
 const data=build({emit:b=>{use.collect(b);if(planting.collect(b))emit(patchGeometry(b))},webLOD:false});
 use.inlets.push(...roadInlets(data,use.markings,b=>emit(patchGeometry(b))));
 fallenLeaves(data,use.edges,b=>emit(patchGeometry(b)));
 for(const m of parts){
  const attrs=m.geometry.attributes;
  attrs.normal.normalized=false;attrs.tint.normalized=true;
  if(m.userData.proxy){m.userData.proxy.attributes.tint.normalized=true;m.userData.proxy.attributes.normal.normalized=false}
 }
 const occ=texture(occlusionMap(data,use));const {geometry,atlas}=textSigns(data);
 await progress('正在准备天空、玻璃与树木');
 const tint=attribute('tint','vec4'),id=tint.a.mul(255).round();
 const foliage=Fn(()=>{
  const a=uv(),cover=vec4(1).toVar();
  const gx=N.dFdx(a).toVar(),gy=N.dFdy(a).toVar();
  If(id.equal(K.leaf).or(id.equal(K.needles)).or(id.equal(K.ginkgo)),()=>{
   cover.assign(leaf.sample(a).grad(gx,gy));
   cover.a.lessThan(.295).discard();
  });
  If(id.equal(36).or(id.equal(37)).or(id.equal(39)),()=>{
   cover.assign(winter.sample(a).grad(gx,gy));cover.a.lessThan(select(id.equal(36),.146,.368)).discard()
  });
  return cover
 });
 const shadow=nodeMaterial(Fn(()=>{
  const cover=foliage();
  const z=float(.5).sub(positionWorld.dot(sun).div(2400)),d=z.mul(255);
  return vec4(d.floor().div(255),d.fract(),0,cover.a)
 })());
 const env=wgslFn(lightingSource);
 const capturePlane=uniform(new T.Vector4()),surfacePlane=uniform(new T.Vector4());
 const liquid=new T.RenderTarget(4,4,{type:T.HalfFloatType}),facade=new T.RenderTarget(4,4,{type:T.HalfFloatType});
 const waterVP=uniform(new T.Matrix4()),wallVP=uniform(new T.Matrix4());
 const fake=texture(granite.value),waterMap=texture(liquid.texture),wallMap=texture(facade.texture);
 const shade=(point,normal,base,mask,st,secondary=false)=>env(
  point,normal,base,mask,st,cameraPosition,sun,key,sky,look,season,climate,
  shadowCams[0].matrix,shadowCams[1].matrix,shadowCams[0].tex,shadowCams[1].tex,
  day,dusk,sampler(day),noise,granite,stone,lawn,lawnN,shrub,sampler(lawn),occ,sampler(occ),asphalt,
  secondary?fake:waterMap,secondary?fake:wallMap,waterVP,wallVP,secondary?capturePlane:surfacePlane,patina
 );
 primary.fragmentNode=Fn(()=>shade(positionWorld,normalLocal,tint,foliage(),uv()))();
 const reflected=nodeMaterial(Fn(()=>shade(positionWorld,normalLocal,tint,foliage(),uv(),true))());
 const signs=new T.Mesh(geometry,nodeMaterial(Fn(()=>{
  const a=texture(atlas);a.a.lessThan(.32).discard();
  const lit=N.max(sky.y.mul(1.5),.26);
  return vec4(a.rgb.pow(2.15).mul(lit),positionWorld.distance(cameraPosition))
 })()));
 signs.material.polygonOffset=true;signs.material.polygonOffsetFactor=-1;signs.material.polygonOffsetUnits=-1;
 signs.renderOrder=1;scene.add(signs);
 const dome=new T.Mesh(new T.SphereGeometry(1120,36,24),nodeMaterial(shade(positionWorld,vec3(0,1,0),vec4(1,1,1,1),vec4(1),vec2zero(),true)));
 function vec2zero(){return N.vec2(0)}
 dome.material.side=T.BackSide;dome.material.depthWrite=false;dome.renderOrder=5;dome.frustumCulled=false;
 scene.add(dome);
 const garden=planting.attach(scene,[sun,key,sky,look,climate,shadowCams[0].matrix,shadowCams[1].matrix,shadowCams[0].tex,shadowCams[1].tex],lightingSource.slice(lightingSource.indexOf('fn hash2('),lightingSource.indexOf('fn coverage('))+lightingSource.slice(lightingSource.indexOf('fn filterSun(')),data.surface.sample,patina,occ.value.image.data);
 // Keep the four MSAA samples accessible to the contact pass. Resolving
 // half-float radial distance before differentiating it creates visible rings.
 const depthTexture=new T.DepthTexture(4,4,T.FloatType);
 const hdrTarget=new T.RenderTarget(4,4,{type:T.HalfFloatType,depthTexture,samples:4});
 const post=postChain(renderer,hdrTarget,cam,{lens,shared,exposure,look});
 let mode=-1,cut=true,quality='fine',dirty=true,frames=0;
 function resize(output4k=false){
  const ultra=quality==='ultra',fine=quality==='fine'||ultra;
  const maxPixels=fine?3840*2160:quality==='auto'?2560000:1450000;
  const s=Math.min(ultra?Infinity:fine?Math.max(devicePixelRatio,1.26):Math.max(1,devicePixelRatio),Math.sqrt(maxPixels/(innerWidth*innerHeight)),device.limits.maxTextureDimension2D/Math.max(innerWidth,innerHeight));
  const w=output4k?3840:Math.max(4,Math.round(innerWidth*s)),h=output4k?2160:Math.max(4,Math.round(innerHeight*s));
  cam.aspect=w/h;cam.updateProjectionMatrix();renderer.setSize(w,h,false);
  hdrTarget.setSize(w,h);
  const scale=output4k||fine?.87:.64;
  // Both maps are bound even when only one reflection is visible. When
  // switching to 4K or resizing on a dry road, the unused target would
  // otherwise still reference the texture disposed by setSize().
  const current=renderer.getRenderTarget();
  try{
   for(const rt of [liquid,facade]){
    rt.setSize(Math.round(w*scale),Math.round(h*scale));
    renderer.setRenderTarget(rt);renderer.clear(true,true,false)
   }
  }finally{renderer.setRenderTarget(current)}
  shared.px.value.set(1/w,1/h);post.resize(w,h);cut=true
 }
 let envExposure=1,calendar=[1,690,0];
 function setMode(m,controls){
  if(!controls&&mode===m)return;
  mode=m;cut=dirty=true;
  calendar=controls||presets[m];
  const [year,time,weather]=calendar;
  const rig=skyRig(year,time,weather);
  const [dir,rgb,amb,power,sunset,haze,e]=controls?
    [rig.dir,rig.key,rig.sky,rig.power,rig.sunset,rig.haze,rig.exposure]:palettes[m];
  sun.value.set(...dir).normalize();sky.value.set(...amb);key.value.set(...rgb);
  season.value=m;climate.value.fromArray(rig.climate);
  look.value.set(power,sunset,haze,controls?rig.lamp:[1,5,6,7,8].includes(m)?1:0);
  envExposure=e;if(!lens.lock||!frames)exposure.value=e
 }
 function bake(){
  const cold=calendar[0]===3,snow=calendar[2]===3;
  const active=o=>{
   const d=o.userData;
   if(d.snow)return snow;
   if(d.cover)return d.zone===8||cold;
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
   else{
    cam.getWorldDirection(center).multiplyScalar(31).add(cam.position);
    center.set(Math.round(center.x/13)*13,Math.min(42,Math.max(7,center.y)),Math.round(center.z/13)*13)
   }
   camera.position.copy(sun.value).multiplyScalar(1024).add(center);camera.lookAt(center);camera.updateMatrixWorld();camera.updateProjectionMatrix();
   matrix.value.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
   for(const m of parts)m.visible=m.userData.active&&m.castShadow&&!m.userData.land;
   renderer.setRenderTarget(rt);renderer.render(scene,camera)
  }
  scene.overrideMaterial=null;dome.visible=signs.visible=true;dirty=false;visibility.restore(active)
 }
 const mirror=new T.PerspectiveCamera();
 let cached=false;
 function mirrorScene(axis,offset,side,dst,mat){
  mirror.copy(cam);mirror.position[axis]=offset*2-cam.position[axis];
  const forward=cam.getWorldDirection(v());forward[axis]*=-1;
  mirror.up.set(0,1,0).applyQuaternion(cam.quaternion);mirror.up[axis]*=-1;
  mirror.lookAt(forward.add(mirror.position));mirror.updateMatrixWorld(true);
  mat.value.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse);
  capturePlane.value.set(axis==='x'?side:0,axis==='y'?side:0,axis==='z'?side:0,-offset*side);
  dome.position.copy(mirror.position);
  visibility.select(mirror,cam.position,false,1);
  renderer.setRenderTarget(dst);renderer.render(scene,mirror)
 }
 function reflectViews(){
  const {x,y,z}=cam.position;
  const wet=calendar[2]===2||calendar[2]===3;
  const lobby=x>42&&x<100.5&&z> -45&&z<42;
  const south=z>42&&z<96&&x>0;
  const entrance=!lobby&&!south&&x>-78&&x<85&&z> -45.34&&z<79;
  const glass=lobby||entrance||south;
  const filmWet=wet||(x> -80&&x<61&&z> -48&&z<57);
  surfacePlane.value.set(filmWet?1:0,lobby?1:entrance?2:south?3:0,.035,0);
  if(!filmWet&&!glass)return;
  signs.visible=false;
  for(const m of parts)m.material=reflected;
  if(filmWet)mirrorScene('y',.035,1,liquid,waterVP);
  if(glass){
   if(lobby)mirrorScene('x',100.5,-1,facade,wallVP);
   else if(south)mirrorScene('z',40.88,1,facade,wallVP);
   else mirrorScene('z',-45.34,1,facade,wallVP)
  }
  capturePlane.value.set(0,0,0,0);
  for(const m of parts)m.material=primary;
  signs.visible=true
 }
 function render(dt,walk,moving=false,capture=false){
  garden.hide();cam.updateMatrixWorld();cam.updateProjectionMatrix();
  const q=shadowCams[0].center;
  if(dirty||Math.hypot(q.x-cam.position.x,q.z-cam.position.z)>65)bake();
  if(cut||moving||!cached||capture)reflectViews();
  cached=!moving;
  post.prepare(cut,moving);
  dome.position.copy(cam.position);
  visibility.select(cam,cam.position,false,0);
  garden.prepare(cam.position,mode===2);
  renderer.setRenderTarget(hdrTarget);renderer.render(scene,cam);
  post.render(dt,cut,moving,capture);frames++;cut=false
 }
 resize();
 label.textContent='正在计算日照与电影色彩';
 return {data,renderer,gpu,T,cam,scene,lens,shared,render,resize,setMode,
  setWear(v){patina.value=Math.min(1.4,Math.max(0,v));cut=true},
  resetExposure(){exposure.value=envExposure},
  get exposure(){return exposure.value},set exposure(value){exposure.value=value},
  discontinuity(){cut=true},setQuality(q){quality=q;resize()},
  async ready(){await device.queue.onSubmittedWorkDone();if(error)throw Error(error.message.slice(0,320))}
 }
}
