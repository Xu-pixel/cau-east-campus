import {junction} from './marketCollege.mjs';
import {siteTools} from './siteTools.mjs';
import {service,residence,stalls,workshop,curb,callColumn} from './marketPlan.mjs';
import {shops} from './marketShops.mjs';
import {studentHouse,podium} from './marketHousing.mjs';
import {verge,lampPost,cover,drain,hedge} from './eastStreet.mjs';

export function market(api,layout){
 const s=siteTools(api,layout,'商业街');
 paving(s);
 junction(s,api);
 shops(s,api);
 studentHouse(s);
 podium(s);
 callPoint(s);
 furniture(s,api)
}

function paving(s){
 const {pad,flat,group,K}=s;
 group('树下街口、横巷与公寓前场');
 const strip=(c,k,l,n,r,b,h=curb)=>flat(c,k,(l+r)/2,h,(n+b)/2,r-l,b-n);
 const {l,r,n,s:b}=service;
 // Close the three disjoint paths at the same height as the adjacent
 // pavements. Keep the through road on the west side of the apron.
 pad(167.41,343.79,stalls.l+.12,n);
 pad(r-.1,stalls.n,stalls.l+.12,workshop.n+.056);
 pad(stalls.l-.1,stalls.s,stalls.r,workshop.n+.056);
 pad(166.94,b-.1,stalls.l+.061,residence.n+.12);
 pad(167.48,n,l+.01,residence.n);
 pad(152.67,378.63,165.72,410.06);
 strip(0xb5a897,K.pave,168.431,347.53,stalls.l,360.03,.031);
 strip(0xbea996,K.pave,169.03,343.83,191.49,347.51,.038);
 strip(0xabaaa1,K.pave,191.43,343.86,stalls.l,347.53,.034);
 strip(0xb6ac9f,K.pave,168.54,360.03,stalls.l,n,.035);
 strip(0xb9b4ad,K.pave,r,n,stalls.l,b);
 strip(0xbeb7ab,K.pave,167.54,b,stalls.l,residence.n);
 strip(0xa79989,K.pave,residence.r,residence.n,stalls.l,stalls.s);
 strip(0x89847a,K.road,residence.r,stalls.s,stalls.r,workshop.n);
 // A dark, continuous shared lane is visible from the yellow seats.
 // The light apron stays beside the facade and under the eaves.
 const west=168.431,east=207.533,top=351.438,bottom=357.592;
 strip(0x656565,K.road,west,top,east,bottom,.049);
 strip(0x767571,K.road,east,stalls.n,stalls.l-1.53,stalls.s,.049);
 strip(0x89857d,K.road,169.17,388.81,east,393.28,.049);
 strip(0x989289,K.road,east,388.81,stalls.l-1.53,393.28,.055);
 for(const d of [-1,1]){
  const v=d<0?top:bottom,rad=2.213;
  strip(0x91897c,K.stone,west+rad,v-.083,202.05,v+.072,.063);
  // Round both returns at the crossing. The north and south sweeps
  // have opposite winding, and both surfaces must face up.
  const corner=[west,.049,v];
  const arc=(j,r,y)=>[west+rad-r*Math.cos(j*Math.PI/16),y,v+d*(rad-r*Math.sin(j*Math.PI/16))];
  for(let j=0;j<8;j++){
   const a=d<0?j+1:j,b=d<0?j:j+1;
   s.quad(0x656565,K.road,corner,arc(a,rad,.049),arc(b,rad,.049));
   s.quad(0x91897c,K.stone,arc(a,rad,.064),arc(a,rad-.159,.064),arc(b,rad-.159,.064),arc(b,rad,.064))
  }
 }
 for(const u of [175.49,187.72,198.84])drain(s,u,top+.134,.068,true);
 for(const u of [172.1,183.7,196.26])drain(s,u,bottom-.13,.068,true);
 strip(0x89857e,K.stone,207.582,residence.n,207.729,409.29,.058);
 strip(0x9c9891,K.stone,residence.r,residence.n-.61,207.729,residence.n,.047);
 drain(s,207.656,404.84,.071,false);
 strip(0xab9e8e,K.pave,168.54,n,l,b,.035);
 strip(0xad786b,K.pave,152.63,388.35,162.16,410.08,.033);
 strip(0xbeb8a8,K.pave,152.63,378.64,162.16,388.35,.033);
 strip(0x827e76,K.stone,152.63,387.93,162.16,388.35,.047);
 strip(0x736e67,K.stone,152.84,382.74,162.17,383.16,.045);
 strip(0x7d766c,K.stone,157.48,388.35,158.02,409.72,.044);
 // A short raised crossing in front of the two residences and a narrow
 // longitudinal seam visible when turning west from the shops.
 strip(0xaba296,K.pave,161.92,388.79,169.17,393.97,.049);
 strip(0x837e78,K.stone,169.17,393.28,207.79,393.426,.057);
 strip(0x8e877e,K.stone,172.61,388.67,205.43,388.809,.059);
 for(let x=172.674;x<206;x+=4.712)strip(0x8c8376,K.stone,x,388.81,x+.025,393.27,.053);
 strip(0x948b7e,K.stone,207.413,n,207.661,b,.061);
 for(let i=0;i<4;i++){
  const u=176.16+6.45*i;
  strip(0xd8d6c8,K.plain,u,384.37,u+.071,388.06,.058);
  strip(0xdad4c9,K.plain,u,387.96,u+6.08,388.054,.06)
 }
 for(const [x,z] of [[183.27,354.74],[211.072,368.7],[209.03,389.67],[193.67,392.346],[158.71,390.236]])
  cover(s,x,z,.054);
 for(const [x,z] of [[189.34,393.36],[175.46,393.36],[201.283,393.36],[207.684,378.72],[211.51,350.11]])
  drain(s,x,z,.076,x<206)
}

