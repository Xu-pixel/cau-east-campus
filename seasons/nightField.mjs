// The lower 224 rows of the radiance atlas form a campus-wide, low frequency
// fill. Each RGBA texel stores the same warm source at four world elevations.
// No extra sampler, network asset, draw call or per-frame CPU work.
export const nightGrid={width:144,height:224,x:-576,z:-784,spanX:960,spanZ:1280};
const elevations=[0,4,10,20];
export function makeNightField(data={}){
 const {width:w,height:h,x:left,z:top,spanX,spanZ}=nightGrid;
 const dx=spanX/w,dz=spanZ/h;
 const block=new Uint8Array(w*h),sum=new Float32Array(w*h*4);
 const ix=x=>Math.floor((x-left)/dx),iz=z=>Math.floor((z-top)/dz);
 // Use the actual building footprints. Absorb light crossing a building but
 // allow the near face of the very same wall to receive reflected light.
 for(const [l,n,r,s] of data.layout?.buildings??[]){
  const a=Math.max(0,ix(l+dx*.5)),b=Math.min(w,ix(r+dx*.5));
  if(b<=a)continue;
  for(let j=Math.max(0,iz(n+dz*.5));j<Math.min(h,iz(s+dz*.5));j++)block.fill(1,j*w+a,j*w+b)
 }
 function scatter(x,y,z,rx,rz,energy){
  const u=(x-left)/dx-.5,v=(z-top)/dz-.5;
  const rx2=1/(rx*rx),rz2=1/(rz*rz);
  for(let j=Math.max(0,iz(z-rz));j<=Math.min(h-1,iz(z+rz));j++){
   for(let i=Math.max(0,ix(x-rx));i<=Math.min(w-1,ix(x+rx));i++){
    const a=i-u,b=j-v,q=a*a*dx*dx*rx2+b*b*dz*dz*rz2;
    if(q>=1)continue;
    const k=j*w+i;
    let gain=energy*(1-q)**2/(1+q*1.8);
    const count=Math.ceil(Math.max(Math.abs(a),Math.abs(b)));
    for(let m=1;m<count;m++){
     const p=Math.round(v+b*m/count)*w+Math.round(u+a*m/count);
     if(p!==k&&block[p]){gain*=.15;break}
    }
    for(let c=0;c<4;c++){
     const d=elevations[c]-y;
     sum[k*4+c]+=gain/(1+d*d*(d>0?.022:.012))
    }
   }
  }
 }
 for(const [x,y,z,power] of data.info??[]){
  if(power>0)scatter(x,y,z,y>3?19:11,y>3?19:11,power*(y>3?.57:.36))
 }
 for(const [x,z,w,d,power] of data.lights??[]){
  // Shop windows, covered walks and recessed entry lights have elongated pools.
  const a=Math.min(22,8+w*1.4),b=Math.min(22,8+d*1.4);
  if(power>0)scatter(x,3,z,a,b,Math.min(power,1.3)*.57)
 }
 // Soft knee: several nearby shopfronts must not turn the lane orange.
 const out=new Uint8Array(sum.length);
 for(let i=0;i<sum.length;i++)out[i]=Math.round(255*sum[i]/(1+sum[i]));
 return out
}
