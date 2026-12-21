// Both sculptures are static indexed meshes in site metres. Keep their
// smooth normals across section seams and use the regular quads for export.
import {DX,DZ} from './survey.mjs';
const {min,max,hypot}=Math;
const clamp=x=>max(0,min(1,x));
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit=v=>{const d=hypot(...v)||1;return v.map(c=>c/d)};
export function spline(points,t){
 const u=clamp(t)*(points.length-1),j=min(points.length-2,Math.floor(u)),s=u-j;
 const a=points[max(0,j-1)],b=points[j],c=points[j+1],d=points[min(points.length-1,j+2)];
 return b.map((k,i)=>k+.5*s*((c[i]-a[i])+s*((2*a[i]-5*k+4*c[i]-d[i])+s*(3*(k-c[i])+d[i]-a[i]))))
}

export function sculptureMesh(api,name,material,x0=0,y0=0,z0=0,scale=1){
 const pos=[],norm=[],rgb=[],uv=[],ids=[];
 const point=([x,y,z])=>[DX(x0+scale*x),y0+scale*y,DZ(z0+scale*z)];
 function grid(w,h,at,tint=1,wrap=false,reverse=false,color=0xebe8e2){
  const stride=wrap?w:w+1,first=pos.length/3,pts=[];
  const id=(i,j)=>max(0,min(h,j))*stride+(wrap?(i+w)%w:max(0,min(w,i)));
  for(let j=0;j<=h;j++)for(let i=0;i<stride;i++)pts.push(at(i/w,j/h));
  for(let j=0;j<=h;j++)for(let i=0;i<stride;i++){
   const a=id(i,j),b=id(i+1,j),c=id(i+1,j+1),d=id(i,j+1);
   if(api.blender){
    if(i<w&&j<h)api.face(color,material,...(reverse?[a,d,c,b]:[a,b,c,d]).map(t=>point(pts[t])));
    continue
   }
   const p=pts[a],du=sub(pts[id(i+1,j)],pts[id(i-1,j)]),dv=sub(pts[id(i,j+1)],pts[id(i,j-1)]);
   const n=unit(reverse?cross(dv,du):cross(du,dv));
   pos.push(...point(p));norm.push(...n.map(q=>Math.round(q*127)));
   const v=max(0,min(1.07,tint*(p[3]??1)));
   rgb.push(Math.round((color>>16)*v),Math.round((color>>8&255)*v),Math.round((color&255)*v),material);uv.push(0,0);
   if(i<w&&j<h)ids.push(...(reverse?[a,d,b,b,d,c]:[a,b,d,b,c,d]).map(t=>first+t))
  }
 }
 function finish(){
  if(api.blender)return;
  api.emit({name,shadow:true,
   position:Float32Array.from(pos),normal:Int8Array.from(norm),color:Uint8Array.from(rgb),
   uv:Uint8Array.from(uv),index:(pos.length<3*65535?Uint16Array:Uint32Array).from(ids),faces:new Uint8Array()})
 }
 return {grid,finish}
}
