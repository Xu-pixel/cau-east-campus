// 三教与南翼。以现状图上的屋角、院界、图书馆和工学院为基准。
// 此文件用已拟合的场地米制坐标，窗格、檐口与铺地共用相同尺度。
// 斜角照片中看不到的西半部窗数和屋顶设备按可见的标准跨估计。
import {foodPorch,landingTop} from './facultyPlan.mjs';
import {northEntrance} from './northEntrance.mjs';
import {DX,DZ,SX,SZ} from './survey.mjs';

function measured(api,plan){
 const at=([x,y,z])=>[DX(x),y,DZ(z)];
 const span=(x,z,w,d)=>{const a=DX(x-w/2),b=DX(x+w/2),m=DZ(z-d/2),n=DZ(z+d/2);return [(a+b)/2,(m+n)/2,b-a,n-m]};
 const box=(c,k,x,y,z,w,h,d)=>{const [i,j,a,b]=span(x,z,w,d);api.box(c,k,i,y,j,a,h,b)};
 const rect=(c,k,l,n,r,s,y)=>{const [i,j,a,b]=span((l+r)/2,(s+n)/2,r-l,s-n);api.flat(c,k,i,y,j,a,b)};
 const face=(c,k,...a)=>api.face(c,k,...a.map(at));
 const tube=(c,k,a,b,...q)=>api.tube(c,k,at(a),at(b),...q);
 const block=(x,z,w,d,a=1.4,t=.62)=>api.block(...span(x,z,w,d),a,t);
 const halo=(x,z,w,d,a)=>api.halo(...span(x,z,w,d),a);
 function sign(label,x,y,z,w,h,dir,col){
   const [i,j,a,b]=span(x,z,w,w);
   api.sign(label,dir==='s'||dir==='n'?i:DX(x),y,dir==='s'||dir==='n'?DZ(z):j,dir==='s'||dir==='n'?a:b,h,dir,col)
 }
 const tile=(l,n,r,s)=>plan.pads.push([DX(l),DZ(n),DX(r),DZ(s),'pave']);
 const mark=(l,n,r,s)=>plan.buildings.push([DX(l),DZ(n),DX(r),DZ(s),0]);
 return {at,span,box,rect,face,tube,block,halo,sign,tile,mark}
}

