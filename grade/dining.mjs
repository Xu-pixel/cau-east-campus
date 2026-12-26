import {frontage} from './marketFront.mjs';
import {siteTools} from './siteTools.mjs';
import {diningFront,residenceWings} from './diningHall.mjs';
import {southEntry} from './diningEntry.mjs';
import {printHouse} from './diningPrint.mjs';
import {lampPost,drain,cover,rail} from './eastStreet.mjs';
import {stands} from './market.mjs';
import {rearGarden} from './diningAnnex.mjs';
import {diningHall as hall,southWing as wing,courtLevel} from './diningPlan.mjs';

const steel=0xb8bfba,yellow=0xd8b861,white=0xd9d8cb;

export function dining(api,layout){
 const s=siteTools(api,layout,'二号公寓');
 residenceWings(s);
 diningFront(s);
 southEntry(s);
 printHouse(s);
 paving(s);
 forecourt(s);
 parkingLane(s);
 const lane=siteTools(api,layout,'国际学院后巷');
 rearShelter(lane);
 rearGarden(lane);
}

function paving(s){
 const {K,group,flat,pad}=s;
 group('门前铺地与沿巷排水',false);
 function surface(c,k,l,n,r,b,y){
  flat(c,k,(l+r)/2,y,(n+b)/2,r-l,b-n);
  pad(l-.39,n-.39,r+.39,b+.39)
 }
 // A strip of asphalt turns behind the restaurant. Keep the eastern
 // street and the gap back to the college open across pad boundaries.
 surface(0x77797b,K.pave,217.67,hall.n,hall.l+.21,239.16,.036);
 surface(0x76777a,K.road,217.67,239.16,238.62,247.37,.021);
 surface(0x777677,K.road,232.11,hall.s,wing.l,245.6,.028);
 surface(0x747678,K.road,238.62,wing.s,286.48,247.37,.029);
 surface(0x969592,K.pave,257.74,243.091,286.48,247.37,courtLevel);
 surface(0x656667,K.road,214.25,247.369,296.73,253.51,.02);
 surface(0x727574,K.road,286.46,226.68,303.63,253.51,.032);
 surface(0x8b8c8a,K.pave,291.46,233.34,303.53,241.39,.045);
 surface(0x747575,K.pave,240.68,253.51,290.61,259.66,.038);
 surface(0x7b7c7b,K.road,236.49,253.08,240.68,258.54,.031);
 // Join the narrow rear lane to the turning apron at the college.
 flat(0x86847e,K.road,236.49,.033,282.854,.736,2.952);
 for(const x of [220.33,224.16,227.85,231.53,234.77])flat(0x626367,K.plain,x,.042,222.31,.038,33.38);
 for(const z of [207.97,212.62,217.31,226.78,231.48,236.18])
  flat(0x626367,K.plain,226.71,.043,z,17.92,.052);
 for(const z of [218.83,225.47])for(let i=0;i<12;i++)
  flat(white,K.plain,218.44+1.217*i,.059,z,.65,.08);
 for(const x of [244.13,260.38,275.69,287.99]){
  drain(s,x,253.23,.048,true);
  flat(0x4c5051,K.frame,x,.042,253.23,1.035,.45)
 }
 for(const [x,z] of [[228.18,236.52],[235.3,248.11],[255.7,251.93],[290.27,243.61]])cover(s,x,z,.049);
 // Keep-clear hatching at the turn onto the print house apron.
 const l=287.56,r=296.02,n=244.42,b=249.46;
 for(const x of [l,r])flat(yellow,K.paint,x,.052,(n+b)/2,.098,b-n+.098);
 for(const z of [n,b])flat(yellow,K.paint,(l+r)/2,.052,z,r-l,.098);
 for(let i=-2;i<6;i++){
  const u=l+i*1.59,x1=Math.max(l,u),x2=Math.min(r,u+b-n);
  if(x2-x1>.1){
   const z1=n+x1-u,z2=n+x2-u;
   s.quad(yellow,K.paint,[x1,.055,z1+.057],[x2,.055,z2+.057],[x2,.055,z2-.057],[x1,.055,z1-.057])
  }
 }
 flat(yellow,K.paint,265.92,.051,252.863,49.57,.112);
 flat(0x47494b,K.metal,265.92,.044,253.499,49.57,.058)
}

