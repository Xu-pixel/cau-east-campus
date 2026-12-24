// Film 3 follows the shop fronts north, with the stairs crossing the frame
// in front of the signs. The opposite shop windows belong to westBuildings.
// Keep all geometry and the walking model on the same metric setting out.
import {DX,DZ} from './survey.mjs';
import {siteTools} from './siteTools.mjs';
import {lamp} from './lanes.mjs';
import {wheelRack} from './teachingDetails.mjs';
import {avenueCorner} from './avenueCorner.mjs';
import {avenueBridge,avenueStairs,avenuePins} from './outerAvenuePlan.mjs';

const sides=[-1,1],iron=0x465055,steel=0x899293,concrete=0xbcb8ab;
const median=-527,ink=0x2f373d,warm=0xffe0ac,red=0x943d32;
const {east,west,z:axis,deck,floor,half,stairHalf:radius,steps,tread,rise,landing,south}=avenueBridge;

// A rectangular folded plate or stringer inclined along Z. Use the edges
// of the steelwork for the silhouette and the soffit visible from below.
function plate(s,c,k,x,w,v,end,h,top,t){
 const l=x-w/2,r=x+w/2;
 if(v>end){[v,end]=[end,v];[h,top]=[top,h]}
 const A=[l,h,v],B=[r,h,v],C=[r,top,end],D=[l,top,end];
 const a=[l,h-t,v],b=[r,h-t,v],d=[l,top-t,end],e=[r,top-t,end];
 s.quad(c,k,A,D,C,B);s.quad(c,k,a,b,e,d);
 s.quad(c,k,a,d,D,A);s.quad(c,k,e,b,B,C);
 s.quad(c,k,b,a,A,B);s.quad(c,k,d,e,C,D)
}

// Square pickets, paired string rails and a warm galvanised handrail. The
// low edge guards also mask the exposed ends of the individual stair treads.
function parapet(s,x,v,u,w,h,y=h){
 const {box,rod,K}=s;
 const dx=u-x,dz=w-v,len=Math.hypot(dx,dz);
 const at=(t,a)=>[x+t*dx,h+(y-h)*t+a,v+t*dz];
 const edge=(c,t,b,d)=>{
  if(dx)box(c,K.metal,(x+u)/2,h+t-b,v,len,b,d);
  else plate(s,c,K.metal,x,d,v,w,h+t,y+t,b)
 };
 edge(0x747771,.094,.171,.092);
 edge(0xa5a18c,.196,.049,.055);
 edge(0x958c74,1.105,.045,.055);
 rod(0xc1b394,K.metal,at(0,1.163),at(1,1.163),.046,.046,8,true);
 const spans=Math.ceil(len/1.62),m=spans*Math.ceil(len/spans/.169);
 for(let j=0;j<m;j++){
  const [a,b,d]=at(j/m,.091),post=j%(m/spans)===0;
  // Cold-rolled square sections, heavier at the panel junctions.
  const r=post?.074:.031;
  box(post?0x77786c:0xaca588,K.metal,a,b,d,r,1.04,r)
 }
}

