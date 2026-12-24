// Garden walk, east–west axis. In the archived walk (06:38–06:45) the
// pavilion has three bays, curved seat backs and a painted tie at each post.
// Dimensions and the partially obscured ridge are estimates.
const vermilion=0x9b3927,redwood=0x7a3427,umber=0x57241d;
const indigo=0x193959,jade=0x246451,ochre=0xe2b75f,ivory=0xe5d6ac;
const piers=[-3,-1,1,3],sides=[-1,1],col=2.112;

function seats(s,x,z){
 const {box,quad,block,K}=s;
 for(const side of sides){
  const at=d=>z+side*d;
  // Continuous mortised seats inboard of the round posts.
  box(redwood,K.wood,x,.439,at(1.899),6.19,.078,.426);
  box(0xa05532,K.wood,x,.499,at(1.893),6.213,.035,.436);
  box(umber,K.wood,x,.377,at(1.728),6.124,.082,.051);
  box(redwood,K.wood,x,.954,at(2.246),6.132,.071,.143);
  box(0xaf6037,K.wood,x,1.018,at(2.24),6.159,.027,.129);
  block(x,at(1.992),6.183,.634,.18);
  for(let i=-3;i<=3;i++){
   box(redwood,K.wood,x+i,.073,at(1.908),.098,.373,.311);
   box(umber,K.wood,x+i,.073,at(1.908),.159,.077,.362)
  }
  // A shallow bend at the waist of each slat is visible from the side paths.
  for(const bay of [-2,0,2])for(let i=-4;i<=4;i++){
   const u=x+bay+i*.182;
   const pts=(y,d)=>[[u-.036,y,at(d)],[u+.036,y,at(d)]];
   const [a,b]=pts(.493,2.028),[c,d]=pts(.702,2.077),[e,f]=pts(.984,2.25);
   quad(redwood,K.wood,a,b,d,c);quad(redwood,K.wood,b,a,c,d);
   quad(vermilion,K.wood,c,d,f,e);quad(vermilion,K.wood,d,c,e,f)
  }
  // Short returns at either end leave a 2.18 m clear passage.
  for(const dir of sides){
   const u=x+dir*3;
   box(0x9b492b,K.wood,u,.449,at(1.396),.401,.082,.61);
   box(umber,K.wood,u,.073,at(1.193),.312,.385,.093);
   block(u,at(1.396),.41,.619,.12)
  }
 }
}

// Flat colour inlays sit directly on the beams. Geometry is shared by
// both directions of travel and needs no photo textures or extra draws.
function tie(s,x,z){
 const {box,quad,K}=s;
 box(indigo,K.paint,x,2.549,z,.248,.392,4.551);
 box(jade,K.paint,x,2.91,z,.307,.135,4.726);
 box(ochre,K.paint,x,2.533,z,.269,.033,4.573);
 for(const side of sides){
  const point=(u,y,d)=>[x+side*d,y,z-side*u];
  const panel=(c,d,y,w,h,cut)=>{
   const p=(u,v)=>point(u,2.746+y+v,d);
   quad(c,K.paint,p(-w+cut,-h),p(w-cut,-h),p(w-cut,h),p(-w+cut,h));
   for(const dir of sides){
    const a=p(dir*(w-cut),-h),b=p(dir*w,-h+cut),t=p(dir*w,h-cut),f=p(dir*(w-cut),h);
    if(dir>0)quad(c,K.paint,a,b,t,f);else quad(c,K.paint,b,a,f,t)
   }
  };
  panel(ochre,.132,0,1.259,.155,.097);
  panel(jade,.138,0,1.195,.151,.104);
  panel(ivory,.144,0,.962,.129,.093);
  const leaf=(c,u,y,w,h,d)=>{
   const p=(a,b)=>point(u+a,2.746+y+b,d);
   quad(c,K.paint,p(-w,0),p(0,-h),p(w,0),p(0,h))
  };
  for(const hand of sides){
   const end=hand*1.583;
   leaf(ochre,end,0,.266,.128,.137);
   leaf(jade,end,0,.183,.093,.146);
   leaf(ivory,end,0,.076,.059,.151);
   for(let i=0;i<3;i++)leaf(jade,hand*(.268+i*.2),i===1?.044:-.022,.129,.046,.15)
  }
  leaf(0x994024,0,0,.193,.088,.154);
  leaf(ochre,0,0,.078,.055,.16)
 }
}

