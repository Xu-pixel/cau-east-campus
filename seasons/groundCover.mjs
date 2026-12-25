import {withRideParking} from './rideCourse.mjs';
import {coverPatches} from './groundCoverIndex.mjs';
import {coverMaterial,coverShape} from './groundCoverShape.mjs';

const layer=21,margin=1.8;
const ranges=[0,12,20,27];
const budgets=[[0,255,620,1080],[0,180,520,900]];
const {min,max,round}=Math;
function bank(engine,material,leaf){
 const {T,scene}=engine,g=coverShape(T,leaf);
 const budget=budgets[Number(leaf)],cap=budget[3];
 function buffer(name){
  const a=new T.InstancedBufferAttribute(new Float32Array(4*cap),4);
  a.setUsage(T.DynamicDrawUsage);
  g.setAttribute(name,a);return a
 }
 const roots=buffer('socket'),basis=buffer('orientation'),colours=buffer('colourReach');
 const mesh=new T.Mesh(g,material);
 mesh.layers.set(layer);mesh.visible=false;mesh.frustumCulled=false;
 mesh.matrixAutoUpdate=false;mesh.castShadow=false;mesh.renderOrder=2;
 mesh.name=leaf?'林下 · 碎叶与银杏':'林下 · 麦冬与草穗';
 g.instanceCount=0;scene.add(mesh);
 const candidates=[];
 function flush(quality,season,lamp,snow){
  const cold=season===3,autumn=season===2;
  let count=candidates.length,cutoff=1;
  const limit=budget[quality];
  if(count>limit){
   // If a dense grove reaches the budget, fade its outermost roots
   // to zero at the first omitted root rather than cutting a visible ring.
   candidates.sort((a,b)=>a.relative-b.relative);
   cutoff=max(.00001,min(1,candidates[limit].relative));
   count=limit
  }
  for(let i=0;i<count;i++){
   const p=candidates[i],u=p.tone,s=p.shade;
   let red,green,blue;
   if(leaf){
    red=.125+.205*u;green=.058+.127*u*u;blue=.021+.046*u;
    if(autumn){red*=1.26;green*=1.16}
    else if(!cold){red*=.72;green*=.89}
   }else if(cold){
    red=.173+.207*u;green=.125+.134*u;blue=.048+.086*u;
    if(u<.23){red=.109;green=.129;blue=.041}
   }else if(autumn){
    red=.136+.194*u;green=.181+.065*u;blue=.042+.016*u
   }else{
    red=.055+.069*u;green=.106+.119*u;blue=.019+.024*u;
    if(season===0)green*=1.16
   }
   const light=(1-lamp)*(engine.N?1.39:.81),amber=lamp*p.light;
   const r=red*s*(light+lamp*.069+amber*.91);
   const b=blue*s*(light*.93+lamp*.148+amber*.33);
   const v=green*s*(light*.98+lamp*.089+amber*.69);
   const scale=p.scale*(snow?.91:leaf?1:(cold?1.1:.91)*(quality===3?1.23:1));
   roots.setXYZW(i,p.x,p.y,p.z,scale);
   basis.setXYZW(i,p.cos,p.sin,p.sx,p.sz);
   colours.setXYZW(i,r,v,b,1/(p.far*p.far*cutoff))
  }
  g.instanceCount=count;mesh.visible=count>0;
  if(count)for(const a of [roots,basis,colours]){
   a.clearUpdateRanges();a.addUpdateRange(0,count*4);a.needsUpdate=true
  }
  candidates.length=0;
  return count
 }
 return {mesh,g,budget,candidates,flush,triangles:g.index.count/3}
}

// Render only from the player's camera. Solar, sky, planar reflection and
// static geometry passes never see these foreground meshes.
export function createGroundCover(engine,nav){
 const {cam,data,scene}=engine;
 let plants;
 function prime(){plants??=coverPatches(withRideParking(data),scene.children,nav,stats)}
 const material=coverMaterial(engine);
 const grass=bank(engine,material,false),leaves=bank(engine,material,true);
 const stats={faces:0,trees:0,beds:0,visited:0,roots:0,plots:0,quality:0,tufts:0,leafGroups:0,triangles:0,drawCalls:0,refreshes:0};
 cam.layers.enable(layer);
 let previousX=Infinity,previousY=Infinity,previousZ=Infinity,last=-1;
 function hide(){
  const changed=grass.mesh.visible||leaves.mesh.visible;
  grass.mesh.visible=leaves.mesh.visible=false;
  stats.quality=stats.tufts=stats.leafGroups=stats.triangles=stats.drawCalls=0;
  last=-1;
  return changed
 }
 function update({x,z,y=cam.position.y,season=3,weather=0,quality=2,lamp=0,mode=0,active=false}){
  quality=max(0,min(3,round(quality)));
  const radius=ranges[quality];
  if(!quality||mode===2||y>radius+7||!Number.isFinite(x+y+z))return hide();
  prime();
  const snow=weather===3;
  lamp=max(0,min(1,lamp));
  const signature=round(lamp*1000)+1024*(season+4*(weather+4*quality));
  const step=active?margin:1;
  if(last===signature&&(x-previousX)**2+(z-previousZ)**2+(y-previousY)**2<step*step)return false;
  previousX=x;previousY=y;previousZ=z;last=signature;
  const density=quality===1?.6:quality===2?.88:1;
  const litter=snow?0:season===2?1:season===3?.87:.17;
  plants.nearby(x,z,radius+margin,p=>{
   if(p.rank>=density*(p.leaf?litter:snow?.44:1))return;
   const d=(x-p.x)**2+(z-p.z)**2+(y-p.y)**2;
   const far=radius*(.99-.31*p.rank)*(p.leaf?.85:p.field?.67:1);
   if(d>(far+margin)**2)return;
   p.far=far;p.relative=d/(far*far);
   (p.leaf?leaves:grass).candidates.push(p)
  },snow?0:radius*.67+margin);
  stats.quality=quality;stats.refreshes++;
  stats.tufts=grass.flush(quality,season,lamp,snow);
  stats.leafGroups=leaves.flush(quality,season,lamp,snow);
  stats.triangles=stats.tufts*grass.triangles+stats.leafGroups*leaves.triangles;
  stats.drawCalls=Number(grass.mesh.visible)+Number(leaves.mesh.visible);
  return true
 }
 function dispose(){
  hide();cam.layers.disable(layer);
  for(const {mesh,g} of [grass,leaves]){scene.remove(mesh);g.dispose()}
  material.dispose()
 }
 return {prime,update,stats,dispose}
}
