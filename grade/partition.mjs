// Transfer bounds as plain numbers. Only the consuming thread needs Three.js.
function emptyBox(){
 return {min:{x:Infinity,y:Infinity,z:Infinity},max:{x:-Infinity,y:-Infinity,z:-Infinity}}
}
// The source positions are in world space. Split only the index stream.
// A triangle crossing a cell boundary contributes to that cell's full bounds.
function cells(b,box,step){
 const p=b.position,idx=b.index,origin=box.min;
 const nx=Math.ceil((box.max.x-origin.x)/step),nz=Math.ceil((box.max.z-origin.z)/step);
 if(!step||nx*nz<=1)return [{box,index:idx,lod:b.lodCount,far:b.farCount}];
 const buckets=new Map();
 for(let i=0;i<idx.length;i+=3){
  const u=idx[i]*3,v=idx[i+1]*3,w=idx[i+2]*3;
  const x=Math.floor(((p[u]+p[v]+p[w])/3-origin.x)/step);
  const z=Math.floor(((p[u+2]+p[v+2]+p[w+2])/3-origin.z)/step);
  const key=x+(nx+1)*z;
  let c=buckets.get(key);
  if(!c){c={box:emptyBox(),index:[],lod:0,far:0};buckets.set(key,c)}
  c.index.push(idx[i],idx[i+1],idx[i+2]);
  if(i<b.lodCount)c.lod+=3;
  if(i<b.farCount)c.far+=3;
  const a=c.box.min,d=c.box.max;
  a.x=Math.min(a.x,p[u],p[v],p[w]);d.x=Math.max(d.x,p[u],p[v],p[w]);
  a.y=Math.min(a.y,p[u+1],p[v+1],p[w+1]);d.y=Math.max(d.y,p[u+1],p[v+1],p[w+1]);
  a.z=Math.min(a.z,p[u+2],p[v+2],p[w+2]);d.z=Math.max(d.z,p[u+2],p[v+2],p[w+2])
 }
 for(const c of buckets.values())c.index=idx.constructor.from(c.index);
 return [...buckets.values()]
}

export function partitionMesh(b){
  const {name}=b,zone=parseInt(name),cover=name.includes('地被细节');
  const tree=zone===14||name.includes('冬季/乔木'),street=zone===15;
  const snow=name.includes('融雪');
  const season=zone===23?1:(zone===14&&!name.includes('常绿_')&&!name.includes('枝干_')||zone===8&&(cover||name.includes('镜面水渠与石墩')))?-1:0;
  const bounds=emptyBox(),lo=bounds.min,hi=bounds.max,p=b.position;
  for(let i=0;i<p.length;i+=3){
   lo.x=Math.min(lo.x,p[i]);lo.y=Math.min(lo.y,p[i+1]);lo.z=Math.min(lo.z,p[i+2]);
   hi.x=Math.max(hi.x,p[i]);hi.y=Math.max(hi.y,p[i+1]);hi.z=Math.max(hi.z,p[i+2])
  }
  const size=b.index.length/3;
  const step=zone===30?29:zone===25?108:zone===29?142:size<3500?0:cover?12:tree?21:snow||street?26:size>7200?35:0;
  const {position,normal,color,uv,shadow}=b;
  const groups=cells(b,bounds,step);
  // Small welded sculptures have an alternate triangulation instead of
  // a removable detail layer. The two ranges share one index buffer.
  const alt=b.distantIndex&&groups.length===1;
  if(alt){
   const group=groups[0],offset=b.distantIndex.length;
   const indices=new b.index.constructor(offset+b.index.length);
   indices.set(b.distantIndex);indices.set(b.index,offset);
   group.index=indices;group.lod=offset;group.detailStart=offset
  }
  return {name,zone,cover,tree,street,snow,season,position,normal,color,uv,shadow,
   cells:groups,hasLod:!!b.lodCount||!!alt,hasFar:!!b.farCount}
}
