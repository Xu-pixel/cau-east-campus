// Ground-level portal mesh. Rectangles use half-open lattice coordinates.
// On bridges and in shared XZ layers, the existing deck graph stays authoritative.
const {abs,min,max,hypot,round,floor}=Math;
// The full campus uses ~53k portals. Bound the in-memory graph, not just
// the download: one damaged 8-byte rectangle can expand into 29M portals.
const cell=12,maxPortals=262144;
const dimension=v=>Number.isInteger(v)&&v>0&&v<=65535;
function validateGrid(width,height,step,x,z,q){
 if(!dimension(width)||!dimension(height)||!Number.isFinite(step)||!dimension(round(step*1000))||
    !Number.isFinite(x)||!Number.isFinite(z)||q.length%4||q.length>maxPortals*4)
  throw Error('Invalid navigation data');
 let count=0;
 for(let i=0;i<q.length;i+=4){
  const l=q[i],n=q[i+1],r=q[i+2],s=q[i+3];
  if(!Number.isInteger(l)||!Number.isInteger(n)||!Number.isInteger(r)||!Number.isInteger(s)||
     l<0||n<0||l>=r||n>=s||r>width||s>height)throw Error('Invalid portal');
  count+=(Math.ceil(r/cell)-floor(l/cell))*(Math.ceil(s/cell)-floor(n/cell));
  if(count>maxPortals)throw Error('Navigation mesh too large')
 }
}
export function packWalk({origin,step,width,height,quads}){
 validateGrid(width,height,step,origin[0],origin[1],quads);
 const data=new ArrayBuffer(32+quads.length*2),view=new DataView(data);
 view.setUint32(0,0x4341554e);view.setUint16(4,1,true);
 view.setUint16(6,width,true);view.setUint16(8,height,true);
 view.setUint16(10,Math.round(step*1000),true);
 view.setFloat64(12,origin[0],true);view.setFloat64(20,origin[1],true);
 view.setUint32(28,quads.length,true);
 quads.forEach((v,i)=>view.setUint16(32+2*i,v,true));
 return data
}
export function readWalk(buffer){
 const v=new DataView(buffer);
 if(v.byteLength<32||v.byteLength>32+maxPortals*8||v.getUint32(0)!==0x4341554e||v.getUint16(4,true)!==1||v.getUint32(28,true)*2+32!==v.byteLength||v.byteLength%8)
  throw Error('步行地图数据不完整');
 const quads=new Uint16Array(v.getUint32(28,true));
 for(let i=0;i<quads.length;i++)quads[i]=v.getUint16(32+i*2,true);
 const width=v.getUint16(6,true),height=v.getUint16(8,true),step=v.getUint16(10,true)/1000;
 const x=v.getFloat64(12,true),z=v.getFloat64(20,true);
 validateGrid(width,height,step,x,z,quads);
 return {version:1,width,height,step,origin:[x,z],quads}
}
export function makeWalkMesh({version,step,origin:[X,Z],quads:q,width:W,height:H},courts=[]){
 if(version!==1)throw Error('Invalid navigation data');
 validateGrid(W,H,step,X,Z,q);
 // Split long avenues at common lattice boundaries. Charging an entire
 // 300 m avenue for a two-metre turn would make the graph prefer detours.
 const source=q;q=[];
 const next=n=>cell*(1+floor(n/cell));
 for(let i=0;i<source.length;i+=4){
  const r=source[i+2],b=source[i+3];
  for(let j=source[i+1];j<b;j=next(j))for(let l=source[i];l<r;l=next(l))
   q.push(l,j,min(r,next(l)),min(b,next(j)))
 }
 const rows=Array.from({length:H},()=>[]),count=q.length/4;
 const edges=Array.from({length:count},()=>[]);
 const x=i=>(q[i*4]+q[i*4+2]-1)/2,z=i=>(q[i*4+1]+q[i*4+3]-1)/2;
 // The volleyball and basketball enclosures have open gates. A walk to
 // the court can use its gates, a trip elsewhere should use the pavement.
 // Apply the same policy to the search and to subsequent line smoothing.
 const court=new Uint8Array(count);
 for(let i=0;i<count;i++){
  const k=i*4;
  for(let j=0;j<courts.length;j++){
   const [l,n,r,b]=courts[j],cx=X+x(i)*step,cz=Z+z(i)*step;
   if(l<cx&&cx<r&&n<cz&&cz<b)court[i]=j+1
  }
  for(let j=q[k+1];j<q[k+3];j++)rows[j].push(i)
 }
 for(let j=0;j<H;j++){
  const row=rows[j].sort((a,b)=>q[4*a]-q[4*b]);
  for(let k=1;k<row.length;k++){
   const u=row[k-1],i=row[k];
   if(q[4*u+2]>q[4*i])throw Error('Overlapping navigation portals');
   if(q[4*u+2]!==q[4*i]||max(q[u*4+1],q[i*4+1])!==j)continue;
   const l=j,r=min(q[4*i+3],q[4*u+3])-1,m=(l+r)/2,t=q[4*i];
   const cost=hypot(z(i)-m,x(i)-t+.5)+hypot(z(u)-m,x(u)-t+.5);
   edges[i].push([u,cost,l,r,-t]);edges[u].push([i,cost,l,r,-t])
  }
  if(!j)continue;
  const up=rows[j-1];let n=0;
  for(const i of row){
   if(q[i*4+1]!==j)continue;
   while(n<up.length&&q[4*up[n]+2]<=q[4*i])n++;
   for(let k=n;k<up.length&&q[4*up[k]]<q[4*i+2];k++){
    const u=up[k],l=max(q[4*u],q[4*i]),r=min(q[4*u+2],q[4*i+2])-1;
    const mid=(l+r)/2;
    const cost=hypot(x(i)-mid,z(i)-j+.5)+hypot(x(u)-mid,z(u)-j+.5);
    edges[i].push([u,cost,l,r,j]);edges[u].push([i,cost,l,r,j])
   }
  }
 }
 function id(a,b){
  if(!Number.isFinite(a))return -1;
  const list=rows[b];
  if(!list)return -1;
  let l=0,r=list.length;
  while(l<r){
   const m=(l+r)>>>1,k=4*list[m];
   if(a<q[k])r=m;else if(a>=q[k+2])l=m+1;else return list[m]
  }
  return -1
 }
 const xy=([x,z])=>[round((x-X)/step),round((z-Z)/step)];
 const world=([a,b])=>[X+a*step,Z+b*step];
 function nearest([a,b]){
  if(id(a,b)>=0)return [a,b];
  let best,d=Infinity;
  for(let t=1;t<=9&&t*t<=d;t++)for(let v=-t;v<=t;v++)for(let u=-t;u<=t;u+=abs(v)===t?1:2*t){
   if(u*u+v*v<d&&id(a+u,b+v)>=0){d=u*u+v*v;best=[a+u,b+v]}
  }
  return best
 }
 function clear(a,b,blocked){
  let [i,j]=a;const dx=b[0]-i,dz=b[1]-j,n=max(abs(dx),abs(dz));
  for(let t=1;t<=n;t++){
   const u=round(a[0]+dx*t/n),v=round(a[1]+dz*t/n);
   if(blocked(id(u,v))||(u!==i&&v!==j&&(blocked(id(i,v))||blocked(id(u,j)))))return false;
   i=u;j=v
  }
  return true
 }
 function route(a,b,allow){
  if(a.deck||b.deck)return [];
  const u=nearest(xy(a)),v=nearest(xy(b));
  if(!u||!v)return [];
  const src=id(...u),dest=id(...v);
  const blocked=i=>i<0||court[i]!==0&&court[i]!==court[src]&&court[i]!==court[dest];
  if((src===dest||clear(u,v,blocked))&&(!allow||allow(a,b)))return [b];
  const queue=[],costs=new Float64Array(count).fill(Infinity),came=[];
  const h=i=>hypot(x(i)-x(dest),z(i)-z(dest));
  function push(i,d){
   const score=d+h(i);
   let k=queue.length;
   while(k>0){const parent=(k-1)>>1;if(queue[parent][0]<=score)break;queue[k]=queue[parent];k=parent}
   queue[k]=[score,i,d]
  }
  function pop(){
   const first=queue[0],last=queue.pop();
   if(queue.length){
    let i=0;
    while(i*2+1<queue.length){
     let child=i*2+1;
     if(child+1<queue.length&&queue[child+1][0]<queue[child][0])child++;
     if(queue[child][0]>=last[0])break;
     queue[i]=queue[child];i=child
    }
    queue[i]=last
   }
   return first
  }
  costs[src]=0;push(src,0);
  while(queue.length){
   const [,i,g]=pop();
   if(g!==costs[i])continue;
   if(i===dest)break;
   for(const [k,d,l,r,j] of edges[i]){
    if(g+d>=costs[k]||blocked(k))continue;
    costs[k]=g+d;came[k]=[i,l,r,j];push(k,g+d)
   }
  }
  if(!came[dest])return [];
  const back=[v];
  for(let i=dest;i!==src;){
   const [parent,l,r,j]=came[i];
   if(j<0){
    const right=q[i*4]===-j,cross=max(l,min(r,back[back.length-1][1]));
    back.push([right?-j:-j-1,cross],[right?-j-1:-j,cross])
   }else{
    const top=q[i*4+1]===j,cross=max(l,min(r,back[back.length-1][0]));
    back.push([cross,top?j:j-1],[cross,top?j-1:j])
   }
   i=parent
  }
  const path=[];let head=u;
  for(let r=back.length-1;r>=0;){
   let k=r;
   const begin=path[path.length-1]||a,point=n=>n?world(back[n]):b;
   while(k>0&&clear(head,back[k-1],blocked))k--;
   if(allow){
    while(k<r&&!allow(begin,point(k)))k++;
    if(!allow(begin,point(k)))return []
   }
   head=back[k];
   const next=point(k);
   if(hypot(next[0]-begin[0],next[1]-begin[1])>.0001)path.push(next);
   r=k-1
  }
  return path
 }
 return {count,route,has:p=>id(...xy(p))>=0}
}
