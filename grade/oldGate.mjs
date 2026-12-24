// The historic entrance as seen looking south between the avenue trees.
// The road centre and gate pin stay fixed. Beam spans and roof pitch are
// estimates from the pedestrian side, not measured restoration drawings.
import {DX,DZ,SX,SZ} from './survey.mjs';
import {siteTools} from './siteTools.mjs';
import {lampPost} from './eastStreet.mjs';
const axis=SX(-279),cross=SZ(413);
const posts=[-10.26,-6.34,-2.21,2.21,6.34,10.26],sides=[-1,1];
const vermilion=0x98452c,jade=0x296657,indigo=0x32486b,gold=0xd6ae60,limestone=0xcabb9f;
function roof(s){
 const {K,box,quad,rod}=s;
 s.group('筒瓦与正脊');
 const cap=(x,t,f)=>[axis+x,6.725-1.934*t+.463*t*t+.158*(Math.abs(x)/11.24)**6*t,cross+f*t*3.47];
 // Taper the rake at either end of the tiled planes. End cuts share the
 // same eave curve as the rows of half-round caps.
 for(const f of sides){
  for(let j=0;j<5;j++){
   const a=j/5,b=(j+1)/5;
   for(let i=0;i<14;i++){
    const u=f*(i-7)*1.606,v=f*(i-6)*1.606;
    quad(j===4?0x938470:0x756a5b,K.stone,cap(u,a,f),cap(u,b,f),cap(v,b,f),cap(v,a,f))
   }
   for(let i=-48;i<=48;i++){
    const x=i*.233;
    rod(j>2?0xb5a48b:0x998c77,K.stone,cap(x,a,f),cap(x,b,f),.065,.069,5,j===4)
   }
  }
  for(let j=0;j<18;j++){
   const u=(j-9)*1.248,v=(j-8)*1.248,top=cap((u+v)*.5,1,f)[1];
   const z=cross+f*3.415;
   box(0x60574b,K.wood,axis+(u+v)*.5,top-.185,z,1.254,.179,.166);
   if(f===-1)box(0xffe7ae,K.light,axis+(u+v)*.5,top-.012,z-.093,1.211,.027,.048);
   box(0xb3a181,K.stone,axis+(u+v)*.5,top-.205,z,.995+.26,.051,.19)
  }
  const x=axis+f*11.186;
  for(let i=-5;i<5;i++){
   const at=j=>cap(f*11.186,Math.abs(j)/5,j<0?-1:1);
   const [a,b]=f>0?[at(i),at(i+1)]:[at(i+1),at(i)];
   quad(0xb5a68e,K.stone,[x,4.84,a[2]],a,b,[x,4.84,b[2]]);
   rod(0x93846e,K.stone,a,b,.141,.141,7)
  }
 }
 box(0x82745f,K.stone,axis,6.671,cross,22.572,.226,.243);
 box(0xab986d,K.stone,axis,6.881,cross,22.644,.093,.317);
 for(const f of sides){
  const x=axis+f*11.16;
  box(0x907e5f,K.stone,x,6.758,cross,.427,.316,.486);
  s.post(0xa89060,K.stone,x,7.068,cross,.165,.207,6,.109)
 }
}
// Painted beam faces, bands of brackets and shallow coffers can be read
// from inside the gate as well as from the footpath in front.
function beams(s){
 const {K,box,rod,quad}=s;
 s.group('彩枋与井字天花');
 box(0xc3b295,K.plaster,axis,4.808,cross,22.383,.314,6.829);
 for(let j=-5;j<=5;j++)box(j%2?jade:0x39716a,K.wood,axis,4.702,cross+j*.564,20.49,.191,.073);
 for(let j=-16;j<=16;j++)box(0x40706a,K.wood,axis+j*.633,4.721,cross,.081,.113,6.01);
 for(const f of sides){
  const z=cross+f*1.986;
  for(let j=1;j<posts.length;j++){
   const u=axis+(posts[j]+posts[j-1])*.5,w=posts[j]-posts[j-1];
   box(jade,K.wood,u,4.055,z,w-.188,.664,.411);
   const point=(d,h,o)=>[u+d*f,h,z+o*f];
   const face=(c,h,m,a,b,o)=>quad(c,K.plain,point(a,h,o),point(b,h,o),point(b,h+m,o),point(a,h+m,o));
   for(let k=0;k<2;k++){
    const y=4.102+k*.291;
    face(k?0x45666b:indigo,y,.266,-w*.45,w*.45,.213);
    for(const a of [0,.238])face(gold,y+a,.022,-w*.447,w*.447,.223);
    const mid=y+.132,L=w*.251;
    face(k?indigo:0x9d4a33,mid-.063,.126,-L,L,.23);
    for(const b of sides){
     const x=L*b;
     rod(gold,K.plain,point(x,mid-.087,.23),point(x+b*.128,mid,.23),.012);
     rod(gold,K.plain,point(x,mid+.087,.23),point(x+b*.128,mid,.23),.012);
     for(let i=0;i<3;i++){
      const a=b*(L+.246+i*.108);
      for(const t of sides)rod(i===1?jade:limestone,K.plain,point(a,mid+.088*t,.23),point(a+b*.093,mid,.23),.016,.016,4)
     }
     for(let i=0;i<3;i++){
      const a=b*(w*.436-.048*i);
      face(i===1?0x934e37:gold,y,.271,a-.012,a+.012,.246)
     }
    }
   }
  }
  for(const offset of posts){
   const x=axis+offset;
   for(let k=0;k<4;k++){
    const w=.48+.202*k;
    box(k%2?0xaf553a:0xb89059,K.wood,x,3.82+.085*k,z,w,.085,.371);
    box(k%2?jade:indigo,K.wood,x,4.577+.106*k,z+f*k*.164,.406,k?.112:.126,.327+k*.425)
   }
   box(0xe2caa2,K.stone,x,4.822,z+f*.279,.657,.204,.831);
   box(0x497168,K.wood,x,4.463,z+f*.855,.111,.223,1.169);
   box(0xefd699,K.plain,x,4.478,z+f*1.441,.084,.191,.04)
  }
 }
}
function columns(s,api){
 s.group('朱柱与山墙');
 const {K,box,post,block,glow}=s;
 for(const f of sides){
  const z=cross+f*1.987;
  for(const offset of posts){
   const x=axis+offset;
   post(0xa0917d,K.granite,x,-.164,z,.309,.342,14,.293);
   post(0xbeab8d,K.stone,x,.159,z,.282,.075,14);
   post(vermilion,K.wood,x,.202,z,.26,4.505,16,.224);
   post(0x893f27,K.wood,x,4.687,z,.282,.111,12);
   block(x,z,.517,.517,.49);
   const u=z+f*.426;
   post(0x504636,K.metal,x,.036,u,.117,.029,8);
   post(0xffe8bb,K.light,x,.064,u,.085,.017,8);
   glow(x,u,1.85,2.03,1.139);
   api.info.push([DX(x),.139,DZ(u),.372])
  }
  const x=axis+f*8.43;
  box(0xc8bca1,K.plaster,x,-.093,cross,3.689,4.189,3.623);
  box(0xb19675,K.stone,x,-.141,cross,3.715,.774,3.738);
  box(0x8a795d,K.frame,x,.585,cross,3.78,.106,3.824);
  for(const t of sides){
   const u=cross+1.952*t;
   box(0x69462e,K.wood,x,.844,u,2.662,2.327,.17);
   box(0x5d655f,K.window,x,.987,u+.086*t,2.379,2.054,.042);
   for(let i=-4;i<=4;i++)box(0x73452e,K.wood,x+i*.245,.973,u+.121*t,.044,2.067,.05);
   for(let i=-2;i<=2;i++)box(0x72412b,K.wood,x,1.976+i*.342,u+.126*t,2.436,.041,.048)
  }
  block(x,cross,3.719,4.014,.46)
 }
 for(const u of [-4.23,0,4.23]){
  post(0x946c46,K.metal,axis+u,4.554,cross,.317,.132,16);
  post(0xffedcb,K.light,axis+u,4.534,cross,.256,.042,16);
  glow(axis+u,cross,4.394,4.84,.916);
  api.info.push([DX(axis+u),4.498,DZ(cross),.778])
 }
}
function entrance(s){
 const {K,box,block,flat,pad}=s,z=cross+.23;
 s.group('门下通道与读卡台');
 flat(0xb9ab98,K.pave,axis,.035,cross,21.619,5.73);
 pad(axis-10.74,cross-2.846,axis+10.74,cross+2.846);
 flat(0xb7ab9c,K.pave,axis,.03,cross-3.95,4.51,3.122);
 flat(0xc6baa6,K.pave,axis,.027,cross+3.974,4.51,3.003);
 for(const f of sides){
  const v=cross+f*5.422;
  box(0x9b9286,K.stone,axis,-.156,v,4.506,.178,.171);
  for(let j=-3;j<=3;j++)box(0xe1b550,K.plain,axis+j*.638,-.109,v,.538,.124,.182);
  const x=axis+f*2.449;
  s.post(0x484a45,K.metal,x,-.151,v,.071,.827,8);
  s.post(0xfff2d7,K.light,x,.672,v,.077,.118,8);
  s.post(0x4e504c,K.metal,x,.774,v,.078,.161,8);
  s.block(x,v,.161,.161,.25);s.glow(x,v,2.341,2.131,.86)
 }
 const width=1.056;
 for(let i=0;i<=3;i++){
  const x=axis+(i-1.5)*width;
  box(0x474d4c,K.metal,x,.021,z,.219,.098,.893);
  box(0xb7b9b0,K.metal,x,.099,z,.158,.841,.75);
  box(0x5b6766,K.metal,x,.935,z,.163,.081,.815);
  box(0x45ac89,K.plain,x,.912,z-.383,.103,.061,.024);
  box(0x899695,K.metal,x,1.006,z-.18,.044,.198,.061);
  box(0x474f50,K.frame,x,1.176,z-.184,.151,.212,.124);
  box(0x94d1c1,K.plain,x,1.193,z-.249,.103,.149,.015);
  block(x,z,.213,.892,.24)
 }
 // The two side lanes are closed, the middle opening follows the mapped
 // footpath and has enough room for the navigation disc in either direction.
 for(const f of sides){
  const u=axis+width*f;
  box(0x769790,K.glass,u,.2,z,.91,.597,.041);
  box(0x398274,K.plain,u,.62,z-.03,.894,.087,.019);
  block(u,z,.959,.073,.033);
  const x=axis+4.103*f;
  box(0x9f9179,K.stone,x,-.138,z,4.813,.364,.335);
  for(const h of [.313,1.185,1.9])box(0x39433b,K.metal,x,h,z,4.825,.052,.063);
  for(let j=-11;j<=11;j++)box(0x425046,K.metal,x+.201*j,.171,z,.026,1.788,.03);
  block(x,z,4.75,.28,.21);
  box(0xd8d8cc,K.plain,axis+2.092*f,.085,z-.218,.851,.779,.094);
  s.sign('中国农业大学',axis+2.092*f,.476,z-.274,.708,.161,'n','#506e5e','serif')
 }
}
function railing(s,api){
 const {K,box,post,block,tree}=s;
 s.group('临街围栏与方灯');
 const z=cross+.22;
 for(const f of sides){
  const count=f<0?10:6,span=6.86;
  for(let j=0;j<=count;j++){
   const r=10.746+j*span,x=axis+f*r;
   box(0xb9ac97,K.stone,x,-.19,z,.51,1.963,.526);
   box(0xe5d5ba,K.stone,x,1.694,z,.628,.158,.679);
   box(0x766044,K.frame,x,1.841,z,.416,.072,.431);
   box(0xffedcc,K.light,x,1.881,z,.323,.297,.328);
   box(0x625842,K.frame,x,2.17,z,.392,.057,.391);
   s.glow(x,z,3.45,3.44,.647);
   if(j===count)continue;
   const u=x+f*span*.5;
   box(0xab9d87,K.stone,u,-.25,z,span,.514,.303);
   for(const y of [.303,1.308,1.523])box(0x3e463e,K.metal,u,y,z,span,.04,.071);
   for(let k=-14;k<=14;k++){
    const a=u+k*.21;
    box(0x3d453d,K.metal,a,.229,z,.026,1.431,.046);
    if(k%3===0)post(0x856132,K.metal,a,1.656,z,.05,.11,4,.004)
   }
   block(u,z,span,.514,.234);
   if(j%2===0){
    tree(u-.96,z-2.19,api.R(7,11.7),api.R(2.8,4.271),j%4?0:6);
    tree(u+2.07,z+3.9,api.R(8.1,11.45),api.R(3.23,4.01),0)
   }
   for(let k=-1;k<=1;k++)box(0x53673f,K.hedge,u+k*1.929,-.119,z-1.058,1.89,api.R(.491,.724),1.351)
  }
  for(let j=0;j<18;j++){
   const u=axis+f*(3.84+j*5.267),v=cross+api.R(7.113,11.93);
   tree(u,v,api.R(8.71,14.91),api.R(3.128,4.34),j%5?6:1)
  }
 }
}
function avenue(s,api){
 const {K,box,flat,pad,tree}=s;
 s.group('白杨与透水砖步道');
 for(const f of sides){
  const x=axis+f*5.611;
  pad(x-1.784,386.46,x+1.784,421.526);
  flat(0xb7a993,K.pave,x,.016,403.59,3.581,34.438);
  for(const a of sides){
   const v=x+a*1.754;
   box(0xbdaf9d,K.stone,v,-.206,399.12,.089,.224,25.56)
  }
  for(let j=0;j<8;j++){
   const v=389.17+j*2.906;
   for(let k=0;k<14;k++)flat(0x9b6554,K.plain,x-1.552+.233*k,.025,v+k*.098,.235,.173)
  }
  for(let j=0;j<6;j++){
   const v=389.43+j*4.063,u=x-f*1.086;
   tree(u,v,api.R(13.63,16.28),api.R(3.42,4.073),6);
   s.post(0xd6d0bd,K.stone,u,-.029,v,.279,1.191,10,.255);
   box(0x6f6048,K.plain,u,-.058,v,1.066,.091,1.091);
   if(j%2===0)lampPost(s,x+f*1.138,v+2.529,-f*1.314,0,4.84)
  }
  const u=x-f*.409;
  tree(u,421.18,13.73,3.91,6);
  s.post(0xe0d5be,K.stone,u,-.171,421.18,.257,1.231,10,.223);
  for(const z of [397.44,404.14]){
   const x=axis+f*10.371;
   tree(x,z,api.R(8.1,11.73),api.R(2.54,3.241),1)
  }
 }
}
export function oldGate(api,layout){
 const s=siteTools(api,layout,'老校门');
 roof(s);
 beams(s);
 columns(s,api);
 entrance(s);
 railing(s,api);
 avenue(s,api)
}