function forecourt(s){
 const {K,group,flat,box,block}=s;
 group('门前轮架与白色隔栏');
 // The campus walk omits movable bikes. The fixed wheel stands and
 // dashed bay edges keep both aisles and the glass doors readable.
 for(const [x,z,n] of [[229.71,213.11,13],[230.07,231.92,14],[221.17,233.81,9],[226.18,210.13,8]])
  stands(s,x,z,n,false);
 for(const z of [209.03,217.23,227.53,236.31])flat(white,K.paint,230.13,.062,z,2.31,.063);
 for(const z of [216.53,227.71])rail(s,232.72,z,3.956);
 for(const [x,len] of [[246.34,10.32],[255.16,4.694],[269.183,8.106],[280.21,9.529]])
  rail(s,x,247.11,len,true);
 for(const [x,n] of [[246.122,12],[253.661,8],[270.44,12],[279.309,13]])stands(s,x,248.13,n);
 for(const x of [245.12,254.65,269.31,280.86]){
  box(0x344b69,K.panel,x,.325,247.183,.753,.453,.043);
  for(const y of [.596,.483])box(white,K.plain,x,y,247.212,.527,.022,.022)
 }
 // Street lamps terminate the short white fences, not the raised landing.
 for(const x of [243.26,257.24,272.89,284.68])lampPost(s,x,253.84,0,-1.354,4.475,.85);
 lampPost(s,224.282,237.732,1.124,0,4.193,.835);
 const x=288.39,z=254.083;
 box(0x743833,K.metal,x,.051,z,.742,1.88,.637);
 box(0xa44039,K.frame,x,.156,z-.302,.623,1.668,.08);
 box(0x833b35,K.metal,x,1.921,z,.804,.107,.689);
 for(let i=0;i<5;i++)box(0x592e2a,K.frame,x,.301+i*.071,z-.35,.498,.028,.016);
 box(0xd4b683,K.metal,x+.234,.961,z-.353,.04,.193,.044);
 block(x,z,.802,.719,.31)
}

function lantern(s,x,y,z){
 const {post,box,K}=s;
 const c=0xbc4434;
 post(0x8f6d4c,K.metal,x,y-.108,z,.017,.179,5);
 post(0xb94734,K.plain,x,y-.437,z,.094,.134,8,.184);
 post(c,K.lantern,x,y-.312,z,.184,.129,8,.169);
 post(0xb44133,K.plain,x,y-.186,z,.169,.102,8,.073);
 post(0xcfac65,K.metal,x,y-.468,z,.086,.049,7);
 box(0xbf5838,K.plain,x,y-.586,z,.051,.139,.041)
}

function shelter(s,l,r,h,n){
 const {K,box,quad,block}=s,x=(l+r)/2,width=r-l;
 const front=253.967,back=259.116,z=(front+back)/2;
 const H=v=>h-.087*(v-front),step=width/n;
 const p=(u,v,d=0)=>[u,H(v)+d,v];
 // Dark translucent-looking corrugated sheets with a lighter underside.
 quad(0x829596,K.zinc,p(l,back),p(r,back),p(r,front),p(l,front));
 quad(0x708281,K.panel,p(l,front,-.039),p(r,front,-.039),p(r,back,-.039),p(l,back,-.039));
 for(let j=0;j<=5;j++){
  const v=front+j*(back-front)/5;
  box(j===0?0xd0d2cb:steel,K.metal,x,H(v)-.139,v,width+.12,.105,.099)
 }
 for(let i=0;i<=n*4;i++){
  const u=l+i*step/4,main=i%4===0;
  const w=main?.082:.024;
  quad(0xa4afaf,K.metal,p(u-w,back,.013),p(u+w,back,.013),p(u+w,front,.013),p(u-w,front,.013));
  if(!main)continue;
  for(const dx of [-w,w]){
   const a=u+dx;
   const side=[p(a,front,-.247),p(a,front,-.03),p(a,back,-.03),p(a,back,-.247)];
   quad(steel,K.metal,...(dx<0?side.reverse():side))
  }
  quad(steel,K.metal,p(u-w,front,-.247),p(u+w,front,-.247),p(u+w,back,-.247),p(u-w,back,-.247));
  for(const v of [front+.289,back-.086]){
   box(0xc3c9c3,K.metal,u,.051,v,.115,H(v)-.195,.124);
   box(0x858b84,K.frame,u,.04,v,.194,.229,.201);
   block(u,v,.184,.194,.15)
  }
  if(i===n*4)continue;
  const bay=u+step/2;
  box(0x9ba7a3,K.panel,bay,.512,back,step-.085,H(back)-.701,.053);
  box(0xd4d6cd,K.metal,bay,1.22,back-.05,step,.047,.049);
  lantern(s,bay,H(front+1.047)-.121,front+1.047);
  if(i%8===0){
   box(0xe7ead9,K.light,bay,H(z)-.209,z,1.024,.043,.126);
   s.glow(bay,z,5.1,5.794,.41)
  }
  stands(s,bay,255.638,Math.floor((step-.386)/.568))
 }
 box(0x848d86,K.stone,x,.032,back,width,.491,.245);
 block(x,back,width,.245,.31)
}

