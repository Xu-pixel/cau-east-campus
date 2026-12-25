// Some WebGL 2 devices can render RGBA16F without supporting RGBA32F.
// Probe the actual layouts before loading the campus. The optional D3D11
// packed path writes eight half values as four 32-bit words.
export function hdrPath(extensions,preferPacked,probe){
 const full=extensions.has('EXT_color_buffer_float');
 if(!(full||extensions.has('EXT_color_buffer_half_float'))||!probe('half'))
  throw Error('当前设备无法绘制 HDR 场景，请启用图形加速或使用地图模式。');
 if(!preferPacked||!full)return false;
 try{return probe('packed')}
 catch{return false} // Optional optimisation. The tested MRT route remains usable.
}

export function probeHDR(T,renderer,preferPacked){
 const gl=renderer.getContext(),previous=renderer.getRenderTarget();
 const geometry=new T.PlaneGeometry(2,2),camera=new T.Camera(),scene=new T.Scene();
 const shader=(fragmentShader,uniforms={})=>new T.ShaderMaterial({
  vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader,uniforms,glslVersion:T.GLSL3
 });
 const paint=shader(`
  layout(location=0) out vec4 first;
  layout(location=1) out vec4 second;
  void main(){first=vec4(2.,0.,0.,1.);second=vec4(0.,-1.,0.,1.);}`);
 const panel=new T.Mesh(geometry,paint);
 panel.frustumCulled=false;scene.add(panel);
 const half={type:T.HalfFloatType,internalFormat:'RGBA16F',generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter};
 const frame=new T.WebGLRenderTarget(4,4,{...half,count:2});
 frame.textures[1].generateMipmaps=false;
 frame.textures[1].minFilter=frame.textures[1].magFilter=T.NearestFilter;
 const cube=new T.WebGLCubeRenderTarget(4,half);
 const pixel=new T.WebGLRenderTarget(1,1,{depthBuffer:false});
 // Sample both half-float attachments into RGBA8. Reading fp16 directly
 // is not portable, even on devices where rendering to it works.
 const read=shader(`
  uniform sampler2D a,b;
  uniform samplerCube sky;
  out vec4 result;
  void main(){
   bool ok=textureLod(a,vec2(.5),1.).r>1.5&&texture(b,vec2(.5)).g<-.5
          &&textureLod(sky,vec3(1.,0.,0.),1.).r>1.5;
   result=vec4(float(ok),0.,0.,1.);
  }`,{a:{value:frame.textures[0]},b:{value:frame.textures[1]},sky:{value:cube.texture}});
 function draw(target,material){
  renderer.setRenderTarget(target);
  if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE){
   gl.getError(); // Do not leave a rejected optional format's error for the next upload.
   return false
  }
  panel.material=material;
  renderer.render(scene,camera);
  return gl.getError()===gl.NO_ERROR
 }
 function probe(kind){
  if(kind==='half'){
   if(!draw(frame,paint)||!draw(cube,paint)||!draw(pixel,read))return false;
   const value=new Uint8Array(4);
   renderer.readRenderTargetPixels(pixel,0,0,1,1,value);
   return value[0]===255&&gl.getError()===gl.NO_ERROR
  }
  const packed=new T.WebGLRenderTarget(4,4,{type:T.FloatType,internalFormat:'RGBA32F',
   minFilter:T.NearestFilter,magFilter:T.NearestFilter,depthTexture:new T.DepthTexture(4,4,T.UnsignedIntType)});
  try{return draw(packed,paint)}
  finally{renderer.setRenderTarget(previous);packed.dispose()}
 }
 try{return hdrPath(renderer.extensions,preferPacked,probe)}
 finally{
  renderer.setRenderTarget(previous);
  for(const resource of [geometry,paint,read,frame,cube,pixel])resource.dispose()
 }
}
