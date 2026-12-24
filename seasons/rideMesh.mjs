// Vehicle-local axes: x to rider's right, y up, -z forward, dimensions in metres.
// Fixed parts share a vertex-colour buffer and a lettering atlas. Pivoting
// parts reuse that same shader. No external model, font or texture requests.
const {sin,cos,PI,hypot}=Math;
export const TAU=PI*2;
export const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
export const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
export const scale=(v,t)=>[v[0]*t,v[1]*t,v[2]*t];
export const unit=v=>scale(v,1/(hypot(...v)||1));
export const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
export const point=(o,u,x,v,y)=>[o[0]+x*u[0]+y*v[0],o[1]+x*u[1]+y*v[1],o[2]+x*u[2]+y*v[2]];
export const coat=(hex,finish=.18)=>[hex,finish];
const color=byte=>{const x=byte/255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4};
const white=[.026,.026],X=[1,0,0],Y=[0,1,0],Z=[0,0,1];
// In the distant parking layer a millimetre is well below one pixel.
// Keep silhouettes and decals, skip hidden caps and subpixel fittings.
export function shell(distant=false){
 const positions=[],normals=[],paint=[],uv=[],indices=[];
 function vertex(p,n,c,t=white){
  const id=positions.length/3;
  positions.push(...p);normals.push(...n);
  const [s,k]=Array.isArray(c)?c:[c,.13];
  paint.push(color(s>>16&255),color(s>>8&255),color(s&255),k);
  uv.push(...t);return id
 }
 function quad(c,a,b,d,e,coords){
  const n=unit(cross(sub(b,a),sub(d,a)));
  const i=vertex(a,n,c,coords?.[0]);
  vertex(b,n,c,coords?.[1]);vertex(d,n,c,coords?.[2]);indices.push(i,i+1,i+2);
  if(e){vertex(e,n,c,coords?.[3]);indices.push(i,i+2,i+3)}
 }
 function patch(c,origin,u,v,rect){
  const a=point(origin,u,-.5,v,-.5),b=point(origin,u,.5,v,-.5),d=point(origin,u,.5,v,.5),e=point(origin,u,-.5,v,.5);
  let coords;
  if(rect){
   const [x,y,w,h]=rect.map(v=>v/1024);
   coords=[[x,y+h],[x+w,y+h],[x+w,y],[x,y]]
  }
  quad(c,a,b,d,e,coords)
 }
 function box(c,x,y,z,w,h,d){
  const p=[x,y,z],u=[w,0,0],v=[0,h,0],a=[0,0,d];
  for(const sign of [-1,1]){
   patch(c,add(p,scale(a,sign*.5)),scale(u,sign),v);
   patch(c,add(p,scale(v,sign*.5)),u,scale(a,-sign));
   patch(c,add(p,scale(u,sign*.5)),scale(a,-sign),v)
  }
 }
 function join(a,b,count,closed=true){
  for(let i=0;i<count-(closed?0:1);i++){
   const j=(i+1)%count;
   indices.push(a+i,a+j,b+j,a+i,b+j,b+i)
  }
 }
 function rod(c,a,b,r,s=r,segments=8,caps=true){
  if(distant){
   if(Math.max(r,s)<.004)return;
   if(Math.max(r,s)<.023)caps=false;
   segments=Math.max(r,s)<.018?3:5
  }
  const d=sub(b,a),h=hypot(...d);if(h<1e-7)return;
  const axis=scale(d,1/h),u=unit(cross(axis,Math.abs(axis[2])>.8?X:Z)),v=cross(axis,u);
  const start=positions.length/3;
  const at=(t,o,r)=>point(o,u,cos(t)*r,v,sin(t)*r);
  for(const [o,k] of [[a,r],[b,s]]){
   for(let i=0;i<segments;i++){
    const t=i*TAU/segments;
    vertex(at(t,o,k),unit(at(t,scale(axis,(r-s)/h),1)),c)
   }
  }
  join(start,start+segments,segments);
  if(!caps)return;
  for(const [o,k,dir] of [[a,r,-1],[b,s,1]]){
   const n=scale(axis,dir),j=vertex(o,n,c);
   for(let i=0;i<segments;i++)vertex(at(dir*i*TAU/segments,o,k),n,c);
   for(let i=0;i<segments;i++)indices.push(j,j+1+i,j+1+(i+1)%segments)
  }
 }
 // Rotation around X. A partial annulus makes a close-fitting mudguard.
 function ring(c,x,y,z,r,radial,lateral=radial,div=32,sides=7,start=0,end=TAU){
  if(distant){
   if(Math.max(radial,lateral)<.004)return;
   div=Math.max(3,Math.ceil(16*(end-start)/TAU));sides=4
  }
  const loop=Math.abs(end-start-TAU)<1e-6;
  const first=positions.length/3;
  for(let j=0;j<div+(loop?0:1);j++){
   const a=start+(end-start)*j/div,q=cos(a),v=sin(a);
   for(let i=0;i<sides;i++){
    const b=i*TAU/sides,k=r+radial*cos(b);
    vertex([x+lateral*sin(b),y+k*q,z+k*v],unit([sin(b)*radial,q*cos(b)*lateral,v*cos(b)*lateral]),c)
   }
  }
  for(let j=0;j<div;j++)join(first+(loop?(j+1)%div:j+1)*sides,first+j*sides,sides)
 }
 function ell(c,x,y,z,w,h,d,seg=10,bands=7){
  if(distant){seg=6;bands=4}
  const first=positions.length/3;
  for(let j=1;j<bands;j++){
   const phi=PI*j/bands;
   for(let i=0;i<seg;i++){
    const theta=i*TAU/seg,u=sin(phi)*cos(theta),v=cos(phi),a=sin(phi)*sin(theta);
    vertex([x+u*w,y+v*h,z+a*d],unit([u/w,v/h,a/d]),c)
   }
  }
  for(let j=0;j<bands-2;j++)join(first+j*seg,first+(j+1)*seg,seg);
  for(const dir of [-1,1]){
   const id=vertex([x,y+dir*h,z],scale(Y,dir),c),base=first+(dir>0?0:bands-2)*seg;
   for(let i=0;i<seg;i++){
    const a=base+i,b=base+(i+1)%seg;
    indices.push(id,dir>0?b:a,dir>0?a:b)
   }
  }
 }
 // A flat-sided extrusion in the plane of two independent vectors.
 function extrude(c,o,u,v,pairs,depth){
  const d=scale(unit(cross(u,v)),depth*.5),paths=[];
  for(const sign of [-1,1]){
   const n=scale(unit(d),sign),start=positions.length/3;
   const path=pairs.map(([x,y])=>point(add(o,scale(d,sign)),u,x,v,y));
   for(const p of path)vertex(p,n,c);
   for(let i=1;i<path.length-1;i++)indices.push(start,start+i+(sign<0?1:0),start+i+(sign<0?0:1));
   paths.push(path)
  }
  for(let i=0;i<pairs.length;i++){
   const j=(i+1)%pairs.length;
   quad(c,paths[0][i],paths[0][j],paths[1][j],paths[1][i])
  }
 }
 function path(c,points,r,segments=6){
  for(let i=1;i<points.length;i++)rod(c,points[i-1],points[i],r,r,segments,false);
  for(let j=1;j<points.length-1;j++)ell(c,...points[j],r,r,r,segments,4)
 }
 function curve(c,a,b,d,e,r,div=14,seg=6){
  let p=a;
  for(let i=1;i<=div;i++){
   const t=i/div,s=1-t;
   const q=[0,1,2].map(j=>a[j]*s**3+3*s*s*t*b[j]+3*s*t*t*d[j]+e[j]*t**3);
   rod(c,p,q,r,r,seg,false);
   p=q
  }
 }
 function append(other,x=0,y=0,z=0,angle=0){
  const start=positions.length/3,p=other.positions,n=other.normals,C=cos(angle),S=sin(angle);
  for(let i=0;i<p.length;i+=3){
   positions.push(x+p[i],y+C*p[i+1]-S*p[i+2],z+S*p[i+1]+C*p[i+2]);
   normals.push(n[i],C*n[i+1]-S*n[i+2],S*n[i+1]+C*n[i+2])
  }
  for(const k of other.paint)paint.push(k);
  for(const t of other.uv)uv.push(t);
  for(const i of other.indices)indices.push(i+start)
 }
 function finish(T){
  const g=new T.BufferGeometry();
  for(const [name,a,width] of [['position',positions,3],['normal',normals,3],['paint',paint,4],['uv',uv,2]])
   g.setAttribute(name,new T.Float32BufferAttribute(a,width));
  g.setIndex(indices);g.computeBoundingBox();g.computeBoundingSphere();
  return g
 }
 return {positions,normals,paint,uv,indices,vertex,quad,patch,box,rod,ring,ell,extrude,path,curve,append,finish}
}
export function footprint(long,wide,alpha){
 const mesh=shell();
 const paint=a=>coat(0x24222e,-a);
 const count=24;
 for(const [f,a] of [[.12,1],[.53,.86],[.78,.39],[1,0]]){
  for(let i=0;i<count;i++){
   const t=i*TAU/count;
   mesh.vertex([wide*f*cos(t),0,long*f*sin(t)],Y,paint(alpha*a))
  }
 }
 const center=mesh.vertex([0,0,0],Y,paint(alpha));
 for(let i=0;i<count;i++){
  const j=(i+1)%count;
  mesh.indices.push(center,j,i);
  for(let k=0;k<3;k++){
   const a=k*count;
   mesh.indices.push(a+i,a+j,a+count+j,a+i,a+count+j,a+count+i)
  }
 }
 return mesh
}
