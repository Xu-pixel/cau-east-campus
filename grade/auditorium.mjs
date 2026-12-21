import {DX,DZ} from './survey.mjs';
import {hall,bridge} from './hallPlan.mjs';

// Looking south from the lab road: the stage house is on the left and
// the ramp up to CIEE on the right. The enclosed bridge crosses that road.
export function auditorium(api,t,layout,landing){
 const {K,group,box,block,mark,panel,post,tube,tree}=t;
 const {brick,frame,plaster,metal,steel,marble,window}=K;
 const {west:W,east:E,north:N,south:S}=hall;
 const w=E-W,d=S-N,x=(W+E)/2,z=(N+S)/2;
 const trim=0xd5cfc0,plinth=0x817d76,iron=0x464749,red=0x824435;
 const rail=(a,b,r=.027)=>tube(0x565754,metal,a,b,r,r,9,true);
 group('20 曾宪梓报告厅/舞台、观众厅、南门');
 mark(W,N,E,S);
 block(x,z,w,d,1.06,.69);
 layout.pins.push(['曾宪梓报告厅',DX(x),DZ(z),DX(x),DZ(S+3.54),1]);
 // Vestibule, auditorium and fly tower step up towards the north.
 box(red,brick,x,-.22,z,w,10.37,d);
 box(trim,plaster,x,10.15,z+.18,w+.36,.51,d);
 box(0x8c8981,K.zinc,x,10.66,z+.167,w,.09,d);
 box(0x9d9585,plaster,x,10.75,z-2.9,w-3.6,1.69,d-11.8);
 box(0x746f68,K.zinc,x,12.44,z-2.9,w-3.3,.15,d-11.5);
 box(0x773d31,brick,x,10.13,N+7.2,w,3.52,14.4);
 box(trim,plaster,x,13.65,N+7.2,w+.33,.24,14.68);
 box(0xb9b4a5,metal,x-2.1,13.88,N+5.8,4.2,1.18,2.86);
 // Formed coping and rain channels catch a thin strip of snow. Place
 // drains on the building side of the kerb, away from the crossing.
 for(const side of [-1,1]){
  const px=x+side*(w*.5-.232);
  box(0xa39e91,plaster,px,13.86,N+7.23,.206,.346,14.383);
  box(0x74716d,metal,px,14.206,N+7.23,.237,.048,14.462);
  box(0x6c6c69,metal,px-side*.266,13.888,N+7.255,.216,.017,14.209);
  for(const z0 of [N+3.429,N+15.382,S-3.62]){
   const height=z0<N+14.4?13.89:10.732;
   const pipe=side<0?W-.353:E+.353;
   post(0xbcbab4,metal,pipe,.038,z0,.073,height);
   box(0x999790,metal,pipe-side*.127,height-.296,z0,.448,.307,.298);
   for(let y=.51;y<height;y+=1.96)post(0x626264,steel,pipe,y,z0,.082,.052)
  }
 }
 for(const edge of [N+.163,N+14.183]){
  box(0xbcb6ad,plaster,x,13.89,edge,w-.69,.296,.216);
  box(0x969591,metal,x,14.182,edge,w-.65,.055,.242)
 }
 // Small louvred vent covers terminate the raised equipment housing.
 for(let v=-1;v<=1;v++){
  box(iron,frame,x-2.1+v*1.201,14.075,N+4.335,1.088,.736,.107);
  for(let j=0;j<8;j++)box(0x858788,metal,x-2.1+v*1.201,14.09+.086*j,N+4.266,1.053,.048,.115)
 }
 for(const px of [W+.46,E-.46]){
  box(trim,plaster,px,10.77,z,.28,.472,d+.04);
  for(let j=0;j<5;j++){
   const y=N+3.7+j*8.47;
   box(0x918a80,metal,px,10.97,y,.13,.1,.38)
  }
 }
 for(const y of [.18,3.94,7.42,9.93]){
  box(trim,plaster,x,y,S+.085,w+.15,.325,.34)
 }
 for(let i=-4;i<=4;i++){
  const a=x+i*3.055;
  for(const y of [4.56,7.97]){
   box(iron,frame,a,y,S+.071,2.72,1.83,.187);
   panel(0x495766,window,a,y+.044,S+.176,2.568,1.715,'s');
   box(trim,metal,a,y,S+.196,.047,1.785,.081);
   box(trim,metal,a,y+1.263,S+.196,2.658,.047,.081)
  }
  box(trim,plaster,a+1.477,.134,S+.148,.243,9.77,.461)
 }
 box(iron,metal,x,.025,S+.096,12.16,3.36,.265);
 for(let i=0;i<8;i++){
  const a=x+(i-3.5)*1.46;
  panel(0x46505c,K.entry,a,.15,S+.262,1.369,2.89,'s');
  for(const u of [-.7,.7])box(0x9c988b,metal,a+u,.15,S+.276,.054,2.92,.074);
  box(trim,metal,a,2.59,S+.278,1.42,.06,.074);
  const h=a+(i%2===0?.54:-.54);
  rail([h,.84,S+.398],[h,1.72,S+.398],.02)
 }
 box(0xb8b6aa,metal,x,3.31,S+1.124,14.8,.39,2.528);
 box(0x6e3829,metal,x,3.71,S+.309,10.68,1.197,.256);
 api.sign('曾宪梓报告厅',DX(x),4.32,DZ(S+.46),DX(x+3.61)-DX(x-3.61),.873,'s','#edd3a3','serif');
 for(const side of [-1,1]){
  const X=side===-1?W:E,dir=side===-1?'w':'e';
  for(let j=0;j<12;j++){
   const Z=N+1.865+j*3.795;
   const byBridge=side===-1&&Math.abs(Z-bridge.z)<bridge.depth/2+1.44;
   box(trim,plaster,X+side*.083,.052,Z-1.79,.316,10.318,.403);
   for(let l=0;l<3;l++){
    if((byBridge&&l>=1)||(!l&&(j===3||j===9)))continue;
    const raised=(side===-1&&l===1&&j===3)?.984:0;
    const Y=1.015+l*3.22+raised;
    box(trim,plaster,X+side*.049,Y-.346,Z,.213,.445,3.784);
    box(iron,frame,X+side*.104,Y,Z,.184,2.05-raised,2.52);
    panel(0x475460,(j*5+l)%13===0&&side===1?K.lit:window,X+side*.206,Y+.056,Z,2.4,1.928-raised,dir);
    for(const a of [-.388,.388])box(trim,metal,X+side*.239,Y,Z+a,.065,2.016-raised,.051);
    box(trim,metal,X+side*.231,Y+1.43-raised*.86,Z,.084,.059,2.421)
   }
   if(j===3||j===9){
    box(iron,frame,X+side*.26,.08,Z,.171,2.9,2.119);
    for(const a of [-.517,.517])panel(0x56585b,K.glass,X+side*.361,.149,Z+a,.972,2.741,dir);
    if(side===1||j===9)box(0xb8b3a5,metal,X+side*1.023,3.103,Z,2.15,.164,3.258)
   }
  }
 }
 // Three tall recessed fields of brick over the service rooms. The gate
 // and its narrow windows face the lab road, perpendicular to the bridge.
 group('20 曾宪梓报告厅/北山墙、设备间、栏杆与外阶');
 const end=N-3.218,depth=N-end;
 box(trim,plaster,x,12.34,N-.083,w+.13,1.42,.267);
 for(const [offset,width] of [[.53,1.21],[9.71,.358],[18.84,.349],[w-.58,1.29]]){
  box(trim,plaster,W+offset,.04,N-.075,width,12.423,.246)
 }
 // The stage exhaust seen on the roof is set back behind the coping.
 box(0xd1c8b5,plaster,W+13.16,13.847,N+1.361,1.946,1.656,1.448);
 box(0x6a6964,metal,W+13.16,15.493,N+1.361,2.017,.053,1.526);
 for(let j=0;j<8;j++)box(iron,metal,W+12.174,14.036+.114*j,N+1.361,.049,.074,1.16);

 // A recessed doorway between the narrow panes and a taller equipment
 // screen. The windows and the three unglazed openings share jamb lines.
 const width=24.71,cx=W+width/2,coat=0xa89f92,cap=5.48;
 const southReturn=(a,b,top,c=coat)=>{
  const pos=W+(a+b)/2;
  box(c,plaster,pos,-.235,(end+N)/2,b-a,top+.235,depth);
  box(0x857f78,plaster,pos,-.116,end-.034,b-a,1.068,.083);
  box(0x716962,metal,pos,.938,end-.081,b-a,.027,.03);
  box(0x857e76,K.zinc,pos,top,(end+N)/2,b-a,.028,depth)
 };
 southReturn(0,9.89,cap);
 southReturn(9.89,19.87,5.69,0xbfb9ae);
 southReturn(19.87,width,4.251,0x8a8e88);
 block(cx,(end+N)/2,width,depth,.91);
 mark(W,end,W+width,N);
 const doorX=W+7.446;
 // Three slit lights beside the corner downpipe, double doors with a
 // separate transom, then a single / triple / single set in the high bay.
 const panes=[[1.513,.585,1],[3.718,.562,1],[5.797,.57,1],[7.446,1.712,2],
              [11.887,1.067,1],[15.262,2.961,3],[18.464,1.063,1],
              [21.09,.553,1],[22.9,1.248,2]];
 for(const [offset,span,count] of panes){
  const a=W+offset,door=offset===7.446||offset===22.9;
  const sill=door?1.047:offset<6?1.698:1.341,top=offset>=19.87?3.34:3.864;
  const head=door?top-.509:top-1.14,opening=top-sill;
  const frameColor=offset<6?0x77706c:0xb9b7ad;
  box(0x454342,frame,a,sill-.052,end-.031,span+.102,opening+.095,.083);
  const step=span/count;
  for(let i=0;i<count;i++){
   const u=a-span/2+(i+.5)*step;
   const c=offset===1.513||offset===11.887?0x4b7485:offset<6?0x21211f:0x393e3e;
   panel(c,door||offset<6?K.glass:window,u,sill,end-.084,step-.029,opening,'n');
   if(offset===1.513){
    box(0x868780,metal,u,sill,end-.096,step-.047,.46,.019);
    panel(0x485d64,window,u+.131,sill+.465,end-.104,.223,.911,'n')
   }
   if(door)rail([u,1.934,end-.202],[u,2.327,end-.202],.013)
  }
  for(let i=0;i<=count;i++)box(frameColor,metal,a-span/2+i*step,sill-.025,end-.107,.041,opening+.057,.103);
  for(const y of [sill-.025,top-.032,...(offset<6?[]:[head])])
   box(frameColor,metal,a,y,end-.115,span+.047,.061,.114);
  if(!door)box(0x8e8980,metal,a,sill-.087,end-.119,span+.121,.058,.194)
 }
 for(const [l,r] of [[9.89,11.30],[12.39,13.66],[16.84,17.94],[19.,19.87]]){
  box(0xbfb9ae,plaster,W+(l+r)/2,5.681,end+.191,r-l,1.339,.381)
 }
 box(0xbfb9ae,plaster,W+14.88,7.02,end+.191,9.98,.904,.382);
 for(const xx of [10.113,19.68]){
  box(0xb6afa1,plaster,W+xx,7.02,N-1.401,.425,.904,2.868)
 }
 // The western return has a bank of four metal-sash panes over a low
 // parapet. Run the pipe around the corner below the last sash.
 box(0x705145,frame,W-.039,1.483,end+1.941,.109,2.441,2.247);
 for(let i=0;i<4;i++){
  const zz=end+.797+i*.571;
  panel(0x49525b,K.glass,W-.102,1.574,zz+.285,.545,2.29,'w');
  box(trim,metal,W-.111,1.474,zz,.082,2.449,.043)
 }
 for(const h of [1.491,2.814,3.881])box(trim,metal,W-.116,h,end+1.94,.099,.057,2.344);
 box(0xa29e91,plaster,W-.017,-.114,end+1.61,.123,1.103,3.207);
 for(const a of [W+.69,W+width-.183]){
  const height=a<doorX?4.841:3.988;
  post(0xbcb9ae,metal,a,-.112,end-.162,.072,height+.123);
  for(let y of [.566,2.397,3.941])post(0x8e8b83,metal,a,y,end-.162,.08,.03);
  box(trim,plaster,a,height-.029,end-.129,.307,.211,.294);
  box(0x99968b,metal,a,height+.176,end-.139,.334,.033,.318)
 }
 tube(trim,metal,[W-.242,-.078,end+1.26],[W-.242,1.09,end+1.26],.07,.07,12);
 tube(trim,metal,[W-.242,1.09,end+1.26],[W-.242,1.185,end+1.352],.07,.07,12);
 tube(trim,metal,[W-.242,1.185,end+1.352],[W-.242,1.185,end+1.74],.07,.07,12);

 // Opposite flights lead to the two stage exits. Each landing has an
 // outer handrail, a lower return, tread nosings and posts bolted to steps.
 const stairs=(at,dir,run,landing,n)=>{
  const z=end-.839,depth=1.657,rise=1.051/n;
  const edge=at+dir*landing/2;
  box(0x514e4b,marble,at,-.154,z,landing,1.165,depth);
  box(0xb5ada3,marble,at,1.011,z,landing+.025,.04,depth+.056);
  for(let i=0;i<n;i++){
   const h=(n-i-1)*rise,xx=edge+dir*run*(i+.5);
   box(0x8b8579,marble,xx,-.12,z,run,h+.084,depth);
   box(0xc2bdb5,marble,xx,h-.036,z,run+.02,.037,depth+.026)
  }
  const length=run*(n-1),toe=edge+dir*length;
  for(const v of [z-.782,z+.782]){
   const upright=(x,y)=>{
    rail([x,y,v],[x,y+1.064,v],.018);
    post(0x646464,metal,x,y-.023,v,.046,.049)
   };
   for(let i=0;i<=n-1;i++)if(i%2===0||i===n-1)upright(edge+dir*(run*i-.047),1.051-i*rise);
   for(const h of [.708,1.064]){
    rail([edge,h+1.051,v],[toe,h+rise,v],h>.9?.024:.013);
    if(v<z)rail([edge,h+1.051,v],[edge-dir*landing,h+1.051,v],h>.9?.025:.014)
   }
   if(v<z)for(const k of [.333,.667,1])upright(edge-dir*landing*k,1.051)
  }
  block(at+dir*run*n/2,z,landing+run*n,depth,.39)
 };
 stairs(doorX+.855,-1,.369,2.452,8);
 stairs(W+22.278,1,.389,2.588,8);
 // Exposed conduit, a tilted wall light and clips at the stage corner.
 const clips=[[W+.211,4.654,end-.116],[W+.211,3.837,end-.116],
              [W-.101,3.628,end-.116],[W-.101,3.628,end+.204],
              [W-.101,.141,end+.204]];
 for(let i=1;i<clips.length;i++)rail(clips[i-1],clips[i],.014);
 for(let y=.39;y<3.5;y+=.498)box(iron,metal,W-.066,y,end+.204,.095,.021,.062);
 box(iron,metal,W-.18,4.668,end+.185,.371,.09,.124);
 box(0x555557,metal,W-.239,4.522,end+.185,.26,.39,.56);
 box(0xebe5d5,marble,W-.379,4.562,end+.188,.034,.303,.482);
 for(let i=0;i<6;i++)box(iron,metal,W-.397,4.564+i*.055,end+.188,.017,.012,.482);
 // Wide lintel and short side returns above the glazed west entrance.
 box(0xaa9f91,plaster,W-.449,4.554,N+13.25,.897,.342,3.361);
 box(0x797672,metal,W-.476,4.894,N+13.25,.951,.045,3.442);
 for(const d of [-1.509,1.509])box(0x988f81,plaster,W-.253,4.393,N+13.25+d,.497,.227,.114);
 // The east kerb of the six-metre road is x = -154.30. Keep the
 // enclosure, its plinth and the collision boxes on the raised paving.
 const projection=.738,outer=W-projection;
 for(let i=0;i<=4;i++){
  const Z=N+10.32+i*1.165;
  box(0x848686,steel,outer,-.046,Z,.066,3.26,.057);
  if(i!==2&&i<4){
   panel(0x364654,window,outer+.012,.061,Z+.583,1.128,2.983,'w');
   box(0x818181,steel,outer-.026,2.503,Z+.583,.06,.069,1.154);
   box(plinth,metal,outer,-.042,Z+.583,.101,.15,1.145);
   block(outer,Z+.583,.101,1.154,.19)
  }
 }
 box(0x85898b,metal,W-projection/2,3.197,N+12.645,projection+.184,.124,4.851);
 for(const Z of [N+10.32,N+14.982]){
  panel(0x334654,K.blind,W-projection/2,.061,Z,projection,3.147,Z<N+11?'n':'s');
  box(plinth,metal,W-projection/2,-.042,Z,projection,.15,.092);
  block(W-projection/2,Z,projection,.077,.178)
 }
 // Recess the glazing between the opaque bearings at both ends.
 glassPassage(api,t,landing);
 // Keep the centreline free. The two beds continue beyond the south end.
 group('20 曾宪梓报告厅/廊南树池与沿路庭灯');
 for(const [px,pz,H,R] of [[-164.79,-106.787,12.37,3.85],[-162.225,-98.73,10.78,3.92],[-151.22,-87.32,11.41,3.63],[-157.45,-75.339,13.98,4.72],[-161.91,-74.35,14.6,4.33]]){
  // The beds south of the auditorium carry the spreading pine form.
  tree(px,pz,H,R,pz>S?5:0);
  box(0x65523d,K.litter,px,-.104,pz,1.35,.143,1.35);
  for(let s of [-1,1]){
   box(plinth,K.granite,px+s*.718,-.097,pz,.096,.213,1.52);
   box(plinth,K.granite,px,-.097,pz+s*.718,1.34,.213,.091)
  }
 }
 for(const [px,pz] of [[-162.24,-102.18],[-151.339,-85.13]]){
  post(iron,metal,px,-.10,pz,.143,.175);
  post(iron,metal,px,.05,pz,.085,3.78,.057);
  post(iron,metal,px,3.71,pz,.184,.074);
  post(0xffefd2,K.lantern,px,3.789,pz,.133,.369,.171);
  post(iron,metal,px,4.15,pz,.222,.11,.078);
  block(px,pz,.238,.238,.28);
  api.halo(DX(px),DZ(pz),6.93,7.4,.68,true)
 }
}

