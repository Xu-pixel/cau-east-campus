export function plantTexels(env=globalThis){
 // A privacy-restricted webview may throw on reading an exposed hint.
 // Keep a small working set even when the quality picker cannot detect RAM.
 try{
  const nav=env.navigator;
  return nav?.deviceMemory<=4||nav?.userAgentData?.mobile||
    nav?.maxTouchPoints>0&&env.matchMedia?.('(pointer: coarse)')?.matches?1024:2048
 }catch{return 1024}
}

// R = dry pigment, GB = signed tangent slopes, A = open bark / cavities.
// Bark plates break across the grain. A warped pair of periodic cell fields
// describes their edges, while splinters and pores live at the final pitch.
export function barkTexture(T){
 const w=plantTexels(),data=new Uint8ClampedArray(4*w*w);
 let state=0xb1c814;
 const rand=()=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296};
 const n=1024,mask=n-1,idx=(x,y)=>(x&mask)+((y&mask)<<10);
 const curl=new Float32Array(n*n),plate=new Float32Array(n*n);
 const smooth=t=>t*t*(3.-2.*t);
 // Warp both the long splits and the smaller furrows around local knots.
 for(let f=8,amp=1;f<=512;f*=2,amp*=.61){
  const grid=Float32Array.from({length:f*f},()=>rand()-.5),s=f/n;
  for(let y=0;y<n;y++){
   const a=Math.floor(y*s),t=smooth(y*s-a),u=a*f,v=((a+1)%f)*f;
   for(let x=0;x<n;x++){
    const b=Math.floor(x*s),k=(b+1)%f,r=smooth(x*s-b);
    curl[x+y*n]+=amp*((grid[u+b]*(1-r)+grid[u+k]*r)*(1-t)+(grid[v+b]*(1-r)+grid[v+k]*r)*t)
   }
  }
 }
 function plates(cols,rows,depth){
  // Include a one-cell periodic margin so the inner loop can run without
  // a modulo or a nearest-neighbour search across the texture seam.
  const stride=cols+2,sites=new Float32Array(stride*(rows+2)*3);
  for(let y=1;y<=rows;y++)for(let x=1;x<=cols;x++){
   const p=(x+y*stride)*3;
   sites[p]=x+.09+.82*rand();sites[p+1]=y+.06+.88*rand();sites[p+2]=rand()
  }
  for(let y=0;y<rows+2;y++)for(let x=0;x<cols+2;x++){
   if(x&&x<=cols&&y&&y<=rows)continue;
   const a=1+(x+cols-1)%cols,b=1+(y+rows-1)%rows;
   const p=(x+y*stride)*3,q=(a+b*stride)*3;
   sites[p]=sites[q]+x-a;sites[p+1]=sites[q+1]+y-b;sites[p+2]=sites[q+2]
  }
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const i=y*n+x;
   const u=1+((x+19*curl[i]+n)%n)*cols/n;
   const v=1+((y+32*curl[idx(y,137-x)]+n)%n)*rows/n;
   const j=(Math.floor(u)-1+(Math.floor(v)-1)*stride)*3;
   let d1=9,d2=9,pigment=.5;
   for(let a=j;a<=j+stride*6;a+=stride*3)for(let b=a;b<=a+6;b+=3){
    const dx=sites[b]-u,dy=sites[b+1]-v,d=dx*dx+dy*dy;
    if(d<d1){d2=d1;d1=d;pigment=sites[b+2]}
    else if(d<d2)d2=d
   }
   const angle=curl[idx(x*2+39,y+137)],weight=Math.max(0,Math.min(1,.57+1.23*angle));
   const gap=(d2-d1)/(.06+.107*weight);
   const fissure=Math.max(0,1-gap);
   plate[i]+=depth*(.29*(pigment-.5)+.12*angle-weight*(fissure*fissure+.31*Math.max(0,1-.42*gap)))
  }
 }
 plates(34,9,62);plates(91,24,36);
 // Broken edges of raised flakes. Narrow scales follow the grain, with
 // a lit lip to one side and an open pocket at the opposite end.
 for(let i=0;i<12400;i++){
  const x=rand()*n,y=rand()*n,width=1.36+rand()**2*6,length=2.91+rand()**2*24;
  const slope=(rand()-.5)*.37,lift=rand()*47-21;
  for(let j=Math.floor(y-length);j<=y+length;j++){
   const v=(j-y)/length,c=x+v*slope*length+4.1*curl[idx(x,j)];
   for(let k=Math.floor(c-width);k<=c+width;k++){
    const u=(k-c)/width,t=1.-Math.abs(u)**1.5-v*v;
    if(t<0)continue;
    const z=idx(k,j);
    plate[z]+=Math.min(1,t*6)*(lift+u*15-v*12-9*(t<.12))
   }
  }
 }
 // Keep a narrow working set for bark. Store the height in green temporarily
 // and compute its two derivatives below using only two saved scanlines.
 const step=n/w;
 for(let y=0;y<w;y++)for(let x=0;x<w;x++){
  const i=(x+y*w)*4;
  const r=rand()-.5,grain=curl[idx(x,y*step)],flake=curl[idx(y+61,x*2)];
  const u=x*step+1.25*grain+.76*flake+.35*r+2.28*curl[idx(x,y)];
  const v=y*step+1.9*flake+.61*r+4.17*curl[idx(y,x)];
  const a=Math.floor(u),b=Math.floor(v),s=u-a,t=v-b;
  const h=(plate[idx(a,b)]*(1-s)+plate[idx(a+1,b)]*s)*(1-t)
          +(plate[idx(a,b+1)]*(1-s)+plate[idx(a+1,b+1)]*s)*t;
  const splinter=plate[idx(Math.floor(u*4),Math.floor(v*2))]*.42;
  const fleck=grain*22+flake*8+splinter;
  const pore=Math.max(0,r-.474)*1040;
  data[i]=137+h+fleck*1.39+24*r-pore+19*curl[idx(a+51,b)];
  data[i+1]=159+h+fleck*.79+9*r-.56*pore;
  data[i+3]=81-1.62*h-fleck+.88*pore+16*r
 }
 const first=new Uint8Array(w),above=new Uint8Array(w);
 for(let x=0;x<w;x++){first[x]=data[x*4+1];above[x]=data[((w-1)*w+x)*4+1]}
 for(let y=0;y<w;y++){
  const wrap=data[y*w*4+1];
  let left=data[((y+1)*w-1)*4+1];
  for(let x=0;x<w;x++){
   const i=(x+y*w)*4;
   const h=data[i+1],right=x+1<w?data[i+5]:wrap;
   const below=y+1<w?data[i+w*4+1]:first[x];
   data[i+1]=127.5+(left-right)*2.25;
   data[i+2]=127.5+(above[x]-below)*1.49;
   left=h;above[x]=h
  }
 }
 const t=new T.DataTexture(new Uint8Array(data.buffer),w,w);
 t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;
 t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;
 t.anisotropy=8;t.needsUpdate=true;
 return t
}

