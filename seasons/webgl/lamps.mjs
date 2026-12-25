import {lampShader} from '../lampLayout.mjs';
// Same light records and blocker depths as lamps.wgsl. No extra sampler.
export const lampsGLSL=lampShader(`
int lampByte(int i){
 return int(round(texelFetch(uCracks,ivec2(i & LAMP_X_MASK,i>>LAMP_SHIFT),0).g*255.));
}
int lampWord(int i){return lampByte(i)*256+lampByte(i+1);}
int lampTriple(int i){return lampWord(i)*256+lampByte(i+2);}
float lampShadow(int record,int side,vec3 delta,float nl){
 int col=lampByte(record+10),row=lampByte(record+11);
 ivec2 origin=ivec2(col*side,textureSize(uCracks,0).y-(row+1)*side);
 vec2 uv=(.5-delta.xz/(4.4*delta.y))*float(side)-.5;
 float limit=delta.y-.061-(1.-nl)*(.114+delta.y*7./float(side));
 float sum=0.;
 for(int j=0;j<2;j++)for(int i=0;i<2;i++){
  ivec2 q=clamp(ivec2(floor(uv))+ivec2(i,j),ivec2(0),ivec2(side-1));
  vec2 w=1.-abs(fract(uv)-vec2(i,j));
  sum+=w.x*w.y*smoothstep(limit-.064,limit+.028,round(texelFetch(uCracks,origin+q,0).g*255.)*.0625);
 }
 return sum;
}
vec3 streetRadiance(vec3 world,vec3 n,vec3 view,vec3 albedo,float rough,float gloss,float ao,float wet){
 ivec2 cell=ivec2(floor(world.xz/LAMP_CELL)) & ivec2(LAMP_MASK);
 int slot=(cell.x+cell.y*LAMP_GRID)*LAMP_BUCKET;
 int count=lampWord(slot);
 if(count==0)return vec3(0.);
 int start=lampTriple(slot+2),side=lampByte(LAMP_SIDE);
 vec3 sum=vec3(0.);
 for(int j=0;j<count;j++){
  int q=LAMP_RECORDS+lampWord(start+2*j)*LAMP_STRIDE;
  vec3 source=vec3(float(lampTriple(q)-8388608)/LAMP_SCALE,
                   float(lampWord(q+6))/LAMP_VERTICAL,
                   float(lampTriple(q+3)-8388608)/LAMP_SCALE);
  vec3 delta=source-world;
  float d2=dot(delta,delta);
  if(delta.y<.075||d2>=LAMP_REACH2)continue;
  vec3 l=delta*inversesqrt(d2);
  float nl=dot(n,l);
  if(nl<=0.||l.y<.43)continue;
  float watt=float(lampByte(q+8))/128.;
  int code=lampByte(q+9);
  vec2 arm=(code>=3?vec2(0.,1.):vec2(1.,0.))*((code==2||code==4)?-1.:1.);
  float lateral=dot(-l.xz,arm);
  float bow=code!=0?1.32+.86*dot(l.xz,l.xz)-.55*l.y*l.y:.71+.66*l.y;
  float beam=code!=0?smoothstep(-.69,.15,lateral):.685;
  float spread=smoothstep(.43,.75,l.y)*bow*(.27+.73*beam);
  float vis=lampShadow(q,side,delta,nl);
  float intensity=(source.y>4.8?28.2:11.8)*spread*watt*(1.-smoothstep(92.,LAMP_REACH2,d2))/(1.6+d2);
  vec3 h=normalize(l+view);
  float nh=clamp(dot(n,h),0.,1.),nv=clamp(dot(n,view),0.,1.),vh=clamp(dot(view,h),0.,1.);
  float a=max(.065,rough*rough),a2=a*a,d=1.+nh*nh*(a2-1.);
  float f=gloss+(1.-gloss)*pow(1.-vh,5.),g=(rough+1.)*(rough+1.)*.125;
  float spec=f*a2/(12.566*d*d*mix(nv,1.,g)*mix(nl,1.,g)+.001);
  vec3 tint=code!=0?vec3(1.,.799,.566):vec3(1.,.69,.403);
  sum+=tint*intensity*(albedo*(.041+nl*vis)*(.39+.61*ao)+min(.92,spec*(.51+wet))*nl*vis);
 }
 return sum;
}
`);
