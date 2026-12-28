// World-space traces of regular use. Red/green in the existing ground map
// stay reserved for ambient shadow and lighting. We can share the same GPU
// binding for shelter and traffic without giving up a material texture.
import {altitude} from '../grade/relief.mjs';
import {vertexWriter} from '../grade/vertexWriter.mjs';
import {bridge,entranceRamp,hall} from '../grade/hallPlan.mjs';
const {min,max,floor,ceil,abs,round,sin,cos,hypot}=Math;
const clip=(x,lo,hi)=>max(lo,min(hi,x));
const px=x=>(566+(clip(x,-184,212)+184)*7+(x-clip(x,-184,212))*1.41)*.5;
const py=z=>(1070+(clip(z,-164,254)+164)*6.44+(z-clip(z,-164,254))*1.415)*.5;
const X=i=>-184+(clip(i,566,3338)-566)/7+(i-clip(i,566,3338))/1.41;
const Z=i=>-164+(clip(i,1070,3761.92)-1070)/6.44+(i-clip(i,1070,3761.92))/1.415;
export const debrisID=63;
export function useFields(){
 const edges=[],channels=[],inlets=[],markings=[];
 function collect(b){
  if(b.name==='29 地形/车道边线'||b.name==='29 地形/行人过街带'){
   const p=b.position;
   for(let j=0;j<b.index.length;j+=3){
    const a=b.index[j]*3,c=b.index[j+1]*3,d=b.index[j+2]*3;
    markings.push([p[a],p[a+2],p[c],p[c+2],p[d],p[d+2]])
   }
  }
  const kerb=b.name==='29 地形/车道路缘立面'||b.name==='29 地形/步道侧壁';
  const drain=b.name.startsWith('07 广场/')||b.name.startsWith('08 景观/');
  if(!kerb&&!drain)return;
  const {position:p,index:ids,color:c}=b;
  for(let i=0;i<ids.length;i+=3){
   const a=3*ids[i],b=3*ids[i+1],d=3*ids[i+2];
   const k=c[4*ids[i]+3];
   if(drain&&(k!==3||p[a+1]>.095||p[a+1]<-.045))continue;
   // Take only the long side of the original edge. A maximum operator
   // during rasterisation makes the coverage independent of tessellation.
   let u=a,v=b,span=0;
   for(const [l,r] of [[a,b],[b,d],[d,a]]){
    const q=(p[l]-p[r])**2+(p[l+2]-p[r+2])**2;
    if(q>span){span=q;u=l;v=r}
   }
   if(span<(kerb?.02:1.7))continue;
   if(drain&&min(abs(p[u]-p[v]),abs(p[u+2]-p[v+2]))>.36)continue;
   (kerb?edges:channels).push([p[u],p[u+2],p[v],p[v+2]])
  }
 }
 function bake(data,rgba,w,h){
  if(w!==1792||h!==2048)throw Error('Unexpected ground atlas size');
  const xs=Float32Array.from({length:w},(_,i)=>X(2*i+1)),zs=Float32Array.from({length:h},(_,i)=>Z(2*i+1));
  for(let i=3;i<rgba.length;i+=4)rgba[i]=0;
  // First rows, otherwise unused by the material masks. The shader needs
  // a relative height above grade even along the sloped northern streets.
  for(let j=0;j<=158;j++)for(let i=0;i<=119;i++){
   const offset=4*(j*w+i);
   rgba[offset+2]=round(clip((altitude(i*8-568,j*8-776)+3)/10,0,1)*255)
  }
  function line(x,z,X,Z,radius,weight,channel=2,drift=0){
   const a=X-x,b=Z-z,inv=1/max(.000001,a*a+b*b);
   const coarse=x< -184||x>212||z< -164||z>254;
   const r=max(coarse?1.18:.29,radius),v=r+abs(drift);
   const i0=max(0,floor(px(min(x,X)-v))),i1=min(w-1,ceil(px(max(x,X)+v)));
   const j0=max(159,floor(py(min(z,Z)-v))),j1=min(h-1,ceil(py(max(z,Z)+v)));
   for(let j=j0;j<=j1;j++){
    const dz=zs[j]-z;
    let ptr=4*(j*w+i0)+channel;
    for(let i=i0;i<=i1;i++,ptr+=4){
     const dx=xs[i]-x,t=clip((dx*a+dz*b)*inv,0,1);
     let u=dx-a*t,q=dz-b*t;
     if(drift){
      const d=drift*(.73*sin(.163*(xs[i]+zs[j]))+.33*sin(.597*(xs[i]-zs[j])))*Math.sqrt(inv);
      u-=b*d;q+=a*d
     }
     const f=1-(u*u+q*q)/(r*r);
     if(f>0)rgba[ptr]=max(rgba[ptr],round(255*weight*f*f))
    }
   }
  }
  function rim(x,z,l,d,r,f){
   const a=x-.5*l,b=x+.5*l,m=z-.5*d,n=z+.5*d;
   line(a,m,b,m,r,f);line(b,m,b,n,r,f);line(b,n,a,n,r,f);line(a,n,a,m,r,f)
  }
  // A thin contact seam and a wider, weaker fan for splash and grit.
  // Keeping the profiles separate avoids a continuous bright snow stripe.
  for(const edge of edges){line(...edge,.83,.535);line(...edge,.245,.98)}
  for(const edge of channels)line(...edge,.43,.91);
  // Runoff washes the casting clear, with residue further out.
  for(const [x,z] of inlets){
   line(x,z,x,z,.96,.47);
   line(x,z,x,z,.74,.98,3)
  }
  for(const [x,z,l,d,k] of data.map)rim(x,z,l,d,k===1?.51:.33,k===1?.92:.78);
  for(const [x,z,l,d,feather,s] of data.ao){
   if(s<.19||l>d*500||min(l,d)<.04)continue;
   if(max(l,d)<.75)line(x,z,x,z,.24+max(l,d)*.55,.85);
   else rim(x,z,l,d,clip(.15+feather*.23,.21,.88),min(.79,s+.17));
  }
  for(const [x,z,h,r] of data.plants){
   line(x,z,x,z,clip(r*.42,.78,1.45),.91);
   line(x,z,x,z,.53,1);
  }
  for(const {kind,points,width} of data.layout.ways){
   const road=kind==='road'||kind==='street';
   for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[u,v]=points[i],d=hypot(u-x,v-z);
    if(d<.2)continue;
    if(!road){line(x,z,u,v,width*.46,.67,3,.15);continue}
    const dx=(v-z)/d,dz=(x-u)/d;
    // Slight meander within the wheel paths. The marking paint picks up
    // chips in the same paths. Independent from the number of metres walked.
    for(let side of [-1,1]){
     const shift=width<4.95?0:side*width*.25;
     for(let tire of [-.765,.765]){
      const t=shift+tire;
      line(x+dx*t,z+dz*t,u+dx*t,v+dz*t,.76,.61,3,.14);
      line(x+dx*t,z+dz*t,u+dx*t,v+dz*t,.34,.98,3,.14)
     }
    }
   }
  }
  // Walks around the lecture hall and the accessible ramp use site metres.
  line(-161.31,-167.8,-161.31,-109.5,1.35,.71,3,.13);
  line(-166.89,-147.25,-158.9,-147.25,2.16,.73,3);
  const ramp=(entranceRamp.west+entranceRamp.east)*.5;
  line(ramp,entranceRamp.north,ramp,entranceRamp.south+.7,.66,.79,3);
  line(hall.west-1.1,hall.north-3.5,hall.west-1.1,hall.south,1.13,.65,3,.09);
  // The overhead walkway shelters the kerbs. Its footprint is independent
  // of the running direction of the road, and feathered against wind drift.
  const north=bridge.z-bridge.depth/2,south=bridge.z+bridge.depth/2;
  for(let j=floor(py(north));j<=ceil(py(south));j++){
   const dz=min(zs[j]-north,south-zs[j]);
   for(let i=floor(px(bridge.west));i<=ceil(px(bridge.east));i++){
    const shade=clip(min(dz,xs[i]-bridge.west,bridge.east-xs[i])/.93,0,1);
    const p=4*(j*w+i)+2;
    rgba[p]=round(rgba[p]*(1-.86*shade))
   }
  }
  // Walking corridors between the existing library, dormitory and main
  // walks. No geometry or navigable alignment is changed by these strokes.
  for(const [x,z,u,v,r] of [[1.2,-44.5,.8,-8,3.6],[-40,-3,66,-3,3.7],
    [-38.05,-136,-38.05,-41,2.75],[-38,-102.2,-29.18,-102.2,4],
    [71,-3.05,100.2,-3.05,3.9],[74.8,-49,74.8,52,1.39],[66.2,-49,66.2,55,1.42],
    [-48,4,60,4,2.15],[24.4,34.3,61.1,34.3,1.45],[13,-9,13,48,1.69],
    [-62.7,36,-62.7,-125,1.7]])line(x,z,u,v,r,.83,3,.23);
  return {edges:edges.length,channels:channels.length}
 }
 return {collect,bake,edges,inlets,markings}
}
// Small dry leaf clusters rest on the recut walking triangles. No alpha
// cards. Side-to-side folds, short petioles and an elevated central vein
// give each specimen its own silhouette even beside a low angled camera.
export function fallenLeaves(data,edges,emit){
 const {sample,material}=data.surface;
 let state=0x9527502;
 const rand=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296);
 const packed=vertexWriter(16384),pattern=[],locations=new Set();
 const palette=[0xb9762c,0xaf5324,0xc49837,0x8f5724,0xe6ab31,0xb18539,0xa57433,0x92733e,0xd49a32];
 const allowed=new Set([1,4,5,14,23]);
 let specimens=0;
 function add(x,z,fromKerb=false){
  const k=material(x,z);
  if(!allowed.has(k)||k===14&&!fromKerb||abs(x)<8&&abs(z)<10||
     x>160.2&&x<174.9&&z>30.91&&z<46.23)return;
  const id=round(x*17)+round(z*17)*24000;
  if(locations.has(id))return;
  const y=sample(x,z);
  if(!Number.isFinite(y)||abs(y-altitude(x,z))>.244)return;
  let yx=sample(x+.065,z),yz=sample(x,z+.065);
  if(!Number.isFinite(yx)||!Number.isFinite(yz)||abs(yx-y)>.009||abs(yz-y)>.009)return;
  yx=(yx-y)/.065;yz=(yz-y)/.065;
  if(abs(sample(x-.059,z)-y)>.011||abs(sample(x,z-.059)-y)>.011)return;
  locations.add(id);
  const type=rand(),L=.054+.083*rand(),W=L*(type<.44?.182:type<.71?.312:.356);
  const color=palette[floor(rand()*palette.length)],a=rand()*6.283185,c=cos(a),s=sin(a);
  const sway=rand()-.5,curl=.004+.011*rand(),gain=.78+.29*rand(),rank=1+floor(rand()*253);
  const off=.0023+.0013*rand();
  const vert=(u,v,b,light,vein)=>{
   const dx=(u-.5)*L*c-W*v*s,dz=(u-.5)*L*s+W*v*c;
   const lift=off+curl*(b+.21*abs(v));
   const slope=(u-.4)*.42,tilt=v*.34+sway*.29;
   const nx=-yx-c*slope+tilt*s,nz=-yz-s*slope-tilt*c;
   const n=127/hypot(nx,1,nz);
   let tint=0;
   for(const shift of [16,8,0])tint=(tint<<8)+min(255,round((color>>shift&255)*light*gain));
   return packed.vertex([x+dx,y+yx*dx+yz*dz+lift,z+dz],[nx,1,nz],tint,debrisID,rank,vein,n)
  };
  const widths=type<.44?[.065,.69,1,.74,.37,.02]:type<.71?[.04,.57,.88,1,.986,.13]:[.035,.379,1,.58,.674,.018];
  let last;
  for(let row=0;row<6;row++){
   const t=row/5,spread=widths[row],bend=sway*t*t,arch=.39*(t-.33)**2+.04;
   const next=[-1,0,1].map(side=>{
    const tip=type>=.71&&side&&row===2?.105:0;
    const u=t+tip+(side?t*.066*(rand()-.5):0);
    return vert(u,bend+side*spread*(.869+.208*rand()),arch+(side?.052+.15*rand():.225)*spread,.862+.091*t+.063*side+.094*rand(),side?0:255)
   });
   // All species share the same six rows and petiole. Save the index
   // pattern once, then expand it directly into the final transfer buffer.
   if(!last){
    const stalk=vert(-.231,.059,.04,.62,0);
    if(!specimens)pattern.push(stalk,next[0],next[2])
   }else if(!specimens)for(let j=0;j<2;j++)pattern.push(last[j],last[j+1],next[j],last[j+1],next[j+1],next[j]);
   last=next
  }
  specimens++
 }
 function drift(x,z,n,r,road=false){
  for(let i=0;i<n;i++){
   const a=rand()*6.283185,q=r*(.14+.86*rand());
   add(x+cos(a)*q,z+sin(a)*q*.683,road)
  }
 }
 // The edge closest to each tree is a trap for wind-blown leaves.
 // Keep the carriageway and the centre of each crosswalk clear.
 const cells=new Map(),key=(x,z)=>floor(x/5)+floor(z/5)*4096;
 for(const [x,z] of data.plants)for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
  const cell=key(x+5*i,z+5*j);if(!cells.has(cell))cells.set(cell,[]);
  cells.get(cell).push([x,z])
 }
 const seen=new Set();
 for(const [x,z,u,v] of edges){
  const len=hypot(u-x,v-z);if(len<.27)continue;
  const n=ceil(len/1.45);
  for(let i=0;i<n;i++){
   const a=(i+.21+.58*rand())/n,X=x+(u-x)*a,Z=z+(v-z)*a;
   const id=round(X*.79)+round(Z*.79)*4096;
   if(seen.has(id))continue;
   seen.add(id);
   if(!cells.get(key(X,Z))?.some(([j,l])=>(j-X)**2+(l-Z)**2<21.4)||rand()>.68)continue;
   const offset=(rand()<.48?1:-1)*(.103+.15*rand())/len;
   drift(X+(v-z)*offset,Z-(u-x)*offset,2+floor(5*rand()),.244,true)
  }
 }
 for(const [x,z,h,r] of data.plants){
  if(h<2.8)continue;
  for(let i=0;i<7;i++){
   const a=rand()*6.283185,d=.73+.91*rand()*min(r,3.5);
   drift(x+cos(a)*d+.35,z+sin(a)*d,1+floor(rand()*3.7),.2+rand()*.468)
  }
 }
 for(const [x,z,w,d,t] of data.map){
  if(t!==1&&t!==0||w*d<1.65)continue;
  for(let i=0;i<min(24,ceil((w+d)*1.23));i++){
   const side=rand()>.5?1:-1,b=rand()<w/(w+d);
   const off=side*(.115+rand()**2*.46);
   const u=x+(b?(rand()-.5)*w:w*side*.5+off),v=z+(b?d*side*.5+off:(rand()-.5)*d);
   drift(u,v,1+floor(rand()*3.6),.224)
  }
 }
 for(const [x,z,w,d,f] of data.ao){
  if(f!==.76||min(w,d)>.99)continue;
  for(let i=0;i<8;i++){
   const side=(rand()<.5?1:-1)*(.298+rand()*.329);
   drift(x+(w>d?(rand()-.5)*w:side),z+(w>d?side:(rand()-.5)*d),1+floor(rand()*3.4),.271)
  }
 }
 if(specimens){
  const index=new Uint32Array(specimens*pattern.length),stride=packed.size/specimens;
  for(let i=0,k=0;i<specimens;i++)for(let j=0;j<pattern.length;j++)index[k++]=i*stride+pattern[j];
  emit({name:'30 校园/路缘、座椅与树下的落叶',...packed.finish(),index,shadow:false})
 }
 return specimens;
}
// A small set of cast-iron inlets. Search perpendicular to each road
// for an actual kerb face. Do not plant them in junctions or on ramps.
export function roadInlets(data,markings,emit){
 const {sample,material}=data.surface,locs=[];
 const position=[],color=[],normal=[],uv=[],index=[];
 function drain(x,z,u,v,side){
  const dx=v*side,dz=-u*side;
  const mat=(s,t)=>material(x+s*u+t*dx,z+s*v+t*dz);
  if(mat(0,0)!==14)return;
  let t=1.62;
  while(t<7.5&&mat(0,t)===14)t+=.0625;
  if(t>=7.5||mat(0,t)!==1)return;
  for(const q of [-1.24,-.51,.51,1.24]){
   if(mat(q,t+.041)!==1||mat(q,t-.12)!==14)return
  }
  // Reject flat crossings even if the kerb strip passes through them.
  let low=t-.0625;
  for(let i=0;i<9;i++){const mid=(t+low)*.5;if(mat(0,mid)===14)low=mid;else t=mid}
  const r=t-.148,xx=x+r*dx,zz=z+r*dz,y=sample(xx,zz);
  if(!Number.isFinite(y)||sample(x+dx*(t+.053),z+dz*(t+.053))-y<.042)return;
  if(locs.some(([a,b])=>hypot(xx-a,zz-b)<17))return;
  // Project the nearby marking triangles into the inlet's own frame.
  // A 12 mm buffer around the casting must stay clear of all road paint.
  for(const [a,b,c,d,e,f] of markings){
   if(xx<min(a,c,e)-.45||xx>max(a,c,e)+.45||zz<min(b,d,f)-.45||zz>max(b,d,f)+.45)continue;
   const a0=(a-xx)*u+(b-zz)*v,b0=(c-xx)*u+(d-zz)*v,c0=(e-xx)*u+(f-zz)*v;
   if(min(a0,b0,c0)>.407||max(a0,b0,c0)<-.407)continue;
   const a1=(a-xx)*dx+(b-zz)*dz,b1=(c-xx)*dx+(d-zz)*dz,c1=(e-xx)*dx+(f-zz)*dz;
   if(min(a1,b1,c1)<=.127&&max(a1,b1,c1)>=-.127)return;
  }
  const quad=[];
  for(const i of [0,1,2,3]){
   const a=i===0||i===3?0:1,b=i<2?0:1;
   const m=(a-.5)*.79,n=(b-.5)*.23;
   const X=xx+m*u+n*dx,Z=zz+m*v+n*dz;
   const h=sample(X,Z);
   if(material(X,Z)!==14||!Number.isFinite(h)||abs(h-y)>.044)return;
   quad.push([X,h+.0043,Z])
  }
  const first=position.length/3;
  for(const p of quad){position.push(...p);color.push(83,85,81,64);normal.push(0,127,0)}
  uv.push(0,0,255,0,255,255,0,255);
  index.push(first,first+1,first+2,first,first+2,first+3);
  locs.push([xx,zz])
 }
 for(const [x,z,s] of [[70.65,11.18,1],[70.65,30.32,-1],[-54.99,-35.8,1],[-54.99,21.27,-1]])drain(x,z,0,1,s);
 for(const {kind,width,points} of data.layout.ways){
  if(kind!=='road'||width<5.8)continue;
  for(let j=1;j<points.length;j++){
   const [x,z]=points[j-1],[a,b]=points[j],length=hypot(a-x,b-z);
   const u=(a-x)/length,v=(b-z)/length;
   for(let d=15;d<length-6;d+=33.7)drain(x+d*u,z+d*v,u,v,sin(x+z+d*.092)>0?1:-1)
  }
 }
 if(index.length)emit({name:'31 校园/路缘雨水篦',position:Float32Array.from(position),color:Uint8Array.from(color),
   normal:Int8Array.from(normal),uv:Uint8Array.from(uv),index:Uint16Array.from(index),shadow:false});
 return locs
}
