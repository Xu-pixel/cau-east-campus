// A small shared shader body for both forward passes. Only constructors
// and typed local declarations differ between WGSL and GLSL ES 3 here.
const movement=/* wgsl */`
 var p: vec3f = point;
 if (part.x < 1.5) {
  if (env.z < 0.5) { return vec3f(0.0); }
  if (part.x > 0.5) {
   let axle: vec2f = vec2f(0.287,part.y);
   let tyre: vec2f = p.yz-axle;
   p.y=dot(tyre,vec2f(cos(env.y),sin(env.y)))+axle.x;
   p.z=dot(tyre,vec2f(-sin(env.y),cos(env.y)))+axle.y;
  }
  let c: f32 = cos(bus.w);
  let s: f32 = sin(bus.w);
  return bus.xyz+vec3f(p.x*c-p.z*s,p.y,p.x*s+p.z*c);
 }
 if (part.x < 2.5) {
  let u: f32 = (p.x+25.235)/3.15;
  let v: f32 = (16.92-p.y)/2.1;
  p.z=p.z+u*(0.264*sin(7.6*u-3.15*env.x+v*1.57)+0.076*sin(14.0*u-4.76*env.x-3.9*v));
  return p;
 }
 if (part.x < 3.5) {
  let wing: f32 = abs(p.z-part.z);
  let flap: f32 = sin(env.x*8.4+part.y)+0.19*sin(env.x*16.8+2.0*part.y);
  p.y=p.y+0.48*wing*flap+0.48*sin(part.y+env.x*1.9);
  p.z=part.z+(p.z-part.z)*(1.0-0.18*flap*flap);
  p.x=p.x+0.51*sin(env.x*0.72+part.y);
  let along: f32 = cos(sky.w);
  let across: f32 = sin(sky.w);
  return flock.xyz+vec3f(p.x*along-p.z*across,p.y,p.x*across+p.z*along)*flock.w;
 }
 var anchor: vec4f = oak;
 if (part.x > 4.5) { anchor=elm; }
 if (part.x > 5.5) { anchor=ash; }
 let t: f32 = fract(env.x*(0.060+part.w*0.021)+part.y);
 if (anchor.w < 0.1 || t > 0.84) { return vec3f(0.0); }
 let a: f32 = env.x*2.55+part.z;
 let leaf: vec3f = p*part.w*mix(1.0,0.45,env.w)*smoothstep(0.0,0.08,t)*(1.0-smoothstep(0.73,0.84,t));
 let fall: vec3f = vec3f(1.53*cos(part.z)+0.67*sin(a*0.73)+0.8*t,anchor.w*(1.0-t/0.84)+0.08,1.76*sin(part.z)+0.38*cos(a));
 return anchor.xyz+fall+vec3f(leaf.x*cos(a),leaf.y+leaf.x*0.32*sin(a),leaf.x*sin(a)+leaf.z);
`;
// Five-point star in a 30 by 20 grid. Small stars point to the main one.
const star=/* wgsl */`
 let angle: f32 = atan2(d.y,d.x)-axis;
 let sector: f32 = abs(fract(angle*0.79577471546+0.5)-0.5)*1.25663706144;
 let edge: f32 = cos(sector-1.25663706144)*length(d);
 return 1.0-smoothstep(0.309017*radius-0.025,0.309017*radius+0.025,edge);
`;
const shading=/* wgsl */`
 let c: f32 = cos(bus.w);
 let s: f32 = sin(bus.w);
 var n: vec3f = surface;
 let night: f32 = sky.x;
 let eye: vec3f = normalize(view);
 var base: vec3f = paint.rgb;
 var glow: vec3f = vec3f(0.0);
 var lit: vec3f = base;
 if (kind > 1.5 && kind < 2.5) {
  let p: vec2f = vec2f(point.x+25.235,16.92-point.y)/0.105;
  let big: f32 = lifeStar(p-vec2f(5.0,5.0),3.0,-1.57079633);
  let small: f32 = lifeStar(p-vec2f(10.0,2.0),1.0,2.60117315)+lifeStar(p-vec2f(12.0,4.0),1.0,2.9996956)+lifeStar(p-vec2f(12.0,7.0),1.0,-2.86329299)+lifeStar(p-vec2f(10.0,9.0),1.0,-2.46685171);
  base=mix(base,vec3f(1.0,0.86,0.028),min(1.0,big+small));
  let wave: f32 = 0.76+0.21*sin(0.253*p.x-3.15*sky.y+0.0785*p.y);
  lit=base*wave*mix(1.8,0.63,night);
 } else {
  if (kind < 1.5) {
   n=vec3f(n.x*c-n.z*s,n.y,n.x*s+n.z*c);
   if (paint.w>1.5) {
    glow=base*mix(0.58,3.9,night);
   } else if (paint.w>0.91) {
    let v: f32 = clamp(0.4+0.63*reflect(-eye,n).y,0.0,1.0);
    base=mix(vec3f(0.023,0.061,0.077),vec3f(0.45,0.67,0.79),v);
   }
  } else if (kind>3.5) {
   base=mix(base,vec3f(0.9,0.96,1.0),sky.z);
  }
  let light: vec3f = mix(vec3f(0.54,0.62,0.72),vec3f(0.141,0.17,0.22),night);
  let beam: vec3f = mix(vec3f(1.15,1.04,0.87),vec3f(0.16,0.145,0.12),night);
  let spec: f32 = pow(max(0.0,dot(n,normalize(sun+eye))),29.0)*min(0.83,paint.w);
  lit=base*(light*(0.8+0.24*n.y)+beam*max(0.0,dot(n,sun)))+beam*spec+glow;
  let haze: f32 = 0.47*smoothstep(65.0,280.0,length(view));
  lit=mix(lit,light,haze);
 }
 return lit;
`;
const gl=body=>body.replace(/\b(?:var|let) (\w+): (\w+)\s*=/g,'$2 $1 =')
 .replaceAll('vec3f','vec3').replaceAll('vec4f','vec4').replaceAll('vec2f','vec2')
 .replaceAll('f32','float').replaceAll('atan2(','atan(');

