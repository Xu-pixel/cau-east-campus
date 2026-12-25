// Project the convex hull instead of scanning every footpath for every sun
// direction. Include corners beyond the POI centres and the gate approaches.
// All points come from the same surveyed coordinates as the rendered model.
export function shadowReceivers({layout,info}){
 const points=[];
 function box(x,z,r,b){points.push([x,z],[x,b],[r,z],[r,b])}
 for(const [,x,z,u,v] of layout.pins){
  points.push([x,z]);
  if(Number.isFinite(u)&&Number.isFinite(v))points.push([u,v])
 }
 for(const [,x,z] of layout.gates)points.push([x,z]);
 for(const group of [layout.buildings,layout.engineering,layout.pads,layout.courts])
  for(const [x,z,r,b] of group)box(x,z,r,b);
 for(const way of layout.ways){
  const d=way.width*.5;
  for(const [x,z] of way.points)box(x-d,z-d,x+d,z+d)
 }
 for(const [x,,z] of info)points.push([x,z]);
 points.sort(([x,z],[r,b])=>x-r||z-b);
 function chain(){
  const h=[];
  for(const p of points){
   while(h.length>1){
    const a=h[h.length-2],b=h[h.length-1];
    if((b[0]-a[0])*(p[1]-a[1])>(b[1]-a[1])*(p[0]-a[0]))break;
    h.pop()
   }
   h.push(p)
  }
  h.pop();
  return h
 }
 const lower=chain();points.reverse();
 return lower.concat(chain())
}

// Fit the long-range shadow to *light-space* extents, not a rectangle in
// map coordinates. Preserve the old resolution and origin whenever they fit.
// No Three import here: the two renderers use different entry modules.
export function placeShadow(camera,sun,center,distance,span,resolution,hull){
 camera.position.copy(sun).multiplyScalar(distance).add(center);
 camera.lookAt(center);
 camera.updateMatrixWorld(true);
 const e=camera.matrixWorld.elements;
 let half=span/2;
 function extent(i){
  const a=e[i],b=e[i+1],c=e[i+2],origin=a*center.x+b*center.y+c*center.z;
  let lo=Infinity,hi=-Infinity;
  if(hull){
   // Include grade, terraces and roof parapets in the projected envelope.
   for(const [x,z] of hull){
    const p=x*a+z*c-origin;
    lo=Math.min(lo,p-16*b,p+56*b);
    hi=Math.max(hi,p-16*b,p+56*b)
   }
   half=Math.max(half,Math.ceil(((hi-lo)/2+24)/4)*4)
  }
  return {lo,hi,origin}
 }
 const u=extent(0),v=extent(4),pitch=2*half/resolution;
 function snap({lo,hi,origin}){
  const shift=Math.max(hi-half+18,Math.min(0,lo+half-18));
  return Math.round((origin+shift)/pitch)*pitch-origin
 }
 const x=snap(u),y=snap(v);
 camera.left=x-half;camera.right=x+half;
 camera.top=y+half;camera.bottom=y-half;
 camera.updateProjectionMatrix()
}
