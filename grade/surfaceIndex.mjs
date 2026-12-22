// Store each barycentric plane once. Keep the original insertion order inside
// each six-metre cell, including ties between overlapping floor materials.
export function packGrid(grid,rows){
 let count=grid.size;
 for(const ids of grid.values())count+=ids.length;
 const indices=new Uint32Array(count),offsets=new Map();
 let offset=0;
 for(const [key,ids] of grid){
  offsets.set(key,offset);
  indices[offset++]=ids.length;
  indices.set(ids,offset);offset+=ids.length
 }
 return {offsets,indices,planes:Float64Array.from(rows)}
}

export function surfaceLookup({offsets,indices,planes:t,...info}){
 function query(x,z,material){
  let pos=offsets.get(Math.floor(x/6)+Math.floor(z/6)*4096);
  let y=-Infinity,k=-1;
  if(pos!==undefined){
   const end=pos+indices[pos];
   while(pos<end){
    const i=indices[++pos],u=x-t[i],v=z-t[i+1];
    const m=u*t[i+3]+v*t[i+4],n=u*t[i+5]+v*t[i+6];
    if(m>=-.000003&&n>=-.000003&&m+n<=1.000003){
     const q=t[i+2]+m*t[i+7]+n*t[i+8];if(q>y){y=q;k=t[i+9]}
    }
   }
  }
  return material?k:y
 }
 return {...info,sample:(x,z)=>query(x,z,false),material:(x,z)=>query(x,z,true),
  snapshot:()=>({...info,offsets,indices,planes:t})}
}
