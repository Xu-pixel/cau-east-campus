// Local X is across the shoot, Y runs out to the bud, Z is crown depth.
// Share the blade outline with the filtered summer canopy.
import {atlasFrames,planeRim,tulipRim} from '../grade/leafShapes.mjs';
const add=(a,b,k=1)=>[a[0]+k*b[0],a[1]+k*b[1],a[2]+k*b[2]];
const sub=(a,b)=>add(a,b,-1);
const mul=(a,k)=>a.map(x=>x*k);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit=a=>mul(a,1/(Math.hypot(...a)||1));
const lerp=(a,b,t)=>add(a,sub(b,a),t);
const {sin,cos}=Math;
export function twigTemplate(family,variant=0){
 const fan=family==='ginkgo'||family===true;
 const compound=family==='pagoda'||family===false;
 const needle=family==='needle';
 const lobes=family==='plane'?planeRim:family==='tulip'?tulipRim:null;
 let seed=29117+variant*151+(fan?183:lobes?341:needle?730:0);
 const rand=(a=0,b=1)=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return a+(b-a)*seed/4294967296};
 const position=[],normal=[],uv=[],bend=[],index=[];
 let leaves=0;
 function vert(p,n,u,v,root,phase){
  const id=position.length/3;
  position.push(...p);normal.push(...unit(n));uv.push(u,v);
  bend.push(...sub(p,root),phase);return id
 }
 function stem(a,b,w){
  const d=unit(sub(b,a)),n=unit(cross(d,[.151,.055,1]));
  const offset=mul(n,w);
  const i=vert(add(a,offset,-1),[0,0,1],0,-1,a,0);
  vert(add(a,offset),[0,0,1],1,-1,a,0);
  vert(add(b,offset,.44),[0,0,1],1,-1,b,0);
  vert(add(b,offset,-.44),[0,0,1],0,-1,b,0);
  index.push(i,i+1,i+2,i,i+2,i+3)
 }
 function blade(start,dir){
  const along=unit(dir);
  const side0=unit(cross(along,[0,0,1])),z=cross(side0,along);
  const angle=rand(-1.35,1.35),side=add(mul(side0,cos(angle)),z,sin(angle));
  const n=unit(cross(side,along)),phase=rand(.1,6.25);
  const len=rand(.076,.131)*(fan?.93:lobes?1.04:.801);
  const w=len*(fan?rand(.51,.72):lobes?rand(.583,.776):rand(.224,.369));
  const stemEnd=add(start,along,len*(fan?.33:.16));
  stem(start,stemEnd,.0011);
  const curl=rand(-.247,.14),twist=rand(-.255,.255);
  function point(x,y){
   // Fan leaves fold out from the petiole. Carry the local derivative
   // of each shallow pleat into the normals without tessellating the leaf.
   const pleat=phase+x*9.8,fold=fan?y*y*.026:0;
   const bow=y*y*curl+Math.abs(x)*.097+twist*x*y+fold*sin(pleat);
   const p=add(add(add(stemEnd,along,y*len),side,x*w),n,len*bow);
   const normal=add(add(n,side,-.32*x-twist*y-fold*9.8*cos(pleat)),along,-2*y*curl-twist*x);
   return vert(p,normal,.5+.5*x,y,stemEnd,phase)
  }
  const b=point(0,0),m=point(0,.49);
  if(lobes){
   // Both sides fan out from a low midrib. Forks in the margin are
   // actual triangles, including the tulip tree's clipped apex.
   for(const side of [-1,1]){
    let prev=b;
    for(const [x,y] of lobes){
     const i=point(x*side,y+.019*sin(x*5.21+phase));
     if(side<0)index.push(m,prev,i);else index.push(m,i,prev);
     prev=i
    }
   }
  }else if(fan){
   // A pair of broad, scalloped lobes with a notch above the central fork.
   const rim=[[-.543,.362],[-.89,.559],[-.984,.681],[-.934,.807],[-.72,.936],[-.417,.982],[-.121,1.015],[0,rand(.76,.926)],
     [.123,1.016],[.441,.988],[.732,.936],[.931,.819],[.982,.689],[.884,.555],[.537,.348]]
     .map(([x,y],i)=>point(x*(.984+.027*cos(i*1.61+phase)),y+.023*sin(i*2.19+phase)));
   index.push(b,m,rim[0],b,rim[rim.length-1],m);
   for(let i=0;i<rim.length-1;i++)index.push(m,rim[i],rim[i+1])
  }else{
   const rim=[[-.66,.144],[-.95,.325],[-.935,.512],[-.676,.73],[.022,1.06],
     [.53,.785],[.89,.556],[.947,.354],[.632,.135]].map(([x,y])=>point(x,y));
   index.push(b,m,rim[0],b,rim[8],m);
   for(let i=0;i<8;i++)index.push(m,rim[i],rim[i+1])
  }
  leaves++
 }
 // A common leader with staggered buds avoids wheel-like fans of bare stalks.
 const node=[variant?.021:-.017,.33,.039];
 stem([0,0,0],node,.0027);
 for(let i=0;i<7;i++){
  const spread=(i-3)/3;
  const tip=[.365*spread+rand(-.035,.035),.837-.248*spread*spread+rand(-.074,.028),rand(-.192,.192)];
  const knuckle=add(mul(tip,.54),[rand(-.041,.041),.031,rand(-.086,.086)]);
  const origin=mul(node,[.13,.36,.78,1,.92,.61,.23][i]);
  stem(origin,knuckle,.00185);stem(knuckle,tip,.00124);
  const socket=t=>t<.54?lerp(origin,knuckle,t/.54):lerp(knuckle,tip,(t-.54)/.46);
  const az=Math.atan2(tip[0],tip[1]);
  if(needle){
   // Real, tapered three-dimensional needle tufts along the last twig.
   // The atlas remains beneath them, preserving mass even in deep snow.
   for(let j=0;j<12;j++){
    const p=socket((j+.87)/12),s=j%2?1:-1;
    const a=az+s*rand(.42,1.41),q=add(p,[sin(a),cos(a),rand(-.75,.75)],rand(.052,.143));
    stem(p,q,.00104);
    for(let h=0;h<4;h++){
     const dir=a+rand(-.94,.94),l=rand(.027,.081),root=lerp(p,q,.34+.208*h);
     const end=add(root,[sin(dir),cos(dir),rand(-.93,.93)],l);
     const axis=[cos(dir),-sin(dir),rand(-.64,.64)],n=unit(cross(axis,sub(end,root)));
     const phase=rand(.1,6.25);
     const k=vert(add(root,axis,-.002),n,0,0,root,phase);
     vert(add(root,axis,.002),n,1,0,root,phase);
     vert(end,n,.5,1,root,phase);
     index.push(k,k+1,k+2);leaves++
    }
   }
  }else if(compound){
   // Odd pinnate leaves. Two rachises each carry opposite pairs and
   // one terminal leaflet. Their lengths differ within the same shoot.
   for(const s of [-1,1]){
    const p=socket(s===1?.673:.36),a=az+s*rand(.51,1.31);
    const axis=[sin(a),cos(a),rand(-.72,.72)],q=add(p,axis,s===1?.246:.205);
    stem(p,q,.00118);
    const pairs=s===1?3:2;
    for(let j=0;j<pairs;j++)for(const sign of [-1,1]){
     const angle=a+sign*rand(.883,1.344);
     const bud=lerp(p,q,.13+.797*(j+.22)/pairs+.021*sign);
     blade(bud,[sin(angle),cos(angle),rand(-.61,.61)])
    }
    blade(q,axis)
   }
  }else if(fan){
   for(let j=0;j<4;j++){
    const p=socket(.25+j*.24),a=az+(j%2?1:-1)*rand(.28,1.08);
    const q=add(p,[sin(a),cos(a),rand(-.86,.86)],rand(.019,.063));
    stem(p,q,.0022);
    for(const side of [-1,0,1]){
     const turn=a+.89*side+rand(-.21,.21);
     blade(q,[sin(turn),cos(turn),rand(-1.18,1.18)])
    }
   }
  }else{
   for(let j=0;j<8;j++){
    const sign=(j+i)%2===0?1:-1;
    const a=az+sign*rand(.35,1.39);
    blade(socket(.21+.78*(j+rand(.07,.86))/8),[sin(a),cos(a),rand(-.98,.98)])
   }
  }
 }
 return {position,normal,uv,bend,index,leaves}
}

