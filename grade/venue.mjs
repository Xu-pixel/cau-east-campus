// 竞技馆与北侧附馆。全程按米建模，入口正面为 -X，操场为 +X。
// 校方平面与总高 https://tyg1.cau.edu.cn/art/2010/3/3/art_1408_13411.html
// 高点相对位置、入口宽度、分缝与裙房按四张参考照片估计，并非施工放样数据。
import {DX,DZ} from './survey.mjs';
export const west=7.6,east=90.0,north=139.0,south=235.0;
export const westFold=[18.32,18.49,18.64,18.78,18.97,19.22,19.51,20.03,20.83,21.67,22.51,23.35,24.19,25.03,25.87,26.71,27.87,27.81,26.55,25.04,23.32,21.54,19.76,17.98];
export function arena(api){
 const {group,K,blender:clay,tone}=api;
 const {frame,plain,glass,lit,metal,stone,window,slat,spandrel,light}=K;
 const skin=K.gymPearl,titan=K.gymGraphite;
 const cap=K.gymRoof,lightwell=K.gymClerestory;
 const lamp=K.gymDiffuser;
 const corrugated=K.gymEnd,returnMetal=K.gymReturn;
 const W=west,E=east,N=north,S=south,H=16.2;
 const pearl=0xefebe0,Al=0xb7bab6,dark=0x343d41,deep=0x242e35,frost=0xc6ceca,silver=0xb0b5b4,shade=0x484e51,step=0xb3b2aa;
 const pt=([x,y,z])=>[DX(x),y,DZ(z)];
 const face=(c,k,...p)=>api.face(c,k,...p.map(pt));
 const tube=(c,k,a,b,r,n=7,closed=true)=>api.tube(c,k,pt(a),pt(b),r,r,n,closed);
 const dims=(x,z,w,d)=>{
  const l=DX(x-w*.5),r=DX(x+w*.5),n=DZ(z-d*.5),s=DZ(z+d*.5);
  return [(l+r)*.5,(s+n)*.5,r-l,s-n]
 };
 const box=(c,k,x,y,z,w,h,d)=>{
  if(!(w>0&&d>0&&h>0))throw Error('venue dimensions '+[x,y,z,w,h,d]);
  const [u,v,t,a]=dims(x,z,w,d);api.box(c,k,u,y,v,t,h,a)
 };
 const block=(x,z,w,d,fade=1.36,a=.72)=>api.block(...dims(x,z,w,d),fade,a);
 const halo=(x,z,w,d,f)=>api.halo(...dims(x,z,w,d),f);
 const word=(text,x,y,z,w,h,dir,color)=>api.sign(text,DX(x),y,DZ(z),dir==='s'?DX(x+w/2)-DX(x-w/2):DZ(z+w/2)-DZ(z-w/2),h,dir,color);
 const label=s=>group('12 体育馆/'+s);
 const wall=(c,k,x,y,z,w,h,d)=>box(c,k,x,y,z,d,h,w);
 // The roof is a set of independently sloping east-west strips. Each return
 // crosses the adjacent strip at a different x. Split at that crossing rather
 // than sending a self-intersecting quad to the rasterizer.
 label('主馆 · 反对称折板与阶梯采光带');
 // The actual crown spans diagonally between the unequal eave peaks.
 // Each 4 m ribbon has its own break. There is no arch-shaped interpolation
 // from a single ridge at the middle of the building.
 const ridge=i=>i>=7&&i<=16?(16.86-i)/10.72:0;
 // Two edge folds lift the valley just behind each eave. From the north-west
 // the far roof shows above the low white cladding as a blue-grey stair.
 const shoulderX=[29.5,30.2,29.7,27.8,26.4,23,21.4,18.14,14.84,11.12,8.42,7.18,6.56,6,5.2,4.8,3.83,4,4.6,5.9,8.4,13,21,27];
 const shoulderH=[18.02,20.456,22.35,24.226,24.876,25.678,26.223,26.732,27.087,27.119,27.234,27.298,27.388,27.473,27.514,27.626,27.858,27.732,26.279,24.884,23.176,21.387,19.578,17.985];
 const folds=Array.from({length:24},(_,i)=>{
   const r=ridge(i),u=23-i;
   return [[0,westFold[i]],[shoulderX[i]/82.4,shoulderH[i]],
      ...r?[[r,27.788-.019*Math.abs(11.5-i)]]:[],
      [1-shoulderX[u]/82.4,shoulderH[u]],[1,westFold[u]]].sort((a,b)=>a[0]-b[0])
 });
 const profile=(i,t)=>{
   const arr=folds[i];
   for(let a=1;a<arr.length;a++){
     const [u,p]=arr[a-1],[v,q]=arr[a];
     if(t<=v+.000001)return p+(q-p)*(t-u)/(v-u)
   }
   throw Error('Roof station outside hall')
 };
 const X=t=>W+t*(E-W);
 const sloping=(c,k,i,z0,z1,off,u=0,v=1)=>{
   const fold=folds[i].find(([t])=>t>u+.00001&&t<v-.00001);
   if(fold){
    sloping(c,k,i,z0,z1,off,u,fold[0]);sloping(c,k,i,z0,z1,off,fold[0],v);return
   }
   const a=profile(i,u)+off,b=profile(i,v)+off;
   face(c,k,[X(u),a,z1],[X(v),b,z1],[X(v),b,z0],[X(u),a,z0])
 };
 function aperture(i,z,u,v){
   const a=profile(i,u)-.122,b=profile(i,v)-.122,c=profile(i+1,u)-.122,d=profile(i+1,v)-.122;
   const x=X(u),y=X(v);
   if((a-c)+(b-d)>0){
    if(Math.abs(a-c)<.00005)face(0x668597,lightwell,[x,a,z],[y,d,z],[y,b,z]);
    else if(Math.abs(b-d)<.00005)face(0x668597,lightwell,[x,c,z],[y,b,z],[x,a,z]);
    else face(0x668597,lightwell,[x,c,z],[y,d,z],[y,b,z],[x,a,z])
   }else{
    if(Math.abs(b-d)<.00005)face(0x668597,lightwell,[y,b,z],[x,a,z],[x,c,z]);
    else if(Math.abs(a-c)<.00005)face(0x668597,lightwell,[y,b,z],[x,c,z],[y,d,z]);
    else face(0x668597,lightwell,[y,b,z],[x,a,z],[x,c,z],[y,d,z])
   }
 }
 for(let i=0;i<24;i++){
  const z=N+4*i,k=z+4;
  const roof=tone(0x74878f,1+.017*Math.sin(i*4.43));
  sloping(roof,cap,i,z,k,-.122);
  sloping(0xadb7b9,cap,i,z+.015,z+.124,-.099);
  sloping(0x839499,cap,i,k-.127,k-.042,-.106);
  for(const [u,x] of [[0,W],[1,E]]){
    const h=profile(i,u);
    wall(0x4c565b,frame,x+(u?-.26:.26),h-.33,z+2,3.998,.3,.5);
    wall(u?0x767f82:0xd2d1c9,metal,x+(u?-.11:.112),h-.116,z+2,3.986,.116,.64)
  }
  if(i===23)break;
  const stops=[...new Set([...folds[i],...folds[i+1]].map(v=>v[0]))].sort((a,b)=>a-b);
  for(let j=1;j<stops.length;j++){
    const p=stops[j-1],q=stops[j];
    const f=profile(i,p)-profile(i+1,p),g=profile(i,q)-profile(i+1,q);
    if(f*g<0){const t=p+(q-p)*f/(f-g);aperture(i,k,p,t);aperture(i,k,t,q)}
    else aperture(i,k,p,q)
  }
  if(i>=6&&i<=16){
    // North light at the high shoulder. Keep the mullions under a continuous cap.
    let r=i===6?.965:ridge(i);
    sloping(0x6d8088,lightwell,i,k-.524,k-.16,-.083,Math.max(.031,r-.028),.977)
  }
  // The browser integrates these fine mullions at screen scale.
  if(clay)for(let j=1;j<18;j++){
    const t=j/18,y=profile(i,t)-.122,Y=profile(i+1,t)-.122;
    if(Math.abs(y-Y)>.08)box(0x829094,metal,X(t),Math.min(y,Y),k,.094,Math.abs(y-Y),.088)
  }
 }
 // End cheeks follow the sloping rafters, including different north/south eaves.
 for(const [i,z,r] of [[0,N,-1],[23,S,1]]){
   for(let j=1;j<folds[i].length;j++){
    const [p,a]=folds[i][j-1],[q,b]=folds[i][j];
    let corners=[[X(p),H-.23,z],[X(q),H-.23,z],[X(q),b-.122,z],[X(p),a-.122,z]];
    if(r<0)corners.reverse();
    face(0x4f5e64,frame,...corners)
   }
 }
 box(0x384348,frame,48.8,-.15,187,77.88,H+.11,95.2);
 block(48.8,187,82.4,96,3.1);
 // Folded shoulder seen obliquely in the night aerial. The new cap stops
 // clear of the south bus shelter. The retained fin field is behind its fascia.
 label('主馆南端 · 斜切山墙和折角采光檐');
 const zToe=S+1.756,rafterWidth=4.12;
 const topAt=x=>{
   const t=(x-W)/rafterWidth;
   return 18.425+Math.min(1,Math.max(0,(Math.min(t,20-t)-.84)/4.73))*3.663
 };
 const eave=(x,j)=>{
   const y=topAt(x),a=Math.min(Math.max(0,(y-18.425)/3.663),1);
   return [[x,10.886+3.913*a,zToe+.013],[x,12.466+3.547*a,zToe],[x,y-.156,S+.246],[x,y,S-2.824],[x,17.831+2.886*a,S-11.61]][j];
 };
 for(let i=0;i<20;i++){
   const a=W+i*rafterWidth,b=a+rafterWidth;
   for(let j=0;j<4;j++){
     const mat=j===0?returnMetal:j===1&&i>=2&&i<18?lightwell:returnMetal;
     const c=j===0?0x45555e:j===1?0x788f9b:tone(0x61737b,1+.021*Math.sin(i*1.56));
     const p=eave(a,j),q=eave(b,j),r=eave(b,j+1),s=eave(a,j+1);
     face(c,mat,p,q,r,s);
     const n=([x,y,z])=>[x,y+(j>0?.041:0),z+(j<2?.054:0)];
     tube(0x9ba6a8,metal,n(p),n(s),.057,5);
     if(j===1||j===0)tube(0x69747b,metal,n(p),n(q),.035,5);
     if(i===19)tube(0x929d9d,metal,n(q),n(r),.051,5);
     if(i===0||i===19){
       const l=i===0?p:q,m=i===0?s:r;
       if(j===0)continue;
       const u=[l[0],10.761,l[2]],v=[m[0],10.761,m[2]];
       if(i===0)face(0x47575f,returnMetal,u,v,m,l);
       else face(0x47575f,returnMetal,l,m,v,u)
     }
   }
 }
 for(const side of [-1,1]){
   const x=side<0?W:E;
   const y0=10.96;
   for(let j=0;j<3;j++){
     let x0=x-side*rafterWidth*j,x1=x0-side*rafterWidth;
     const yHigh=topAt(x0)-.26,yOther=topAt(x1)-.26;
     if(side<0)face(0x3d4a51,returnMetal,[x0,y0-1.76,S+1.28],[x1,y0-1.76,S+1.28],[x1,yOther,S+.28],[x0,yHigh,S+.28]);
     else face(0x3d4a51,returnMetal,[x1,y0-1.76,S+1.28],[x0,y0-1.76,S+1.28],[x0,yHigh,S+.28],[x1,yOther,S+.28]);
     box(0x414e55,returnMetal,.5*(x0+x1),4.798,S+1.101,rafterWidth-.014,4.652,.391);
     tube(0x29353c,frame,[x0,4.84,S+1.334],[x0,10.04,S+1.334],.069,6);
   }
   box(0x505d61,metal,x-side*1.77,-.14,S+1.141,3.612,5.114,.62);
   box(0x3b474e,frame,x-side*.238,.011,S+.693,.563,11.026,1.581);
 }

 // West: a tall solid end, two different head heights and a continuous,
 // deeply recessed foyer. Keep the posts, reveals and transoms as painted
 // steel solids. Close viewing must show the depth behind the fold.
 label('主馆西面 · 浅色横纹铝板与竖缝');
 for(let i=0;i<24;i++){
  const z=N+2+i*4,high=westFold[i],foot=i<3||i>=22?-.105:i<12?7.46:9.11;
  const out=W-.066+.048*Math.sin(i*.44);
  wall(0x455157,frame,W+1.28,foot,z,3.998,high-foot-.21,2.59);
  wall(0x747873,metal,W+.098,foot-.021,z,3.96,high-foot-.13,.71);
  wall(tone(pearl,.995+.012*Math.sin(i*3.646)),skin,out-.15,foot,z,3.817,high-foot-.125,.42);
  wall(0x8a8a80,frame,out-.224,foot-.081,z,3.83,.081,.648);
  wall(0xefe9da,metal,out-.376,foot+.016,z,3.793,.062,.109);
  wall(0x4b5558,frame,W-.184,foot,z-2,.231,high-foot-.084,.345);
  // An opaque graphite reveal on the return becomes a fine line as the camera
  // approaches the normal. Recess the lamps in the front of the blades.
  const edgeZ=z-1.922;
  wall(0x848883,metal,out-.401,foot-.012,edgeZ,.144,high-foot-.038,.943);
  wall(0xe4e1d7,metal,out-.658,foot-.011,edgeZ-.078,.034,high-foot-.059,.431);
  wall(0x393d40,frame,out-.671,foot+.012,edgeZ+.078,.032,high-foot-.094,.407);
  wall(0xdadcd4,metal,out-.899,foot-.018,edgeZ,.154,high-foot-.061,.063);
  if(foot>0)wall(0xd8dad1,lamp,out-.938,foot+.046,edgeZ,.049,high-foot-.202,.041);
  wall(0xc2c4bf,metal,out-.223,high-.121,z,3.965,.114,.696);
  if(clay)for(let y=Math.ceil((foot+.146)/.56)*.56;y<high-.205;y+=.56)
    wall(Al,metal,out-.371,y,z,3.81,.041,.049);
  if(foot>0){
    wall(0x6a716e,metal,W+1.3,foot-.125,z,3.982,.076,3.525);
    wall(0x2a3539,frame,W-.21,foot-.196,z,3.913,.072,.237);
    wall(0xe2e2d6,lamp,W+.38,foot-.201,z,3.36,.053,.095);
    wall(Al,metal,W+.75,-.06,z-1.94,.296,foot,.418);
    wall(0xcdd0ca,metal,W+.482,.11,z-1.946,.092,foot-.229,.139);
    wall(0x535c60,frame,W+.72,-.071,z-1.94,.408,.393,.587);
    wall(0x383f42,frame,W+.202,foot-.485,z,.818,.31,.42);
    wall(0xe8e5d8,lamp,W-.022,foot-.43,z,.729,.181,.052);
    halo(W-.84,z,5.74,3.67,.215)
  }
 }
 label('西入口 · 双层玻璃雨篷与高窗');
 for(let i=3;i<22;i++){
   const z=N+2+4*i,y=i<12?7.46:9.11,X0=W+1.92;
   const gate=i===6||i===7||i===8||i===15||i===16||i===17;
   wall(deep,frame,X0+.178,-.054,z,3.999,y+.07,.356);
   const panes=gate?4:3,d=4/panes;
   for(let q=0;q<panes;q++){
    const u=z-2+(q+.5)*d;
    wall(0x395363,gate?glass:spandrel,X0-.041,.086,u,d-.067,2.809,.062);
    wall(0x324d59,i%4===1?glass:lit,X0-.041,3.053,u,d-.067,1.206,.062);
    const count=y>8?3:2;
    for(let j=0;j<count;j++){
     const h=(y-4.47)/count;
     wall(0x45626c,(i+q)%4===1?glass:lit,X0-.038,4.385+j*h,u,d-.073,h-.065,.069)
    }
    wall(0x909997,metal,X0-.11,.014,u-d/2,.078,y-.146,.214);
    if(gate){
     wall(Al,metal,X0-.128,.158,u,d-.101,.136,.14);
     wall(0xc6c7bd,metal,X0-.251,.765,u+(q%2?-1:1)*(d*.5-.128),.043,1.078,.072)
    }
   }
   for(const h of [.041,2.944,4.332,5.857,...(y>8?[7.395]:[])]){
     wall(0xa4aaa5,metal,X0-.099,h,z,3.997,.089,.22)
   }
   if(gate){
    wall(0xb1b9b7,metal,W+.672,3.799,z,3.999,.179,3.092);
    wall(0x505958,frame,W-.906,3.731,z,3.994,.117,.132);
    wall(0xd3cfbd,lamp,W-.08,3.676,z,2.783,.059,.114);
    for(const side of [-1,1])tube(silver,metal,[W-.76,3.98,z+side*1.677],[W+.927,5.286,z+side*1.677],.031,6);
   }
 }
 for(const z of [N+30,N+66]){
   // Keep the sign in front of the mullions, centred on the three bays of its door group.
   wall(0x26333b,frame,W-.149,3.078,z,8.813,.658,.194);
   wall(0x6c747a,metal,W-.174,3.053,z,8.882,.044,.228);
   for(const side of [-1,1])wall(0x3a434b,frame,W+.278,3.132,z+side*4.374,.127,.539,.749);
   word('体 育 馆',W-.261,3.41,z,2.164,.413,'w','#ebebde');
 }
 // Raised letters and enamelled metal rings.
 label('西立面 · 金属五环与馆名');
 const z0=N+67.4,r=2.074,rx=W-1.379;
 for(let i=0;i<5;i++){
   const z=z0+[-4.689,0,4.689,-2.3445,2.3445][i],h=i<3?20.63:18.516;
   // Alternating offsets at each projected crossing, identical to
   // arena-detail.py. Normals are evaluated in physical metre coordinates.
   const amp=.178,rad=.131;
   api.arenaBand(clay?0xe1dfd8:[0x428ee9,0x252639,0xf34e2e,0xfad11b,0x21c77e][i],clay?224:160,clay?24:16,(a,b)=>{
     const ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);
     const x=rx-amp*Math.cos(a*2),dx=2*amp*Math.sin(a*2),len=Math.hypot(dx,r);
     const n=[sb*r/len,ca*cb+sa*sb*dx/len,sa*cb-ca*sb*dx/len];
     const p=pt([x+rad*n[0],h+r*ca+rad*n[1],z+r*sa+rad*n[2]]);
     return [p,n]
   });
   for(let j=0;j<4;j++){
     const a=Math.PI*(.25+.5*j),y=h+r*Math.cos(a),u=z+r*Math.sin(a);
     tube(shade,metal,[rx,y,u],[7.336,y,u],.0515,clay?20:12);
     tube(0x929593,metal,[rx+.097,y,u],[rx+.184,y,u],.071,clay?24:14);
     tube(0x4e5352,metal,[7.09,y,u],[7.279,y,u],.105,clay?24:14);
   }
 }
 word('中国农业大学体育馆',W-1.137,16.429,N+15.82,15.792,1.792,'w','#8e8982');
 word('CHINA AGRICULTURAL UNIVERSITY GYMNASIUM',W-1.136,15.141,N+15.85,14.728,.581,'w','#918b84');
 // Low continuous metal planting troughs are fixed to the venue plinth.
 // No new campus trees, road furniture or objects on the walking line.
 label('西门 · 金属花槽与入口灯');
 for(const [lo,hi] of [[139.3,150.54],[151.34,161.34],[176.66,190.69],[191.9,197.6],[212.64,225.94],[227.9,234.57]]){
   const w=hi-lo,z=.5*(hi+lo);
   wall(0x606354,frame,5.72,-.09,z,w,.454,.813);
   wall(0xb2a184,metal,5.72,.341,z,w+.028,.067,.894);
   wall(0x615335,plain,5.72,.409,z,w-.054,.037,.776);
   const m=Math.ceil(w/.637);
   for(let j=0;j<m;j++){
     const h=.26+.087*Math.sin(j*3.71+lo*.737);
     wall(tone(0x838035,1+.107*Math.sin(j*2.34+lo)),K.hedge,5.72,.419,lo+w*(j+.5)/m,w/m+.007,h,.73+.072*Math.cos(j*.75));
   }
   block(5.72,z,.92,w,.46);
 }
 // East: the high point changes ends. The second layer of shorter panels,
 // narrow cast shadows, notches and diagonal supports are visible from the field.
 label('主馆东面 · 深灰金属折面');
 for(let i=0;i<24;i++){
   const z=N+2+i*4,h=westFold[23-i],j=23-i;
   const lip=10.004-.026*Math.abs(i-12),front=E+.038*Math.sin(.8*i);
   const coat=tone(0x454b4e,1+.033*Math.cos(i*3.627));
   wall(dark,frame,E-1.21,3.55,z,3.999,h-3.71,2.74);
   // Folded upper and lower cassettes are separated by a small drip edge at the crown.
   const trans=h>20.31?19.31+.106*Math.min(8-i,i-3):0;
   if(trans){
     wall(coat,titan,front+.219,lip,z,3.819,trans-lip-.124,.668);
     wall(0x30373d,frame,front+.324,trans-.168,z,3.812,.167,.446);
     wall(tone(coat,1.069),titan,front+.142,trans,z,3.822,h-trans-.122,.584);
     wall(0x4f5356,metal,front+.37,trans+.024,z,3.761,.067,.391)
   } else wall(coat,titan,front+.219,lip,z,3.816,h-lip-.119,.657);
   wall(0x474e56,metal,front+.228,lip-.169,z,3.91,.156,.627);
   wall(0x394047,frame,E+.247,lip+.03,z-2,.215,h-lip-.155,.463);
   wall(0x50565b,metal,E+.464,lip+.052,z-1.937,.117,h-lip-.149,.164);
   wall(0x818686,metal,E+.229,h-.103,z,3.94,.098,.652);
   for(let y=lip+1.43;y<h-.23;y+=1.43)
    wall(0x3d4343,frame,front+(trans&&y>trans?.451:.556),y,z,3.782,.072,.048);
   const low=i===0||i===23?-.066:4.474;
   wall(tone(0x72787a,.989+.029*Math.cos(i*1.73)),titan,E+.016,low,z,3.873,lip-low-.201,.413);
   wall(0x6a7175,metal,E+.142,low,z-1.943,.142,lip-low-.114,.48);
   const tilt=i===0||i===23?0:(i%2===0?1:-1)*.71;
   tube(0x777d7d,metal,[E+.49,lip-.095,z-2],[E+1.21,5.073,z-2+tilt],.078,6);
   if(i===4||i===11||i===17){
    wall(0x3f464e,frame,E+.07,5.417,z,3.57,1.29,.263);
    wall(0x697276,slat,E+.24,5.481,z,3.42,1.133,.143)
   }
 }
 // Track side has a continuous, unsigned graphite field.
 label('东侧裙房 · 金属檐带与面向操场的入口');
 const line=96.234,plinth=94.52;
 block(93.1,187,6.82,95.96,1.36);
 // The rear wall stops behind the window frames. The deeply shadowed
 // window panels and entrance leaves must remain in front at grazing angles.
 const backingEdge=plinth+.141,backingStart=E-1.863;
 box(0x515b63,frame,(backingStart+backingEdge)*.5,-.136,187,backingEdge-backingStart,4.527,95.72);
 box(0x8f9999,metal,E+3.31,4.393,187,7.443,.317,95.995);
 for(let j=0;j<24;j++){
   const z=N+2+4*j;
   // Seen from the track, screen left is south.
   // The northern bays face the track in the December sweep. A warm
   // graphite fascia runs over the recessed service doors and compressors.
   const hue=j<12?0x777570:j<14?0x994932:j<16?0x476e54:j<19?0x418662:0xaa9950;
   const gate=[2,7,10,13,14,18,20].includes(j);
   wall(0x364952,frame,plinth+.12,-.049,z,4,3.811,.19);
   if(gate){
    for(let k=-1;k<=1;k++){
      const u=z+k*1.173;
      wall(0x838e8d,metal,plinth+.287,.024,u,1.17,3.215,.236);
      wall(0x243e4e,glass,plinth+.423,.224,u,1.037,2.839,.064);
      wall(0x67706c,metal,plinth+.423,.153,u,1.124,.074,.089);
      wall(0xb0b2ab,metal,plinth+.531,1.021,u+.413,.049,.645,.047);
      for(const y of [1.062,1.623])wall(0xb0b2ab,metal,plinth+.483,y,u+.413,.043,.045,.121)
    }
   }else if(j%4===1){
     wall(0x949894,slat,plinth+.336,.069,z,3.629,3.437,.229)
   }else{
     for(let k=0;k<4;k++){
       const u=z+(k-1.5)*.889;
       wall(0x254253,window,plinth+.279,.444,u,.824,2.78,.159);
       wall(0x989e9c,metal,plinth+.436,.076,u-.442,.07,3.52,.106)
     }
     wall(silver,metal,plinth+.443,2.535,z,3.828,.081,.124);
     wall(0x78847e,metal,plinth+.35,.352,z,3.66,.091,.409);
     wall(0x9ca29f,metal,plinth+.436,.076,z+1.777,.07,3.52,.106)
   }
   wall(0x3b4044,frame,plinth+1.571,3.25,z,3.998,.13,1.563);
   wall([0,23].includes(j)?0x717a7f:tone(hue,1+.025*Math.sin(.65*j)),plain,line+.347,3.389,z,3.985,1.188,.245);
   wall(0xe6ded4,metal,line+.46,4.577,z,3.992,.126,.309);
   wall(0xb4b9b5,metal,line+.49,3.327,z,3.984,.067,.126);
   wall(0xdbd5c6,stone,line+.077,-.087,z-1.972,.354,3.423,.438);
   wall(0xcbd0c7,lamp,line-.068,3.187,z,1.212,.108,.127);
   if(j<12&&j%3!==0){
    for(let side of [-1,1]){
     const Z=z+side*.68;
     wall(0x454747,frame,line+.147,.076,Z,.99,.112,.704);
     wall(0xb0aea5,metal,line+.201,.183,Z,.904,.725,.565);
     wall(0x797771,K.fan,line+.493,.217,Z,.807,.65,.023)
    }
    block(line+.17,z,.76,2.386,.31)
   }
   if(j%4===1)halo(line+.229,z,2.61,5.457,.225);
 }
 for(const s of [-1,1]){
   box(0x606a6c,metal,E+2.72,-.079,187+s*47.979,7.105,4.398,.18);
   box(0x89918f,metal,E+3.11,4.28,187+s*47.967,7.696,.164,.18)
 }
 // North shoulder: a lower secondary volume and a glazed seam between halls.
 // Keep the existing landing on the west. serviceCourt builds the low east bays.
 label('北侧副馆 · 斜折屋面与侧墙');
 const annexN=78.65,annexS=119.65,ax=8,ar=32.64;
 box(0x4e5b62,frame,(ar+ax)/2,-.197,99.15,ar-ax-1.159,6.932,40.07);
 block(46.44,99.15,76.88,41,2.59);
 for(const side of [-1,1]){
   const x=side<0?ax:ar;
   for(let j=0;j<10;j++){
     const z=annexN+2.05+4.1*j,h=7.421+(j+.5)*.157+side*(j-4.5)*.045;
     wall(0x3d474e,frame,x-side*.64,0,z,4.099,h-.064,1.584);
     wall(side<0?0xb8b9b2:0x737b7f,side<0?skin:titan,x+.142*side,5.796,z,3.925,h-5.87,.519);
     wall(0x878f90,metal,x+.29*side,5.747,z-2.046,.188,h-5.705,.929);
     wall(0x364f5c,window,x+.163*side,.031,z,4.057,5.648,.157);
     wall(0xb5b6af,metal,x+.217*side,0,z-2.012,.315,5.831,.371);
     for(let k=-1;k<=1;k++)wall(0x949e9e,metal,x+.296*side,.047,z+1.02*k,.066,5.741,.117);
     for(let y of [1.014,3.399,4.615])wall(silver,metal,x+.356*side,y,z,4.091,.08,.119);
     if(j===0||j===9)wall(0x5e6a6f,titan,x+.293*side,-.073,z,4.021,5.879,.455)
   }
 }
 function roofP(t,z,y=0){return [ax+(ar-ax)*t,7.421+(z-annexN)/4.1*.157+(2*t-1)*((z-annexN)/4.1-5)*.045+y,z]}
 for(let j=0;j<8;j++){
   const a=j/8,b=(j+1)/8,z0=annexN,z1=annexS;
   const p=(t,r,h=0)=>roofP(t,z0+r*(z1-z0),h+Math.min(t*3,(1-t)*1.9,r*2.23,(1-r)*1.81)*1.139);
   const zs=[0,.15,.3,.45,.6,.75,.9,1];
   for(let i=1;i<zs.length;i++){
     const c=zs[i-1],d=zs[i];
     face(j%2?0x798992:0x72828a,cap,p(a,d),p(b,d),p(b,c),p(a,c));
     tube(0x95a2a9,cap,p(a,c,.006),p(a,d,.006),.066,5)
   }
   for(const z of [z0,z1]){
     const top=roofP(a,z),end=roofP(b,z),low=[top[0],6.515,z],other=[end[0],6.515,z];
     face(0x505b61,frame,...(z===z1?[low,other,end,top]:[other,low,top,end]))
   }
 }
 for(let i=0;i<7;i++){
   const x=ax+(i+.5)*(ar-ax)/7,w=(ar-ax)/7;
   box(0x374a58,glass,x,.031,annexN,w-.11,6.523,.258);
   box(0x49565a,frame,x,6.529,annexN,w-.013,.522,1.134);
   box(Al,metal,x-w/2,-.071,annexN-.127,.21,6.789,.44);
   for(const h of [1.871,3.909,5.1])box(0x8b9290,metal,x,h,annexN-.221,w,.084,.118)
 }
 // Set the bridge behind the broad side stairs. The old model had a void
 // from ground to sky between the two boxes.
 label('两馆之间 · 深色折角与西侧外楼梯');
 // The main link steps down before the gabled gallery on the track side.
 box(0x38444d,frame,40.59,-.091,129.3,50.82,15.09,19.593);
 box(0x6b777b,cap,40.59,14.992,129.29,51.02,.24,19.661);
 box(0x71716b,frame,77.21,-.091,129.3,22.42,6.783,19.593);
 box(0x59656a,cap,77.21,6.689,129.29,22.55,.179,19.661);
 block(51.8,129.3,73.24,19.593,1.65);
 for(let i=0;i<5;i++){
   const z=121.61+3.86*i;
   wall(0x41535e,glass,15.176,-.04,z,3.792,6.929,.162);
   wall(0x3a4a52,corrugated,15.18,6.86,z,3.785,8.274,.351);
   wall(0x69777c,metal,15.047,.054,z-1.912,.171,15.183,.214);
   if(i>2){
    wall(0x34464e,window,88.494,.032,z,3.782,4.396,.272);
    wall(0x566269,titan,88.379,4.464,z,3.8,2.176,.323);
    wall(0x90989a,metal,88.64,.024,z-1.921,.185,6.723,.431)
   }
 }
 for(let i=0;i<22;i++){
   const x=W+(i+.5)*82.4/22,w=82.4/22;
   const h=profile(0,(i+.5)/22);
   box(0x354750,corrugated,x,6.671,N-.033,w-.023,h-7.086,.631);
   box(0x30434d,glass,x,.017,N-.033,w-.047,6.635,.279);
   box(0x6c777b,metal,x-w/2,.003,N-.338,.148,h-.389,.19)
 }
 // Dark north return with the outside flight set inside a deep reveal.
 const bandZ=129.29,span=19.342;
 box(0x364650,frame,12.014,10.12,bandZ,8.064,7.947,span);
 box(0x344955,corrugated,7.944,10.14,bandZ,.126,7.934,span);
 for(const s of [-1,1])box(0x304450,corrugated,12.051,10.028,bandZ+s*span*.5,8.37,8.05,.158);
 box(0x445560,cap,11.979,18.069,bandZ,8.321,.164,span+.121);
 box(0x46535a,metal,7.836,18.125,bandZ,.17,.115,span+.076);
 for(let j=0;j<5;j++){
   const z=121.56+3.865*j;
   wall(0x354b56,corrugated,7.83,6.69,z,3.853,3.477,.28);
   wall(0x23343c,frame,7.74,6.6,z,3.861,.118,.48);
   wall(0x263b45,corrugated,11.64,6.498,z,3.818,.112,7.893)
 }
 // Recess under the bridge for the north-west stair, corner fluted soffit and level landing.
 wall(0x33434b,corrugated,7.858,-.065,124.175,9.105,6.762,.264);
 wall(0x324751,corrugated,7.848,-.065,137.81,2.347,6.772,.278);
 for(const [z,s] of [[128.677,1],[136.603,-1]]){
    box(0x273741,corrugated,11.35,.003,z,7.326,6.659,.199);
    box(0x536268,metal,7.611,.005,z,.179,6.609,.223);
    tube(silver,metal,[7.56,2.891,z+s*.209],[14.84,6.271,z+s*.209],.041,7)
 }
 box(0x303c40,frame,15.73,4.884,132.55,1.828,.118,6.855);
 for(let s of [-1,1])wall(0xe8d5b4,lamp,9.829,6.404,132.55+s*2.9,.154,.043,3.911);
 // Side stair is confined to the venue. No movement of the public road.
 for(let i=0;i<30;i++){
   const x=4.971+i*.332+(i>14?.998:0),y=(i+1)*.163;
   box(step,stone,x,-.079,132.494,.331,y+.079,6.68);
   box(0xcecfc8,stone,x-.151,y-.044,132.494,.067,.048,6.711)
 }
 box(step,stone,10.282,-.078,132.494,1.003,2.523,6.681);
 block(10.298,132.49,10.98,6.764,.91);
 for(const z of [129.241,132.494,135.746]){
    for(let j=0;j<2;j++){
     const X0=4.826+5.978*j,Y0=2.445*j,Z0=X0+4.987;
     for(let t=0;t<=15;t++)tube(silver,metal,[X0+t*.331,Y0+t*.163,z],[X0+t*.331,Y0+t*.163+1.113,z],.026,5);
     for(const y of [.412,1.117]){
      tube(silver,metal,[X0,Y0+y,z],[Z0,Y0+2.445+y,z],y<1?.026:.052,7);
      if(!j)tube(silver,metal,[Z0,Y0+y+2.445,z],[Z0+.991,Y0+y+2.445,z],y<1?.026:.052,7)
     }
    }
 }
}
