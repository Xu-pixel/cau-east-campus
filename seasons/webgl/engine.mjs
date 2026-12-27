import {arrivalFrag} from './arrival.mjs';
import {receiverDepthScale} from './sharedLight.mjs';
import {skyRig} from '../daylight.mjs';
import {placeShadow,shadowReceivers} from '../shadowGrid.mjs';
import {prepareLampMap} from '../lampField.mjs';
import {waterReceivers,channelY,pavingY} from '../reflectionZones.mjs';
import {galleryGlass} from '../galleryGlass.mjs';
import {bakedLight} from '../bakedLight.mjs';
import {makeLabels} from "../labels.mjs";
import * as T from 'three';
import {fieldTexture} from '../field.mjs';
import * as S from './shaders.mjs';
import {materialBank} from '../materials.mjs';
import {renderBudget} from '../resolution.mjs';
import {browserHint} from '../qualityPlan.mjs';
import {frameTargets,replaceTextures,releaseUploadedPixels,detailProgram,waitForGraphics} from '../renderResources.mjs';
import {probeHDR} from './hdr.mjs';
import {boxwoodTexture} from '../../grade/plantTextures.mjs';
import {makeSurfaceTexture,barkTexture} from '../../grade/surface.mjs';
import {winterPlantTexture} from '../../grade/winterBotany.mjs';
import {leafTexture} from '../../grade/trees.mjs';
import {loadCampus} from '../geometry.mjs';
import {occlusionMap} from '../groundMap.mjs';
import {campusMeshes,viewFilter,hiddenByBuilding} from '../../grade/visibility.mjs';
import {presets} from '../daylight.mjs';
const {sin,cos,PI,max,min,round,floor}=Math;
const mat=(v,f,u,opt={})=>new T.ShaderMaterial({vertexShader:v,fragmentShader:f,uniforms:u,glslVersion:T.GLSL3,...opt});
const wrap=o=>Object.fromEntries(Object.entries(o).map(([k,value])=>[k,{value}]));
const set=(u,o)=>{for(let k in o)u[k].value=o[k]};
function textSigns(data,scene,U){
 const {geometry,atlas}=makeLabels(T,data);
 let mesh=new T.Mesh(geometry,mat(`in float shine;out vec2 st;out float eye;out float floorInk;out float litInk;
 void main(){st=uv;litInk=shine;floorInk=1.-step(.1,position.y);vec4 p=viewMatrix*vec4(position,1.);eye=-p.z;gl_Position=projectionMatrix*p;}`,`
 in vec2 st;in float eye;in float floorInk;in float litInk;uniform sampler2D label;uniform float uMode;
 layout(location=0)out vec4 c;layout(location=1)out vec4 d;
 void main(){vec4 a=texture(label,st);if(a.a<.35)discard;a.rgb=clamp(a.rgb,0.,1.);
 vec3 col=uMode>1.5?vec3(.21):pow(a.rgb,vec3(2.2))*(uMode>.5?.91:1.21);
 if(uMode<1.5)col*=1.+litInk*1.33;
 if(uMode<1.5&&floorInk>.5)col*=uMode>.5?.126:.89;
 c=vec4(col,log(.02+col.g));d=vec4(0.,0.,1.,eye);}
 `,{label:{value:atlas},uMode:U.uMode},{side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));
 scene.add(mesh);return mesh
}
export async function init(canvas,qualityPreset,starter,lightChange,advance,options={}){
 const budget=renderBudget(options),compact=budget.id!=='desktop';
 const gl=new T.WebGLRenderer({canvas,powerPreference:'high-performance',antialias:false,alpha:false,stencil:false});
 const ctx=gl.getContext(), ext=ctx.getExtension('WEBGL_debug_renderer_info');
 const adapter=ext&&ctx.getParameter(ext.UNMASKED_RENDERER_WEBGL);
 const gpu=adapter||'WebGL 2';
 const dedicated=/NVIDIA|Radeon RX|Intel.*Arc/i.test(gpu);
 const maxDimension=min(gl.capabilities.maxTextureSize,ctx.getParameter(ctx.MAX_RENDERBUFFER_SIZE));
 // D3D11 can stall on the first full MRT draw even after compileAsync.
 // A smaller scene budget doesn't change the driver. Keep the packed
 // path on Windows when its trial draw succeeds, even in the touch UI.
 const windows=/Direct3D11|D3D11/i.test(gpu)||(!adapter&&/^Win/i.test(
  browserHint('platform',browserHint('userAgentData')??null)||browserHint('platform')));
 let usePacked;
 try{usePacked=probeHDR(T,gl,windows)}
 catch(error){gl.dispose();throw error}
 Object.assign(canvas.dataset,{renderBudget:budget.id,hdrPath:usePacked?'packed':'mrt',retiredTextures:'0',releasedDetailBytes:'0'});
 gl.setClearColor(0,0);gl.autoClear=true;
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(56,1,.2,830);
 const rt=(w,h,opts={})=>new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,internalFormat:'RGBA16F',depthBuffer:false,...opts});
 const mips={type:T.HalfFloatType,internalFormat:'RGBA16F',generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter};
 const skyMap=new T.WebGLCubeRenderTarget(budget.sky,{...mips,depthBuffer:false}),envMap=new T.WebGLCubeRenderTarget(budget.city,{...mips});
 const sunSize=budget.shadow,wideSize=budget.shadow;
 // Both sun passes sample depthTexture only. The colour attachment can use RGBA8.
 const sunRT=new T.WebGLRenderTarget(sunSize,sunSize,{type:T.UnsignedByteType,depthTexture:new T.DepthTexture(sunSize,sunSize,T.UnsignedIntType)});
 const wideRT=new T.WebGLRenderTarget(wideSize,wideSize,{type:T.UnsignedByteType,depthTexture:new T.DepthTexture(wideSize,wideSize,T.UnsignedIntType)});
 function buffers(){
  const mirrorRT=rt(4,4,{...mips,depthBuffer:true}),facadeRT=rt(4,4,{...mips,depthBuffer:true});
  const frame=rt(4,4,{depthBuffer:true,count:2,...mips});
  frame.textures[1].generateMipmaps=false;frame.textures[1].minFilter=T.NearestFilter;frame.textures[1].magFilter=T.NearestFilter;
  return {mirrorRT,facadeRT,frame,giRT:rt(4,4),last:rt(4,4),next:rt(4,4)}
 }
 // A single set covers both low presets, captures and the film preset.
 // Only desktop high benefits from retaining a warm second set during motion.
 const targets=frameTargets(buffers,compact);
 let {mirrorRT,facadeRT,frame,giRT,last,next}=targets.base;
 let expA=rt(1,1),expB=rt(1,1);
 advance?.(30);
 const labelStatus=document.getElementById('status');
 if(labelStatus)labelStatus.textContent='正在加载校园材质';
 const {surfaces,cracks}=await materialBank(T,starter);
 advance?.(33);
 if(labelStatus)labelStatus.textContent='正在加载地表纹理与建筑';
 await new Promise(requestAnimationFrame);
 // Keep the original cloud sample counts. Uniform bounds let drivers keep
 // the nested noise loops intact instead of expanding every sample at link.
 const U=wrap({uCloudSteps:33,uCloudLayers:5,uCloudDetail:6,uSurveyKey:new T.Vector3(),uMaterials:surfaces,uCracks:cracks,uBark:null,uShrub:null,uField:null,uMode:0,uSeason:0,uWinter:false,uDormMirror:false,uWinterPlants:null,uPass:0,uFast:false,uRibPhase:new T.Vector3(),uWideVP:new T.Matrix4(),uWideShadow:null,uSky:skyMap.texture,uCity:null,uShadow:null,uRadiance:null,uSurface:null,uLeaves:null,uGround:null,uSunVP:new T.Matrix4(),uMirrorVP:new T.Matrix4(),uGlassVP:new T.Matrix4(),uFacade:null,uScreenGlass:false,uSun:new T.Vector3(),uMirror:null});
 U.uMirrorY={value:-1};
 U.uReceiverScale={value:new T.Vector2()};
 const opaque=fragment=>mat(S.objVert,fragment,U,{side:T.DoubleSide,defines:usePacked?{PACKED_FRAME:1}:{}});
 const primary=opaque(S.objFrag),arrival=starter?opaque(arrivalFrag):primary;
 const depth=mat(S.objVert,S.depthFrag,U,{side:T.DoubleSide});
 const skyBox=new T.BoxGeometry(2,2,2),sky=new T.Mesh(skyBox,mat(S.skyVert,S.skyFrag,U,{side:T.BackSide,depthWrite:false,depthFunc:T.LessEqualDepth}));
 sky.renderOrder=8;sky.frustumCulled=false;scene.add(sky);
 const bakeScene=new T.Scene(),baker=new T.Mesh(skyBox,mat(S.skyVert,S.skyBake,U,{side:T.BackSide,depthWrite:false,depthTest:false}));baker.frustumCulled=false;bakeScene.add(baker);
 const skyCam=new T.CubeCamera(.1,810,skyMap),cubeCam=new T.CubeCamera(.23,810,envMap);cubeCam.position.set(1,7,-37);
 const sunCam=new T.OrthographicCamera(-121,121,121,-121,1,524);
 const wideCam=new T.OrthographicCamera(-329,329,329,-329,1,2049);
 const nearCenter=new T.Vector3(0,0,-39),wideCenter=new T.Vector3(-89,8,-38);
 const screen=new T.Scene(),screenCam=new T.OrthographicCamera(-1,1,1,-1,0,1),panel=new T.Mesh(new T.PlaneGeometry(2,2));screen.add(panel);panel.frustumCulled=false;
 const shared=wrap({hdr:frame.textures[0],gbuf:frame.textures[1],toView:new T.Vector2(),lensShift:new T.Vector2(),previous:null,uMix:1,occlusion:giRT.texture,expTex:null,px:new T.Vector2(),tick:0,walk:0,hasGI:true,exposureEV:0,isoGrain:1,trial:new T.Matrix4(),shutter:0});shared.uMode=U.uMode;
 function full(f){return mat(S.quadVert,f,shared,{depthTest:false,depthWrite:false})}
 let stillFrames=0;shared.uFast=U.uFast;shared.still={value:null};shared.history={value:0};const resolveFull=full(S.resolveFrag);const ssGi=full(S.giFrag),autoExp=full(S.exposure),grade=full(S.compose);
 // Start linking the real draw programs while the worker builds the
 // campus. All of these materials render into linear off-screen targets.
 // The final sRGB resolve uses the default framebuffer and is separate.
 const warmScene=new T.Scene();
 warmScene.add(new T.Mesh(skyBox,[arrival,depth,baker.material,sky.material,ssGi,autoExp,grade]));
 const outputScene=new T.Scene();
 outputScene.add(new T.Mesh(panel.geometry,resolveFull));
 const outputProgram=gl.compileAsync(outputScene,screenCam);
 let linked;
 try{
  gl.setRenderTarget(giRT);
  // Observe a rejected link immediately, even when geometry is still in
  // the worker. Report it to the entry screen once both paths rejoin.
  linked=Promise.all([outputProgram,gl.compileAsync(warmScene,cam)]).then(()=>null,cause=>({cause}))
 }finally{gl.setRenderTarget(null)}
 const {parts,attach}=campusMeshes(scene,arrival),visibility=viewFilter(parts);
 // Start the model worker before generating procedural textures. Compiling
 // a ShaderMaterial needs the binding layout, but not its texture contents.
 async function generateSurfaces(){
  for(const [key,make] of [['uLeaves',leafTexture],['uBark',barkTexture],['uShrub',boxwoodTexture],['uWinterPlants',winterPlantTexture],['uField',fieldTexture]]){
   await new Promise(requestAnimationFrame);
   U[key].value=make(T)
  }
 }
 const [{data,wear,surface}]=await Promise.all([loadCampus({gpu:false,mobile:options.device==='mobile'},attach,advance,options.store),generateSurfaces()]);
 const hull=shadowReceivers(data);
 prepareLampMap(cracks,data,parts);
 U.uSurface.value=makeSurfaceTexture(T,surface);
 advance?.(81,240,'地表细节与环境光照');
 const glassRail=galleryGlass(T,mat(S.objVert,S.railFrag,U));
 // Keep layer 0 for mirrors and shadow cameras. Layer 18 is for vehicles.
 const opaqueLayer=19;
 for(const mesh of parts){
  if(mesh.userData.railing)mesh.material=glassRail;
  else if(usePacked)mesh.layers.enable(opaqueLayer)
 }
 const irradiance=bakedLight(T,lightChange,data);
 U.uGround.value=occlusionMap(T,data,wear);
 const label=textSigns(data,scene,U);
 const auraG=new T.BufferGeometry(),points=[],size=[],uvs=[],ndx=[];
 for(let [x,y,z,w] of data.info){
  let i=points.length/3;
  for(let j=0;j<4;j++){points.push(x,y,z);size.push(w);uvs.push((j===1||j===2)?1:0,j>1?1:0)}
  ndx.push(i,i+1,i+2,i,i+2,i+3)
 }
 auraG.setAttribute('position',new T.Float32BufferAttribute(points,3));auraG.setAttribute('radius',new T.Float32BufferAttribute(size,1));
 auraG.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));auraG.setIndex(ndx);
 let aura=new T.Mesh(auraG,mat(S.auraV,S.auraF,{}, {transparent:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendEquation:T.AddEquation,depthWrite:false}));aura.renderOrder=10;scene.add(aura);
 function pass(shader,target){gl.setRenderTarget(target);panel.material=shader;gl.render(screen,screenCam)}
 const packed=usePacked?rt(4,4,{
  type:T.FloatType,internalFormat:'RGBA32F',minFilter:T.NearestFilter,magFilter:T.NearestFilter,depthBuffer:true,
  depthTexture:new T.DepthTexture(4,4,T.UnsignedIntType)
 }):null;
 const unpack=packed?mat(S.quadVert,S.unpackFrame,wrap({source:packed.texture,hardwareDepth:packed.depthTexture}),{depthFunc:T.AlwaysDepth}):null;
 const drawn=[];
 function drawPacked(){
  const mask=cam.layers.mask,clear=gl.autoClear;
  try{
   cam.layers.set(opaqueLayer);
   gl.setRenderTarget(packed);gl.render(scene,cam);
   cam.layers.mask=mask;
   // Restore the two HDR attachments and hardware depth before rendering
   // sky, signs, translucent rails and vehicles with their own materials.
   pass(unpack,frame);
   const material=lite?arrival:primary;
   for(const m of parts)if(m.visible&&m.material===material){drawn.push(m);m.visible=false}
   gl.autoClear=false;gl.render(scene,cam)
  }finally{
   cam.layers.mask=mask;gl.autoClear=clear;
   for(const m of drawn)m.visible=true;
   drawn.length=0
  }
 }
 function active(o){
  if(o.userData.snow)return mode===6;
  if(o.userData.peony)return presets[mode]?.[0]<2;
  if(o.userData.vine)return presets[mode]?.[0]!==3;
  return o.userData.season!==(mode===3||mode===6||mode===8?-1:1)
 }
 let mode=-1,reset=true,ww,hh,scale=1;
 const qualityPresets=['eco','smooth','auto','fine'];
 let fast=false,hold=0,slow=0,stable=0,reduced=false,ema=.0167;
 let quality=qualityPresets.includes(qualityPreset)?qualityPreset:'smooth';
 let layout;
 const lowPreset=()=>quality==='smooth'||quality==='eco';
 let reflectionFrame=-100,glassFrame=-100,hasHistory=false;
 function fit(buf,w,h,low){
  buf.frame.setSize(w,h);
  buf.last.setSize(w,h);buf.next.setSize(w,h);
  const large=dedicated&&!compact;
  const gi=low?.4:large?.94:.76,water=low?.46:.74,facade=low?.38:large?.94:.72;
  buf.giRT.setSize(round(w*gi),round(h*gi));
  buf.mirrorRT.setSize(round(w*water),round(h*water));
  buf.facadeRT.setSize(round(w*facade),round(h*facade))
 }
 function activate(low){
  fast=low;
  const buf=targets.select(quality,low);
  const {w,h}=low?(reduced?layout.economy:layout.motion):layout.display;
  fit(buf,w,h,low||lowPreset());
  packed?.setSize(w,h);
  ({mirrorRT,facadeRT,frame,giRT,last,next}=buf);
  ww=frame.width;hh=frame.height;
  shared.px.value.set(1/ww,1/hh);
  set(U,{uMirror:null,uFacade:null,uScreenGlass:false});
  set(shared,{hdr:frame.textures[0],gbuf:frame.textures[1],occlusion:giRT.texture,uFast:low,still:null});
  canvas.dataset.renderTargets=String(targets.count);
  stillFrames=0;hasHistory=false;reflectionFrame=glassFrame=-100
 }
 function resize(q=scale){
  scale=q;
  const smooth=lowPreset(),area=max(1,innerWidth*innerHeight);
  const bound=maxDimension/max(1,innerWidth,innerHeight);
  const pixels=budget.pixels[quality];
  const density=smooth?max(1,devicePixelRatio):max(devicePixelRatio,dedicated?1.5:1.25);
  const s=min(density*q,Math.sqrt(pixels/area)*q,bound);
  const size=r=>({w:max(4,round(innerWidth*r)),h:max(4,round(innerHeight*r))});
  const display=size(s),{w,h}=display;
  cam.aspect=max(1,innerWidth)/max(1,innerHeight);cam.updateProjectionMatrix();
  if(layout?.quality===quality&&layout.display.w===w&&layout.display.h===h)return;
  targets.reset();
  const ratio=smooth?s:min(s,Math.sqrt((dedicated&&!compact?3686400:1840000)/area)*q);
  layout={quality,display,motion:size(ratio),economy:size(ratio*(dedicated?.82:.80))};
  if(canvas.width!==w||canvas.height!==h)gl.setSize(w,h,false);
  activate(smooth);cut=true
 }
 function setQuality(q){
  if(!qualityPresets.includes(q)||q===quality)return;
  quality=q;reduced=false;slow=stable=0;ema=.0167;resize()
 }
 function adapt(dt,moving,capture){
  // Keep the same render path when the mouse pauses between input packets.
  // The balanced preset alone switches to the still path after settling.
  if(cut||reset)hold=0;else if(moving)hold=.3;else hold=max(0,hold-dt);
  const low=!capture&&(quality==='eco'||quality==='smooth'||(quality==='auto'&&hold>0));
  if(fast!==low){activate(low);slow=stable=0;ema=.0167;return}
  if(low&&reduced&&!moving&&hold<=0){reduced=false;slow=stable=0;ema=.0167;activate(true);return}
  if(!low||!moving||cut||reset)return;
  ema+=(min(dt,.05)-ema)*.12;
  slow=ema>.0195?slow+1:max(0,slow-1);
  stable=ema<.0174?stable+1:0;
  if((!reduced&&slow>=12)||(reduced&&stable>=280)){
   reduced=!reduced;slow=stable=0;ema=.0167;activate(true)
  }
 }
 let surveyMinute,cityPending=true;
 function updateShadows(full){
  const sun=U.uSun.value;
  nearCenter.copy(cam.position).round();
  placeShadow(sunCam,sun,nearCenter,245,242,sunSize);
  U.uReceiverScale.value.x=receiverDepthScale(sunCam,sunSize);
  U.uSunVP.value.multiplyMatrices(sunCam.projectionMatrix,sunCam.matrixWorldInverse);
  if(full){
   placeShadow(wideCam,sun,wideCenter,1024,658,wideSize,hull);
   U.uReceiverScale.value.y=receiverDepthScale(wideCam,wideSize);
   U.uWideVP.value.multiplyMatrices(wideCam.projectionMatrix,wideCam.matrixWorldInverse)
  }
  const target=gl.getRenderTarget(),lit=aura.visible;
  scene.overrideMaterial=depth;aura.visible=sky.visible=label.visible=false;
  visibility.restore(active);
  for(const o of parts)o.visible=o.userData.active&&(o.castShadow||o.userData.land);
  U.uShadow.value=null;
  try{
   gl.setRenderTarget(sunRT);gl.render(scene,sunCam);
   if(full){gl.setRenderTarget(wideRT);gl.render(scene,wideCam)}
  }finally{
   gl.setRenderTarget(target);
   scene.overrideMaterial=null;sky.visible=label.visible=true;aura.visible=lit;
   set(U,{uShadow:sunRT.depthTexture,uWideShadow:wideRT.depthTexture});
   visibility.restore(active)
  }
 }
 function updateCity(){
  // A complete sky reflection is available while the first still is drawn.
  // Once the cover has opened, replace it with the surveyed cube just once.
  cityPending=false;
  visibility.restore(active);
  set(U,{uCity:null,uPass:2,uMirror:null,uFacade:null,uScreenGlass:false});
  for(const o of parts)o.visible=active(o)&&!o.userData.railing&&parseInt(o.name)>6;
  cubeCam.update(gl,scene);
  visibility.restore(active);
  set(U,{uPass:0,uCity:envMap.texture});
  discontinuity()
 }
 function setMode(m,custom){
  irradiance.select(custom||presets[m]);
  const survey=custom?.[3]?skyRig(...custom):null;
  const minute=survey?custom[1]:undefined;
  if(m===mode&&minute===surveyMinute)return;
  mode=m;surveyMinute=minute;
  U.uSurveyKey.value.set(...(survey?survey.key:[0,0,0]));
  const night=m===1||m===5||m===6||m===7||m===8;
  set(U,{uMode:night?1:m===2?2:0,uSeason:m===8?1:m,uWinter:m===3||m===6||m===8,uDormMirror:false,uCity:null,uMirror:null,uShadow:null,uWideShadow:null,uFacade:null,uScreenGlass:false});
  activate(lowPreset());hold=0;
  skyCam.update(gl,bakeScene);
  let sun=U.uSun.value;
  if(m===4)sun.set(-1,.063,.195);else if(m===5||m===7)sun.set(-1,.029,.13);
  else if(m===6)sun.set(-.96,.483,.123);else if(m===1||m===8)sun.set(-1,.05,.16);else if(m===3)sun.set(-.49,.525,.87);else sun.set(.57,.85,.68);
  if(survey)sun.set(...survey.dir);
  sun.normalize();
  aura.visible=night&&m!==5;
  updateShadows(true);
  set(U,{uPass:0,uRadiance:irradiance.volume,uCity:skyMap.texture});
  if(!lite&&!cityPending)updateCity();
  reset=true
 }
 const facadeCam=cam.clone(),facadeBounds=new T.Box3(new T.Vector3(-10.84,0,-45.63),new T.Vector3(9.06,10.42,-45.47));
 const dormBounds=new T.Box3(new T.Vector3(100.50,.2,-19.3),new T.Vector3(100.69,5.2,13.4));
 const frustum=new T.Frustum(),{channel,ground}=waterReceivers(T.Box3,T.Vector3);
 const waterClip=new T.Vector4(0,1,0,0);
 const mirrorCam=cam.clone(),oldVP=new T.Matrix4(),currentVP=new T.Matrix4();
 let counter=0,cut=true;
 const lens={lock:false,grain:1,ev:0};
 function discontinuity(){cut=true;stillFrames=0}
 function meter(){
  const u=new Uint16Array(4);gl.readRenderTargetPixels(expA,0,0,1,1,u);
  return Array.from(u,T.DataUtils.fromHalfFloat)
 }
 // Only the heaviest fragment program is deferred. The preview uses the same
 // scene and camera. On the next real draw, swap only campus base materials.
 let lite=!!starter,pending=false,queued=false,finish;
 const arrived=new Promise(ok=>{finish=ok});
 if(!lite)finish(true);
 else canvas.addEventListener('webglcontextlost',()=>finish(false),{once:true});
 function consumeUpgrade(){return pending}
 const program=detailProgram(async attempt=>{
  if(!lite)return;
  if(ctx.isContextLost())throw Error('WebGL 连接已断开');
  if(attempt>1){primary.dispose();primary.needsUpdate=true}
  let task;
  const trial=new T.Scene();
  trial.add(new T.Mesh(skyBox,primary));
  const previous=gl.getRenderTarget();
  try{
   gl.setRenderTarget(packed||frame);
   task=gl.compileAsync(trial,cam)
  }finally{gl.setRenderTarget(previous)}
  await waitForGraphics(task,120000,'WebGL 高清程序链接超时');
  // r180 compileAsync waits for completion, which need not mean link success.
  const native=gl.properties.get(primary).currentProgram?.program;
  if(!native||!ctx.getProgramParameter(native,ctx.LINK_STATUS))throw Error('WebGL 高清程序链接失败');
  pending=true
 });
 function beginFrame(){
  if(!pending)return false;
  pending=false;
  for(const mesh of parts)if(mesh.material===arrival)mesh.material=primary;
  lite=false;arrival.dispose();discontinuity();hasHistory=false;
  return true
 }
 function endFrame(upgraded){
  if(!canvas.dataset.draw||upgraded)canvas.dataset.draw=lite?'lite':'full';
  if(upgraded)finish(true);
  if(lite&&!queued){
   queued=true;
   requestAnimationFrame(()=>requestAnimationFrame(program.start))
  }
 }
 // Retain jitter on a still for accumulation. While orbiting the fine seams
 // and signs of the arena no history is accumulated, so sample at pixel centres.
 const hallBounds=new T.Box3(new T.Vector3(5.2,.03,75.2),new T.Vector3(97.2,28.2,237.1));
 const aimAtHall=new T.Ray();
 function render(dt,walk,moving=false,capture=false,_airStep=dt,streetMotion=false){
  const upgraded=beginFrame();
  if(cam.position.distanceToSquared(nearCenter)>48**2){
   updateShadows(false);discontinuity()
  }
  if(!lite&&cityPending&&(!moving||capture))updateCity();
  adapt(dt,moving,capture);
  cam.updateProjectionMatrix();cam.updateMatrixWorld();
  if(moving||reset||cut)stillFrames=0;
  currentVP.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
  // Static world reprojection uses linear eye depth. Never smear a cut or a preset change.
  shared.trial.value.multiplyMatrices(oldVP,cam.matrixWorld);
  shared.shutter.value=Number(hasHistory&&!cut&&!reset&&walk&&moving);
  shared.exposureEV.value=lens.ev;shared.isoGrain.value=lens.grain;
  oldVP.copy(currentVP);
  const halton=[[0,0],[-.25,.167],[.25,-.388],[-.375,-.057],[.125,.278],[-.125,-.278],[.375,.056],[-.4375,.39],[.0625,-.466],[.3125,.31],[-.3125,-.317],[.438,-.175]];
  const j=halton[(moving&&!cut&&!reset?counter:stillFrames)%halton.length], jitter=moving?.62:.91;
  const ribMotion=moving&&!capture;
  let sample=jitter;
  if(ribMotion){
   aimAtHall.origin.copy(cam.position);cam.getWorldDirection(aimAtHall.direction);
   if(aimAtHall.intersectsBox(hallBounds))sample=0
  }
  U.uRibPhase.value.set(ribMotion?j[0]*sample:0,ribMotion?j[1]*sample:0,Number(ribMotion));
  shared.lensShift.value.set(cam.projectionMatrix.elements[8],cam.projectionMatrix.elements[9]);
  cam.projectionMatrix.elements[8]+=j[0]*2*sample/ww;cam.projectionMatrix.elements[9]+=j[1]*2*sample/hh;
  cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
  const history=stillFrames/(stillFrames+1);
  shared.history.value=streetMotion&&!capture?min(.14,history):history;shared.still.value=last.texture;
  if(!lite&&mode!==2){
   frustum.setFromProjectionMatrix(currentVP);
   const wet=mode===1||mode===6;
   const water=wet?frustum.intersectsBox(ground):(mode===0||mode===4||mode===5||mode===7)&&frustum.intersectsBox(channel);
   U.uMirrorY.value=water?(wet?pavingY:channelY):-1;
   const lobby=cam.position.x>46&&cam.position.x<100.56&&frustum.intersectsBox(dormBounds)&&!hiddenByBuilding(cam.position,dormBounds);
   const seen=lobby||(cam.position.z> -45.35&&frustum.intersectsBox(facadeBounds)&&
    (!fast||facadeBounds.distanceToPoint(cam.position)<68)&&!hiddenByBuilding(cam.position,facadeBounds));
   if(!water)reflectionFrame=-100;
   if(!seen)glassFrame=-100;
   if(lobby!==U.uDormMirror.value){glassFrame=-100;U.uDormMirror.value=lobby}
   // A saved reflection keeps its own projection. Reprojection on the actual
   // plane lets slower glass updates follow rotation without delayed panning.
   const first=cut||reset||!hasHistory,keep=stillFrames<4;
   if(water&&(first||reflectionFrame<0||(keep&&(!fast||counter-reflectionFrame>=3||stillFrames===1)))){
   reflectionFrame=counter;
   // The main camera may also see foreground geometry (rider, bicycle).
   mirrorCam.copy(cam);mirrorCam.layers.set(0);
   let f=cam.getWorldDirection(new T.Vector3());f.y*=-1;
   mirrorCam.position.y=2*U.uMirrorY.value-cam.position.y;
   mirrorCam.up.set(0,1,0).applyQuaternion(cam.quaternion);
   mirrorCam.up.y*=-1;
   mirrorCam.lookAt(f.add(mirrorCam.position));mirrorCam.updateMatrixWorld(true);
   U.uMirrorVP.value.multiplyMatrices(mirrorCam.projectionMatrix,mirrorCam.matrixWorldInverse);
   waterClip.w=-U.uMirrorY.value;
   visibility.select(mirrorCam,cam.position,fast,1,waterClip);
   set(U,{uMirror:null,uPass:1});
   gl.setRenderTarget(mirrorRT);gl.render(scene,mirrorCam);
   // Independent planar capture on the recessed entrance. The adjacent
   // plaza, tree canopies and undersides then track the viewer's translation.
   }
   if(seen&&(first||glassFrame<0||(keep&&(!fast||(counter!==reflectionFrame&&(counter-glassFrame>=4||stillFrames===2)))))){
    glassFrame=counter;
    facadeCam.copy(cam);facadeCam.layers.set(0);
    let g=cam.getWorldDirection(new T.Vector3());
    facadeCam.up.set(0,1,0).applyQuaternion(cam.quaternion);
    if(lobby){
      g.x*=-1;facadeCam.up.x*=-1;facadeCam.position.x=201.20-cam.position.x
    }else{
      g.z*=-1;facadeCam.up.z*=-1;facadeCam.position.z=-91.18-cam.position.z
    }
    facadeCam.lookAt(g.add(facadeCam.position));facadeCam.updateMatrixWorld(true);
    U.uGlassVP.value.multiplyMatrices(facadeCam.projectionMatrix,facadeCam.matrixWorldInverse);
    visibility.select(facadeCam,cam.position,fast,lobby?3:2);
    set(U,{uFacade:null,uScreenGlass:false,uPass:3});
    gl.setRenderTarget(facadeRT);gl.render(scene,facadeCam)
   }
   set(U,{uMirror:water?mirrorRT.texture:null,uPass:0,uScreenGlass:seen,uFacade:seen?facadeRT.texture:null})
  }
  visibility.select(cam,cam.position,fast,0);
  if(packed)drawPacked();else{gl.setRenderTarget(frame);gl.render(scene,cam)}
  const t=Math.tan(cam.fov*PI/360);shared.toView.value.set(t*cam.aspect,t);
  if(shared.hasGI.value)pass(ssGi,giRT);
  set(shared,{uMix:(reset||(cut&&!lens.lock))?1:lens.lock?0:min(.2,dt),previous:expA.texture,walk:Number(walk),tick:counter++});
  pass(autoExp,expB);reset=cut=false;hasHistory=true;
  [expA,expB]=[expB,expA];shared.expTex.value=expA.texture;pass(grade,next);shared.still.value=next.texture;pass(resolveFull,null);[last,next]=[next,last];if(!moving)stillFrames=min(stillFrames+1,24);
  endFrame(upgraded)
 }
 async function enhance(notify){
  const next=await program.load(()=>materialBank(T,null,notify));
  const maps=[next.surfaces,next.cracks];
  try{
   if(!await arrived||ctx.isContextLost())throw Error('WebGL 连接已断开');
   prepareLampMap(next.cracks,data,parts,U.uCracks.value);
   for(const map of maps)gl.initTexture(map);
   if(ctx.isContextLost()||ctx.getError()!==ctx.NO_ERROR)throw Error('高清材质上传失败')
  }catch(error){for(const map of maps)map.dispose();throw error}
  canvas.dataset.retiredTextures=String(replaceTextures([U.uMaterials,U.uCracks],maps));
  canvas.dataset.releasedDetailBytes=String(releaseUploadedPixels(gl,[next.surfaces]));
  discontinuity();
  return next.surfaces.image.width
 }
 advance?.(84,400,'三维材质与光影程序');
 const failure=await waitForGraphics(linked,120000,'校园资源加载失败，请重新加载。');
 if(failure)throw failure.cause;
 advance?.(87,300,'天空与建筑阴影');
 await new Promise(requestAnimationFrame);
 resize();return {cam,gpu,consumeUpgrade,dedicated,data,get sceneSize(){return {width:ww,height:hh}},render,resize,setMode,enhance,irradiance,setQuality,gl,scene,T,rideLights:{sun:U.uSun},shared,lens,meter,discontinuity,resetExposure(){reset=true}}
}
