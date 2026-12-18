// 图书馆西北角。0 片 00:03–05 林带开口，00:09–14 地库，2 片回看水院路口。
// 构造相对顺序取自实拍。路幅与坡度以铺地模数、层高作估算。
export function westCorner(api,layout){
 const {box,flat,face,post,tube,group,tree,sign,block,sedan,cycle,tone,K,R,rnd,map}=api;
 const {metal,glass,plain,stone,grass,hedge,frame,strip,pave,road,window,lantern,slat,snow}=K;
 const ivory=0xe4e4dd,iron=0x495053,soil=0x947554,stonegray=0x827e79;
 const plant=(x,z,w,d,h,c=0x506133)=>{
  box(tone(c,.72),hedge,x,.019,z,w,.71*h,d);
  box(c,hedge,x,h*.6,z,w-.037,h*.4+.02,d-.038);
  block(x,z,w,d,.4);map.push([x,z,w,d,0,h,false,c])
 };
 const bed=(l,n,r,s,c=0x87814a)=>{
  flat(c,grass,(l+r)*.5,.040,(n+s)*.5,r-l,s-n);
  map.push([(l+r)*.5,(n+s)*.5,r-l,s-n,1,.04]);
  block((l+r)*.5,(n+s)*.5,r-l,s-n,0)
 };
 const M=(width,...points)=>layout.ways.push({kind:'lane',points,width});
 group('26 西北角/双步道、交叉口与树池',false);
 flat(0xb2aba0,strip,-36.2,.023,-122.1,13.54,22.2);
 flat(0x686562,strip,-36.3,.03,-121.2,2.36,25.3);
 flat(0xc0b8a9,strip,-39.43,.031,-122.37,1.31,22.16);
 flat(0x747373,strip,-31.26,.031,-122.32,1.45,21.96);
 // 从步行主线斜向东北的岔道，三角形中间留土。
 face(0x74706c,strip,[-35.25,.037,-117.3],[-31.92,.037,-121.87],[-33.54,.037,-122.71],[-35.96,.037,-119.6]);
 const A=[-35.12,.045,-119.98],B=[-33.49,.045,-122.83],C=[-35.12,.045,-132.83],D=[-32.36,.045,-132.83];
 face(soil,grass,A,B,D,C);
 for(let i=0;i<26;i++){
  const z=-120.17-i*.49,x=-35.12+Math.min(2.68,(i+.5)*.153);
  block((x-35.12)*.5,z,x+35.12,.49,0)
 }
 bed(-38.78,-133.19,-37.49,-111.34);
 bed(-32.48,-131.75,-31.98,-122.7);bed(-30.47,-132.8,-29.45,-112.3);
 plant(-30.013,-122.1,.84,18.87,.48);
 plant(-32.4,-128.06,.37,8.12,.42);
 plant(-31.49,-132.42,3.85,.79,.49);
 for(let i=0;i<10;i++){
  let x=-32.91-.14*i,z=-122.99-i*1.05;
  plant(x,z,.376,1.097,.415,0x875747)
 }
 for(let i=0;i<9;i++)plant(-32.81-.087*i,-112.38-i*.88,.44,.91,.474,0x8c5143);
 post(0x625446,frame,-34.56,.046,-125.56,.392,.03,20);
 post(0x887f70,metal,-34.56,.076,-125.56,.355,.012,20);
 for(const z of [-113.5,-125.9,-130.5]){
  post(0x797876,metal,-38.24,.034,z,.074,.49,7,.058);post(ivory,lantern,-38.24,.48,z,.076,.071,7)
 }
 for(const [n,s] of [[-133.12,-121.46],[-119.22,-111.41]]){
  bed(-44.91,n,-40.11,s);
  for(const x of [-44.28,-40.763])plant(x,(n+s)*.5,1.15,s-n,.544);
  for(let z=n+1.56;z<s-.45;z+=5.41){
   tree(-42.54,z,R(11,15),R(3.26,4.19));post(0xd6d1bb,K.wrap,-42.54,.031,z,.177,1.06,9,.166)
  }
 }
 flat(0xc4bdb4,pave,-42.74,.031,-120.34,6.43,2.23);
 flat(0xb3ab9f,pave,-43.92,-.03,-78,1.95,65);
 flat(0xb8ac97,pave,-40.63,.005,-136.53,10.6,6.8);
 flat(0xbfac94,pave,-41.8,-.014,-155.17,6.8,30.7);
 flat(0x968877,frame,-40.35,.011,-133.26,10.13,.106);
 for(let i=0;i<28;i++)flat(0x8d8172,frame,-45.69+i*.376,.012,-136.5,.015,6.3);
 for(let j=0;j<15;j++)flat(0x9e8d79,frame,-40.6,.012,-139.65+j*.434,10.41,.009);
 for(let i=0;i<=8;i++){
  const a=i*Math.PI/16;
  box(0xb5afa1,stone,-46.47-Math.cos(a)*2.26,-.062,-141.25+Math.sin(a)*2.51,.43,.146,.43)
 }
 flat(0x494949,frame,-43.28,.018,-138.7,6.44,.108);
 flat(0x696661,metal,-46.67,-.031,-136.0,.41,2.06);
 for(let j=0;j<6;j++)flat(0xd3af49,plain,-46.67,-.02,-136.83+j*.31,.29,.126);
 tree(-44.41,-133.2,12.31,4.33,0);
 post(0xdad8c4,K.wrap,-44.41,.025,-133.2,.218,.94,9,.184);
 for(const [x,z] of [[-30.63,-120.6],[-30.64,-132.23]])tree(x,z,7.52,2.19);
 for(let j=0;j<2;j++){
  const h=j*.697,x=-29.92,z=-121.86;
  box(ivory,metal,x,.13+h,z,.68,.683,1.123);
  tube(0x596362,frame,[x-.343,.48+h,z+.139],[x-.368,.48+h,z+.139],.283,.283,16);
  for(let i=-4;i<=4;i++)box(0x899292,metal,x-.373,.48+h+i*.058,z+.139,.015,.018,.51)
 }
 M(7,[0,-38],[0,37],[0,47]);M(7,[-50.5,0],[0,0],[62,0]);
 M(2.36,[-36.3,-104],[-36.3,-136.5],[-50.5,-136.5]);
 M(1.3,[-39.44,-111],[-39.44,-136.5]);M(2.14,[-50.5,-120.34],[-39.44,-120.34]);
 M(1.5,[-36.3,-114],[-32.73,-122],[-31.26,-122],[-31.26,-112.5]);
 layout.pads.push([-46,-141,-35,-133,'pave'],[-46,-119.25,-42,-111,'pave'],[-46,-133,-42,-119,'pave']);
 group('26 西北角/两层服务楼东段与排气筒');
 const L=-16.275,F=-146.12;
 box(0xc8ba9f,stone,-3.23,-.23,-151.64,26.09,8.43,11.04);
 box(0xb7aea2,metal,-3.23,8.16,-151.64,26.14,.137,11.16);
 block(-3.23,-151.64,26.09,11.04,1.5);map.push([-3.23,-151.64,26.09,11.04,3]);
 for(let i=0;i<7;i++){
  let x=L+1.88+i*3.734;
  for(const y of [1.23,4.92]){
   box(0xddd9c9,plain,x,y,F+.033,2.427,1.81,.087);
   for(let j=-1;j<=1;j++)box(0x414e54,window,x+.778*j,y+.078,F+.101,.71,1.663,.052);
   box(ivory,metal,x,y+1.29,F+.134,2.39,.049,.031)
  }
  if(i%2===0){
   box(0xccc5ae,metal,x+1.366,4.517,F+.176,.832,.497,.383);
   for(let h=0;h<6;h++)box(iron,slat,x+1.363,4.543+h*.076,F+.369,.612,.021,.019)
  }
  post(0x74716d,metal,x,8.2,-150.96,.234,1.11,8);
  post(iron,metal,x,9.17,-150.96,.535,.153,10,.214)
 }
 group('26 西北角/西向车库口与下坡');
 // The four base slabs leave a real opening, not a dark decal on level paving.
 const X=-17.7,N=-145.3,S=-135.9,Z=-140.6,dx=15.75;
 const floor=(u,z)=>[X+u,-.047-u*.195,z];
 face(0x494948,road,floor(0,S),floor(dx,S),floor(dx,N),floor(0,N));
 for(let i=0;i<30;i++){
  const x=i*.52+.23;
  box(0x595655,frame,X+x,-.048-.195*x,Z,.074,.022,9.4)
 }
 box(0x242528,frame,X+dx,-3.31,Z,.18,6.63,9.41);
 box(0x4c4846,frame,X+dx/2,3.209,Z,dx,.226,9.7);
 box(0x82766c,stone,X+dx/2,3.414,Z,dx,1.037,9.74);
 for(let i=0;i<12;i++)box(tone(0x907e73,R(.906,1.07)),stone,X-.056,3.216,N-.119+(i+.5)*.805,.146,1.239,.788);
 for(let side of [-1,1]){
  const z=Z+side*4.523;
  box(0x564c45,stone,X+dx*.5,-3.25,z,dx,4.19,.417);
  box(0xbab4a6,metal,X+dx*.5,.917,z,dx,.108,.515);
  for(let i=0;i<8;i++){
   const x=X+.21+2.178*i;
   box(0x746b65,stone,x,.011,z,.409,3.28,.369);
   box(0x4d4946,frame,x,3.028,Z,.19,.195,8.75);
   if(i%2===1)box(0x969787,metal,x,2.972,Z,1.11,.052,.126)
  }
  for(let i=0;i<11;i++){
   const x=X+(i+.5)*dx/11;
   box(0x718d90,glass,x,4.43,z,dx/11-.025,1.057,.047);
   box(0x8c918b,metal,x-dx/22,4.378,z,.036,1.173,.061)
  }
  box(iron,metal,X+dx*.5,5.479,z,dx,.067,.066);
  const arm=Z+side*3.76;
  box(0x353b3d,metal,X+.4,-.12,arm,.328,1.13,.317);
  tube(ivory,metal,[X+.381,.918,arm],[X+.381,side<0?.88:1.162,Z+side*.16],.047,.047,6);
  for(let j=0;j<5;j++)box(0xbd5341,plain,X+.319,.873+(side<0?-.008:.047)*j,arm-side*(.64*j+.291),.018,.082,.169)
 }
 // North openings reveal the side of the service building. Vehicles are outside the walk area.
 block(X+.5*dx,Z,dx,9.4,0);
 layout.buildings.push([X,N,X+dx,S,2]);
 for(let i=0;i<8;i++){
  const z=N+.584+i*1.18;
  box(0x6e8e91,glass,X-.03,4.45,z,.064,1.04,1.16);
  box(0x999a93,metal,X-.067,4.45,z-.59,.059,1.057,.039)
 }
 box(iron,metal,X,5.49,Z,.088,.067,9.49);
 box(0x1b4882,plain,X-.184,1.989,S-.264,.071,.897,.552);
 sign('P',X-.23,2.46,S-.264,.377,.531,'w','#f7fafc');
 for(const z of [N+.296,S-.513]){
  const l=z<Z?-31.25:-28.18,r=X-.227;
  for(const y of [.097,.659])box(ivory,metal,(l+r)/2,y,z,r-l,.054,.059);
  for(let x=l;x<r;x+=.262)box(ivory,metal,x,.084,z,.028,.607,.032);
  for(let x=l;x<r;x+=2.358){
   box(ivory,metal,x,.016,z,.076,.803,.078);
   box(iron,metal,x,-.045,z,.231,.09,.405)
  }
  block((l+r)/2,z,r-l,.104,.34)
 }
 for(let i=0;i<12;i++)box(0x80422f,K.wood,-21.4,.09+i*.17,-134.53,.133,.154,2.1);
 block(-21.4,-134.13,.14,2.1);
 post(0x838382,metal,-31.05,0,-136.35,.044,2.934,7);
 box(iron,metal,-31.05,-.046,-136.35,.341,.172,.539);
 box(0xa9a9a1,metal,-31.05,1.57,-136.35,.081,.972,.261);
 block(-31.05,-136.35,.35,.54);
 cycle(-29.44,-136.78,-.038,0,false);
 group('15 交通/西北角斜车位与路锥');
 for(const [x,z,d,c,t] of [[-39.29,-141.63,3,0x827f71,.37],[-42.58,-141.93,3,0x35383f,.36],[-46.9,-141.18,0,0xe3e2dc,-.04],[-45.32,-150.15,0,0x515464,0],[-45.33,-153.19,0,0x929389,0]])sedan(x,z,-.01,d,c,false,1,t);
 for(const z of [-139.65,-139.15]){
  const x=-47.27;
  post(0x30302b,frame,x,-.034,z,.207,.059,8);post(0x373938,frame,x,.012,z,.133,.591,9,.023);
  for(let j=0;j<2;j++)post(0xbcd343,plain,x,.121+j*.211,z,.121-j*.041,.107,9,.099-j*.041)
 }
 group('23 冬季/林带和坡口融雪',false);
 for(const [X,Z,w,d] of [[-38.02,-123,1.18,19],[-42.35,-126,4,8],[-42.35,-115,3.6,7],[-32.18,-131,2,1.38]]){
  for(let j=0;j<41;j++){
   const x=X+w*(rnd()-.5),z=Z+d*(rnd()-.5);
   post(0xe8e8e8,snow,x,.044,z,R(.046,.222),.016,6)
  }
 }
}
