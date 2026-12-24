import {shell,coat,TAU,sub,add,scale,unit} from './rideMesh.mjs';
import {art} from './ridePaint.mjs';

const {sin,cos,min,max}=Math;
const pink=coat(0xffb5d0,.36),ice=coat(0xffd0df,.29),rose=coat(0xc97899,.25);
const white=coat(0xf9f7f7,.24),alloy=coat(0x9298a4,.75),bolt=coat(0xc9cdd7,.82);
const black=coat(0x24242b,.19),rubber=coat(0x191a22,.056),slate=coat(0x4e4c55,.15);
const ink=coat(0xffffff,.06),sides=[-1,1],up=[0,1,0];
const axle=.558,ty=.309;
export const crank=[0,.304,.098],hub=[0,ty,-axle],pivot=[0,.704,-.321];
export const hand=sign=>[sign*.287,1.111,-.135];
export const pedal=(sign,phase)=>[sign*.118,crank[1]+sign*.161*sin(phase),crank[2]-sign*.161*cos(phase)];
function wheel(low){
 const m=shell(low),{rod,ring}=m,seg=low?24:48;
 ring(rubber,0,0,0,ty-.014,.014,.020,seg,low?6:10);
 ring(pink,0,0,0,ty-.038,.012,.017,seg,low?5:8);
 if(!low){
  for(const sign of sides){
   ring(rose,sign*.014,0,0,.279,.0017,.0017,seg,4);
   ring(0x42414a,sign*.017,0,0,.301,.001,.001,seg,4)
  }
 }
 rod(black,[-.042,0,0],[.042,0,0],.048,.048,16);
 rod(bolt,[-.061,0,0],[.061,0,0],.016,.016,10);
 for(const sign of sides){
  rod(slate,[sign*.041,0,0],[sign*.045,0,0],.037,.037,12);
  rod(alloy,[sign*.046,0,0],[sign*.056,0,0],.025,.019,8)
 }
 if(low){
  for(let i=0;i<5;i++){
   const a=TAU*i/10;
   m.patch(alloy,[0,0,0],[0,.54*cos(a),.54*sin(a)],[0,-.004*sin(a),.004*cos(a)])
  }
  return m
 }
 const n=36;
 for(let i=0;i<n;i++){
  const sign=i%2?1:-1,t=TAU*i/n,v=t+(i%4<2?-.55:.55);
  rod(alloy,[sign*.036,.041*cos(v),.041*sin(v)],[0,.264*cos(t),.264*sin(t)],.0014,.0014,4,false)
 }
 rod(black,[0,.258,0],[0,.226,0],.0031,.0031,5);
 return m
}

