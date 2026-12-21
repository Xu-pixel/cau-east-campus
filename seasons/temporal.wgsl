fn develop(uv:vec2f,src:texture_2d<f32>,history:texture_2d<f32>,lin:sampler,px:vec2f,invRot:mat4x4f,prevView:mat4x4f,delta:vec3f,params:vec4f,surface:texture_depth_multisampled_2d,clip:vec4f,
 eye:vec3f,sun:vec3f,key:vec3f,solar:vec3f,shadowVP:mat4x4f,shade:texture_2d<f32>,eyeSun:vec3f)->vec4f{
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
 let ray=rayC(uv,invRot);
 let distance=mix(centerVal.w,radial,agree);
 let pos=ray*distance;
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
 let slack=.00036+.085*z/focal+z*2.e-7;
 let phase=fract(52.982*fract(dot(coord,vec2f(.06711,.00584)))+params.x*.61803);
 let angle=phase*6.283185;
 let r=clamp(1.53*focal/z,2.5,62.);
 var light=0.;var bounce=vec3f(0.);
 var dir=vec2f(cos(angle),sin(angle));
 let count=select(16,8,params.z>.5);
 if(z<198.&&agree>0.){
  for(var j=0;j<count;j++){
    dir=vec2f(-.73737*dir.x-.67549*dir.y,.67549*dir.x-.73737*dir.y);
    let q=(f32(j)+.5+phase*.46)/f32(count);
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
 let taps=16./f32(count);
 // Do not mistake gaps between nearby moving leaves for deep cavities.
 let isolation=1.-smoothstep(.027,.29,(abs(left-right)+abs(top-bottom))/(z+.31));
 let ao=exp(-light*mix(.176,.381,confidence)*agree*taps*mix(.48,1.,isolation));
 let localTint=clamp(sqrt(max(centerVal.rgb,vec3f(.003))),vec3f(.09),vec3f(.735));
 var color=centerVal.rgb*mix(.164,1.,ao)+bounce*localTint*(.022*agree*taps);
 // Trace a short segment toward the light in the current eye's depth
 // buffer. This recovers contact lost to shadow-map bias under sill lips,
 // window grilles, small rail posts and stone nosings. Keep thin silhouettes
 // from painting a long shadow on a distant surface.
 let facing=dot(normal,eyeSun);
 if(z<34.&&facing>.055&&agree>.1&&key.r>.19&&confidence>.25){
  let distanceLimit=min(.61,64.*z/focal);
  var blocked=.0;
  let steps=select(9,5,params.z>.5);
  for(var i=0;i<steps;i++){
   let portion=(f32(i)+.45+.52*phase)/f32(steps);
   let t=distanceLimit*portion;
   let distanceEye=z-eyeSun.z*t;
   if(distanceEye<.07){break;}
   let deltaPx=(eyeSun.xy+eyeRay.xy*eyeSun.z)*(focal*t/distanceEye);
   let q=pix+vec2i(round(deltaPx*vec2f(1.,-1.)));
   if(any(q<vec2i(0))||any(q>=extent)){break;}
   let dif=distanceEye-viewZ(surface,q,clip);
   let bias=.003+min(.029,z/focal)*1.44;
   let hit=smoothstep(bias,bias+.012,dif)*(1.-smoothstep(.078,.14,dif));
   blocked=max(blocked,hit*(1.-.6*portion*portion));
  }
  let strength=blocked*agree*confidence*isolation*smoothstep(.04,.31,facing)*(1.-smoothstep(18.,34.,z));
  color*=1.-.485*strength;
 }
 // Integrate single scattering only at low sun and toward the light.
 // The opaque depth limits every segment. The cached light-space depth
 // makes gaps in branches, walls and overhangs cast shadows into the air.
 let mu=dot(ray,sun);
 if(solar.x>.0&&solar.x<.52&&solar.y<.9&&mu>.435&&distance>1.){
   let path=min(distance,93.);
   let uv0=(shadowVP*vec4f(eye,1.)).xy*vec2f(.5,-.5)+.5;
   let stepUV=(shadowVP*vec4f(ray,0.)).xy*vec2f(.5,-.5);
   let z0=.5-dot(eye,sun)/2400.;
   let dimensions=vec2f(textureDimensions(shade));
   let steps=select(10,5,params.z>.5);
   var integrated=0.;
   for(var j=0;j<steps;j++){
    let t=(f32(j)+phase)/f32(steps)*path;
    let st=uv0+t*stepUV;
    let weight=1.-smoothstep(.428,.489,max(abs(st.x-.5),abs(st.y-.5)));
    let raw=textureLoad(shade,vec2i(clamp(st,vec2f(.0),vec2f(.9999))*dimensions),0).rg;
    let free=step(z0-(mu*t+.071)/2400.,raw.r+raw.g/255.);
    integrated+=weight*free*(1.-t*.0067);
   }
   let forward=smoothstep(.435,.73,mu)*(.11+.89*pow(mu,11.));
   let density=(1.-smoothstep(.16,.52,solar.x))*forward;
   color+=key*vec3f(1.,.925,.774)*density*integrated*(.000722*path/f32(steps));
 }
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
  weight=min(weight,.805-.301*smoothstep(5.,45.,speed));
  weight*=1.-smoothstep(.017,.121,diff/(.47+centerVal.w));
  previous=clamp(joined.rgb,lo*.73-envelope,hi+envelope);
 }
 if(prev.w<=.0||any(prevUV<vec2f(0.))||any(prevUV>vec2f(1.))){weight=0.;}
 if(params.z<.5){previous=textureLoad(history,pix,0).rgb;weight=params.y;}
 if(params.z< -.5){
  // Moving silhouettes in a still shot must reject old foliage, without
  // throwing away the accumulated detail of stationary stone and sky.
  let change=abs(previous-color);
  let reactive=max(smoothstep(.006,.062,diff/(.31+centerVal.w)),
    smoothstep(.035,.22,max(change.r,max(change.g,change.b))));
  let windRange=1.-smoothstep(39.,83.,distance);
  weight=min(weight,mix(.96,.48,reactive*windRange));
  previous=mix(previous,clamp(previous,lo-envelope,hi+envelope),windRange);
 }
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

// Float reversed Z in [0,1]. Invert the finite WebGPU perspective projection
// directly, without subtracting far-plane values from 1.
fn viewZ(surface:texture_depth_multisampled_2d,at:vec2i,clip:vec4f)->f32{
 let d=textureLoad(surface,at,0);
 return (clip.x*clip.y)/(clip.x+d*(clip.y-clip.x));
}
