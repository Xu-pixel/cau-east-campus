
// Index entries point at variable-length lists of 16-bit light IDs. Read
// integer coordinates at mip zero so filtering cannot blend IDs or depths.
fn lampByte(atlas:texture_2d<f32>,i:i32)->i32{
 let q=vec2i(i & LAMP_X_MASK,i >> u32(LAMP_SHIFT));
 return i32(round(textureLoad(atlas,q,0).g*255.));
}
fn lampWord(atlas:texture_2d<f32>,i:i32)->i32{
 return lampByte(atlas,i)*256+lampByte(atlas,i+1);
}
fn lampTriple(atlas:texture_2d<f32>,i:i32)->i32{
 return lampWord(atlas,i)*256+lampByte(atlas,i+2);
}
fn lampShadow(atlas:texture_2d<f32>,q:i32,side:i32,toLight:vec3f,nl:f32)->f32{
 let col=lampByte(atlas,q+10);
 let row=lampByte(atlas,q+11);
 let origin=vec2i(col*side,i32(textureDimensions(atlas).y)-(row+1)*side);
 let uv=(.5-toLight.xz/(4.4*toLight.y))*f32(side)-.5;
 let first=vec2i(floor(uv));
 let w=fract(uv);
 let limit=toLight.y-.061-(1.-nl)*(.114+toLight.y*7./f32(side));
 var result=0.;
 // A tent reconstruction in projected space keeps sub-texel motion continuous.
 for(var j=0;j<2;j++){
  for(var i=0;i<2;i++){
   let texel=origin+clamp(first+vec2i(i,j),vec2i(0),vec2i(side-1));
   let depth=round(textureLoad(atlas,texel,0).g*255.)*.0625;
   let wt=1.-abs(w-vec2f(f32(i),f32(j)));
   result+=wt.x*wt.y*smoothstep(limit-.064,limit+.028,depth);
  }
 }
 return result;
}
fn streetRadiance(atlas:texture_2d<f32>,p:vec3f,n:vec3f,view:vec3f,albedo:vec3f,
                  rough:f32,gloss:f32,ao:f32,wet:f32)->vec3f{
 let cell=vec2i(floor(p.xz/LAMP_CELL)) & vec2i(LAMP_MASK);
 let slot=(cell.x+cell.y*LAMP_GRID)*LAMP_BUCKET;
 let count=lampWord(atlas,slot);
 if(count==0){return vec3f(0.);}
 let start=lampTriple(atlas,slot+2);
 let side=lampByte(atlas,LAMP_SIDE);
 var sum=vec3f(0.);
 for(var j=0;j<count;j++){
  let q=LAMP_RECORDS+lampWord(atlas,start+2*j)*LAMP_STRIDE;
  let source=vec3f(f32(lampTriple(atlas,q)-8388608)/LAMP_SCALE,
                   f32(lampWord(atlas,q+6))/LAMP_VERTICAL,
                   f32(lampTriple(atlas,q+3)-8388608)/LAMP_SCALE);
  let delta=source-p;
  let d2=dot(delta,delta);
  if(delta.y<.075||d2>=LAMP_REACH2){continue;}
  let l=delta*inverseSqrt(d2);
  let nl=dot(n,l);
  if(nl<=0.||l.y<.43){continue;}
  let watt=f32(lampByte(atlas,q+8))/128.;
  let code=lampByte(atlas,q+9);
  let arm=select(vec2f(1.,0.),vec2f(0.,1.),code>=3)*select(1.,-1.,code==2||code==4);
  // Street heads throw farther along the road, with a cut-off behind the
  // bracket. The garden lanterns have a symmetric reflector.
  let lateral=dot(-l.xz,arm);
  let footprint=dot(l.xz,l.xz);
  let bow=select(.71+.66*l.y,1.32+.86*footprint-.55*l.y*l.y,code!=0);
  let beam=select(.685,smoothstep(-.69,.15,lateral),code!=0);
  let spread=smoothstep(.43,.75,l.y)*bow*(.27+.73*beam);
  let visibility=lampShadow(atlas,q,side,delta,nl);
  let attenuation=spread*watt*(1.-smoothstep(92.,LAMP_REACH2,d2))/(1.6+d2);
  let intensity=select(11.8,28.2,source.y>4.8)*attenuation;
  let h=normalize(l+view);
  let nh=clamp(dot(n,h),0.,1.);
  let nv=clamp(dot(n,view),.0,1.);
  let vh=clamp(dot(view,h),0.,1.);
  let a=max(.065,rough*rough);
  let a2=a*a;
  let d=1.+nh*nh*(a2-1.);
  let f=gloss+(1.-gloss)*pow(1.-vh,5.);
  let g=(rough+1.)*(rough+1.)*.125;
  let spec=f*a2/(12.566*d*d*mix(nv,1.,g)*mix(nl,1.,g)+.001);
  let tint=select(vec3f(1.,.69,.403),vec3f(1.,.799,.566),code!=0);
  let diffuse=albedo*(.041+nl*visibility)*(.39+.61*ao);
  sum+=tint*intensity*(diffuse+min(.92,spec*(.51+wet))*nl*visibility);
 }
 return sum;
}