// Hoop-style bicycle stands and bay lines, in keeping with the vehicle-free
// scene. Only the short metal assemblies have collision, not the empty bays.
export function stands(s,x,z,count,alongX=true){
 const {K,rod,box,flat,block}=s,len=.568*count;
 const p=(u,h,v)=>alongX?[x+u,h,z+v]:[x+v,h,z+u];
 const band=(o,b,y,w,d,h,c)=>box(c,K.metal,...p(o,y,b),alongX?w:d,h,alongX?d:w);
 for(const v of [-.204,.204])band(0,v,.057,len,.049,.045,0x686b6b);
 for(const v of [-1.071,1.071])flat(0xd8d3c0,K.plain,...p(0,.06,v),alongX?len:.061,alongX?.061:len);
 for(let i=0;i<count;i++){
  const u=-len/2+(i+.5)*.568;
  let a=p(u,.082,.219);
  for(let j=1;j<=5;j++){
   const angle=j*Math.PI/5,b=p(u,.082+.354*Math.sin(angle),.219*Math.cos(angle));
   rod(0x909793,K.metal,a,b,.019,.019,4);
   a=b
  }
 }
 block(x,z,alongX?len:.492,alongX?.492:len,.169)
}

// The help column stands at the end of the yellow seats, north of the
// lane. Keep it on the edge of the tree bed, outside the through path.
function callPoint(s){
 const {K,box,block,group,sign,glow}=s;
 const {x,z}=callColumn,blue=0x203459,white=0xe6e3d6;
 group('球场转角 · 蓝白求助柱');
 box(0x41474a,K.metal,x,.045,z,.51,.102,.521);
 box(blue,K.panel,x,.147,z,.344,2.59,.391);
 box(white,K.panel,x,1.219,z,.355,1.171,.406);
 box(blue,K.metal,x,1.287,z,.361,.047,.413);
 box(0x1b232d,K.metal,x,2.714,z,.388,.058,.45);
 // Small inset lamp under the cap and a recessed call panel on the side.
 box(0x171921,K.frame,x-.18,2.457,z,.019,.176,.271);
 box(0xff8466,K.glow,x-.197,2.491,z,.026,.106,.113);
 box(0x444b51,K.metal,x,1.461,z+.214,.218,.636,.03);
 box(0xb43425,K.plain,x,1.536,z+.238,.121,.128,.024);
 for(let j=0;j<4;j++)box(0x222a2b,K.frame,x,1.833+.046*j,z+.233,.149,.014,.015);
 for(const [i,t] of [...'紧急求助'].entries())sign(t,x-.193,2.242-.205*i,z,.17,.217,'w','#172848');
 sign('SOS',x-.193,1.438,z,.241,.154,'w','#172848');
 for(const [i,t] of [...'报警点'].entries())sign(t,x-.19,1.056-.217*i,z,.186,.234,'w','#fbf6e4');
 block(x,z,.51,.521,.15);
 glow(x-.496,z+.247,2.07,2.15,.207)
}

