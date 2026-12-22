import {applyWear} from './geometry.mjs';
import {makeLabels} from "./labels.mjs";
import * as T from 'three/webgpu';
const {sin,cos,PI,max,min,round,floor}=Math;
function canvas(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d',{willReadFrequently:true})}
export function occlusionMap(data,wear){
 const w=1792,h=2048,g=canvas(w,h),fx=w/448,fy=h/552;
 // Project a family of nested penumbrae to a ground-space atlas, then add the luminaires.
 g.fillStyle='red';g.fillRect(0,0,w,h);
 // R and G share the longer south projection. B/A keep the wear grid.
 g.save();g.scale(1,552/752);
 for(let [x,z,a,b,d,s] of data.ao){
  let X=(x+192)*fx,Y=(z+296)*fy;
  g.fillStyle='rgba(0,0,0,'+(1-Math.pow(1-s,.125))+')';
  for(let i=1;i<=8;i++){let pad=(i/8)**1.85*d;g.fillRect(X-(a*.5+pad)*fx,Y-(b*.5+pad)*fy,(a+2*pad)*fx,(b+2*pad)*fy)}
 }
 for(let [x,z,h,r] of data.plants){
  if(x<-192||x>256||z>456||z< -296)continue;
  let X=(x+192)*fx,Y=(z+296)*fy;
  let gg=g.createRadialGradient(X,Y,0,X,Y,r*fx*1.42);gg.addColorStop(0,'rgba(0,0,0,.39)');gg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gg;
  g.fillRect(X-r*fx*1.45,Y-r*fx*1.45,2.9*r*fx,2.9*r*fx)
 }
 g.globalCompositeOperation='lighter';
 // Bake low-frequency bounce separately from the bright fixture core.
 // A wide, faint pool reaches the lower canopy and the adjacent pavement
 // while the original compact gradients retain the contact shadows.
 for(const [x,y,z,power] of data.info){
  const elevated=y>3;
  const scale=elevated?9.35:3.3;
  const intensity=(elevated?.019:.073)*Math.min(1.2,power);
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
 applyWear(pixels,wear);
 const t=new T.DataTexture(new Uint8Array(pixels.buffer),w,h);
 t.flipY=false;t.premultiplyAlpha=false;t.generateMipmaps=true;
 t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.needsUpdate=true;
 return t
}
export const textSigns=data=>makeLabels(T,data);
