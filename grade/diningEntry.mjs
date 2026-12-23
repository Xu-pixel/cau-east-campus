import {frontage} from './marketFront.mjs';
import {southWing as wing,diningHall as hall,landing as p,courtLevel,rampEnd} from './diningPlan.mjs';

const coal=0x535253,silver=0xb5b7b4,stone=0xaba9a3,light=0xe0dfd8;
const top=courtLevel+p.rise*p.count;
const edge=p.x+p.half;

function steps(s){
 const {K,box,rod,quad,block}=s,b=wing.s;
 const start=p.z-p.run*p.count;
 box(stone,K.stone,p.x,.008,(b+start)/2,p.half*2,top-.008,start-b);
 for(let j=0;j<p.count;j++){
  const y=courtLevel+(j+1)*p.rise,z=p.z-j*p.run;
  box(stone,K.stone,p.x,.015,z-p.run/2,p.half*2,y-.015,p.run);
  box(0xdedbd1,K.metal,p.x,y-.026,z-.012,p.half*2+.018,.028,.051);
  for(const v of [.064,.102])s.flat(0x797c79,K.metal,p.x,y+.004,z-v,2*p.half-.052,.012)
 }
 const a=b+.09,c=b+p.depth,at=(u,y,v)=>[edge+u*(rampEnd-edge),top+u*(courtLevel-top)+y,v];
 quad(stone,K.stone,at(0,0,c),at(1,0,c),at(1,0,a),at(0,0,a));
 quad(0x888988,K.stone,[edge,.004,c],[rampEnd,.004,c],at(1,0,c),at(0,0,c));
 for(const z of [a,c]){
  for(const h of [.157,.711,.932])rod(silver,K.metal,at(0,h,z),at(1,h,z),.024);
  for(let i=0;i<=6;i++)rod(silver,K.metal,at(i/6,0,z),at(i/6,.938,z),.027);
  block((edge+rampEnd)/2,z,rampEnd-edge,.075)
 }
 for(const side of [-1,1]){
  const x=p.x+side*(p.half-.12);
  for(let i=0;i<3;i++){
   const z=p.z-(.5+1.5*i)*p.run,y=top-p.rise*(3-1.5*i);
   rod(silver,K.metal,[x,y,z],[x,y+.865,z],.036)
  }
  for(const h of [.515,.885]){
   rod(silver,K.metal,[x,top+h,start],[x,courtLevel+h,p.z],.031);
   if(side<0)rod(silver,K.metal,[x,top+h,start],[x,top+h,b+.21],.03)
  }
  block(x,(p.z+start)/2,.073,p.z-start);
  if(side<0){
   rod(silver,K.metal,[x,top,b+.21],[x,top+.905,b+.21],.032);
   block(x,(b+start)/2,.086,start-b)
  }
 }
}

function sideDoor(s){
 const {group,K,box,block,rod}=s;
 group('餐厅转角 · 玻璃雨棚与设备间');
 const a=hall.l+4.36,v=hall.s,b=wing.s;
 const f=frontage(s,'s',v),g=frontage(s,'w',a);
 box(coal,K.panel,(a+wing.l)/2,-.226,(b+v)/2,wing.l-a,9.592,b-v);
 block((a+wing.l)/2,(b+v)/2,wing.l-a,b-v);
 // Air-conditioning equipment in the recess beside the winter entrance.
 f.slab(0xa2a09a,K.frame,hall.l+2.85,.063,.543,2.171,.241,1.245);
 for(const x of [hall.l+2.42,hall.l+3.36]){
  f.slab(0xc8c8c3,K.metal,x,.284,.546,.871,1.53,.823);
  for(const y of [.369,1.013])f.pane(0xb4b6b1,K.fan,x,y,.971,.818,.627)
 }
 block(hall.l+2.85,v+.544,2.175,1.245);
 g.slab(0x3d4143,K.frame,(b+v)/2,.052,.055,2.592,3.85,.134);
 for(let i=-1;i<=1;i++){
  const u=(b+v)/2+i*.804;
  g.pane(0x9eaaa8,K.entry,u,.153,.139,.757,2.299);
  g.pane(0xbfc2b2,K.lit,u,2.503,.139,.757,1.273);
  g.pane(0xa55d55,K.plain,u,1.247,.15,.755,.074)
 }
 g.slab(0x7b9094,K.glass,(b+v)/2,3.992,1.039,3.28,.062,2.094);
 for(const t of [-1.47,-.492,.492,1.47]){
  const u=(b+v)/2+t;
  g.slab(0x44494c,K.metal,u,3.91,1.017,.114,.115,2.287);
  rod(0x494e50,K.metal,g.point(u,4.725,.017),g.point(u,4.032,1.851),.025)
 }
 s.glow(a-1.62,(b+v)/2,5.78,4.4,.521);
 // A small projected sign at the edge of the loading bay.
 const x=236.42,z=242.43;
 s.post(0x989b9a,K.metal,x,.04,z,.039,2.513,8);
 for(const [off,r,c] of [[.032,.373,0xc5c6c0],[.06,.356,0xb63939],[.082,.297,0x355478]]){
  rod(c,K.plain,[x-off,2.267,z],[x-off-.022,2.267,z],r,r,24,true)
 }
 for(const sign of [-1,1])rod(0xc3463b,K.plain,[x-.12,2.053,z+sign*.214],[x-.12,2.481,z-sign*.214],.025);
 block(x,z,.1,.1,.15)
}

