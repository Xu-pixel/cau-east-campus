import {coverRandom} from './groundCoverIndex.mjs';

// Two reusable, opaque silhouettes. Folded leaf panels and bent tapered
// blades keep their thickness in side views. No texture, alpha test or quad.
export function coverShape(T,leaf){
 const positions=[],tone=[],triangles=[];
 const rand=coverRandom(leaf?0x65715d43:0x93362917),tau=2*Math.PI;
 function point(x,y,z,l,green=0,gold=0){
  positions.push(x,y,z);tone.push(l,green,gold);return positions.length/3-1
 }
 if(leaf){
  for(let j=0;j<7;j++){
   const phi=j*2.399963+rand()*.91,reach=.019+(.082+.049*rand())*Math.sqrt(j/6);
   const x=Math.cos(phi)*reach,z=Math.sin(phi)*reach;
   const a=tau*rand(),u=Math.cos(a),v=Math.sin(a),y=.003+.009*rand();
   const w=.012+.021*rand(),d=.029+.031*rand(),curl=.012+.019*rand(),shade=.39+.81*rand(),gold=.55*rand();
   const tip=(s,t,h,b)=>point(x+s*d*u-t*w*v,y+h*curl,z+s*d*v+t*w*u,b*shade,0,gold);
   const start=tip(-1,0,.12,.51),mid=tip(-.1,0,.06,.54),end=tip(1,0,.76,1.12);
   const stem=tip(-1.44,.05,.1,.45),knob=tip(-.89,.1,.16,.52);
   triangles.push(start,stem,knob);
   // Irregular fan tips and a low fold line between the two lobes.
   for(const side of [-1,1]){
    const l=tip(j%3?-.37:.21,.82*side,.7+rand()*.5,.87);
    const r=tip(j%3?.29:.90,side,.24+rand()*.59,side<0?1:.78);
    const tiplet=tip(j%3?.73:.94,(j%3?.47:.56)*side,.68,1.07);
    triangles.push(start,l,mid,mid,l,r,mid,r,tiplet,mid,tiplet,end)
   }
  }
 }else{
  const lean=rand()*tau,breezeX=Math.cos(lean)*.022,breezeZ=Math.sin(lean)*.022;
  for(let j=0;j<24;j++){
   const phi=j*2.399963+.72*rand(),u=Math.cos(phi),v=Math.sin(phi);
   const rho=.007+.059*Math.sqrt(j/24),x=u*rho,z=v*rho;
   const low=j%3===0,seed=!low&&j<5;
   const rise=seed?.202+.092*rand():low?.061+.062*rand():.092+.093*rand();
   const bend=seed?.026+.055*rand():.035+.039*rand(),width=seed?.0026:low?.010:.0038+.002*rand();
   const shade=.57+.51*rand(),green=low&&j%9===0?.6:0;
   const blade=(s,t,h,b,g=0)=>point(x+u*s*bend-v*t*width+breezeX*s,h*rise,z+v*s*bend+u*t*width+breezeZ*s,shade*b,green,g);
   const a=blade(0,-.58,-.02,.21),b=blade(0,.58,-.02,.32);
   const c=blade(.28,-1,low?.84:.73,.67),d=blade(.28,1,low?.8:.68,.96);
   const e=blade(.98,0,low?.34:1,1.21);
   triangles.push(a,b,c,b,c,d,c,d,e);
   if(seed){
    // Slender dry awns alternate on the windward and lee sides.
    const tip=blade(1.22,.09,1.08,1.54,1),l=blade(.94,-1.37,.98,1.32,1),r=blade(.91,1.4,.96,1.14,1);
    const q=blade(.72,0,.91,.86,.57);
    triangles.push(l,r,tip,q,l,r);
    for(const i of [-1,1]){
     const f=blade(.95,i*2.96,1.02,1.35,1),b=blade(.79,i*1.4,.95,1,.7);
     triangles.push(q,b,f)
    }
   }
  }
 }
 const g=new T.InstancedBufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 g.setAttribute('bladeTone',new T.Float32BufferAttribute(tone,3));
 g.setIndex(triangles);
 return g
}

// The camera does all distance fading on the GPU. Near roots stay fixed
// and the far tips contract into the soil before their records are evicted.
const vertex=`
in vec3 bladeTone;
in vec4 socket,orientation,colourReach;
out vec3 pigment;
out float eye;
void main(){
 vec3 d=socket.xyz-cameraPosition;
 float fade=1.-smoothstep(.58,1.,dot(d,d)*colourReach.w);
 vec2 p=mat2(orientation.xy,vec2(-orientation.y,orientation.x))*position.xz;
 vec3 root=socket.xyz+vec3(p.x,position.y*(1.+.32*orientation.y)+dot(p,orientation.zw),p.y)*(socket.w*fade);
 vec3 base=colourReach.rgb*bladeTone.x;
 pigment=base*mix(vec3(1.),vec3(.38,1.11,.54),bladeTone.y)*mix(vec3(1.),vec3(1.65,1.58,.83),bladeTone.z);
 vec4 q=viewMatrix*vec4(root,1.);
 eye=-q.z;gl_Position=projectionMatrix*q;
}
`;
const fragment=`
in vec3 pigment;
in float eye;
layout(location=0)out vec4 pixel;
layout(location=1)out vec4 gbuffer;
void main(){
 pixel=vec4(pigment,log(.0001+dot(pigment,vec3(.2126,.7152,.0722))));
 gbuffer=vec4(mat3(viewMatrix)*vec3(0.,1.,0.),eye);
}
`;
export function coverMaterial({T,N,cam}){
 let m;
 if(N&&cam.reversedDepth){
  const {attribute,cameraPosition,positionLocal,positionWorld,vec2,vec3,vec4,varying}=N;
  const root=attribute('socket','vec4'),axis=attribute('orientation','vec4');
  const shade=attribute('bladeTone','vec3'),colour=attribute('colourReach','vec4');
  m=new T.NodeMaterial();m.depthFunc=T.GreaterEqualDepth;
  m.positionNode=N.Fn(()=>{
   const d=root.xyz.sub(cameraPosition);
   const fade=N.float(1).sub(N.smoothstep(.58,1,d.dot(d).mul(colour.w)));
   const p=axis.xy.mul(positionLocal.x).add(vec2(axis.y.negate(),axis.x).mul(positionLocal.z));
   return root.xyz.add(vec3(p.x,positionLocal.y.mul(axis.y.mul(.32).add(1)).add(p.dot(axis.zw)),p.y).mul(root.w.mul(fade)))
  })();
  const c=varying(colour.rgb.mul(shade.x)
   .mul(N.mix(vec3(1),vec3(.38,1.11,.54),shade.y))
   .mul(N.mix(vec3(1),vec3(1.65,1.58,.83),shade.z)));
  m.fragmentNode=vec4(c,cameraPosition.sub(positionWorld).length())
 }else m=new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:vertex,fragmentShader:fragment});
 m.side=T.DoubleSide;m.toneMapped=false;
 return m
}
