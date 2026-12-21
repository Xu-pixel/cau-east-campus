// Same layer pairs and continuous UV as lighting.wgsl. Apply broad relief
// only once to draped trunks. Shadow, mirror and main passes then share the
// silhouette. Fine scales and creases are evaluated in the fragment shader.
export function displaceBark(b,K,image){
 if(!image||!b.name.startsWith('14 树木/枝干_'))return;
 const {width:w,data}=image,mask=w-1;
 const {position:p,normal:n,color,uv}=b;
 const H=(i,x,y)=>data[i+4*((x&mask)+(y&mask)*w)];
 for(let j=0;j<uv.length;j+=2){
  if(uv[j+1]<128)continue;
  const key=color[2*j+3];
  const layer=key===K.bark?0:key===K.pineBark?2:key===K.plane?4:key===K.furrow?6:-1;
  if(layer<0)continue;
  const i=layer*w*w*4,k=j*3/2;
  const x=p[k],y=p[k+1],z=p[k+2];
  const s=((uv[j]%255)/255+x*.137-z*.079)*w-.5;
  const t=(-y*.937+x*.113-z*.207)*w-.5;
  const a=Math.floor(s),b0=Math.floor(t),u=s-a,v=t-b0;
  const level=(H(i,a,b0)*(1-u)+H(i,a+1,b0)*u)*(1-v)+(H(i,a,b0+1)*(1-u)+H(i,a+1,b0+1)*u)*v;
  const depth=(level/255-.5)*(key===K.plane?.012:.026)/127;
  p[k]+=depth*n[k];p[k+1]+=depth*n[k+1];p[k+2]+=depth*n[k+2]
 }
}
