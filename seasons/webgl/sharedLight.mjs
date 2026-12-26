// Matching light, exposure and fog during the initial WebGL draw and the
// detailed material pass. All inputs are in surveyed world coordinates.
export const fragmentOutputs=`
layout(location=0)out vec4 pixel;
#ifdef PACKED_FRAME
vec4 gbuffer;
#else
layout(location=1)out vec4 gbuffer;
#endif
`;
// In a square orthographic projection the first two rows of VP scale a
// normal by 2/span. Undo that scale, then convert a texel to depth units.
export function receiverDepthScale(camera,resolution){
 const span=camera.right-camera.left;
 return span*span/(2*resolution*(camera.far-camera.near))
}
export const sunFilter=`
uniform vec2 uReceiverScale;
 vec3 displayLinear(vec3 col){return pow(max(col,vec3(0.)),vec3(2.18));}
float sunDisk(vec3 q,vec3 normal,float nl,bool wide){
 float a=6.283*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 vec2 d=vec2(cos(a),sin(a));
 int size=wide?textureSize(uWideShadow,0).x:textureSize(uShadow,0).x;
 vec2 center=q.xy*float(size);
 float radius=2048.*(wide?.00032:(uWinter?.000299:.000384));
 // Compare at the actual nearest texel centre, not at the centre of the
 // disk. A sloping plane can span several times the fixed bias per texel.
 // Fade out at grazing angles to bound extrapolation over silhouette edges.
 float cosine=dot(normal,uSun);
 vec2 axis=wide?(mat3(uWideVP)*normal).xy:(mat3(uSunVP)*normal).xy;
 float scale=wide?uReceiverScale.y:uReceiverScale.x;
 vec2 slope=axis*(scale*smoothstep(.03,.15,cosine)/max(.12,cosine));
 float s=0., bias=(.000075+.00015*(1.-nl))*(wide?.517:1.);
 int count=uPass==1||uPass==3?2:(uFast?5:16);
 for(int i=0;i<count;i++){
   vec2 offset=d*sqrt((float(i)+.22)/float(count))*radius;
   ivec2 tap=clamp(ivec2(floor(center+offset)),ivec2(0),ivec2(size-1));
   float z=wide?texelFetch(uWideShadow,tap,0).x:texelFetch(uShadow,tap,0).x;
   float receiver=q.z+dot(vec2(tap)+.5-center,slope);
   s+=step(receiver-bias,z);
   d=mat2(-.73737,-.67549,.67549,-.73737)*d;
 }
 return s/float(count);
}
float shadow(vec3 pos,vec3 n,float nl){
 vec3 q=(uSunVP*vec4(pos+n*(.018+.036*(1.-nl)),1.)).xyz*.5+.5;
 // Match the WebGPU transition band. Sample both maps only in the overlap.
 float t=smoothstep(.425,.493,max(abs(q.x-.5),abs(q.y-.5)));
 if(q.z<0.||q.z>1.)t=1.;
 float local=1.,distant=1.;
 if(t<1.)local=sunDisk(q,n,nl,false);
 if(t>0.){
  q=(uWideVP*vec4(pos+n*(.061+.064*(1.-nl)),1.)).xyz*.5+.5;
  float r=max(abs(q.x-.5),abs(q.y-.5));
  if(r<.499)distant=mix(sunDisk(q,n,nl,true),1.,smoothstep(.49,.499,r));
 }
 return mix(local,distant,t);
}
vec3 skyIrr(vec3 n){
 vec3 dir=normalize(n+vec3(0.,max(.32,-n.y+.11),0.));
 return textureLod(uSky,dir,log2(float(textureSize(uSky,0).x))-2.).rgb;
}
`;
export const directAndBounce=`
 vec2 uvG=(p.xz+vec2(576.,784.))/vec2(960.,1280.);
 vec3 bMap=texture(uGround,uvG).rgb;
 if(any(greaterThan(abs(uvG-.5),vec2(.499))))bMap=vec3(1.,0.,0.);
 ao*=mix(1.,bMap.r,(1.-smoothstep(.13,1.65,p.y))*(ng.y>.5?.92:.6));
 if(!ground&&p.y<1.)ao*=.67+.33*smoothstep(-.1,.72,p.y);
 vec3 lin=displayLinear(a);
 float nl=clamp(dot(n,uSun),0.,1.);
 float vis=(nl>.001||foliage)?shadow(p,ng,nl):0.;
 vec3 key=clay?vec3(.96,.94,.89):evening?vec3(.37,.154,.067):vec3(1.21,1.064,.868);
 if(uWinter)key=uSeason==1.?vec3(.022,.026,.036):vec3(1.72,1.485,1.232);
 if(uWinter&&uSurveyKey.r>0.)key=uSurveyKey*.748;
 if(uSun.x>.05&&uSun.y<.42&&p.x<246.&&p.y<42.){
  float t=(246.-p.x)/uSun.x,z=p.z+t*uSun.z;
  float roof=33.2+2.3*sin(z*.076)+.41*sin(z*.768);
  float side=smoothstep(156.,167.,z)*(1.-smoothstep(351.,360.,z));
  vis*=1.-.982*smoothstep(-1.6,1.6,roof-p.y-t*uSun.y)*side*smoothstep(.01,.12,uSun.y);
 }
 if(uSeason==4.)key=vec3(1.33,.48,.085);
 if(uSeason==6.)key=vec3(.086,.095,.121);
 if(uSeason==5.||uSeason==7.)key*=.164;
 vec3 sky=skyIrr(n);
 // Hemispherical light and the first bounce from the stone forecourt.
 vec3 ambient=clay?vec3(.366,.403,.456):evening?mix(vec3(.066,.089,.181),sky*.64,.27):mix(vec3(.219,.302,.439),sky*.93,.3);
 if(uWinter)ambient=uSeason==1.?vec3(.045,.056,.081):mix(vec3(.224,.261,.334),sky*.688,.26);
 if(uSeason==4.)ambient=mix(vec3(.267,.212,.239),min(sky,vec3(.83,.518,.426)),.171);
 if(uSeason==5.)ambient=mix(vec3(.267,.191,.297),sky*.753,.214);
 if(uSeason==6.)ambient=mix(vec3(.331,.384,.531),sky*.871,.213);
 if(uSeason==7.)ambient=mix(vec3(.162,.133,.221),sky*.698,.176);
 vec3 groundBounce=(evening?vec3(.024,.021,.035):vec3(.121,.111,.094))*(1.-max(0.,n.y));
 if(uSeason==6.)groundBounce+=vec3(.186,.206,.301);
 if(uSeason==5.||uSeason==7.)groundBounce+=vec3(.063,.044,.057);
 vec4 transfer=field(p+n*vec3(.95,.375,.95));
 vec3 incoming=clay?vec3(0.):transfer.rgb;
 if(!clay)ambient*=.31+.69*transfer.a;
 vec3 indirect=ambient*clamp(.66+.44*n.y,.16,1.)+groundBounce*.54+incoming*(evening?.89:1.06);
 if(evening){
   float gradeRise=3.42*smoothstep(110.,651.,-p.z);
   float glow=bMap.g*exp(-max(0.,p.y-gradeRise-.04)*.58);
   vec4 pool=textureLod(uRadiance,vec2(uvG.x,(1824.+clamp(uvG.y,.003,.997)*224.)/2048.),0.);
   float radiance=mix(mix(pool.r,pool.g,smoothstep(0.,4.,p.y)),mix(pool.b,pool.a,smoothstep(10.,20.,p.y)),smoothstep(4.,10.,p.y));
   vec2 core=(p.xz+vec2(204.,176.))/vec2(432.,456.);
   vec2 margin=min(core,1.-core);
   float fade=smoothstep(.003,.022,min(margin.x,margin.y));
   indirect+=vec3(1.,.714,.456)*radiance*.249*(1.-.55*fade)*(1.-smoothstep(20.,32.,p.y))*(uSeason==5.?.04:1.);
   float poolMask=(1.-smoothstep(10.,17.,abs(p.x+161.)))*smoothstep(-168.,-156.,p.z)*(1.-smoothstep(-110.,-107.,p.z));
   indirect+=mix(vec3(1.27,.67,.213),vec3(.476,.608,.702),poolMask)*glow*(uSeason==5.?.045:uSeason==6.?2.392:1.831);
   indirect+=vec3(.257,.267,.245)*exp(-abs(p.z+45.12)*.63-max(0.,abs(p.x-1.22)-3.58)*.96-max(0.,p.y-1.59)*.91);
 }
 if(evening&&p.x>80.&&p.z>41.&&p.y<15.){
   // Diffuse falloff of the four cross-field banks, warmer lights on the path.
   vec2 d=abs(p.xz-vec2(153.2,153.64))-vec2(43.,49.);
   float l2=dot(d,d);
   indirect+=vec3(.471,.539,.647)*(.072+1./(1.+.00134*l2))*(.4+.6*max(n.y,0.))*smoothstep(42.,58.,p.z);
 }
 if(foliage){
  nl=.33+.62*abs(dot(n,uSun));
  indirect*=.86+ng.y*.22;
  lin*=.91+.16*ng.y;
 }
 indirect*=materialAO;
 vec3 c=lin*(indirect*ao+key*nl*vis*sqrt(ao));
`;
// The compact shader and the full material shader use the same architectural
// lighting. It must survive choosing the lower memory profile on phones.
export const mainHallWash=`
  // BLD-01. Local facade washers and pedestal spots west of the lamp atlas.
  if(evening&&!clay&&p.x > -290. && p.x < -169. && p.z>364.7 && p.z<386.){
   float dx=abs(p.x+223.31);
   float y=p.y+.407;
   if(dx<3.6&&abs(p.z-381.15)<2.8&&y>-.22){
    float spread=abs(fract(dx/1.33+.5)-.5)*1.33;
    float beams=exp(-spread*spread*5.5/(.19+y*.37));
    float sculpt=.055+.633*max(0.,dot(n,normalize(vec3(1.03,.596,.69))));
    c+=lin*vec3(1.,.94,.808)*(sculpt+beams*.34)*(.42+.49*smoothstep(.7,4.,y));
   }
   if(k==21&&p.z<370.58){emit*=vec3(.29,.74,1.45);}
   if(p.z>374.&&p.z<381.&&p.x< -234. && p.x> -246.){
    c+=lin*vec3(.083,.071,.061);
   }
   if(p.z<370.58&&!pane&&k!=7&&k!=16){
    float tower=1.-smoothstep(8.34,8.92,dx);
    float band=abs(y-mix(15.8,19.97,tower));
    float ledge=exp(-band*1.97)+tower*exp(-abs(y-15.79)*2.49);
    float spacing=mix(3.281,3.322,smoothstep(.1,2.,p.x+223.31));
    float side=spacing*abs(fract((dx-8.25)/spacing+.5)-.5);
    float pillar=3.06*abs(fract(dx/3.06)-.5);
    float down=exp(-.59*abs(y-7.41)-pillar*pillar*2.62);
    float up=exp(-.38*abs(y-.49)-side*side*1.83);
    float faceLight=.021+ledge*.49+mix(.74*up,.079+down*.71,tower);
    float canopy=tower*exp(-abs(y-8.13)*1.86);
    c+=lin*vec3(1.,.795,.498)*(faceLight+canopy*.34)*(.45+.55*max(0.,n.z));
   }
  }
`;