function pier(s,x,v,h,major=false){
 const {box,block,K}=s;
 const w=major?1.23:.82,d=major?1.36:.81;
 box(0x878b87,K.stone,x,-.11,v,w+.36,.34,d+.31);
 box(0xa9aba4,K.stone,x,.222,v,w,h-.622,d);
 box(0x939894,K.stone,x,h-.421,v,w+.19,.263,d+.128);
 box(0x777e80,K.metal,x,h-.158,v,2.54,.158,d+.15);
 for(const f of sides)box(0x4a5253,K.frame,x+.757*f,h-.024,v,.469,.082,.438);
 block(x,v,w+.36,d+.31,.58)
}
function stairs(s,t){
 const {x,foot,dir}=t,{box,block,flat,K,group}=s;
 const pos=d=>foot-dir*d,run=steps*tread;
 group((x===east?'东':'西')+(dir>0?'南':'北')+'梯 · 三段梯跑与休息台');
 for(let j=0;j<3;j++){
  const d=j*(run+landing),a=pos(d),b=pos(d+run),y=floor+j*steps*rise,H=y+steps*rise;
  plate(s,0x747d81,K.metal,x,2*radius-.139,a,b,y,H,.184);
  for(let i=0;i<steps;i++){
   const z=pos(d+(i+.5)*tread),h=y+(i+1)*rise;
   box(0x8a8f8a,K.stone,x,h-rise-.018,z,2*radius-.154,rise+.018,tread);
   flat(0xb6b6ac,K.worn,x,h+.002,z,2*radius-.161,tread-.01);
   flat(i===0||i===steps-1?0xd4b258:0x646965,K.metal,x,h+.005,z+dir*(tread/2-.043),2*radius-.19,.042);
   if(i%2===1)box(0x626a6c,K.metal,x,h-rise*1.5-.217,z,2*radius-.237,.069,.065)
  }
  if(j<2)box(0x898e89,K.stone,x,H-.296,pos(d+run+landing/2),2*radius-.068,.296,landing);
  for(const f of sides){
   const u=x+f*(radius-.068);
   plate(s,0x858783,K.metal,u,.133,a,b,y+.102,H+.102,.453);
   plate(s,0x676e6c,K.metal,u,.181,a,b,y-.31,H-.31,.042);
   parapet(s,u,a,u,b,y,H);
   if(j<2){
    box(0x858783,K.metal,u,H-.352,b-dir*landing/2,.133,.454,landing);
    parapet(s,u,b,u,b-dir*landing,H)
   }
   if(!j){
    box(0x80837a,K.metal,u,.038,a+dir*.133,.092,1.132,.087);
    box(0xb8ae97,K.metal,u,y+1.108,a+dir*.089,.099,.094,.251)
   }
  }
 }
 // Close the low headroom below the first run and a half. A small gap at
 // the first riser lets a ground visitor step up before reaching the block.
 const reach=7.24;
 block(x,pos((.41+reach)/2),2*radius,reach-.41,.22);
 const H=floor+steps*rise+(reach-run-landing)*rise/tread-.349;
 for(const side of sides){
  const u=x+side*(radius-.186);
  for(let j=1;j<=27;j++){
   const d=j*reach/27,h=floor+rise*Math.min(d,run)/tread+rise*Math.max(0,d-run-landing)/tread-.26;
   if(h>.12)box(0x727975,K.metal,u,floor,pos(d),.036,h-floor,.035)
  }
  box(0x6c726f,K.metal,u,.081,pos(reach/2),.074,.076,reach)
 }
 for(let i=-6;i<=6;i++)box(0x989d97,K.metal,x+i*.20,floor,pos(reach),.038,H,.038);
 box(0x888c82,K.metal,x,H-.208,pos(reach),2*radius-.29,.184,.072);
 pier(s,x,pos(2*run+1.5*landing),floor+2*steps*rise-.306);
 // Flush warning tiles mark the landing without blocking the entrance.
 for(const n of [-1,1])for(let j=0;j<10;j++)
  flat(0xc6ab65,K.stone,x+(j-4.5)*.261,.049,foot+dir*(.481+.134*n),.251,.25)
}

function bridge(s){
 const {box,flat,K,group}=s,X=(east+west)/2,L=east-west-2*radius;
 group('过街天桥 · 钢箱梁、落墩与西门净空');
 // Outer ends carry the paired stairs. A longer landing over the main
 // entrance spans the existing break in the street railing.
 for(const x of [east,west]){
  const f=x===east?1:-1,a=axis-half,b=x===east?south:axis+half,v=(a+b)/2;
  box(0x969d99,K.metal,x,deck-.529,v,2*radius,.471,b-a);
  box(0xa8a99f,K.stone,x,deck-.058,v,2*radius,.058,b-a);
  pier(s,x,axis,deck-.529,true);
  parapet(s,x+f*(radius-.068),a,x+f*(radius-.068),b,deck);
  if(x===east){
   pier(s,x,south+.14,deck-.529);
   parapet(s,x-radius+.068,axis+half,x-radius+.068,b,deck)
  }
  for(const side of sides)
   box(0x5e686c,K.metal,x+side*.842,deck-.652,v,.354,.135,b-a)
 }
 box(0x828d91,K.metal,X,deck-.519,axis,L,.456,2*half);
 box(0xaaa99e,K.stone,X,deck-.063,axis,L,.063,2*half);
 // The stairs are asymmetric about the road. Put the intermediate pier
 // on the median instead of dropping it into the inside traffic lane.
 pier(s,median,axis,deck-.633,true);
 for(const f of sides){
  const v=axis+f*(half-.061);
  parapet(s,west+radius-.068,v,east-radius+.068,v,deck);
  box(0xb3aa91,K.metal,X,deck-.464,v+.066*f,L,.387,.079);
  box(0x666e70,K.metal,X,deck-.689,axis+1.03*f,L,.178,.61);
  box(0x424b4e,K.frame,X,deck-.711,axis+1.03*f,L,.039,.669)
 }
 for(let i=0;i<=14;i++){
  const u=X+(i-7)*L/14;
  box(0x727c7e,K.metal,u,deck-.639,axis,.096,.132,3.49);
  flat(0x848680,K.metal,u,deck+.004,axis,.025,3.47)
 }
 for(const t of avenueStairs)stairs(s,t)
}

