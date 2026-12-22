import {frontage,roofEdge} from './marketFront.mjs';
import {service,waterHall,waterWing,waterAxis} from './marketPlan.mjs';
import {hedge} from './eastStreet.mjs';

// The north and south ends are distinguishable in the recent night walk.
// The lane passes the blue 88 number on the left and the four-storey
// stair stack on the right before the shops come into full view.
export function junction(s,api){
 serviceWing(s);
 trainingWing(s,api);
 westCourt(s)
}

function serviceWing(s){
 const {l,r,n,s:b}=service,{K,box,group,block,glow}=s;
 const x=(l+r)/2,z=(n+b)/2,w=r-l,d=b-n;
 group('五四楼 · 深色山墙与浅色凸窗');
 // The north wall, entrance canopy and trees belong to eastCollege.mjs.
 box(0x753c34,K.brick,x,-.56,z,w,12.981,d);
 box(0x857f79,K.stone,x,-.28,z,w+.071,.95,d+.068);
 box(0xc8c1b1,K.stone,x,12.398,z,w+.431,.273,d+.53);
 box(0x736d64,K.zinc,x,12.66,z,w-.26,.1,d-.16);
 roofEdge(s,service,12.663);
 const side=frontage(s,'e',r),rear=frontage(s,'s',b),west=frontage(s,'w',l);
 const north=frontage(s,'n',n);
 side.slab(0xd2ccc0,K.panel,z,-.38,.653,d,13.161,1.39);
 side.slab(0xe1dcd0,K.stone,z,12.668,.736,d+.291,.186,1.627);
 block(r+.668,z,1.42,d,.24);
 for(let j=0;j<4;j++){
  const y=j*3.1+.91;
  rear.slab(0xc8c2b5,K.stone,x,y+1.951,.08,w,.174,.227);
  west.slab(0xe0d9c4,K.stone,z,y+1.951,.097,d,.214,.254);
  west.window(z-.217,y-.024,1.371,1.81,2,2,.074);
  side.slab(0xb1ada5,K.stone,z,y+1.949,1.419,d,.165,.209);
  for(let i=0;i<9;i++)rear.window(l+1.843+i*3.547,y,1.962,1.728,2,i+j*9,.065,j===0);
  for(let i=0;i<4;i++){
   const u=n+1.863+i*3.792;
   if(i<3&&j!==0)north.condenser(l+3.55+(i*2+(j%2))*3.55,y+.72,.486);
   side.window(u,y,2.05,1.76,2,i+5*j,1.402,j===0);
   if(i<3)side.condenser(u+1.761,y+.83,1.446)
  }
 }
 for(const t of [n+.348,b-.371])side.slab(0xbcb8a8,K.metal,t,.122,1.514,.126,12.314,.141);
 for(let i=0;i<4;i++)rear.condenser(l+3.556+7.115*i,1.884,.089);
 for(const [t,width] of [[n+.626,1.247],[z+.797,.366],[b-.547,1.247]]){
  west.slab(0xd9d2b9,K.stone,t,-.04,.152,width,12.614,.31)
 }
 west.slab(0xcfc5b0,K.panel,z,-.014,.104,d,.844,.269);
 west.slab(0xe1daca,K.panel,z,12.046,.174,d+.195,.63,.281);
 west.slab(0x612d2a,K.metal,n+1.842,1.672,.244,.874,.487,.118);
 west.label('五四楼',n+1.842,1.918,.318,.738,.274,'#f4d8ab');
 north.slab(0xc5c4b7,K.panel,l+10.97,2.831,2.808,5.757,.307,.105);
 north.label('五四楼',l+10.97,2.978,2.872,1.313,.292,'#814435');
 for(const t of [n+.42,z+1.436]){
  west.slab(0x545752,K.frame,t,.792,.543,.194,2.564,.19);
  west.slab(0xf7e2b7,K.light,t,3.271,.616,.501,.21,.347);
  glow(l-.96,t,4.221,3.28,.49)
 }
 block(l-.114,z,.352,d,.191);
 // Two backlit notices seen between the four-storey gable and the
 // residence. No timetable or advert is inferred from a blown-out panel.
 const a=175.289,q=385.395;
 for(let i=0;i<2;i++){
  const b=q+1.624*i;
  box(0x545954,K.metal,a,.511,b,.154,1.312,1.621);
  box(0xe4e4cd,K.glow,a-.081,.598,b,.032,1.122,1.471);
  for(let j=0;j<4;j++)box(0x87958a,K.frame,a-.103,.797+j*.194,b+.099,.025,.064,1.025-.075*j);
  box(0x5c7471,K.metal,a-.104,1.574,b,.022,.121,1.357)
 }
 for(const t of [q-.741,q+2.374])box(0x626c6c,K.metal,a,0,t,.116,1.869,.106);
 block(a,q+.812,.24,3.256,.12);
 glow(a-.46,q+.814,3.36,5.83,.275)
}

