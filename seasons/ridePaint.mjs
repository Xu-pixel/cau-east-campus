import {shield,wordmark} from './cauMarks.mjs';
import {roundedBox} from './roundedBox.mjs';

// The same atlas and material channels feed WebGL's two outputs and the
// reverse-Z WebGPU camera. Small graphics are redrawn from school marks
// and type, with no rider IDs, payment codes or external image files.
export const art={
 banner:[76,8,938,86],school:[12,106,1000,146],birthday:[12,266,1000,146],
 hello:[12,430,724,95],chain:[12,542,691,108],plate:[12,668,431,124],
 bag:[12,818,421,150],card:[779,430,226,415],button:[512,678,196,196],
 number:[512,900,493,101]
};
function stationery(T){
 if(!globalThis.document){
  const tex=new T.DataTexture(new Uint8Array([255,255,255,255]),1,1);
  tex.needsUpdate=true;return tex
 }
 const canvas=document.createElement('canvas');canvas.width=canvas.height=1024;
 const g=canvas.getContext('2d');
 const seal=new Path2D(shield),calligraphy=new Path2D(wordmark);
 const brush=(shape,x,y,s,t,color)=>{
  g.save();g.translate(x,y);g.scale(s,t);
  g.fillStyle=color;g.fill(shape);g.restore()
 };
 const card=(name,bg,paint)=>{
  const [x,y,w,h]=art[name];g.save();g.translate(x,y);
  g.fillStyle=bg;g.fillRect(-5,-5,w+10,h+10);paint(w,h);g.restore()
 };
 const text=(value,x,y,size,color,weight=700,maxWidth=999)=>{
  g.font=weight+' '+size+'px "Microsoft YaHei", "Noto Sans SC", sans-serif';
  g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';
  g.fillText(value,x,y,maxWidth)
 };
 const green='#006744',pink='#f9bfda',cream='#fffdfb',rose='#984764';
 const rounded=(x,y,w,h,r,c)=>{
  g.fillStyle=c;g.beginPath();roundedBox(g,x,y,w,h,r);g.fill()
 };
 g.fillStyle='#fff';g.fillRect(0,0,1024,1024);
 card('banner',pink,(w,h)=>{
  rounded(4,3,w-8,h-6,13,'#83212a');
  text('热烈庆祝中国农业大学建校120周年',w/2,46,43,'#f9d397',700,w-28)
 });
 for(const name of ['school','birthday'])card(name,pink,(w,h)=>{
  rounded(68,1,w-75,h-2,70,cream);
  for(let i=0;i<3;i++){
   const x=27+i*39,y=i===1?104:45;
   g.beginPath();g.fillStyle=cream;g.arc(x,y,22,0,Math.PI*2);g.fill();
   g.fillStyle='#e9adc4';
   for(let j=0;j<5;j++){g.beginPath();g.arc(x+13*Math.cos(j*1.26),y+13*Math.sin(j*1.26),3.5,0,Math.PI*2);g.fill()}
  }
  if(name==='school'){
   brush(seal,234,20,.0104,.0104,green);
   brush(calligraphy,348,19,.043,.032,green);
   text('CHINA AGRICULTURAL UNIVERSITY',562,110,23,green,700,432)
  }else{
   text('120',352,76,124,'#af3347',800);
   g.fillStyle='#b27050';g.fillRect(490,26,3,96);
   brush(calligraphy,525,22,.036,.027,'#a0354d');
   text('1905  ·  2025',696,107,25,'#a0354d',700)
  }
 });
 card('hello',pink,()=>{
  text('HELLO',170,52,89,'#692b49',900);
  text('CAMPUS',506,52,84,rose,600)
 });
 card('chain',cream,()=>{
  for(let k=0;k<3;k++){
   g.strokeStyle='#6e4055';g.lineWidth=3;
   for(let i=0;i<3;i++){
    const x=285+94*i+k*31,y=20+k*35;
    g.beginPath();g.arc(x,y,10,0,Math.PI*2);g.stroke();
    g.beginPath();g.moveTo(x+12,y);g.lineTo(x+82,y);g.stroke();
    for(let n=0;n<5;n++){g.beginPath();g.arc(x+10*Math.sin(n*1.26),y+10*Math.cos(n*1.26),3.8,0,Math.PI*2);g.stroke()}
   }
  }
  text('HAPPY  SHARE',127,55,27,'#674251',800)
 });
 card('plate','#173c3b',(w,h)=>{
  rounded(4,4,w-8,h-8,13,'#adf3db');rounded(10,10,w-20,h-20,8,'#255452');
  text('CAU  ·  120',w*.5,66,76,'#f6fffd',800,w-45)
 });
 card('bag','#efddbb',(w,h)=>{
  brush(seal,27,20,.0088,.0108,green);
  text('CAU',248,56,78,green,800);
  text('CAMPUS   1905',249,114,22,green,700)
 });
 card('card','#ecf4ff',(w,h)=>{
  g.fillStyle='#94bce4';g.fillRect(0,0,w,163);
  g.fillStyle='#375e94';g.fillRect(0,0,w,51);
  text('HELLO   CAMPUS',w*.5,29,21,'#fff');
  text('农大纪念单车',w*.5,94,26,'#173a68');
  text('校园骑行',w*.5,131,19,'#fff');
  brush(seal,54,184,.014,.0147,'#315d86');
  text('1905   –   2025',w*.5,376,22,'#245381')
 });
 card('button','#504854',(w,h)=>{
  rounded(6,6,w-12,h-12,21,cream);rounded(18,18,w-36,h-36,17,'#406aa4');
  text('120',w/2,h/2+3,79,cream,800)
 });
 card('number',pink,(w,h)=>text('CAU    120',w/2,h/2+2,78,'#9a3b53',800));
 const texture=new T.CanvasTexture(canvas);texture.flipY=false;texture.anisotropy=4;
 return texture
}

