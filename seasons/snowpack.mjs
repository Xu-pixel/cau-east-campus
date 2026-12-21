import {altitude} from '../grade/relief.mjs';

// Surface heights and footprints are supplied by the site after its survey
// transform. Each section has a soft shoulder and a turned-down lip. Only
// planted ground gets a skirt onto the paving. Keep seats clear underneath.
export function snowPack({map,snowSupports=[],plants=[]},emit){
 const {abs,ceil,cos,hypot,max,min,round,sign,sin,sqrt}=Math;
 const P=[],N=[],C=[],UV=[],I=[];
 const counts={bed:0,hedge:0,seat:0,screen:0,channel:0};
 function axis(half,shoulder,spacing){
  const inner=half-shoulder,steps=min(64,max(1,ceil(2*inner/spacing)));
  const rows=[-half,-half+shoulder*.18,-half+shoulder*.51];
  for(let i=0;i<=steps;i++)rows.push(inner*(2*i/steps-1));
  rows.push(half-shoulder*.51,half-shoulder*.18,half);
  return rows
 }
 function cover(x,z,w,d,base,kind){
  if(w<.12||d<.12)return;
  counts[kind]++;
  const bed=kind==='bed',bush=kind==='hedge',channel=kind==='channel';
  const hard=!bed&&!bush&&!channel;
  const height=channel?.138:bed?.192:bush?.154:kind==='seat'?.114:.093;
  const A=w*.5,B=d*.5;
  const stems=bed?plants.filter(([X,Z])=>abs(X-x)<A+.61&&abs(Z-z)<B+.61):[];
  const roll=min(min(A,B)*.79,bed?.32:bush?.18:.104);
  const spacing=hard?.214:bush?.34:.54;
  const U=axis(A,roll,spacing),V=axis(B,roll,spacing);
  const cols=U.length,rows=V.length,start=P.length/3;
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
   const u=U[i],v=V[j],px=x+u,pz=z+v;
   const a=max(0,1-(A-abs(u))/roll),b=max(0,1-(B-abs(v))/roll);
   // Map the square onto rounded corners without folding the outer rows.
   const rim=sqrt(a*a+b*b-a*a*b*b);
   const ripple=.51*sin(px*2.6+pz*1.5)+.32*cos(pz*4.97-px*3.8)+.17*sin(px*9.4+pz*8.7);
   const gust=.56*sin(.82*px+.59*pz)+.44*cos(.69*pz-.33*px);
   // Dark bark warms first. Sink the snow up against the actual stems and
   // let gusts erode the open side of a bed instead of rounding every lip equally.
   let melt=0;
   for(const [X,Z,h] of stems){
    const radius=min(.81,.315+.026*h);
    const d2=((px-X)**2+(pz-Z)**2)/(radius*radius);
    melt=max(melt,.84*max(0,1-d2)**2)
   }
   const fluted=bed?.137*sin(px*5.49+pz*.42)*cos(px*.76-pz*3.32):0;
   const thickness=height*(1+.179*gust+(bush?.26:hard?.115:.314)*ripple+fluted)*(1-melt)*(bed?.84:1);
   const drift=.5+.31*gust+.19*ripple;
   const spread=bed?.037+.229*drift:(hard?.009:.026)*(.38+drift);
   const corner=bed?.19:.39;
   const X=px+sign(u)*a*((roll+spread*a*a)*sqrt(1-corner*b*b)-roll);
   const Z=pz+sign(v)*b*((roll+spread*b*b)*sqrt(1-corner*a*a)-roll);
   const drop=bed?base+.012:bush?.055:.009;
   const Y=base+thickness*(1-.45*rim*rim-.55*rim**5)-drop*rim**6;
   P.push(X,altitude(X,Z)+Y,Z);
   C.push(231,237,244,38);
   UV.push(round(i*255/(cols-1)),round(j*255/(rows-1)));
   if(i&&j){
    const k=start+j*cols+i;
    I.push(k-cols-1,k-1,k,k-cols-1,k,k-cols)
   }
  }
  // Central differences include both the grade and the curved corner profile.
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
   const k=(start+j*cols+i)*3;
   const l=i?k-3:k,r=i+1<cols?k+3:k;
   const n=j?k-cols*3:k,s=j+1<rows?k+cols*3:k;
   const ax=P[s]-P[n],ay=P[s+1]-P[n+1],az=P[s+2]-P[n+2];
   const bx=P[r]-P[l],by=P[r+1]-P[l+1],bz=P[r+2]-P[l+2];
   const nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx;
   const scale=127/max(.0000001,hypot(nx,ny,nz));
   N.push(round(nx*scale),round(ny*scale),round(nz*scale))
  }
 }
 for(const [x,z,w,d,type,h] of map){
  if(type===1)cover(x,z,w,d,h,'bed');
  if(type===2)cover(x,z,w-.12,d-.12,.164,'channel');
  if(type===0&&h>.25)cover(x,z,w,d,h*1.045,'hedge')
 }
 for(const row of snowSupports)cover(...row);
 if(I.length)emit({name:'23 冬季/融雪 花坛、绿篱与座椅',shadow:true,
  position:Float32Array.from(P),normal:Int8Array.from(N),color:Uint8Array.from(C),
  uv:Uint8Array.from(UV),index:Uint32Array.from(I)});
 return counts
}
