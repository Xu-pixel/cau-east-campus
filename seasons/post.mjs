import * as T from 'three/webgpu';
import {Fn,If,wgslFn,vec2,vec3,vec4,uniform,texture,sampler,screenUV,float,mix,max,min,exp2,smoothstep,fract,sin,abs,dot,select} from 'three/tsl';
import temporalSource from './temporal.wgsl';
import {resizeTarget2D} from './renderResources.mjs';
function target(){return new T.RenderTarget(4,4,{type:T.HalfFloatType,depthBuffer:false})}
function quad(node){
 const m=new T.NodeMaterial();
 m.depthTest=m.depthWrite=m.toneMapped=false;m.fragmentNode=node;return new T.QuadMesh(m);
}
// Work in linear light. Each octave has an independent horizontal and vertical lobe.
const diffuse=Fn(([map,step,cut])=>{
 const uv=screenUV;
 const c=map.sample(uv).rgb.mul(.227027).toVar();
 for(let [f,w] of [[1.384615,.316216],[3.230769,.070270]]){
  const d=step.mul(f);
  c.addAssign(map.sample(uv.add(d)).rgb.add(map.sample(uv.sub(d)).rgb).mul(w))
 }
 const peak=max(c.r,max(c.g,c.b));
 const a=smoothstep(cut.mul(.164),cut.add(.00001),peak);
 return vec4(min(vec3(7.4),c).mul(a),1)
});
const film=Fn(([rgb])=>{
 // Hue-linear highlight rolloff and a small shoulder desaturation.
 const u=max(vec3(0),rgb.sub(.00082)).toVar();
 const y=dot(u,vec3(.2126,.7152,.0722));
 const channel=u.mul(u.mul(2.46).add(.063)).div(u.mul(u.mul(2.43).add(.59)).add(.14));
 const simple=u.div(y.add(.195)).mul(.66);
 const c=mix(channel,simple,float(.102).mul(smoothstep(.07,1.4,y))).clamp(.0,1.).toVar();
 const l=dot(c,vec3(.25,.65,.10));
 c.assign(mix(vec3(l),c,float(.983).sub(smoothstep(.46,1.,l).mul(.129))));
 return max(c,vec3(0.))
});
export function postChain(renderer,cam,{lens,shared,exposure,look,sun,key,solar,shadow}){
 // The scene, temporal history and final canvas share one pixel grid.
 // Keep bindings fixed. Swapping a TextureNode's value every frame adds
 // unbounded texture disposal callbacks in Three r180. Alternate the three
 // passes that read history, sharing the same two buffers and other quads.
 const history=[target(),target()],inputs=history.map(rt=>texture(rt.texture));
 let output=1;
 const it=uniform(new T.Matrix4()),vp=uniform(new T.Matrix4()),delta=uniform(new T.Vector3()),params=uniform(new T.Vector4());
 const previousEye=new T.Vector3(),now=new T.Matrix4(),basis=new T.Matrix4();
 const px=shared.px;
 const clip=uniform(new T.Vector4());
 const eye=uniform(new T.Vector3()),eyeSun=uniform(new T.Vector3());
 // WGSL uses the same textureLoad(depth, pixel, 0) for mip zero of a
 // regular depth texture and sample zero of a multisampled depth texture.
 const passes=new WeakMap();
 let temporal;
 function bindDepth(hdr){
  if(!passes.has(hdr)){
   const multisample=hdr.samples>1;
   const source=multisample?temporalSource:temporalSource.replaceAll('texture_depth_multisampled_2d','texture_depth_2d');
   const tex=texture(hdr.texture);
   const resolve=wgslFn(source),depth=texture(hdr.depthTexture);
   passes.set(hdr,inputs.map(prev=>quad(resolve(screenUV,tex,prev,sampler(tex),px,it,vp,delta,params,depth,clip,
    eye,sun,key,solar,shadow.matrix,shadow.tex,eyeSun))))
  }
  temporal=passes.get(hdr)[1-output]
 }
 const levels=[];
 for(let j=0;j<4;j++){
  const a=target(),b=target(),step=uniform(new T.Vector2());
  const horizontal=src=>quad(diffuse(src,vec2(step.x,0),float(j?0:.92)));
  const h=j?[horizontal(levels.at(-1).output)]:inputs.map(horizontal);
  const v=quad(diffuse(texture(a.texture),vec2(0,step.y),float(0)));
  levels.push({a,b,h,v,step,output:texture(b.texture)})
 }
 const ev=uniform(0),noise=uniform(.6),strength=uniform(.63),tick=uniform(0),vignette=uniform(.7),focus=uniform(0);
 const composite=inputs.map(fresh=>quad(Fn(()=>{
   const st=screenUV,ref=fresh.sample(st).toVar(),base=ref.rgb.toVar();
   const inner=st.sub(.5);
   const far=smoothstep(45,210,ref.a);
   const coc=abs(float(1).div(max(.1,ref.a)).sub(1/23)).mul(4.8).min(2.24).mul(focus);
   const near=vec3(0).toVar();
   const taps=[[1,0],[-1,0],[0,1],[0,-1]].map(([x,y])=>vec2(x,y).mul(px));
   for(const d of taps)near.addAssign(fresh.sample(st.add(d)).rgb.mul(.25));
   // For subpixel defocus, interpolate the four neighbours already read
   // for sharpening. Larger lens radii still sample the original offsets.
   const field=mix(base,near,coc.min(1)).toVar();
   If(coc.greaterThan(1),()=>{
    field.assign(vec3(0));
    for(const d of taps)field.addAssign(fresh.sample(st.add(d.mul(coc))).level(0).rgb.mul(.25))
   });
   const detail=base.sub(near).clamp(-.083,.083);
   // Keep fine texture contrast, but do not overshoot a silhouette.
   const edge=abs(detail).dot(vec3(.25,.5,.25)).div(dot(base,vec3(.25,.5,.25)).add(.035));
   const amount=float(.29).sub(far.mul(.17)).mul(float(1).sub(smoothstep(.055,.32,edge)));
   base.assign(mix(base,field,coc.mul(.4).min(.74)).add(detail.mul(amount)));
   const bloom=vec3(0).toVar();
   levels.forEach(({output},j)=>bloom.addAssign(output.sample(st).rgb.mul([.32,.29,.23,.16][j])));
   base.addAssign(bloom.mul(strength).mul(mix(.074,.202,look.w)).mul(vec3(1.05,1,.94)));
   const radius=dot(inner,inner);
   const v=float(1).sub(smoothstep(.01,.578,radius).mul(vignette).mul(.448));
   const lum=dot(base,vec3(.2126,.7152,.0722));
   const low=float(1).sub(smoothstep(.02,.27,lum));
   const split=mix(vec3(1.018,1.,.973),vec3(.973,1.002,1.041),low);
   const c=film(base.mul(split).mul(ev.exp2()).mul(exposure).mul(v).mul(mix(.622,.862,look.w))).toVar();
   const grain=fract(sin(dot(st.div(px),vec2(91.17,183.61)).add(tick)).mul(17325.23)).sub(.5).mul(noise);
   c.addAssign(grain.mul(c.mul(c.oneMinus()).add(.052)).mul(.024));
   return vec4(c.clamp(0,1),1)
 })()));
 function draw(q,rt){renderer.setRenderTarget(rt);q.render(renderer)}
 let j=0,hold=0;
 const halton=(n,b)=>{let r=0,f=1/b;while(n>0){r+=(n%b)*f;n=Math.floor(n/b);f/=b}return r-.5};
 return {
  needsSamples(){return hold<32},
  resize({width,height},effects){
   resizeTarget2D(history[output],width,height);
   const read=history[1-output];
   if(resizeTarget2D(read,width,height)){
    // This buffer is sampled before its first draw after rotation.
    const saved=renderer.getRenderTarget();
    try{renderer.setRenderTarget(read);renderer.clear(true,false,false)}
    finally{renderer.setRenderTarget(saved)}
   }
   px.value.set(1/width,1/height);
   let {width:w,height:h}=effects;
   for(const {a,b,step} of levels){
    w=Math.max(2,Math.ceil(w/2));h=Math.max(2,Math.ceil(h/2));
    step.value.set(1/w,1/h);resizeTarget2D(a,w,h);resizeTarget2D(b,w,h)
   }
  },
  prepare(cut,moving,wind,hdr){
   bindDepth(hdr);
   if(cut){j=0;hold=0;previousEye.copy(cam.position)}
   if(moving)hold=0;
   eye.value.copy(cam.position);
   eyeSun.value.copy(sun.value).transformDirection(cam.matrixWorldInverse);
   const p=cam.projectionMatrix;
   // History lives on the output pixel grid. Using either frame's Halton
   // offset here would turn sampling jitter into apparent camera motion.
   basis.copy(cam.matrixWorldInverse).setPosition(0,0,0);
   now.multiplyMatrices(p,basis);it.value.copy(now).invert();
   if(cut)vp.value.copy(now);
   p.elements[8]+=2*halton(j%32+1,2)/hdr.width;
   p.elements[9]+=2*halton(j%32+1,3)/hdr.height;
   // The principal point follows both the off-axis lens and subpixel jitter.
   clip.value.set(cam.near,cam.far,p.elements[8],p.elements[9]);
   cam.projectionMatrixInverse.copy(p).invert();
   delta.value.copy(cam.position).sub(previousEye);
   const past=Math.min(j,32);
   params.value.set(j%32,past/(past+1),moving?1:wind?-1:0,.5*Math.abs(p.elements[5])*hdr.height);
   // A different stratum for each of the 32 subpixel sample locations.
   return ((j*13)%32+.5)/32
  },
  render(){
   ev.value=lens.ev;noise.value=lens.grain;strength.value=lens.bloom??.67;
   focus.value=lens.falloff??.22;vignette.value=lens.vignette??.73;tick.value=(j%53)*.721;
   draw(temporal,history[output]);
   for(const {h,v,a,b} of levels){draw(h[output]??h[0],a);draw(v,b)}
   draw(composite[output],null);
   previousEye.copy(cam.position);vp.value.copy(now);j++;hold=Math.min(32,hold+1);
   output=1-output
  }
 }
}
