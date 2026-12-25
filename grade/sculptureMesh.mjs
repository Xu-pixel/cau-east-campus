// Both sculptures are static indexed meshes in site metres. Keep their
// smooth normals across section seams.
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
 const pos=[],norm=[],rgb=[],uv=[],ids=[],distant=[];
 const point=([x,y,z])=>[DX(x0+scale*x),y0+scale*y,DZ(z0+scale*z)];
 function grid(w,h,at,tint=1,wrap=false,reverse=false,color=0xebe8e2){
  const stride=wrap?w:w+1,first=pos.length/3,pts=[];
  const id=(i,j)=>max(0,min(h,j))*stride+(wrap?(i+w)%w:max(0,min(w,i)));
  for(let j=0;j<=h;j++)for(let i=0;i<stride;i++)pts.push(at(i/w,j/h));
  for(let j=0;j<=h;j++)for(let i=0;i<stride;i++){
   const a=id(i,j),b=id(i+1,j),c=id(i+1,j+1),d=id(i,j+1);
   const p=pts[a],du=sub(pts[id(i+1,j)],pts[id(i-1,j)]),dv=sub(pts[id(i,j+1)],pts[id(i,j-1)]);
   const n=unit(reverse?cross(dv,du):cross(du,dv));
   pos.push(...point(p));norm.push(...n.map(q=>Math.round(q*127)));
   const v=max(0,min(1.07,tint*(p[3]??1)));
   rgb.push(Math.round((color>>16)*v),Math.round((color>>8&255)*v),Math.round((color&255)*v),material);uv.push(0,0);
   if(i<w&&j<h)ids.push(...(reverse?[a,d,b,b,d,c]:[a,b,d,b,c,d]).map(t=>first+t))
  }
  // Reuse vertices and normals. Always hit both ends of an open seam
  // and preserve the complete circumference of small capped sections.
  const cuts=n=>n<=6?n:Math.ceil(n/(n>=60?4:n>=24?3:2));
  const cols=wrap&&w<=16?w:cuts(w),rows=cuts(h);
  const vertex=(i,j)=>first+id(Math.round(w*i/cols),Math.round(h*j/rows));
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
   const a=vertex(i,j),b=vertex(i+1,j),c=vertex(i+1,j+1),d=vertex(i,j+1);
   if(reverse)distant.push(a,d,b,b,d,c);
   else distant.push(a,b,d,b,c,d)
  }
 }
 // Planar ends and cast ridges share the indexed batch with the curved skin.
 function triangle(color,a,b,c,tint=1){
  const n=unit(cross(sub(b,a),sub(c,a))).map(q=>Math.round(q*127));
  const i=pos.length/3;
  for(const p of [a,b,c]){
   pos.push(...point(p));norm.push(...n);
   rgb.push(Math.round((color>>16)*tint),Math.round((color>>8&255)*tint),Math.round((color&255)*tint),material);
   uv.push(0,0)
  }
  ids.push(i,i+1,i+2);distant.push(i,i+1,i+2)
 }
 function finish(){
  const Index=pos.length<3*65535?Uint16Array:Uint32Array;
  api.emit({name,shadow:true,distantIndex:Index.from(distant),
   position:Float32Array.from(pos),normal:Int8Array.from(norm),color:Uint8Array.from(rgb),
   uv:Uint8Array.from(uv),index:Index.from(ids)})
 }
 return {grid,triangle,finish}
}
