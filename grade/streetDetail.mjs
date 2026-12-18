// December street elevations. Exposed faces get individual aluminium windows,
// drip edges, service grilles and steps. All positions belong to the site mesh.
export function streetDetail(api){
 const {box,flat,face,front,tube,post,oval,hoop,block,halo,sign,tree,group,pick,tone,R,rnd,K,info,blender,map,plants,sedan,cycle,bin,lawn,bench,planter}=api;
 const {plain,stone,glass,frame,pave,strip,brick,hedge,grass,metal,light,window,road,slat,wood,lit,lantern,tile,worn,plaster,ac,perforated,snow}=K;
 const {sin,cos,PI,abs}=Math,sides=[-1,1],pale=0xe7e3d8,slab=0xcfc4ac,grey=0x747471,steel=0xb7b5ab,blue=0x405460,ink=0x283138,rail=0x555755;
 const wall=(x,z,dir=0)=>{
  const P=(u,y,v)=>dir===1?[x+v,y,z-u]:dir===-1?[x-v,y,z+u]:[x+u,y,z+v];
  const b=(c,k,u,y,v,w,h,d)=>box(c,k,...P(u,y,v),dir?d:w,h,dir?w:d);
  const f=(c,k,u,y,v,w,h)=>face(c,k,P(u-w/2,y,v),P(u+w/2,y,v),P(u+w/2,y+h,v),P(u-w/2,y+h,v));
  const win=(u,y,v,w,h,n,s=0)=>{
   b(ink,frame,u,y,v,w+.098,h+.093,.093);
   f(0xdadbd2,plain,u,y+.021,v+.053,w+.015,h+.049);
   const W=(w-.062)/n;
   for(let i=0;i<n;i++){
    const X=u+(i+.5-n*.5)*W;
    let c=tone(blue,.902+.173*cos(1.721*i+y*1.23+u*4.16));
    f(c,window,X,y+.072,v+.061,W-.046,h-.064);
    if(s===2&&i%3===2){
     for(let j=0;j<5;j++)f(steel,metal,X,y+.12+j*.076,v+.078,W-.06,.016)
    }
   }
   if(s!==1)b(0xd2d4ce,metal,u,y+h*.708,v+.079,w,.042,.036);
   b(0xbcbdb6,metal,u,y-.038,v+.058,w+.16,.057,.168)
  };
  const hvac=(u,y,v,pattern=false)=>{
   b(0xe3e2d9,metal,u,y,v+.206,.908,.624,.435);
   f(pattern?0xd5d5cf:0x373947,pattern?perforated:ac,u-.059,y+.031,v+.433,pattern?.84:.575,.557);
   for(let a of sides)b(0x5b5b57,metal,u+a*.31,y-.069,v+.203,.049,.072,.47);
  };
  return {P,b,f,win,hvac}
 };
 // Two-storey terminal building and the sunken garage in the west-side pan.
 group('20 北街/附楼、管线与车库入口');
 {
  const x=-26.46,z=-146.12,{b,win,hvac}=wall(x,z);
  b(0xcebea3,plain,0,-.236,-5.524,20.37,8.447,11.04);
  for(let j=0;j<10;j++)for(let i=0;i<13;i++)
   b(tone(0xd5c5a8,.958+.057*sin(i*9.46+j*6.72)),stone,(i-6)*1.563,.821*j,.013,1.557,.814,.072);
  b(0xb9b0a2,metal,0,8.18,-5.491,20.55,.147,11.262);
  for(let u of [-3.86,-.48,1.514,5.561,7.216])win(u,4.929,.13,1.414,1.882,2,1);
  for(let u of [-3.901,5.533]){
   b(0xa69076,stone,u,-.021,.136,2.026,2.97,.125);
   b(0x40474a,frame,u,.012,.229,1.632,2.8,.143);
   b(0x4e595c,metal,u,.057,.305,1.49,2.261,.041);
   b(0x68594a,metal,u,2.837,.45,2.219,.143,.853);
   b(0x362f29,metal,u-1.434,1.905,.134,.683,.381,.028);
   b(steel,metal,u+.615,.936,.381,.031,.313,.122)
  }
  for(let u of [-.508,1.493]){
   b(pale,stone,u,1.857,.135,1.526,.701,.076);
   for(let j=0;j<3;j++)b(ink,slat,u,1.942+j*.172,.192,1.354,.106,.041)
  }
  hvac(8.484,1.271,.189);hvac(9.595,1.271,.189);
  for(let u of [-7,2,7.5])post(0x8b8882,metal,x+u,8.20,z-5.64,.14,.721,10);
  block(x,z-5.525,20.37,11.05,1.76);
  map.push([x,z-5.525,20.37,11.05,3]);
 }
 residential(api,wall);
 gymCourt(api);
}