const vertex=String.raw`
in vec4 paint;
out vec4 coat;
out vec3 worldPoint,worldN;
out vec2 ink;
void main(){
 mat4 m=modelMatrix;
 #ifdef USE_INSTANCING
  m*=instanceMatrix;
 #endif
 vec4 p=m*vec4(position,1.);
 worldPoint=p.xyz;
 worldN=mat3(m)*normal;
 ink=uv; coat=paint;
 gl_Position=projectionMatrix*viewMatrix*p;
}
`;
const fragment=String.raw`
in vec4 coat;
in vec3 worldPoint,worldN;
in vec2 ink;
uniform sampler2D sheet;
uniform vec3 sun;
uniform float evening,brake;
layout(location=0)out vec4 pixel;
layout(location=1)out vec4 gbuffer;
void main(){
 #ifdef GROUND
 pixel=vec4(.006,.007,.010,-coat.w);
 gbuffer=vec4(0.);
 #else
 vec3 albedo=coat.rgb*pow(texture(sheet,ink).rgb,vec3(2.18));
 vec3 n=normalize(worldN),v=normalize(cameraPosition-worldPoint);
 vec3 h=normalize(v+sun);
 float ndl=max(dot(n,sun),0.),fresnel=pow(max(0.,1.-abs(dot(n,v))),3.);
 float gloss=clamp(coat.w,0.,1.),reflection=pow(max(0.,dot(n,h)),42.);
 float lamp=step(1.5,coat.w),tail=step(2.5,coat.w);
 vec3 ambient=mix(vec3(.52,.59,.67),vec3(.16,.163,.19),evening);
 vec3 direct=mix(vec3(1.06,.94,.78),vec3(.21,.14,.078),evening);
 vec3 c=albedo*(ambient*(.79+.29*n.y)+direct*ndl);
 c+=gloss*(direct*reflection*.84+ambient*(.23*fresnel+.056*max(n.y,0.)));
 c+=albedo*lamp*(.63+evening*2.15+tail*brake*5.);
 pixel=vec4(c,log(.0001+dot(c,vec3(.2126,.7152,.0722))));
 gbuffer=vec4(mat3(viewMatrix)*n,length(worldPoint-cameraPosition));
 #endif
}
`;
export function ridePaint({T,N,cam,rideLights}){
 const sheet=stationery(T);
 const gpu=!!N&&!!cam.reversedDepth;
 const sun=rideLights?.sun??(gpu?N.uniform(new T.Vector3(-.68,.64,.36)):{value:new T.Vector3(-.68,.64,.36)});
 const val=()=>gpu?N.uniform(0):{value:0},evening=val(),brake=val();
 function surface(shadow){
  let m;
  if(gpu){
   m=new T.NodeMaterial();
   m.depthFunc=T.GreaterEqualDepth;
   m.fragmentNode=N.Fn(()=>{
    const {vec3,vec4,attribute,positionWorld,cameraPosition,normalWorld}=N;
    const c=attribute('paint','vec4');
    if(shadow)return vec4(.006,.007,.010,c.w.negate());
    const base=c.rgb.mul(N.texture(sheet).rgb.pow(2.18));
    const n=normalWorld.normalize(),eye=cameraPosition.sub(positionWorld);
    const view=eye.normalize(),h=view.add(sun).normalize();
    const gloss=c.w.clamp(0,1),shine=N.max(n.dot(h),0).pow(42);
    const edge=N.max(N.float(1).sub(n.dot(view).abs()),0).pow(3);
    const ambient=N.mix(vec3(.52,.59,.67),vec3(.16,.163,.19),evening);
    const direct=N.mix(vec3(1.06,.94,.78),vec3(.21,.14,.078),evening);
    const diffuse=ambient.mul(n.y.mul(.29).add(.79)).add(direct.mul(N.max(n.dot(sun),0)));
    const shineLight=direct.mul(shine.mul(.84)).add(ambient.mul(edge.mul(.23).add(N.max(n.y,0).mul(.056))));
    const lit=N.step(1.5,c.w).mul(evening.mul(2.15).add(.63).add(N.step(2.5,c.w).mul(brake).mul(5)));
    return vec4(base.mul(diffuse.add(lit)).add(shineLight.mul(gloss)),eye.length())
   })()
  }else{
   m=new T.ShaderMaterial({
    glslVersion:T.GLSL3,vertexShader:vertex,fragmentShader:fragment,
    uniforms:{sheet:{value:sheet},sun,evening,brake},defines:shadow?{GROUND:1}:{}
   })
  }
  m.toneMapped=false;m.side=T.DoubleSide;
  if(shadow){
   m.depthWrite=false;m.transparent=true;m.forceSinglePass=true;m.blending=T.CustomBlending;
   m.blendSrc=T.SrcAlphaFactor;m.blendDst=T.OneMinusSrcAlphaFactor;
   m.blendSrcAlpha=T.ZeroFactor;m.blendDstAlpha=T.OneFactor
  }
  return m
 }
 return {body:surface(false),shadow:surface(true),evening,brake,sheet}
}
