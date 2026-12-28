// Gym west doors, Olympic forecourt, shuttles and the walk towards the
// ball courts. Placement comes from the night walk, not a site survey.
import {DX,DZ} from './survey.mjs';
import {lamp,parking,stripe,roadHump} from './lanes.mjs';
import {sportsGroup} from './sportsGroup.mjs';

export function arenaSquare(s,api){
 westPlaza(s,api);
 shuttleBay(s,api);
 courtStreet(s,api)
}

function westPlaza(s,api){
 const {K,box,flat,block,post,glow,rod,pad,group}=s;
 group('馆前广场 · 两组玻璃门和安全腰线');
 for(let i=3;i<=21;i++){
  const z=141+4*i;
  const open=(i>=6&&i<=8)||(i>=15&&i<=17);
  const n=open?4:3,w=4/n;
  for(let j=0;j<n;j++){
   const v=z-2+(j+.5)*w;
   box(0xab513a,K.frame,9.361,1.225,v,.024,.112,w-.121);
   box(0xe2c6a2,K.frame,9.34,1.243,v,.018,.077,.138)
  }
  if(open)continue;
  box(0x66675d,K.metal,7.114,.054,z-1.87,.399,.133,.414);
  box(0xfff2ca,K.glow,7.123,.183,z-1.87,.282,.034,.271);
  glow(7.5,z-1.86,2.43,2.137,.45)
 }
 for(let z of [169,205]){
  for(let d of [-1,1]){
   box(0x46494c,K.frame,7.76,-.051,z+d*5.896,3.059,4.912,.3);
   box(0xa4a397,K.metal,6.286,.019,z+d*5.828,.182,4.91,.267);
   box(0x444c4d,K.metal,6.271,.211,z+d*5.83,.227,.968,.16);
   block(7.754,z+d*5.896,3.022,.321,.57)
  }
  box(0x494e51,K.frame,6.36,3.755,z,.331,1.296,12.21);
  box(0x56575a,K.frame,7.35,4.934,z,2.507,.192,12.293);
  box(0x31393e,K.frame,6.256,3.638,z,.37,.241,12.228);
  for(let j=-3;j<=3;j++)box(0xf0eaca,K.glow,6.62,3.633,z+j*1.64,.232,.068,.146);
  flat(0x43413b,K.fabric,7.78,-.023,z,2.74,8.35);
  glow(6.82,z,4.02,11,.286)
 }
 group('馆前绿岛 · 体育群雕');
 const bed=(x,z,w,d)=>{
  box(0x8f8d80,K.stone,x,-.155,z,w,.266,d);
  box(0x64773e,K.grass,x,.11,z,w-.243,.068,d-.219);
  block(x,z,w,d,.076);
  for(let j=0;j<Math.floor(d/1.82);j++){
   let f=j%2===0?1:-1;
   const dz=z-d/2+1.07+1.86*j;
   for(let k of [0,1]){
    if(z===187.31&&Math.abs(dz-z)<4.29)continue;
    const X=x+f*(k?-1:1)*w*.236;
    const h=.354+.212*Math.sin(j*6.9+k)**2;
    api.oval(j%3?0x5d713e:0x606e3e,K.hedge,DX(X),.141+h*.54,DZ(dz+.19*k),.67+.21*h,h,.829,9,4,.122)
   }
  }
 };
 bed(1.367,187.31,5.271,20.18);
 bed(1.347,220.37,5.218,14.834);
 bed(.48,155.87,3.69,10.3);
 sportsGroup(s,api,1.358,187.31);
 // The courtside promenade remains open on the west side of all three beds.
 for(let z of [161.91,175.873,198.21,211.88,229.697]){
  flat(0x8b8274,K.frame,-16.02,-.027,z,40.98,.449);
  for(const v of [-.354,.354])flat(0xbdbbad,K.frame,-16.02,-.027,z+v,40.98,.164);
  for(let x of [-33.67,-20.42,-6.14]){
   post(0x5a5e5a,K.metal,x,-.09,z+.131,.272,.069,15);
   post(0x808078,K.metal,x,-.021,z+.131,.206,.012,14)
  }
 }
 group('馆前广场 · 旗台和边界石墩');
 const fx=-25.3,fz=230.32;
 box(0x464949,K.stone,fx,-.144,fz,10.71,.291,2.884);
 box(0x64625a,K.stone,fx,.138,fz,10.12,.218,2.361);
 block(fx,fz,10.72,2.886,.374);
 for(let i of [-1,0,1]){
  const x=fx+i*3.55,h=i===0?16.36:15.08;
  post(0x585a58,K.metal,x,.358,fz,.256,.41,12,.19);
  post(0xcdd1cd,K.metal,x,.738,fz,.102,h,12,.055);
  post(0xb9b6a5,K.metal,x,h+.728,fz,.087,.121,9);
  if(!i)rod(0xadaeaa,K.metal,[x-.069,.764,fz-.129],[x-.069,h+.62,fz-.053],.011);
  post(0xfff0cb,K.glow,x,.351,fz-.673,.125,.057,8);
  glow(x,fz-.51,2.7,3.732,.473)
 }
 for(let j=0;j<27;j++){
  if(j===8||j===9||j===14||j===15)continue;
  const z=162.43+j*2.754;
  post(0xa6a397,K.stone,-42.2,-.127,z,.217,.609,10,.198);
  post(0x787a70,K.metal,-42.2,.351,z,.211,.074,10);
  post(0xc2bfb1,K.stone,-42.2,.478,z,.19,.048,10,.144);
  block(-42.2,z,.414,.412,.27)
 }
 for(let [x,z] of [[-39.7,163.03],[-39.7,191.18],[-39.7,224.52],[2.43,232.27]]){
  post(0x787e7a,K.metal,x,-.183,z,.229,.834);
  post(0x929893,K.metal,x,.63,z,.128,11.47,10,.069);
  for(let i of [-1,0,1]){
   rod(0x747978,K.metal,[x,11.6,z],[x+.3,12.13,z+i*.771],.073);
   box(0x5b6164,K.frame,x+.243,11.912,z+i*.77,.394,.421,.641);
   box(0xe7f0ee,K.flood,x+.416,11.942,z+i*.77,.071,.341,.578)
  }
  block(x,z,.46,.46,.58);
  glow(x+1.27,z,8.9,10.41,.5)
 }
 pad(-48.39,216.61,6.72,249.65);
 // A stone line defines the edge of the northern lay-by, below the low wing.
 group('馆前北侧 · 停车带与出入口');
 for(const x of [-29.8,-13.6]){
  flat(0x767673,K.road,x,-.021,109.9,5.73,33.89);
  parking(s,api,x,93.71,11,x< -18?0:2,2.957,-.014,[1,4,7,8])
 }
 for(let z of [100.39,132.48,153.76])lamp(s,-34.86,z,1.31,0,6.7);
 for(let i=0;i<6;i++)api.cycle(DX(-11.57+i*.87),DZ(137.51),-.024,3,i%2===0);
 for(let x of [-19.48,-9.78]){
  box(0x96978b,K.stone,x,-.124,143.15,7.42,.321,2.12);
  box(0x5a733d,K.hedge,x,.195,143.15,7.153,.553,1.92);
  block(x,143.15,7.44,2.13,.25)
 }
 for(let i=0;i<3;i++)for(let j=0;j<4;j++){
  const x=-25.91+i*2.77,z=175.53+j*14.43;
  flat(0x89857d,K.frame,x,-.024,z,.115,1.38)
 }
}

