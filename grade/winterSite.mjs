// Photographic survey, 15 December. Local X east, Z south, Y upwards.
export function plazaDetails({box,flat,face,front,post,tube,hoop,block,halo,tone,group,R,rnd,map,K,blender}){
 const rim=0x342f2b,{plain,frame,metal,stone,tile,wood,cedar}=K;
 for(const [x,w,d] of [[-18,10.8,8.98],[34.9,17.65,4.21]]){
  let z=-1.8;
  group('08 景观/'+(x<0?'西':'东')+'旱喷泉 · 竖木花箱与喷头');
  const row=(X,Z,L,across,n)=>{
   let len=L/n-.018,W=.58;
   for(let i=0;i<n;i++){
    const s=(i+.5)*L/n-L*.5,U=X+(across?s:0),V=Z+(across?0:s),h=(i+2*n)%3===2?.52:.389;
    const board=(c,k,u,y,v,a,b,d)=>box(c,k,U+(across?u:v),y,V+(across?v:u),across?a:d,b,across?d:a);
    board(0x362e2b,frame,0,.084,0,len-.013,.053,W-.04);
    board(0x504033,plain,0,.134,0,len-.056,h-.159,W-.054);
    for(const j of [-1,1]){
     for(const e of [-1,1])board(rim,frame,j*(len*.5-.104),.018,e*.195,.073,.074,.077);
     board(0x422c23,plain,0,.081,j*.279,len,h-.029,.023);
     let N=Math.ceil(len/.095);
     for(let t=0;t<N;t++)board(tone(0xb98764,.87+.21*Math.abs(Math.sin(i*113+j+t*11))),cedar,(t+.5-N*.5)*len/N,.095,j*.292,len/N-.0025,h-.082,.022);
     board(0xb17e55,cedar,j*(len*.5-.008),.095,0,.016,h-.08,W-.031);
     board(rim,frame,0,h+.013,j*.292,len+.012,.045,.047);
     board(rim,frame,j*(len*.5-.012),h+.014,0,.038,.045,W-.006);
    }
    board(0x432f23,plain,0,h-.022,0,len-.06,.045,.506);
   }
   block(X,Z,across?L:W,across?W:L,.43,.61);
   map.push([X,Z,across?L:W,across?W:L,3,.45,false,0x926044]);
  };
  for(const j of [-1,1]){
   row(x+j*w/2,z,d-.63,false,x<0?5:2);
   row(x,z+j*d/2,w+.58,true,x<0?7:11)
  }
  const W=w-.61,D=d-.61;
  box(0x5e5a54,plain,x,.025,z,W,.047,D);
  let nx=x<0?14:24,ny=x<0?12:5;
  for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){
   let X=x+W*((i+.5)/nx-.5),Z=z+D*((j+.5)/ny-.5);
   flat(tone(0x99958e,.95+.077*Math.cos(i*5.1+j*31.5)),stone,X,.075,Z,W/nx-.005,D/ny-.005);
   if(i%2===0&&j%2===0){
    post(0x393631,frame,X,.076,Z,.084,.005,12);
    post(0xbdb5a2,metal,X,.081,Z,.064,.004,12);
    post(0x2a2d2a,frame,X,.085,Z,.048,.004,12)
   }
  }
 }
}
export function winterSite(api){
 const {box,flat,face,front,tube,post,oval,hoop,block,halo,sign,tree,group,pick,tone,R,rnd,K,info,blender,map,plants,sedan,cycle,bin,lawn,bench,planter,shuttle}=api;
 const {plain,stone,glass,frame,pave,strip,brick,hedge,grass,metal,light,window,road,slat,wood,lit,lantern,tile,worn,plaster,ac,perforated,snow}=K;
 const {cos,sin,PI}=Math,iron=0x2f3435,steel=0x9b9b93,ivory=0xe4dfd4,grey=0x807972,slate=0x404b52,brown=0x974732,pane=0x3a4c56;
 group('07 广场/两侧长条石板与人行道',false);
 flat(0xa29e98,strip,63.99,.008,-20.34,10.04,76.82);
 flat(0xa79f91,strip,54.47,.021,-86.2,9.07,92.3);
 flat(0xa09e96,strip,-36.14,.021,-75.71,13.64,71.34);
 flat(0xb9b5b0,strip,-34.63,.021,-30.35,12.72,20.1);
 for(let i=0;i<42;i++){
  let z=-41-i*2.14;
  for(let x of [-42.9,-29.59,49.8,58.82])flat(0x7b7872,frame,x,.024,z,.065,2.11)
 }
 group('09 小品/阅览室玻璃门');
 const bar=-12.05;
 box(0x292f2d,frame,bar,0,-40.463,1.78,3.02,.19);
 for(let s of [-1,1]){
  box(pane,glass,bar+s*.408,.09,-40.35,.758,2.78,.04);
  box(0x707579,metal,bar+s*.077,.76,-40.29,.026,.74,.055);
  box(0x2a3131,frame,bar+s*.807,.015,-40.3,.067,3.13,.107)
 }
 group('08 景观/西侧坐凳、红棕色木格栅与矮篱');
 const slats=(x,z,w,d)=>{
  const run=(cx,cz,len,n,X)=>{
   const put=(c,k,u,y,v,a,b,q)=>box(c,k,cx+(X?u:v),y,cz+(X?v:u),X?a:q,b,X?q:a);
   const W=len/n;
   for(let i=0;i<=n;i++){
    put(tone(0xc6bca6,.975+.058*sin(i*5.931)),metal,-len*.5+i*W,.018,0,.057,2.051,.068);
    for(let j=0;j<12;j++)for(let s of [-1,1])put(0x6f6152,metal,-len*.5+i*W,.152+j*.165,s*.038,.014,.014,.011)
   }
   put(0xbdb095,metal,0,2.049,0,len+.057,.042,.078);
   for(let i=0;i<n;i++)for(let j=0;j<12;j++)put(tone(0xab5033,.945+.07*cos(i*7.21+j*4.9)),wood,(i-(n-1)*.5)*W,.079+j*.165,0,W-.051,.134,.043)
  };
  for(let s of [-1,1]){
   run(x+s*w*.5,z,d,Math.round(d/.85),false);
   run(x,z+s*d*.5,w,Math.round(w/.81),true);
  }
  for(let i=0;i<3;i++){
   box(0x615e55,frame,x,.036,z+d*(i-1)*.272,w*.761,1.61,d*.24);
   box(0x777773,metal,x,1.646,z+d*(i-1)*.272,w*.789,.067,d*.255)
  }
  block(x,z,w+.07,d+.07,.9,.58)
 };
 slats(-31.44,-59.36,1.92,5.39);
 slats(-31.6,-109.622,2.19,4.58);
 slats(51.547,-51.47,2.053,5.41);
 bench(-32.95,-59.131,3.31,false);
 bench(-33.765,-54.9361,3.47,false);
 bench(-33.765,-64.14,3.14,false);
 for(const z of [-45.55,-50.6,-70.65,-77.817,-86.61])bench(-33.373,z,3.11,false);
 for(const [z,d] of [[-48.14,15.08],[-77.04,28.06]]){
  planter(-30.06,z,.743,d,.561);
  planter(-32.39,z,.889,d-.43,.552);
  for(let q=-d*.5+1.14;q<d*.5-.4;q+=6.61)tree(-32.414,z+q,R(6.93,8.4),1.67,1)
 }
 for(let z of [-53,-77]){
  planter(-42.1,z,1.12,17.14,.55);
  for(let q of [-6,-.84,5.75])tree(-42.125,z+q,R(11.77,14.31),R(3.92,5.31),0)
 }
 for(let z=-43;z>-136;z-=14.75){
  if(z<=-91&&z>-109)continue;
  const x=-29.501;
  for(let j=0;j<17;j++)box(iron,frame,x,2.26+j*.058,z,.06,.028,1.17);
 }
 const parkLamp=(x,z,base=0)=>{
   const h=3.47+base;
   post(0x444342,metal,x,base-.01,z,.105,.514,12,.076);
   post(0x525252,metal,x,base+.489,z,.048,h-base-.487,10,.038);
   post(iron,frame,x,h,z,.074,.118,16,.129);
   post(0x8a9092,metal,x,h+.115,z,.138,.074,16);
   post(0x94988a,lantern,x,h+.191,z,.084,.367,14);
   for(let i=0;i<8;i++){
    let a=i*PI/4;
    post(0x676663,metal,x+cos(a)*.121,h+.157,z+sin(a)*.121,.008,.453,5);
   }
   post(iron,frame,x,h+.569,z,.327,.025,28);
   post(0x52504e,metal,x,h+.594,z,.329,.087,28,.112);
   post(iron,metal,x,h+.678,z,.119,.071,12);
   halo(x,z,4.78,4.3,.52,true);info.push([x,h+.39,z,.76]);block(x,z,.22,.22,.61);
 };
 group('09 小品/圆顶庭院灯');
 // Anchor the lanterns and service box in the planting strips.
 // The paving bands at z=5.08 and z=16.88 must stay clear across the plaza.
 const service=[21.64,7.13],turf=.177;
 for(const [x,z] of [service,[16.28,-12.12],[56.6,7.04],[-29.55,7.08],[16.52,13.5],
   [-33.78,-25.62],[-37.41,-41.47],[-37.43,-73.88],[54.35,-41.63]])parkLamp(x,z,turf);
 parkLamp(-32.193,-123.28,.04); // Flush north-west bed in west.mjs
 group('09 小品/灯杆检修箱');
 const bx=service[0]-.127,bz=service[1]-.352;
 box(0x797971,metal,bx,turf+.028,bz,.312,.725,.161);
 box(0x9e9e90,metal,bx,turf+.753,bz,.329,.027,.186);
 box(0x777979,frame,bx+.168,turf+.083,bz,.026,.565,.134);
 block(bx,bz,.36,.186,.35);
 group('23 冬季/水渠休眠期');
 box(0x7d7b71,worn,30.4,.017,23.5,15.91,.143,2.62);flat(0x746f63,tile,30.4,.164,23.5,15.55,2.32);
 group('23 冬季/绿篱融雪、长凳积雪与场边雪堆');
 for(let [x,z,w,d,t,h,border] of map){
  if(t!==0||!h||border||h<.47)continue;
  for(let i=0;i<d/1.421;i++){
   if(rnd()<(z< -40?.27:.65)) continue;
   let Z=z+R(-.451,.451)*d;
   for(let j=0;j<4;j++)oval(0xedece6,snow,x+R(-.31,.31)*w,h*1.036+.019,Z+R(-.215,.215),R(.061,.245),R(.023,.059),R(.081,.39),7,3,.24)
  }
 }
 for(const [x,z] of [[-33.765,-55.841],[-33.37,-49.87],[-32.379,-14.854]])
   oval(0xefefeb,snow,x,.499,z,.091,.052,.145,9,4,.273);
 for(let i=0;i<18;i++){
   const z=-13.09-i*.465,x=-29.794+.515*sin(i*2.09);
   for(let j=0;j<4;j++)oval(0xeeeef1,snow,x+.051*j,.197+.022*cos(i),z+.061*(j-1),.146,.052,.112,8,3,.22);
 }
 for(let i=0;i<77;i++){
   const x=R(121.5,181),z=R(92,186),r=R(.234,.673);
   for(let j=0;j<4;j++)oval(0xe4e9ed,snow,x+r*R(-.59,.59),.039,z+r*R(-.69,.69),r*R(.37,.78),r*R(.32,.867),r*R(.46,.92),9,5,.21);
   for(let j=0;j<6;j++)oval(0xe5ecf1,snow,x+R(-1.54,1.54),.022,z+R(-1.44,1.44),R(.111,.511),R(.029,.117),R(.113,.413),7,3,.28)
 }
}
