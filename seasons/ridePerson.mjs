// A small articulated student model. The wrists follow the grips, including
// steering, and each foot follows its pedal through the entire crank circle.
import {shell,coat,sub,add,scale,unit} from './rideMesh.mjs';
import {hand,pedal,tread} from './rideBike.mjs';
import {art} from './ridePaint.mjs';
const {sin,cos,hypot,sqrt,max,min}=Math;
const navy=coat(0x28344a,.043),cloth=coat(0xe6dcc7,.062),seam=0x151c29,jeans=coat(0x38475d,.042);
const stripe=0xf5f1de,warm=0xe7ae86,hair=0x2e2427,detail=0x8190a6,cyan=coat(0x21514e,.092),leather=coat(0xb6794c,.14);
const sides=[-1,1];
function lap(){
 const m=shell();
 m.ell(jeans,0,.963,.272,.169,.102,.143,16,9);
 m.rod(navy,[0,.977,.271],[0,1.029,.25],.143,.14,16);
 m.rod(stripe,[0,.99,.265],[0,.996,.263],.144,.143,16);
 return m
}
function torso(){
 const m=shell(),{rod,ell,curve,box,patch}=m;
 // Lean from pelvis to shoulders. Backpack is nestled into the curve.
 rod(navy,[0,.991,.264],[0,1.326,.143],.128,.157,18);
 ell(navy,0,1.323,.141,.184,.115,.146,16,9);
 rod(warm,[0,1.373,.129],[0,1.495,.081],.062,.059,12);
 rod(cloth,[0,1.38,.132],[0,1.403,.121],.089,.085,14);
 rod(cyan,[0,1.401,.121],[0,1.427,.109],.091,.087,14);
 rod(stripe,[0,1.41,.118],[0,1.417,.115],.092,.092,14);
 curve(seam,[0,.998,.135],[0,1.077,.13],[0,1.30,-.022],[0,1.387,.034],.005,12,5);
 ell(cyan,0,1.202,.347,.159,.21,.098,16,11);
 rod(0x183b40,[0,1.008,.415],[0,1.029,.409],.128,.131,14);
 rod(cyan,[0,1.029,.41],[0,1.283,.324],.135,.146,16);
 ell(cyan,0,1.29,.326,.146,.094,.124,14,8);
 ell(0x295e57,0,1.106,.482,.131,.081,.045,16,7);
 curve(seam,[-.124,1.126,.487],[-.06,1.149,.529],[.062,1.149,.529],[.124,1.126,.487],.0036,12,5);
 box(leather,.073,1.121,.514,.012,.038,.008);
 patch(0xffffff,[0,1.258,.488],[.113,0,0],[0,.041,-.014],art.bag);
 for(const s of sides){
  ell(cloth,s*.165,1.326,.147,.08,.092,.092,10,7);
  curve(0x1b363e,[s*.112,1.32,.347],[s*.173,1.468,.202],[s*.162,1.433,.064],[s*.106,1.316,.012],.021,13);
  curve(0x1b363e,[s*.106,1.316,.012],[s*.101,1.225,.016],[s*.17,1.117,.237],[s*.119,1.077,.398],.017,11);
  rod(leather,[s*.13,1.19,.327],[s*.128,1.255,.31],.018,.018,7);
  box(detail,s*.065,1.084,.526,.031,.006,.005)
 }
 curve(seam,[-.047,1.36,.323],[-.043,1.447,.331],[.043,1.447,.331],[.047,1.36,.323],.008);
 return m
}
function head(){
 const m=shell(),{ell,rod,curve}=m;
 const x=0,y=1.527,z=.061;
 ell(warm,x,y,z,.093,.125,.102,18,11);
 ell(warm,0,1.468,.025,.073,.061,.079,12,8);
 // Independent hair, eyebrows and ear guards under an ivory vented helmet.
 ell(hair,x,1.552,.102,.107,.119,.103,14,9);
 ell(hair,x,1.602,.064,.111,.084,.111,14,9);
 ell(warm,0,1.502,-.042,.014,.019,.014,9,6);
 curve(0x814847,[-.022,1.465,-.046],[-.012,1.46,-.049],[.012,1.46,-.049],[.022,1.465,-.046],.0023,6);
 for(const s of sides){
  ell(warm,s*.092,1.505,.071,.017,.026,.013);
  ell(0x312532,s*.037,1.525,-.033,.0055,.0075,.0045);
  rod(hair,[s*.021,1.545,-.038],[s*.053,1.547,-.023],.003,.004,6);
  ell(hair,s*.084,1.563,.043,.017,.061,.04);
  rod(seam,[s*.093,1.575,.037],[s*.072,1.435,.043],.006,.006,6);
  rod(seam,[s*.092,1.543,.121],[s*.072,1.435,.043],.004,.006,6)
 }
 rod(seam,[-.072,1.435,.043],[.072,1.435,.043],.006,.006,6);
 ell(seam,0,1.592,.059,.120,.071,.15,18,8);
 ell(0xf6ead6,0,1.618,.061,.125,.09,.16,20,10);
 ell(cyan,0,1.591,-.064,.119,.017,.07,15,5);
 ell(0x18685c,0,1.692,.058,.02,.012,.079,12,7);
 for(const s of sides){
  ell(0x41454a,s*.056,1.68,.07,.011,.009,.068,10,6);
  ell(seam,s*.095,1.65,.065,.008,.009,.061,10,5);
  ell(seam,s*.043,1.62,.202,.021,.012,.017,10,5)
 }
 ell(0xbd543d,0,1.588,.212,.026,.008,.007);
 return m
}
function sleeve(upper){
 const m=shell(),{rod,ell}=m;
 const y=upper?.293:.257;
 rod(cloth,[0,0,0],[0,y,0],upper?.071:.053,upper?.053:.037,11);
 ell(cloth,0,.012,0,upper?.069:.053,.058,upper?.069:.053,11,6);
 if(upper)ell(cloth,0,y,0,.054,.046,.054,11,6);
 if(upper)for(const h of [.108,.131])rod(cyan,[0,h,0],[0,h+.01,0],.066,.065,12);
 else{
  rod(navy,[0,y-.034,0],[0,y+.001,0],.043,.037,11);
  rod(stripe,[0,y-.014,0],[0,y-.007,0],.041,.04,11);
  rod(warm,[0,y,0],[0,y+.014,0],.032,.03,11)
 }
 return m
}
function leg(upper){
 const m=shell(),{rod,ell}=m;
 const y=upper?.412:.418;
 rod(jeans,[0,0,0],[0,y,0],upper?.079:.058,upper?.061:.04,12);
 ell(jeans,0,0,0,upper?.078:.059,.063,upper?.078:.059,10,7);
 ell(jeans,0,y,0,upper?.061:.04,.056,upper?.061:.04,10,7);
 if(!upper){
  rod(0x5c6880,[0,.347,0],[0,.375,0],.049,.049,10);
  rod(0xefeadc,[0,.374,0],[0,.421,0],.039,.039,11)
 }
 return m
}
function shoe(){
 const m=shell(),{rod,ell}=m;
 tread(m,[0,-.083,-.039]);
 ell(0xb7b6b1,0,-.059,-.026,.054,.02,.13,14,6);
 ell(0xf8f4e8,0,-.035,-.024,.056,.035,.131,14,6);
 ell(0xfdf9ee,0,-.012,.012,.054,.052,.082,14,6);
 for(let i=0;i<3;i++)rod(cyan,[-.032,.014-i*.004,-.025-i*.014],[.032,.014-i*.004,-.033-i*.014],.003,.003,5);
 rod(cyan,[-.034,-.016,.084],[.034,-.016,.084],.009,.009,7);
 return m
}
function grip(){
 const m=shell(),{ell,rod}=m;
 ell(warm,0,.016,.002,.042,.025,.038,13,8);
 // Curled fingertips wrap around the brake grip. Mirror the thumb on the left.
 for(let i=0;i<4;i++){
  const x=(i-1.5)*.018,r=i===3?.0086:.0094;
  const joint=[x,.017-(i===3?.004:0),-.027];
  rod(warm,[x*.96,.03,.004],joint,r*.91,r,8);
  ell(warm,...joint,r,r,r,8,5);
  rod(0xe4a781,joint,[x,-.009,-.027],r,r*.9,8);
  rod(0xd79772,[x,-.009,-.027],[x,-.023,-.01],r*.9,r*.75,8)
 }
 rod(warm,[-.013,.017,.026],[-.043,.003,.019],.019,.014,9);
 rod(0xe4aa84,[-.043,.003,.019],[-.048,-.017,-.001],.014,.011,8);
 ell(warm,-.043,.004,.018,.014,.013,.014,8,5);
 return m
}
function hinge(a,b,pole,r1,r2){
 const delta=sub(b,a),d=hypot(...delta),v=unit(delta);
 const h=min(r1,(d*d+r1*r1-r2*r2)/(2*max(.001,d)));
 const proj=v[0]*pole[0]+v[1]*pole[1]+v[2]*pole[2];
 const out=unit(sub(pole,scale(v,proj)));
 return add(add(a,scale(v,h)),scale(out,sqrt(max(0,r1*r1-h*h))))
}
export function rider(T,parent,material){
 const top=new T.Group();
 parent.add(top);
 function part(shell){
  const mesh=new T.Mesh(shell.finish(T),material);top.add(mesh);return mesh
 }
 const body=part(torso()),hipwear=part(lap()),helmet=part(head());
 const makePair=fn=>{const left=part(fn()),right=left.clone();top.add(right);return [left,right]};
 const thighs=makePair(()=>leg(true)),shins=makePair(()=>leg(false)),feet=makePair(shoe);
 const arms=makePair(()=>sleeve(true)),elbows=makePair(()=>sleeve(false)),hands=makePair(grip);
 hands[0].scale.x=-1;
 const up=new T.Vector3(0,1,0),vec=new T.Vector3();
 function span(part,p,q,length){
  part.position.set(...p);vec.set(...sub(q,p));
  part.scale.y=vec.length()/length;
  part.quaternion.setFromUnitVectors(up,vec.normalize())
 }
 return function pose(state,steerPoint,pov){
  body.visible=helmet.visible=!pov;
  const shift=sin(2*state.pedal)*.006,sway=sin(state.pedal)*.007;
  helmet.rotation.y=-state.steer*.28;
  helmet.position.set(sway,shift,0);body.position.set(sway,shift,0);hipwear.position.set(sway,shift,0);
  for(const [i,s] of sides.entries()){
   const hip=[s*.091+sway,.978+shift,.271];
   const foot=add(pedal(s,state.pedal),[0,.083,.039]);
   const knee=hinge(hip,foot,[s*.098,0,-1],.412,.418);
   span(thighs[i],hip,knee,.412);span(shins[i],knee,foot,.418);
   feet[i].position.set(...foot);
   const shoulder=[s*.173+sway,1.327+shift,.128];
   const grasp=steerPoint(hand(s));
   const elbow=hinge(shoulder,grasp,[s*.467,-1,.44],.293,.257);
   // The first-person camera sits back slightly on narrow screens. Continue
   // the sleeve out of frame so a shoulder cannot cross the lens on turns.
   arms[i].visible=!pov;
   if(!pov)span(arms[i],shoulder,elbow,.293);
   const joint=pov?[s*.391,.94,.297]:elbow;
   const wrist=add(grasp,scale(unit(sub(joint,grasp)),.024));
   span(elbows[i],joint,wrist,.257);
   hands[i].position.set(...grasp);hands[i].rotation.y=-s*.366-state.steer
  }
 }
}