// South return of building 88. A nearly blind brick wall faces the
// ball courts. The long side, with white sills and projecting windows,
// faces the cross street.
function trainingWing(s,api){
 const {K,box,group,glow,block}=s;
 const {l,r,n,s:b}=waterWing,x=(l+r)/2,z=(n+b)/2,w=r-l,d=b-n;
 const west=frontage(s,'w',l),north=frontage(s,'n',n),south=frontage(s,'s',b),east=frontage(s,'e',r);
 const trim=0xdbcbb7,clay=0x88533f;
 group('88号楼 · 蓝色竖牌与红砖楼南翼');
 box(clay,K.brick,x,-.476,z,w,16.144,d);
 box(0xbab1a0,K.stone,x,15.634,z,w+.52,.305,d+.41);
 box(0x86786a,K.zinc,x,15.932,z,w-.281,.095,d-.236);
 box(0x775044,K.brick,x,-.132,z,w+.094,.673,d+.126);
 // The gable is a lighter ochre than the long brick elevation. Double
 // courses continue across the blue letters above the stair windows.
 west.pane(0x99725d,K.brick,z,.541,.021,d,15.09);
 for(let j=0;j<5;j++){
  const y=j*3.119;
  for(const h of [.803,2.683]){
   west.pane(trim,K.metal,z,y+h,.083,d,.066);
   if(h<1)west.pane(trim,K.metal,z,y+h+.251,.083,d,.071);
   east.pane(trim,K.metal,z,y+h,.078,d,.067);
   south.pane(trim,K.metal,x,y+h,.077,w,.057)
  }
  west.pane(0xe0d4bf,K.stone,n+2.947,y+1.545,.125,.699,.903);
  west.pane(0x313738,j===2?K.lit:K.window,n+2.947,y+1.548,.156,.581,.693);
  if(!j)for(let k=0;k<3;k++)west.pane(0x9f9685,K.metal,n+2.947,y+1.726+.16*k,.17,.573,.025);
  for(const u of [z-1.996,z+1.883])east.window(u,y+.973,1.646,1.603,2,j,.072);
  for(let i=0;i<8;i++){
   const a=l+1.879+(w-3.79)*i/7;
   if(i===5&&j<2)continue;
   south.window(a,y+.975,1.87,1.639,2,i*7+j,.064,j===0);
   if(i<7&&(i+j)%3!==0)south.condenser(a+1.55,y+1.129,.132)
  }
  const mid=(l+waterHall.l)/2;
  north.slab(trim,K.stone,mid,y+.672,.063,waterHall.l-l,.184,.182);
  north.window(mid,y+.988,waterHall.l-l-.66,1.661,10,j+4,.081,j===0)
 }
 const blue='#233866',u=n+1.62;
 for(const [i,t] of [...'水利与智能工程学院'].entries())
  west.label(t,u,14.46-i*.899,.182,.834,1.022,blue,'serif');
 s.sign('College of Water Resources and Intelligence Engineering',l-.18,10.864,u-.743,7.963,.326,'westDown',blue);
 // The address plate aligns with the second stair window.
 west.slab(0xe9dfc9,K.panel,u,4.762,.122,1.516,.741,.084);
 west.pane(0x243449,K.frame,u-.292,4.79,.181,.888,.68);
 west.label('清华东路',u-.292,5.301,.197,.805,.299,'#f5f2d7');
 west.label('17号院',u-.292,4.967,.197,.705,.299,'#f5f2d7');
 west.label('88',u+.446,5.139,.193,.491,.635,'#4f2626');
 west.slab(0x4e5152,K.frame,b-.231,3.88,.193,.291,.115,.484);
 s.post(0xc7c4ac,K.metal,l-.404,3.737,b-.221,.131,.213,8);
 for(const t of [l+.68,r-.382])south.slab(0x856e5b,K.metal,t,.139,.188,.096,15.564,.116);
 const entry=l+1.879+5*(w-3.79)/7;
 south.slab(0x485154,K.frame,entry,-.028,.198,3.323,3.111,.369);
 south.pane(0x566363,K.entry,entry,.111,.404,3.101,2.731);
 for(let i=-1;i<=1;i++)south.slab(0xd4cab8,K.metal,entry+i*.946,.107,.463,.061,2.718,.061);
 south.slab(0xd5d0c3,K.stone,entry,2.861,1.026,5.906,.442,2.158);
 south.slab(0xe4decd,K.stone,entry,3.289,.468,4.662,.78,.972);
 south.slab(0x474641,K.frame,entry,4.054,.389,4.629,1.865,.869);
 south.window(entry,4.127,4.376,1.739,4,2,.835);
 south.slab(0xffe5b4,K.glow,entry,2.816,1.773,4.479,.049,.081);
 block(entry,b+.213,3.351,.483,.372);
 glow(entry,b+1.635,6.663,4.38,.577);
 hedge(s,api,l-1.035,z+.565,1.226,7.321,.474)
}

