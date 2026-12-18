fn develop(uv:vec2f,src:texture_2d<f32>,history:texture_2d<f32>,lin:sampler,px:vec2f,invRot:mat4x4f,prevView:mat4x4f,delta:vec3f,params:vec4f,surface:texture_depth_multisampled_2d,clip:vec4f)->vec4f{
 let pix=vec2i(uv/px);
 let centerVal=textureLoad(src,pix,0);
 let coord=vec2f(pix);
 let s0=textureLoad(src,pix-vec2i(1,0),0);
 let s1=textureLoad(src,pix+vec2i(1,0),0);
 let s2=textureLoad(src,pix-vec2i(0,1),0);
 let s3=textureLoad(src,pix+vec2i(0,1),0);
 // Differentiate view-space positions from the depth attachment itself.
 // In particular, an orthogonal wall has constant z even far off-axis.
 // Use one fixed sample across the entire stencil: MSAA distance averages
 // on a silhouette would put a fictitious surface between the two layers.
 let extent=vec2i(textureDimensions(surface));
 let focal=params.w;
 let eyeRay=vec3f((uv*vec2f(2.,-2.)+vec2f(-1.,1.)+clip.zw)/px*(.5/focal),-1.);
 let z=viewZ(surface,pix,clip);
 let radial=z*length(eyeRay);
 let agree=1.-smoothstep(.002,.02,abs(radial-centerVal.w)/max(.1,radial));
 let pos=rayC(uv,invRot)*mix(centerVal.w,radial,agree);
 let span=i32(clamp(round(focal*.00125),1.,4.));
 let footprint=z*f32(span)/focal;
 let ix=vec2i(span,0);let iy=vec2i(0,span);
 let left=viewZ(surface,max(pix-ix,vec2i(0)),clip);
 let right=viewZ(surface,min(pix+ix,extent-1),clip);
 let top=viewZ(surface,max(pix-iy,vec2i(0)),clip);
 let bottom=viewZ(surface,min(pix+iy,extent-1),clip);
 let h1=eyeRay*(z-left)+vec3f(left*f32(span)/focal,0.,0.);
 let h2=eyeRay*(right-z)+vec3f(right*f32(span)/focal,0.,0.);
 let v1=eyeRay*(z-top)-vec3f(0.,top*f32(span)/focal,0.);
 let v2=eyeRay*(bottom-z)-vec3f(0.,bottom*f32(span)/focal,0.);
 let h=gradient(h1,h2,left,right,z,footprint);
 let v=gradient(v1,v2,top,bottom,z,footprint);
 let normal=normalize(cross(v,h)+vec3f(1.e-11));
 let confidence=(1.-smoothstep(2.,5.5,max(length(h),length(v))/max(.0001,footprint)));
 // One projected depth step, plus a fraction of a pixel of surface bias.
 let slack=.00036+.085*z/focal+z*z*9.e-8/clip.x;
 let phase=fract(52.982*fract(dot(coord,vec2f(.06711,.00584)))+params.x*.61803);
 let angle=phase*6.283185;
 let r=clamp(1.53*focal/z,2.5,62.);
 var light=0.;var bounce=vec3f(0.);
 var dir=vec2f(cos(angle),sin(angle));
 if(z<198.&&agree>0.){
  for(var j=0;j<16;j++){
    dir=vec2f(-.73737*dir.x-.67549*dir.y,.67549*dir.x-.73737*dir.y);
    let q=(f32(j)+.5+phase*.46)/16.;
    let offset=round(dir*(1.4+q*q*r));
    let tap=pix+vec2i(offset);
    if(any(tap<vec2i(0))||any(tap>=extent)){continue;}
    let neighbor=viewZ(surface,tap,clip);
    let a=eyeRay*(neighbor-z)+vec3f(offset*vec2f(1.,-1.)*(neighbor/focal),0.);
    let d=dot(a,a);
    let ao=clamp((dot(a,normal)-slack)*inverseSqrt(.000075+d)-.061,0.,1.)*max(0.,1.-d*.525);
    light+=ao;
    bounce+=min(textureLoad(src,tap,0).rgb,vec3f(1.6))*ao;
  }
 }
 let ao=exp(-light*mix(.164,.294,confidence)*agree);
 var color=centerVal.rgb*mix(.17,1.,ao)+bounce*(.004*agree);
 let prev=prevView*vec4f(pos+delta,1.);
 let prevUV=prev.xy/prev.w*vec2f(.5,-.5)+.5;
 let speed=length((uv-prevUV)/px);
 var weight=params.y;
 let joined=textureSampleLevel(history,lin,prevUV,0.);
 let diff=abs(joined.w-length(pos+delta));
 let lo=min(centerVal.rgb,min(min(s0.rgb,s1.rgb),min(s2.rgb,s3.rgb)));
 let hi=max(centerVal.rgb,max(max(s0.rgb,s1.rgb),max(s2.rgb,s3.rgb)));
 let envelope=(hi-lo)*.166+.013;
 var previous=joined.rgb;
 if(params.z>.5){
  weight=min(weight,.713-.217*smoothstep(7.,46.,speed));
  weight*=1.-smoothstep(.017,.121,diff/(.47+centerVal.w));
  previous=clamp(joined.rgb,lo*.73-envelope,hi+envelope);
 }
 if(prev.w<=.0||any(prevUV<vec2f(0.))||any(prevUV>vec2f(1.))){weight=0.;}
 if(params.z<.5){previous=textureLoad(history,pix,0).rgb;weight=params.y;}
 let smoothColor=mix(color,min(previous,vec3f(62.)),weight);
 // Capture soft, short shutter streaks for a moving eye, rejecting depth discontinuities.
 if(params.z>.5&&speed>2.&&centerVal.w<750.){
   var sum=vec3f(0.);var w=0.;
   let blur=(prevUV-uv)*min(.19,5.6/max(speed,1.));
   for(var j=-2;j<=2;j++){
    let p=textureSampleLevel(src,lin,uv+blur*(f32(j)+phase-.5)*.5,0.);
    let wi=1.-smoothstep(.01,.09,abs(p.w-centerVal.w)/(centerVal.w+.25));w+=wi;sum+=wi*p.rgb;
   }
   color=mix(smoothColor,sum/max(w,.1),min(1.,w)*smoothstep(2.,11.,speed)*.285);
 }else{color=smoothColor;}
 return vec4f(max(color,vec3f(0.)),centerVal.w);
}
fn rayC(uv:vec2f,inv:mat4x4f)->vec3f{
 let ndc=uv*vec2f(2.,-2.)+vec2f(-1.,1.);
 return normalize((inv*vec4f(ndc,.5,1.)).xyz);
}

fn gradient(a:vec3f,b:vec3f,l:f32,r:f32,z:f32,scale:f32)->vec3f{
 let u=abs(l-z);
 let v=abs(r-z);
 let uncertainty=.0014*z+.66*scale;
 let sided=select(b,a,u<=v);
 return mix((a+b)*.5,sided,smoothstep(uncertainty,uncertainty*3.,abs(l+r-2.*z)));
}

// WebGPU forward Z in [0,1]. This form avoids subtracting two far-plane
// products. clip.xy is supplied per frame, including tour/architectural cuts.
fn viewZ(surface:texture_depth_multisampled_2d,at:vec2i,clip:vec4f)->f32{
 let d=textureLoad(surface,at,0);
 return (clip.x*clip.y)/(clip.x+(1.-d)*(clip.y-clip.x));
}