export function teaching(api,plan){
 const {K,group,tone}=api;
 const {brick,plain,stone,window,lit,frame,metal,glass,spandrel,slat,perforated,lantern}=K;
 const {box,rect,face,tube,block,mark,halo,sign}=measured(api,plan);
 const white=0xdeddd5,ivory=0xcacbc6,render=0xd1d2cf,terr=0xa66552,brown=0x975444,red=0x955447,grit=0x857f74,
       rail=0x515453,alu=0xbac2c1,inner=0x323b3d,edge=0x8e9694,flashing=0xa4a6a5;
 const rnd=(a,b=0)=>{let s=Math.sin(a*47.591+b*123.139)*4593.936;return s-Math.floor(s)};
 const g=s=>group('26 第三教学楼/'+s);
 const gS=s=>group('27 食院南翼/'+s);
 // Basis in the plane of an elevation. Positive v points outwards.
 function wall(side,coord,start,end){
   const E=side==='e',X=E||side==='w',du=side==='s'||side==='w'?1:-1;
   const pt=(u,y,v=0)=>{let d=du>0?start+u:end-u;return X?[coord-du*v,y,d]:[d,y,coord+du*v]};
   const panel=(c,k,u,y,v,w,h,d)=>box(c,k,...pt(u,y,v),X?d:w,h,X?w:d);
   const pane=(c,k,u,y,v,w,h)=>face(c,k,pt(u-w/2,y,v),pt(u+w/2,y,v),pt(u+w/2,y+h,v),pt(u-w/2,y+h,v));
   return {panel,pane,pt,len:end-start,seed:coord+start*.43,side}
 }
 function mass(l,n,r,s,h,c,k=brick,y=-.14,solid=true){
   const X=(l+r)*.5,Z=(n+s)*.5,W=r-l,D=s-n;
   box(c,k,X,y,Z,W,h-y,D);
   box(0x807f78,plain,X,h-.014,Z,W-.15,.07,D-.15);
   // Thin metal drip edge, raised coping and tarred, recessed roof.
   for(const i of [-1,1]){
     const side=(col,mt,at,ht,w)=>{box(col,mt,X,at,Z+i*(D-.16)*.5,W+.054,ht,w);box(col,mt,X+i*(W-.16)*.5,at,Z,w,ht,D-.28)};
     side(ivory,stone,h-.47,.74,.216);
     side(rail,metal,h+.221,.09,.29);
     side(flashing,metal,h+.305,.06,.325);
   }
   if(solid){
     block(X,Z,W,D,1.54,.66);
     box(grit,stone,X,-.082,Z,W+.096,.46,D+.096)
   }
   mark(l,n,r,s)
 }
 function windows(f,start,y,w,h,n,a=0,litChance=.28,recess=.111,glassType=window,simple=false){
   const {panel:b,pane:q,seed}=f,base=start+w*.5,pitch=w/n,br=.046;
   // Slightly recessed glazing with a deep reveal below the brick lintel.
   q(0x423d3a,frame,base,y-.061,recess-.085,w+.187,h+.2);
   b(edge,metal,base,y-.037,recess-.048,w+.124,h+.096,.111);
   q(alu,metal,base,y,recess+.011,w,h);
   const room=rnd(seed+start*.183,y),litNow=room<litChance;
   for(let i=0;i<n;i++){
     let r=rnd(start*1.6+i*.94+seed,y);
     let col=litNow?(r>.6?0x617480:0x596e77):(r>.75?0x495e67:r>.36?0x354f5c:0x40555e);
     q(col,glassType,start+pitch*(i+.5),y+br,recess+.024,pitch-(n>6?.056:.065),h-2*br);
   }
   q(alu,metal,base,y+h*.727,recess+.033,w,.053);
   if(!simple){
    b(0x8d918f,metal,base,y+h+.034,recess-.035,w+.183,.061,.205);
    b(0xc1bfb7,stone,base,y-.105,recess-.009,w+.195,.111,.315);
    if(a)b(0xb0b6b4,metal,base,y+.24,recess+.076,w,.042,.041);
    for(let i=2;i<n;i+=2)b(alu,metal,start+pitch*i,y,recess+.047,.049,h,.052);
   }
 }
 function row(f,count,floors,step=3.69,opt={}){
   const {panel:b,pane:q,len:L,seed}=f,p=L/count;
   const {color=terr,band=false,kind=brick,top=.64,simple=false,ac=0,start=0,h=2.21,columns=4,light=.28}=opt;
   for(let j=0;j<floors;j++){
     let y=start+j*step;
     if(band)b(ivory,stone,L/2,y+.046,.058,L,.44,.188);
     else b(0xccc7bd,plain,L/2,y+.23,.071,L,.086,.142);
     for(let i=0;i<count;i++){
       const mid=p*(i+.5),W=p*(top>.98?.968:top);
       let cc=tone(color,.956+.081*rnd(i+seed,2*j));
       if(kind===brick)q(cc,kind,mid,y+.341,.013,p-.03,step-.352);
       windows(f,mid-W/2,y+.981,W,h,columns,false,light,.137,window,simple);
       if(ac&&j&&((i+1)%ac===0||ac===1)){
        const u=mid+(i%2?-1:1)*Math.min(.49,W*.26);
        b(0x6f7472,metal,u,y+.095,.369,.943,.694,.569);
        q(0xc2c4bf,perforated,u,y+.133,.656,.91,.637);
        if(!simple)for(let v of [-.34,.34])b(rail,metal,u+v,y+.045,.348,.071,.064,.686);
       }
     }
   }
   if(!simple)for(let i=1;i<count;i+=3)b(flashing,metal,p*i,start+.022,.167,.092,step*floors-.028,.124)
 }
 function stair(x,z,l,h,levels,st=3.65){
   mass(x-4.15,z,x,z+l,h,0xd2d3cc,stone);
   const f=wall('e',x,z,z+l);
   for(let j=0;j<levels;j++){
     let y=.48+st*j;
     windows(f,.136,y,l-.272,st-.82,5,true,.37,.169);
     for(const s of [-1,1]){
       const ret=wall(s>0?'s':'n',z+(s>0?l:0),x-2.13,x);
       windows(ret,.075,y,1.98,st-.82,2,true,.25,.125)
     }
     f.panel(white,stone,l/2,y-.62,.115,l+.178,.57,.486);
   }
   f.panel(white,stone,l/2,h-.73,.148,l+.38,.615,.396)
 }
 function serviceRoof(x,z,w,d,h){
  box(0xbfc1bd,stone,x,h,z,w,1.49,d);
  box(0xe1ded0,stone,x,h+1.49,z,w+.23,.152,d+.23);
  for(let i=-1;i<2;i++)box(0x697477,slat,x+w*.502,h+.42,z+i*d*.235,.058,.88,d*.2);
  for(const s of [-1,1])box(0x646d72,metal,x-w*.83,h+.15,z+s*d*.37,.886,.582,1.68)
 }
 function fence(x0,z0,x1,z1,h){
   const dx=x1-x0,dz=z1-z0,n=Math.ceil(Math.hypot(dx,dz)/1.65);
   for(let j=0;j<=n;j++)box(rail,metal,x0+dx*j/n,h,z0+dz*j/n,.045,.82,.045);
   for(const dy of [.36,.77])tube(alu,metal,[x0,h+dy,z0],[x1,h+dy,z1],.023,.023,5,false)
 }
 g('北翼主楼与开间');
 mass(-211.42,12.55,-161.4,37.56,22.79,red);
 mass(-161.4,16.5,-119.91,37.56,22.79,red);
 mass(-119.91,12.55,-99.2,37.56,22.79,red);
 for(const [l,r,n] of [[-211.42,-161.4,11],[-119.91,-99.2,5]]){
  row(wall('n',12.55,l,r),n,6,3.694,{top:.747,band:true,columns:4,ac:3});
 }
 northEntrance(api,measured(api,plan),wall);
 g('北翼主楼与开间');
 row(wall('s',37.56,-211.42,-99.2),24,6,3.694,{top:.805,ac:2,simple:true});
 row(wall('w',-211.42,12.55,37.56),6,6,3.69,{top:.67,band:true,simple:true});
 for(const [l,r] of [[-211.42,-189.64],[-180.81,-169.2],[-111.46,-99.2]]){
   const f=wall('n',11.12,l,r);
   mass(l,11.12,r,12.55,22.87,terr);
   row(f,Math.max(2,Math.round((r-l)/4.5)),6,3.69,{top:.788,ac:3,band:true,columns:4})
 }
 for(let x of [-191,-145,-119])serviceRoof(x,19.9,7.25,4.47,22.82);
 g('北楼东山墙与顶层挑台');
 // Above the low wing is a blind brick service bay and a setback loggia.
 mass(-99.2,11.12,-95.41,23.86,23.23,brown);
 const tall=wall('e',-95.41,11.12,23.86);
 for(let j=0;j<6;j++){
   tall.panel(ivory,plain,6.37,.19+3.73*j,.062,12.69,.132,.14);
   if(j>=4)windows(tall,1.22,.92+3.73*j,1.338,1.984,2,false,.25,.163)
 }
 for(let u of [.072,11.37])tall.panel(white,metal,u,0,.104,.115,23.09,.195);
 mass(-99.2,23.86,-96.4,37.44,19.42,red);
 const terra=wall('e',-96.4,23.86,37.44);
 for(let y of [7.54,11.29,15.04,18.79])terra.panel(0xcfbfb2,plain,6.79,y,.058,13.56,.114,.153);
 windows(wall('e',-99.2,23.86,37.56),.42,19.93,12.83,2.43,11,true,.31,.18);
 box(white,stone,-97.24,22.74,30.62,4.26,.37,13.76);
 for(const z of [24.05,30.54,36.94])box(white,stone,-95.6,19.62,z,.287,3.26,.41);
 fence(-95.76,24.14,-95.76,37,19.55);
 for(let x of [-109.7,-124.4])serviceRoof(x,32.76,8.1,4.6,22.81);
 // North elevation continues at three storeys to the plaza junction.
 g('广场东端低翼 · 砖墙、长窗与挑檐');
 mass(-99.2,11.08,-68.12,29.73,13.28,terr);
 mass(-99.2,29.73,-76.84,37.56,10.15,render,stone);
 const ef=wall('e',-68.12,11.08,22.25);
 for(let j=0;j<3;j++){
   let y=4.19*j;
   for(const s of [.85,5.75])windows(ef,s,y+1.105,4.56,2.604,5,false,j===2?.68:.24,.138);
   ef.panel(ivory,plain,5.59,y+.598,.039,11.19,.083,.13);
 }
 ef.panel(white,stone,5.57,12.779,.125,11.29,.45,.309);
 ef.panel(0x525955,metal,5.57,13.233,.161,11.39,.111,.364);
 row(wall('n',11.08,-99.2,-68.12),6,3,4.188,{top:.761,h:2.546,columns:5,color:terr});
 row(wall('s',29.73,-76.84,-68.12),2,3,4.188,{top:.741,h:2.467,color:terr});
 row(wall('s',37.56,-99.2,-76.84),4,2,4.285,{top:.833,h:2.46,kind:stone,band:true});
 fence(-91.08,12.04,-70.22,12.04,13.552);
 fence(-69.03,13.88,-69.03,28.42,13.551);
 g('东端玻璃楼梯间与白色门厅');
 stair(-67.534,22.19,4.578,15.477,4,3.715);
 mass(-76.84,29.73,-70.2,34.8,9.244,0xd5d5cd,stone);
 mass(-76.65,26.77,-68.11,29.727,9.253,0xd5d5cd,stone);
 row(wall('e',-70.2,29.73,34.8),1,2,4.18,{kind:stone,top:.811,h:2.465,columns:5});
 row(wall('e',-68.11,26.77,29.73),1,2,4.18,{kind:stone,top:.793,h:2.471,columns:3});
 row(wall('e',-76.84,34.8,37.56),1,2,4.23,{kind:stone,top:.743,h:2.477,columns:3});
 // Short glass vestibule, accessible from the sheltered approach.
 const vestib=wall('s',34.8,-76.84,-70.2);
 windows(vestib,.27,.11,6.12,3.4,6,true,1,.16,lit);
 windows(vestib,.31,5.07,6.04,2.72,6,false,.25,.131);
 vestib.panel(white,stone,3.33,3.57,1.444,7.094,.326,3.28);
 vestib.panel(0x465055,frame,3.33,3.831,1.56,7.19,.102,3.31);
 for(const u of [.37,6.32])vestib.panel(ivory,stone,u,-.053,2.57,.242,3.654,.242);
 for(let i=-1;i<=1;i++)vestib.panel(0xffe2ba,lantern,3.32+i*1.75,3.523,1.82,.512,.045,.185);
 halo(-73.51,36.42,6.58,5.7,1.01);
 g('两内院 · 通廊与门洞');
 mass(-152.58,37.56,-126.75,62.12,11.67,terr);
 for(const s of ['w','e'])row(wall(s,s==='w'?-152.58:-126.75,37.56,62.12),5,3,3.705,{top:.882,columns:5,band:true});
 for(const x of [-194.21,-85.73]){
   mass(x-1.776,37.56,x+1.776,62.12,4.56,ivory,stone,4.029,false);
   box(white,stone,x,3.893,49.842,3.725,.225,24.66);
   for(let j=0;j<6;j++){
     const z=38.02+j*4.719;
     // The west court has one broad opening in the middle bay.
     if(x!==-194.21||j<2||j>3)for(const t of [-1,1]){
       box(white,stone,x+t*1.451,-.105,z,.374,4.26,.446);
       block(x+t*1.451,z,.39,.447,.52);
       box(0x756e64,stone,x+t*1.451,-.08,z,.417,.429,.479)
     }
     if(j<5){
       box(0x6e7270,frame,x,3.83,z+2.376,.851,.085,.31);
       box(0xf3eed0,lantern,x,3.766,z+2.376,.793,.077,.282);
       halo(x,z+2.376,5.66,5.77,.94)
     }
   }
 }
 // Four faces on both sides of the central courtyard. Flat roofs step down eastwards.
 gS('南院与沿街教研室');
 mass(-199.81,62.12,-73.51,81.86,17.74,0xac715d);
 mass(-208.16,71.12,-199.81,81.86,17.72,0xb07461);
 row(wall('n',62.12,-199.81,-73.51),27,5,3.432,{top:.812,band:true,ac:2,simple:true,color:0xb07461,h:2.072});
 row(wall('s',81.86,-185.6,-94.05),20,5,3.436,{top:.767,ac:2,simple:true,color:0xb37b63,h:1.982});
 row(wall('w',-208.16,71.12,81.86),2,5,3.4,{top:.685,simple:true});
 row(wall('w',-199.81,62.12,71.12),2,5,3.4,{top:.712,simple:true});
 mass(-94.05,81.86,-73.51,96.31,17.69,0xab695b);
 mass(-207.44,81.86,-185.6,99.12,17.69,0xab695b);
 for(const [l,r,s] of [[-207.44,-185.6,99.12],[-94.05,-73.51,96.31]]){
   row(wall('s',s,l,r),5,5,3.42,{band:true,h:2.082,top:.785});
   if(l< -130)row(wall('e',r,81.86,s),4,5,3.434,{simple:true,h:2.052,top:.733});
   row(wall('w',l,81.86,s),4,5,3.43,{simple:true,h:1.956,top:.691})
 }
 gS('东山墙与玻璃伸缩缝');
 row(wall('e',-73.51,62.12,68.92),1,5,3.449,{top:.827,h:2.089,columns:6,color:0xaa6a55});
 row(wall('e',-73.51,75.26,96.31),3,5,3.419,{top:.871,h:2.01,columns:7,color:0xab735c,band:true,light:.32});
 stair(-72.22,68.92,4.15,20.131,5,3.942);
 box(0xa26956,brick,-73.243,-.094,74.269,1.012,18.12,2.358);
 box(white,stone,-73.22,17.732,74.268,1.27,.67,2.532);
 for(let j=0;j<4;j++)for(let i=0;i<2;i++){
   let u=78.96+i*6.99,y=3.42*j+3.951;
   box(0xc1bfb9,stone,-73.027,y,u,.845,.128,6.186);
   box(0x909998,metal,-72.66,y+.14,u,.051,.546,6.052);
   box(0xdedaca,metal,-72.603,y+.711,u,.078,.06,6.068);
   for(let t of [-1,1])box(0xafb5b1,metal,-72.625,y+.58,u+t*2.902,.06,.379,.061)
 }
 gS('屋顶高窗与白色后退层');
 mass(-134.4,62.41,-102.7,81.435,21.72,render,stone,17.72,false);
 mass(-102.67,64.71,-88.96,81.49,21.62,render,stone,17.72,false);
 for(const [x,z] of [[-88.96,64.71],[-102.7,62.41]])windows(wall('e',x,z,81.356),.18,18.398,80.936-z,2.53,14,true,.27,.139);
 windows(wall('s',81.435,-134.4,-88.97),.312,18.41,44.89,2.45,28,true,.34,.186);
 windows(wall('n',62.41,-134.4,-102.7),.482,18.29,30.84,2.598,24,false,.25,.18);
 fence(-125.95,63.18,-109.19,63.18,21.985);
 for(let j=0;j<6;j++){
   let a=-76.5-j*1.93,b=65.4+j*.295;
   box(0xc8c9bf,metal,a,17.795,b,1.19,.89,.597);
   box(0xa2a6a0,slat,a+.596,17.85,b,.046,.763,.52)
 }
 serviceRoof(-187,79,8.68,4.73,17.77);
 // Recessed north entrance. Keep the red-brick end bay unlettered.
 g('北门与院内入口');
 const foyer=(side,level,start,end,name)=>{
  const raw=wall(side,level,start,end),m=(end-start)/2;
  const lift=side==='s'?landingTop(foodPorch):0;
  const f={...raw,panel:(c,k,u,y,...rest)=>raw.panel(c,k,u,y+lift,...rest),
   pane:(c,k,u,y,...rest)=>raw.pane(c,k,u,y+lift,...rest),pt:(u,y,v)=>raw.pt(u,y+lift,v)};
  f.panel(0x353f40,frame,m,-.094,.527,end-start,3.9,1.067);
  windows(f,.228,.075,end-start-.456,3.024,8,true,.36,1.176,glass);
  for(let j=0;j<4;j++)f.panel(alu,metal,m+(j-1.5)*.865,.916,1.277,.036,.691,.07);
  f.panel(white,stone,m,3.584,1.74,end-start+1,.31,3.431);
  f.panel(0x505653,metal,m,3.876,1.75,end-start+1.098,.079,3.531);
  f.panel(0x7d4739,frame,m,3.035,1.211,5.973,.574,.175);
  sign(name,...f.pt(m,3.317,1.318),name.length*.434,.332,side,'#e8dbbf');
  for(let i=0;i<4;i++)f.panel(0xece1bf,lantern,m+(i-1.5)*1.45,3.547,2.74,.56,.043,.205);
  const [x,,z]=f.pt(m,0,.591),onX=side==='e'||side==='w';
  block(x,z,onX?1.26:end-start,onX?end-start:1.26,.827);
  const [a,,b]=f.pt(m,0,2.44);halo(a,b,8,6,1.27)
 };
 foyer('e',-126.75,46.08,53.69,'第三教学楼');
 foyer('w',-152.58,46.08,53.69,'第三教学楼');
 foyer('s',81.86,-143.82,-136.56,'食品学院');
 landscape(api,plan)
}

