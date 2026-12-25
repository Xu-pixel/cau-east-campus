import {packGrid} from '../grade/surfaceIndex.mjs';
import {altitude} from '../grade/relief.mjs';
export const sz=3,cell=(x,z)=>x+z*2048;
export function plantingIndex(){
 const cells=new Map(),backdrop=new Map(),rows=[],baseRows=[];
 const wide=sz*16;
 let id=1;
 function collect(b){
  const {name,index:ind,position:p,color,normal}=b;
  if(name.startsWith('23 冬季/地被细节')){
   // Remove old diamond clippings and fallen leaves that would puncture
   // the snow cap. Keep the woody cut shoots, straw and curved hedge skin.
   const limit=b.lodCount;let n=0,lod=0;
   for(let i=0;i<ind.length;i+=3){
    const k=color[ind[i]*4+3];if(k===0||k===39)continue;
    ind[n++]=ind[i];ind[n++]=ind[i+1];ind[n++]=ind[i+2];
    if(i<limit)lod=n
   }
   b.index=ind.subarray(0,n);b.lodCount=lod;
   return n>0
  }
  const hedge=name.startsWith('08 景观/地被细节');
  if(hedge){
   // Keep only the continuous shrub core. All old triangle tufts and
   // four-corner leaf cards are replaced with curved geometry below.
   let n=0;
   for(let i=0;i<ind.length;i+=3)if(color[ind[i]*4+3]===7){
    ind[n++]=ind[i];ind[n++]=ind[i+1];ind[n++]=ind[i+2]
   }
   b.index=ind.subarray(0,n);
   if(!n)return false
  }
  if(!/^(08|10|12|19|20|21|22|25|26|28|29) /.test(name))return true;
  for(let j=0;j<b.index.length;j+=3){
   const k=color[ind[j]*4+3];
   if(k!==7&&k!==8)continue;
   const a=ind[j]*3,e=ind[j+1]*3,q=ind[j+2]*3;
   if(k===8&&normal[a+1]<85||k===7&&normal[a+1]<-71)continue;
   let ax=p[a],ay=p[a+1],az=p[a+2];
   let u=p[e]-ax,v=p[e+1]-ay,w=p[e+2]-az,X=p[q]-ax,Y=p[q+1]-ay,Z=p[q+2]-az;
   const area=.5*Math.hypot(v*Z-w*Y,w*X-u*Z,u*Y-v*X);
   if(area<.00006)continue;
   // Keep large triangles cheap by testing sample points on a cell grid.
   const terrain=name.startsWith('29 ');
   const base=terrain&&k===8&&Math.abs(ay-altitude(ax,az)+.17)<.002;
   const grid=base?backdrop:cells,step=base?wide:sz;
   const lo=Math.floor(Math.min(ax,p[e],p[q])/step),ro=Math.floor(Math.max(ax,p[e],p[q])/step);
   const no=Math.floor(Math.min(az,p[e+2],p[q+2])/step),so=Math.floor(Math.max(az,p[e+2],p[q+2])/step);
   const detail=k===7?1:0,det=u*Z-X*w;
   const density=k===8?(terrain?640:875):hedge?292:name.startsWith('08 ')?48:178;
   const list=base?baseRows:rows,entry=list.length;
   list.push(ax,ay,az,u,v,w,X,Y,Z,area,detail,det,density,+terrain,base?0:id++,normal[a]/127,normal[a+1]/127,normal[a+2]/127);
   for(let i=lo;i<=ro;i++)for(let h=no;h<=so;h++){
    const k0=cell(i,h);if(!grid.has(k0))grid.set(k0,[]);
    grid.get(k0).push(entry)
   }
  }
  return true
 }
 function snapshot(){
  return {cells:packGrid(cells,rows),backdrop:packGrid(backdrop,baseRows)}
 }
 return {snapshot,collect}
}

// Each cached tile is reproducible from the packed grid. Bound both the
// number of cells and the live objects, including unusually dense patches.
export function plantingCache(maxCells,maxWeight,weightOf){
 const items=new Map();
 let weight=0;
 function remove(key){
  const item=items.get(key);
  if(item===undefined)return;
  weight-=weightOf(item);items.delete(key)
 }
 function get(key){
  const item=items.get(key);
  if(item!==undefined){items.delete(key);items.set(key,item)}
  return item
 }
 function set(key,item){
  remove(key);
  const size=weightOf(item);
  if(size>maxWeight||maxCells<=0)return;
  while(items.size&&(items.size>=maxCells||weight+size>maxWeight))remove(items.keys().next().value);
  items.set(key,item);weight+=size
 }
 return {get,set,delete:remove,keys:()=>items.keys(),get size(){return items.size},get weight(){return weight}}
}

// Preserve double precision for terrain tests, but only materialize the
// working set. The camera can jump between distant views indefinitely.
export function plantingCells({offsets,indices,planes:r},capacity=384){
 const cache=plantingCache(capacity,48000,rows=>rows.length);
 return {get size(){return cache.size},get rows(){return cache.weight},get(key){
  let i=offsets.get(key);
  if(i===undefined)return;
  const previous=cache.get(key);
  if(previous)return previous;
  const rows=[],end=i+indices[i];
  while(i<end){
   const a=indices[++i];
   rows.push({ax:r[a],ay:r[a+1],az:r[a+2],u:r[a+3],v:r[a+4],w:r[a+5],
    X:r[a+6],Y:r[a+7],Z:r[a+8],area:r[a+9],detail:r[a+10],det:r[a+11],
    density:r[a+12],terrain:!!r[a+13],id:r[a+14],nx:r[a+15],ny:r[a+16],nz:r[a+17]})
  }
  cache.set(key,rows);
  return rows
 }}
}