function furniture(s,api){
 const {K,post,block,group}=s;
 group('梧桐树池与街口路桩');
 for(const [x,z,h,r] of [[178.667,359.606,11.1,4.14],[189.891,360.54,13.76,4.91],
  [196.871,349.32,12.72,4.52],[201.87,360.81,11.96,4.28],[171.17,365.73,10.135,3.68],
  [171.22,384.173,11.95,4.12],[171.182,397.846,11.293,4.618]]){
  verge(s,x,z,h,r,x===178.667||x===189.891,.043)
 }
 for(const [x,z] of [[223.918,369.58],[225.16,376.72],[225.07,384.296],[223.683,392.62],
  [227.03,398.16],[224.66,406.914],[220.18,420.01],[209.23,419.36]])s.tree(x,z,api.R(9.36,14.81),api.R(4.22,5.91),6);
 hedge(s,api,178.48,341.692,8.336,.939,.396);
 hedge(s,api,171.27,379.683,1.12,4.334,.537);
 for(const [x,z] of [[179.268,349.034],[192.706,362.08],[209.76,345.07],[169.815,384.341],[176.192,386.68]])
  lampPost(s,x,z,x<183?1.12:-.886,0,4.471,.875);
 // The wide crossings are lit from their edges. A softer second
 // footprint takes that light to the centre line and the low posts.
 for(const [x,z,w,d] of [
  [174.06,357.64,9.3,10.87],[181.2,352.12,10.88,9.241],[191.28,357.713,10.23,10.346],
  [207.51,348.908,10.635,11.091],[176.361,389.53,9.19,10.59],[190.29,393.64,10.841,8.72]
 ])s.glow(x,z,w,d,.32);
 function bollard(x,z,c,h,lit=false){
  post(c,K.metal,x,.05,z,.077,h,8);
  post(0x434340,K.frame,x,.04,z,.128,.069,8);
  if(lit){
   post(0xb4b0a8,K.metal,x,h-.085,z,.081,.142,10);
   post(0xeb3820,K.lantern,x,h-.054,z,.084,.059,10);
   post(0x55585b,K.metal,x,h+.047,z,.081,.019,10);
   post(0xc4c1b8,K.metal,x,h*.42,z,.079,.037,8)
  }else for(const y of [.48,.85])post(0xeab840,K.plain,x,h*y,z,.083,.094,8);
  block(x,z,.188,.188,.109)
 }
 for(const d of [-1,1])for(let i=0;i<3;i++)bollard(193.24,354.438+d*(1.772+i*1.606),0x676b6d,.763,true);
 for(const x of [173.675,176.018,181.531,184.042,186.707])bollard(x,359.05,0x393937,.731);
 for(const z of [385.363,387.632,394.947])bollard(207.03,z,0x373737,.65);
 group('公寓车位与不锈钢轮架');
 stands(s,179.974,395.927,16);
 stands(s,199.373,395.927,17);
 stands(s,158.781,397.187,9,false);
 stands(s,158.888,405.374,8,false);
 stands(s,212.069,350.176,6,false);
 stands(s,212.088,357.256,4,false);
 stands(s,206.211,402.466,11,false);
 stands(s,211.101,409.292,7)
}