// The outer wall leaves the lane inside the campus clear, including the
// entrances to the family housing. Store depth and bay count are estimates.
const face=-500.36,back=-493.71;
function mass(s,api,layout,a,b,h,paint,k){
 const {box,block}=s;
 const x=(face+back)/2,v=(a+b)/2,w=back-face,d=b-a;
 box(paint,k,x,-.31,v,w,h+.31,d);
 layout.buildings.push([DX(face),DZ(a),DX(back),DZ(b),3]);
 const l=DX(face),r=DX(back),n=DZ(a),f=DZ(b);
 api.map.push([(l+r)/2,(n+f)/2,r-l,f-n,0,h,false,paint]);
 block(x,v,w,d,.67);
 block(face-.294,v,.59,d,.12)
}

// Rectangular panels normal to the street. Positive direction faces the
// campus. Projecting mullions and sills are modelled separately.
function panel(s,c,k,x,y,z,w,h,dir=-1){
 const a=z+dir*w/2,b=z-dir*w/2;
 s.quad(c,k,[x,y,a],[x,y,b],[x,y+h,b],[x,y+h,a])
}
function upperWindows(s,a,b,levels,bays,paint,front){
 const {box,K}=s,v=(a+b)/2,w=(b-a-.48)/bays;
 const x=front?face:back,f=front?-1:1;
 for(let j=0;j<levels;j++){
  const h=4.94+3.05*j;
  box(0xb7ac99,K.stone,x+.044*f,h+1.853,v,.099,.126,b-a);
  for(let i=0;i<bays;i++){
   const z=a+.24+(i+.5)*w,u=Math.min(w*.61,2.132);
   const seed=(i*19+j*41+Math.round(b))%23,on=Math.abs(seed)<2;
   panel(s,0xd8d2c2,K.stone,x+.019*f,h-.067,z,u+.146,1.881,f);
   panel(s,on?0xbba883:0x384950,on?K.lit:K.glass,x+.037*f,h,z,u,1.74,f);
   panel(s,0x8c9594,K.metal,x+.052*f,h+1.246,z,u,.046,f);
   panel(s,0x9ea69f,K.metal,x+.059*f,h,z,.049,1.74,f);
   if((i+j)%5===0)panel(s,0x807b70,K.blind,x+.045*f,h+.632,z+f*u*.248,u*.482,1.091,f);
   if(!front)continue;
   box(0xb8b7ad,K.stone,x-.071,h-.126,z,.228,.102,u+.201);
   if((i+2*j)%6===1){
    const u=z+w*.365;
    box(0xb5b3a5,K.metal,x-.216,h-.187,u,.454,.528,.809);
    panel(s,0x596160,K.ac,x-.449,h-.135,u,.69,.425)
   }
   if(!j&&i%5===0)box(paint,K.stone,x-.068,4.111,z-w*.455,.174,levels*3.05,.247)
  }
 }
}
function blockRow(s,api,layout,a,b,n,paint,levels=2){
 const {box,K,group}=s,z=(a+b)/2,w=b-a,h=4.21+3.05*levels;
 group('科贸楼 · '+(a<0?'北段':'南段')+'临街楼面');
 mass(s,api,layout,a,b,h,paint,K.brick);
 for(const y of [4.024,h-.163])box(0xc4bdab,K.stone,(face+back)/2,y,z,back-face+.373,.196,w+.051);
 box(0x756f64,K.zinc,(face+back)/2,h+.034,z,back-face+.471,.119,w+.18);
 for(const side of sides){
  const x=side===1?back:face;
  box(0x928675,K.stone,x,h+.134,z,.184,.405,w);
  box(0xafa590,K.metal,x,h+.517,z,.276,.061,w);
  box(0x81796c,K.metal,x+.096*side,.042,a+.296,.091,h-.187,.115)
 }
 upperWindows(s,a,b,levels,n,paint,true);
 upperWindows(s,a,b,levels,n,paint,false);
 // Plain rear service elevation facing the existing campus road.
 box(0x958f83,K.stone,back+.036,-.184,z,.113,.865,w);
 for(let i=0;i<n;i++){
  const v=a+(i+.5)*w/n;
  if(i%6===2){
   panel(s,0x475457,K.frame,back+.057,.093,v,1.806,2.772,1);
   box(0xc0b3a1,K.stone,back+.357,2.925,v,.811,.12,2.273);
   for(const f of sides)panel(s,0x637479,K.glass,back+.076,1.177,v+.433*f,.719,1.47,1)
  }else{
   panel(s,0xb9b2a3,K.stone,back+.044,.989,v,2.035,2.019,1);
   panel(s,0x3a4e57,K.window,back+.063,1.067,v,1.91,1.864,1)
  }
 }
}