// Overlap successive layers of waxy boxwood. The same tile fills gaps in
// the curved WebGPU shoots and supplies the entire hedge surface in WebGL.
export function boxwoodTexture(T){
 const canvas=document.createElement('canvas'),s=plantTexels(),scale=s/1536;
 canvas.width=canvas.height=s;
 const g=canvas.getContext('2d',{alpha:false});
 let seed=2177;
 const r=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296};
 g.fillStyle='#172010';g.fillRect(0,0,s,s);
 const shadow=new Path2D();shadow.ellipse(.02,.15,1.17,1.16,0,0,2*Math.PI);
 const faces=[-1,1].map(d=>{
  const shape=new Path2D();shape.moveTo(-1,0);
  shape.bezierCurveTo(-.52,d*.97,.09,d*1.25,.67,d*.77);
  shape.quadraticCurveTo(.95,d*.52,1,.015);
  shape.quadraticCurveTo(.11,-.06,-1,0);shape.closePath();
  return shape
 });
 const midrib=new Path2D();midrib.moveTo(-1,.029);
 midrib.quadraticCurveTo(.04,-.01,.78,-.01);
 midrib.quadraticCurveTo(-.02,-.084,-1,-.031);
 const veins=new Path2D();
 for(let j=0;j<5;j++)for(const d of [-1,1]){
  const x=-.75+.288*j,h=(.68-.56*x*x)*d;
  veins.moveTo(x,-.014);veins.quadraticCurveTo(x+.14,.83*h,x+.32,h)
 }
 // A small palette lets every blade share the same set of gradients.
 const pigment=Array.from({length:48},(_,index)=>{
  const hue=(index%4)/3,value=.19+.092*Math.floor(index/4);
  const rgb=a=>'rgb('+[68+hue*31,104+hue*19,43+hue*14].map(v=>Math.round(v*a*value)).join(',')+')';
  return [-1,1].map(d=>{
   const f=g.createLinearGradient(-.81,0,.67,d*.73);
   f.addColorStop(0,rgb(.49));f.addColorStop(.48,rgb(d<0?.91:1.13));
   f.addColorStop(.82,rgb(d<0?1.14:1.29));f.addColorStop(1,rgb(.86));return f
  })
 });
 const count=11200;
 for(let j=0;j<count;j++){
  const x=r()*1536,y=r()*1536,a=r()*6.283,l=14+18*r(),w=l*(.34+.28*r());
  const c=Math.cos(a)*scale,t=Math.sin(a)*scale,turn=r()>.5?-1:1;
  const light=(.37+.63*j/count)*(.49+.74*r());
  const colors=pigment[4*Math.max(0,Math.min(11,Math.round((light-.19)/.092)))+Math.floor(4*r())];
  // Repeat the complete leaf, its shadow and the vein pattern across edges.
  const dx=x<46?1536:x>1490?-1536:0,dy=y<46?1536:y>1490?-1536:0;
  for(let i=0;i<=(dx?1:0);i++)for(let h=0;h<=(dy?1:0);h++){
   g.setTransform(c*l,t*l,-t*w*turn,c*w*turn,(x+i*dx)*scale,(y+h*dy)*scale);
   g.fillStyle='rgba(7,15,4,.48)';g.fill(shadow);
   for(let side=0;side<2;side++){g.fillStyle=colors[side];g.fill(faces[side])}
   if(j>count*.53){
    g.strokeStyle='rgba(197,212,125,.21)';g.lineWidth=.019;g.stroke(veins);
    g.fillStyle='rgba(203,220,134,.44)';g.fill(midrib)
   }
  }
 }
 const t=new T.CanvasTexture(canvas);
 t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;
 return t
}
