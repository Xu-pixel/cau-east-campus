// Same light records and blocker depths as lamps.wgsl. No extra sampler.
export const lampsGLSL=`
int lampByte(ivec2 q){return int(round(texelFetch(uCracks,q,0).g*255.));}
float lampCoord(ivec2 q){return float(lampByte(q)*256+lampByte(q+ivec2(1,0)));}
float lampShadow(int id,vec3 delta,float nl){
 int side=(textureSize(uCracks,0).x-162)/12;
 ivec2 origin=ivec2(0,162)+ivec2(id%12,id/12)*side;
 vec2 uv=(.5-delta.xz/(4.4*delta.y))*float(side)-.5;
 float limit=delta.y-.061-(1.-nl)*(.114+delta.y*7./float(side));
 float sum=0.;
 for(int j=0;j<2;j++)for(int i=0;i<2;i++){
  ivec2 q=clamp(ivec2(floor(uv))+ivec2(i,j),ivec2(0),ivec2(side-1));
  vec2 w=1.-abs(fract(uv)-vec2(i,j));
  sum+=w.x*w.y*smoothstep(limit-.064,limit+.028,float(lampByte(origin+q))*.0625);
 }
 return sum;
}
vec3 streetRadiance(vec3 world,vec3 n,vec3 view,vec3 albedo,float rough,float gloss,float ao,float wet){
 ivec2 cell=ivec2(floor((world.xz+vec2(288.,352.))*.25));
 if(any(lessThan(cell,ivec2(0)))||any(greaterThanEqual(cell,ivec2(160)))||world.y>16.)return vec3(0.);
 vec3 sum=vec3(0.);
 for(int slot=0;slot<6;slot++){
  int id=lampByte(ivec2(cell.x*6+slot,cell.y))-1;
  if(id<0)break;
  ivec2 q=ivec2((id%128)*8,160+id/128);
  vec3 source=vec3(lampCoord(q)*.01-288.,lampCoord(q+ivec2(4,0))/4096.,lampCoord(q+ivec2(2,0))*.01-352.);
  vec3 delta=source-world;
  float d2=dot(delta,delta);
  if(delta.y<.075||d2>=225.)continue;
  vec3 l=delta*inversesqrt(d2);
  float nl=dot(n,l);
  if(nl<=0.||l.y<.43)continue;
  float watt=float(lampByte(q+ivec2(6,0)))/128.;
  int code=lampByte(q+ivec2(7,0));
  vec2 arm=(code>=3?vec2(0.,1.):vec2(1.,0.))*((code==2||code==4)?-1.:1.);
  float lateral=dot(-l.xz,arm);
  float bow=code!=0?1.32+.86*dot(l.xz,l.xz)-.55*l.y*l.y:.71+.66*l.y;
  float beam=code!=0?smoothstep(-.69,.15,lateral):.685;
  float spread=smoothstep(.43,.75,l.y)*bow*(.27+.73*beam);
  float vis=lampShadow(id,delta,nl);
  float intensity=(source.y>4.8?28.2:11.8)*spread*watt*(1.-smoothstep(92.,225.,d2))/(1.6+d2);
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
`;
