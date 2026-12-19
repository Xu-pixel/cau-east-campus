// A diffuse volume covering the plaza, the streets and library walls.
// The shadow pass doubles as a reflective shadow map, storing diffuse
// outgoing flux. Light probes integrate nearby visible surfels on the GPU.
// Volume coordinates are ordered X,Z,Y to match the ground atlas.
export const bakeIndirect=`
uniform sampler2D uFlux,uDepth,uLamps;
uniform mat4 uVP,uInverse;uniform mat4 uWideVP,uWideInverse;uniform sampler2D uWideDepth,uWideFlux;
uniform vec3 uSun;
uniform float uMode;
in vec2 coord;
out vec4 flux;
float rndI(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
void main(){
 vec2 tile=floor(gl_FragCoord.xy/vec2(224.,276.));
 float layer=tile.x+5.*tile.y;
 vec2 xz=mod(gl_FragCoord.xy,vec2(224.,276.))*2.-vec2(192.,296.);
 vec3 x=vec3(xz.x,.52+layer*1.8,xz.y);
 vec3 splat=(uVP*vec4(x,1.)).xyz*.5+.5;
 vec3 light=vec3(0.);
 if(uMode!=1.){
   bool wide=max(abs(splat.x-.5),abs(splat.y-.5))>.43;
   if(wide)splat=(uWideVP*vec4(x,1.)).xyz*.5+.5;
   float jitter=rndI(xz);
   vec2 d=vec2(cos(jitter*6.283),sin(jitter*6.283));
   for(int j=0;j<48;j++){
    float t=(float(j)+.65)/48.;
    vec2 q=splat.xy+d*(.48+13.*t*t)/(wide?658.:242.);
    d=mat2(-.73737,-.67549,.67549,-.73737)*d;
    vec4 L=wide?textureLod(uWideFlux,q,0.):textureLod(uFlux,q,0.);
    float depth=wide?textureLod(uWideDepth,q,0.).r:textureLod(uDepth,q,0.).r;
    vec3 w=((wide?uWideInverse:uInverse)*vec4(vec3(q,depth)*2.-1.,1.)).xyz;
    vec3 ray=x-w;
    float r2=dot(ray,ray);
    float r=sqrt(r2+.001);
    float weight=clamp((.18+2.*t*sqrt(t))*(9./(1.+r2)),0.,1.);
    weight*=smoothstep(-.17,.58,dot(ray,uSun)/r)*(1.-smoothstep(8.,21.,r));
    light+=L.rgb*weight;
   }
   light*=.071;
 }else{
   // Cool sky and artificial emitters have separate transport at twilight.
   light+=textureLod(uLamps,coord,0.).rgb;
 }
 flux=vec4(light,1.);
}`;
export const lookupIndirect=`
uniform sampler2D uRadiance;
vec3 fetchPlane(vec2 pos,float layer){
 vec2 tile=vec2(mod(layer,5.),floor(layer/5.));
 return textureLod(uRadiance,(tile+pos)*.2,0.).rgb;
}
vec3 field(vec3 pos){
 vec2 q=(pos.xz+vec2(192.,296.))/vec2(448.,552.);
 float y=clamp((pos.y-.52)/1.8,0.,23.99);
 float limit=min(min(q.x,q.y),min(1.-q.x,1.-q.y));
 return mix(fetchPlane(q,floor(y)),fetchPlane(q,floor(y)+1.),fract(y))*smoothstep(.004,.05,limit)*(1.-smoothstep(37.,43.,pos.y));
}`;
export function lampAtlas(T,data){
 const w=1120,h=1380,cells=new Float32Array(w*h*4);
 function lum(x,y,z,range,intensity,color){
  let xl=Math.max(0,Math.floor((x+192-range)*.5)),xr=Math.min(223,Math.ceil((x+192+range)*.5)),
      bl=Math.max(0,Math.floor((z+296-range)*.5)),br=Math.min(275,Math.ceil((z+296+range)*.5));
  for(let t=0;t<25;t++){
   let Y=.52+t*1.8,dy=Y-y;
   if(Math.abs(dy)>range)continue;
   let start=224*(t%5)+w*276*Math.floor(t/5);
   for(let j=bl;j<=br;j++)for(let i=xl;i<=xr;i++){
    let len=(i*2-191-x)**2+(j*2-295-z)**2+dy*dy;
    if(len>=range*range)continue;
    let a=intensity*Math.pow(1-len/(range*range),2)/(1.+len);
    let k=4*(start+i+w*j);
    for(let m=0;m<3;m++)cells[k+m]+=color[m]*a;
   }
  }
 }
 const sodium=[1,.535,.197];
 for(let [x,y,z,d] of data.info)lum(x,y-.17,z,12.,d*7.9,sodium);
 for(let j=0;j<data.plants.length;j+=3){
  let [x,z,h,r,kind]=data.plants[j];
  if(kind===2||z<-126||z>58||x>62||x<-66)continue;
  lum(x+.3,h*.36,z-.41,4.5,1.74,[1,.61,.245]);
 }
 for(let [x,z,w,d,f] of data.lights)if(Math.max(w,d)<6.6)lum(x,.34,z,Math.min(5.,Math.max(w,d)+2),f*.63,sodium);
 for(let x=-1.69;x<4.6;x+=1.942)lum(x,1.97,-44.85,7.8,1.52,[.92,.965,1]);
 for(let x=-9;x<7;x+=3.2)lum(x,12.,-42.87,7.,.63,[1,.79,.55]);
 for(let x=10;x<48;x+=3.79)for(let y of [3.37,13.2,24])lum(x,y,-40.52,4.72,.058,[.65,.85,1]);
 let d=new T.DataTexture(cells,w,h,T.RGBAFormat,T.FloatType);d.needsUpdate=true;return d
}
