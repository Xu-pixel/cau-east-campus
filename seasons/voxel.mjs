// World-aligned diffuse transport grid. Mark only the surface on the
// projected major axis. Glass and movable branches do not seal a voxel.
// X east, Y up, Z south. Each texel describes one cubic metre.
const W=432,H=40,D=456;
const {min,max,floor,abs}=Math;
const empty=new Set([2,9,11,12,13,14,15,17,24,25,29,32,36,37,38,39,45,50,51,63,65,66,71,72,80,81,85,94,95,98]);
const emitter=new Set([19,21,22,30,55,92]);
export function voxelize(parts){
 const grid=new Uint8Array(W*H*D*4);
 const stride=[1,W,W*H],size=[W,H,D],shift=[204,2,176];
 const skip=Uint8Array.from({length:256},(_,k)=>+empty.has(k));
 for(const {geometry:g,userData:d} of parts){
  if(d.snow||d.cover||d.land||d.season||d.zone===14)continue;
  const {min:lo,max:hi}=g.boundingBox;
  if(lo.x>=228||hi.x<=-204||lo.z>=280||hi.z<=-176||lo.y>=38||hi.y<.42)continue;
  const p=g.attributes.position.array,colors=g.attributes.tint.array,index=g.index.array;
  for(let i=0;i<index.length;i+=3){
   const offset=index[i]*4,k=colors[offset+3];
   if(skip[k])continue;
   const a=3*index[i],b=3*index[i+1],c=3*index[i+2];
   if(max(p[a+1],p[b+1],p[c+1])<.42)continue;
   const bx=p[b]-p[a],by=p[b+1]-p[a+1],bz=p[b+2]-p[a+2];
   const cx=p[c]-p[a],cy=p[c+1]-p[a+1],cz=p[c+2]-p[a+2];
   const nx=by*cz-bz*cy,ny=bz*cx-bx*cz,nz=bx*cy-by*cx;
   const z=abs(nx)>abs(ny)?(abs(nx)>abs(nz)?0:2):(abs(ny)>abs(nz)?1:2);
   const det=z===0?nx:z===1?ny:nz;
   if(abs(det)<.134)continue;
   const x=(z+1)%3,y=(z+2)%3;
   const X=p[a+x]+shift[x]-.5,Y=p[a+y]+shift[y]-.5,Z=p[a+z]+shift[z];
   const u=p[b+x]-p[a+x],v=p[b+y]-p[a+y],du=p[c+x]-p[a+x],dv=p[c+y]-p[a+y];
   const L=max(0,Math.ceil(X+min(0,u,du))),R=min(size[x]-1,floor(X+max(0,u,du)));
   const T=max(0,Math.ceil(Y+min(0,v,dv))),B=min(size[y]-1,floor(Y+max(0,v,dv)));
   if(L>R||T>B)continue;
   const emission=emitter.has(k);
   const material=k===92?8:emission?7:z*2+(det>0?1:2);
   for(let t=T;t<=B;t++)for(let s=L;s<=R;s++){
    const l=((s-X)*dv-(t-Y)*du)/det,m=((t-Y)*u-(s-X)*v)/det;
    if(l<-.00001||m<-.00001||l+m>1.00001)continue;
    const h=floor(Z+l*(p[b+z]-p[a+z])+m*(p[c+z]-p[a+z]));
    if(h<0||h>=size[z])continue;
    const at=4*(s*stride[x]+t*stride[y]+h*stride[z]);
    if(grid[at+3]>6&&!emission)continue;
    grid[at]=colors[offset];grid[at+1]=colors[offset+1];grid[at+2]=colors[offset+2];grid[at+3]=material
   }
  }
 }
 return {grid,width:W,height:H,depth:D}
}