export function lifePaint({T,N,cam,rideLights}){
 const gpu=!!N&&!!cam.reversedDepth;
 const v=()=>gpu?N.uniform(new T.Vector4(0,0,0,0)):{value:new T.Vector4(0,0,0,0)};
 const {sun}=rideLights;
 const bus=v(),env=v(),flock=v(),oak=v(),elm=v(),ash=v(),sky=v();
 let mat;
 if(gpu){
  const vertex=N.wgslFn('fn lifeMove(point:vec3f,part:vec4f,bus:vec4f,env:vec4f,flock:vec4f,oak:vec4f,elm:vec4f,ash:vec4f,sky:vec4f)->vec3f{'+movement+'}');
  const fragment=N.wgslFn('fn lifeShade(point:vec3f,surface:vec3f,view:vec3f,paint:vec4f,kind:f32,bus:vec4f,sky:vec4f,sun:vec3f)->vec3f{'+shading+'}\nfn lifeStar(d:vec2f,radius:f32,axis:f32)->f32{'+star+'}');
  const part=N.attribute('lifePart','vec4'),paint=N.attribute('lifePaint','vec4');
  mat=new T.NodeMaterial();
  mat.depthFunc=T.GreaterEqualDepth;
  // Resolve the triangle basis before moving the vehicle in world space.
  const vertex3=name=>N.attribute(name,'vec3');
  const local=vertex3('lifeOrigin').add(vertex3('lifeU').mul(N.positionGeometry.x)).add(vertex3('lifeV').mul(N.positionGeometry.y));
  const world=N.varying(vertex(local,part,bus,env,flock,oak,elm,ash,sky));
  mat.vertexNode=N.cameraProjectionMatrix.mul(N.cameraViewMatrix.mul(N.vec4(world,1)));
  mat.fragmentNode=N.Fn(()=>{
   const eye=N.cameraPosition.sub(world);
   return N.vec4(fragment(world,vertex3('lifeFace').normalize(),eye,paint,part.x,bus,sky,sun),eye.length())
  })()
 }else{
  mat=new T.ShaderMaterial({glslVersion:T.GLSL3,uniforms:{sun,bus,env,flock,oak,elm,ash,sky},
   vertexShader:[
    'in vec4 lifePart, lifePaint; out vec3 surface,worldPoint; out vec4 finish; out float tag;',
    'uniform vec4 bus,env,flock,oak,elm,ash,sky;',
    'vec3 lifeMove(vec3 point,vec4 part){',gl(movement),'}',
    'void main(){',
    ' surface=instanceMatrix[2].xyz; finish=lifePaint; tag=lifePart.x;',
    ' worldPoint=lifeMove((instanceMatrix*vec4(position,1.)).xyz,lifePart);',
    ' gl_Position=projectionMatrix*viewMatrix*vec4(worldPoint,1.);',
    '}'
   ].join('\n'),
   fragmentShader:[
    'in vec3 surface,worldPoint; in vec4 finish; in float tag;',
    'uniform vec3 sun; uniform vec4 bus,sky;',
    'layout(location=0)out vec4 pixel;layout(location=1)out vec4 gbuffer;',
    'float lifeStar(vec2 d,float radius,float axis){',gl(star),'}',
    'vec3 lifeShade(vec3 point,vec3 surface,vec3 view,vec4 paint,float kind){',gl(shading),'}',
    'void main(){',
    ' vec3 eye=cameraPosition-worldPoint,n=normalize(surface);',
    ' vec3 c=lifeShade(worldPoint,n,eye,finish,tag);',
    ' pixel=vec4(c,log(0.0001+dot(c,vec3(0.2126,0.7152,0.0722))));',
    ' gbuffer=vec4(mat3(viewMatrix)*n,length(eye));',
    '}'
   ].join('\n')
  })
 }
 mat.side=T.DoubleSide;mat.toneMapped=false;
 return {mat,bus:bus.value,env:env.value,sky:sky.value,flock:flock.value,trees:[oak.value,elm.value,ash.value]}
}