const boards=[0x455253,0x783d33,0xa59071,0x554848,0x3e4b51,0x965d48,0x435860,0x947d69];
function shop(s,a,b,style=0,kind=''){
 const {box,sign,glow,K,rod}=s,x=face,z=(a+b)/2,w=b-a;
 const wine=kind==='酒美汇',bread=kind==='味多美',feature=!!kind;
 const board=wine?0xb91f2a:bread?0xbc3022:boards[style%boards.length];
 const frame=feature?0x78675a:0x454b4b;
 const n=Math.max(3,Math.round((w-2.32)/1.408)),door=wine?n-2:bread?1:Math.floor(n/2);
 const pitch=(w-2.28)/n,entrance=a+.203+door*pitch+.941;
 box(0x675c53,K.frame,x-.052,.037,z,.146,3.126,w-.013);
 box(0xaca99d,K.stone,x-.102,.043,z,.258,.161,w-.036);
 for(const f of sides)box(0xb3a690,K.stone,x-.147,.051,z+f*(w-.201)/2,.301,3.109,.182);
 for(let i=0;i<n;i++){
  const v=a+.203+pitch*(i+.5)+(i>=door?1.874:0);
  const on=feature||(style+i*5)%7===0||style===1;
  const c=wine?0xb99d76:bread?0xd6be91:on?0xb6afa0:0x40555c;
  panel(s,c,on?K.lit:K.glass,x-.144,.226,v,pitch-.044,2.779);
  box(frame,K.metal,x-.184,.193,v-pitch/2,.081,2.872,.061);
  if(feature){
   // Narrow, shallow display shelves in the shop windows, visible at
   // pedestrian height. Vary the stock independently of the site RNG.
   for(let j=0;j<(wine?3:2);j++){
    const h=.612+j*(wine?.545:.652);
    box(0x805942,K.wood,x-.226,h,v,.179,.063,pitch-.086);
    const m=wine?6:4;
    for(let k=0;k<m;k++){
     const t=v+((k+.5)/m-.5)*(pitch-.146),seed=i*13+j*3+k;
     const paint=wine?[0x634737,0x923c36,0x50563c,0x9c6940][seed%4]:[0xc58d51,0x997451,0xdfb475][seed%3];
     const H=wine?.237+.037*(seed%3):.153+.022*(seed%3);
     box(paint,wine?K.glass:K.plain,x-.232,h+.06,t,.101,H,wine?.087:.202);
     if(wine){
      box(0xa07950,K.metal,x-.232,h+.057+H,t,.046,.081,.041);
      panel(s,0xddc5a0,K.plain,x-.289,h+.127,t,.084,.092)
     }
    }
   }
   box(0xd7d4bf,K.metal,x-.311,.221,v,.041,.287,pitch-.04)
  }
 }
 for(const f of sides){
  const v=entrance+f*.462;
  box(0x827664,K.metal,x-.191,.056,v,.124,2.992,.924);
  panel(s,feature?0x988871:0x3e5154,feature?K.lit:K.glass,x-.261,.202,v,.829,2.471);
  if(feature){
   const t=entrance+.114*f;
   rod(0xe1c795,K.metal,[x-.346,.816,t],[x-.346,1.676,t],.022,.022,6);
   for(const y of [.83,1.668])box(0xc3ae95,K.metal,x-.303,y,t,.111,.042,.043)
  }
 }
 box(frame,K.metal,x-.223,2.505,z,.103,.063,w-.305);
 // The atlas LED is a preprinted campus marquee. Shop lettering and
 // stop names need an unprinted substrate for their own glyphs.
 box(board,K.plain,x-.278,3.029,z,.538,.961,w-.044);
 box(0x696359,K.metal,x-.321,3.993,z,.673,.063,w-.033);
 box(0x665b52,K.metal,x-.302,2.966,z,.665,.063,w-.059);
 box(warm,K.light,x-.543,2.917,z,.109,.047,w-.39);
 if(feature){
  // Keep the two parts of the wine-store sign centred as one line.
  // Its name sits over the north window, clear of the stair handrail.
  if(wine)sign(kind,x-.566,3.622,z-1.59,3.335,.642,'w','#fff2cc','lit');
  else sign(kind,x-.566,3.531,z,3.672,.769,'w','#fff2cc','lit');
  if(wine){
   sign('学清路农大西门店',x-.567,3.49,z+1.607,2.641,.286,'w','#ffe381');
   for(const f of sides)box(0xe5b470,K.metal,x-.562,3.074+f*.023,z,.022,.031,w-.105)
  }
  if(bread)for(const side of sides){
   const u=z+side*3.17;
   for(let j=-1;j<=1;j++)box(0xf5ba42,K.plain,x-.566,3.458+j*.153,u,.024,.091,1.902-.186*Math.abs(j));
   for(const f of sides)rod(0xf5ba42,K.plain,[x-.568,3.501,u-side*1.214],[x-.568,3.50+f*.192,u-side*.904],.046,.046,5)
  }
 }
 if(feature||style%4===0)glow(x-1.28,z,4.3,w,.542)
}

