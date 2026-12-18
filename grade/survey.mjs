import {rx,rz,ry,aptMesh} from './residence.mjs';
// Metric construction grid. The old detail meshes are authored in local block
// coordinates. Resolve these lines once, before rendering or exporting. Distances,
// walking speed, navigation and collision always use the resulting site metres.
// Source: 1536 x 2136 existing-conditions sheet. Only ONE similarity transform
// maps final site metres to paper. No local image warping in the verifier.
export const paperScale=224/150;
const c=Math.cos(.032),s=Math.sin(.032);
export function planPt(x,z){return [961+paperScale*(x*c+z*s),1160+paperScale*(z*c-x*s)]}
export function surveyPt(u,v){return [((u-961)*c-(v-1160)*s)/paperScale,((u-961)*s+(v-1160)*c)/paperScale]}
export const eastLines=[
 [-550,-565],[-512,-527],[-487,-500.87],[-485,-496.8],[-477,-489.6],
 [-445,-449],[-408,-421],[-387,-406.8],[-334,-367.6],[-327,-352.7],[-303,-326],
 [-298,-317.28],[-279,-296.37],[-258,-274],[-216,-223.31],[-211,-218.35],
 [-152,-168.25],[-141,-157.3],[-125.4,-135.9],[-111.9,-121.6],
 [-98,-109.4],[-78.5,-91.94],[-67.35,-74.1],[-65.85,-72.98],[-58,-63.2],
 [-50.5,-54.99],[-43,-46.8],[-29.4,-29.55],[-14,-14],[15,15],[49.4,53.55],
 [59,66.9],[62.1,70.65],[69,78.1],[75,82.9],[94,101.74],[99,106.74],
 [105.24,108.35],[151.5,153.2],[197.76,198.05],[207,208.7],[217,218.7],
 [244,241.3],[284,287.6],[343,339.8],[373,370]
];
export const southLines=[
 [-766,-768],[-678,-678.8],[-559,-562.2],[-483,-487],[-349,-353.11],
 [-310,-320.5],[-290,-306.4],[-267,-288.36],[-196,-215.1],[-165.5,-176.16],
 [-139,-148.55],[-133,-141.45],[-112,-117],[-100.915,-103.63],[-90.51,-92.91],[-59,-59],
 [-46,-46],[-34.25,-33.72],[-13.72,-13.16],[-8,-8],[7,7],[30,39.2],
 [43,55.4],[44.7,57.7],[47.5,60.55],[65.6,78.65],[108,122.1],[139,153.64],
 [160,174.15],[222,235.1],[238,251.1],[285,307.74],[311,335.6],[329.5,353.98],
 [347,370.6],[365,387.8],[405,417.6],[413,425.69],[434,448.2],[464,478.2]
];
function axis(lines,reverse=false){
 const t=lines.map(p=>p[+reverse]),d=lines.map(p=>p[1-Number(reverse)]),m=[];
 for(let i=0;i<t.length-1;i++){
  if(t[i+1]<=t[i]||d[i+1]<=d[i])throw Error('Fold in metric grid');
  m.push((d[i+1]-d[i])/(t[i+1]-t[i]))
 }
 let last=0;
 return x=>{
  let i=last;
  if(x<t[i]||x>t[i+1]){
   let l=0,h=t.length-1;
   while(h-l>1){let k=(l+h)>>1;if(x<t[k])h=k;else l=k}
   i=last=l
  }
  return d[i]+(x-t[i])*m[i]
 }
}
export const SX=axis(eastLines);
export const SZ=axis(southLines);
export const DX=axis(eastLines,true);
export const DZ=axis(southLines,true);
// The northern frontage of apartment 3 lines up with the lane on the
// east bank of the library block. Its depth differs from the library's.
export const dormLines=[[-165,-177],[-139,-148.55],[-66,-50.4],[-60.45,-46.1],[-50.8,-39.9],[-38.73,-32.8],[-29,-26.9],[-20,-20]];
const dormZ=axis(dormLines),dormLocal=axis(dormLines,true);
export function ZAt(x,z){return x>=59&&z>=-139&&z< -20?dormZ(z):SZ(z)}
export function localZ(x,z){return x>=59&&z>=-148.55&&z< -20?dormLocal(z):DZ(z)}
export function metric([x,z]){return [SX(x),ZAt(x,z)]}
export function localPoint(u,v){const [x,z]=surveyPt(u,v);return [DX(x),localZ(DX(x),z)]}
export function toSiteCamera(a){if(!a)return a;let [x,y,z,u,v,w,fov]=a;return [SX(x),y,ZAt(x,z),SX(u),v,ZAt(u,w),fov]}
export function fitMesh(b){
 const p=b.position;
 if(b.name.startsWith("11 东翼实尺")||b.name.startsWith('29 地形'))return b;
 if(b.name.startsWith("11 三号公寓/")||b.name.includes("三号公寓 · "))return aptMesh(b);
 for(let i=0;i<p.length;i+=3){p[i+2]=ZAt(p[i],p[i+2]);p[i]=SX(p[i])}
 return b
}
function rect(row){const [x,z,r,b,...tail]=row;if(row.court)return [rx(x),rz(z),rx(r),rz(b),...tail];return [SX(x),ZAt((x+r)*.5,z),SX(r),ZAt((x+r)*.5,b),...tail]}
function extent(row){
 const [x,z,w,d,...tail]=row;
 if(row.court){
  const l=rx(x-w/2),r=rx(x+w/2),n=rz(z-d/2),s=rz(z+d/2);
  return [(l+r)/2,(n+s)/2,r-l,s-n,...tail]
 }
 const l=SX(x-w/2),r=SX(x+w/2),n=ZAt(x,z-d/2),s=ZAt(x,z+d/2);
 // Light pools follow a point source even if their radius crosses a survey break.
 if(row.anchor)return [SX(x),ZAt(x,z),r-l,s-n,...tail];
 return [(l+r)/2,(n+s)/2,r-l,s-n,...tail]
}
export function fitData(data){
 const a=data.layout;
 for(const k of ['engineering','pads','buildings','parks','courts'])a[k]=a[k].map(rect);
 for(const k of ['river','upper','center'])a[k]=a[k].map(metric);
 a.gates=a.gates.map(([name,x,z,d])=>[name,SX(x),SZ(z),d]);
 a.pins=a.pins.map(([name,x,z,u,v,rank])=>[name,SX(x),ZAt(x,z),SX(u),ZAt(u,v),rank]);
 for(const w of a.ways)w.points=w.points.map(metric);
 data.obstacles=data.obstacles.map(rect);
 for(const k of ['map','ao','lights'])data[k]=data[k].map(extent);
 if(data.snowSupports)data.snowSupports=data.snowSupports.map(extent);
 data.plants=data.plants.map(([x,z,...rest])=>[SX(x),ZAt(x,z),...rest]);
 data.info=data.info.map(q=>q.court?[rx(q[0]),ry(q[1]),rz(q[2]),...q.slice(3)]:[SX(q[0]),q[1],ZAt(q[0],q[2]),...q.slice(3)]);
 for(const t of data.signs){
  if(t.court){t.x=rx(t.x);t.z=rz(t.z);t.y=ry(t.y);continue}
  if(t.dir==='w'||t.dir==='e')t.w=SZ(t.z+t.w*.5)-SZ(t.z-t.w*.5);
  else if(t.dir!=='ground')t.w=SX(t.x+t.w*.5)-SX(t.x-t.w*.5);
  t.z=ZAt(t.x,t.z);t.x=SX(t.x)
 }
 return data
}
