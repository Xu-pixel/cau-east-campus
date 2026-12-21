fn cutout(p:vec3f,n:vec3f,zone:f32,f:vec4f,st:vec2f,plane:vec4f)->vec4f{
 // Only alpha-cut geometry and mirror views need to kill fragments.
 // Keep the main opaque shader eligible for early depth rejection.
 let k=i32(zone);
 let su=dpdx(st);let sv=dpdy(st);
 if(abs(plane.w)>.0001){
  if(dot(vec4f(p,1.),plane)<.033){discard;}
  let ground=k==4||k==5||k==23||k==26||k==61||k==13||k==27||k==28||
             k==14||k==29||k==0||k==1||k==8||k==67||k==68;
  if(plane.y>.5&&ground&&p.y<.47&&abs(normalize(n).y)>.61){discard;}
 }
 if(k==36){
  let axis2=max(dot(su,su),dot(sv,sv));
  let facing=abs(su.x*sv.y-su.y*sv.x)/max(1.e-12,axis2);
  let narrow=1.-smoothstep(.007,.117,facing);
  let cut=.104+.165/(1.+818.*sqrt(axis2))+.24*narrow;
  if(f.a<cut){discard;}
 }
 return f;
}
