// Surrounding city blocks as seen beyond the campus. Dimensions are inferred from photographs.
// 3.10 m bays align the real balcony slabs, rooftop plant and distant window shader.
export const cityGLSL = `
float urbRand(vec2 p) {
  vec3 q=fract(p.xyx*vec3(.1212,.1346,.1187));
  q+=dot(q,q.yzx+19.19);
  return fract((q.x+q.z)*q.y);
}
float urbBox(vec2 uv, vec2 center, vec2 halfSize, vec2 aaWidth){
  vec2 m=smoothstep(-aaWidth,aaWidth,uv-center+halfSize)
       -smoothstep(-aaWidth,aaWidth,uv-center-halfSize);
  return m.x*m.y;
}
void urban(vec3 world, vec3 normal, float mode, inout vec3 a, out vec3 e) {
  e=vec3(0.);
  bool clay=mode>1.5;
  // Low three bits of the blue channel identify the architectural family.
  int f=clay?0:int(mod(floor(a.z*255.+.5),8.));
  bool east=abs(normal.x)>.5;
  float x=east?world.z:world.x;
  float seed=floor((east?world.x:world.z)*.41);
  vec2 q=vec2(x,world.y)/3.1;
  vec2 fw=clamp(fwidth(q)*.68,.009,.72);
  if(abs(normal.y)>.5)return;
  vec2 id=floor(q), t=fract(q);
  float col=urbRand(vec2(id.x,seed));
  float r=urbRand(id+seed), s=urbRand(id-16.71+seed);
  float hi=urbRand(floor(id/vec2(1.99,3.))+seed*1.88);
  // old housing, enclosed balconies, college labs, glass offices, newer slab towers, end cores
  vec2 panel=vec2(.33,.291);
  vec3 glass=vec3(.234,.284,.33);
  if(f==0)panel=vec2((col<.24?.218:.331),.256);
  if(f==1)panel=vec2(.437,.343);
  if(f==2)panel=vec2(.466,.284);
  if(f==3){panel=vec2(.482,.433); glass=vec3(.227,.322,.401);}
  if(f==4)panel=vec2(.296,.359);
  if(f==5)panel=vec2(.19,.271);
  if(f==6)panel=vec2(.209,.376);
  if(f==7)panel=vec2(.46,.329);
  vec2 center=vec2(.5,.53);
  float frame=urbBox(t,center,panel+.028,fw);
  float win=urbBox(t,center,panel,fw);
  float mull=urbBox(t,vec2(col<.48?.42:.59,.53),vec2(.015,panel.y),fw);
  float transom=urbBox(t,vec2(.5,.53+panel.y*.48),vec2(panel.x,.012),fw);
  float band=urbBox(t,vec2(.5,.079),vec2(.88,f==1?.072:.034),fw);
  vec3 wall=a*(.962+.061*hi+.034*col);
  wall=mix(wall,vec3(.781,.747,.693),band*(f==2?.92:.38));
  wall*=1.-.23*urbBox(t,vec2(.5,.936),vec2(.7,.049),fw);
  if(clay){a*=1.-.25*win-.039*band+.08*(mull+transom);return;}
  glass*=.71+.37*col+.34*hi+.32*s;
  glass+=vec3(.018,.019,.026)*smoothstep(9.,46.,world.y);
  float curtain=urbBox(t,vec2(.515+.44*s,.49),vec2(.27*r,.45),fw);
  glass=mix(glass,wall,curtain*.47);
  float pattern=clamp(mull+transom,0.,1.);
  if(f==3){
    wall*=.68;
    glass*=.91+.21*floor(2.*col);
    glass=mix(glass,vec3(.126,.16,.201),band*.6);
  }
  a=mix(wall,vec3(.786,.757,.73),frame*(f==3?.19:.62));
  a=mix(a,glass,win);
  a=mix(a,vec3(.716,.705,.691),pattern*(f==3?.23:.63));
  if(mode>.5 && (r>(f==3?.653:.807) || (hi>.81 && r>.545))){
    vec3 hue=mix(vec3(1.,.557,.251),vec3(.78,.92,1.),smoothstep(.43,.99,s));
    float strength=(.22+s*.62)*(hi>.82?1.:.77);
    e=hue*win*strength*(1.-pattern*.65)*(1.-curtain*.58);
  }
}
`;

