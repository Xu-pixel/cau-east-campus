import {placeByName} from './campus.mjs';
import {neViews} from '../grade/neViews.mjs';

// A pin is [name, facade x/z, walkable entrance x/z, map label rank].
// A teleport can land across a large forecourt, well away from the entrance.
const radius=[22,28,22,15,29,17,14];
const reach=new Map([['图书馆',48],['体育馆',42],['国际学院',38],['东操场',43],['主楼',36],['商业街',29]]);
const {hypot,min,max,sin,cos}=Math;
const clamp=(n,l,r)=>max(l,min(r,n));
function approachDistance(x,z,a,b,c,d){
 const dx=c-a,dz=d-b;
 const f=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1),0,1);
 return hypot(x-a-dx*f,z-b-dz*f)
}
// Only a tap has to check the line of sight. Work in metres against the map's
// rectangular footprints, never against the full 3D meshes on the phone.
function entry(box,{origin:o,direction:d}){
 let near=0,far=70;
 for(const [i,x,dx] of [[0,o.x,d.x],[1,o.z,d.z]]){
  if(Math.abs(dx)<1e-6){
   if(x<box[i]||x>box[i+2])return Infinity
  }else{
   const a=(box[i]-x)/dx,b=(box[i+2]-x)/dx;
   near=max(near,min(a,b));far=min(far,max(a,b))
  }
 }
 return near<=far?near:Infinity
}
export function facadeHit(item,ray,buildings,altitude){
 if(!item?.box||ray.direction.y<-.05)return false;
 const distance=entry(item.box,ray);
 if(!Number.isFinite(distance)||distance<.25)return false;
 const {origin:o,direction:d}=ray;
 const height=o.y+distance*d.y-altitude(o.x+d.x*distance,o.z+d.z*distance);
 // Aim for the lower facade. Leave the paving, sky and rooftops to the camera.
 const top=item.name==='图书馆'?24:item.name==='体育馆'?16:item.box[4]===2?4:12;
 if(height<1.1||height>top)return false;
 return !buildings.some(box=>box!==item.box&&entry(box,ray)<distance-.2)
}
export function placeLocator(pins,forecourts,buildings){
 const stops=neViews.flatMap(([, [x,,z],,name])=>name?[[name,x,z,x,z,2]]:[]);
 const places=[...pins,...stops].map(pin=>{
  const [name,u,v,a,b]=pin,group=placeByName.get(name)?.[1]??5;
  const [c,d]=forecourts.get(name)||[a,b];
  const box=buildings.find(([l,n,r,s])=>u>=l&&u<=r&&v>=n&&v<=s);
  return {name,pin,group,u,v,a,b,c,d,box,range:reach.get(name)??radius[group]}
 });
 // Very close entrances take precedence. Further out, looking at a facade
 // across its own plaza is more meaningful than standing next to a lawn.
 function nearby([x,z],yaw,previous,preferred){
  const dx=sin(yaw),dz=-cos(yaw),matches=[];
  for(const item of places){
   const {name,u,v,a,b,c,d,range,box,group}=item;
   const front=hypot(x-a,z-b),center=hypot(x-u,z-v);
   const facing=((u-x)*dx+(v-z)*dz)/(center||1);
   const corridor=approachDistance(x,z,a,b,c,d);
   const edge=box?hypot(x-clamp(x,box[0],box[2]),z-clamp(z,box[1],box[3])):Infinity;
   const distance=min(front,center);
   const preferredView=name===preferred;
   if(!preferredView&&distance>range&&corridor>10&&edge>min(16,range))continue;
   if(!preferredView&&facing<-.45&&distance>11&&edge>6)continue;
   const along=front>3&&facing>.62&&hypot(c-a,d-b)>6;
   const basis=min(distance,edge+7,along?corridor+3:Infinity);
   const prominence=group===1||group===4||group===0?2:0;
   const score=preferredView?-1000:basis+min(12,center)*.6*(1-facing)-prominence-
    (previous===name?2.6:0)-(front<2.2?5:0)-(along&&corridor<4?4:0);
   matches.push({item,score})
  }
  matches.sort((left,right)=>left.score-right.score);
  return matches.slice(0,4).map(r=>r.item)
 }
 return {places,nearby}
}
