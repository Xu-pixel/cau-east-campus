import {applyWear} from './geometry.mjs';

function canvas(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d',{willReadFrequently:true})}
export function occlusionMap(T,data,wear){
 const w=1792,h=2048,g=canvas(w,h),fx=w/960,fy=h/800;
 // Project a family of nested penumbrae to a ground-space atlas, then add the luminaires.
 g.fillStyle='red';g.fillRect(0,0,w,h);
 // The light and contact-shadow channels must also cover the west
 // frontage and north gate. B/A use the original independent wear grid.
 g.save();g.scale(fx,fy);g.translate(576,344);
 for(let [x,z,a,b,d,s] of data.ao){
  g.fillStyle='rgba(0,0,0,'+(1-Math.pow(1-s,.125))+')';
  for(let i=1;i<=8;i++){let pad=(i/8)**1.85*d;g.fillRect(x-(a*.5+pad),z-(b*.5+pad),a+2*pad,b+2*pad)}
 }
 for(let [x,z,h,r] of data.plants){
  if(x< -576||x>384||z>456||z< -344)continue;
  let gg=g.createRadialGradient(x,z,0,x,z,r*1.42);gg.addColorStop(0,'rgba(0,0,0,.39)');gg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gg;
  g.fillRect(x-r*1.45,z-r*1.45,2.9*r,2.9*r)
 }
 g.globalCompositeOperation='lighter';
 // Bake low-frequency bounce separately from the bright fixture core.
 // A wide, faint pool reaches the lower canopy and the adjacent pavement
 // while the original compact gradients retain the contact shadows.
 for(const [x,y,z,power] of data.info){
  const elevated=y>3;
  const scale=elevated?9.35:3.3;
  const intensity=(elevated?.019:.073)*Math.min(1.2,power);
  const r=scale;
  if(x< -576-r||z< -344-r||x>384+r||z>456+r)continue;
  const halo=g.createRadialGradient(x,z,0,x,z,r);
  halo.addColorStop(0,'rgba(0,255,0,'+intensity+')');
  halo.addColorStop(.46,'rgba(0,255,0,'+intensity*.48+')');
  halo.addColorStop(1,'rgba(0,255,0,0)');
  g.fillStyle=halo;g.fillRect(x-r,z-r,2*r,2*r);
 }
 for(let [x,z,a,b,s] of data.lights){
  g.save();g.translate(x,z);g.scale(a,b);
  let grad=g.createRadialGradient(0,0,0,0,0,.86);
  grad.addColorStop(0,'rgba(0,255,0,'+s+')');grad.addColorStop(.3,'rgba(0,255,0,'+s*.39+')');grad.addColorStop(1,'rgba(0,255,0,0)');
  g.fillStyle=grad;g.fillRect(-1,-1,2,2);g.restore()
 }
 // Keep the pressure values independent of RGB. A normal canvas upload
 // would premultiply the occlusion map by the wear channel.
 g.restore();
 const pixels=g.getImageData(0,0,w,h).data;
 g.canvas.width=g.canvas.height=1;
 applyWear(pixels,wear);
 const t=new T.DataTexture(new Uint8Array(pixels.buffer),w,h);
 t.flipY=false;t.premultiplyAlpha=false;t.generateMipmaps=true;
 t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.needsUpdate=true;
 return t
}
