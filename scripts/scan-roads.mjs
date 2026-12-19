import {mkdirSync,writeFileSync} from 'node:fs';
import {build} from '../grade/site.mjs';
import {lowPad,sampleKey,planeGrid} from '../grade/relief.mjs';
mkdirSync('artifacts/roads', {recursive: true});
const surfaces=[];
let faces=0,pts=0;
const data=build({webLOD:true,undraped:true,emit:b=>{
 const {name,position:p,faces:fs,color:c}=b;
 if(!fs?.length)return;
 let k=0;
 for(let n of fs){
  const kind=c[(k/3)*4+3];faces++;pts+=n;
  if(lowPad(p,k,n,kind)){
   const cc=(c[k/3*4]<<16)+(c[k/3*4+1]<<8)+c[k/3*4+2];
   surfaces.push([name,kind,cc,sampleKey(p,k,n,kind),Array.from(p.slice(k,k+3*n))])
  }
  k+=3*n
 }
 if(k!==p.length)console.log('indexed',name,k,p.length);
}});
writeFileSync('artifacts/roads/scan.json',JSON.stringify({...data,grid:planeGrid(),surfaces}));console.log(faces,pts,surfaces.length,data.layout.ways.length,data.bounds);
