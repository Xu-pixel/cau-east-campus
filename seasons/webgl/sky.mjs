// Static linear-HDR radiance for the six faces of the sky probe.
// Distances in the cloud layer are in units of its height above the viewer.
export const skyGLSL = `
uniform int uCloudSteps,uCloudLayers,uCloudDetail;
float skHash(vec3 p) {
  // A scalar lattice hash. Work in small local coordinates to keep corners continuous.
  p = fract(p * vec3(.1031,.11369,.13787));
  p += dot(p,p.yzx+19.19);
  return fract((p.x+p.y)*p.z);
}
float skN(vec3 p){
  vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  vec3 x=vec3(1.,0.,0.), y=x.yxz,z=x.yzx;
  vec4 l=vec4(skHash(i),skHash(i+y),skHash(i+z),skHash(i+y+z));
  vec4 r=vec4(skHash(i+x),skHash(i+x+y),skHash(i+x+z),skHash(i+x+y+z));
  vec4 v=mix(l,r,f.x);
  vec2 a=mix(v.xz,v.yw,f.y);
  return mix(a.x,a.y,f.z);
}
float skN2(vec2 p){
  vec3 i=vec3(floor(p),.0);
  vec2 f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(skHash(i),skHash(i+vec3(1.,0.,0.)),f.x),
             mix(skHash(i+vec3(0.,1.,0.)),skHash(i+vec3(1.,1.,0.)),f.x),f.y);
}
const mat3 skRot=mat3(.0,.8,.6,-.8,.36,-.48,-.6,-.48,.64);
float skRadial(float q){return 1./(1.+q*q);}
float skVeil(vec2 p) {
  float w=skN2(p*.47)+skN2(p)*.35;
  p.y+=.58*w;
  p.x+=.17*skN2(p.yx*1.35+57.);
  p.x*=2.11;
  vec2 a=p;
  float v=0.;
  for(int i=0;i<uCloudLayers;i++){
    v+=skN2(a)*exp2(-float(i)*.82);
    a=mat2(1.67,-1.19,1.19,1.67)*a;
  }
  return smoothstep(1.31,1.92,.36*w+v);
}
// An angular erosion field preserves the billows on the distant horizon. Sampling
// only the horizontal cloud plane would collapse those silhouettes into lines.
float skTurb(vec3 p) {
  vec3 a=p; float f=0., k=.56;
  for(int i=0;i<uCloudLayers;i++){
    f+=k*(skN(a)-.5);
    a=skRot*(a*2.155)+vec3(8.61,1.53,3.8);
    k*=.566;
  }
  return f;
}
float skCore(vec3 p){
  float h=p.y;
  float v=.46*skN2(p.xz*1.23)+.54*skN(p*vec3(2.41,1.46,2.41));
  return v-.583-.063*h-.43*max(0.,.16-h)-.31*max(0.,h-.51);
}
float skCloud(vec3 p,float erosion) {
  float v=skCore(p)+erosion;
  if(v<-.193)return 0.;
  vec3 a=skRot*(p*5.41);
  v+=.243*(skN(a)-.5);
  a=skRot*(a*2.27);
  v+=.155*(skN(a)-.5);
  a=skRot*(a*2.16);
  v+=.074*(skN(a)-.5);
  v+=.039*(skN(a*2.6)-.5);
  v+=.018*(skN(a*6.1)-.5);
  return smoothstep(-.014,.111,v)*smoothstep(.0,.135,p.y)*(1.-smoothstep(.72,1.,p.y));
}
vec3 campusSky(vec3 dir, float mode){
  float y=max(.0,dir.y),sy=sqrt(y);
  if(mode>1.5)return mix(vec3(.99,1.06,1.14),vec3(.39,.49,.63),sy);
  bool dusk=mode>.5;
  vec3 sun=dusk?normalize(vec3(-1.,.05,.16)):normalize(vec3(.57,.85,.68));
  float u=clamp(dot(dir,sun),-1.,1.);
  float dist=length(dir-sun);
  float west=smoothstep(-.32,1.,u);
  float forward=pow(max(.0,u),6.);
  vec3 sky;
  if(dusk){
    vec3 glow=mix(vec3(.157,.153,.27),vec3(.533,.179,.161),west);
    vec3 belt=mix(vec3(.031,.056,.166),vec3(.104,.085,.256),west);
    sky=mix(glow,belt,smoothstep(.0,.33,y));
    sky=mix(sky,vec3(.012,.024,.088),smoothstep(.15,.91,y));
    sky+=vec3(1.25,.429,.056)*skRadial(dist*5.4)*exp(-1.7*y)+vec3(1.6,.911,.255)*skRadial(dist*23.2);
  }else{
    sky=mix(vec3(.662,.834,1.08),vec3(.029,.167,.472),1.-exp(-5.43*y));
    sky+=vec3(1.,.974,.893)*(.28*forward+1.03*skRadial(9.*dist));
  }
  if(dir.y<.001)return sky;
  float ceiling=skTurb(skRot*dir*21.4+vec3(1.9,53.7,30.7));
  float skFine=skTurb(dir*54.7+vec3(43.1,9.2,1.76));
  float curl=skTurb(skRot*dir*97.1+vec3(12.3,27.9,5.4));
  float low=1.-smoothstep(.24,.76,y);
  float westLight=smoothstep(.53,.99,west)*exp(-2.8*y);
  vec3 feed=normalize(dir+(vec3(skFine,.69*ceiling+.31*curl,ceiling))*(.008+.017*low));
  // An upper veil of wind-stretched cirrus.
  vec2 plane=feed.xz/(.048+.952*max(.0,feed.y));
  float cirrus=skVeil(plane*vec2(.98,.74)+vec2(48.7,21.65));
  vec3 veil=dusk?mix(vec3(.26,.116,.212),vec3(1.57,.349,.19),west):vec3(1.47,1.53,1.62);
  float vapor=skTurb(dir*8.21+vec3(6.,23.17,12.9));
  float wisps=smoothstep(.085,.413,.84*ceiling+.28*skFine+vapor);
  sky=mix(sky,veil,(cirrus*(dusk?.214:.076)+wisps*(dusk?.096:.056))*smoothstep(.025,.198,y));
  sky*=mix(vec3(1.),dusk?vec3(.93,.928,.968):vec3(.681,.862,1.),smoothstep(.013,.39,y));
  sky+=dusk?vec3(.52,.166,.031)*westLight*skRadial(dist*3.41)*smoothstep(.002,.049,y):vec3(.0);
  sky+=vec3(10.,7.6,4.5)*(1.-smoothstep(.0042,.009,dist));
  if(y<.015)return sky;
  // Front-to-back integration through a stratified, slightly curved cumulus layer.
  vec3 p=vec3(plane.x,0.,plane.y)+vec3(67.42,.0,5.57);
  vec3 delta=vec3(plane.x*.339,1.,plane.y*.339)*(1./float(uCloudSteps));
  if(dusk){
    p.xz=(p.xz-vec2(67.42,5.57))*vec2(.95,.529)+vec2(69.04,8.32);
    delta.xz*=vec2(.95,.529);
  }
  p+=delta*(.398+.137*skHash(floor(dir*1024.)));
  vec3 follow=normalize(vec3(sun.x,sun.y*1.88,sun.z));
  float erosion=(.051*ceiling+.076*skFine+.042*curl)*(.54+.58*low);
  float T=1.;
  vec3 rgb=vec3(.0);
  for(int j=0;j<uCloudSteps;j++) {
    float d=skCloud(p,erosion);
    if(d>.002){
      float nearOptical=skCloud(p+.125*follow,erosion*.56);
      float cover=max(0.,skCore(p+.315*follow));
      float localOptical=skCloud(p+.052*follow,erosion*.86);
      float sunlight=exp(-1.42*nearOptical-8.8*cover-1.12*localOptical);
      float height=p.y;
      vec3 amb=mix(vec3(.187,.262,.36),vec3(.53,.625,.788),height);
      vec3 direct=vec3(1.12,1.088,1.03)*(1.+1.61*forward);
      if(dusk){
        amb=mix(vec3(.053,.041,.107),vec3(.081,.051,.123),height);
        direct=mix(vec3(.18,.045,.061),vec3(1.44,.113,.074)+vec3(.36,.151,.009)*forward,west)*(1.-.46*height);
      }
      if(dusk) {
        direct+=vec3(.84,.249,.056)*westLight*(1.-smoothstep(.1,.8,height));
        amb+=vec3(.077,.028,.014)*westLight*height;
      }
      direct*=1.+.39*(1.-d)*smoothstep(.31,.88,sunlight);
      float alpha=1.-exp2(-d*.913);
      rgb+=T*alpha*(amb*(1.094-.154*localOptical-.154*skFine-.091*curl)+direct*sunlight);
      T*=1.-alpha;
      if(T<.012)break;
    }
    p+=delta;
  }
  float visible=smoothstep(.015,.15,y);
  vec3 color=mix(sky,rgb+sky*T,visible);
  if(dusk)color+=vec3(.21,.044,.013)*skRadial(dist*2.31)*smoothstep(.015,.058,y);
  return color;
}
`;