// Western bay: the camera passes between an empty timber platform and a
// coach before turning past the volleyball fence. Keep that aisle open.
function shuttleBay(s,api){
 const {K,box,flat,post,quad,sign,rod,glow,block,group,pad}=s;
 const x=-20.81,z=243.273;
 const grey=0x3e4446,steel=0x8f9895,oak=0x906546,gold=0xb08950;
 group('南站 · 开敞候车台与木格栅檐口');
 pad(-46.21,234.13,74.96,248.97);
 flat(0x737675,K.road,-21.052,-.019,243.12,39.66,12.44);
 box(0xaeaba3,K.pave,x,-.181,z,22.49,.291,4.72);
 for(let j=0;j<4;j++){
  const u=x-9.81+j*6.54;
  post(0xc9c6b9,K.panel,u,.083,z,.348,3.79,18,.33);
  for(let y of [.153,.289,1.14,1.991,2.842,3.693])post(0x77776e,K.metal,u,y,z,.355-.004*y,y<.3?.106:.019,16);
  post(0x444542,K.metal,u,3.724,z,.477,.138,16);
  post(0xffd083,K.glow,u,3.682,z,.449,.036,16);
  glow(u,z,5.14,5.59,.83);
  block(u,z,.708,.713,.64);
  if(j===3)break;
  const a=u+3.27;
  box(grey,K.metal,a,.493,z,5.53,.132,1.019);
  for(let k=0;k<9;k++)box(oak,K.wood,a,.614,z-.473+k*.117,5.571,.075,.092);
  for(const t of [-2.19,0,2.19])box(grey,K.frame,a+t,.112,z,.167,.41,.946);
  box(0xb1834e,K.wood,a,1.247,z,5.523,.111,.132);
  for(let t=-16;t<=16;t++)box(oak,K.wood,a+.167*t,.681,z,.108,.562,.096);
  block(a,z,5.563,1.047,.58)
 }
 box(grey,K.frame,x,3.884,z,23.11,.442,5.43);
 box(0x414342,K.metal,x,4.324,z,23.31,.129,5.62);
 for(let j=-54;j<=54;j++)box(0x65452e,K.wood,x+j*.211,3.776,z,.084,.131,5.24);
 for(let dir of [-1,1]){
  box(0xad8350,K.metal,x,3.855,z+dir*2.719,23.214,.397,.113);
  box(0xffe2a6,K.glow,x,3.832,z+dir*2.773,23.275,.049,.063);
  box(0x645b4c,K.frame,x,4.236,z+dir*2.726,23.221,.117,.104);
  box(0xf7d696,K.glow,x,3.759,z+dir*1.747,22.577,.041,.085);
  box(gold,K.metal,x+dir*11.607,3.844,z,.082,.401,5.46);
  for(let i of [-1,0,1])box(0xfff3dd,K.light,x+i*6.54,3.739,z+dir*1.164,1.641,.039,.115)
 }
 // Glazed outriggers over the boarding edge, supported by dark steel posts.
 for(let i=0;i<=8;i++){
  const u=x-11.44+i*2.86;
  post(grey,K.metal,u,.06,z+1.934,.073,4.812,8);
  post(steel,K.metal,u,.105,z+1.934,.104,.241,8);
  block(u,z+1.934,.198,.198,.25);
  rod(grey,K.metal,[u,4.63,z+1.942],[u,4.96,z+5.472],.074,.064);
  rod(grey,K.metal,[u,4.083,z+1.95],[u,4.83,z+3.958],.044);
  rod(0xf5f2e2,K.light,[u,4.531,z+2.367],[u,4.729,z+4.47],.035);
  if(i===8)break;
  const P=(v,k)=>[u+2.859*v,4.683+.091*k,z+1.915+k];
  for(let a of [0,1,2]){
   const b=a*1.19;
   quad(0x495f6b,K.glass,P(0,b),P(0,b+1.13),P(1,b+1.13),P(1,b));
   box(steel,K.frame,u+1.43,P(0,b)[1]-.023,P(0,b)[2],2.861,.081,.099)
  }
 }
 box(grey,K.metal,x,4.923,z+5.486,23.01,.141,.144);
 for(let j of [-1,0,1]){
  const a=x+j*6.561,b=z+2.11;
  for(let y of [.35,1.06])box(0x614938,K.frame,a,y,b,4.605,.062,.058);
  for(let i=-13;i<=13;i++)box(0x614938,K.frame,a+i*.171,.221,b,.047,.933,.05);
  block(a,b,4.61,.135,.12)
 }
 for(let dir of [-1,1]){
  const u=x+dir*10.762,v=z+.343;
  post(0x41464a,K.metal,u,.065,v,.075,3.29,8);
  box(0x475154,K.metal,u,1.02,v,.16,2.34,1.21);
  box(0xe3e4db,K.lit,u,1.074,v,.184,2.2,1.141);
  const side=dir===-1?'w':'e';
  for(let j=0;j<5;j++)box(0x798481,K.frame,u+dir*.099,2.01-.117*j,v,.027,.031,.89);
  box(0x3e6259,K.frame,u+dir*.089,2.478,v,.081,.664,1.09);
  sign('体育馆南',u+dir*.142,2.834,v,.923,.324,side,'#fffad7','lit');
  sign('校车站',u+dir*.133,2.258,v,.882,.311,side,'#203b42','strong');
  block(u,v,.164,1.27,.34)
 }
 // The narrow boarding notice beside the first column faces the bus.
 const stand=x-8.18,edge=z+1.952;
 post(0x464847,K.metal,stand,.105,edge,.062,2.28,9);
 box(0x3c4846,K.frame,stand,.461,edge,.722,1.844,.143);
 box(0xd4d2c3,K.plain,stand,.513,edge+.071,.635,1.739,.055);
 box(0x4a5944,K.frame,stand,1.427,edge+.094,.633,.237,.038);
 sign('乘车点',stand,.968,edge+.111,.588,.236,'s','#294f3b','strong');
 for(let j=0;j<3;j++)box(0x696d66,K.frame,stand,1.256-.072*j,edge+.101,.507,.018,.019);
 for(const x of [-25.44,-16.33]){
  post(0x494e4c,K.metal,x,3.43,z+2.093,.056,.603,9);
  box(0x6b675f,K.frame,x,3.263,z+2.117,.414,.301,.259);
  box(0x252e31,K.glass,x,3.287,z+2.243,.31,.203,.043)
 }
 block(stand,edge,.711,.155,.19);
 const userSide=x+9.44;
 box(0x2c473f,K.frame,x,4.013,z+2.823,6.533,.49,.073);
 sign('中国农业大学   校车站',x,4.274,z+2.871,4.904,.456,'s','#fff8e3','lit');
 box(0x303c40,K.metal,userSide,.169,z-.78,1.069,1.337,.109);
 box(0x678190,K.lit,userSide,.432,z-.836,.907,.902,.068);
 block(userSide,z-.789,1.05,.12,.28);
 for(let v of [z+2.586,z-2.621])flat(0xe8d9ac,K.plain,x,-.004,v,22.436,.12);
 group('南站 · 车辆与进出站路标');
 // The approach lane is clear at the two ends of the platform.
 api.shuttle(DX(-20.87),DZ(239.015),0,-.021);
 api.shuttle(DX(-24.34),DZ(247.417),2,-.031);
 api.shuttle(DX(-6.53),DZ(238.929),0,-.017);
 for(let v of [z-4.247,z+4.14])glow(x,v,15,4.13,.36);
 const goldLine=0xf0be4f;
 // Yellow keep-clear box just beyond the shelter.
 const L=-8.14,E=3.86,N=244.51,S=254.22;
 for(const d of [-1,1])for(let i=-3;i<=3;i++){
  const mid=(L+E)/2+i*2.797;
  const a=Math.max(L,mid-(S-N)*.5),b=Math.min(E,mid+(S-N)*.5);
  if(a<b)stripe(s,a,(N+S)/2+d*(a-mid),b,(N+S)/2+d*(b-mid),.111,-.012,goldLine)
 }
 for(let v of [N,S])flat(goldLine,K.plain,(L+E)/2,-.013,v,E-L,.128);
 for(let u of [L,E])flat(goldLine,K.plain,u,-.013,(N+S)/2,.137,S-N);
 westCrossing(s,api)
}