export const hazeAndOutput=`
 float fog=1.-exp(-pow(dist*(evening?.00172:clay?.0023:uWinter?.00113:.00148),1.45));
 vec3 haze=textureLod(uSky,normalize(vec3(-V.x,.048,-V.z)),5.).rgb;
 if(uSeason==6.){
   fog=1.-exp(-pow(dist*.00253,1.834));
   haze=mix(haze,vec3(.516,.596,.828),.472);
 }
 if(uSeason==4.){haze=vec3(.447,.315,.329);fog=1.-exp(-pow(dist*.001379,1.384));}
 if(uSeason==5.)haze=mix(haze,vec3(.413,.349,.494),.593);
 if(uSeason!=6.&&p.x< -485.&&p.x> -647.)fog*=.814;
 if(uSeason==7.){haze=vec3(.379,.297,.493);fog*=.707;}
 c=mix(c,haze*.63,min(.96,fog));
 pixel=vec4(max(c,vec3(0.)),log(.0001+dot(c,vec3(.2126,.7152,.0722))));
 gbuffer=vec4(mat3(viewMatrix)*n,eye);
#ifdef PACKED_FRAME
 // Store the same eight fp16 values in one RGBA32F. The upper half of
 // each lane holds a normal component or eye distance (0..830 metres).
 // Bias that half by 0x0400 so neither signed zero nor a subnormal fp16
 // value becomes an fp32 denormal. All four lanes stay finite.
 if(uPass==0){
  uvec4 words=uvec4(packHalf2x16(vec2(pixel.r,gbuffer.r)),packHalf2x16(vec2(pixel.g,gbuffer.g)),packHalf2x16(vec2(pixel.b,gbuffer.b)),packHalf2x16(vec2(pixel.a,gbuffer.a)));
  pixel=uintBitsToFloat(words+uvec4(0x04000000u));
 }
#endif
`;
// Shared masks and photographed details remain visible during shader warmup.
export const fieldPhotos=`
 if(fieldId>=69&&fieldId<=92&&fieldId!=71&&fieldId!=72&&!clay){
  const vec2 spans[24]=vec2[24](vec2(.69,.91),vec2(1.314,.493),vec2(0),vec2(0),
   vec2(0),vec2(0),vec2(0),vec2(0),vec2(0),vec2(0),vec2(3.6,4.91),vec2(1.027,.811),
   vec2(1.21,.412),vec2(1.16,.61),vec2(1.63,.914),vec2(.32,1.19),
   vec2(0),vec2(0),vec2(0),vec2(2.36,1.72),vec2(2.1,1.6),vec2(1.76,1.57),vec2(.728,1.31),vec2(0));
  int id=fieldId-69;vec2 span=spans[id],scale=fieldId==92?vec2(1.,.25):vec2(.25,.125);
  bool tiled=span.x>0.;
  vec2 uv=tiled?1.-abs(fract(coord*.5/span)*2.-1.):vUv;
  bool turn=(fieldId>=75&&fieldId<=78)||fieldId==87;
  vec2 tc=((fieldId==92?vec2(0.,3.):vec2(id%4,id/4))+.004+.992*(turn?1.-uv.yx:vec2(uv.x,1.-uv.y)))*scale;
  if(turn){du=-du.yx;dv=-dv.yx;}
  vec3 tex=textureGrad(uField,tc,clamp(tiled?dx/span:du,-.15,.15)*scale,clamp(tiled?dy/span:dv,-.15,.15)*scale).rgb;
  float mixIn=(fieldId==90||fieldId==91||fieldId==79)?.37:fieldId==69?.49:tiled?.83:1.;
  a=mix(a,tex*((fieldId==70||fieldId==89||pane)?1.31:1.06),mixIn);
 }
`;
export const leafColour=`
 if(foliage){
  vec4 f=texture(uLeaves,vUv);
  vec2 dx=dFdx(vUv),dy=dFdy(vUv);
  float spread=2.*abs(dx.x*dy.y-dx.y*dy.x)/max(1.e-9,dot(dx,dx)+dot(dy,dy));
  if(f.a<1.009-(flowering?.784:.718)*smoothstep(.044,.511,spread))discard;
  f.rgb=clamp(f.rgb/max(f.a,.115),.02,1.);
  a*=.492+f.r*.651;
   // Individual canopies at the entry to the lane. Crown colours change with the light rig.
   if(flowering){
     float onBranch=smoothstep(.16,.42,f.r);
     vec3 flower=mix(vec3(.732,.361,.473),vec3(1.,.749,.801),min(1.,f.r));
     a=mix(vec3(.342,.224,.179),flower*(.594+.79*f.r),onBranch);
   }
   if(uSeason==0.||uSeason==5.)a*=vec3(1.02,1.033,.922);
   if(uSeason==4.)a*=vec3(1.038,.956,.801);
   if(uSeason==7.&&!needles){
     float leafAge=smoothstep(.295,.915,.52+.18*sin(p.x*.363)+.16*sin(p.z*.418)+.12*f.r);
     a=mix(a*vec3(.85,.82,.65),vec3(.758,.389,.093)*(.632+.71*f.r),leafAge);
   }
  n=normalize(ng+vec3(.82*(f.g-.5),1.12*(f.r-.61),.88*(f.b-.5)));
 }
`;