function frame(m,low){
 const {rod,box,ring,patch,ell}=m;
 // Fitted low-entry tube. The two sides carry different anniversary marks.
 const lo=[0,.337,.074],hi=[0,.721,-.315];
 const u=unit(sub(hi,lo)),v=[0,-u[2],u[1]];
 const mid=scale(add(lo,hi),.5);
 rod(pink,lo,hi,.048,.049,low?8:16);
 rod(white,[0,.652,-.314],[0,.817,-.258],.041,.041,12);
 rod(white,[0,.676,-.293],[0,.748,-.344],.042,.041,12);
 rod(white,[0,.689,-.283],[0,.721,-.315],.047,.045,12);
 rod(pink,[0,.35,.049],[0,.35,.183],.033,.033,10);
 for(const s of sides){
  patch(ink,add([s*.0488,0,0],mid),scale(u,s*.357),v.map(x=>x*.053),s<0?art.school:art.birthday);
  const chair=[0,.728,.244],tube=[0,.351,.145];
  patch(ink,[s*.0247,.521,.19],scale(unit(sub(tube,chair)),.252),scale(unit([0,.099,-.377]),s*.028),art.hello)
 }
 const a=[0,.306,.13],b=[0,.731,.247];
 rod(pink,a,b,.024,.021,12);
 rod(slate,[0,.72,.244],[0,.746,.25],.031,.031,10);
 rod(black,b,[0,.867,.287],.014,.015,9);
 rod(black,[0,.738,.271],[0,.683,.222],.006,.009,6);
 for(const s of sides){
  const x=s*.047;
  rod(pink,[x,ty,axle],[s*.012,.688,.239],.012,.009,8);
  rod(pink,[x,ty,axle],[s*.042,.317,.116],.014,.014,8);
  rod(slate,[x,.87,.344],[x*.6,.838,.278],.009,.012,6);
  rod(slate,[x*.6,.838,.278],[x,.867,.178],.012,.006,6);
  rod(black,[x,.695,.235],[x,.633,.275],.008,.006,6)
 }
 // Contoured grey saddle, narrow nose, padded rear.
 ell(slate,0,.867,.327,.109,.038,.08,14,7);
 ell(slate,0,.868,.259,.078,.031,.128,14,7);
 ell(0x68636e,0,.878,.304,.098,.029,.091,14,7);
 ell(0x5e5b65,0,.877,.196,.047,.027,.06,10,6);
 ell(black,0,.846,.295,.093,.014,.09,12,4);
 // Rear mudguard and stay. The widened tail houses the red reflector.
 ring(pink,0,ty,axle,.334,.009,.039,low?19:33,7,-1.34,1.18);
 ring(ice,0,ty,axle,.337,.006,.023,low?15:28,5,-1.01,1.12);
 for(const s of sides){
  rod(pink,[s*.053,ty,axle],[s*.034,.564,.772],.014,.018,6);
  rod(bolt,[s*.044,ty,axle],[s*.066,ty,axle],.011,.011,6)
 }
 box(pink,0,.56,.772,.087,.067,.07);
 box(rose,0,.565,.809,.076,.044,.01);
 box(coat(0xd62237,2),0,.566,.816,.062,.024,.006);
 box(0xb37287,0,.516,.843,.058,.009,.055);
 // Lock, trim and chain case on the right.
 ring(black,0,ty,axle,.35,.014,.036,7,5,-.97,-.67);
 rod(black,[0,.584,.321],[0,.613,.361],.021,.023,8);
 rod(slate,[-.038,.304,.097],[.047,.304,.097],.078,.078,18);
 rod(white,[.047,.304,.097],[.084,.304,.097],.092,.092,22);
 rod(pink,[.083,.304,.097],[.088,.304,.097],.074,.074,20);
 ring(rose,.088,.304,.097,.069,.0025,.0025,24,4);
 rod(black,[-.095,.304,.097],[.095,.304,.097],.024,.024,10);
 const shape=[[-.55,-.049],[-.158,-.049],[-.097,-.069],[-.097,.081],[-.575,.061],[-.59,.027]];
 m.extrude(white,[.063,.304,0],[0,0,-1],up,shape,.034);
 patch(ink,[.0808,.316,.374],[0,0,-.352],[0,.059,0],art.chain);
 rod(black,[.052,.259,.545],[.052,.24,.115],.004,.005,5);
 rod(black,[.05,.35,.552],[.05,.372,.102],.004,.005,5);
 if(!low){
  for(const t of [.125,.169,.332,.517])rod(bolt,[.08,.353,t],[.084,.353,t],.0045,.0045,6);
  rod(white,[0,.696,-.312],[0,.635,-.357],.023,.022,10)
 }
}