function shops(s,api,layout){
 // The existing two-storey west gate and its glazed side rooms are kept
 // intact between 110.69 and 133.51. Film 3 puts the bakery to the south
 // and the wine store under the north stair. Unclear fascias stay blank.
 const rows=[
  [-214.81,-195.43,5,0x97725e,1],[-160.3,-94.82,17,0x97664e],
  [-94.82,-23.43,18,0xa06c59],[-22.82,38.34,16,0x996754],
  [38.34,86.03,12,0x966453],[86.03,110.68,6,0x97614a],
  [133.52,179.04,12,0x94614e],[183.55,197.11,4,0xb39576,1]
 ];
 let i=0;
 for(const [a,b,n,c,l] of rows){
  blockRow(s,api,layout,a+.101,b-.101,n,c,l);
  const widths=a===86.03?[86.03,96.09,99.97,110.68]:
   a===133.52?[133.52,139.66,150.155,157.72,164.61,171.34,179.04]:null;
  const count=widths?widths.length-1:Math.max(2,Math.round((b-a)/9.13));
  for(let j=0;j<count;j++){
   const start=widths?widths[j]:a+j*(b-a)/count,end=widths?widths[j+1]:a+(j+1)*(b-a)/count;
   shop(s,start,end,(i++*7+3)%8,start===99.97?'酒美汇':start===139.66?'味多美':'')
  }
 }
 const {sign,box,K}=s;
 // A wayfinding plaque on the existing lintel, entirely above the
 // opening. The ground passage and its survey outline remain unchanged.
 s.group('西门 · 门楣指示');
 box(0x6b6254,K.metal,-500.561,4.61,122.1,.124,.977,3.122);
 box(0x423f39,K.plain,-500.627,4.651,122.1,.029,.894,3.028);
 sign('西 门',-500.659,5.089,122.1,1.922,.698,'w','#f3d7a2','serif');
 for(const z of [-108.6,76.52]){
  box(0x744937,K.wood,face-.243,4.33,z,.531,2.657,.734);
  for(const [i,g] of [...'科贸楼'].entries())sign(g,face-.533,6.525-i*.829,z,.567,.674,'w','#f8e6be','serif')
 }
}

function paving(s){
 const {flat,pad,box,K,group}=s;
 group('学清路 · 两岸人行道与分车岛',false);
 // Follow the baked road atlas. The two gate approaches are left open at
 // pavement level, and the old short walks from both portals stay usable.
 const pave=(l,n,r,b,c)=>{
  flat(c,K.pave,(l+r)/2,floor,(n+b)/2,r-l,b-n);pad(l,n,r,b)
 };
 pave(-510.46,-281.58,-500.57,312.7,0xaaa49b);
 pave(-543.85,94.12,-538.57,139.86,0xa6a298);
 for(const [a,b] of [[-281.58,-181.27],[-171.05,117.92],[126.18,312.7]]){
  const v=(a+b)/2,d=b-a;
  box(0xb4afa5,K.stone,-510.415,-.131,v,.201,.192,d);
  flat(0x797c77,K.strip,-510.018,.051,v,.547,d);
  flat(0xbba374,K.tile,-507.27,.054,v,.427,d);
  for(const t of [-1,0,1])flat(0xc7ae7f,K.paint,-507.27+t*.121,.058,v,.05,d);
  flat(0x887f74,K.tile,-501.74,.052,v,.244,d)
 }
 box(0xbab39e,K.stone,-538.622,-.141,116.98,.243,.207,45.76);
 for(const [a,b] of [[-281.53,-181.27],[-171.05,117.92],[126.18,312.7]]){
  for(let t=a;t<b;t+=8.95){
   const d=Math.min(8.95,b-t),v=t+d/2;
   box(0xaaa897,K.stone,median,-.145,v,1.913,.285,d-.018);
   const stop=t<axis&&t+d>axis-1?axis-1:t+d;
   if(stop>t+.08)box(0x6e7040,K.hedge,median,.128,(t+stop)/2,1.563,.366,stop-t-.054);
   for(const f of sides)box(0xb6b39f,K.stone,median+f*.859,.115,v,.154,.11,d-.021)
  }
 }
 for(const f of sides){
  for(const [a,b] of [[-282,-181.27],[-171.05,117.91],[126.19,313]]){
   const d=b-a,v=(b+a)/2;
   flat(0xd7b365,K.paint,median+f*1.135,-.056,v,.142,d);
   flat(0xddd9ce,K.paint,median+f*12.022,-.056,v,.149,d);
   for(let t=a+1;t<b-2.7;t+=7.54)for(const off of [4.737,8.37])
    flat(0xe1dcd1,K.paint,median+f*off,-.051,t+1.352,.156,2.704)
  }
 }
}

export function outerAvenue(api,layout){
 const s=siteTools(api,layout,'学清路');
 paving(s);bridge(s);shops(s,api,layout);
 dispensary(s,api,layout);busShelter(s);streetEdges(s);
 avenueCorner(s,api,layout);
 for(const [name,[x,z],[u,v]] of avenuePins)
  layout.pins.push([name,DX(x),DZ(z),DX(u),DZ(v),1])
}