function framing(s,x,z){
 const {box,block,post,K}=s;
 for(const side of sides){
  const v=z+side*col;
  box(jade,K.paint,x,2.595,v,6.468,.232,.216);
  box(ochre,K.paint,x,2.566,v,6.372,.038,.241);
  box(indigo,K.paint,x,2.824,v,6.404,.12,.249);
  box(redwood,K.wood,x,3.022,v,7.837,.137,.148);
  // Open fret below the lintel, only between the posts.
  box(redwood,K.wood,x,2.367,v,6.053,.047,.055);
  for(const i of [-2,0,2])for(let j=-2;j<=2;j++){
   const u=x+i+j*.325;
   box(0x31685a,K.paint,u,2.406,v,.029,.169,.039);
   box(0x31685a,K.paint,u+.064,2.471,v,.143,.031,.042)
  }
 }
 for(const u of piers){
  tie(s,x+u,z);
  for(const side of sides){
   const v=z+col*side;
   post(0xaba597,K.granite,x+u,.073,v,.182,.136,10,.173);
   post(0xc5bcaa,K.stone,x+u,.207,v,.179,.083,10,.142);
   post(vermilion,K.wood,x+u,.282,v,.136,2.341,14,.123);
   block(x+u,v,.328,.328,.164);
   box(redwood,K.wood,x+u,2.454,v,.3,.147,.318);
   box(ochre,K.paint,x+u,2.516,v,.352,.054,.353);
   box(jade,K.paint,x+u,2.563,v,.379,.197,.402);
   box(ochre,K.paint,x+u,2.624,v,.393,.071,.411);
   box(jade,K.paint,x+u,2.896,v,.444,.245,.456)
  }
 }
}

// Grey barrel tiles with a shallow concave pitch. The top, bargeboards,
// laths and warm timber soffit all follow the same sectional profile.
function tiledRoof(s,x,z){
 const {quad,box,K}=s;
 const widths=4.03,eave=3.24,runs=[0,.247,.529,.777,1];
 const rise=t=>3.078+1.193*t**1.63;
 for(const side of sides){
  const p=(u,t,h=0)=>[x+u,rise(t)+h,z+side*eave*(1-t)];
  const sheet=(c,k,sign,a,b,d,f)=>sign===1?quad(c,k,a,b,d,f):quad(c,k,b,a,f,d);
  for(let i=1;i<runs.length;i++){
   const a=runs[i-1],b=runs[i];
   const skin=(u,v,h,g,c,k,face=side)=>{
    sheet(c,k,face,p(u,a,h),p(v,a,g),p(v,b,g),p(u,b,h))
   };
   skin(-widths,widths,0,0,0x526265,K.tile);
   skin(-widths,widths,-.151,-.151,0x673127,K.wood,-side);
   for(let j=-17;j<=17;j++){
    const u=j*.228;
    skin(u-.061,u,.001,.042,0x637072,K.tile);
    skin(u,u+.061,.042,.001,0x3c4b50,K.tile);
    if(i<=2)skin(u-.023,u+.023,-.17,-.17,0xb26843,K.wood,-side)
   }
   for(const dir of sides){
    const u=dir*widths;
    sheet(vermilion,K.wood,dir*side,p(u,a,-.219),p(u,b,-.219),p(u,b,.004),p(u,a,.004));
    sheet(0x4b585c,K.tile,dir*side,p(u,a,.002),p(u,b,.002),p(u,b,.098),p(u,a,.098));
    skin(dir>0?u-.094:u,dir>0?u:u+.094,.098,.098,0x758082,K.tile);
    const v=u-dir*.094;
    sheet(0x39484d,K.tile,-dir*side,p(v,a,-.002),p(v,b,-.002),p(v,b,.098),p(v,a,.098))
   }
  }
  box(0x723124,K.wood,x,rise(0)-.204,z+side*(eave-.043),widths*2-.016,.203,.088);
  box(0x48585b,K.tile,x,rise(0)-.039,z+side*eave,widths*2+.021,.066,.077);
  for(const t of [.529,.777]){
   box(redwood,K.wood,x,rise(t)-.271,z+side*eave*(1-t),widths*2-.098,.131,.147)
  }
 }
 box(0x3f4e52,K.tile,x,rise(1)-.072,z,widths*2,.19,.349);
 box(0x617173,K.tile,x,rise(1)+.096,z,widths*2+.047,.071,.252);
 box(umber,K.wood,x,rise(1)-.316,z,widths*2-.094,.19,.166);
 for(const u of piers){
  box(jade,K.paint,x+u,3.032,z,.194,.685,.21);
  box(vermilion,K.wood,x+u,3.666,z,.143,.307,.164);
  box(indigo,K.paint,x+u,3.187,z,.183,.176,3.208);
  box(ochre,K.paint,x+u,3.191,z,.195,.031,3.216);
  box(jade,K.paint,x+u,3.53,z,.205,.174,1.578)
 }
}

export function westPavilion(s,api,x,z){
 const {box,group,pad,K}=s;
 group('林间小亭 · 石台与美人靠');
 box(0xc1bbae,K.granite,x,-.156,z,6.94,.229,5.36);
 pad(x-3.47,z-2.68,x+3.47,z+2.68);
 seats(s,x,z);
 group('林间小亭 · 朱柱和彩梁');
 framing(s,x,z);
 group('林间小亭 · 青瓦与檐下');
 tiledRoof(s,x,z)
}
