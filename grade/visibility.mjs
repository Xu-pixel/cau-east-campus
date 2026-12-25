import {SX,ZAt,DX} from './survey.mjs';
import {northWingWest} from './facultyPlan.mjs';
import * as T from 'three';

import {partitionMesh} from './partition.mjs';

export function campusMeshes(scene,material){
 const parts=[];
 function attach(b){
  const {name,zone,cover,tree,street,snow,season}=b;
  const railing=name.endsWith(' · 环廊玻璃'),peony=name.endsWith(' · 牡丹花冠')||name.endsWith(' · 谷仓花瀑'),vine=name.endsWith(' · 水塔攀藤叶');
  const attrs={position:new T.BufferAttribute(b.position,3),normal:new T.BufferAttribute(b.normal,b.normal.length===b.position.length?3:4,true),
               tint:new T.BufferAttribute(b.color,4),uv:new T.BufferAttribute(b.uv,2,true)};
  for(const c of b.cells){
   const box=new T.Box3().copy(c.box);
   const g=new T.BufferGeometry();
   for(const key in attrs)g.setAttribute(key,attrs[key]);
   g.setIndex(new T.BufferAttribute(c.index,1));
   const detailStart=c.detailStart??0;
   if(detailStart)g.setDrawRange(detailStart,Infinity);
   g.boundingBox=box;g.boundingSphere=box.getBoundingSphere(new T.Sphere());
   const m=new T.Mesh(g,material);
   m.name=name;m.castShadow=b.shadow;m.matrixAutoUpdate=false;
   const lod=b.hasLod?c.lod:null,far=b.hasFar?c.far:null;
   m.userData={season,zone,tree,cover,street,snow,railing,peony,vine,land:zone===7||zone===29,
     box,lod,far,detailStart,full:g};
   scene.add(m);parts.push(m)
  }
 }
 return {parts,attach,emit:b=>attach(partitionMesh(b))}
}

// Rectangles strictly INSIDE opaque masses from site, dorm and engineering.
// Test both extreme depths of a target box against one separating plane.
// The resulting projected interval contains all eight corners. Only reject
// the box when every ray goes through the same wall, never a doorway.
const cores=[
 [-24,48,-130,-50,34.7],[-125.1,-66.15,-34.04,-13.95,26.8],
 [DX(northWingWest)+.3,-67.63,-111.03,-90.8,26.8],[-97.76,-79.83,-90.49,-34.29,27.3],
 [-200.5,-92.3,16.88,28.6,22.21],
 [-82,-62.18,10.3,22.9,12.68],
 [-139.6,-119.1,28.95,48.77,11.31],
 [-196.25,-66.6,49.3,68.15,17.26],
 [9.55,79.2,126.4,221.4,15.86],
 [9,75.6,66.6,104.4,6.53],[16,74,104.9,125.2,14.62]
].map(([x,r,z,b,h])=>[SX(x),SX(r),ZAt(x,z),ZAt(x,b),h]);
cores.push([102.5,118.1,-45,39.2,47.8],[79.8,101.9,-45,-29,47.8],[79.8,101.9,22.9,39.2,47.8],[119,163,23,39.2,47.8]);
function inside(p,lo,hi,t,u,a,b){
 return p+Math.min((lo-p)*t,(lo-p)*u)>a&&p+Math.max((hi-p)*t,(hi-p)*u)<b
}
export function hiddenByBuilding(p,box){
 const a=box.min,b=box.max;
 for(const [x,X,z,Z,h] of cores){
  let plane=p.x<x&&a.x>x?x:p.x>X&&b.x<X?X:null;
  if(plane!==null){
   const t=(plane-p.x)/(a.x-p.x),u=(plane-p.x)/(b.x-p.x);
   if(inside(p.z,a.z,b.z,t,u,z,Z)&&inside(p.y,a.y,b.y,t,u,-.07,h))return true
  }
  plane=p.z<z&&a.z>z?z:p.z>Z&&b.z<Z?Z:null;
  if(plane!==null){
   const t=(plane-p.z)/(a.z-p.z),u=(plane-p.z)/(b.z-p.z);
   if(inside(p.x,a.x,b.x,t,u,x,X)&&inside(p.y,a.y,b.y,t,u,-.07,h))return true
  }
 }
 return false
}

export function viewFilter(parts){
 const frustum=new T.Frustum(),vp=new T.Matrix4();
 // Keep shadows and environment probes independent of the player's position.
 function restore(active){
  for(const m of parts){
   const d=m.userData;
   m.visible=d.active=active(m);
   m.geometry.setDrawRange(d.detailStart,Infinity);
   m.frustumCulled=true
  }
 }
 // A visitor queries an alternate view without changing the live draw list.
 function select(camera,eye,fast,pass,clip=null,visit=null){
  const reflection=pass!==0,facade=pass>=2;
  frustum.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),camera.coordinateSystem,camera.reversedDepth);
  const zoom=Math.max(1,Math.min(1.75,.74/Math.tan(camera.fov*Math.PI/360)));
  for(const m of parts){
   const d=m.userData,box=d.box;
   if(!visit)m.visible=false;
   if(!d.active||!frustum.intersectsBox(box))continue;
   if(reflection){
    if(d.cover||d.railing||(!facade&&d.land))continue;
    // Test the positive vertex of each cell against the actual mirror plane.
    // A crossing triangle stays in the batch and is clipped by the shader.
    if(clip){
     const a=box.min,b=box.max;
     if(clip.x*(clip.x>0?b.x:a.x)+clip.y*(clip.y>0?b.y:a.y)+clip.z*(clip.z>0?b.z:a.z)+clip.w<.033)continue
    }else if(facade?(pass===3?box.min.x>105.05:box.max.z< -45.38):box.max.y<.065)continue
   }else if(hiddenByBuilding(eye,box))continue;
   const range=box.distanceToPoint(eye)/zoom;
   if(d.zone===30&&(reflection||range>48))continue;
   if(d.cover&&range>(fast?(d.zone===8?54:27):58))continue;
   if(d.street&&range>(reflection?(fast?46:65):fast?106:158))continue;
   if(fast){
    if(d.snow&&range>(reflection?26:74))continue;
    if(d.tree&&range>(reflection?135:315))continue
   }
   if(d.lod!==null){
    const coarse=d.far!==null&&fast&&range>(reflection?27:d.tree?62:69);
    const medium=(reflection&&range>15)||range>(fast?(d.tree?34:48):82);
    const count=coarse?d.far:medium?d.lod:Infinity;
    if(!count)continue;
    if(!visit)m.geometry.setDrawRange(count===Infinity?d.detailStart:0,count)
   }
   if(visit){visit(m);continue}
   // The exact jittered camera was used above, including in reflected views.
   m.frustumCulled=false;m.visible=true
  }
 }
 return {restore,select}
}
