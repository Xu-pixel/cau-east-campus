// Cleared snow settles against the raised side of a curb. The top skin is
// generated once, cell-culled with other snow and never uploaded per frame.
export function curbSnow({surface:{sample,material}},edges,inlets,emit){
 const {sin,cos,round,abs,hypot,min,max,ceil}=Math;
 const P=[],N=[],UV=[],C=[],I=[],seen=new Set();
 let seed=3805,banks=0;
 const r=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 for(const [x,z,u,v] of edges){
  const span=hypot(u-x,v-z);
  if(span<1.13)continue;
  const key=[round((x+u)*32),round((z+v)*32),round(span*32)].join();
  if(seen.has(key))continue;
  seen.add(key);
  const ax=(u-x)/span,az=(v-z)/span;
  const mx=(u+x)*.5,mz=(v+z)*.5;
  const a=material(mx-az*.12,mz+ax*.12),b=material(mx+az*.12,mz-ax*.12);
  if(!((a===14&&b===1)||(a===1&&b===14)))continue;
  const nx=a===14?-az:az,nz=a===14?ax:-ax;
  for(let j=.16+r()*1.72;j<span-.92;j+=1.25+r()*3.41){
   const len=min(span-j-.08,.84+r()*3.31);
   const X=x+(j+len*.5)*ax,Z=z+(j+len*.5)*az;
   if(r()>.69+.16*sin(.17*X+.24*Z))continue;
   if(inlets.some(([px,pz])=>(X-px)**2+(Z-pz)**2<(len*.5+.53)**2))continue;
   const lift=.155+.146*r(),width=.167+lift*.94+r()*.09;
   const resolution=ceil(len/.32),offset=P.length/3;
   const strip=[];
   let valid=true;
   for(let i=0;i<=resolution;i++){
    const f=i/resolution,t=j+f*len;
    const px=x+ax*t,pz=z+az*t;
    const m=sample(px+.1*nx,pz+.1*nz);
    if(!Number.isFinite(m)||material(px+.1*nx,pz+.1*nz)!==14||
        sample(px-.09*nx,pz-.09*nz)<m+.046||i&&abs(m-strip[i-1][2])>.043){valid=false;break}
    const envelope=Math.pow(max(0,sin(Math.PI*f)),.44);
    strip.push([px,pz,m,lift*envelope*(.78+r()*.32),width*envelope*(.75+r()*.4)])
   }
   if(!valid)continue;
   for(let i=0;i<strip.length;i++){
    const [px,pz,m,h,w]=strip[i];
    for(let k=0;k<=4;k++){
     const f=k/4,a=f*1.57,d=k===0?-.015:sin(a)*w;
     const offsetY=h*(cos(a)+(r()-.5)*.133*(1-f))-.013;
     P.push(px+nx*d,m+offsetY,pz+nz*d);
     const side=sin(a)*.72,n=hypot(side,cos(a));
     N.push(round(127*side*nx/n),round(127*cos(a)/n),round(127*side*nz/n));
     UV.push(round(f*255),round(i*255/resolution));C.push(229,235,241,38);
     if(k&&i){
      const q=offset+i*5+k;
      I.push(q-6,q-5,q,q-6,q,q-1)
     }
    }
   }
   banks++;j+=len
  }
 }
 if(I.length)emit({name:'23 冬季/融雪 路缘堆雪',shadow:false,position:Float32Array.from(P),
  normal:Int8Array.from(N),color:Uint8Array.from(C),uv:Uint8Array.from(UV),index:Uint32Array.from(I)});
 return banks
}