// The corner shop has two projecting tile eaves, a red post-and-beam
// frontage and a circular gold medallion in the footage, unlike the row.
function dispensary(s,api,layout){
 const {box,group,rod,quad,block,sign,glow,K}=s;
 const a=-241.56,b=-218.27,z=(a+b)/2,w=b-a,x=face;
 const lacquer=0x87362c,brass=0xc19757,slate=0x505153;
 group('同仁堂 · 街角双檐与灯笼');
 mass(s,api,layout,a,b,6.17,0x96755f,K.stone);
 box(0x675655,K.stone,x-.134,-.189,z,.359,.792,w);
 box(0x7d2922,K.wood,x-.22,3.833,z,.556,2.317,w+.181);
 for(const height of [3.601,6.058]){
  const out=height<5?1.48:1.112;
  const edge=x-out;
  box(0x51332a,K.wood,x-out/2,height-.308,z,out,.238,w+.884);
  box(brass,K.metal,edge,height-.288,z,.162,.107,w+.924);
  box(0xffdf98,K.light,edge-.08,height-.195,z,.092,.057,w+.952);
  quad(slate,K.zinc,[edge,height-.078,a-.393],[edge,height-.078,b+.393],
   [x+.22,height+.303,b+.267],[x+.22,height+.303,a-.267]);
  for(let j=0;j<89;j++){
   const v=z+(j-44)*(w+.781)/88;
   rod(0x666052,K.metal,[edge,height-.069,v],[x+.221,height+.296,v],.052,.052,5);
   box(0xba955f,K.metal,edge-.017,height-.133,v,.143,.07,.093)
  }
 }
 for(const f of sides){
  box(brass,K.metal,x-.515,4.859+f*.865,z,.044,.046,w-.103);
  box(0x6d3529,K.wood,(x+back)/2,3.777,z+f*(w/2+.057),back-x,.347,.255);
  box(0xffcf88,K.light,(x+back)/2,5.974,z+f*(w/2+.099),back-x,.057,.126)
 }
 for(const [j,g] of [...'北京同仁堂'].entries())
  sign(g,x-.548,4.903,z+(j-2)*3.094,1.26,1.269,'w','#f7c78e','lit');
 const u=z-9.637;
 rod(0xc49448,K.metal,[x-.484,4.914,u],[x-.622,4.914,u],.721,.721,24,true);
 rod(0x7b2d23,K.wood,[x-.614,4.914,u],[x-.638,4.914,u],.59,.59,24,true);
 sign('同',x-.661,4.919,u,.814,.823,'w','#f6c36c','serif');
 const count=7,d=(w-.68)/count;
 for(let i=0;i<count;i++){
  const v=z+(i-3)*d,entry=i===3;
  box(0x683c2a,K.wood,x-.311,.095,v,.181,3.124,d-.015);
  for(const f of sides){
   const p=v+f*d*.245;
   panel(s,entry?0x9a7951:0xc0a26d,K.lit,x-.413,entry?.202:.606,p,d*.464,entry?2.764:2.356);
   if(!entry){
    panel(s,i%2?0x944a34:0xc49366,K.plain,x-.429,.762,p,d*.389,1.418);
    for(let j=-1;j<=1;j++)
     panel(s,0xd7c59d,K.plain,x-.443,.962,p+j*.309,.269,.571+.184*(j+1))
   }else box(brass,K.metal,x-.511,.972,v+f*.121,.108,.764,.055)
  }
  box(0xfbd39c,K.light,x-1.13,3.214,v,.188,.098,1.58);
  if(i===0||i===2||i===4||i===6){
   const X=x-1.05;
   rod(brass,K.metal,[X,2.778,v],[X,3.241,v],.017,.017,5);
   s.post(red,K.lantern,X,2.411,v,.159,.184,12,.341);
   s.post(0xc54b2e,K.lantern,X,2.595,v,.341,.065,12,.342);
   s.post(red,K.lantern,X,2.66,v,.342,.174,12,.159);
   s.post(brass,K.metal,X,2.375,v,.148,.055,10);
   box(0xbe4431,K.fabric,X,2.194,v,.042,.201,.041)
  }
 }
 for(let j=0;j<=count;j++){
  const v=a+.34+j*d;
  s.post(lacquer,K.wood,x-.984,.158,v,.132,3.132,10);
  s.post(0x8b8274,K.stone,x-.984,.014,v,.207,.381,9,.161);
  s.post(brass,K.metal,x-.984,2.904,v,.16,.109,10);
  block(x-.984,v,.404,.404,.199)
 }
 glow(x-1.673,z,6.297,w,.69)
}