function landscape(api,plan){
 const {K,group,tone,info}=api;
 const {grass,stone,frame,pave,metal,wood,hedge,plain,lantern,road,strip}=K;
 const {box,rect,face,tube,span,block,tile,halo,sign,at}=measured(api,plan);
 const iron=0x465057,gran=0xaaa9a0,grassC=0x7e914a,paving=0xb8b5ac;
 const hash=(x,z)=>.5+.5*Math.sin(x*42.17+z*9.756);
 const link=(w,...p)=>plan.ways.push({kind:'walk',width:w,points:p.map(([x,z])=>[DX(x),DZ(z)])});
 const shrub=(x,z,w,d,h=.47,c=0x596f3e)=>{
   box(tone(c,.76),hedge,x,.05,z,w,.752*h,d);
   box(c,hedge,x,h*.68,z,w-.028,h*.37,d-.028);
   const num=Math.ceil(Math.max(w,d)/.53);
   for(let j=0;j<num;j++){
     const u=(j+.5)/num-.5,jit=hash(x+j,z);
     box(tone(c,.958+jit*.123),hedge,x+(w>d?w*u:0),h*.882,z+(w>d?0:d*u),w>d?w/num+.004:w*.968,h*(.184+jit*.149),w>d?d*.96:d/num+.002)
   }
   block(x,z,w,d,.47,.52);api.map.push([...span(x,z,w,d),0,h,false,c]);
 };
 const bed=(l,n,r,s,bush=false)=>{
   const x=(l+r)/2,z=(n+s)/2,w=r-l,d=s-n;
   box(gran,stone,x,-.137,z,w,.232,d);
   box(tone(grassC,.966+.081*hash(x,z)),grass,x,.09,z,w-.22,.042,d-.22);
   if(bush)shrub(x,z,w-.42,d-.42,.41);
   else block(x,z,w,d,.35,.13);
   api.map.push([...span(x,z,w,d),1,.132]);
 };
 function plant(x,z,h,r,style=0){
   api.tree(DX(x),DZ(z),h,r,style);
   if(DX(x)<=-68)block(x,z,.366,.366,1.07,.62)
 }
 function lamp(x,z,dir,h=5.06,s=.96){
   const m=0x69747b,gasket=0x353d42,finish=0x929896;
   const shaft=(col,base,rise,r,t=r,n=20)=>tube(col,metal,[x,base,z],[x,base+rise,z],r,t,n);
   const side=dir<0?-1:1;
   // Tapered galvanised pole with an inspection hatch on the pavement
   // side. Rings are seated on the flange, with a gap below the upper cap.
   shaft(0x6b7170,-.099,.262,.182,.169,12);
   shaft(gasket,.162,.018,.161);
   shaft(m,.18,.026,.158,.153);
   for(const u of [-1,1])for(const v of [-1,1]){
    const a=x+u*.087,b=z+v*.087;
    tube(iron,metal,[a,.205,b],[a,.232,b],.018,.017,6);
    tube(0x858886,metal,[a,.232,b],[a,.243,b],.009,.009,8)
   }
   shaft(0x7a8283,.204,.35,.093,.082);
   shaft(iron,.554,.012,.084);
   shaft(m,.566,.036,.085,.072);
   shaft(finish,.602,h-.683,.074,.048,32);
   shaft(m,h-.081,.045,.052,.05);
   shaft(0x41484b,h-.036,.013,.05,.044);
   box(gasket,metal,x,.83,z-side*.069,.071,.249,.009);
   box(0x777f7e,metal,x,.837,z-side*.075,.063,.235,.005);
   for(const y of [.855,1.054])tube(iron,metal,[x,y,z-side*.077],[x,y,z-side*.081],.005,.005,7);
   // Cast elbow, lower stay, a ribbed housing and two recessed light modules.
   const pt=(a,y)=>[x,h+y,z+side*a];
   tube(m,metal,pt(0,-.32),pt(.53,.019),.053,.044,12);
   tube(m,metal,pt(.505,.011),pt(.895,.072),.045,.039,12);
   tube(m,metal,pt(.008,-.585),pt(.53,.012),.019,.017,9);
   shaft(iron,h-.598,.045,.057);
   const head=(col,k,a,y,w,H,d)=>box(col,k,...pt(a,y),w,H,d);
   head(0x2d363d,metal,1.075,.028,.331,.084,.718);
   head(0x606c71,metal,1.083,.11,.299,.023,.642);
   for(let i=0;i<8;i++)head(iron,metal,.876+i*.06,.133,.245,.021,.019);
   head(0x172129,metal,1.112,.017,.309,.012,.588);
   for(let i=0;i<2;i++)head(0xd5dcd8,lantern,.975+i*.274,.013,.257,.011,.251);
   info.push([...at(pt(1.112,-.007)),.79+.13*s,side===1?3:4]);
   block(x,z,.294,.294,.49)
 }
 function seat(x,z,w){
   box(0x8c8a83,stone,x,-.027,z,w-.18,.387,.452);
   box(iron,frame,x,.351,z,w,.036,.481);
   for(let i=-1;i<=1;i++)box(i===0?0x9f7655:0x8b6042,wood,x,.373,z+i*.169,w+.035,.059,.154);
   for(let a of [-1,1])box(0xffdaac,lantern,x,.304,z+a*.239,w-.27,.041,.036);
   halo(x,z,w+.39,2.032,.65);
   api.snowSupports.push([...span(x,z,w+.035,.492),.432,'seat']);
   block(x,z,w,.535,.55)
 }
 function wayfinding(x,z,caption,small=false){
   const W=small?.731:1.194,h=small?1.526:2.08;
   box(0x394745,frame,x,-.02,z,.236,h,W);
   box(0xe6e6d9,plain,x+.12,h*.347,z,.015,h*.605,W-.077);
   box(0x305a52,metal,x+.131,h*.748,z,.02,h*.201,W-.071);
   sign(caption,x+.147,h*.85,z,W-.13,.137,'e','#f8f9ea');
   for(let i=-1;i<=1;i++){
     box(0x38504d,plain,x+.133,h*(.437+.089*i),z,.013,.027,W*.704);
     box(0xa5a488,plain,x+.133,h*(.474+.089*i),z-.061,.013,.017,W*.573)
   }
   block(x,z,.273,W,.413)
 }
 api.planting(true);
 group('28 三教室外/工学院南路 · 行车道与林下人行道',false);
 // A quiet, undivided carriageway. Keep the paved sidewalk and verge separate.
 tile(-216.12,-10.086,-59.05,11.148);
 // East footway of the avenue joins the existing stone forecourt. Match the
 // full paved width, including low kerbs between the three level crossings.
 tile(-50.58,-41.53,-45.71,55.424);
 rect(0xb7b3aa,pave,-49.02,-41.53,-46.79,55.405,-.023);
 for(const [a,b] of [[-41.47,-13.23],[-8.15,-4.23],[4.15,6.49],[9.63,46.36],[52.06,55.36]]){
   box(0xaca9a2,stone,-49.024,-.08,(a+b)/2,.162,.103,b-a);
 }
 for(const z of [-10.06,7.91,48.44])rect(0x9a9790,pave,-49.14,z-1.41,-46.807,z+1.41,-.007);
 rect(0xaaa9a0,pave,-214.32,-8.89,-59.86,11.036,-.024);
 rect(0xaea9a3,strip,-215.08,5.882,-60.3,9.391,-.013);
 rect(0x858486,strip,-214.97,5.754,-60.3,6.04,-.009);
 rect(0x97958e,strip,-215.1,-6.47,-60.49,-6.123,-.01);
 // The common road mesh continues through the tee.
 for(const z of [-4.48,4.23])rect(0xb4afa6,pave,-61.6,z-.216,-59.62,z+.224,-.01);
 link(3.24,[-215.6,-6.78],[-162,-6.78],[-66,-6.78],[-56,-6.78]);
 group('28 三教室外/中央大树、分隔树池、路灯');
 const south=[[-77.38,18.93,5.824],[-88.36,17.84,5.61],[-99.77,16.83,5.215],[-108.02,17.32,5.131],[-119.84,16.1,4.54],[-130.26,15.92,4.35],[-150,16.32,4.688],[-161.68,15.94,4.67],[-171.41,14.11,4.22],[-183.58,14.5,4.6],[-196.22,15.47,4.44],[-206.24,14.86,4.27]];
 for(const [j,[x,h,r]] of south.entries()){
   const z=4.591+hash(x,h)*.136;
   const verge=x< -119&&x> -165;
   bed(x-3.6,3.566,x+3.802,5.663);
   // The first bed at the plaza is low planting only, in every season.
   if(j===0)api.vacantBed();
   else if(verge)plant(x,z,8.6,r*.48,1);
   else plant(x,z,h,r,j<3?3:0);
   if(x< -119&&x> -165)continue;
   for(let s of [-1,1])shrub(x+s*2.186,z,2.609,1.46,.36,0x517033);

 }
 for(const x of [-154.84,-145,-136.3,-126.12]){
  bed(x-.864,3.58,x+.856,5.692);
  plant(x,4.646,7.49+hash(x,4)*1.51,1.681,1)
 }
 for(let j=0;j<14;j++){
   const x=-70.85-10.371*j;
   if((x< -152.05&&x> -162.97)||(x< -104&&x> -116))continue;
   let z=-5.273;
   bed(x-2.038,z-.986,x+2.038,z+1.023);
   if(j===7){plant(-157.39,-4.832,14.96,4.34);continue}
   plant(x,z,10.38+3.168*hash(x,z),3.27+.714*hash(z,x),j%4===3?1:0)
 }
 for(let j=0;j<10;j++){
   const x=-68.62-15.18*j;
   // The fifth interval lands on a junction flare. Set it back on the verge.
   if(j!==6)lamp(j===5?-151.96:x,j===5?-4.57:-4.37,1,j===5?4.742:5.77,1.45);
   if(j!==5)lamp(j===6?-167.07:x-3.55,j===6?4.399:3.714,-1,5.421,1.032)
 }
 for(let j=0;j<4;j++){
   let x=-73.54-j*11.863;
   bed(x-4.96,9.594,x+5.438,10.83,true)
 }
 for(const x of [-70.82,-81.06,-92.01,-103.46,-114.78])plant(x,10.238,5.18+.881*hash(x,0),1.193,4);
 for(const x of [-68.04,-74.09,-82.4]){
   bed(x-1.74,-10.24,x+1.74,-7.74);
   plant(x,-8.823,9.662+2.62*hash(x,0),2.535,4)
 }
 wayfinding(-66.08,9.973,'第三教学楼');
 wayfinding(-65.97,-8.91,'工学院',true);
 group('28 三教室外/沿街绿篱和入口');
 tile(-78.03,7.09,-59.83,100.46);
 rect(paving,pave,-68.94,6.14,-59.83,37.71,-.019);
 rect(paving,pave,-72.5,29.991,-68.93,37.71,-.019);
 rect(paving,pave,-73.71,56.73,-59.83,99.47,-.023);
 for(const [n,s] of [[10.21,19.27],[20.962,28.715],[30.37,33.743],[61.332,69.238],[71,80.451],[83.89,93.22]]){
   let x=-65.22;
   bed(x-1.02,n,x+1.01,s);
   shrub(x-.361,(s+n)*.5,.872,s-n-.342,.66,0x476539);
   const z=(s+n)*.5;
   plant(x+.357,z,9.386+2.8*hash(n,z),2.67+.536*hash(x,s),z<26?1:0);
   if(n>58){bed(-71.94,n,-68.843,s,true);plant(-70.85,z+.365,8.041+2*hash(x,n),2.56,4)}
 }
 for(const [z,h,r,t] of [[74.606,8.043,2.316,0],[87.122,10.31,2.693,1],[64.118,8.458,2.57,0]]){
    bed(-62.396,z-1.66,-60.794,z+1.64);
    plant(-61.613,z,h,r,t)
  }
  for(let j=0;j<4;j++){const z=-14.02-j*4.62;plant(-65.13,z,8.564+2.86*hash(j,z),2.131+.452*hash(z,1),j%2?4:1)}
 for(let j=0;j<4;j++){
   let z=12.826+6.912*j;
   if(j!==3)lamp(-64.53,z+2.54,1,5.6,1.22)
 }
 for(let i=0;i<5;i++){
   const x=-60.83,z=11.436+i*6.681;
   rect(0xc9c6b8,plain,x-.684,z,x+.344,z+.096,-.009)
 }
 // The two sunken gardens are bounded by three access walks. Both east and
 // west passages continue underneath an elevated gallery, with no false wall.
 group('28 三教室外/东西庭院 · 连廊下的穿行小路');
 tile(-215.21,37.44,-59.19,62.37);
 rect(0xb8b4ac,pave,-215.407,37.27,-59.92,62.31,-.018);
 rect(0x9d9e9a,strip,-214.37,47.22,-60.51,52.412,-.012);
 rect(0xc1beb6,pave,-84.172,35.344,-63.034,60.53,-.005);
 rect(0xa5a4a0,strip,-84.16,47.191,-63.03,52.414,.002);
 for(let i=0;i<9;i++)rect(0xcccbc1,strip,-82.032,38.74+i*.817,-64.21,38.873+i*.817,.002);
 for(const x of [-194.21,-85.73])link(2.17,[x,37.67],[x,61.95]);
 for(const [l,r] of [[-191.84,-155.81],[-123.8,-88.102]]){
   for(const z of [43.128,56.652]){
     const w=(r-l-3.58)/2;
     for(const s of [0,1]){
       let a=l+s*(w+3.58),b=a+w;
       bed(a,z-2.792,b,z+2.79);
       for(let dir of [-1,1])shrub((a+b)*.5,z+dir*2.204,w-.271,.742,.442);
       for(let j of [0,1])plant(a+3.419+j*(w-6.84),z+.672*(j-.5),6.692+hash(j,z)*2.742,2.286+.582*hash(z,j),j?1:0);
       seat((a+b)/2,z+(z<50?3.33:-3.33),4.134)
     }
   }
   for(const x of [l-1.11,(l+r)/2,r+1.002])for(const z of [45.802,54.02])lamp(x,z,z<50?1:-1,3.841,1.067)
 }
 for(let x of [-78,-65.831]){
   bed(x-2.64,56.527,x+2.64,59.389);
   shrub(x,57.841,4.334,2.46,.56);plant(x,57.953,9.92,3.555,4);
   lamp(x-2.292,56.24,-1,5.46,1.413)
 }
 wayfinding(-64.72,40.38,'第三教学楼');
 group('28 三教室外/食品学院南门与南向步道');
 rect(0xbbbab5,pave,-185.66,81.78,-93.93,118.12,-.03);
 tile(-185.66,81.8,-93.91,119.01);
 for(const [a,b] of [[-181.38,-157.1],[-123.35,-98.49]]){
   bed(a,86.66,b,111.766);
   for(let i=0;i<4;i++)for(const z of [90.304,106.728])plant(a+3.01+i*(b-a-6.02)/3,z,8.5+hash(a,i),2.371+.37*hash(b,i),2)
 }
 link(5.13,[-140.21,82.44],[-140.21,122.09]);
 api.planting(false)
}