function basket(m,low){
 const {box,rod,patch,curve,ell}=m;
 // The basket stays on the steering tube while the handlebars rotate.
 box(black,0,.738,-.384,.116,.15,.052);
 box(black,0,.688,-.489,.117,.031,.18);
 box(0x424450,0,.706,-.414,.118,.041,.031);
 box(pink,0,.76,-.413,.264,.152,.012);
 const xMax=.164,zNear=-.406,zFar=-.688;
 const edge=(i,j)=>[i*(.129+.035*j),.699+.14*j,zNear+j*.005];
 for(const i of sides){
  // Flared rim and bevelled outer ribs.
  for(const j of [0,.43,1]){
   const a=edge(i,j),b=[a[0],a[1],-.655-.033*j];
   rod(pink,a,b,j===1?.0085:.006,j===1?.0085:.006,6);
   if(j===1)rod(ice,[a[0],a[1]+.004,a[2]],[b[0],b[1]+.004,b[2]],.003,.003,5)
  }
  for(const t of [0,.25,.50,.75,1]){
   const a=edge(i,0),b=edge(i,1);
   a[2]-=.249*t;b[2]-=.287*t;
   rod(pink,a,b,t===1?.008:.0065,t===1?.008:.0065,6)
  }
  rod(pink,[i*.127,.699,-.414],[i*.119,.681,-.414],.008,.008,5);
  rod(bolt,[i*.046,.73,-.416],[i*.046,.73,-.427],.005,.005,6);
  rod(bolt,[i*.046,.792,-.416],[i*.046,.792,-.427],.005,.005,6)
 }
 for(const j of [0,.42,.75,1]){
  const d=.129+.035*j,h=.699+.14*j;
  rod(pink,[-d,h,-.655-.033*j],[d,h,-.655-.033*j],.006,.006,6)
 }
 for(const x of [-.54,0,.54]){
  rod(pink,[x*.129,.699,-.655],[x*.164,.839,-.688],.0055,.0055,6)
 }
 rod(ice,[-xMax,.839,zNear],[xMax,.839,zNear],.008,.008,6);
 for(const i of sides){
  rod(pink,[i*xMax,.835,zFar],[i*xMax,.885,zFar],.007,.008,7);
  curve(ice,[i*xMax,.873,zFar],[i*xMax,.901,zFar],[i*.149,.9,zFar],[i*.13,.9,zFar],.006,5,6)
 }
 rod(ice,[-.13,.90,zFar],[.13,.90,zFar],.006,.006,6);
 box(pink,0,.877,zFar,.316,.046,.011);
 for(const s of sides)patch(ink,[0,.879,zFar+s*.006],[s*.293,0,0],[0,.029,0],art.banner);
 // Chrome basket floor with a crossed weave, no dark solid plug.
 const n=low?0:8;
 for(let i=-n+1;i<n;i++){
  const a=i/n;
  for(const sign of sides){
   const x=max(-1,a*2-1),u=min(1,a*2+1);
   rod(alloy,[x*.128,.698,-.53+sign*(x-a*2)*.123],[u*.128,.698,-.53+sign*(u-a*2)*.123],.0019,.0019,4,false)
  }
 }
 box(black,0,.73,-.671,.051,.039,.019);
 box(bolt,0,.731,-.682,.048,.034,.009);
 box(coat(0xffffed,2),0,.731,-.688,.042,.028,.005);
 if(!low)ell(white,0,.731,-.692,.011,.011,.004)
}
function bars(m,low){
 const {rod,ring,box,patch,curve,ell}=m;
 // Fork follows the swivel axis, offset slightly forward of the head.
 for(const sign of sides){
  const n=sign*.053;
  rod(white,[n,.317,-axle],[n,.668,-.345],.014,.018,9);
  rod(white,[n,.654,-.353],[0,.681,-.33],.02,.022,9);
  rod(alloy,[n,.328,-.544],[n,.304,-.558],.016,.014,7);
  rod(bolt,[n,ty,-axle],[sign*.065,ty,-axle],.012,.012,8);
  rod(pink,[n,ty,-axle],[sign*.038,.32,-.224],.01,.012,6);
  rod(alloy,[n,ty,-axle],[n,.323,-.542],.008,.008,6)
 }
 ring(pink,0,ty,-axle,.334,.009,.039,low?13:24,6,-.15,1.56);
 ring(ice,0,ty,-axle,.337,.006,.024,low?13:24,5,-.14,1.5);
 // Curved stem, rubber grips and inner brake levers.
 rod(alloy,[0,.776,-.277],[0,.999,-.208],.028,.031,12);
 rod(0x383440,[0,.807,-.267],[0,.823,-.262],.03,.03,10);
 rod(white,[0,.998,-.201],[0,1.031,-.263],.029,.029,10);
 box(pink,0,1.036,-.232,.068,.038,.086);
 rod(pink,[0,1.031,-.189],[0,1.055,-.189],.034,.034,15);
 patch(ink,[0,1.0556,-.239],[.035,0,0],[0,0,-.038],art.button);
 rod(black,[0,1.055,-.189],[0,1.057,-.189],.013,.013,12);
 for(const sign of sides){
  for(const z of [-.209,-.262])rod(bolt,[sign*.026,1.055,z],[sign*.026,1.058,z],.0037,.0037,5);
  curve(black,[0,1.016,-.237],[sign*.072,1.016,-.236],[sign*.114,1.001,-.222],[sign*.134,1.045,-.201],.012,low?4:8,8);
  curve(black,[sign*.134,1.045,-.201],[sign*.159,1.099,-.189],[sign*.17,1.107,-.181],[sign*.226,1.111,-.156],.012,low?4:8,8);
  rod(black,[sign*.2,1.11,-.168],[sign*.251,1.111,-.148],.02,.022,9);
  rod(black,[sign*.199,1.11,-.166],[sign*.209,1.11,-.162],.025,.025,10);
  rod(rubber,[sign*.242,1.111,-.154],[sign*.35,1.111,-.112],.02,.023,10);
  rod(slate,[sign*.35,1.111,-.112],[sign*.355,1.111,-.11],.023,.021,10);
  box(black,sign*.212,1.111,-.185,.039,.033,.06);
  rod(black,[sign*.216,1.104,-.209],[sign*.306,1.097,-.19],.007,.005,6);
  rod(black,[sign*.306,1.097,-.19],[sign*.33,1.099,-.182],.005,.005,6);
  rod(bolt,[sign*.215,1.126,-.183],[sign*.215,1.13,-.183],.005,.005,6);
  // Brake housings and two distinct cable splines crossing the stem.
  const turn=-sign*.065;
  curve(rubber,[sign*.20,1.109,-.201],[sign*.085,1.126,-.34],[turn,.999,-.38],[turn,.875,-.29],.0032,low?7:15,5);
  curve(rubber,[turn,.875,-.29],[turn,.80,-.233],[0,.81,-.215],[0,.736,-.284],.003,low?5:9,5);
  if(!low){
   for(let i=0;i<4;i++)rod(rubber,[sign*(.249+i*.005),1.111,-.15+i*.002],[sign*(.251+i*.005),1.111,-.149+i*.002],.022,.022,10);
   ell(black,sign*.331,1.099,-.182,.007,.006,.007)
  }
 }
 box(0x88a7ce,-.218,1.013,-.142,.072,.139,.004);
 patch(ink,[-.218,1.013,-.139],[.071,0,0],[0,.136,0],art.card);
 patch(ink,[-.218,1.013,-.145],[-.071,0,0],[0,.136,0],art.card);
 rod(slate,[-.218,1.08,-.142],[-.218,1.114,-.159],.003,.003,4)
}
function drive(sign,low){
 const m=shell(low);
 m.rod(black,[sign*.089,0,0],[sign*.1,0,-sign*.162],.015,.011,7);
 m.rod(black,[sign*.094,0,-sign*.161],[sign*.16,0,-sign*.161],.009,.008,6);
 return m
}
// Treads stay level under the shoes while the spindle circles the axle.
export function tread(m,[x,y,z]){
 m.box(rubber,x,y,z,.077,.019,.067);
 for(const s of sides)m.box(0xffce56,x,y+.001,z+s*.034,.049,.007,.003)
}
export function cycle(low=false){
 const body=shell(low),fork=shell(low),tire=wheel(low);
 frame(body,low);basket(body,low);bars(fork,low);
 const drives=sides.map(s=>drive(s,low));
 return {body,fork,tire,drives}
}
export function parkedCycle(low=false){
 const {body,fork,tire,drives}=cycle(low);
 body.append(fork);
 for(const sign of sides)body.append(tire,0,ty,sign*axle);
 for(const part of drives)body.append(part,...crank,.46);
 for(const sign of sides)tread(body,pedal(sign,.46));
 body.rod(black,[-.058,.275,.481],[-.183,.008,.402],.011,.015,7);
 body.rod(rubber,[-.183,.011,.453],[-.183,.011,.383],.016,.014,7);
 return body
}