// Pattern of enclosed balconies, cream split piers and stepped red service shafts.
function residential(api,wall){
 const {group,box,face,flat,front,post,tone,K}=api;
 const {plain,plaster,window,stone,frame,metal}=K;
 for(const [x,z,n,h] of [[-43.5,-216.98,12,19],[-130.3,-226.278,21,18]]){
  group('22 北门/家属区南立面 · '+(x< -40?'西':'东'));
  let {b,f,win}=wall(x,z);
  const w=(n===12?49.6:86.8)/n;
  for(let i=0;i<n;i++){
   const u=(i-(n-1)*.5)*w;
   let A=(i%4===0||i%4===3),v=A?.797:.21,h0=3.1*h+(i%7===2||i%7===3?2.653:i%5<2?1.052:.34);
   const color=A?0xdfd5c3:0xa04934;
   b(color,plain,u,.021,v*.5,w-.018,h0,v);
   for(let j=0;j<h;j++){
    let y=.121+3.1*j;
    if(A){
     b(0xe2daca,stone,u,y+.068,v+.18,w+.114,.329,.441);
     win(u,y+.583,v+.24,w-.189,2.401,4);
     f(0x818990,window,u,y+.492,v+.315,w-.199,.49);
     b(0xece8dc,plain,u,y+.96,v+.337,w-.165,.061,.038)
    }else{
     f(0xeadfce,plain,u,y+.33,v+.041,w-.236,2.373);
     for(let a of [-1,1]){
      f(tone(0x4d585e,.591+.347*Math.cos(i*37+j*5.25+a*3.3)),window,u+a*.855,y+.418,v+.056,1.57,2.159);
      f(0xf2f1e9,plain,u+a*.911,y+.414,v+.066,.054,2.169)
     }
     b(0xcdbfb4,metal,u,y+.293,v+.13,w-.14,.089,.323);
     if(i%4===1){
      b(0xe2dfd5,plain,u+.49*w,y+.247,v+.289,1.154,2.507,.572);
      for(let t=0;t<2;t++)f(0x605f60,K.ac,u+.49*w,y+.414+t*1.063,v+.612,.937,.968)
     }
    }
    if(j===h-1)b(0xe1d5c1,stone,u,y+2.97,v+.246,w+.02,.615,.573)
   }
   b(0xded8c8,stone,u,h0,v-.92,w+.041,.211,3.236);
   b(0x545052,frame,u,h0+.96,v+.22,w,.061,.066);
   for(let q of [-1,0,1])b(0x5f5855,metal,u+q*w*.49,h0+.118,v+.22,.043,.876,.057)
  }
 }
}
function gymCourt(api){
 const {blender}=api;
 const {group,box,face,front,flat,post,sign,tube,block,halo,tree,bench,cycle,tone,K}=api;
 const {glass,plain,window,frame,metal,stone,wood,road,lantern,pave,slat,lit}=K;
 // East-side bus parking and the glazed wall above the underground approach.
 group('15 交通/东侧下沉通道');
 for(const s of [-1,1]){
   const x=72.66+s*1.391;
   box(0xc3b49c,stone,x,.013,-53.902,.238,1.091,9.163);
   box(0x7f7364,metal,x,1.104,-53.902,.265,.083,9.171);
   for(let j=0;j<8;j++){
    const z=-49.86-j*1.137;
    box(0x687e7d,glass,x,1.183,z,.043,1.059,1.117);
    post(0x8e9792,metal,x,1.161,z+.564,.027,1.121,7)
   }
   box(0x8f9492,metal,x,2.253,-53.902,.054,.065,9.205)
 }
 for(let j=0;j<22;j++){
   const arc=(t,z)=>[72.66+1.562*Math.cos(t*Math.PI/22),1.124+1.549*Math.sin(t*Math.PI/22),z];
   face(j%2?0x969484:0x868676,slat,arc(j,-51.33),arc(j,-49.347),arc(j+1,-49.347),arc(j+1,-51.33));
   tube(0xb0b1ac,metal,arc(j,-49.34),arc(j+1,-49.34),.037,.037,6,false)
 }
 block(72.664,-53.96,3.211,9.426);
 group('12 体育馆/北侧折线肋板、台阶与门厅');
 const steel=0xd5d5cb,dark=0x435155;
 // Deep return at top of each rib. Narrow slots stay glazed between fields.
 // One continuous folded skin per field in real time. Preserve measured pitch,
  // end caps and soffit depths. The material integrates the true rib duty cycle.
  // The white study keeps all discrete ribs for fabrication scale inspection.
  let run=null;
  const fields=[];
  for(let i=0;i<208;i++){
  let x=8.21+i*.33;
  if(Math.abs(x-17.09)<1.37||Math.abs(x-33.67)<1.68||Math.abs(x-56.032)<1.497)continue;
  const y=x<14||x>25.93&&x<32?-.032:6.376;
  const sheet=(a,b,u,v,w,h,D)=>{
   let p=[a,u,v],q=[b,u,v],r=[b,w,h],s=[a,w,h],p2=[a,u,v+D],q2=[b,u,v+D],r2=[b,w,h+D],s2=[a,w,h+D];
   face(steel,blender?metal:K.gymNorth,q,p,s,r);face(0xc1c3bc,metal,p,p2,s2,s);
   face(0xb7bbb4,metal,q2,q,r,r2);face(0x9a9b98,frame,s,s2,r2,r);
  };
  if(!blender){
   if(!run||Math.abs(run.r+.089-x)>.001||run.y!==y){run={l:x,r:x+.241,y,sheet};fields.push(run)}
   else run.r=x+.241;
   continue
  }
  sheet(x,x+.241,y,64.098,12.605,64.098,.477);
  sheet(x,x+.241,12.605,64.098,14.784,62.408,.512);
  sheet(x,x+.241,14.784,62.408,17.751,62.408,.525)
 }
 for(const {l,r,y,sheet} of fields){
   sheet(l,r,y,64.098,12.605,64.098,.477);
   sheet(l,r,12.605,64.098,14.784,62.408,.512);
   sheet(l,r,14.784,62.408,17.751,62.408,.525);
   if(y>0)box(0x777d7b,metal,(l+r)*.5,y-.021,64.339,r-l,.021,.48);
 }
 for(let [a,b] of [[8.137,15.59],[18.57,32],[35.49,54.416],[57.56,76.81]]){
   box(0x838788,frame,(a+b)/2,14.404,63.628,b-a,3.362,1.467)
 }
 box(0xbcbdb3,metal,42.489,17.741,63.614,69.318,.228,2.637);
 if(blender)for(let j=0;j<18;j++)box(0x686d6b,slat,42.482,17.971+j*.071,63.77,69.193,.044,.536);
 else box(0x686d6b,K.gymGrille,42.482,17.971,63.77,69.193,1.251,.536);
 box(0x384349,frame,28.62,-.041,62.885,7.42,3.597,3.46);
 box(0xd2d1c5,stone,28.62,3.481,62.756,7.61,.434,3.962);
 box(0x868e8c,metal,28.62,4.945,60.94,7.611,.051,.053);
 for(let j=0;j<=38;j++)box(0x909893,metal,24.82+j*.199,3.867,60.918,.022,1.11,.053);
 for(let j=-2;j<=2;j++){
  const x=28.62+j*1.112;
  box(0x909496,metal,x,.019,61.128,1.1,2.866,.113);
  box(0x334958,glass,x,.127,61.051,.968,2.639,.078);
  box(0xc2beba,metal,x+.412,.861,60.977,.041,.826,.057)
 }
 block(28.646,62.879,7.412,3.537);
 for(let i=0;i<25;i++){
   let x=8.36+i*2.782;
   box(0xcc9024,plain,x,-.017,53.622,2.772,.144,.224);
   if(i%4===2)continue;
   post(0xcac7bc,stone,x,-.025,54.173,.151,.506,12,.13);
   post(0xa39e93,metal,x,.301,54.173,.146,.032,12);
   block(x,54.187,.33,.336,.42)
 }
 for(const x of [11.14,36.83,66.66]){
   const z=54.245;
   post(0xd2d1c6,metal,x,.031,z,.107,8.722,10,.054);
   tube(0xc7c7be,metal,[x,8.69,z],[x+1.89,9.63,z-1.7],.045);
   box(0x424748,frame,x+1.891,9.597,z-1.703,.516,.123,.377);
   for(const s of [-1,1]){
    const u=x+s*.408;
    box(0x902935,plain,u,3.164,z,.78,2.491,.055);
    for(let j=0;j<14;j++)box(tone(0xd8a397,.77+.21*Math.sin(.231*j)),plain,u,3.302+j*.135,z-.034,.749,.137,.024)
   }
 }
}