function westCrossing(s,api){
 const {flat,post,box,group,K,pad,sign,block,glow,tree}=s;
 group('馆前西南路口 · 灯箱、减速带和过街线');
 pad(-50.88,233.74,-40.88,258.08);pad(-32.72,253.94,4.74,264.11);
 flat(0xada79c,K.pave,-45.41,-.042,245.42,6.78,10.06);
 for(let f of [-1,1]){
  const x=-46.58+f*.72;
  box(0x39474b,K.metal,x,-.079,246.54,1.233,3.025,.261);
  box(0x63828a,K.lit,x,.789,246.379,1.058,1.72,.096);
  box(0x8a989c,K.lit,x,.789,246.687,1.058,1.72,.095);
  sign(f===1?'校车站':'体育馆',x,2.717,246.374,.95,.254,'n','#ffffff','lit');
  for(let j=0;j<5;j++)box(0x708182,K.frame,x+.131,.9+.225*j,246.31,.72-.084*(j%3),.031,.029);
  block(x,246.54,1.29,.351,.43);glow(x,246.43,4.82,3.13,.69)
 }
 for(let j=0;j<15;j++)flat(0xebeae0,K.plain,-60.12+j*.736,-.064,248.31,.35,3.71);
 for(let f of [-1,1]){
  const x=-54.99+f*2.64;
  for(let u of [-1,1])for(let v of [-1,1])stripe(s,x+.81*u,261.66,x,261.66+v*1.313,.105,-.062);
  for(let j=0;j<4;j++)flat(0xe4ca72,K.plain,-54.99,-.066,265.51+j*5.19,.114,2.34)
 }
 roadHump(s,-54.99,266.01,10.62,-.108);
 for(let j=0;j<5;j++){
  const z=216.13+j*17.784;
  for(let f of [-1,1])lamp(s,-54.99+f*6.19,z,-1.886*f,0,7.839)
 }
 for(let j=0;j<5;j++)tree(-39.3+8.78*j,261.3,11.12+.91*Math.sin(j),3.39);
 api.bin(DX(-43.06),DZ(247.1),-.034,2)
}

