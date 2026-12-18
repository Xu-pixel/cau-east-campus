// Apartment 3 has an independent metric grid. The end walls were on different
// campus interpolation spans, making the north end half as deep as the south.
// Landmarks measured on the supplied 1536 x 2136 plan with surveyPt().
function fromRows(rows){
 return v=>{
  let i=0;while(i+2<rows.length&&v>rows[i+1][0])i++;
  const a=rows[i],b=rows[i+1];return a[1]+(b[1]-a[1])*(v-a[0])/(b[0]-a[0])
 }
}
export const rx=fromRows([[69,74.13],[75,77.52],[76.74,79.38],[92.98,96.18],[99,102.2],[117,118.5]]);
export const rz=fromRows([[-60.45,-56.85],[-50.8,-45.28],[-43.93,-33.85],[-38.73,-28.65],[-27.323,-13.02],[-17.323,-3.02],[-7.323,6.98],[4.084,22.62],[24.66,34.48],[29.86,39.68],[38.1,48.12]]);
export const gapNorth=-28.65, gapSouth=22.62;
export const ry=y=>y<=5.2?y:5.2+(y-5.2)*1.023;
export const plan3=[
 [77.52,-45.28,102.2,-28.65],[77.52,22.62,102.2,39.68],
 [102.2,-45.28,118.5,39.68],[118.5,-28.65,134.37,22.62],
 [134.37,.35,155.9,22.62],[155.9,11.96,159.2,22.62],
 [118.5,22.62,163.5,39.68],[163.5,22.62,167.3,35.55]
];
export function aptMesh(b){
 const p=b.position;
 for(let i=0;i<p.length;i+=3){p[i]=rx(p[i]);p[i+1]=ry(p[i+1]);p[i+2]=rz(p[i+2])}
 return b
}
// The long south side has its own constant opening pitch. Do not stretch a
// generic window array around a corner or map the wings through road axes.
export function eastCourt({box,face,post,group,block,halo,K,tone,blender}){
 const {plaster,stone,metal,frame,glass,window,worn,slat}=K;
 const cream=0xdedbd1,brick=0x995e4f,concrete=0xb3ac9f,grille=0x667072;
 const H=ry(47.42), pitch=3.006*1.023;
 const random=(i,j)=>.5+.5*Math.sin(i*972.8+j*147.223+Math.sin(j*31+i*23)*112);
 group('11 东翼实尺/错落体块与屋面');
 const ranges=[[102.2,-45.28,118.5,-28.65],[102.2,22.62,118.5,39.68],...plan3.slice(3)];
 for(let [l,n,r,s] of ranges){
  const w=r-l,d=s-n,x=(l+r)*.5,z=(n+s)*.5;
  box(brick,plaster,x,-.19,z,w,H+.19,d);
  box(0x625b53,worn,x,-.18,z,w+.022,.72,d+.022);
  box(0x878987,metal,x,H,z,w,.17,d);
  box(cream,stone,x,H-.35,z,w+.14,.34,d+.14)
 }
 for(const [x,z,w,d] of [[145.2,15.2,5.9,6.15],[117,32.11,6.21,5.6],[153.51,33.64,4.5,5.73]]){
   box(concrete,stone,x,H+.17,z,w,1.74,d);
   box(0x575a5a,metal,x,H+1.91,z,w+.35,.12,d+.35);
   for(let i=-1;i<=1;i++)box(grille,slat,x+i*1.18,H+.48,z+d/2+.02,1.09,1.13,.087);
   post(grille,metal,x-.9,H+2.037,z,.042,1.8,6)
 }
 function plane(A,B,dir){
  let [cx,cz]=dir==='e'?[0,-1]:dir==='n'?[-1,0]:dir==='s'?[1,0]:[0,1];
  const pt=(u,y,v)=>[A+u*cx-v*cz,y,B+u*cz+v*cx];
  const b=(c,k,u,y,v,w,h,t)=>box(c,k,...pt(u,y,v),cx?w:t,h,cx?t:w);
  const f=(c,k,u,y,v,w,h)=>face(c,k,pt(u-w/2,y,v),pt(u+w/2,y,v),pt(u+w/2,y+h,v),pt(u-w/2,y+h,v));
  return {pt,b,f}
 }
 const {pt,b,f}=plane(102.2,39.68,'s'),len=61.3,span=len/17;
 group('11 东翼实尺/南向窗间墙与基座');
 b(0x796854,worn,(len-span)/2,-.17,.24,len-span,5.34,.52);
 b(cream,stone,(len-span)/2,5.03,.613,len-span,.26,1.274);
 b(concrete,worn,len/2,H-.21,.65,len+.19,.33,1.46);
 for(let i=0;i<17;i++){
  const u=(i+.5)*span,w=span-.4;
  b(i>=14?0x484f58:0xa49b8b,stone,u-span*.5,.035,.8,.32,5.07,.87);
  if(i===16){
   // Solid, terracotta stair return at the end of the grey arcade.
   b(0xa9604d,plaster,u,.173,.026,span,H-.39,.097);
   for(let j=0;j<=14;j++){
    const y=j===0?2.03:5.958+(j-1)*pitch;
    const width=j===0?.998:1.24,height=j===0?1.12:1.68;
    b(0x4b4e4c,metal,u+.201,y-.04,.086,width+.152,height+.115,.078);
    f(0x465760,window,u+.201,y,.139,width,height);
    for(const dx of [-.5,0,.5])f(cream,frame,u+.201+dx*width,y,.15,.05,height);
    for(const dy of [0,height])f(cream,frame,u+.201,y+dy,.151,width+.081,.054);
    b(concrete,stone,u+.201,y-.092,.133,width+.257,.101,.215)
   }
   for(let m=0;m<5;m++)f(grille,metal,u-.78+m*.39,.18,.111,.061,1.23);
   continue
  }
  if(i>=14){
   b(0x40464c,stone,u,-.11,.315,span,5.22,.59);
   b(0x273142,metal,u,4.981,.765,span,.229,1.596);
  }
  f(0x26333b,glass,u,.13,i<14?.543:.63,w,2.773);
  for(let j=0;j<12;j++){
   const a=j*Math.PI/12,d=(j+1)*Math.PI/12;
   const v=(phi,r)=>pt(u+Math.cos(phi)*r,2.9+Math.sin(phi)*r,i<14?.55:.63);
   face(0x303f46,glass,pt(u,2.888,i<14?.55:.63),v(a,w/2),v(d,w/2));
   face(concrete,worn,v(a,w/2),v(a,w/2+.13),v(d,w/2+.13),v(d,w/2))
  }
  for(const t of [-1,0,1])f(0x555450,metal,u+t*.748,.147,i<14?.58:.66,.067,2.77);
  f(grille,metal,u,2.878,i<14?.575:.66,w,.083);
  if(i>=14){
   // Glazed projecting bays wrapped with white spandrels on all three sides.
   for(let j=0;j<14;j++){
    const Y=5.235+j*pitch;
    b(0xe5e4dc,plaster,u,Y,.66,span-.085,.93,1.41);
    b(0xdee0dd,metal,u,Y+.864,.66,span-.02,.11,1.49);
    b(random(i,j)>.63?0x65717a:0x43535e,window,u,Y+.965,.63,span-.135,2.105,1.273);
    for(const dx of [-.485,-.222,.222,.485])b(0xdde2da,frame,u+dx*span,Y+.956,1.277,.066,2.11,.067);
    for(const dx of [-1,1])b(0xe8e4d9,plaster,u+dx*(span/2-.063),Y+.94,.664,.088,2.12,1.286);
    f(0xcacbc4,frame,u,Y+2.555,1.32,span-.14,.049)
   }
   continue
  }
  if(i===5||i===6){
   b(0x8f5041,plaster,u,5.25,.55,span,13*pitch,1.12);
   f(0x28515c,glass,u,5.315,1.124,span-.34,13*pitch-.12);
   for(let j=0;j<13;j++)f(grille,frame,u,5.38+j*pitch,1.132,span-.32,.1);
   f(0x27383e,frame,u,5.33,1.151,.065,13*pitch-.22);
   continue
  }
  b(cream,plaster,u-span/2,5.21,.57,.206,H-5.38,1.235);
  for(let j=0;j<14;j++){
   const y=5.245+j*pitch,t=random(i,j),w=span-.2;
   b(0xb8b5ab,worn,u,y,.56,span-.18,.59,1.195);
   b(0x737677,metal,u,y+.573,1.175,w,.074,.096);
   f(tone(0x50616a,t>.77?1.36:.74+.25*t),window,u,y+.571,.975,w,2.54);
   f(0x656965,frame,u,y+2.945,1,w,.137);
   if(t<.23)f(0x596164,slat,u-.77,y+.92,1.065,1.05,.71);
   if(t>.32&&t<.54)f(0x85807c,plaster,u+(j%2?.81:-.81),y+.58,1.056,.93,2.36);
   for(let k=-2;k<=2;k++)f(cream,metal,u+k*w/5.94,y+.576,1.09,.045,2.48);
   for(let h of [1.29,2.45])f(cream,metal,u,y+h,1.10,w,.054)
  }
 }
 group('11 东翼实尺/侧窗、屋檐与排水立管');
 for(const [x,z,dir,W] of [[118.5,-36.965,'e',16.63],[110.35,-45.28,'n',16.3],
 [126.435,-28.65,'n',15.87],[134.37,-14.15,'e',29],[145.135,.35,'n',21.53],
 [155.9,6.155,'e',11.61],[159.2,17.29,'e',10.66],[163.5,37.615,'e',4.13],
 [167.3,29.085,'e',12.93],[163.25,22.62,'n',8.1]]){
   const wall=plane(x,z,dir),n=Math.max(1,Math.round(W/3.49)),w=W/n;
   wall.b(cream,worn,0,H-.19,.23,W+.14,.39,.71);
   wall.b(0x716860,stone,0,.012,.025,W,5.18,.102);
   for(let i=0;i<n;i++){
    const u=w*(i-(n-1)*.5);
    for(let j=0;j<14;j++){
     const y=5.91+j*pitch;
     wall.f(concrete,worn,u,y-.1,.033,1.96,1.91);
     wall.f(random(i,j)>.74?0x62707c:0x394959,window,u,y,.041,1.808,1.72);
     wall.f(cream,metal,u,y,.052,.061,1.73);
     wall.f(cream,metal,u,y+1.197,.052,1.824,.063);
     wall.b(0xa3988a,stone,u,y-.13,.103,2.09,.112,.228)
    }
    wall.f(0x353f46,glass,u,.78,.109,1.87,2.5);
   }
   post(0x8a8478,metal,...wall.pt(W/2-.25,.19,.15),.083,H-.16,6)
 }
}
