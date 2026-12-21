// Seen across the south road of the library square (11, 13, 17).
// The east utility rooms and the open cooling compound have separate footprints.
export function serviceCourt(tools,shrub,snow){
 const {box,block,face,flat,tube,mark,tree,panel,K,group}=tools;
 const {plain,metal,glass,frame,plaster,zinc,granite}=K;
 const grey=0x716d69,cap=0x878a88,iron=0x343a40,steel=0xa6aaa8;
 const north=77.74,edge=32.82,end=83.99;
 group('12 附馆/北停车场 · 灰墙、窄高窗与金属压顶');
 function wing(l,n,r,s,h){
  const x=(l+r)/2,z=(n+s)/2;
  box(grey,plaster,x,-.138,z,r-l,h+.138,s-n);
  box(iron,frame,x,-.1,z,r-l+.084,.36,s-n+.072);
  box(0x5c6062,metal,x,h-.027,z,r-l+.21,.273,s-n+.255);
  const count=Math.ceil((r-l)/1.372);
  for(let i=0;i<count;i++){
   const w=(r-l)/count;
   box(i%2?cap:0x84858a,metal,l+w*(i+.5),h-.131,n-.112,w-.016,.4,.142)
  }
  block(x,z,r-l,s-n,1.14,.772);mark(l,n,r,s)
 }
 // The parapet is on the lower service wing. Set the ridge back behind
 // the flat roof so the daylit gable rises above it in the street view.
 wing(edge,north,end,85.944,4.88);
 wing(83.99,72.39,105.196,79.133,5.975);
 for(let j=0;j<13;j++){
  const x=34.66+j*3.664;
  if(j===3||j===4)continue;
  for(const s of [-1,1]){
   const X=x+s*.773;
   box(iron,frame,X,.006,north-.088,1.349,2.961,.178);
   for(let k=0;k<3;k++)panel(0x424947,k===1?K.blind:glass,X,.11+k*.716,north-.184,1.207,.659,'n');
   for(let k=0;k<10;k++)box(0x3b4042,plain,X,2.3+k*.063,north-.201,1.228,.034,.063)
  }
 }
 for(let i=0;i<9;i++){
  const x=44.04+i*.864;
  box(iron,frame,x,.18,north-.206,.871,2.911,.419);
  panel(0x46525c,glass,x,.25,north-.428,.811,2.746,'n')
 }
 box(0x67686a,plaster,47.562,-.058,north-.732,7.984,1.164,.182);
 for(const y of [.18,.96,1.196])box(steel,metal,47.61,y,north-.726,8.021,.041,.2);
 for(let i=0;i<=32;i++)box(steel,metal,43.591+i*.251,.655,north-.841,.025,.517,.034);
 block(47.61,north-.487,8.13,1.037,.412);
 for(let i=0;i<6;i++){
  const x=52.911+i*1.159;
  box(0x69696e,metal,x,-.052,north-.372,1.011,.106,.728);
  box(steel,metal,x,.041,north-.362,.936,.738,.553);
  panel(0x808080,K.fan,x,.068,north-.649,.911,.681,'n')
 }
 for(let j=0;j<4;j++){
  const x=85.86+j*4.53;
  box(iron,frame,x,2.806,72.294,4.36,2.937,.27);
  for(let i=0;i<6;i++){
   panel(0x697575,glass,x+(i-2.5)*.707,2.965,72.132,.667,2.609,'n')
  }
  for(const y of [3.226,5.069])box(0x898d8c,metal,x,y,72.083,4.317,.057,.056)
 }
 // North lights, fascia, and raised standing seams all follow the roof planes.
 group('12 附馆/库房山墙、折面金属屋脊与高窗');
 for(let j=0;j<5;j++){
  const a=72.4+1.323*j,b=a+1.323;
  const point=(x,z,y)=>[x,y-1.35-.015*j,z];
  for(const s of [-1,1]){
   const x=94.6+10.97*s;
   face(0x7a8792,zinc,point(x,a,7.46),point(94.6,a,9.114),point(94.6,b,9.366),point(x,b,7.69));
   face(0x4d6373,glass,point(x,b,7.69),point(94.6,b,9.366),point(94.6,b,8.812),point(x,b,7.17));
   tube(steel,metal,point(x,a,7.47),point(94.6,a,9.148),.042)
  }
 }
 for(let j=0;j<5;j++){
  const z=72.997+j*1.358;
  panel(0x39545c,glass,105.223,3.853,z,1.29,2.008,'e');
  box(0x555250,frame,105.217,-.066,z+.641,.227,6.02,.116)
 }
 // The lean-to and opaque side wall turn the corner behind the notice.
 // Its shaded opening faces the cooling yard at the end of the parking row.
 box(0x827e79,plaster,103.67,-.055,70.65,3.05,3.598,3.57);
 box(0x575859,metal,103.46,3.532,70.27,3.63,.134,4.765);
 box(0x323335,plain,103.38,.035,68.84,2.38,2.758,.106);
 for(let i=0;i<18;i++)box(0x65605a,plain,103.38,.164+i*.143,68.779,2.31,.118,.035);
 for(const x of [102.07,104.83])box(iron,metal,x,0,68.06,.104,3.552,.102);
 block(103.67,70.65,3.05,3.57,.742);mark(102.145,68.865,105.195,72.435);
 // The long ridge, standing seams and the clerestory behind each fold
 // are separate surfaces. They remain visible from above and from the east.
 const west=32.64,east=84.88,mid=(west+east)/2,front=86.381,rear=119.65;
 const ridge=x=>8.055-2.285*Math.abs(x-mid)/(mid-west);
 box(grey,plaster,mid,-.127,(front+rear-.516)*.5,east-west,5.597,rear-front+.516);
 block(mid,(front+rear-.516)*.5,east-west,rear-front+.516,1.411);
 mark(west,front-.516,east,rear);
 for(let i=0;i<48;i++){
  const l=west+i*(east-west)/48,r=west+(i+1)*(east-west)/48;
  const wall=(x,t)=>[x,4.768+(ridge(x)-4.768)*t,front-.516*Math.min(1,t/.66)];
  for(let [a,b] of [[0,.66],[.66,1]]){
   face(0x8995a0,zinc,wall(r,a),wall(l,a),wall(l,b),wall(r,b));
   tube(0x6c7a86,metal,wall(l,a),wall(l,b),.018,.018,4)
  }
  tube(steel,metal,wall(l,1),wall(r,1),.052);
  face(grey,metal,[l,5.42,rear],[r,5.42,rear],[r,ridge(r),rear],[l,ridge(l),rear])
 }
 for(let i=0;i<10;i++){
  const z=front-.516+(rear-front+.516)*i/10,Z=front-.516+(rear-front+.516)*(i+1)/10;
  const p=(x,t,h=0)=>[x,ridge(x)+.435*t+h,z+(Z-z)*t];
  for(const [l,r] of [[west,mid],[mid,east]]){
   face(0x88929a,zinc,p(l,1),p(r,1),p(r,0),p(l,0));
   face(0x425466,glass,p(l,1,-.467),p(r,1,-.467),p(r,1),p(l,1));
   tube(0xabb4bb,metal,p(l,1),p(r,1),.064);
   for(let q=0;q<15;q++){
    const x=l+(r-l)*q/15;
    tube(0x606e79,metal,p(x,0),p(x,1),.021,.021,4);
    tube(steel,metal,p(x,1,-.459),p(x,1),.029,.029,4)
   }
  }
  face(grey,metal,[east,5.417,Z],[east,5.417,z],p(east,0),p(east,1));
  tube(cap,metal,p(east,0),p(east,1),.064)
 }
 group('12 附馆/冷却塔 · 框架、轴流风机、水管法兰');
 const x0=81.97,x1=101.756,z0=66.063,z1=71.964;
 block((x0+x1)/2,(z0+z1)/2,x1-x0,z1-z0,.968);
 mark(x0,z0,x1,z1);
 for(let j=0;j<3;j++){
  const x=85.68+j*5.932,z=69.21;
  box(0x555f63,metal,x,.131,z,5.761,.295,3.721);
  for(const s of [-1,1])for(const t of [-1,1])box(0x888f90,metal,x+s*2.579,.247,z+t*1.472,.172,.782,.152);
  box(0x151b1c,plain,x,.759,z,5.668,3.788,3.596);
  for(let k=0;k<32;k++)box(0x292d2e,plain,x,.925+.11*k,z-1.832,5.624,.042,.124);
  for(let k=0;k<=5;k++)box(k%5?0x61686b:0x9faaa7,plain,x+(k-2.5)*1.145,.775,z-1.929,.084,3.729,.143);
  for(const y of [.697,4.281,4.558])box(0x898e8e,plain,x,y,z,5.846,.171,3.995);
  for(const side of [-1,1]){
   box(0x999c91,plaster,x+side*2.858,.778,z,.134,3.644,3.815);
   for(let k=0;k<6;k++)box(0x939a9c,metal,x+side*2.946,.845,z+(k-2.5)*.629,.054,3.514,.047)
  }
  // Open discharge shroud. Even a top-down flight sees individual blades.
  const ring=(k,r,y)=>[x+Math.cos(k*Math.PI/18)*r,y,z+Math.sin(k*Math.PI/18)*r];
  for(let k=0;k<36;k++){
   face(0xc5c7c6,metal,ring(k,1.368,4.699),ring(k+1,1.368,4.699),ring(k+1,1.47,6.032),ring(k,1.47,6.032));
   for(let h of [4.876,5.274,5.663,6.018]){
    const r=1.389+(h-4.79)*.077;
    tube(0xa8acad,metal,ring(k,r,h),ring(k+1,r,h),.019,.019,4)
   }
   if(k%4===0)tube(0x8f9595,metal,ring(k,1.385,4.687),ring(k,1.492,6.03),.028);
   if(k%6===0)face(0x777c7a,metal,ring(k,.196,4.971),ring(k+2,1.32,4.841),ring(k+3,1.32,5.047),ring(k+2,.196,5.045))
  }
  tube(0x343940,frame,[x,4.72,z],[x,4.782,z],1.357,1.357,32,true);
  tube(0x5a6568,metal,[x,4.782,z],[x,5.132,z],.254,.198,12,true);
  const P=[x+2.44,5.15,z-1.528];
  tube(0x978d78,metal,[x-2.82,5.15,P[2]],P,.134,.134,12,true);
  tube(0xa89d83,metal,P,[P[0],4.661,P[2]],.139);
  tube(0x6f675a,metal,[P[0],4.829,P[2]],[P[0],4.889,P[2]],.209,.209,12,true)
 }
 for(let y of [.47,1.211])tube(0x949795,metal,[82.5,y,66.815],[101.29,y,66.815],.141,.141,10,true);
 group('12 附馆/围栏、应急通道与禁停牌');
 function fence(x,z,X,Z){
  const count=Math.ceil(Math.hypot(X-x,Z-z)/.131);
  for(let i=0;i<=count;i++){
   const a=x+(X-x)*i/count,b=z+(Z-z)*i/count,d=i%15===0?.073:.027;
   box(0x444a4f,plain,a,-.073,b,d,1.831,d)
  }
  for(const h of [.174,.785,1.691])box(0x4c5559,plain,(x+X)/2,h,(z+Z)/2,Math.abs(X-x)+.06,.064,Math.abs(Z-z)+.06)
 }
 fence(x0,z0,x1,z0);fence(x1,z0,x1,z1);fence(x0,z0,x0,z1);
 for(let i=0;i<10;i++)shrub(82.48+i*2.014,-.069,66.645,1.989);
 for(let i=0;i<5;i++)shrub(102.09,-.07,66.331+i*1.211,1.7);
 // The corner is lower than the condenser tops. Leave the blue emergency
 // notice in front of the shrubs with an unobstructed sightline.
 let seed=8141;
 const pick=()=>((seed=Math.imul(1664525,seed)+1013904223)>>>0)/4294967296;
 for(let i=0;i<22;i++)shrub(101.11+.103*i,.126,66.187+.196*Math.cos(i*3.41),.867+.53*Math.sin(i*.84)**2,pick);
 postNotice();
 function postNotice(){
  box(0x737778,metal,105.123,-.101,67.465,.079,2.637,.078);
  panel(0x0e4060,K.emergency,105.123,.853,67.408,.681,1.667,'n');
  block(105.123,67.465,.184,.181,.27)
 }
 box(0x938e83,granite,92.721,-.15,68.947,21.349,.266,6.885);
 flat(0x665746,K.litter,92.721,.117,68.947,21.17,6.688);
 group('23 冬季/冷却塔边残雪');
 for(let i=0;i<26;i++)snow(82.46+i*.741,.122,66.623+.51*Math.sin(i*5),1.94,.94);
 for(let i=0;i<16;i++)snow(102.674+.18*Math.sin(i*1.36),.122,66.321+i*.332,.925,1.143);
 group('15 交通/附馆停车场 · 车位划线');
 for(let i=0;i<6;i++){
  const z=66.595+i*1.255;
  for(let s of [-1,1]){
   const x=s>0?105.74:109.74;
   face(0xcaa574,K.paint,[x,-.109,z],[x+4*s,-.109,z+2.96],[x+4*s,-.109,z+3.081],[x,-.109,z+.121])
  }
 }
 for(let i=0;i<3;i++)tree(20.135+i*10.72,66.375,9.712+i*.7,3.028+i*.413,0);
 for(let j=0;j<23;j++){
  const x=15.783+2.793*j;
  flat(0xcac8bd,plain,x,-.053,70.245,.121,5.798);
  flat(0xcac8bd,plain,x+1.39,-.054,67.38,2.792,.117);
 }
}