// The white boundary and short shelter come into view as the walk
// leaves the long lantern roof. Break the run at the existing tree bed.
function rearShelter(s){
 const {K,group,flat,pad,box,block,quad,rod}=s;
 group('白墙边的短车棚');
 const l=239.532,r=242.064,x=(l+r)/2,H=u=>3.254-.085*(u-l);
 for(const [n,b,bays,roof] of [[259.73,273.19,5,2],[275.666,283.89,3,2]]){
  const m=(n+b)/2,step=(b-n)/bays;
  flat(0x898780,K.pave,x,.04,m,r-l+.034,b-n);
  flat(0xceb76d,K.paint,l+.075,.058,m,.084,b-n);
  pad(l-.451,n-.24,r+.08,b+.24);
  box(0x8c8a80,K.stone,r,.007,m,.228,.297,b-n);
  box(0xc4c5bc,K.panel,r,.304,m,.118,2.56,b-n);
  box(0xd1d0c4,K.metal,r,2.864,m,.217,.079,b-n+.083);
  block(r,m,.232,b-n,.26);
  const stop=n+roof*step;
  const p=(u,v,d=0)=>[u,H(u)+d,v];
  quad(0x8d9999,K.zinc,p(l,stop),p(r,stop),p(r,n),p(l,n));
  quad(0x838e8c,K.panel,p(l,n,-.041),p(r,n,-.041),p(r,stop,-.041),p(l,stop,-.041));
  for(let j=0;j<=3;j++){
   const u=l+(r-l)*j/3;
   box(steel,K.metal,u,H(u)-.145,(n+stop)/2,.096,.111,stop-n+.086)
  }
  for(let i=0;i<=bays;i++){
   const z=n+i*step;
   box(0xa0a499,K.metal,r-.084,.281,z,.119,2.602,.114);
   if(i<=roof){
    box(0xb0b8b2,K.metal,l+.132,.044,z,.096,H(l)-.168,.107);
    block(l+.132,z,.114,.122,.163);
    rod(steel,K.metal,p(l,z,-.087),p(r,z,-.087),.078,.078,4);
    rod(steel,K.metal,[l+.132,2.33,z],p(l+.841,z,-.14),.042,.042,4)
   }
   if(i<bays)stands(s,x,z+step/2,4,false)
  }
 }
}

function parkingLane(s){
 const {K,box,block,group}=s;
 group('长车棚 · 压型顶板与灯笼');
 shelter(s,241.33,256.88,3.374,4);
 shelter(s,257.28,272.84,3.542,4);
 shelter(s,273.33,287.46,3.292,4);
 group('图文店前 · 栏门与树池');
 for(const [x,z] of [[243.51,261.66],[252.33,262.31],[262.11,261.51],[271.78,261.77],[282.97,261.47],
  [299.43,229.074],[301.29,247.89]]){
  s.tree(x,z,9.6+(x%3),2.83,0);
  box(0x88867c,K.stone,x,-.073,z,1.731,.239,1.74);
  box(0x625848,K.plain,x,.158,z,1.415,.016,1.417);
  block(x,z,1.73,1.74,.58)
 }
 // Face the lane across the end of the stairs. The through road bends
 // south here, so the gate stops north of its shoulder.
 const f=frontage(s,'w',305.58),n=242.72,w=5.31,mid=n+w/2;
 for(const z of [n+.053,n+w-.053]){
  f.slab(0x716e6c,K.stone,z,-.08,0,.397,2.842,.484);
  f.slab(0x999993,K.stone,z,2.73,0,.516,.123,.608);
  f.slab(0x5b5c5b,K.metal,z,.038,0,.499,.224,.576)
 }
 f.slab(0x45494a,K.frame,mid,.049,.031,w-.376,2.232,.128);
 for(let j=0;j<37;j++)f.slab(0x616263,K.metal,n+.316+j*.13,.056,.135,.077,2.168,.083);
 for(const y of [.086,1.055,2.154])f.slab(0x4a5052,K.metal,mid,y,.162,w-.344,.096,.086);
 f.slab(0x6d6f6f,K.metal,mid,1.47,.197,.5,.383,.056);
 f.pane(0xd4cbbb,K.plain,mid,1.507,.231,.413,.289);
 block(305.58,mid,.563,w+.317,.291);
 box(0x777775,K.stone,308.971,-.143,248.09,6.731,2.407,.232);
 box(0xa6a4a0,K.stone,308.971,2.251,248.09,6.809,.11,.308);
 block(308.971,248.09,6.766,.26,.281);
 // The far wall and tree crowns are visible above the sliding gate.
 for(const [x,z,h] of [[309.69,245.76,10.33],[312.76,243.87,12.37],[312.51,220.63,11.42],
  [289.84,225.62,9.32],[290.67,219.53,11.48],[299.48,218.27,11.74],[300.67,212.31,10.58],
  [318.33,245.14,12.21],[325.92,248.61,11.79]])s.tree(x,z,h,h*.352,0);
 for(let i=0;i<6;i++){
  const z=211.21+i*2.96;
  box(0x797773,K.slat,300.975,.123,z,.163,2.213,2.914);
  box(0xb2b1a9,K.stone,300.975,2.263,z,.28,.116,2.963);
  box(0x686461,K.metal,300.975,.01,z+1.475,.272,2.51,.17)
 }
 block(300.975,218.61,.275,17.76,.142)
}