// The video shows an illuminated pair of poster cases, a separate pole
// and a wheat relief on the wall behind. Route numbers are unreadable.
function busShelter(s){
 const {box,group,quad,sign,block,glow,rod,K}=s;
 const x=-508.76,z=208.1;
 group('公交站 · 银灰雨棚与双面灯箱');
 for(const f of sides){
  const v=z+f*3.407;
  for(const d of sides){
   const t=v+d*2.349;
   box(0x9ca4a6,K.metal,x,.035,t,.21,2.928,.19);
   box(0x656d6d,K.metal,x,.012,t,.291,.381,.308);
   box(0x818b8d,K.metal,x-.331,2.674,t,1.813,.139,.166);
   rod(0xc4c6be,K.metal,[x,2.004,t],[x-.847,2.749,t],.051,.051,6)
  }
  box(0x52595a,K.metal,x,.529,v,.169,1.778,4.584);
  box(0x91999a,K.metal,x-.28,2.798,v,2.111,.177,5.746);
  box(0xc2c3ba,K.zinc,x-.28,2.947,v,2.178,.066,5.771);
  box(0xeeebd9,K.light,x-.948,2.721,v,.113,.071,4.808);
  for(const dir of sides){
   const p=x+dir*.104;
   panel(s,0xd9d4bc,K.lit,p,.628,v,4.374,1.589,dir);
   for(let j=0;j<4;j++){
    const t=v-1.592+j*1.016;
    panel(s,j===1?0x809896:0x87a2ab,K.plain,p+dir*.0121,.778,t,.873,.22+.129*(j%3),dir)
   }
   sign('学清路',p+dir*.026,1.659,v,1.758,.411,dir===1?'e':'w','#35565d')
  }
  block(x,v,.285,4.906,.357);glow(x-.408,v,4.623,5.78,.528);
  box(0x797d73,K.metal,x-.437,.469,v,.456,.101,2.927);
  for(const d of sides)box(0x636967,K.metal,x-.427,.038,v+d*1.107,.113,.444,.115);
  block(x-.448,v,.488,2.937,.155)
 }
 const t=z-7.875;
 box(0x464e4e,K.metal,x,.047,t,.217,3.261,1.008);
 for(const d of sides){
  panel(s,0xe6e0ce,K.lit,x+d*.131,.261,t,.916,2.317,d);
  panel(s,0xa33129,K.plain,x+d*.137,2.642,t,.905,.481,d);
  sign('公交',x+d*.153,2.894,t,.635,.293,d===1?'e':'w','#ffead0');
  for(let j=0;j<9;j++)panel(s,j%3?0x527483:0xa7543a,K.plain,x+d*.156,.362+j*.239,t,.751,.047,d)
 }
 block(x,t,.248,1.045,.271);
 group('公交站 · 麦穗装饰墙');
 const u=face-.103;
 box(0xb9aa8d,K.stone,u+.136,-.261,z,.41,4.544,20.57);
 box(0xd7c9ac,K.stone,u+.131,4.246,z,.587,.149,20.871);
 block(u,z,.417,20.584,.434);
 for(let j=-3;j<=3;j++){
  const v=z+j*2.506,h=1.621+(j%2===0?0:.731);
  box(0xe6d9b7,K.stone,u-.152,.328,v,.041,h,.093);
  for(let i=0;i<5;i++)for(const d of sides){
   const y=.816+i*(h-.38)/4,at=(k,r)=>[u-.201,y+r,v+k*d];
   const p=[at(.041,.014),at(.193,.29),at(.692,.548),at(.56,.227)];
   if(d===1)p.reverse();
   quad(i%2?0xddc99e:0xb89156,K.stone,...p)
  }
 }
}

function corner(s){
 const {group,box,flat,sign,block,rod,post,K}=s;
 const x=-508.793,z=-277.19;
 group('石板房南路 · 路牌、灯杆与斑马线');
 post(0x9d9f95,K.metal,x,.037,z,.073,3.909,9);
 box(0xd9dfc9,K.metal,x,3.072,z+.914,.128,.698,2.659);
 box(0x316155,K.plain,x-.057,3.113,z+.914,.06,.601,2.583);
 sign('石板房南路',x-.103,3.422,z+.914,2.287,.387,'w','#e5ede3');
 box(0x316155,K.plain,x+.057,3.113,z+.914,.06,.601,2.583);
 sign('石板房南路',x+.103,3.422,z+.914,2.287,.387,'e','#e5ede3');
 box(0xe0dfd2,K.metal,x+1.13,2.412,z,2.726,.704,.122);
 box(0x356353,K.plain,x+1.13,2.468,z+.052,2.654,.587,.069);
 sign('学 清 路',x+1.13,2.759,z+.115,2.168,.383,'s','#eaf3e4');
 block(x,z,.193,.193,.219);
 const X=-510.162,t=-280.35;
 post(0x888d89,K.metal,X,.018,t,.127,6.361,8,.072);
 block(X,t,.252,.254,.24);
 rod(0xa2a9a5,K.metal,[X,5.932,t],[X-8.807,5.932,t],.091,.058,8);
 rod(0x717979,K.metal,[X,4.827,t],[X-2.786,5.932,t],.048,.048,6);
 for(const i of [0,1]){
  const u=X-5.179-i*3.062;
  box(ink,K.frame,u,5.357,t+.136,1.18,.491,.292);
  for(let j=-1;j<=1;j++){
   rod(j===-1?0xc64b36:0x455052,j===-1?K.lantern:K.metal,[u+j*.351,5.607,t+.27],[u+j*.351,5.607,t+.337],.126,.126,12,true);
   box(iron,K.metal,u+j*.351,5.761,t+.389,.293,.042,.206)
  }
 }
 box(ink,K.metal,X,2.274,t+.139,.512,.823,.247);
 for(const f of sides)rod(f===1?0xc64231:0x2e4c44,f===1?K.lantern:K.metal,[X,2.689+f*.19,t+.251],[X,2.689+f*.19,t+.317],.124,.124,10,true);
 for(let i=0;i<24;i++)flat(0xd8d4c5,K.paint,-510.93-i*1.114,-.051,-284.612,.457,3.818);
 flat(0xe8e3d1,K.paint,-518.051,-.044,-281.865,14.962,.23)
}

