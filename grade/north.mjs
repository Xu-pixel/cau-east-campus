// East campus, Shibanfang South Road. Estimated from the school plan, the
// 2021 gatehouse photographs and the north-facing residential elevations.
export function northGate(api){
 const {box,flat,face,tube,post,oval,block,halo,sign,tree,group,tone,K,sedan,cycle,bin,info}=api;
 const {plain,stone,glass,frame,pave,brick,hedge,grass,metal,window,road,city,slat,lantern}=K;
 const {abs,sin,cos,PI}=Math;
 const X=-50.5,Z=-253,sides=[-1,1];
 const iron=0x334147,steel=0x959e9c,ivory=0xe5e5da,granite=0xb7b5ac,curb=0xa09e95;
 const fence=0x235d4a,navy=0x214484,asphalt=0x66696b,paint=0xd3cfc2;
 const rect=(c,k,l,r,y,b,f)=>flat(c,k,(l+r)*.5,y,(b+f)*.5,r-l,f-b);
 const limit=(l,r,b,f)=>block((l+r)*.5,(b+f)*.5,r-l,f-b,0);
 function planted(x,z,h,r,far=false){
  tree(x,z,h,r,far?2:0);
  if(!far||x>-115&&x<0&&z>-273)block(x,z,.395,.395,.9,.55)
 }
 // Four cardinal elevations. Plates take the place of small six-sided
 // solids for window frames and other details flush with the wall.
 function elevation(x,z,d){
  const dx=[0,1,0,-1][d],dz=[1,0,-1,0][d];
  const point=(u,y,v)=>[x+u*dz+v*dx,y,z-u*dx+v*dz];
  function pane(c,k,u,y,v,w,h){
   face(c,k,point(u-w/2,y,v),point(u+w/2,y,v),point(u+w/2,y+h,v),point(u-w/2,y+h,v))
  }
  function band(c,k,u,y,v,w,h,t){box(c,k,...point(u,y,v),dx?t:w,h,dx?w:t)}
  return {pane,band}
 }
 // Basement vent grilles and the visible side of the water institute.
 group('22 北门/水院东立面和沿路配楼');
 const water=elevation(-55.41,-182.18,1);
 for(let j=0;j<5;j++){
  const y=.137+3.923*j;
  water.band(0xd1bda1,stone,0,y,.036,17.09,.172,.18);
  for(let i=0;i<4;i++){
   const u=(i-1.5)*3.852;
   water.band(0xc5bdac,stone,u,y+.792,.062,2.568,2.412,.166);
   water.pane(0x485c67,window,u,y+.874,.156,2.336,2.231);
   for(const s of sides)water.pane(ivory,metal,u+.37*s,y+.86,.17,.063,2.276);
   water.pane(ivory,metal,u,y+2.413,.177,2.362,.073);
   if(j>0&&i%2!==1){
    water.band(0xb5ad9d,metal,u+1.052,y+.077,.346,1.063,.635,.513);
    water.pane(0x7b7874,slat,u+1.052,y+.156,.617,.835,.495)
   }
  }
 }
 const annex=elevation(-42.51,-182.14,3);
 annex.band(0xc1b09a,brick,0,-.24,-12.34,19.51,14.06,24.68);
 annex.band(0xb8aa93,stone,0,13.73,-12.34,20.09,.34,25.12);
 for(let j=0;j<4;j++)for(let i=-2;i<=2;i++){
  const y=.92+3.35*j;
  annex.band(0xddd4c7,stone,i*3.63,y,.021,2.783,2.156,.193);
  annex.pane(0x506473,window,i*3.63,y+.084,.127,2.612,1.98);
  annex.pane(ivory,metal,i*3.63,y+.09,.138,.063,1.963);
  annex.pane(ivory,metal,i*3.63,y+1.411,.147,2.646,.073)
 }
 for(let j=0;j<4;j++)for(let i=-3;i<=3;i++){
  box(0xb8b5ae,stone,-30.1+i*3.286,.93+3.35*j,-191.934,2.5,2.148,.166);
  box(0x526573,window,-30.1+i*3.286,1.015+3.35*j,-192.032,2.29,1.97,.066)
 }
 const rear=elevation(-90.92,-190.79,2);
 for(let j=0;j<5;j++){
  const y=.553+j*3.923;
  rear.band(0xc4b89e,stone,0,y-.456,.01,71.06,.186,.16);
  for(let i=-8;i<=8;i++){
   const x=i*4.098;
   rear.pane(0xded5ba,plain,x,y,.031,2.858,2.64);
   rear.pane(tone(0x435a68,1+.098*cos(i+j*2.238)),window,x,y+.107,.058,2.655,2.424);
   for(const s of sides)rear.pane(ivory,metal,x+s*.447,y+.072,.072,.064,2.438);
   rear.pane(ivory,metal,x,y+1.874,.074,2.691,.06)
  }
 }
 const south=elevation(-30.17,-172.367,0);
 for(let j=0;j<4;j++)for(let i=-3;i<=3;i++){
  const y=.893+3.35*j;
  south.pane(ivory,plain,i*3.296,y,.034,2.622,2.181);
  south.pane(0x526673,window,i*3.296,y+.089,.065,2.402,1.98);
  south.pane(ivory,metal,i*3.296,y+.064,.072,.06,2.033);
  south.pane(ivory,metal,i*3.296,y+1.426,.078,2.465,.059)
 }
 box(iron,metal,-43.138,3.152,-181.69,1.37,.214,4.42);
 box(0x47515a,glass,-42.777,-.116,-181.69,.35,3.283,3.071);
 block(-30.17,-182.14,24.68,19.51);
 gateAssembly(translateGate(api,-28,-14));
}
function translateGate(api,x,z){
 const shift=p=>[p[0]+x,p[1],p[2]+z,...p.slice(3)],a={...api};
 for(const k of ['box','flat','oval','post'])a[k]=(c,t,X,Y,Z,...v)=>api[k](c,t,X+x,Y,Z+z,...v);
 for(const k of ['face','tube'])a[k]=(c,t,...args)=>api[k](c,t,...args.map(v=>Array.isArray(v)?shift(v):v));
 for(const k of ['block','tree','sedan','cycle','halo','bin'])a[k]=(X,Z,...v)=>api[k](X+x,Z+z,...v);
 a.sign=(s,X,Y,Z,...v)=>api.sign(s,X+x,Y,Z+z,...v);
 a.info={push:p=>api.info.push(shift(p))};
 return a;
}
function gateAssembly(api){
 const {box,flat,face,tube,post,oval,block,halo,sign,tree,group,tone,K,sedan,cycle,bin,info}=api;
 const {plain,stone,glass,frame,pave,brick,hedge,grass,metal,window,road,city,slat,lantern}=K;
 const {abs,sin,cos,PI}=Math;
 const X=-50.5,Z=-253,sides=[-1,1];
 const iron=0x334147,steel=0x959e9c,ivory=0xe5e5da,granite=0xb7b5ac,curb=0xa09e95;
 const fence=0x235d4a,navy=0x214484,asphalt=0x66696b,paint=0xd3cfc2;
 const rect=(c,k,l,r,y,b,f)=>flat(c,k,(l+r)*.5,y,(b+f)*.5,r-l,f-b);
 const limit=(l,r,b,f)=>block((l+r)*.5,(b+f)*.5,r-l,f-b,0);
 function planted(x,z,h,r,far=false){
  tree(x,z,h,r,far?2:0);
  if(!far||x>-115&&x<0&&z>-273)block(x,z,.395,.395,.9,.55)
 }
 // Four cardinal elevations. Plates take the place of small six-sided
 // solids for window frames and other details flush with the wall.
 function elevation(x,z,d){
  const dx=[0,1,0,-1][d],dz=[1,0,-1,0][d];
  const point=(u,y,v)=>[x+u*dz+v*dx,y,z-u*dx+v*dz];
  function pane(c,k,u,y,v,w,h){
   face(c,k,point(u-w/2,y,v),point(u+w/2,y,v),point(u+w/2,y+h,v),point(u-w/2,y+h,v))
  }
  function band(c,k,u,y,v,w,h,t){box(c,k,...point(u,y,v),dx?t:w,h,dx?w:t)}
  return {pane,band}
 }
 block(-105,Z,96,.32);block(-14,Z,60,.32);
 // family block comes closer to the gate and has a longer north elevation.
 function housing(no,x,z,n,floors){
  group('22 北门/家属区'+no+'号楼');
  const W=n*3.1,D=24.8,H=3.1*floors;
  box(no===41?0xac6058:0xb86b50,city,x,-.264,z,W,H+.264,D);
  box(0xd2c9b7,stone,x,H,z,W+.54,.388,D+.54);
  box(0x8b8b84,metal,x,H+.385,z,W-.28,.14,D-.29);
  box(0xb47862,brick,x+3.57,H+.481,z,12.56,2.48,7.58);
  box(0xc7beb1,stone,x+3.57,H+2.924,z,12.94,.242,7.99);
  const {pane,band}=elevation(x,z-D/2,2);
  for(let i=0;i<n;i++){
   const u=(i+.5-n/2)*3.1,exposed=no===41?i:n-i-1;
   if(exposed%6===2||exposed%6===3||exposed%6===4)continue;
   const v=exposed%6===1?.446:.882;
   band(0x9d5d50,brick,u,0,v*.5,3.086,H,v);
   band(ivory,stone,u,H-.216,v*.512,3.155,.344,v+.197);
   band(0xdacfc1,metal,u-1.437,0,v+.016,.104,H,.184);
   for(let j=0;j<floors;j++){
    const y=.57+j*3.1;
    pane(0xe1dace,plain,u,y,v+.011,2.837,2.164);
    for(let t=-1;t<=1;t++)pane(tone(0x515d6e,.91+.155*sin(j*3.6+t+i)),window,u+t*.899,y+.095,v+.036,.827,1.947);
    pane(0xb3b0a7,metal,u,y+1.497,v+.063,2.761,.056);
    if(exposed%6===0)pane(0xd4ccc3,plain,u,y-.569,v+.04,2.96,.611)
   }
  }
  const s=no===41?1:-1,end=elevation(x+s*W/2,z,s>0?1:3);
  end.band(0xaa644f,brick,0,-.14,.088,D-.15,H,.24);
  for(const sign of sides){
   const u=sign*8.766;
   end.band(0x944d43,brick,u,0,.406,4.466,H,.525);
   end.band(0xd8d2c2,stone,u,0,.708,.103,H,.127);
   for(let j=0;j<floors;j++){
    const y=.879+j*3.1;
    for(const t of sides){
     end.pane(0xcac0af,plain,u+t*.964,y,.719,1.62,1.774);
     end.pane(0x526574,window,u+t*.964,y+.093,.728,1.42,1.59);
     end.pane(ivory,metal,u+t*.964,y+1.273,.741,1.461,.059)
    }
    end.pane(0x687985,window,sign*2.634,y+.3,.223,.74,1.28);
    if(j>0&&j%3!==2){
     end.band(0xc6c0ac,metal,u-.831,y-.698,1.005,1.06,.638,.523);
     end.pane(0x787c76,slat,u-.831,y-.621,1.283,.861,.487)
    }
   }
  }
  end.band(0x827461,stone,0,-.234,.633,D+.08,4.402,1.06);
  end.band(granite,stone,0,4.167,.69,D+.246,.347,1.468);
  for(let i=-5;i<=5;i++){
   end.pane(0x3e535d,glass,i*2.129,.11,1.174,1.977,3.55);
   end.pane(0xa4aca9,metal,i*2.129,2.476,1.193,2.014,.082)
  }
  end.band(iron,metal,0,3.335,1.857,6.24,.223,2.21);
  for(const t of sides)end.band(granite,stone,t*2.646,-.116,2.72,.365,3.467,.365);
  block(x,z,W,D,1.764,.78)
 }
 housing(41,-102.3,-224.75,28,18);
 housing(42,-15.5,-215.45,16,19);
 group('22 北门/路沿和石板房南路',false);
 rect(asphalt,road,-305,245,-.063,-292,-256.47);
 rect(0x666a6f,road,-302,241,-.052,-287.3,-266);
 for(const s of sides){
  const l=s<0?-231:X+5.49,r=s<0?X-5.49:169;
  box(0xa9a79e,pave,(l+r)*.5,-.126,-254.76,r-l,.166,3.53);
  box(curb,stone,(l+r)*.5,-.122,-256.52,r-l,.178,.195);
  rect(0xbca277,stone,l,r,.047,-255.04,-254.64);
  const a=s<0?-219:X+7.84,b=s<0?X-7.84:156;
  box(curb,stone,(a+b)*.5,-.12,-264.61,b-a,.204,2.842);
  box(0x788149,grass,(a+b)*.5,.08,-264.61,b-a-.289,.02,2.49);
  for(let i=0;i<13;i++){
   const x=X+s*(9.5+i*8.45);
   planted(x,-264.61,10.02+sin(i*8.1),2.751+.344*cos(i),i>7);
   planted(x,-290.11,10.67+.96*cos(i),3.21,i>3)
  }
 }
 // Low white median, lane dividers and directional arrows.
 // Keep a pedestrian crossing to the housing compound on the north bank.
 for(const [l,r] of [[-205,-58],[-45,20]]){
  box(curb,stone,(l+r)/2,-.125,-289.87,r-l,.204,4.81);
  box(0x76804c,grass,(l+r)/2,.075,-289.87,r-l,.047,4.43);
  block((l+r)/2,-289.87,r-l,4.81,0)
 }
 for(let j=-26;j<=26;j++){
  const x=X+j*7.67;
  for(const s of sides)for(const t of [3.48,6.96])flat(paint,plain,x,-.047,-276.54+s*t,3.78,.104)
 }
 for(const s of sides){
  flat(0xdcc277,plain,-11,-.046,-276.54+s*.28,391,.09);
  for(const x of [-100,-31,54]){
   for(let j=0;j<3;j++){
    const z=-276.54+s*(1.68+j*3.48);
    flat(paint,plain,x,-.041,z,3.41,.26);
    face(paint,plain,[x+1.696*s,-.041,z-.57*s],[x+1.696*s,-.041,z+.57*s],[x+3.087*s,-.041,z])
   }
  }
 }
 rail(-134,-276.54,76,false,-.042,.85);rail(-44,-276.54,86,false,-.042,.85);
 group('22 北门/路灯和行道树');
 for(let j=-4;j<=4;j++){
  const x=X+16.19+j*28.33;
  streetLamp(x,-264.56,.085,10.3);
  streetLamp(x+9.8,-290.11,.105,9.9)
 }
 // Main piers are free-standing. The gate has no connecting lintel.
 group('22 北门/石柱球灯与围墙');
 for(const s of sides){
  const x=X+s*5.62;
  box(0x96958b,stone,x,-.123,Z,.675,.325,.682);
  box(0xb3afa1,stone,x,.167,Z,.585,3.039,.592);
  for(const t of sides){
   box(0xa09a89,stone,x,.427,Z+.307*t,.395,2.485,.042);
   box(0xbbb6a8,stone,x,.464,Z+.338*t,.335,2.401,.04);
   box(0xafa99b,stone,x+.317*t,.457,Z,.061,2.406,.334)
  }
  box(0x7c807d,metal,x,3.143,Z,.748,.075,.758);
  box(0x96968e,stone,x,3.217,Z,.827,.095,.827);
  for(let j=0;j<4;j++)box(tone(0xafa995,1-.025*j),stone,x,3.306+.036*j,Z,.786-.119*j,.046,.786-.119*j);
  post(iron,metal,x,3.423,Z,.094,.13,10,.134);
  oval(0xffefd0,lantern,x,3.745,Z,.244,.247,.244,14,9);
  info.push([x,3.734,Z,.748]);halo(x,Z,5.98,5.98,.8);
  block(x,Z,.687,.687,.88,.31);
  const W=s<0?96.6:61,m=x+s*(W*.5+.28);
  box(0x88898c,stone,m,-.121,Z,W,1.068,.338);
  box(0xa8a9a6,stone,m,.936,Z,W,.075,.386);
  for(const y of [1.06,2.176])box(fence,metal,m,y,Z,W,.047,.061);
  for(let j=0;j<=W/2.296;j++)box(fence,metal,x+s*(.314+2.296*j),.987,Z,.067,1.374,.073);
  for(let j=0;j<W/.1829;j++){
   const u=x+s*(.407+j*.1829),r=.013;
   face(fence,metal,[u+r,1.069,Z],[u-r,1.069,Z],[u-r,2.245,Z],[u+r,2.245,Z]);
   if(j<120){
    face(0x224b3e,metal,[u,1.069,Z-r],[u,1.069,Z+r],[u,2.239,Z+r],[u,2.239,Z-r]);
    face(fence,metal,[u+r,2.244,Z],[u-r,2.244,Z],[u,2.39,Z-.035])
   }
  }
  for(let i=0;i<9;i++){
   const u=X+s*(14.91+8.64*i);
   planted(u,Z+4.24,9.35+.97*sin(i+3),2.95,i>3)
  }
  const bushL=s>0?X+15.67:X-60,bushR=s>0?X+60:X-6.13;
  box(0x495f35,hedge,(bushL+bushR)*.5,-.11,Z+1.708,bushR-bushL,1.625,2.173);
  for(let j=0;j<28;j++){
   if(s>0&&j<5)continue;
   const x=X+s*(7.692+j*1.878);
   oval(tone(0x426134,.9+.16*cos(j*6.8)),hedge,x,1.48,Z+1.59,1.444,1.306+.201*sin(j*2.11),1.173,8,6,.191);
   if(j<11)planted(x+.11,Z+1.38,3.471+.38*cos(2.338*j),1.381,true)
  }
 }
 box(navy,metal,X-6.68,1.462,Z-.089,1.11,.613,.073);
 sign('共享单车',X-6.68,1.904,Z-.139,.977,.244,'n','#e2eef2');
 sign('禁止入内',X-6.68,1.642,Z-.139,.977,.244,'n','#e2eef2');
 box(0xcecabb,stone,X-6.36,.273,Z-.177,.807,.592,.037);
 // Short inner pedestrian rail with arched tops and weighted feet.
 rail(X-3.18,-252.56,14.95,true,-.033,.693);
 for(const x of [X-3.18,X+1.15,X+3.88])for(const z of [-252.71,-247.4]){
  post(0x383839,metal,x,-.041,z,.0704,.586,8);
  for(const y of [.25,.45])post(0xe4b84b,plain,x,y,z,.0714,.086,8);
  block(x,z,.184,.184,.49,.27)
 }
 for(const s of sides){
  const x=X+s*3.21;
  tube(iron,metal,[x,4.58,Z+1.19],[X+s*5.623,3.398,Z+.145],.014,.014,4);
  post(iron,metal,x,4.49,Z+1.19,.015,.102,5);
  oval(0xc93523,plain,x,4.242,Z+1.19,.311,.234,.303,12,7);
  for(const y of [3.987,4.462])post(0xb47628,metal,x,y,Z+1.19,.099,.058,9);
  post(0xd9a333,plain,x,3.814,Z+1.19,.045,.191,7,.04)
 }
 tube(iron,metal,[X-3.22,4.58,Z+1.19],[X+3.22,4.58,Z+1.19],.014,.014,4);
 group('22 北门/灰钢板门房及台阶');
 cabin(X+9.468,-248.376,6.394,4.748,.461,true);
 cabin(X-6.975,-238.85,2.914,3.357,.105,false);
 for(let j=0;j<=3;j++){
  const x=X+5.39+.325*j;
  box(0x989790,stone,(x+X+13.116)/2,-.127,-248.354,X+13.116-x,.178+.14*j,7.67)
 }
 limit(X+5.39,X+6.52,-252.211,-244.5);
 box(0x8e9c9b,stone,X-7.23,-.137,-239.04,3.342,.246,4.67);
 box(0x777983,stone,X-5.683,-.134,-245.1,.207,.695,15.49);
 box(0xadb3ae,stone,X-5.683,.545,-245.1,.263,.066,15.49);
 box(navy,metal,X+7.704,2.521,-250.776,1.416,.632,.087);
 sign('中国农业大学',X+7.704,2.982,-250.838,1.337,.241,'n','#ece6d4','serif');
 sign('东校区北门',X+7.704,2.681,-250.838,1.104,.23,'n','#edf2e8');
 bin(X+4.64,-241.66,-.038,2);
 group('15 交通/北门和石板房南路');
 for(const [x,z,d,c] of [[-67,-258.1,0,0x3e4655],[-74.7,-258.2,0,0xe6e5df],[-29.7,-258.2,2,0xd2d1c9],[-22.9,-258.2,2,0x455565],[-9,-258.1,0,0x9eadaf],[-96,-258.1,0,0x474753],[-80.6,-268.1,0,0x6f7782],[-25.6,-271.42,0,0x3b4650],[-13.43,-274.57,0,0x55606a],[-76.73,-279.02,2,0xb6b8b1],[-44.9,-281.92,2,0xefeee8],[-24.37,-285.65,2,0x3e4954]])
  sedan(x,z,z<-266?-.052:-.063,d,c,z<-266&&x<-26,0);
 for(let j=0;j<4;j++)cycle(-45.404,-213.02+j*1.114,.026,j%2===0?0:2,j===1);
 for(let j=0;j<3;j++)cycle(-63.99-j*.96,-254.07,.039,3,j===1);
 for(let i=0;i<4;i++)sedan(-65.87-i*4.771,-241.34,-.108,3,[0xd3cfbf,0x3b4852,0x7c7773,0xbec0bc][i],false,0);
 group('22 北门/道路指示牌');
 for(const x of [X+9.09,X-10.16]){
  const z=-264.245;
  post(steel,metal,x,.08,z,.058,3.124,8,.049);
  block(x,z,.156,.156,.58,.32);
  tube(0x21478a,metal,[x,2.181,z+.033],[x,2.181,z-.083],.436,.436,24);
  const at=elevation(x,z,2);
  at.pane(ivory,plain,0,2.091,.096,.532,.123);
  at.pane(0x285395,plain,0,2.114,.098,.296,.044);
  at.pane(ivory,plain,0,2.333,.096,.335,.028);
  for(const t of sides){
   at.pane(ivory,plain,.182*t,2.026,.096,.073,.083);
   at.pane(0x285395,plain,.208*t,2.15,.099,.079,.038);
   tube(ivory,plain,[x+.24*t,2.208,z-.096],[x+.162*t,2.345,z-.096],.017,.017,5)
  }
  box(0x2c5886,metal,x,2.78,z,.638,.341,.118);
  sign('机动车',x,2.953,z-.08,.515,.206,'n','#f0f0db')
 }
 post(steel,metal,X-17.31,.04,-255.883,.058,3.581,8);
 block(X-17.31,-255.883,.159,.159,.54,.34);
 box(ivory,metal,X-17.31,2.758,-255.883,3.366,.827,.119);
 box(0x2b577f,metal,X-17.31,2.806,-255.883,3.27,.738,.136);
 for(const s of sides){
  const z=-255.883+s*.077,dir=s<0?'n':'s';
  sign('石板房南路',X-17.31,3.291,z,2.122,.413,dir,'#f5f1ec');
  sign('SHIBANFANG NANLU',X-17.31,2.956,z,1.835,.143,dir,'#cfe1ea');
  for(const t of sides)sign(t<0?'西':'东',X-17.31+t*1.391,3.17,z,.272,.305,dir,'#e9eeee')
 }
 function rail(x,z,len,along,y,h){
  const point=(a,b)=>[x+(along?0:a),y+b,z+(along?a:0)];
  const part=(c,a,b,w,d,t)=>box(c,metal,...point(a,b),along?t:w,d,along?w:t);
  for(const b of [.096,h*.699])part(ivory,len/2,b,len,.044,.049);
  const spans=Math.ceil(len/3.22);
  for(let j=0;j<=spans;j++){
   const a=j*len/spans;
   part(ivory,a,0,.087,h+.056,.095);
   part(0x727976,a,0,.17,.062,.431)
  }
  const N=Math.round(len/(along?.247:.327)),w=len/N;
  for(let j=0;j<N;j++){
   const a=(j+.5)*w,r=w*.413;
   let last=point(a-r,.099);
   for(let i=0;i<=5;i++){
    const u=point(a-r*cos(PI*i/5),h-r+r*sin(PI*i/5));
    if(along)tube(ivory,metal,last,u,.012,.012,4,false);
    else face(ivory,metal,last,[last[0]+.026,last[1]-.022,last[2]],[u[0]+.026,u[1]-.022,u[2]],u);
    last=u
   }
   if(along)tube(ivory,metal,last,point(a+r,.099),.012,.012,4,false);
   else part(ivory,a+r,.077,.026,h-r-.065,.029);
  }
  if(along)block(x,z+len*.5,.152,len,.392,.264)
 }
 function streetLamp(x,z,y,h,inside=false){
  post(steel,metal,x,y,z,.111,h,8,.061);
  post(0x82888a,metal,x,y,z,.175,.53,8,.129);
  if(z>-273)block(x,z,.275,.275,.47,.363);
  for(const s of sides){
   if(inside&&s>0)continue;
   const p=(u,v)=>inside?[x+s*u,y+h+v,z]:[x,y+h+v,z+s*u];
   tube(steel,metal,p(0,-.81),p(.76,.126),.051,.043,6);
   tube(steel,metal,p(.76,.126),p(1.836,.384),.044,.038,6);
   const [a,b,c]=p(1.932,.327);
   box(iron,metal,a,b,c,inside?.674:.296,.125,inside?.296:.674);
   box(0xffedc9,lantern,a,b-.037,c,inside?.637:.272,.042,inside?.272:.637);
   info.push([a,b-.071,c,.675]);halo(a,c,h,h,.56)
  }
 }
 function cabin(x,z,w,d,y,large){
  const h=large?3.04:2.674;
  box(0xbfc2c2,metal,x,y,z,w,h,d);
  box(0x6d777a,metal,x,y+h,z,w+.41,.159,d+.42);
  box(0xa6acaa,metal,x,y+h+.151,z,w+.549,.087,d+.527);
  for(let dir=0;dir<4;dir++){
   const W=dir%2?d:w,at=elevation(x,z,dir),v=(dir%2?w:d)/2;
   at.band(0x787f82,metal,0,y,v,W,.161,.098);
   const n=large?3:2,unit=(W-.54)/n;
   for(let j=0;j<n;j++){
    if(large&&dir===2&&j===2)continue;
    const u=(j-(n-1)*.5)*unit,door=dir===3&&j===0;
    const hh=door?h-.41:h-1.31;
    at.band(iron,metal,u,y+h-.371-hh,v+.044,unit-.111,hh,.122);
    for(const s of sides)at.pane(large?0x495660:0x6e7978,large?window:glass,u+s*(unit-.126)*.254,y+1.01,v+.116,unit*.5-.136,h-1.467);
    at.band(steel,metal,u,y+h-.886,v+.128,unit-.076,.046,.051);
    at.band(steel,metal,u,y+.916,v+.107,unit-.081,.08,.217);
   }
   at.band(0xffedd7,lantern,0,y+h-.088,v+.125,W*.65,.035,.068)
  }
  block(x,z,w,d,.84,.388);
  halo(x,z,w+3,d+2,.48)
 }
}
