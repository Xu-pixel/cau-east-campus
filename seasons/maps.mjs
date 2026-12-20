import * as T from 'three/webgpu';
const {sin,cos,PI,max,min,round,floor}=Math;
function canvas(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d',{willReadFrequently:true})}
export function occlusionMap(data,use){
 const w=3584,h=4096,g=canvas(w,h),fx=w/448,fy=h/552;
 // Project a family of nested penumbrae to a ground-space atlas, then add the luminaires.
 g.fillStyle='red';g.fillRect(0,0,w,h);
 for(let [x,z,a,b,d,s] of data.ao){
  let X=(x+192)*fx,Y=(z+296)*fy;
  g.fillStyle='rgba(0,0,0,'+(1-Math.pow(1-s,.125))+')';
  for(let i=1;i<=8;i++){let pad=(i/8)**1.85*d;g.fillRect(X-(a*.5+pad)*fx,Y-(b*.5+pad)*fy,(a+2*pad)*fx,(b+2*pad)*fy)}
 }
 for(let [x,z,h,r] of data.plants){
  if(x<-192||x>256||z>256||z< -296)continue;
  let X=(x+192)*fx,Y=(z+296)*fy;
  let gg=g.createRadialGradient(X,Y,0,X,Y,r*fx*1.42);gg.addColorStop(0,'rgba(0,0,0,.39)');gg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gg;
  g.fillRect(X-r*fx*1.45,Y-r*fx*1.45,2.9*r*fx,2.9*r*fx)
 }
 // Red occlusion keeps the original projection. Soft lamps (green) span
 // -296 to +456 m, including the southern courts and gate on the same atlas.
 g.save();
 g.globalCompositeOperation='lighter';
 g.scale(1,552/752);
 // Bake low-frequency bounce separately from the bright fixture core.
 // A wide, faint pool reaches the lower canopy and the adjacent pavement
 // while the original compact gradients retain the contact shadows.
 for(const [x,y,z,power] of data.info){
  const elevated=y>3;
  const scale=elevated?9.35:3.3;
  const intensity=(elevated?.076:.094)*Math.min(1.2,power);
  const px=(x+192)*fx,py=(z+296)*fy;
  const r=scale*fx;
  if(px< -r||py< -r||px>w+r||py>752*fy+r)continue;
  const halo=g.createRadialGradient(px,py,0,px,py,r);
  halo.addColorStop(0,'rgba(0,255,0,'+intensity+')');
  halo.addColorStop(.46,'rgba(0,255,0,'+intensity*.48+')');
  halo.addColorStop(1,'rgba(0,255,0,0)');
  g.fillStyle=halo;g.fillRect(px-r,py-r,2*r,2*r);
 }
 for(let [x,z,a,b,s] of data.lights){
  g.save();g.translate((x+192)*fx,(z+296)*fy);g.scale(a*fx,b*fy);
  let grad=g.createRadialGradient(0,0,0,0,0,.86);
  grad.addColorStop(0,'rgba(0,255,0,'+s+')');grad.addColorStop(.3,'rgba(0,255,0,'+s*.39+')');grad.addColorStop(1,'rgba(0,255,0,0)');
  g.fillStyle=grad;g.fillRect(-1,-1,2,2);g.restore()
 }
 // Keep the pressure values independent of RGB. A normal canvas upload
 // would premultiply the occlusion map by the wear channel.
 g.restore();
 const pixels=g.getImageData(0,0,w,h).data;
 g.canvas.width=g.canvas.height=1;
 use.bake(data,pixels,w,h);
 const t=new T.DataTexture(new Uint8Array(pixels.buffer),w,h);
 t.flipY=false;t.premultiplyAlpha=false;t.generateMipmaps=true;
 t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.needsUpdate=true;
 return t
}
export function textSigns(data){
 let g=canvas(2048,4096),geometry=new T.BufferGeometry(),pts=[],uv=[],ink=[],ind=[],row=0,col=0;
 for(let {text,x,y,z,w,h,dir,color,style} of data.signs){
  let dw=min(950,max(128,round(118*w))),dh=120;
  if(col+dw+12>2048){row+=dh+8;col=0}
  if(row+dh>4096)throw Error('标识图集空间不足');
  g.save();g.fillStyle=color;g.textBaseline='middle';g.textAlign='center';
  g.font=(style==='serif'?'bold 99px KaiTi,SimSun,serif':'400 92px "Microsoft YaHei",sans-serif');
  if(style==='strong'||style==='lit')g.font='bold 96px "Microsoft YaHei",sans-serif';
  g.translate(col+dw/2,row+dh/2+3);
  g.scale((dw*.95)/g.measureText(text).width,1);
  g.fillText(text,0,0);g.restore();
  let p=new T.Vector3(x,y,z),a=new T.Vector3(w/2,0,0),b=new T.Vector3(0,h/2,0);
  if(dir==='e')a.set(0,0,-w/2);
  if(dir==='n')a.set(-w/2,0,0);
  if(dir==='w')a.set(0,0,w/2);
  if(dir==='westDown'){a.set(0,-w/2,0);b.set(0,0,h/2)}
  if(dir==='vertical'){a.set(0,-w/2,0);b.set(0,0,-h/2)}
  if(dir==='ground')b.set(0,0,-h/2);
  if(dir==='floor'){a.set(0,0,w/2);b.set(h/2,0,0)}
  let k=pts.length/3;
  for(let [i,j] of [[0,0],[1,0],[1,1],[0,1]]){
   pts.push(...p.clone().addScaledVector(a,i*2-1).addScaledVector(b,j*2-1).toArray());
   ink.push(style==='lit'?1:0);
   uv.push((col+i*dw)/2048,1-(row+(1-j)*dh)/4096);
  }
  ind.push(k,k+1,k+2,k,k+2,k+3);col+=dw+10;
 }
 geometry.setAttribute('position',new T.Float32BufferAttribute(pts,3));geometry.setIndex(ind);
 geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geometry.setAttribute('shine',new T.Float32BufferAttribute(ink,1));
 const atlas=new T.CanvasTexture(g.canvas);atlas.anisotropy=8;
 return {geometry,atlas}
}