// Read the *draped* branch sockets so the near leaves also follow slopes.
// One cell contains a flat, compact stream. No persistent object per leaf.
export function shootIndex(cells=new Map()){
 const size=6;
 const key=(i,j)=>i+j*4096;
 function collect({name,position:p,color:c,uv}){
  if(!name.startsWith('14 ')||name.includes('枝干_'))return;
  const evergreen=name.includes('常绿_'),batch=new Map();
  for(let i=0;i<p.length/3;i++){
   const k=c[i*4+3];if(k!==9&&k!==66&&!(evergreen&&k===65))continue;
   const a=i*3;
   const low=[0,1,2].map(q=>(p[a+q]+p[a+3+q])*.5);
   const top=[0,1,2].map(q=>(p[a+6+q]+p[a+9+q])*.5);
   const x=[0,1,2].map(q=>(p[a+3+q]-p[a+q]+p[a+6+q]-p[a+9+q])*.5);
   const forward=sub(top,low),root=add(low,forward,.051);
   const mid=lerp(low,top,.5);
   const extent=Math.max(Math.hypot(...forward),Math.hypot(...x));
   const h=key(Math.floor(mid[0]/size),Math.floor(mid[2]/size));
   let row=batch.get(h);if(!row){row=[];batch.set(h,row)}
   const variant=(Math.round(root[0]*371)^Math.round(root[2]*183)^Math.round(871*root[1]))&1;
   const u=uv?Math.min(uv[i*2],uv[i*2+2]):0;
   const family=evergreen?4:k===66?1:u===atlasFrames[3][0]?3:u===atlasFrames[2][0]?2:0;
   const tint=[0,1,2].map(j=>(c[4*i+j]+c[4*i+j+8])/510);
   row.push(...mid,extent,...root,2*family+variant,...x,...forward,...tint);
   i+=3
  }
  // Round at the same point after all vector math. Flush each grove
  // to its final format instead of retaining raw numbers campus-wide.
  for(const [h,values] of batch){
   const prior=cells.get(h),n=prior?.length??0;
   const row=new Float32Array(n+values.length);
   if(prior)row.set(prior);
   row.set(values,n);cells.set(h,row)
  }
 }
 function seal(){
  for(const [h,r] of cells)if(!(r instanceof Float32Array))cells.set(h,Float32Array.from(r));
  return cells
 }
 function visit(eye,radius,callback){
  const {x,y,z}=eye;
  for(let i=Math.floor((x-radius-5)/size);i<=Math.floor((x+radius+5)/size);i++)
   for(let j=Math.floor((z-radius-5)/size);j<=Math.floor((z+radius+5)/size);j++){
    const r=cells.get(key(i,j));if(!r)continue;
    for(let b=0;b<r.length;b+=17){
     const dx=x-r[b],dy=y-r[b+1],dz=z-r[b+2],margin=r[b+3]*.98+.28;
     const d2=dx*dx+dy*dy+dz*dz;
     if(d2<(radius+margin)**2)callback(r,b,Math.sqrt(d2)-margin,margin)
    }
   }
 }
 return {collect,seal,visit}
}