export function cityDetail({box,flat,face,front,tube,post,oval,hoop,block,halo,sign,tree,group,pick,tone,R:baseR,rnd:baseRnd,K,info}){
 let R=baseR,rnd=baseRnd;
 const {city,plain,metal,frame,stone,window,slat,road}=K;
 const m=3.1, white=0xd6d4ce,coral=0x9b5946,blue=0x3a5262,roof=0x777d7f;
 const rndTint=c=>tone(c,R(.931,1.017));
 const color=(c,n)=>(c&0xfffff8)+n;
 const neutral=[0xc9b9a1,0xb5b0a7,0xab8475,0xcec7bc,0xaf9c8e,0xcda48c,0x91857c];
 const nw=Math.round;
 // Each local +V axis is the exposed face. +U is horizontal on that facade.
 function island(x,z,across,depth,levels,tint,style=0,side='S',detail=1){
   const ew=side==='E'||side==='W', dir=side==='S'||side==='E'?1:-1;
   const W=across*m,D=depth*m,H=levels*m;
   const align=(u,w)=>nw((u-w*.5)/m)*m+w*.5;
   x=align(x,ew?D:W);z=align(z,ew?W:D);
   const at=(u,y,v,w,h,d,c,k=plain)=>ew?box(c,k,x+dir*v,y,z-dir*u,d,h,w):box(c,k,x+dir*u,y,z+dir*v,w,h,d);
   const body=(u,y,v,w,h,d,c,f)=>at(u,y,v,w,h,d,color(c,f),city);
   const cap=R(.65,1.04),rim=style===3?0x535f65:rndTint(white);
   body(0,-.31,0,W,H+.31,D,tint,style);
   at(0,H,0,W+.59,.38,D+.55,rim);
   at(0,H+.36,0,W-.59,.13,D-.62,roof);
   const unit=(u,v,a,h,d)=>{
     at(u,H+.468,v,a,h,d,tone(tint,.85));
     at(u,H+h+.41,v,a+.35,.24,d+.35,rim);
     if(detail){
       at(u,H+.693,v+d/2,a*.69,h*.56,.157,0x565f60,slat);
       for(let s of [-1,1])at(u+s*.29*a,H+h+.65,v,a*.15,cap,d*.38,roof);
     }
   };
   if(style!==3)unit((across%3-1)*W*.116,-D*.034,Math.min(W*.46,11.5),R(1.44,3.62),Math.min(7.5,D*.6));
   else at(0,H+.45,0,W*.72,1.68,D*.65,0x485b62,slat);
   if(!detail)return;
   if(across>=9)for(let i=0;i<3;i++){
     let u=.37*W-i*2.94;
     let h=R(.63,1.46);
     at(u,H+.46,-D*.29,2.21,h,2.47,0x878c8b);
     at(u,H+.5+h,-D*.29,1.5,.18,1.93,rim);
   }
   const pier=style===3?.4:style===2?.61:1.32;
   for(let s of [-1,1]){
     at(s*(W/2-pier*.5),0,D/2,pier,H,.49,rim);
     at(s*(W/2-.43),0,-D/2,.88,H,.42,tone(tint,.84));
     if(levels>10&&style!==3){
       let band=(style===1?.26:.35)*D;
       at(s*(W/2+.12),0,-.16*D,.53,H+.15,band,style===4?coral:tone(tint,.926));
       at(s*(W/2+.15),0,.17*D,.53,H+.16,.43,rim);
     }
   }
   for(let j=0;j<levels;j+=style===3?5:style===2?1:4)at(0,j*m,0,W+.31,.29,D+.38,rim);
   if(style===3||style===6){
     for(let j=1;j<across;j+=style===3?2:1)at(j*m-W/2,0,D/2,.231,H,.41,rim);
     if(style===6&&detail>1)for(let j=0;j<levels;j+=3)at(0,j*m+.21,D/2,W,.131,.47,tone(rim,.91));
   }
   if(detail<2)return;
   const coreW=m*Math.min(across>13?3:1,across);
   if(style===2||style===5){
     body(0,0,D/2+.19,coreW,H+.46,1.42,white,4);
     at(0,H+.46,D/2+.19,coreW+.21,.36,1.94,roof);
   }
   if(style===1||style===0||style===4){
     // Enclosed projecting loggias and occasional AC trays. A recessed strip divides the two wings.
     const width=across>=10?3*m:2*m;
     for(let s of [-1,1]){
       let u=s*(W*.5-width*.5-m);
       body(u,.58,D/2+.61,width,H-.56,1.38,rim,1);
       for(let edge of [-1,1])at(u+edge*(width*.5-.134),.22,D/2+1.24,.28,H-.21,.43,rim);
       for(let j=0;j<levels;j++){
         at(u,m*j+.21,D/2+.79,width+.22,.35,1.62,j%4===0?rim:tone(rim,.893));
         if(rnd()>.58){
           let U=u+s*(width/2+.932);
           at(U,m*j+.32,D/2+.41,1.08,.55,.81,0xaca999);
           at(U,m*j+.4,D/2+.84,.8,.38,.06,0x525a5b);
         }
       }
       at(u,H+.38,D/2+.72,width+.42,.43,1.81,rim);
       if(levels>13)unit(u,0,width*.83,3.24,D*.57);
     }
     if(across>=11){
       body(0,-.11,D/2+.09,m,H+.06,.61,tone(tint,.71),5);
       for(let s of [-1,1])at(s*(m*.5+.28),0,D/2+.48,.48,H,.73,rim);
     }
   }
   if(levels>8){
     const u=-W*.38;
     at(u,H+.42,-.23*D,.132,2.66,.132,0x565860);
     at(u,H+2.52,-.23*D,1.48,.096,.094,0x71757c);
   }
 }
 group('13 远景/西山山脊',false);
 // Two independent, low-contrast layers. Ridge profiles taper below the distant city at their ends.
 function ridge(x,z0,dz,n,c,topY,amp,phase){
   let prev;
   for(let i=0;i<=n;i++){
     let z=z0+i*dz;
     let h=topY+amp*(Math.sin(z*.019+phase)*.51+Math.sin(z*.053+phase)*.249+Math.sin(z*.127)*.09+Math.sin(z*.371+phase)*.06+Math.sin(z*.737)*.032+R(-.04,.041));
     h*=Math.min(1,i/43,(n-i)/43);
     h-=13.4*Math.exp(-(((z-329)/47)**2));
     let p=[x,h,z];
     if(i)face(c,plain,[x,-.81,z],[x,-.81,prev[2]],prev,p);
     prev=p;
   }
 }
 ridge(-694,-458,1.35,660,0x637391,36.1,10.1,.76);
 ridge(-635,-380,1.19,600,0x5d6d82,28.7,8.54,-1.31);
 group('13 远景/校界外天际线',false);
 const approaches=[];
 for(let j=0;j<19;j++){
  for(const [x,z] of [[-592,-364+48*j],[399,-369+47*j],[-553+j*51,528],[103+j*13,-333-j*25]]){
   const h=R(20,68);if(x===-592)continue;
   if(z===528||x===399){
    approaches.push([x,z,Math.round(h/m),x===399?'W':'N',j]);continue
   }
   box(0xac9b8e,city,x,-.31,z,32,h,21);
   box(0xc7bfb0,stone,x,h-.37,z,32.4,.46,21.3)
  }
 }
 // Across Xueqing Road, the silhouettes are estimates from a shared westward
 // sightline. Use an independent stream so changes here never move campus trees.
 group('13 远景/学清路外 · 屋顶与西望轮廓',false);
 let seed=307809;
 rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 R=(a,b)=>a+rnd()*(b-a);
 for(let i=-6;i<=11;i++){
   const n=i+6;
   if(i===8)continue;
   island(-598+R(-7,5),i*37.2-4,10+(n%2),7,[8,9,13,9,8,10,5,6,7,9,8,7,5,5,7,9,11,10][n],
     neutral[n%neutral.length],[3,1,2,6,4,3,5][n%7],'E',n%3===0?0:1);
 }
 // Twin pale apartment slabs over the treeline at the far end of the lane.
 for(let z of [2.33,32.06]){
   island(-553,z,8,6,11,0xe0dfd9,4,'E',2);
   box(0x8e5146,plain,-541.35,.32,z-4.29,4.56,33.9,4.96);
   box(0xe1ded6,plain,-541.3,33.92,z-4.3,5.05,.62,5.26);
   box(0x78786e,plain,-541.94,34.39,z-4.31,4.72,.54,4.93);
 }
 for(let [z,n,h,t,k] of [
   [-209,10,8,0xc8b3a4,0],[-169,12,11,0xb0957f,2],[-137,6,9,0x977666,5],
   [-104,11,7,0xbaa591,7],[-71,8,10,0x9d5d4a,1],[-42,8,12,0xbc8972,1],[-19,5,7,0xad765e,5],
   [68,11,11,0xb26955,1],[111,14,9,0xc19981,4],[155,12,5,0xbe9e84,2],
   [197,12,12,0xb7a399,4],[226,5,10,0x9f7869,6],[313,6,10,0x827a72,3],
   [347,12,8,0xbd866c,1],[389,12,12,0x8b918b,2],[417,5,8,0x999eaa,3]
 ]){
   island(-550+R(-3.9,4.4),z,n,6,h,t,k,'E',h>=10||n>10?2:1);
 }
 // The bridge between the stepped towers remains open all the way through.
 const e=-536.65,b=265.13;
 for(const d of [-1,1]){
   const z=b+19.98*d;
   box(color(0xe5c9a5,6),city,e-8.8,-.27,z,17.61,34.686,17.58);
   box(color(0xb9a289,5),city,e-12,-.29,z+d*8.46,14.77,35.581,5.98);
   box(0xcbb99f,plain,e-8.9,34.38,z,18.542,.633,18.968);
   for(let i=0;i<11;i++)box(0xd5bfa4,plain,e+.08,1.43,z+(i-5)*1.655,.504,32.94,.405);
   if(d===1)for(let i=0;i<6;i++){
      const w=1.13*i+1.28;
     box(0xbba589,plain,e-8.79,25.86+i*1.18,b+d*(11.36-.5*w),17.21,1.223,w);
   }
 }
 box(color(0xd9c3a6,6),city,e-8.75,31.94,b,17.59,2.738,22.447);
 box(0xe2d3b4,plain,e-8.9,34.56,b,18.557,.525,22.769);
 for(let j=-6;j<=6;j++)box(0xd7c7b6,plain,e+.041,30.87,b+j*1.745,.351,3.622,.42);
 // Place softer, lower skyline masses between the nearest blocks.
 for(let j=-7;j<=15;j++){
  let z=j*28,x=R(-576,-570),h=R(14,26);
  if(z>219&&z<315)continue;
  island(x,z,8,3,Math.floor(h/m),neutral[1+j+7&3],j+7&7,'E',0)
 }
 // Keep the distant silhouettes, add terrace steps, roof plant and shaded
 // bays to the elevations facing the two approach streets. This pass never
 // consumes the seed shared with the campus or the western skyline.
 seed=341511;
 for(const [x,z,levels,side,j] of approaches){
  const east=side==='W',style=[1,4,5,0,6,2,4][(j+(east?1:0))%7];
  const focus=east?Math.abs(z-54)<143:Math.abs(x+168)<206;
  island(x,z,east?7:10,east?9:7,levels,neutral[(j*3+(east?3:0))%7],style,side,focus?2:1)
  // A recessed second ridge avoids looking out through a sequence of
  // identical gaps onto the empty horizon. No close-up fixtures this far.
  if(j<18){
   const setback=R(44,71);
   const back=[0xa9acaf,0x9e9a94,0xa5998d,0x959695][j%4];
   island(east?x+setback:x+25.5,east?z+23.5:z+setback,13,5,
    5+(j*5+(east?3:0))%7,back,(j+2)%6,side,0)
  }
 }
}
