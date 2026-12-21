// Third teaching building, photographs 02 / 05 / 06 / 07. Survey metres.
// Window openings are gaps between piers, lintels and spandrels. Frames and
// compressors sit at different depths even when seen almost parallel to the wall.
export function northEntrance({K,group,tone},{box,face,tube,block,halo,mark},wall){
 const {ceramic,splitStone,plaster,frame,metal,glass,blind,studio,fan}=K;
 const clay=0x89695e,white=0xd7d7d1,alu=0xb3b8bc,shadow=0x383535;
 const pitch=3.82,top=20.16,mid=-137.91,back=16.5;
 const label=name=>group('26 第三教学楼/'+name);
 const tint=(i,j)=>tone(clay,.98+.044*Math.sin(i*81+j*6));
 function condenser(f,u,y,dual=false){
  const h=dual?1.33:.696,w=.895,b=f.panel;
  for(const x of [u-.301,u+.301]){
   b(0x67686a,metal,x,y-.058,.238,.046,.064,.55);
   tube(alu,metal,f.pt(x,y-.257,.055),f.pt(x,y-.058,.436),.021,.021,4,false)
  }
  b(0x747c81,metal,u,y,.219,w,h,.391);
  b(0xd1d3d4,plaster,u,y+.018,.254,w+.005,h-.04,.379);
  for(let j=0;j<(dual?2:1);j++){
   f.pane(0x737779,fan,u,y+j*.643+.019,.451,w-.027,.652);
   b(0x384953,metal,u+.358,y+.498+j*.643,.46,.115,.061,.019)
  }
  const run=[[.422,.26,.226],[.56,.27,.219],[.595,.063,.17],[.5,-.175,.092],[.327,-.193,.055],[.266,.075,.027]];
  for(let i=1;i<run.length;i++){
   const point=([s,t,v])=>f.pt(u+s,y+t,v);
   tube(0x777571,metal,point(run[i-1]),point(run[i]),.026,.026,5,false)
  }
 }
 function facade(f,n,service=false){
  const w=f.len/n,b=f.panel,q=f.pane;
  b(0x96887c,splitStone,f.len/2,-.1,.027,f.len,.739,.105);
  b(0xb6a793,metal,f.len/2,.615,.072,f.len,.053,.114);
  // Individual courses of the split-face footing continue around the
  // returns. Alternate the vertical breaks and recess the dark bedding.
  for(let j=0;j<4;j++){
   const span=.394,shift=j%2?span*.5:0;
   for(let u=-shift;u<f.len;u+=span){
    const l=Math.max(0,u),r=Math.min(f.len,u+span);
    b(tone(0x9d9284,.943+.106*Math.abs(Math.sin(u*17+j))),splitStone,(l+r)*.5,.009+j*.15,.086,r-l-.009,.143,.061)
   }
  }
  for(let j=0;j<5;j++){
   const y=.635+j*pitch,h=2.108,lo=y+.925;
   for(let i=0;i<n;i++){
    const x=(i+.5)*w,ww=w*.654;
    const mat=tint(i,j);
    // Recessed wall panels under each window, with deeper vertical returns.
    b(mat,ceramic,x,y,.033,w,.932,.147);
    b(mat,ceramic,x,lo+h,.077,w,pitch-.925-h+.004,.206);
    for(const side of [-1,1]){
     const half=(w-ww)*.5;
     b(tone(mat,side>0?.97:1.02),ceramic,x+side*(w+ww)*.25,y,.08,half,pitch,.202);
    }
    q(shadow,frame,x,lo,.012,ww,h);
    b(0x777d7f,metal,x,lo+.084,.036,ww-.059,h-.151,.044);
    const style=(i+j*5+Math.round(f.len))%4;
    for(const side of [-1,1]){
     const X=x+side*(ww-.12)/4;
     q(0x426068,style===1?studio:style===2?glass:blind,X,lo+.139,.069,(ww-.193)*.5,1.379);
     q(0x496570,glass,X,lo+1.578,.074,(ww-.18)*.5,.412);
    }
    b(alu,metal,x,lo+1.517,.089,ww-.086,.062,.051);
    b(0xbebdba,metal,x,lo+.12,.089,.045,1.399,.055);
    b(0xa5a1a1,metal,x,lo+.05,.126,ww+.011,.052,.122);
   }
   if(j===0||j===2||j===4){
    b(0x83837e,metal,f.len*.5,lo+1.499,.197,f.len+.21,.033,.071);
    b(0xc3c3bd,metal,f.len*.5,lo+1.53,.199,f.len+.21,.062,.078);
    for(let i=1;i<n;i+=2)b(0x7c786d,metal,i*w,lo+1.452,.217,.048,.148,.077)
   }
   if(service){
    if(j>0)condenser(f,w,y+.21,j>1);
    if(n>2&&(j===0||j===3))condenser(f,f.len-w,y+.121,j===3)
   }else if(n>2){
    if(j!==1)condenser(f,w,y+.162,j===3);
    if(j===0||j===2||j===4)condenser(f,f.len-w,y+.039,j===0);
    if(j===2&&n>4)condenser(f,3*w,y+.314)
   }
  }
  b(white,plaster,f.len/2,top-.445,.091,f.len+.337,.807,.236);
  b(0x878981,metal,f.len/2,top+.352,.106,f.len+.428,.083,.317)
 }
 label('北翼两侧教室 · 方砖、深窗、外机');
 for(const [l,r,z,n] of [[-161.4,-155.61,13.82,3],[-155.61,-145.1,11.47,5],[-132.01,-129.41,13.64,1],[-129.41,-119.91,8.91,4]]){
  box(clay,ceramic,(l+r)/2,-.11,(back+z)/2,r-l,top+.11,back-z);
  box(0x898885,plaster,(l+r)/2,top,(back+z)/2,r-l,.086,back-z);
  mark(l,z,r,back);block((l+r)/2,(back+z)/2,r-l,back-z,1.02,.54);
  facade(wall('n',z,l,r),n);
  if(l===-155.61)facade(wall('e',r,z,back),3,true);
  if(l===-129.41)facade(wall('w',l,z,13.64),2,true);
  if(l===-132.01)facade(wall('w',l,z,back),2,true)
 }
 facade(wall('w',-155.61,11.47,13.82),2,true);
 for(const x of [-155.84,-144.89,-132.283]){
  const z=x< -150?13.46:16.047;
  tube(white,plaster,[x,.325,z],[x,20.34,z],.083,.083,9);
  for(let j=0;j<10;j++)tube(0x70716d,metal,[x,1.5+1.91*j,z],[x,1.56+1.91*j,z],.096,.096,9);
  tube(white,plaster,[x,.34,z],[x,.172,z-.336],.083,.083,8)
 }
 // The white roof hood projects above the joint of the stair and the
 // recessed teaching wing. Its shadow edge is visible from the west.
 box(white,plaster,-132.02,20.22,16.424,3.63,2.925,3.192);
 box(white,plaster,-132.02,23.15,16.09,4.413,.357,4.805);
 box(0x8d918f,metal,-132.02,23.504,16.09,4.496,.095,4.847);
 label('白色弧窗楼梯间 · 竖梃、雨檐和门阶');
 const radius=5.14,centerZ=18.132,count=16;
 const curve=(p,y,offset=0)=>{
  const angle=(p/count-.5)*2.51;
  return [mid+(radius+offset)*Math.sin(angle),y,centerZ-(radius+offset)*Math.cos(angle)]
 };
 const sheet=(i,y,h,v,col,k)=>face(col,k,curve(i+1,y,v),curve(i,y,v),curve(i,y+h,v),curve(i+1,y+h,v));
 const band=(i,y,h,v,d,col,mat)=>{
  sheet(i,y,h,v,col,mat);
  for(const Y of [y,y+h])face(col,mat,curve(i,Y,v),curve(i+1,Y,v),curve(i+1,Y,v-d),curve(i,Y,v-d))
 };
 for(let i=0;i<count;i++){
  for(let j=1;j<=5;j++){
   const y=.663+j*pitch;
   const pier=i===3||i===12;
   band(i,y-.91,pier?pitch:1.066,.162,.336,white,plaster);
   if(pier)continue;
   sheet(i,y+.141,2.786,-.058,0x434e54,frame);
   sheet(i,y+.221,2.625,0x0,i%3?0x6d8897:0x687780,(j+i)%5===0?studio:glass);
   for(const t of [.181,.798,2.364,2.825])band(i,y+t,.045,.047,.077,0x727b80,metal);
   tube(0x858988,metal,curve(i,y+.135,.032),curve(i,y+2.97,.032),.039,.039,5,false)
  }
  band(i,22.616,.895,.161,.351,white,plaster);
  band(i,23.503,.085,.235,.44,alu,metal);
  face(0x8f8d89,plaster,curve(i,23.488,.116),curve(i+1,23.488,.116),[mid,23.488,centerZ]);
  if(i<5||i>=11){
   sheet(i,.645,3.176,-.01,0x4f6166,glass);
   tube(alu,metal,curve(i,.644,.042),curve(i,3.84,.042),.048,.048,5,false)
  }else face(white,plaster,curve(i,3.601,.158),curve(i+1,3.601,.158),[mid,3.602,centerZ])
 }
 for(const x of [mid-2.956,mid+2.956]){
  box(white,plaster,x,.581,14.01,.369,3.277,.496);
  box(0xbcbeb8,metal,x,.625,13.999,.412,.17,.545)
 }
 box(0x393d3a,frame,mid,.477,14.68,5.77,3.36,.42);
 const door=wall('n',14.462,mid-2.82,mid+2.82);
 for(let i=0;i<6;i++){
  const u=(i+.5)*.94;
  door.panel(alu,metal,u,.67,.033,.931,3.038,.09);
  door.pane(0x394e50,glass,u,.746,.086,.855,2.873);
  door.panel(0xd7b757,metal,u,1.849,.114,.91,.056,.031);
  door.panel(0x274b65,frame,u,1.794,.114,.91,.05,.031);
  if(i>0&&i<5)door.panel(0xd3cec1,metal,u+(i%2?.37:-.37),1.027,.184,.032,1.152,.052)
 }
 for(let j=0;j<5;j++){
  const z=10.123+j*.364;
  box(0xa79c90,splitStone,mid,-.043,z,11.415,.141*(j+1),.376);
  box(0xb9b3a8,K.granite,mid,.127*(j+1),z-.011,11.421,.035,.392)
 }
 box(0xaaa598,K.granite,mid,-.044,14.17,11.46,.712,4.845);
 block(mid,15.492,5.82,2.37,1.52);
 for(const dx of [-1,1]){
  block(mid+dx*4.537,15.29,2.97,2.52,.91);
  box(white,plaster,mid+dx*4.3,20.21,17.22,.364,3.138,2.097)
 }
 box(white,plaster,mid,23.26,17.61,12.89,.364,6.55);
 box(0x969791,metal,mid,23.606,17.61,12.946,.084,6.59);
 halo(mid,13.82,7,6,.95);
}