function streetEdges(s){
 const {flat,box,group,block,K}=s;
 corner(s);
 group('学清路 · 行道树、铸铁树池与挑臂灯杆');
 let i=0;
 for(const v of [-273.43,-262.13,-251.18,-244.99,-214.7,-199.43,-186.36,-163.87,
   -151.19,-137.41,-124.01,-110.46,-99.25,-86.03,-71.98,-56.44,-41.44,-28.32,
   -14.29,1.93,17.03,32.29,46.76,61.62,76.97,90.07,100.313,137.59,153.76,165.48,
   179.12,193.38,218.27,231.55,245.62,259.69,273.51,287.68,301.99]){
  const x=-509.137+.153*(i%3);
  s.tree(x,v,9.67+(i*7%11)*.458,2.896+(i*3%7)*.164,6);
  flat(0x565b50,K.plain,x,.063,v,1.315,1.344);
  for(const d of sides){
   box(0x9e9886,K.stone,x+d*.712,.031,v,.088,.077,1.521);
   box(0xbab2a1,K.stone,x,.031,v+d*.704,1.329,.077,.093);
   for(let t=-3;t<=3;t++)flat(0x7b7c6e,K.metal,x+d*.437,.069,v+t*.175,.411,.058)
  }
  i++
 }
 for(const v of [-266.99,-235.63,-205.28,-168.47,-144.74,-118.19,-81.01,-48.01,-20.69,9.85,
   38.57,69.26,97.635,147.42,182.49,215.311,249.88,279.56,308.46])lamp(s,-509.925,v,-2.714,0,8.473);
 for(const v of [96.99,136.892])lamp(s,-539.209,v,2.551,0,8.117);
 group('街角 · 矮墙栏杆与停车位');
 for(const [a,b] of [[-281.41,-241.62],[-218.26,-214.82],[218.55,312.14]]){
  const x=-500.72,d=b-a,z=(a+b)/2;
  box(0x9f9581,K.stone,x,-.223,z,.401,.847,d);
  box(0xc5ba9f,K.stone,x,.614,z,.51,.109,d);
  block(x,z,.41,d,.265);
  for(const h of [.839,2.397])box(0x4f6050,K.metal,x,h,z,.061,.069,d);
  const count=Math.ceil(d/.226);
  for(let j=0;j<count;j++){
   const v=a+j*d/count;
   if(j%11===0)box(0x536354,K.metal,x,.718,v,.113,1.914,.109);
   else{
    panel(s,0x526650,K.metal,x-.028,.716,v,.042,1.851);
    panel(s,0x404e43,K.metal,x+.029,.716,v,.042,1.851,1)
   }
  }
 }
 // Rotate the existing rack in site coordinates, avoiding any change to
 // the old vehicle-free campus or to its pseudo-random sequence.
 const turned={K,
  box:(c,k,v,h,u,w,t,d)=>box(c,k,u,h,v,d,t,w),
  block:(v,u,w,d,a)=>block(u,v,d,w,a),
  rod:(c,k,[v,y,u],[b,h,a],...args)=>s.rod(c,k,[u,y,v],[a,h,b],...args)};
 for(const [v,n] of [[-265.38,8],[-251.216,6],[-146.62,7],[-119.641,6],[82.252,6],[157.828,7],[235.78,6]]){
  const x=-502.042,w=n*.604+.396;
  wheelRack(turned,v,x,n);
  for(const f of sides){
   flat(0xddd9c7,K.paint,x-.65+f*1.138,.058,v,.07,w);
   flat(0xddd9c7,K.paint,x-.65,.058,v+f*w*.5,2.332,.07)
  }
 }
}