function glassPassage(api,{K,group,box,panel,post,tube},landing){
 const {west,east,z,depth,base,roof}=bridge;
 const {frame,metal,steel,marble,plaster}=K;
 const length=east-west,x=(east+west)/2;
 const dark=0x30353a;
 group('20 信电学院/曾宪梓报告厅 · 东西向跨路玻璃连廊');
 box(0x575652,frame,x,base,z,length+.07,.469,depth);
 box(0x565655,metal,x,roof-.362,z,length+.04,.36,depth+.18);
 box(0x736f68,K.zinc,x,roof,z,length,.064,depth);
 // The floor and roof bear on both structural walls. Cladding starts
 // outside the projected stairwell. Six glazed bays share one opening
 // sash, with a continuous strip of jointed aluminium above and below.
 const span=east-landing,mid=(east+landing)/2;
 const bays=6,spacing=(span-1.24)/bays;
 for(const s of [-1,1]){
  const edge=z+s*depth*.5,side=s<0?'n':'s';
  box(0x222424,frame,mid,base+.377,edge-s*.18,span,roof-base-.621,.186);
  for(let j=0;j<bays;j++){
   const X=mid+(j-2.5)*spacing,split=j===2;
   const type=split?K.window:j===3||j===0?K.blind:K.glass;
   panel(0x273837,type,X,base+1.131,edge-s*.061,spacing-.041,2.313,side);
   for(const q of [-1,1])box(0x716f69,metal,X+q*(spacing*.5-.022),base+1.077,edge,.042,2.435,.128);
   if(split){
    for(const y of [1.739,3.087])box(0x787770,metal,X,base+y,edge,spacing,.063,.139);
    box(0x76746e,metal,X,base+1.792,edge,.053,1.305,.126);
    for(const q of [-1,1]){
     box(0x545452,frame,X+q*(spacing*.5-.091),base+1.746,edge,.025,1.388,.114);
     box(0x979487,metal,X+q*.077,base+2.13,edge+s*.088,.029,.19,.041)
    }
   }
   if(j===3||j===0)box(0x606265,metal,X,base+1.663,edge-s*.012,spacing,.025,.084)
  }
  for(let j=0;j<13;j++){
   const step=span/13,X=landing+(j+.5)*step;
   for(const h of [.104,3.515]){
    box([0x83817e,0x8c8a86,0x82817e,0x888581][(j*5+Math.round(h))%4],metal,
        X,base+h,edge,step-.019,h<1?.964:.943,.162)
   }
  }
  for(const y of [1.064,3.436])box(0x787772,metal,mid,base+y,edge+s*.047,span,.071,.17);
  box(dark,frame,mid,roof-.151,edge,span,.173,.313);
  box(0x99978f,metal,mid,base-.027,edge,span,.124,.197);
  for(const [end,dir] of [[landing,1],[east,-1]]){
   box(0x86827d,metal,end+dir*.283,base+.947,edge,.615,2.576,.211);
   box(0xc9c8bc,marble,end+dir*.159,base-.71,edge-s*.229,.437,.736,.345);
   const X=end+dir*.213;
   for(const shift of [-.113,0,.113]){
    const at=edge-s*.227+shift;
    tube(0xc3baab,plaster,[X,base-.787,at],[X+dir*.664,base-.131,at],.124,.132,6)
   }
  }
 }
 for(const s of [-1,1]){
  box(0x474543,metal,mid,roof+.058,z+s*depth*.477,span,.103,.124);
  box(0x8a8a86,steel,mid,base-.081,z+s*depth*.389,span,.039,.051)
 }
 for(let j=0;j<13;j++)for(let r=-1;r<=1;r++){
  box(0xaaa698,metal,landing+(j+.5)*span/13,base-.047,z+r*1.46,span/13-.021,.067,1.442)
 }
 // Recessed cool-white lamp in the northern row of ceiling panels.
 post(dark,metal,x,base-.111,z-1.348,.281,.081,.28,20);
 post(0xf5ffff,K.flood,x,base-.134,z-1.348,.241,.024,.239,20);
 api.halo(DX(x),DZ(z),6.595,7.337,.683,true)
}
