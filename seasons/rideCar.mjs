// Compact five-door hatch. Fixed metalwork is lofted in longitudinal
// sections, with round openings for independently rolling and steering tyres.
import {shell,coat,TAU} from './rideMesh.mjs';
import {art} from './ridePaint.mjs';
const {sin,cos,PI,abs,sqrt,max,min}=Math;
const pearl=coat(0xe6eaeb,.36),glaze=coat(0x294355,.72),tint=coat(0x2d4350,.52);
const dark=coat(0x19232b,.246),trim=coat(0x2c3439,.19),rubber=coat(0x202126,.06);
const alloy=coat(0xadb6bc,.74),polish=coat(0xdce1e0,.81),accent=coat(0x347773,.5);
const white=coat(0xfff9e6,2),red=coat(0xd61727,2),ember=coat(0xf1a856,.42),sides=[-1,1];
const gap=1.31,radius=.318,half=.794;
export const hubPoint=(s,k)=>[s*half,radius,k*gap];
const taper=z=>.92-.13*max(0,(abs(z)-1.507)/.619)**2;
const belt=z=>.848+(z+2.13)*.026;
const bow=z=>.86+.088*min(1,max(0,(z+2.107)/.86))+.111*max(0,(z-.8)/1.315);
function lower(m,parked){
 const {box,quad,rod,path,patch}=m;
 const lens=parked?red:coat(0xdd1726,3);
 const sections=[-2.128,-2.015,-1.891,-1.773,0,1.773,1.891,2.015,2.128];
 for(const sign of sides){
  const z=sign*gap;
  for(let i=0;i<=16;i++)sections.push(z-.361*cos(i*PI/16));
  sections.push(z-.362,z+.362)
 }
 sections.sort((a,b)=>a-b);
 const slab=(z,s)=>{
  const d=abs(abs(z)-gap),h=d>.3611?.187:.318+sqrt(max(0,.361**2-d*d)),x=taper(z)*s;
  return [[x*.966,h,z],[x,h+.032,z],[x*.993,max(h+.063,.598),z],[x*.974,belt(z)-.035,z],[x*.918,belt(z),z]]
 };
 for(const s of sides){
  let last;
  for(const z of sections){
   const p=slab(z,s);
   if(last){
    const materials=[dark,pearl,pearl,pearl];
    for(let j=0;j<4;j++)s>0?quad(materials[j],last[j],last[j+1],p[j+1],p[j]):quad(materials[j],last[j],p[j],p[j+1],last[j+1])
   }
   last=p
  }
  for(const end of sides){
   const z=end*gap;
   m.ring(0x2a3037,s*.907,.318,z,.36,.012,.018,24,5,-PI/2,PI/2);
   for(const k of sides)rod(trim,[s*.9,.182,z+k*.357],[s*.908,.328,z+k*.357],.013,.013,6);
   box(0x131921,s*.669,.404,z,.075,.487,.743)
  }
  box(dark,s*.891,.207,0,.057,.069,1.887);
  box(alloy,s*.92,.226,0,.007,.016,1.858);
  for(const z of [-.905,.154,.935]){
   const hi=belt(z)-.032;
   path(0x58646a,[[s*.902,.223,z],[s*.916,.296,z-.018],[s*.918,.594,z-.012],[s*.897,hi,z]],.004,5)
  }
  for(const z of [-.102,.728]){
   const y=belt(z)-.118;
   box(dark,s*.909,y,z,.022,.027,.154);
   box(pearl,s*.926,y+.004,z,.03,.021,.118);
   box(polish,s*.927,y+.017,z,.025,.005,.11)
  }
  for(const end of sides){
   const z=end*1.666;
   rod(s<0?alloy:accent,[s*.878,.754,z],[s*.901,.754,z],.034,.032,7)
  }
 }
 box(dark,0,.267,0,1.34,.21,3.825);
 for(const s of sides){
  const z=s*2.128,front=s<0,p=slab(z,1);
  for(let j=0;j<4;j++){
   const a=p[j],b=p[j+1],l=[-a[0],a[1],z],r=[-b[0],b[1],z];
   if(front)quad(j===0?dark:pearl,a,l,r,b);else quad(j===0?dark:pearl,l,a,b,r)
  }
  // Close the shallow crown of the bonnet and rear pan.
  const span=taper(z)*.918;
  for(let i=-3;i<3;i++){
   const edge=k=>[span*k/3,belt(z)+.034*(1-k*k/9),z];
   const l=[span*i/3,belt(z),z],r=[span*(i+1)/3,belt(z),z];
   const c=i===-3?[l,r,edge(i+1)]:i===2?[l,r,edge(i)]:[l,r,edge(i+1),edge(i)];
   quad(pearl,...(front?c.reverse():c))
  }
  box(dark,0,.527,z,.516,.17,.026);
  patch(0xffffff,[0,.527,z+s*.014],[s*.457,0,0],[0,.135,0],art.plate);
  box(trim,0,.296,z,1.398,.127,.034);
  box(0x0e171b,0,.306,z+s*.019,1.169,.087,.013);
  if(front){
   for(let i=0;i<4;i++)box(trim,0,.273+i*.021,-2.155,1.152,.007,.009);
   box(dark,0,.739,-2.13,1.359,.113,.014);
   box(white,0,.774,-2.14,1.164,.009,.007);
   for(const e of sides){
    box(white,.543*e,.764,-2.146,.255,.041,.014);
    box(alloy,.513*e,.711,-2.147,.171,.012,.016);
    box(dark,.663*e,.478,-2.13,.112,.217,.036);
    box(white,.689*e,.519,-2.156,.018,.117,.012);
    box(ember,.661*e,.436,-2.155,.071,.027,.014);
    quad(glaze,[e*.704,.701,-2.128],[e*.74,.816,-2.128],[e*.868,.813,-1.822],[e*.848,.745,-1.91]);
    rod(white,[e*.685,.775,-2.134],[e*.849,.80,-1.878],.014,.01,7)
   }
  }else{
   box(trim,0,.822,z,1.486,.157,.019);
   box(0x681826,0,.818,2.14,1.386,.068,.009);
   box(red,0,.842,2.148,1.473,.019,.009);
   for(const e of sides){
    box(lens,e*.575,.813,2.153,.297,.028,.011);
    box(lens,e*.687,.793,2.157,.063,.033,.01);
    box(0x631826,e*.636,.374,2.136,.148,.025,.017);
    rod(lens,[e*.731,.844,2.137],[e*.864,.851,1.879],.023,.009,7);
    for(let j=0;j<3;j++)box(0xd14636,e*(.456+j*.078),.766,2.144,.063,.012,.007);
    box(0x3e4548,e*.373,.296,z+s*.026,.266,.069,.019)
   }
   for(let j=0;j<6;j++)box(trim,-.36+j*.144,.292,2.174,.016,.109,.053);
   box(lens,0,1.452,1.347,.377,.012,.018)
  }
  rod(polish,[0,.724,z+s*.013],[0,.724,z+s*.028],.039,.039,12);
  rod(accent,[0,.724,z+s*.029],[0,.724,z+s*.033],.031,.031,12)
 }
 // Curved bonnet and tail shelf connect both wing tops.
 for(let i=1;i<sections.length;i++){
  const a=sections[i-1],b=sections[i];
  const P=(z,t)=>[t*taper(z)*.918,belt(z)+(1-t*t)*.034,z];
  for(let j=-3;j<3;j++)quad(pearl,P(a,j/3),P(b,j/3),P(b,(j+1)/3),P(a,(j+1)/3))
 }
 for(const s of sides){
  path(alloy,[[s*.541,.873,-2.063],[s*.557,.919,-1.708],[s*.61,.936,-1.153]],.007,5);
  box(0x68767c,s*.804,.939,.326,.012,.021,2.15)
 }
}
function cab(m){
 const {box,rod,quad,ell,path}=m;
 // z, glass top, glass half-width. Curves keep the A-pillar and hatch continuous.
 const loft=[[-1.23,.906,.797],[-1.105,1.003,.776],[-.526,1.409,.677],[-.397,1.459,.664],[-.21,1.485,.669],[.57,1.482,.676],[.989,1.46,.687],[1.24,1.396,.68],[1.706,1.06,.775],[1.837,.962,.79]];
 const crown=([z,y,x],f)=>[x*f,y+.045*(1-f*f),z];
 for(let i=1;i<loft.length;i++){
  const a=loft[i-1],b=loft[i];
  for(let j=-5;j<5;j++){
   const c=i===1||i===9?dark:i===2||i===8?glaze:j===-5||j===4?pearl:dark;
   quad(c,crown(a,j/5),crown(b,j/5),crown(b,(j+1)/5),crown(a,(j+1)/5))
  }
  for(const s of sides){
   const A=crown(a,s),B=crown(b,s);
   const lo=([z])=>[s*.836,belt(z)-.012,z];
   if(s>0)quad(i===1||i>7?pearl:tint,lo(a),A,B,lo(b));
   else quad(i===1||i>7?pearl:tint,lo(a),lo(b),B,A)
  }
 }
 for(const s of sides){
  const roof=loft.map(v=>crown(v,s));
  path(pearl,roof,.032,7);
  path(trim,loft.map(([z])=>[s*.836,belt(z)+.003,z]),.023,6);
  path(polish,loft.map(([z])=>[s*.845,belt(z)-.008,z]),.008,5);
  rod(dark,[s*.844,belt(.15),.15],[s*.68,1.493,.133],.043,.033,7);
  rod(pearl,[s*.828,belt(1.416),1.416],[s*.689,1.424,1.124],.064,.04,8);
  rod(alloy,[s*.82,.936,1.14],[s*.706,1.39,.983],.009,.007,5);
  rod(dark,[s*.788,1.01,-.885],[s*.882,.989,-.777],.02,.028,6);
  ell(pearl,s*.93,1.019,-.763,.104,.053,.079,12,7);
  ell(dark,s*.928,1.004,-.733,.1,.045,.071,12,6);
  ell(0x94a6b3,s*.928,1.021,-.684,.084,.031,.02,12,6);
  box(ember,s*1.029,1.011,-.77,.009,.009,.066);
  rod(blackTrim,[s*.068,.991,-1.177],[s*.613,1.038,-1.062],.009,.008,5)
 }
 box(0x213043,0,1.437,1.253,1.398,.043,.191);
 box(pearl,0,1.451,1.244,1.411,.024,.188);
 ell(dark,0,1.53,.796,.031,.054,.098,10,6);
 rod(blackTrim,[0,1.021,1.836],[.438,1.061,1.763],.009,.011,5);
 for(const end of [0,9]){
  const [z,y,x]=loft[end];box(pearl,0,y-.019,z,x*2,.044,.03)
 }
}
const blackTrim=0x1d252b;
function wheel(low){
 const m=shell(),{rod,ring}=m,seg=low?20:36;
 ring(rubber,0,0,0,.274,.044,.115,seg,low?8:14);
 rod(0x303439,[-.105,0,0],[.105,0,0],.243,.243,seg);
 for(const s of sides){
  const point=(x,r,t)=>[x*s,r*cos(t),r*sin(t)];
  ring(alloy,s*.104,0,0,.219,.012,.01,seg,6);
  ring(0x393d44,s*.107,0,0,.246,.007,.003,seg,4);
  rod(polish,[s*.096,0,0],[s*.124,0,0],.077,.058,12);
  rod(dark,[s*.119,0,0],[s*.131,0,0],.041,.041,10);
  for(let j=0;j<5;j++){
   const t=j*TAU/5;
   for(const u of sides)rod(alloy,point(.109,.057,t),point(.103,.207,t+u*.196),.022,.013,5);
   if(!low)rod(trim,point(.124,.052,t+.413),point(.128,.052,t+.413),.006,.006,6)
  }
 }
 return m
}
export function hatch(parked=false){
 const body=shell();lower(body,parked);cab(body);return {body,tire:wheel(parked)}
}
export function parkedCar(){
 const {body,tire}=hatch(true);
 for(const s of sides)for(const k of sides)body.append(tire,...hubPoint(s,k));
 return body
}

