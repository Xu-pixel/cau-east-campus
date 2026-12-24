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
