// 学生 3 号公寓。西院两端与操场一侧原有的南、北翼衔接。
// 根据冬季补拍照片和现有楼层标高估算尺寸，单位为米。
export function dorm({box,flat,face,front,tube,post,oval,hoop,block,halo,sign,tree,group,pick,tone,R,rnd,K,info,blender,map,plants,sedan,cycle,bin}){
 const {plain,frame,metal,stone,glass,window,slat,lantern,pave,tile,wood,
   plaster=31,lobby=32,ac=33,perforated=40,worn=42}=K;
 const {sin,cos,abs,PI,sqrt,ceil,floor}=Math, sides=[-1,1];
 const red=0x986051, stucco=0xa16e5c, cream=0xe8e5d9, trim=0xecebe5, off=0xc9c7bc,
       seam=0x535353, steel=0x969b9b, black=0x242729, sill=0x878583,
       grey=0x464649, graphite=0x343638;
 const z0=-17.323, north=-38.73, south=4.084, dy=3.006, H=47.42;
 const part=n=>group('11 三号公寓/'+n);
 // Keep seed changes local to this courtyard.
 let seed=30014;
 const roll=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const range=(lo,hi)=>lo+(hi-lo)*roll(), choose=a=>a[floor(a.length*roll())];
 // u to the right as seen from outdoors, v positive towards the observer.
 function wall(x,z,d,stretch=1){
  const [cx,cz]=({w:[0,1],s:[1,0],e:[0,-1],n:[-1,0]})[d];
  const p=(u,y,v)=>[x+cx*u*stretch-cz*v,y,z+cz*u*stretch+cx*v];
  const b=(c,k,u,y,v,w,h,t)=>box(c,k,...p(u,y,v),cx?w*stretch:t,h,cx?t:w*stretch);
  const f=(c,k,u,y,v,w,h)=>face(c,k,p(u-w/2,y,v),p(u+w/2,y,v),p(u+w/2,y+h,v),p(u-w/2,y+h,v));
  const ret=(c,k,u,y,v,t,h,s)=>face(c,k,p(u,y,v+s*t/2),p(u,y,v-s*t/2),p(u,y+h,v-s*t/2),p(u,y+h,v+s*t/2));
  const bar=(c,k,a,o,r,n=6)=>tube(c,k,p(...a),p(...o),r,r,n,false);
  const label=(text,u,y,v,w,h,c,style='')=>sign(text,...p(u,y,v),w,h,d,c,style);
  function solid(u,v,w,t,r=.47,depth=.54){
   const [X,_,Z]=p(u,0,v);block(X,Z,cx?w*stretch:t,cx?t:w*stretch);
  }
  return {p,b,f,ret,bar,label,solid};
 }
 const west=wall(99,z0,'w'), northSide=wall(87.08,north,'s'), southSide=wall(87.08,south,'n');
 const wnd=()=>tone(choose([0x384752,0x46525d,0x65747e,0x35434c,0x475762]),range(.82,1.07));
 part('西院楼体及屋面');
 // Ground footprint is also used by the walking planner. The courtyard
 // stays open all the way to the foot of the entrance steps.
 map.push([84,-10.4,30,80.8,4]);
 function mass(l,r,n,s,c){
  const x=(l+r)/2,z=(n+s)/2,w=r-l,d=s-n;
  box(c,plaster,x,-.15,z,w,H+.15,d);
  box(0x6a6a64,stone,x,-.09,z,w+.03,.69,d+.03);
  box(cream,worn,x,H-.24,z,w,.35,d);
  box(0x918d84,metal,x,H+.108,z,w,.083,d);
  block(x,z,w,d,1.25,.66);map.push([x,z,w,d,3]);
 }
 mass(99,117,north,south,red);
 mass(76.74,99,-50.8,north,stucco);
 const opening=1.455;
 mass(75,76.74,-50.8,north-4.24*opening,stucco);
 mass(76.74,99,south,29.86,stucco);
 mass(75,76.74,south,29.86-4.24*opening,stucco);
 // The existing field-side obstacle begins at x=103. Fill the two short
 // returns between that face and the new courtyard wings.
 block(100.84,(-50.8+north)/2,4.32,north+50.8,.34,.37);
 block(100.39,(29.86+south)/2,5.22,29.86-south,.34,.37);
 for(const [x,z,w,d] of [[111.2,-33,8,5.5],[111.2,-2,8,5.5],[85,-45,5.4,4],[85,17,5.4,4]]){
  box(0xc7baa5,stone,x,H+.17,z,w,2.26,d);
  box(0x6b6a65,metal,x,H+2.43,z,w+.27,.159,d+.28);
  for(const s of sides){
   box(0x4c5255,slat,x+s*w*.27,H+.92,z+d/2,w*.27,.98,.084);
   post(steel,metal,x+s*(w/2-1.13),H+2.58,z,.035,1.35,6);
  }
 }
 // A small return, the overhanging eaves and the narrow rainwater pipes
 // stay visible from below and from the library roof.
 function eave({b},w){
  b(cream,worn,0,H-.55,.84,w,.29,1.79);
  b(off,stone,0,H-.27,.95,w+.11,.143,1.89);
  b(0x656665,metal,0,H-.132,1.86,w+.17,.105,.19);
 }
 eave(west,42.78);eave(northSide,20.68);eave(southSide,20.68);
 // Two-pane punched windows in the service stair strips.
 function punch({f,b},u,y,w,h,shade,base=0){
  f(0x624137,plain,u,y-.047,base+.016,w+.117,h+.118);
  f(off,metal,u,y,base+.028,w,h);
  f(shade,window,u,y+.04,base+.036,w-.088,h-.087);
  f(0xb9bab6,metal,u,y+.021,base+.045,.041,h-.036);
  f(0x62453a,frame,u,y+h-.043,base+.048,w+.08,.058);
  if(!blender)b(sill,metal,u,y-.038,base+.052,w+.092,.042,.123);
 }
 for(const side of sides){
  for(let j=0;j<14;j++){
   const y=5.72+j*dy;
   punch(west,side*15.97,y,1.47,1.39,wnd());
   punch(west,side*19.42,y,1.14,1.39,wnd());
   if(j%3===1)west.f(tone(red,.97),plaster,side*17.64,y-.78,.008,6.74,.037);
   if(roll()<.28)west.f(tone(red,range(.94,1.07)),plaster,side*range(16.2,18.36),y-.79,.012,range(1,2.31),range(.23,.62));
  }
  const u=side*21.18;
  west.bar(0x87756b,metal,[u,.25,.16],[u,H-.59,.16],.082,8);
  for(let j=0;j<14;j++)west.b(0x6f6158,metal,u,1.71+j*dy,.147,.189,.058,.206);
 }
 for(const u of [-19.36,-15.56])punch(west,u,.86,1.16,1.72,0x4f6471);
 // The three sides of an enclosed balcony are modelled separately.
 // White aprons project beyond the window mullions on all three sides.
 function bay({b,f,ret,p},u,y,w){
  const v=1.415, h=1.904, half=w/2, tint=wnd(), warm=tone(cream,range(.963,1.014));
  b(warm,plaster,u,y+h,.735,w+.056,dy-h,1.524);
  f(0x686a68,frame,u,y+h-.036,1.475,w+.03,.048);
  if(!blender){
   b(off,metal,u,y-.021,.741,w+.095,.062,1.564);
   f(0x9f9f98,frame,u,y+.039,1.504,w+.047,.029);
  }
  f(tint,window,u,y,v,w,h);
  // Half-open sliding lights and cloth behind the windows.
  const a=roll(), opening=choose([-1,1]);
  if(a<.28){
   const offset=opening*range(.16,.38);
   f(0x171e24,plain,u+offset,y+.044,v+.009,.36,1.408);
   f(0xdfdfd6,metal,u+offset-opening*.172,y+.044,v+.018,.043,1.413);
  }else if(a<.79){
   const left=u+opening*range(.3,.93),start=y+range(.04,.26),cw=range(.31,.61);
   const cloth=choose([0x939a9f,0x898b8c,0x77786d,0xa5a69f,0xa99c8e,0x526577,0x78808c]);
   f(cloth,plain,left,start,v+.009,cw,y+1.472-start);
   if(!blender)for(let k=0;k<3;k++)f(tone(cloth,.82+.065*k),plain,left+(k-1)*cw*.285,start,v+.015,.041,y+1.47-start);
  }
  if(!blender&&roll()<.18){
   const t=u+range(-.8,.8);
   f(choose([0x604943,0x445569,0xb6ae81,0xc0b8ae]),plain,t,y+.04,v+.019,.29,.23);
   f(0x323837,plain,t+.03,y+.265,v+.019,.237,.023);
  }
  for(const s of sides){
   const x=u+s*(half-.039);
   b(trim,metal,x,y,v+.027,.089,h,.095);
   f(trim,metal,u+s*w/6,y+.008,v+.035,.064,h-.008);
   ret(tone(tint,.83),window,u+s*(half-.061),y,v/2,v,h,s);
   const edge=u+s*(half-.029);
   ret(trim,metal,edge,y+.007,.699,.057,h-.007,s);
   ret(trim,metal,edge,y+1.422,.699,1.402,.067,s);
   ret(off,metal,edge,y,.699,1.42,.066,s);
  }
  f(trim,metal,u,y+.02,v+.036,w,.054);
  f(trim,metal,u,y+1.426,v+.039,w,.066);
  f(trim,metal,u,y+1.837,v+.037,w,.058);
  f(off,metal,u+opening*w/6,y+.067,v+.04,.032,1.38);
  if(!blender&&roll()<.22){
   // Shallow edge chips and weather marks, with different lengths per floor.
   const x=u+range(-.94,.94),t=y+h+.047;
   face(0xa19f94,worn,p(x-.066,t,1.502),p(x+.091,t,1.502),p(x+.023,t+range(.046,.11),1.502));
  }
 }
 function condensers({b,f,bar},u,y,j,gap){
  if(j>=12){
   b(0x414346,slat,u,y-.03,1.312,gap,.034+dy,.123);
   for(let i=0;i<14;i++)f(0x676663,metal,u,y+.097+i*.213,1.383,gap,.032);
   return;
  }
  b(0xccc8bb,worn,u,y-.126,.686,gap+.024,.224,1.414);
  b(0xc6c4b9,worn,u,y+.099,.67,gap+.007,.043,1.379);
  f(0x824f3f,plaster,u,y-.029,.016,gap,dy);
  if(j===11)b(cream,worn,u,y+dy-1.105,.723,gap,1.075,1.503);
  for(let i=0;i<2;i++){
   if(roll()<.105||j===11&&i===1)continue;
   const x=u+range(-.066,.068),y0=y+.238+i*.973;
   const tint=choose([0xd5d1c7,0xe0dcd2,0xb7b8b5,0xb8b9b6,0xd1cdc1,0xc9c4b3]);
   b(tint,worn,x,y0,.584,.91,.581,.39);
   f(black,ac,x-.115,y0+.034,.784,.514,.514);
   f(0x797671,frame,x+.194,y0+.018,.783,.014,.546);
   f(0x883529,plain,x+.307,y0+.384,.786,.146,.037);
   f(0x555a5a,metal,x+.307,y0+.316,.783,.121,.022);
   if(!blender){
    b(0x70695f,metal,x,y0-.049,.38,.81,.052,.728);
    bar(0x63594c,metal,[x+.267,y0+.52,.372],[x+.232,y0+.782,.082],.022,5);
    bar(off,metal,[x-.227,y0+.4,.41],[x-.227,y0+.884,.071],.019,5);
    b(0x6a645d,metal,x+.236,y0-.205,.124,.047,.218,.152);
   }
  }
  for(let t=0;t<3;t++)f(black,metal,u,y+.158+t*.214,1.263,gap,.036);
  for(const s of sides)f(black,metal,u+s*(gap/2-.049),y+.137,1.265,.032,.476);
 }
 function rooms(F,count,pitch,width,gap,title){
  part(title+' / 飘窗和空调机位');
  for(let i=0;i<count;i++){
   const u=(i-(count-1)/2)*pitch;
   for(let j=0;j<14;j++){
    const y=5.232+j*dy;
    for(const s of sides)bay(F,u+s*(width+gap)/2,y,width);
    condensers(F,u,y,j,gap);
   }
  }
  // The continuous belt below the upper two floors ties the bay pairs together.
  F.b(cream,plaster,0,5.232+12*dy-1.093,1.31,(count-1)*pitch+2*width+gap+.058,1.088,.369);
 }
 rooms(west,4,7.12,2.59,1.24,'主楼西面');
 rooms(northSide,3,6.74,2.43,1.18,'北翼南面');
 rooms(southSide,3,6.74,2.43,1.18,'南翼北面');
 // Six real reveals per side. Each arch has a curved soffit, a light arris,
 // stone piers and a gridded window set well behind the outer stonework.
 function arcade(F,number,width,rise,outer=false){
  const {b,p,f,ret,solid}=F, pitch=width/number, radius=pitch*.366, v=outer?1.121:1.605;
  const crown=4.432, back=.106, depth=v-back, spring=rise-radius, count=18;
  const facade=outer?0x776b5c:0x746f64, edge=outer?0xb7a88d:0x928d80;
  solid(0,v*.5,width,v,.74,.48);
  for(let i=0;i<number;i++){
   const u=(i-(number-1)*.5)*pitch;
   const shade=tone(facade,range(.91,1.04));
   b(0x9a9286,worn,u,.023,.06,pitch-.001,crown,.182);
   f(0x65655f,frame,u,.785,.165,radius*1.671,1.792);
   f(0x354349,window,u,.842,.172,radius*1.58,1.634);
   for(const s of sides){
    f(0x9b9a92,metal,u+s*radius*.263,.841,.186,.042,1.64);
    b(0xb2a794,metal,u+s*radius*.93,.03,.627,.062,rise-.313,.089);
    b(0x938c80,stone,u+s*radius*.819,.506,.396,.106,.807,.423);
   }
   if(!outer){
    for(let j=-4;j<=4;j++)b(0x554f48,metal,u+j*.226,.614,.484,.031,1.921,.036);
    for(const y of [.641,1.213,2.49])b(0x433f3e,metal,u,y,.486,2.16,.033,.049);
   }
   b(edge,stone,u,.066,.674,radius*2,.29,1.184);
   f(0x4b443e,plain,u,2.989,.157,2*radius,.024);
   const curve=(t,rad,d)=>p(u+rad*cos(t),spring+sin(t)*rad,d);
   for(let j=0;j<count;j++){
    const a=j*PI/count,o=(j+1)*PI/count;
    const A=curve(a,radius,v),B=curve(o,radius,v);
    face(tone(shade,1+.033*sin(j*3.28)),worn,B,A,p(u+radius*cos(a),crown,v),p(u+radius*cos(o),crown,v));
    face(tone(shade,.773),worn,A,B,curve(o,radius,back),curve(a,radius,back));
    face(edge,stone,curve(a,radius,v+.012),curve(a,radius+.049,v+.012),curve(o,radius+.049,v+.012),curve(o,radius,v+.012));
   }
  }
  for(let i=0;i<=number;i++){
   const outside=i===0||i===number;
   const pi=pitch-2*radius,u=(i-number*.5)*pitch+(i===0?pi*.25:i===number?-pi*.25:0);
   const w=outside?pi*.5:pi;
   b(facade,worn,u,.012,(v+back)/2,w,crown-.012,depth);
   b(tone(facade,.79),stone,u,-.003,v-.364,w+.094,.56,.832);
   b(edge,stone,u,.542,v-.371,w+.1,.064,.876);
   b(edge,stone,u,crown-.213,v+.016,w*.63,.388,.107);
   for(let j=1;j<8;j++)f(tone(facade,.792),plain,u,j*.53,v+.009,w,.014);
   if(!outside)for(const s of sides)ret(edge,stone,u+s*w*.5,.613,v-.014,.055,spring-.599,s);
  }
  b(facade,worn,0,crown,v*.5,width,.638,v);
  b(edge,worn,0,crown+.038,v-.024,width,.165,.123);
  brim(F,width,v);
 }
 function brim({b},w,v){
  b(black,metal,0,4.879,v-.022,w+.067,.079,.156);
  b(graphite,metal,0,4.926,v+.051,w+.138,.173,.296);
  b(0x3b3b3d,metal,0,5.063,v+.136,w+.36,.151,.442);
  b(0x25272a,metal,0,5.181,v+.249,w+.523,.079,.624);
 }
 part('北翼和南翼 / 拱券与灰石基座');
 arcade(northSide,6,20.261,4.11);
 arcade(southSide,6,20.261,4.11);
 // The stair landings wrap around the two outer corners. A broader white
 // tie beam crosses the projecting corner pier on every third level.
 part('西端 / 开放式转角阳台');
 function corner(s,z,length){
  const F=wall(76.74,z,'w',opening),{b,f,bar,solid}=F;
  const A=wall(75,z,'w'),slotScale=length>18?1.51:.555;
  const zinc=0xb6a991, rail=0x493c38, first=5.02;
  b(cream,worn,s*.31,.023,1.516,.53,H-.116,.45);
  solid(s*.31,1.516,.53,.45);
  b(0xd9d4c4,worn,s*2.08,H-.27,.81,4.28,.35,1.972);
  for(let j=0;j<14;j++){
   const broad=j%3===0, h=broad?.46:.216, y=first+dy*j;
   const uA=s*(broad?-.254:.263), uB=s*(broad?4.252:3.91),
         span=abs(uB-uA), v=broad?2.048:1.68;
   b(tone(cream,.974+sin(2*j)*.02),worn,(uA+uB)/2,y-h,v/2,span,h,v);
   if(broad)b(0xeae7db,worn,s*2.243,y-.354,1.74,5.47,.298,.493);
   // The stairwell returns are open on the south and west, with warm light
   // on the inner reveal and a deeply inset pale cap across the last two floors.
   const cap=j>=12;
   b(cap?cream:0x7f6b5a,plaster,s*4.06,y,.79,.32,dy,1.55);
   b(0x504b46,frame,s*.245,y+.115,.78,.034,dy-.213,1.34);
   b(cap?0xe8be89:0x99b3bf,21,s*.23,y+.59,.73,.043,1.938,1.011);
   b(graphite,frame,s*.206,y+1.555,.74,.041,.048,1.044);
   b(graphite,frame,s*.204,y+.576,.755,.04,1.908,.057);
   b(cream,worn,s*2.1,y+dy-.344,.87,3.58,.11,1.69);
   const warm=j>10;
   f(warm?0xc5a884:0x98aebb,21,s*3.604,y+.42,.052,.625,1.97);
   f(graphite,frame,s*3.604,y+1.65,.054,.626,.069);
   if(!cap)b(warm?0xc8b597:0x95a8ad,21,s*2.15,y+dy-.369,.59,3.37,.018,1.06);
   if(j%3!==1||cap)b(0xece5d3,21,s*1.37,y+dy-.346,.681,1.04,.047,.178);
   if(cap){
    b(cream,plaster,s*2.42,y,.59,3.27,dy,.183);
    f(0x4f5557,window,s*.676,y+.381,1.331,.482,1.968)
   }
   f(0x614737,frame,s*2.5,y+.008,.012,1.34,2.557);
   f(0xd9d6ca,metal,s*2.5,y+.021,.024,1.232,2.433);
   f(0x655f54,window,s*2.5,y+.136,.035,1.083,2.24);
   for(const dy0 of [.879,2.05])f(cream,metal,s*2.5,y+dy0,.041,1.126,.052);
   f(black,frame,s*2.071,y+.982,.059,.057,.12);
   // Stainless infill rods catch the sun above the dark lower rail.
   function guard(a,t,c,e){
    const len=Math.hypot(c-a,e-t),steps=ceil(len/.142);
    for(const y1 of [.108,.971,1.073]){
     bar(rail,metal,[a,y+y1,t],[c,y+y1,e],y1>1?.034:.016,6);
    }
    for(let i=0;i<=steps;i++){
     const head=i===0||i===steps||i===floor(steps/2);
     if(!head&&blender&&i%2)continue;
     const u=a+(c-a)*i/steps,v=t+(e-t)*i/steps;
     b(head?rail:zinc,metal,u,head?y:y+.106,v,head?.035:.016,head?1.085:.87,head?.035:.016);
    }
   }
   if(!cap){guard(uA,.035,uA,v-.064);
   guard(uA,v-.064,uB,v-.064);
   guard(uB,v-.064,uB,.042)}
   for(const center of length>18?[16.48]:[8.91]){
    // One narrow ventilation stack at the outer end of each wing.
    A.f(0x42484a,metal,s*center,y+.295,.014,1.68*slotScale,2.319);
    A.f(j%5===1?0x627784:0x263742,window,s*center,y+.356,.022,1.54*slotScale,2.205);
    for(let i=-1;i<=1;i++)A.f(0x283234,frame,s*center+i*.458*slotScale,y+.35,.029,.036,2.228);
    A.f(0x252f31,frame,s*center,y+1.031,.031,1.86*slotScale,.044);
   }
  }
  A.f(0x305459,glass,s*(length-2.34),1.212,.032,1.84,2.516);
  for(let i=-1;i<=1;i++)A.f(graphite,frame,s*(length-2.34)+i*.46,1.205,.041,.046,2.535);
  b(0x493c36,frame,s*2.37,.037,.035,1.387,2.276,.069);
  f(0xd0cbbc,stone,s*2.37,.058,.081,1.3,2.201);
  f(0x302e2b,window,s*2.37,1.37,.094,.181,.69);
  f(steel,metal,s*2.78,1.011,.098,.19,.035);
  punch(F,s*2.37,2.78,1.282,1.216,0x414345);
  b(0x284658,metal,s*1.02,1.531,.066,.381,.559,.056);
  f(off,plain,s*1.02,1.941,.098,.278,.046);
  for(let i=0;i<6;i++)f(off,plain,s*1.02,1.61+i*.043,.099,.238,.012);
  // Low ventilation shaft below the open landing, on a course of grey blocks.
  b(0x706c62,stone,s*2.09,.011,1.912,3.32,.473,1.967);
  b(0xd9d7ca,worn,s*2.09,.462,1.912,3.241,1.172,1.853);
  b(cream,worn,s*2.09,1.618,1.912,3.292,.084,1.896);
  solid(s*2.09,1.912,3.326,1.986,.417);
  f(black,perforated,s*2.09,.508,2.854,2.719,.886);
  for(let j=0;j<11;j++)b(0x726e63,metal,s*2.09,.553+j*.08,2.884,2.728,.035,.076);
  for(const t of sides){
   F.ret(black,perforated,s*2.09+t*1.64,.51,1.912,1.338,.881,t);
   for(let j=0;j<11;j++)b(0x726e63,metal,s*2.09+t*1.667,.553+j*.08,1.912,.067,.034,1.335);
  }
  f(0x8b3032,metal,s*.559,.703,2.858,.13,.206);
  // Small lamps and camera housings below the white cross-beam.
  b(off,metal,s*.322,4.319,1.835,.193,.225,.352);
  const point=F.p(s*.322,4.067,1.979);
  post(off,metal,...point,.137,.252,12,.121);
  oval(0x151b1f,glass,...point,.123,.11,.123,10,5);
  for(const t of sides){
   const u=s*.32+t*.392;
   bar(steel,metal,[u,4.66,2.041],[u,4.577,2.211],.035);
   const eye=F.p(u+t*.188,4.51,2.298);
   tube(cream,metal,F.p(u,4.643,2.177),eye,.067,.074,9);
   tube(black,glass,eye,F.p(u+t*.19,4.504,2.304),.066,.063,9);
  }
  for(let j=0;j<length-4.33*opening;j+=.831){
   for(let i=0;i<4;i++){
    const u=j+i%2*.41+4.243*opening,w=Math.min(.821,length-u);
    if(w>.05)A.b(tone(0x77746e,range(.88,1.12)),worn,s*(u+w/2),.034+.143*i,.041,w,.136,.092);
   }
  }
 }
 // Stair strips both face towards the athletics ground. The original
 // south wing had the stairs on the courtyard edge instead.
 corner(-1,north,12.07);
 corner(-1,29.86,25.776);
 for(const [z,d,slot] of [[(north-50.8)/2,12.07,north-8.91],[(south+29.86)/2,25.776,29.86-16.48]]){
   const F=wall(75,z,'w');
   F.b(0x716f69,metal,0,H-.075,1.323,d+.55,.105,3.18);
   F.b(cream,plaster,0,H-.56,1.226,d+.49,.485,2.94);
   F.b(cream,plaster,d*.5-1.131,H-.561,1.44,2.62,.471,3.62);
   F.b(cream,worn,0,H-2*dy-.131,.106,d-.392,.125,.202);
   for(const side of sides)F.b(cream,worn,slot-z+side*(d>18?1.31:.485),.092,.063,.15,H-.51,.21);
   for(let j=0;j<4;j++){
    let y=5.02+j*dy*3;
    F.b(0xd8d5cc,plaster,d*.5-2.049*opening,y-.416,1.443,4.62*opening,.375,.67)
   }
 }
 // Return towards the field. Match the old south wall's raised band and
 // long piers, and close the intersection with a corner rainwater downpipe.
 part('操场及北侧 / 外墙收口');
 const field=wall(87.246,29.86,'s');
 arcade(field,6,20.992,4.377,true);
 for(let i=0;i<6;i++){
  const u=(i-2.5)*3.494;
  field.b(0xe1d5be,worn,u-1.702,5.125,.497,.191,42.303,1.247);
  for(let j=0;j<14;j++){
   let y=5.26+j*dy;
   field.f(wnd(),window,u,y+.465,.94,3.147,2.427);
   field.b(0xd2c8b6,worn,u,y,.557,3.47,.44,1.161);
   for(let k=-2;k<=2;k++)field.f(off,metal,u+k*.62,y+.436,1.053,.052,2.467);
   for(const h of [1.013,2.077])field.f(cream,metal,u,y+h,1.062,3.198,.07);
   if(i%3===1)field.f(sill,slat,u-.836,y+.537,1.099,.784,.601);
  }
 }
 field.b(cream,worn,0,H-.121,.627,21.41,.328,1.77);
 post(0x99877a,metal,76.641,.042,30.53,.087,H-.167,7);
 for(const [F,n,step] of [[wall(87.49,-50.8,'n'),7,3.12]]){
  for(let i=0;i<n;i++)for(let j=0;j<14;j++){
   const u=(i-(n-1)*.5)*step;
   punch(F,u,5.77+j*dy,1.663,1.587,wnd());
  }
 }
 // Dark green mirrored podium, centred on the west stair. The glass lies
 // on x=97.4 for the courtyard reflection pass.
 part('门厅 / 墨绿幕墙与入口');
 function entrance({f,b,solid,bar,p,label}){
  const width=28.32,v=1.6,steps=.504;
  b(0x273536,plain,0,.009,.763,width,4.452,1.526);
  b(grey,worn,0,.003,.822,width+.036,.317,1.648);
  b(seam,stone,0,.291,.821,width+.058,.052,1.704);
  solid(0,.802,width,1.602,.76);
  const N=22,pitch=width/N;
  for(let i=0;i<N;i++){
   const u=pitch*(i-(N-1)/2);
   for(let j=0;j<3;j++){
    const y=.32+1.38*j;
    f(tone(0x395856,range(.879,1.12)),lobby,u,y,v,pitch,1.38);
    if(i!==0)f(0x303634,frame,u-pitch/2,y,v+.006,.011,1.382);
   }
   b(0x4b4a4b,worn,u,4.459,.825,pitch-.005,.468,1.647);
  }
  for(const y of [1.692,3.069,4.436])f(0x2e3636,frame,0,y,1.61,width,.021);
  b(0x93918b,worn,0,4.411,1.637,width,.163,.109);
  brim(west,width,v);
  for(const side of sides){
   b(0x3d4647,metal,side*(width/2-.025),.317,.785,.057,4.148,1.593);
   b(black,frame,side*2.75,.103,2.383,.601,3.591,1.626);
   solid(side*2.75,2.385,.601,1.628,.287);
   for(let i=0;i<4;i++){
    const yy=steps+i*.763;
    b(tone(0x515055,range(.93,1.058)),worn,side*2.75,yy,2.433,.599,.756,1.698);
    b(0x3b393d,metal,side*2.469,yy,2.95,.055,.756,.661);
   }
   for(let i=0;i<4;i++)b(0x4c5151,metal,side*2.95,steps+.002+i*.877,2.463,.238,.869,1.583);
  }
  b(black,frame,0,3.487,2.453,6.076,.493,1.748);
  for(let i=-3;i<=3;i++)b(tone(0x575659,range(.918,1.038)),worn,i*.871,3.501,3.263,.866,.495,.206);
  b(0x91918e,metal,0,3.993,2.459,6.15,.041,1.864);
  b(0x353334,metal,0,3.444,2.401,4.916,.06,1.84);
  // Four hinged entry leaves, outer sidelights and a continuous transom.
  const alloy=0xaaa59f, reveal=0x474443, plane=2.233;
  b(0x20272a,frame,0,steps,1.871,5.061,3.015,.662);
  solid(0,1.891,5.101,.702,.34,.34);
  f(0x253133,K.spandrel,0,.54,plane-.013,4.907,2.909);
  for(const s of sides){
   b(reveal,metal,s*2.391,.528,plane+.019,.104,2.927,.17);
   b(alloy,metal,s*2.391,.528,plane+.106,.073,2.927,.043);
   f(0x28363a,K.spandrel,s*2.03,.615,plane+.003,.566,2.744);
   b(alloy,metal,s*2.043,1.618,plane+.059,.604,.077,.098);
   b(alloy,metal,s*1.718,.514,plane+.063,.088,2.923,.131);
  }
  b(alloy,metal,0,2.78,plane+.071,4.733,.073,.121);
  b(alloy,metal,0,3.379,plane+.077,4.806,.062,.144);
  b(alloy,metal,0,2.839,plane+.071,.052,.54,.117);
  for(let i=0;i<4;i++){
   const u=.83*(i-1.5),r=i%2===0?1:-1;
   f(0x141d20,plain,u,.547,plane,.828,2.21);
   for(const s of sides){
    b(alloy,metal,u+s*.377,.555,plane+.058,.065,2.241,.116);
    b(0x575653,metal,u+s*.339,.621,plane+.036,.014,2.092,.074);
   }
   for(const [y,h] of [[.532,.149],[1.641,.092],[2.706,.073]])b(alloy,metal,u,y,plane+.055,.827,h,.108);
   for(const [y,h] of [[.665,.985],[1.724,.986]])f(i===1?0x151f22:0x334046,K.spandrel,u,y,plane+.022,.689,h);
   b(0xb3b1a9,metal,u,2.643,plane+.13,.369,.061,.089);
   // A short lever, visible hinges, lock escutcheon, protective push bar.
   for(const y of [1.181,1.739])bar(steel,metal,[u+r*.295,y,plane+.101],[u+r*.295,y,plane+.197],.017);
   bar(0xc2c1b9,metal,[u+r*.295,1.124,plane+.19],[u+r*.295,1.816,plane+.19],.022,9);
   for(const y of [.851,2.259])b(sill,metal,u-r*.408,y,plane+.111,.031,.146,.056);
   f(0x5c6061,frame,u+r*.372,1.053,plane+.122,.036,.064);
   b(0x86684a,metal,u,1.653,plane+.135,.672,.034,.021);
  }
  b(0xa4a09a,metal,0,.493,plane+.062,4.85,.049,.426);
  for(const [u,t] of [[-.819,'出口'],[.268,'请刷卡'],[.886,'入口']]){
   b(0x0c5841,metal,u,2.856,plane+.054,.484,.178,.043);
   label(t,u,2.945,plane+.083,t.length===2?.289:.411,.148,'#d4e7d6');
  }
  // Notice sheets, power and fire warnings, and a low card reader.
  f(0xb7c2c1,plain,-2.037,.643,plane+.027,.561,2.021);
  f(0x18675c,plain,-2.037,2.006,plane+.034,.557,.077);
  for(let i=0;i<17;i++)f(0x667375,plain,-2.051,1.09+i*.047,plane+.037,range(.235,.433),.011);
  f(0x3e5d62,plain,-2.035,2.434,plane+.034,.41,.033);
  for(const s of sides){
   const u=s*2.754;
   b(0xc0bfbd,metal,u,2.63,3.301,.419,.641,.049);
   f(0xe9e7e0,plain,u,2.648,3.334,.397,.592);
   for(const [color,a,t] of [[0x25211a,.187,3.344],[0xf4cd13,.144,3.348]]){
    face(color,plain,p(u-a,2.987-a*.685,t),p(u+a,2.987-a*.685,t),p(u,2.987+a*1.191,t));
   }
   f(black,plain,u,2.958,3.352,.041,.117);
   f(black,plain,u,2.899,3.352,.039,.033);
   f(0xbaa83d,plain,u,2.72,3.343,.338,.087);
   for(let j=0;j<7;j++)f(0x3c3723,plain,u+(j-3)*.044,2.742,3.35,.028,.042);
   b(0xf1ddbe,lantern,s*1.163,3.392,2.82,1.79,.043,.116);
   const [X,Y,Z]=p(s*1.241,3.34,2.956);
   info.push([X,Y,Z,.31]);halo(X,Z,3.86,4.12,.674);
  }
  b(0x323432,metal,.006,1.362,plane+.172,.153,.217,.089);
  f(0x3c9570,lantern,.006,1.51,plane+.221,.101,.027);
  b(0xe0d3b9,stone,0,3.55,3.386,1.106,.398,.049);
  for(const s of sides)for(const t of sides)f(0x606260,metal,s*.507,3.734+t*.154,3.415,.015,.016);
  label('学生3号公寓',0,3.748,3.427,.984,.296,'#852b23','serif');
  // Four 123 mm risers. The upper platform matches the local walk height.
  b(0x78756f,worn,0,.004,3.259,6.536,.5,2.449);
  for(let i=0;i<4;i++){
   const start=6.02-i*.38, h=.123*(i+1)+.012;
   b(0x817e77,worn,0,.004,start-.19,6.514,h-.005,.381);
   for(let j=0;j<8;j++){
    b(tone(0xa9a49b,range(.94,1.04)),stone,(j-3.5)*.813,h-.034,start-.175,.809,.034,.401);
   }
   f(0x514e4b,plain,0,h-.051,start+.004,6.489,.015);
   for(let k=0;k<3;k++)flat(0x52514e,metal,99-start+.017+.019*k,h+.002,z0,.008,6.471);
  }
  for(let j=-3;j<=3;j++)flat(0x545351,plain,95.385,.506,z0+j*.812,1.646,.009);
  for(let k=0;k<2;k++)flat(0x4f5350,plain,96.145-k*.877,.506,z0,.011,6.47);
  flat(0x413e3a,plain,96.123,.51,z0,1.04,4.079);
  for(let i=0;i<20;i++)flat(0x716e64,plain,95.669+.0476*i,.513,z0,.008,4.019);
  // Tubular rail on each stair cheek, with the access ramp returning north.
  for(const s of sides){
   const u=s*3.191;
   const h=v=>v<4.493?steps:steps-(v-4.493)*.308;
   const vv=[3.314,4.489,5.98];
   for(let j=1;j<vv.length;j++){
    const t=vv[j-1],v=vv[j];
    if(s<0&&j===1)continue;
    for(const [r,o] of [[.126,.017],[.782,.019],[.936,.038]])
     bar(0xc2c2bb,metal,[u,h(t)+r,t],[u,h(v)+r,v],o,10);
    for(let i=0;i<=7;i++){
     const z=t+(v-t)*i/7;
     bar(steel,metal,[u,h(z)+.14,z],[u,h(z)+.791,z],.014);
    }
    solid(u,(t+v)/2,.067,v-t,.17);
   }
   for(const v of (s<0?vv.slice(1):vv))bar(sill,metal,[u,h(v)-.07,v],[u,h(v)+.94,v],.033,9);
  }
  const a=-11.08,t=-3.25,lo=2.777,hi=4.48;
  face(0x9a968e,worn,p(a,.018,hi),p(t,.507,hi),p(t,.507,lo),p(a,.018,lo));
  face(0x696969,stone,p(a,.016,hi),p(t,.016,hi),p(t,.507,hi),p(a,.018,hi));
  for(const v of [lo,hi]){
   for(const [y,r] of [[.93,.037],[.731,.019],[.112,.016]])
    bar(0xb5b4af,metal,[a,y+.018,v],[t,y+.507,v],r,8);
   for(let i=0;i<=35;i++){
    const u=a+(t-a)*i/35,h=.017+i*.489/35;
    bar(steel,metal,[u,h-.008,v],[u,h+(i%5===0?.935:.734),v],i%5===0?.029:.013);
   }
   solid((a+t)/2,v,t-a,.047,.124);
  }
  for(let i=0;i<42;i++){
   const u=a+(t-a)*i/42;
   flat(0x74716c,plain,95.372,.022+i*.489/42,z0+u,1.55,.018);
  }
  // Red metal collection cabinet just to the right of the stairs.
  const u=4.381;
  b(0x731d2e,metal,u,.041,2.031,1.096,1.633,.724);
  b(0x982436,plaster,u,.091,2.179,1.044,1.432,.494);
  b(0xbd3949,plaster,u,1.631,2.083,1.137,.098,.839);
  b(0x5e1626,frame,u,1.285,2.439,.751,.267,.047);
  f(0x94253b,metal,u,1.279,2.469,.709,.166);
  label('投入口',u,1.382,2.476,.329,.112,'#f0ddcc');
  f(0xe5d9cb,stone,u,.665,2.434,.485,.125);
  for(let i=0;i<4;i++)f(0xd9cbbd,plain,u,.864+i*.056,2.436,.56-.033*i,.017);
  for(const s of sides)f(0xece2d8,plain,u+s*.429,1.311,2.434,.093,.117);
  b(steel,metal,u+.35,.624,2.446,.073,.157,.038);
  solid(u,2.054,1.144,.864,.35);
 }
 entrance(west);
 // Blue polycarbonate canopies. Each winter strip is a padded, folded
 // panel with bound edges, a window and a weighted lower hem.
 function stripCurtain(F,center,width,h){
  const {p,b,f}=F, N=blender?8:26,M=blender?12:36;
  const phase=range(.04,1.17),sag=range(.011,.038);
  const base=choose([0xc2bfbe,0xb6b5b4,0xbab7b5,0xb4b4b3,0xbebdbc]);
  function pt(a,t){
   const u=a-.5,free=sin(PI*t),wav=sin(PI*a),gather=t*t*t*t;
   const pull=.026*sin(6.77*a+phase*1.7)*free;
   const y=.047+t*(h-.069)-sag*cos(PI*u)*t*t+.01*cos(a*PI)*(.12+t)
          +free*(.041*cos(6.28*a+phase+t*8)+.013*sin(57*a+39*t));
   const v=.112+wav*.043+pull+.019*cos(PI*4*a-1.1*t+phase)
      +(.002+.027*gather)*sin(51*t-17*u*u+phase*4)*wav
      +(.004+.014*gather)*cos(45*a+sin(10*t))+.006*sin(28*a+t*5);
   return p(center+u*width+.01*sin(phase+t*6)+.006*wav*cos(62*a+t*47),y,v);
  }
  let previous=[];
  for(let j=0;j<=M;j++){
   const row=[];
   for(let k=0;k<=N;k++){
    const pos=pt(k/N,j/M);row.push(pos);
    if(!k||!j)continue;
    const edge=k===1||k===N||j===1||j===M;
    const shade=(.928+.083*cos(20*k/N-phase+.49*j/M)+.037*sin(53*k/N+j*.097))*(edge?.818:1);
    const c=tone(base,shade);
    if(j<M/2||blender)face(c,metal,previous[k-1],previous[k],pos,row[k-1]);
    else if(k<N/2){
     face(c,metal,previous[k-1],previous[k],row[k-1]);
     face(c,metal,previous[k],pos,row[k-1]);
    }else{
     face(c,metal,previous[k-1],previous[k],pos);
     face(c,metal,previous[k-1],pos,row[k-1]);
    }
   }
   previous=row;
  }
  const win=width*.574;
  b(0x868889,metal,center,1.071,.184,win+.061,.656,.097);
  f(0xd2d3cf,metal,center,1.093,.239,win+.026,.611);
  f(0x0f2333,frame,center,1.114,.243,win,.567);
  f(0x112f49,plain,center,1.131,.249,win-.031,.532);
  f(0x1f4359,plain,center,1.458,.253,win-.033,.201);
  f(0x2b4c5d,plain,center-.108,1.144,.255,.027,.495);
  for(const s of sides){
   const u=center+s*(width/2-.012);
   b(0xa4a5a2,metal,u,h-.121,.149,.051,.082,.094);
   f(0x696764,metal,u,h-.089,.202,.025,.035);
   if(!blender)for(let j=0;j<M;j++){
    const a=pt((s+1)*.5,j/M),q=pt((s+1)*.5,(j+1)/M);
    tube(0x8b8a8c,metal,a,q,.009,.009,5,false);
   }
  }
 }
 function shelter(x,z,w,len){
  const F=wall(x,z,'w'),{b,f,p,bar,label,solid}=F;
  const t=2.295,r=w/2,sag=.942, r0=(r*r+sag*sag)/(2*sag);
  const n=32,m=ceil(len/1.056),step=len/m;
  const rise=u=>t+sag-r0+sqrt(r0*r0-u*u);
  solid(0,-len*.5,w,len,.637,.53);
  b(0x686e73,stone,0,.012,-len*.5,w+.057,.088,len+.054);
  b(0x142638,plain,0,.08,-len/2,w-.14,t-.089,len-.15);
  for(const s of sides){
   const dir=s===1?'s':'n',side=wall(x+len/2,z+s*(r-.031),dir),u0=s*r;
   b(steel,metal,u0,.063,-len/2,.066,.084,len+.121);
   b(steel,metal,u0,t-.075,-len/2,.072,.096,len+.139);
   for(let j=0;j<m;j++){
    const u=(j-(m-1)/2)*step;
    side.f(tone(0x093d5b,range(.77,1.19)),plain,u,.142,.025,step,2.1);
    side.f(tone(0x18577c,range(.57,1.19)),metal,u,.142,.029,step,1.003);
    const x1=u+step*.35;
    face(0x1c5270,plain,side.p(x1-.253,1.17,.032),side.p(x1-.103,1.17,.032),side.p(x1+.062,2.235,.032),side.p(x1-.063,2.235,.032));
    side.b(0x757e82,metal,u-step*.5,.132,.052,.042,t-.165,.054);
    if((s===1&&j>m-4)||(s===-1&&j<3)){
     for(let k=0;k<3;k++){
      const c=k===0?0x2d6779:0x205471;
      side.f(c,plain,u,.331+k*.624,.044,step-.108,.509);
      for(let i=0;i<4;i++)side.f(0x09395b,plain,u,.429+k*.624+i*.053,.052,step*(i%2?.69:.56),.026);
     }
    }
   }
   side.b(steel,metal,0,1.093,.041,len,.047,.071);
   side.b(0x9d9a89,metal,len/2,.129,.048,.067,t-.126,.093);
  }
  for(let i=0;i<n;i++){
   const u=r*(2*i/n-1),v=r*(2*(i+1)/n-1),y=rise(u),Y=rise(v);
   const A=p(u,y,.035),B=p(v,Y,.035);
   const shade=range(.965,1.034);
   face(tone(0x0e3756,shade),plain,p(u,t-.065,.035),p(v,t-.065,.035),B,A);
   face(0x15344b,plain,p(v,t-.065,-len),p(u,t-.065,-len),p(u,y,-len),p(v,Y,-len));
   face(tone(0x173c5c,shade),metal,p(u,y,.117),p(v,Y,.117),p(v,Y,-len-.062),p(u,y,-len-.062));
   for(let j=0;j<=m;j++){
    const h=j===0?.093:-j*step;
    bar(j===0?0xb1aeaa:0x808888,metal,[u,y+.01,h],[v,Y+.01,h],j===0?.043:.023,5);
   }
  }
  b(steel,metal,0,t-.032,.047,w+.107,.071,.093);
  for(const a of [-.94,-.5,0,.5,.94]){
   const u=a*r;
   b(sill,metal,u,t,.047,.039,rise(u)-t,.059);
  }
  const opening=Math.min(w*.677,3.348), count=5;
  for(const s of sides){
   const u=s*(r/2+opening*.25);
   b(0x0a3852,plain,u,.112,.029,r-opening*.5,t-.193,.036);
   b(steel,metal,s*(r-.063),.109,.037,.093,t-.162,.095);
   b(steel,metal,u,1.154,.067,r-opening*.5,.042,.047);
   f(0x123e58,plain,u,1.242,.055,(r-opening*.5)*.88,.911);
   for(let j=0;j<3;j++)f(0x052941,plain,u,1.464+j*.131,.061,.411,.067);
  }
  b(0x152331,plain,0,.067,.048,opening,t-.093,.038);
  b(0xb5b3b1,metal,0,t-.043,.123,opening+.087,.063,.127);
  for(let i=0;i<count;i++)stripCurtain(F,(i-(count-1)/2)*opening/count,opening/count,t);
  label('公 三 食 堂',0,t+.371,.111,2.551,.587,'#54171c','serif');
  halo(x-.29,z,3.24,4.87,.28);
  for(const s of sides){
   const [X,Y,Z]=p(s*(r-.381),2.189,.137);
   b(0xf7e9d1,lantern,s*(r-.381),2.175,.099,.312,.053,.076);
   info.push([X,Y,Z,.136]);
  }
 }
 part('公三食堂 / 蓝色拱棚与保温门帘');
 shelter(82.94,-35.467,4.057,11.571);
 shelter(89.36,-2.643,5.134,8.185);
 // Sorting shelter on the flank of the left tunnel, as in the courtyard photo.
 part('北棚 / 分类投放点和告示板');
 const notice=wall(87.31,-33.316,'s');
 for(const side of sides)notice.b(0x868584,metal,side*1.652,.067,.129,.074,2.269,.104);
 notice.b(0x615e5a,metal,0,2.263,.435,3.646,.086,1.229);
 notice.b(steel,metal,0,1.041,.101,3.296,1.155,.077);
 notice.f(0x538d52,plain,.257,1.101,.151,2.666,1.04);
 notice.f(0xeee8cf,plain,-1.334,1.105,.152,.407,1.044);
 for(let j=0;j<15;j++)notice.f(0x616969,plain,-1.334,1.218+j*.048,.159,range(.16,.346),.015);
 for(let j=0;j<4;j++){
  const u=(j-1.5)*.61+.257;
  notice.f(0xe9e2c6,plain,u,1.223,.159,.578,.648);
  notice.f([0x777566,0x478353,0xcf8531,0x4b7995][j],plain,u,1.694,.166,.51,.123);
  for(let i=0;i<6;i++)notice.f(0x70736c,plain,u,1.324+i*.052,.167,range(.302,.485),.013);
 }
 notice.label('垃圾集中投放点',.246,2.001,.174,1.947,.199,'#eef0db');
 for(let i=0;i<4;i++){
  const u=(i-1.5)*.708,c=[0x375362,0x296949,0x555856,0x962a35][i];
  notice.b(c,worn,u,.107,.592,.588,.84,.647);
  notice.b(tone(c,1.2),metal,u,.928,.582,.641,.069,.708);
  notice.b(black,frame,u,.827,.942,.259,.045,.117);
  notice.f(0xd1d9ce,plain,u,.44,.921,.156,.136);
  for(const s of sides)notice.b(black,plain,u+s*.183,.037,.731,.082,.127,.157);
 }
 notice.solid(0,.556,3.427,.943,.414);
 part('院前 / 铺地和行道树池');
 const paving=.012;
 flat(0x81807e,pave,85.08,paving,-10.4,27.84,80.8);
 // Pale and charcoal pavers bordering the tree line break at the entry walk.
 // The network owns the ramp and walking surface up to the planter strip.
 for(const [l,r] of [[-50.8,-19.331],[-15.284,30]]){
  flat(0x60605f,pave,73.842,.014,(l+r)/2,1.438,r-l);
  flat(0x777777,tile,74.803,.014,(l+r)/2,.436,r-l);
 }
 flat(0x757472,pave,83.09,.014,z0,21.388,4.023);
 for(let i=0;i<7;i++)for(let j=0;j<105;j++){
  const x=69.357+i*.565,z=-50.393+j*.769;
  if(x<71.16)continue;
  const dark=z>-19.329&&z<-15.289;
  flat(tone(dark?0x797775:choose([0x9d9993,0xb7b3ac,0xc4bfb7,0xccc7bf]),range(.94,1.036)),stone,x,.016,z,.561,.765);
 }
 for(const z of [-46.55,-39,-31,-23,-12.8,-4,4.8,13.1,21.3,29.5,37.15]){
  const x=69.7,base=z>30?-.046:.016;
  const h=range(8.71,10.726);
  tree(x,z,h,range(2.476,3.373),0);
  block(x,z,.493,.493,.98,.731);
  box(0x746456,worn,x,base-.011,z,1.49,.073,1.49);
  for(const s of sides){
   box(0x9b9484,worn,x+s*.739,base-.006,z,.085,.123,1.557);
   box(0xa09c92,worn,x,base-.006,z+s*.739,1.399,.123,.082);
  }
  if(blender)continue;
  for(let i=0;i<69;i++){
   const u=x+range(-.648,.648),v=z+range(-.648,.648),a=range(0,2*PI),r=range(.034,.079);
   const X=cos(a)*r,Z=sin(a)*r;
   const hue=choose([0x786345,0x5c503e,0x705a3e,0xa3895d,0x8e6940]);
   face(hue,plain,[u-X,base+.065,v-Z],[u-Z*.354,base+.089,v+X*.354],[u+X,base+.065,v+Z],[u+Z*.415,base+.079,v-X*.415]);
  }
 }
 // Slot drains outside the arched walls, clear of both walking approaches.
 for(const z of [-33.121,1.711]){
  flat(0x333536,frame,86.286,.018,z,18.776,.177);
  for(let i=0;i<285;i++)flat(0x797b79,metal,76.924+i*.06583,.022,z,.042,.172);
 }
 for(const [x,z] of [[73.231,-24.819],[90.181,-12.434],[82.76,-1.082]]){
  post(0x474641,metal,x,.013,z,.333,.013,28);
  hoop(0x85827b,metal,x,.028,z,.294,.009,'y',25);
  for(let i=-6;i<=6;i++)flat(0x75716c,metal,x,.029,z+i*.04,.53-.006*i*i,.013);
 }
 part('院前 / 庭院灯、栏杆和花箱');
 function lamp(x,z,axis,lift=0){
  block(x,z,.329,.329,.529);
  post(0x525454,worn,x,.016,z,.222,.156,12,.197);
  post(0x717879,metal,x,.157,z,.165,2.17,12,.142);
  post(0x929795,metal,x,2.322,z,.173,.083,12,.151);
  post(0x94989a,metal,x,2.404,z,.151,.216,12,.105);
  post(0x909697,metal,x,2.615,z,.106,4.156+lift,12,.087);
  post(0x5c6467,metal,x,6.765+lift,z,.089,.046,12,.093);
  oval(0xd7dbd8,metal,x,6.818+lift,z,.087,.038,.087,12,4);
  box(0x656a69,frame,x-.153,.544,z,.024,.416,.143);
  box(0x939695,metal,x-.163,.571,z,.016,.372,.133);
  for(const y of [.61,.901])box(0x515555,frame,x-.176,y,z,.014,.015,.018);
  const p=(u,y)=>[x,y+lift,z+u*axis];
  tube(0x797f80,metal,p(.051,5.836),p(1.188,5.784),.055,.047,9);
  tube(steel,metal,p(.062,5.321),p(.414,5.663),.036,.033,9);
  tube(steel,metal,p(.414,5.663),p(.873,5.801),.033,.033,9);
  box(0x424745,metal,...p(1.266,5.689),.317,.095,.691);
  box(0x707779,metal,...p(1.197,5.784),.246,.064,.572);
  box(0xffdfb1,lantern,...p(1.347,5.658),.279,.032,.471);
  for(let i=0;i<5;i++)box(0x52585a,metal,...p(1.049+i*.073,5.83),.203,.027,.029);
  info.push([...p(1.35,5.621),.81]);halo(x,z+axis*1.3,7.46,7.59,.697);
 }
 lamp(73.77,-10.31,1,1.14);
 lamp(74.35,1.8,-1);
 // Short freestanding white cycle barriers stop well short of the central aisle.
 function barrier(x,z,w){
  const F=wall(x,z,'w'),c=0xe3e1d8;
  const n=ceil(w/2.394),pitch=w/n;
  for(let i=0;i<n;i++){
   const u0=(i-(n-1)/2)*pitch;
   for(let j=-5;j<=5;j++)F.b(c,metal,u0+pitch*j/12,.217,0,.023,.426,.032);
   for(const y of [.173,.627])F.b(c,metal,u0,y,0,pitch,.049,.048);
  }
  for(let i=0;i<=n;i++){
   const u=(i-n*.5)*pitch;
   F.b(0x525657,metal,u,.017,0,.186,.074,.283);
   F.b(c,metal,u,.087,0,.071,.612,.068);
   F.b(off,metal,u,.679,0,.088,.045,.081);
   F.f(0x497793,metal,u,.467,.039,.056,.079);
  }
  F.solid(0,0,w,.126,.193);
 }
 barrier(91.752,-26.451,9.023);
 barrier(91.951,-10.067,6.473);
 function planter(x,z,w){
  box(0x644733,wood,x,.058,z,.621,.454,w);
  box(0x433429,worn,x,.508,z,.572,.029,w-.068);
  for(let j=0;j<6;j++)for(const s of sides){
   box(0x906248,wood,x+s*.32,.084+j*.071,z,.035,.062,w);
   box(0x966849,wood,x,.084+j*.071,z+s*(w/2-.004),.681,.062,.038);
  }
  for(const s of sides)for(const t of sides)box(0x70503e,wood,x+s*.303,.019,z+t*(w/2-.036),.091,.54,.083);
  block(x,z,.679,w,.413,.436);
  for(let j=0;j<85;j++){
   const X=x+range(-.256,.256),Z=z+range(.058-w/2,w/2-.058);
   const h=range(.048,.267),u=range(-.092,.092),v=range(-.096,.096);
   face(choose([0x837042,0x947349,0x675434]),plain,[X,.52,Z],[X+.015,.52,Z],[X+u,.527+h,Z+v]);
  }
 }
 planter(73.722,.258,1.437);
 planter(73.722,-1.235,1.437);
}
