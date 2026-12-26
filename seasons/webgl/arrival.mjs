import {winterPlantDepthGLSL} from '../../grade/winterBotany.mjs';
import {surfaceGLSL} from '../../grade/surface.mjs';
import {sunFilter,mainHallWash,directAndBounce,hazeAndOutput,fieldPhotos,leafColour,fragmentOutputs} from './sharedLight.mjs';
import {lookupIndirect} from './irradiance.mjs';
import {lampsGLSL} from './lamps.mjs';

// Keep the full geometry, alpha masks, real solar maps, labels and measured
// night lights. Recessed room tracing, high-order material detail and planar
// captures can be deferred until the driver has finished linking.
export const arrivalFrag=`
in vec3 p,vN;in vec2 vUv;in vec4 vTint;
in float eye;
uniform samplerCube uSky;
uniform sampler2D uGround,uShadow,uWideShadow,uLeaves,uCracks;
uniform sampler2D uField;
uniform float uMode,uSeason;
uniform bool uFast,uWinter;
uniform vec3 uSun,uSurveyKey;
uniform mat4 uSunVP,uWideVP;
uniform int uPass;
${fragmentOutputs}
${surfaceGLSL}
${winterPlantDepthGLSL}
${sunFilter}
${lookupIndirect}
${lampsGLSL}
void main(){
 int k=int(vTint.a+.1);
 bool evening=uMode>.5&&uMode<1.5,clay=uMode>1.5;
 int fieldId=k;
 bool foliage=k==9||k==50||k==65||k==66,flowering=k==50&&uSeason==5.,needles=k==65;
 if(foliage)k=9;
 bool ground=k==4||k==5||k==14||k==23||k==26||(k>=27&&k<=29);
 bool pane=k==32||k==2||k==12||k==21||k==15||k==24||k==25||k==51||k==71||k==72;
 vec3 ng=normalize(vN),V=normalize(cameraPosition-p),a=vTint.rgb/255.;
 if(!gl_FrontFacing&&!foliage)ng=-ng;
 vec3 n=ng;
 float dist=length(cameraPosition-p),ao=1.,materialAO=1.;
 float axis=abs(n.x)>abs(n.z)?p.z:p.x;
 vec2 wall=vec2(axis,p.y);
 vec2 coord=abs(n.y)>.61?p.xz:wall;
 vec2 dx=dFdx(coord),dy=dFdy(coord),du=dFdx(vUv),dv=dFdy(vUv);
 winterPlantDepth(k,vUv);
 if(k==94&&length(fract(vUv*vec2(16.,9.))-.5)<.226)discard;
 if(k==98&&min(abs(fract((p.x+p.z+p.y)*9.)-.5),abs(fract((p.x+p.z-p.y)*9.)-.5))>.032)discard;
 ${leafColour}
 float rough=.77,wet=0.;
 if(clay)a=pane?vec3(.555,.597,.619):vec3(.75,.736,.723);
 if(ground||((k==16||k==35)&&vUv.y>.5)||dist<(uFast?56.:105.))
  campusSurface(p,ng,k,uMode,a,n,rough,wet);
 ${fieldPhotos}
 if(uSeason==6.&&n.y>.65)a=mix(a,vec3(.85,.88,.91),k==14?.34:.73);
 ${directAndBounce}
 if(!clay){
  vec3 emit=vec3(0.);
  vec3 reflection=textureLod(uSky,reflect(-V,n),2.4).rgb;
  if(k==17&&abs(n.y)<.42){
   vec2 d=abs(fract(wall/vec2(3.31,3.1))-.5);
   if(d.x<.334&&d.y<.312&&min(d.x,d.y)>.011)pane=true;
  }
  if(uWinter&&uSeason==1.)c*=vec3(.488,.502,.559);
  if(pane){
   float hash=fract(dot(floor(wall*vec2(.3,.32)),vec2(.781,.344)));
   bool lit=k==21||k==72||(k==17&&hash>.84);
   c=mix(c,reflection*vec3(.11,.165,.217),.64);
   if(evening&&lit)emit+=vec3(.61,.52,.39)*(.47+.55*hash);
   // Keep some study rooms lit in the light material path too. Use
   // transmittance already present on the glass, with no extra texture.
   if(evening&&k==12&&p.y>3.68&&hash>.707){
    emit+=mix(vec3(.536,.687,.829),vec3(.894,.626,.37),step(.825,hash))*(.41+.35*hash);
   }
  }
  ${mainHallWash}
  c+=emit;
  if(k==10)c+=min(reflection,vec3(1.))*.11;
  if(k==13)c=mix(c,reflection,.62);
  if(evening&&k!=11&&k!=22&&uSeason!=5.)
   c+=streetRadiance(p,n,V,pane?min(lin,vec3(.088)):lin,rough,k==10?.135:.035,ao,wet);
  if(k==92)c+=a*a*vec3(5.85,1.53,.818)*.72;
  if(evening&&(k==11||k==19||k==22||k==30||k==55))
   c+=k==22?vec3(5.1,4.05,2.57):vec3(2.72,2.36,1.62);
 }
 ${hazeAndOutput}
}
`;
