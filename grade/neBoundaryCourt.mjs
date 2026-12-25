// The fourth walk shows the street-facing windows and ground floor
// guards. The return elevations are inferred. Keep the nearby rhythms
// and sill heights but use fewer openings on these gables.
import {DX,DZ} from './survey.mjs';
import {neGates} from './neBoundary.mjs';

const both=[-1,1],cream=0xcfc6b5,iron=0x414948,pipe=0x939a95;
function returns(s,x,north,south,side,top,floors,step,offsets){
 const {K,box,rod,quad}=s,mid=(south+north)/2,len=south-north;
 const beam=(c,k,z,y,v,w,h,d)=>box(c,k,x+side*v,y,z,d,h,w);
 function face(c,k,z,y,v,w,h){
  const a=z+side*w/2,b=z-side*w/2,u=x+side*v;
  quad(c,k,[u,y,a],[u,y,b],[u,y+h,b],[u,y+h,a])
 }
 beam(0x807971,K.granite,mid,-.235,.063,len,.803,.15);
 beam(cream,K.stone,mid,.554,.084,len+.018,.076,.181);
 beam(cream,K.stone,mid,top-.316,.061,len,.132,.148);
 for(const z of [north+.839,south-.942]){
  const a=x+side*.189;
  rod(pipe,K.metal,[a,.369,z],[a,top-.017,z],.078,.078,8);
  rod(pipe,K.metal,[a,.384,z],[a+side*.197,.172,z],.083,.089,8,true);
  for(let h=.94;h<top;h+=step*.5)beam(iron,K.frame,z,h,.147,.197,.062,.282);
  beam(0x69665f,K.stone,z,-.154,.306,.441,.223,.576);
  beam(0x424644,K.slat,z,.069,.374,.338,.03,.37)
 }
 for(let j=0;j<floors;j++){
  const y=j*step;
  if(j>0)beam(cream,K.stone,mid,y-.015,.017,len,.122,.099);
  for(const [i,offset] of offsets.entries()){
   const z=north+offset,w=i===0?1.48:1.91,h=step*.536;
   const on=(j===1&&i===1)||(j===3&&i===0);
   beam(cream,K.stone,z,y+.864,.047,w+.205,h+.184,.122);
   face(iron,K.frame,z,y+.899,.123,w+.104,h+.107);
   face(on?0xe3d9c4:0x566572,on?K.lit:K.window,z,y+.95,.136,w,h);
   beam(0xb4bab4,K.metal,z,y+.948,.157,.067,h,.054);
   beam(0xb4bab4,K.metal,z,y+.95+.72*h,.157,w,.056,.054);
   beam(cream,K.stone,z,y+.828,.15,w+.275,.121,.324);
   if(j===0){
    for(const t of [1.012,2.57])beam(pipe,K.metal,z,t,.23,w+.102,.033,.039);
    for(let k=-4;k<=4;k++)beam(iron,K.frame,z+k*w*.116,.951,.222,.024,1.777,.024)
   }
   if(j===0||j===floors-1||i!==1)continue;
   beam(0xbabbb4,K.metal,z+.556,y+.138,.248,1.117,.643,.468);
   face(0x666b68,K.slat,z+.556,y+.214,.497,.923,.495);
   for(const t of both)beam(iron,K.frame,z+.556+t*.399,y+.092,.254,.055,.073,.51)
  }
 }
}

function beds(api,s){
 const {K,box,block,post}=s;
 for(const [x,z,h,r,style] of [
  [-164.82,-204.86,8.23,2.67,0],[-168.7,-194.27,7.94,2.48,4],
  [-164.72,-188.61,9.87,3.14,1],[-146.16,-204.19,8.86,3.08,1],
  [-150.23,-195.81,7.39,2.21,4],[-144.64,-188.31,10.18,2.91,0],
  [-148.16,-179.01,8.11,2.94,0]
 ]){
  api.tree(DX(x),DZ(z),h,r,style);
  if(style!==4)post(0xd8d8c8,K.trunk,x,.037,z,.136,1.091,8,.113);
  box(0x969180,K.granite,x,-.178,z,2.757,.373,2.35);
  box(0x66533f,K.litter,x,.191,z,2.497,.041,2.082);
  block(x,z,2.757,2.35,.264)
 }
 for(const [x,z,L] of [[-162.98,-201,12.816],[-162.98,-188.1,8.205],
  [-151.6,-203.32,8.865],[-151.6,-187.4,10.593]]){
  box(0x85816f,K.granite,x,-.19,z,1.074,.312,L);
  box(0x566240,K.hedge,x,.089,z,.951,.426,L-.104);
  block(x,z,1.074,L,.131);
  const n=Math.ceil(L/.83);
  for(let j=0;j<n;j++){
   const u=z+(j+.5-n*.5)*(L-.931)/n;
   api.oval(j%3?0x576b43:0x647345,K.hedge,DX(x),.454+.04*Math.sin(j*3.22+x),
    DZ(u),.428,.235,.531,6,3,.13)
  }
 }
}

// The asphalt is at -0.121 above the local terrain. Covers and drainage
// slots sit flush with it. The two safety posts stay behind the kerbs.
function threshold(s){
 const {K,box,post,flat,block}=s;
 const {a,b}=neGates.find(g=>g.id==='water');
 for(const [j,[x,z]] of [a,b].entries()){
  const sign=j===0?-1:1,u=x-.215*sign,v=z+.451;
  post(iron,K.frame,u,-.162,v,.122,.883,10,.092);
  post(0xd6ac49,K.plain,u,.465,v,.108,.109,10,.104);
  post(0xcfcfc9,K.metal,u,.687,v,.102,.059,10,.066);
  block(u,v,.244,.244,.13);
  box(iron,K.frame,x,1.012,z-.187,.213,.39,.116);
  box(0x566361,K.metal,x,1.034,z-.249,.186,.34,.036);
  box(0x70b77d,K.light,x,1.292,z-.277,.141,.044,.021);
  box(0x27333a,K.frame,x,1.097,z-.277,.129,.137,.021);
  for(let k=0;k<4;k++)box(0xc5c7b7,K.metal,x,.566+k*.063,z-.172,.192,.026,.021)
 }
 for(const [x,z] of [[-159.917,-206.29],[-154.683,-202.61],[-164.73,-212.535]]){
  const cross=z<-210;
  flat(0x666964,K.frame,x,-.108,z,cross?.866:.462,cross?.462:.866);
  for(let j=-4;j<=4;j++){
   const t=.084*j;
   flat(0x222725,K.plain,x+(cross?t:0),-.101,z+(cross?0:t),cross?.048:.363,cross?.363:.048)
  }
 }
 const x=-161.28,z=-214.65;
 post(0x3a4041,K.frame,x,-.165,z,.389,.056,16);
 post(0x565955,K.frame,x,-.114,z,.338,.011,16);
 for(let i=-2;i<=2;i++)for(const j of both)
  flat(0x353834,K.frame,x+j*.128,-.098,z+i*.091,.188-.03*Math.abs(i),.024)
}

export function teachingYard(api,s){
 s.group('水院西侧 · 两翼山墙与雨水管');
 returns(s,-139.439,-208.442,-186.47,-1,20.14,5,3.923,[4.576,9.08,16.857]);
 returns(s,-172.496,-207.44,-187.012,1,21.38,6,3.493,[5.241,15.336]);
 returns(s,-134.417,-180.629,-153.759,-1,13.45,4,3.284,[5.184,10.538,21.04]);
 s.group('水院西侧 · 路口和绿化带');
 beds(api,s);
 threshold(s)
}
