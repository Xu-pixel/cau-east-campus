// Bucket the measured segments rather than their bounding rectangles.
// Long diagonal railings must not block the road on the other side of a bend.
export function boundaryGrid(walls){
 const cells=new Map(),at=(x,z)=>Math.floor(x/5)+1000*Math.floor(z/5);
 const margin=.7;
 for(const {a:[x,z],b:[r,s],radius} of walls){
  const u=r-x,v=s-z,part={x,z,u,v,radius,inv:1/(u*u+v*v||1)};
  const steps=Math.max(1,Math.ceil(Math.max(Math.abs(u),Math.abs(v))/5));
  const pad=radius+margin,keys=new Set();
  for(let i=0;i<steps;i++){
   const l=x+u*i/steps,n=z+v*i/steps,a=x+u*(i+1)/steps,b=z+v*(i+1)/steps;
   for(let j=Math.floor((Math.min(n,b)-pad)/5);j<=Math.floor((Math.max(n,b)+pad)/5);j++){
    for(let k=Math.floor((Math.min(l,a)-pad)/5);k<=Math.floor((Math.max(l,a)+pad)/5);k++)keys.add(k+1000*j)
   }
  }
  for(const key of keys){
   if(!cells.has(key))cells.set(key,[]);
   cells.get(key).push(part)
  }
 }
 function hit(x,z,pad,parts){
  if(parts)for(const w of parts){
   const dx=x-w.x,dz=z-w.z,t=Math.min(1,Math.max(0,(dx*w.u+dz*w.v)*w.inv));
   if((dx-t*w.u)**2+(dz-t*w.v)**2<(w.radius+pad)**2)return true
  }
  return false
 }
 return function blocked(x,z,pad=.286){
  if(pad<=margin)return hit(x,z,pad,cells.get(at(x,z)));
  const n=Math.ceil((pad-margin)/5),key=at(x,z);
  for(let j=-n;j<=n;j++)for(let i=-n;i<=n;i++)if(hit(x,z,pad,cells.get(key+i+j*1000)))return true;
  return false
 }
}