// Non-drivable fleet. Shape-specific low/high meshes share axle positions,
// body proportions and an instanced paint channel, independent of hatch().
const panels={
 // Half length / width, belt, roof, axle, wheel radius, front glass base /
 // crown, rear crown / base. The van is a small campus shuttle.
 sedan:  [2.132,.873,.876,1.421,1.334,.307,-1.217,-.393, .697,1.668],
 suv:    [2.121,.893,.936,1.582,1.324,.341,-1.259,-.476,1.249,1.866],
 compact:[1.933,.843,.837,1.462,1.215,.301,-1.073,-.432, .896,1.583],
 van:    [2.203,.854,.937,1.797,1.436,.301,-1.707,-.992,1.674,2.035]
};
export const fleetPaint=coat(0xffffff,4);
const graphite=coat(0x232932,.118),glassBlue=coat(0x314c61,2);
const unlit=coat(0xdce9ec,.748),rearLens=coat(0xb81e2b,.544);

function fleetWheel(m,x,z,r,far,compact){
 const {rod,quad}=m,s=Math.sign(x),n=far?8:16;
 const at=(k,f=0,a=0)=>[x+k*s,r+r*f*cos(a),z+r*f*sin(a)];
 rod(rubber,at(-.19),at(-.008),r,r,n);
 if(far){
  const h=at(.001);
  for(let i=0;i<n;i++)quad(alloy,h,at(.001,.618,i*TAU/n),at(.001,.618,(i+1)*TAU/n));
  return
 }
 rod(0x191d22,at(-.009),at(.015),r,r*.852,n,false);
 for(let i=0;i<n;i++){
  const a=TAU*i/n,b=TAU*(i+1)/n;
  quad(0x191d22,at(.015),at(.015,.852,a),at(.015,.852,b));
  const p=[at(.021,.608,a),at(.021,.68,a),at(.021,.68,b),at(.021,.608,b)];
  quad(compact?trim:alloy,...(s>0?p:p.reverse()))
 }
 for(let i=0;i<5;i++){
  const t=TAU*i/5;
  for(const dir of sides){
   const a=t+dir*.13;
   const p=[at(.029,.152,t-.21),at(.024,.648,a-.084),at(.024,.648,a+.087),at(.029,.152,t+.21)];
   quad(compact?0x677078:alloy,...(s>0?p:p.reverse()))
  }
 }
 rod(polish,at(.024),at(.039),.056,.048,8);
 rod(trim,at(.039),at(.043),.032,.032,8)
}
// Average only shallow panel joins. Hard trim, corner returns and
// apertures keep distinct normals instead of melting into the bodywork.
function softenPanels({positions:p,normals:n,paint}){
 const groups=new Map();
 for(let i=0;i<p.length;i+=3){
  const k=paint[4*i/3+3];
  if(k!==2&&k!==4)continue;
  const id=[k,p[i],p[i+1],p[i+2]].join('/');
  const group=groups.get(id);
  if(group)group.push(i);else groups.set(id,[i])
 }
 for(const ids of groups.values()){
  if(ids.length<2)continue;
  let x=0,y=0,z=0;
  for(const j of ids){x+=n[j];y+=n[j+1];z+=n[j+2]}
  const len=Math.hypot(x,y,z);
  if(len<ids.length*.966)continue;
  for(const j of ids){n[j]=x/len;n[j+1]=y/len;n[j+2]=z/len}
 }
}
export function fleetCar(shape,far=false){
 const m=shell(),{quad,patch,rod,ell,box,ring}=m,c=fleetPaint;
 const [l,w,b,h,axle,r,front,top,back,tail]=panels[shape];
 const van=shape==='van',compact=shape==='compact',suv=shape==='suv';
 const roof=compact?graphite:c,lower=compact||suv?trim:c;
 const window=glassBlue,light=unlit;
 const rw=w*(van?.84:compact?.819:.768);
 const arch=r+.029;
 const corner=z=>max(0,1-(l-abs(z))/.472);
 const width=z=>w*(1-.208*corner(z)**2);
 const belt=z=>b+.022*z-(z<0?.126:.052)*corner(z)**2;
 const tube=(color,u,v,r,t=r)=>rod(color,u,v,r,t,5,false);
 function slab(z,s){
  const x=s*width(z),d=abs(abs(z)-axle),y=d>arch+.0001?.164:r+sqrt(max(0,arch*arch-d*d));
  const k=belt(z),bulge=max(0,1-abs(d-arch)/.21);
  return far?[[x*.938,y,z],[x,.736*k+.264*y,z],[x*.927,k,z]]:
   [[x*(.928+.055*bulge),y,z],[x*(.985+.015*bulge),y+.065,z],
    [x*1.002,y+.095+(k-y-.18)*.65,z],[x*.992,k-.071,z],[x*.962,k-.028,z],[x*.927,k,z]]
 }
 const sections=[];
 for(const s of sides){
  const n=far?3:9;
  for(let j=0;j<=n;j++)sections.push(s*axle-arch*cos(j*PI/n));
  sections.push(s*axle-arch-.014,s*axle+arch+.014);
  for(const gap of far?[0,.239]:[0,.052,.154,.298,.472])sections.push(s*(l-gap))
 }
 sections.push(front,tail,0);sections.sort((a,b)=>a-b);
 const glassLo=(z,s)=>[s*width(z)*.927,belt(z),z];
 const crown=(z,u)=>[u*width(z)*.927,belt(z)+.044*(1-u*u),z];
 for(const s of sides){
  let last;
  for(const z of sections){
   const p=slab(z,s);
   if(last)for(let j=0;j<p.length-1;j++){
    const row=[last[j],last[j+1],p[j+1],p[j]];
    quad(j===0?lower:c,...(s>0?row:row.reverse()))
   }
   last=p
  }
  for(const end of sides){
   const z=end*axle;
   fleetWheel(m,s*w,z,r,far,compact);
   if(!far){
    ring(suv||compact?graphite:c,s*w,r,z,arch+.008,.019,.014,12,3,-PI/2,PI/2);
    for(const k of sides)tube(suv||compact?graphite:c,
     [s*w*.97,.193,z+k*(arch+.014)],[s*w,r,z+k*(arch+.009)],.013,.018);
    // Close the wheel well behind the tyre, including the curved opening.
    box(0x181c20,s*w*.789,r+.121,z,.048,r+.251,2*arch+.043)
   }
  }
  if(!far){
   const half=axle-arch-.012;
   box(trim,s*w*.967,.192,0,.041,.051,half*2);
   box(alloy,s*w*.998,.238,0,.018,.012,half*1.896)
  }
 }
 patch(graphite,[0,.17,0],[1.375,0,0],[0,0,2*l-.33]);
 // Bonnet and tail complete the rounded shoulder, without intersections
 // at the inside corners of the windscreen.
 const div=far?1:3;
 for(let j=1;j<sections.length;j++){
  const a=sections[j-1],d=sections[j];
  if(d>front&&a<tail)continue;
  for(let i=-div;i<div;i++){
   const u=i/div,v=(i+1)/div;
   quad(c,crown(a,u),crown(d,u),crown(d,v),crown(a,v))
  }
 }
 for(const e of sides){
  const z=e*l,A=slab(z,-1),B=slab(z,1);
  for(let j=1;j<A.length;j++){
   const p=[A[j-1],A[j],B[j],B[j-1]];
   quad(j===1?lower:c,...(e<0?p:p.reverse()))
  }
  for(let i=-div;i<div;i++){
   const p=[crown(z,i/div),crown(z,(i+1)/div),[0,belt(z),z]];
   quad(c,...(e<0?p:p.reverse()))
  }
 }
 // Curved roof cut into longitudinal spans. Each glass panel gets its
 // own edge rubber, A/B/C pillar, shaded lower edge and bright drip rail.
 const levels=[
  [front,belt(front),width(front)*.927],
  [front+.116,belt(front)+(h-belt(front))*.203,width(front)*.918],
  [top-.144,h-.106,rw+.022],
  [top,h-.039,rw],[top+.176,h-.008,rw-.003],
  [(top+back)*.5,h,rw],[back-.143,h-.016,rw+.006],[back,h-.064,rw+.014],
  [back+(tail-back)*.314,h-(h-b)*.267,rw+.04],
  [tail,belt(tail),width(tail)*.927]
 ];
 const roofCut=([z,y,x],k)=>[x*k,y+.044*(1-k*k),z];
 const sideCut=(row,s,t,offset=0)=>{
  const [z,y,x]=row,[u,v]=glassLo(z,s);
  return [u*(1-t)+s*(x*t+offset),v+(y-v)*t,z]
 };
 for(let i=1;i<levels.length;i++){
  const A=levels[i-1],D=levels[i],glazing=i<3||i>8;
  const n=far?1:4;
  for(let j=-n;j<n;j++){
   const left=j/n,right=(j+1)/n;
   const p=[roofCut(A,left),roofCut(D,left),roofCut(D,right),roofCut(A,right)];
   quad(glazing?window:roof,...p)
  }
  for(const s of sides){
   const facing=p=>s>0?p:p.reverse();
   const face=(color,a,d,t,u,offset=0)=>{
    const p=[sideCut(a,s,t,offset),sideCut(a,s,u,offset),sideCut(d,s,u,offset),sideCut(d,s,t,offset)];
    if(a[0]===front)p.shift();if(d[0]===tail)p.pop();
    quad(color,...facing(p))
   };
   if(i>=8||i===1){face(c,A,D,0,1);continue}
   if(far){face(window,A,D,0,1);continue}
   face(graphite,A,D,0,.058);
   face(window,A,D,.058,.888);
   face(graphite,A,D,.888,.956);
   face(c,A,D,.956,1);
   tube(c,sideCut(A,s,1),sideCut(D,s,1),.032);
   tube(polish,sideCut(A,s,0,.006),sideCut(D,s,0,.006),.011);
   tube(graphite,sideCut(A,s,.832,.004),sideCut(D,s,.832,.004),.007)
  }
 }
 for(const s of sides){
  // Project each mullion onto its local window plane so it is visible
  // from both ends of the parking row.
  const dividers=van?[-.322,.823]:[(top+back)*.5];
  for(const z of dividers){
   const i=levels.findIndex(([u])=>u>=z),A=levels[i-1],D=levels[i],t=(z-A[0])/(D[0]-A[0]);
   const row=A.map((v,k)=>v+(D[k]-v)*t);
   const u=sideCut(row,s,0,.022),v=sideCut(row,s,.979,.022);
   v[2]-=.061;
   const shifted=p=>[p[0],p[1],p[2]+.102];
   const p=[u,v,shifted(v),shifted(u)];
   quad(graphite,...(s>0?p:p.reverse()))
  }
  if(!far){
   const j=dividers[0];
   const low=[s*width(front)*.92,belt(front),front];
   tube(c,low,roofCut(levels[1],s),.038);
   tube(c,roofCut(levels[7],s),sideCut(levels[8],s,0),.038,.069);
   for(const z of [j-.134,j+(van?.281:.682)]){
    const y=belt(z)-.137;
    patch(graphite,[s*w*1.006,y,z],[0,0,-s*.168],[0,.044,0]);
    tube(compact?polish:c,[s*w*1.018,y,z-.069],[s*w*1.018,y,z+.069],.017)
   }
   for(const z of [max(front+.141,-axle+arch+.019),j,min(back+.198,axle-arch-.026)]){
    const a=[s*w*.989,.247,z+.064],u=[s*w*1.003,.615,z],v=[s*w*.954,belt(z)-.012,z];
    tube(0x646c70,a,u,.004);tube(0x646c70,u,v,.004)
   }
   tube(trim,[s*w*.937,b+.034,front+.27],[s*w*1.061,b+.118,front+.371],.037,.025);
   const x=s*(w+.031),z=front+.373;
   ell(graphite,x,b+.103,z,.086,.046,.078,7,4);
   ell(c,x,b+.126,z-.008,.088,.042,.073,7,4);
   ell(0x98a7b0,x,b+.113,z+.056,.074,.033,.022,7,4);
   if(suv)tube(alloy,[s*rw*.84,h-.006,top],[s*rw*.84,h-.01,back],.023);
   const lowerGlass=(k,t)=>{
    const u=roofCut(levels[0],s*k),v=roofCut(levels[1],s*k);
    return [u[0]+(v[0]-u[0])*t,u[1]+(v[1]-u[1])*t+.013,u[2]+(v[2]-u[2])*t-.006]
   };
   tube(trim,lowerGlass(.052,.165),lowerGlass(.733,.333),.009)
  }
 }
 if(!far){
  const z=back+.051;
  if(suv||van||compact){
   box(graphite,0,h-.04,z,rw*2,.049,.192);
   box(roof,0,h-.012,z,rw*2,.021,.179);
   box(rearLens,0,h-.042,z+.103,.341,.023,.013)
  }
  ell(graphite,0,h+.051,back-.197,.041,.044,.085,8,5);
  tube(graphite,[0,belt(tail)+.084,tail-.003],[.446,belt(tail)+.061,tail],.009)
 }
 // Recessed grilles, bumper corner inserts, non-identifying plate blocks
 // and light clusters that wrap around the shoulders. Parked lights are off.
 const plate=(color,e,x,y,u,v,d=.006)=>patch(color,[x,y,e*(l+d)],[e*u,0,0],[0,v,0]);
 for(const e of sides){
  const f=e<0,W=width(l),y=belt(e*l),Y=f?y-.082:y-.136;
  plate(trim,e,0,.258,W*1.815,.111);
  plate(0x10171d,e,0,.266,W*1.171,.084,.009);
  const plateY=f&&compact?.412:.446;
  plate(0x232b32,e,0,plateY,.477,.146,.011);
  plate(0x365879,e,0,plateY,.419,.12,.015);
  if(f){
   const q=(x,v)=>[x,v,-l-.007],u=W*(van?.58:.484);
   quad(trim,q(-u*.905,Y-.105),q(-u,Y+.056),q(u,Y+.056),q(u*.905,Y-.105));
   if(!far){
    for(let i=0;i<4;i++)plate(i?0x4b5c62:alloy,e,0,Y+.038-i*.041,u*(1.91-.04*i),.012,.012);
    rod(polish,[0,Y,-l-.012],[0,Y,-l-.018],.043,.043,9);
    rod(accent,[0,Y,-l-.018],[0,Y,-l-.021],.032,.032,9)
   }
  }else{
   plate(trim,e,0,Y,W*1.44,.071,.007);
   plate(0x88202c,e,0,Y+.012,W*1.43,.028,.011)
  }
  for(const s of sides){
   const F=s*W,y0=f?Y:Y+.053;
   const tall=!f&&(compact||van);
   const mid=F*.764;
   const span=W*(f?.342:.417);
   if(far){plate(f?light:rearLens,e,mid,y0,span,.114);continue}
   if(compact&&f){
    ell(graphite,mid,y0,-l-.002,.124,.113,.016,12,5);
    ell(unlit,mid,y0,-l-.011,.101,.096,.014,12,5);
    ell(0x617483,mid,y0,-l-.019,.071,.069,.012,12,5)
   }else{
    const lens=f?unlit:rearLens;
    const at=(k,y,d=.009)=>[F*k,y0+y,e*(l+d)];
    const h1=tall?.224:.072;
    const points=[at(.539,-h1*.59),at(.577,h1*.684),at(.975,h1*.893),at(.925,-h1)];
    quad(graphite,...(s===-e?points:points.reverse()));
    const p=[at(.579,-h1*.41,.012),at(.633,h1*.484,.012),at(.942,h1*.677,.012),at(.88,-h1*.74,.012)];
    quad(lens,...(s===-e?p:p.reverse()));
    for(let i=0;i<2;i++)plate(f?0x698192:0xfa9a75,e,mid+F*(i-.5)*.145,y0-.004,.046,.034,.017);
    const cornerLight=(k,h)=>{
     const z=e*(l-k);
     return [s*width(z)*1.009,belt(z)-.112+h,z]
    };
    const cuts=[[0,.042],[.052,.049],[.154,.047],[.298,.029],[.379,.012]];
    for(let j=1;j<cuts.length;j++){
     const [u,a]=cuts[j-1],[v,d]=cuts[j];
     const wrap=[cornerLight(u,-a),cornerLight(u,a),cornerLight(v,d),cornerLight(v,-d)];
     quad(lens,...(s===e?wrap.reverse():wrap))
    }
   }
   if(f){
    plate(graphite,e,F*.762,.409,.169,.162,.009);
    plate(alloy,e,F*.817,.416,.026,.121,.013);
    plate(light,e,F*.773,.469,.062,.016,.014)
   }else plate(rearLens,e,F*.738,.287,.131,.029,.013);
   tube(trim,[F*.897,.243,e*l],[s*width(l-.278),.215,e*(l-.278)],.047,.033);
   tube(polish,[F*.645,.31,e*(l+.009)],[F*.88,.316,e*(l+.009)],.009,.005)
  }
 }
 if(!far)softenPanels(m);
 return m
}