// Preserve an accessible cut between the white stone bollards. Rings
// taper towards both poles rather than stretching local-grid spheres.
function westCourt(s){
 const {K,group,pad,flat,box,post,block,tree,glow}=s;
 const {l,n,s:b}=waterHall,z=waterAxis;
 group('88号楼 · 雪松小院与门前石球');
 pad(168.581,n-.51,l+.25,b+.11);
 flat(0xb8a293,K.pave,(l+169.113)/2,.043,z,l-169.113,b-n+.36);
 for(const d of [-1,1]){
  flat(0xcac2b1,K.stone,(l+169.113)/2,.054,z+d*3.973,l-169.113,.24);
  for(const x of [171.352,174.332]){
   const u=z+d*2.973;
   post(0xb1ab97,K.stone,x,.035,u,.353,.179,10,.279);
   for(let j=0;j<5;j++){
    const angle=i=>(i/5-.5)*Math.PI;
    post(0xd7cdb4,K.stone,x,.554+.362*Math.sin(angle(j)),u,
     Math.max(.047,.367*Math.cos(angle(j))),.362*(Math.sin(angle(j+1))-Math.sin(angle(j))),10,
     Math.max(.047,.367*Math.cos(angle(j+1))))
   }
   block(x,u,.638,.646,.267)
  }
 }
 for(const [x,t,h,r] of [[175.31,305.94,10.437,3.13],[182.17,307.858,13.128,3.876]]){
  box(0x6b7747,K.grass,x,.074,t,5.24,.192,5.816);
  box(0xb0a392,K.stone,x,-.026,t,5.43,.209,6.024);
  tree(x,t,h,r,4);block(x,t,5.43,6.024,.094)
 }
 const g=frontage(s,'w',l);
 g.slab(0x414d54,K.frame,z,3.411,.491,7.681,12.219,.23);
 for(let j=0;j<4;j++){
  const y=4.223+j*2.79;
  g.pane(0x3e596c,j===0?K.lit:K.glass,z,y,.617,7.523,2.548);
  for(let i=-2;i<=2;i++)g.slab(0x454a51,K.metal,z+1.317*i,y,.671,.055,2.613,.083)
 }
 g.slab(0xb4b2a4,K.panel,z,3.12,1.417,8.481,1.363,2.316);
 g.label('中国－以色列国际农业研究培训中心',z,3.966,2.601,7.914,.541,'#775a2a');
 g.pane(0x806645,K.metal,z,3.493,2.613,7.431,.06);
 glow(l-3.117,z,7.865,9.691,.48)
}
