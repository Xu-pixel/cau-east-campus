import {altitude} from './relief.mjs';

export const flightLimit=80;
const {floor,min,max,exp,ceil}=Math;
const clamp=(n,l,r)=>max(l,min(r,n));

// Build once before releasing CPU mesh storage. World-space triangles are available even for
// culled buildings. Half-metre cells also catch thin parapets and overhangs.
export function roofGrid(bounds,meshes){
 const [left,right,north,south]=bounds;
 const width=ceil(2*(right-left)),rows=ceil(2*(south-north));
 const grid=new Uint8Array(width*rows);
 const col=x=>floor(2*(x-left)),row=z=>floor(2*(z-north));
 for(const {userData:{zone,full}} of meshes){
  if(!full||!(zone<=6||zone>=10&&zone<=13||zone===19||zone===20||zone===22||zone>=25&&zone<=27))continue;
  const p=full.attributes.position.array,idx=full.index.array;
  for(let i=0;i<idx.length;i+=3){
   const a=idx[i]*3,b=idx[i+1]*3,c=idx[i+2]*3;
   const h=ceil(max(p[a+1],p[b+1],p[c+1])*2);
   if(h<=4)continue;
   // Conservative footprint. The source walls and roof strips follow the
   // survey grid. Keep a half-cell margin beyond their outermost edge.
   const l=max(0,col(min(p[a],p[b],p[c])-.25)),r=min(width-1,col(max(p[a],p[b],p[c])+.25));
   const n=max(0,row(min(p[a+2],p[b+2],p[c+2])-.25)),s=min(rows-1,row(max(p[a+2],p[b+2],p[c+2])+.25));
   for(let z=n;z<=s;z++){
    const end=z*width+r;
    for(let j=z*width+l;j<=end;j++)if(grid[j]<h)grid[j]=h
   }
  }
 }
 return (x,z)=>grid[row(z)*width+col(x)]*.5
}

// Height is always relative to the continuous campus terrain. Facing down
// does not bleed off altitude. The walking rig never runs in this mode.
export function flightController(bounds,meshes){
 const [l,r,n,s]=bounds;
 let roof,level=0,rise=0,goal=0,blocked=false;
 function prime(){roof??=roofGrid(bounds,meshes)}
 function floorAt(x,z){
  prime();
  const top=roof(x,z);
  return top?max(3,top+1.2-altitude(x,z)):3
 }
 const clearLanding=(x,z)=>floorAt(x,z)===3;
 function start(p,height=0){
  p[0]=clamp(p[0],l+.5,r-.5);p[1]=clamp(p[1],n+.5,s-.5);
  level=clamp(height,floorAt(...p),flightLimit);
  goal=height||level>=20?0:20;rise=0;blocked=false
 }
 function stop(){level=goal=rise=0;blocked=false}
 function brake(){rise=goal=0;blocked=false}
 function step(p,dt,vx,vz,vertical,fast){
  const old=level;
  if(vertical)goal=0;
  const climb=goal?clamp((goal-level)*4,0,16):vertical*(fast?24:10);
  rise+=(climb-rise)*(1-exp(-dt*10));
  if(Math.abs(rise)<.015)rise=0;
  const minimum=floorAt(...p);
  level=clamp(level+rise*dt,minimum,flightLimit);
  if(goal&&level>=goal-.025){level=max(goal,minimum);brake()}
  if(rise&&(rise>0?level===flightLimit:level===minimum))rise=0;
  const x=clamp(p[0]+vx*dt,l+.5,r-.5),z=clamp(p[1]+vz*dt,n+.5,s-.5);
  // Substeps in the main loop are <= 1/90 s, even when rendering stalls.
  // Slide along walls instead of jumping to rooftop height.
  if(x!==p[0]&&level>=floorAt(x,p[1]))p[0]=x;
  if(z!==p[1]&&level>=floorAt(p[0],z))p[1]=z;
  blocked=x!==p[0]||z!==p[1];
  return level!==old
 }
 return {prime,start,stop,brake,step,clearLanding,get height(){return level},get blocked(){return blocked}}
}