export function southEntry(s){
 const {group,K,glow,rod,box}=s,b=wing.s,f=frontage(s,'s',b);
 sideDoor(s);
 group('公寓南门 · 几何花窗与砖色底层');
 const end=wing.r,mid=(end+257.96)/2;
 const l=hall.l+4.36,r=258.05;
 f.slab(0x545353,K.slat,(l+r)/2,.035,.059,r-l,9.377,.139);
 const lattice=249.1;
 f.pane(0x423f3f,K.frame,lattice,.543,.156,12.07,3.09);
 for(let i=0;i<=31;i++)f.slab(light,K.stone,lattice+(i-15.5)*.386,.523,.243,.118,3.169,.198);
 for(let i=0;i<=8;i++)f.slab(light,K.stone,lattice,.518+i*.384,.265,12.164,.109,.204);
 f.slab(0xa47d66,K.plaster,mid,4.372,.046,end-257.96,5.053,.116);
 f.slab(0x805449,K.brick,mid,.035,.046,end-257.96,4.36,.156);
 f.slab(0x676864,K.stone,mid,.041,.126,end-257.96,.397,.059);
 for(const x of [261.817,266.18,269.04]){
  f.window(x,5.883,1.572,1.823,2,8,.127)
 }
 for(const x of [267.12,270.84,276.04,283.912])f.window(x,1.339,1.734,1.654,2,11,.147,true);
 for(const x of [268.917,275.002,282.381])f.condenser(x,2.693,.15);
 for(const x of [270.28,285.973]){
  rod(0x777672,K.metal,f.point(x,.093,.18),f.point(x,9.512,.18),.057);
  for(let y=.588;y<9;y+=1.46)f.slab(0x555651,K.metal,x,y,.21,.185,.049,.148)
 }
 for(const x of [273.423,279.986]){
  f.slab(0x3f383b,K.frame,x,.083,.153,2.144,2.642,.123);
  for(const side of [-1,1]){
   f.pane(0x624948,K.metal,x+side*.506,.108,.238,.975,2.477);
   f.pane(0x485459,K.window,x+side*.506,1.187,.254,.746,.893);
   f.slab(silver,K.metal,x+side*.111,1.048,.309,.034,.33,.04)
  }
 }
 // Deep white second-floor screen and the continuous horizontal canopy.
 const a=271.69,fin=end-.575;
 f.pane(0x849296,K.glazing,(a+fin)/2,4.861,.139,fin-a,3.611);
 for(let i=0;i<=22;i++)f.slab(0xe4e5e0,K.panel,a+(fin-a)*i/22,4.791,.625,.139,3.809,1.133);
 f.slab(light,K.panel,(a+fin)/2,8.44,.62,fin-a+.198,.213,1.27);
 f.slab(0xced1ce,K.panel,mid,4.15,.969,end-257.94,.691,2.061);
 f.slab(0x898f8d,K.metal,mid,4.079,.99,end-257.96,.089,2.047);
 f.slab(0x485655,K.metal,p.x,4.096,2.023,6.876,.803,.149);
 // Exposure clips the lettering in the field footage. Reproduce only the
 // illuminated green surround, not a guessed name or phone number.
 f.pane(0x6ca667,K.panel,p.x,4.129,2.112,6.766,.731);
 f.pane(0x58b472,K.lantern,p.x,4.185,2.13,6.572,.609);
 f.pane(0xafd1ae,K.lantern,p.x,4.233,2.15,6.393,.495);
 // A wayfinding plate, a framed notice and a drain at the end of the screen.
 f.slab(0x404748,K.frame,256.597,2.72,.258,.934,1.166,.124);
 for(const d of [-1,1])rod(0xd8d5c9,K.plain,f.point(256.75,3.279,.344),f.point(256.464,3.279+d*.272,.344),.053);
 f.slab(silver,K.metal,256.6,1.839,.239,.561,.782,.12);
 f.pane(0xd7d1bc,K.plain,256.6,1.893,.316,.485,.51);
 f.pane(0xe3c567,K.panel,256.6,2.39,.32,.47,.117);
 f.slab(0x403c39,K.frame,256.59,.341,.209,.362,.148,.16);
 for(const x of [279.49,280.486]){
  const pt=(u,h)=>f.point(x+u,1.683+h,.281);
  s.quad(0x994a42,K.plain,pt(0,-.19),pt(.18,0),pt(0,.19),pt(-.18,0))
 }
 f.slab(0x393e3d,K.frame,p.x,top,.141,5.594,3.467,.213);
 for(let i=-2;i<=2;i++){
  const u=p.x+i*1.079;
  f.pane(0x869c9b,K.entry,u,top+.056,.265,1.023,2.457);
  f.pane(0x869996,K.lit,u,top+2.584,.265,1.023,.773);
  f.pane(0xaa5246,K.frame,u,top+1.22,.286,1.014,.075);
  if(i===0||i===1)f.slab(silver,K.metal,u+(i===0?.439:-.439),top+.846,.314,.043,.784,.081)
 }
 for(const x of [p.x-2.877,p.x+2.877]){
  f.slab(0x77766e,K.stone,x,top,.183,.232,3.485,.391);
  box(0xf0e9cb,K.light,x,4.018,b+1.377,.427,.061,.269);
  glow(x,b+2.14,6.07,5.371,.442)
 }
 group('公寓南门 · 平台与侧坡道');
 steps(s)
}