function courtStreet(s,api){
 const {pad,flat,post,tree,box,block,K,sign,group,glow}=s;
 group('南站至球场 · 民主楼树列和停车带');
 pad(-12.07,256.86,5.93,350.32);
 flat(0xa49e92,K.pave,-10.89,-.006,259.9,3.7,9.2);
 flat(0x7e8080,K.road,-7.29,-.031,309.443,6.09,88.28);
 flat(0xa49e92,K.pave,-10.89,-.006,309.17,2.986,91.24);
 flat(0xaaa69a,K.pave,4.678,-.018,305.63,2.419,90.88);
 // End the last parking run before the public passage through Minzhu.
 for(let j=0;j<3;j++)parking(s,api,-7.219,266.33+j*26.94,j===2?5:8,0,2.966,-.025,[3,j+5]);
 for(let j=0;j<10;j++){
  const z=267.28+j*8.632;
  tree(-10.988,z,11.29+1.77*Math.sin(j*.71),3.624);
  tree(4.899,z-1.521,10.98+1.53*Math.cos(j),3.284);
  if(j%2===0)lamp(s,-4.436,j===8?344.49:z+2.84,1.117,0,6.88);
  if(j%2===1)lamp(s,4.691,z-3.39,-1.169,0,6.22)
 }
 for(let j=0;j<4;j++)api.cycle(DX(-4.79-.069*j),DZ(262.66+j*.81),-.016,0,j===1);
 for(let x of [-2.27,0,2.27]){
  post(0x676d6b,K.metal,x,-.164,346.71,.242,.148,11);
  post(0x929b9f,K.metal,x,-.047,346.71,.115,.69,14);
  post(0xcf3021,K.frame,x,.478,346.71,.118,.121,12);
  post(0xeee1bc,K.metal,x,.603,346.71,.119,.043,12);
  block(x,346.71,.276,.276,.46);glow(x,346.71,1.37,1.37,.31)
 }
 // Continue the row to the east along the benches, leaving the walkway clear.
 for(let j=0;j<6;j++)lamp(s,j===5?74.81:9.36+j*13.89,347.85,0,.896,5.83);
 for(let i=0;i<4;i++)api.cycle(DX(8.213+i*.913),DZ(359.596),.018,3,i%3===1);
 group('馆南 · 通往东操场的路');
 for(let j=0;j<6;j++){
  const x=12.22+j*15.38;
  lamp(s,x,256.53,0,-1.232,6.713);
  if(j!==4)tree(x-.878,258.83,9.98+.42*j,3.02)
 }
 flat(0xb8b3aa,K.pave,49.07,-.036,239.719,79.55,7.747);
 for(let u of [14.17,30.8,54.19,71.34]){
  box(0x85837b,K.stone,u,-.152,242.23,8.11,.451,2.36);
  box(0x5b7447,K.hedge,u,.288,242.23,7.848,.593,2.131);
  block(u,242.23,8.147,2.43,.28)
 }
 for(let x of [40.56,42.65,47.24,49.66,51.84]){
  post(0x656d6b,K.metal,x,-.122,242.76,.102,.747,9);
  post(0xbcbdad,K.metal,x,.462,242.76,.112,.069,9);
  block(x,242.76,.206,.201,.4)
 }
 post(0x53645f,K.metal,36.86,-.17,244.88,.078,3.492,8);
 box(0x254941,K.frame,36.86,2.27,244.88,3.061,.64,.18);
 sign('← 校车站',36.86,2.596,244.993,2.58,.516,'s','#f4f1dd','strong');
 block(36.86,244.88,.17,.19,.29)
}
