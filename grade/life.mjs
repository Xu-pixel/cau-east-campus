// Parking groups seen in the December walk. Units are metres. In each vehicle
// u points forward, v points to the rider's right, and h is above the paving.
export function winterFleet({courtSpan,webLOD,box,flat,face,front,tube,post,oval,hoop,block,halo,sign,tree,group,pick,tone,R,rnd,K,info,blender,map,plants,sedan,cycle,bin}){
  const {PI,cos,sin,abs,min,max,floor,sign:sgn}=Math,turn=PI*2;
  const {plain,metal,glass}=K,cloth=K.wintercoat??plain;
  const sides=[-1,1],tire=0x232427,sidewall=0x303137,rubber=0x222329,ash=0x424449,
        vinyl=0x27282d,iron=0x343840,alloy=0x999d9d,chrome=0xd8d8d1,ivory=0xeee4ca,
        reflector=0xb6222b,gold=0xffaa32,black=0x181b20;
  // This seed is independent of the architecture and planting passes.
  let seed=0x121526;
  const dice=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296),
        range=(a,b)=>a+(b-a)*dice(),one=xs=>xs[floor(xs.length*dice())];
  const enamels=[0xe6ddd2,ivory,0xf6ede1,0xb0b9bf,0xe2baab,0x272a31,0x303139,
    0x808790,0xb7d9ce,0x89b5ad,0x727d88,0x862732,0xc0b2c1,0xc3d4d6,0xf3e8d9,0x4a5159];
  const quilts=[0xb7abbb,0xdfb9b5,0xc4ced0,0x8593a9,0xd5c5bc,0xeae1d4,0x383941,0xd7d0bb,
    0x9fb09c,0x7b3940,0xb7c6b9,0x484d58,0x353947,0xc7bac9,0xc2a69b,0x272835,0x6a6270];
  const shared=[0xffc122,0x47c9b6,0x24b5b2,0xf1b80b,0x37b2d7];
  const cycles=[0x25292f,0x354049,0x2e3844,0x3e424b,0x677583,0xc4cbc8,0x8d3447,0x437485,0xd6dbd6];
  const tyreCount=[12,16,24],shellCount=[6,8,14],rodCount=[3,4,6];
  const signedPow=(a,p)=>sgn(a)*abs(a)**p;

  function local(v){
    const {x,y,z,angle,lean,steer,scale,fork,detail}=v,A=cos(angle),B=sin(angle);
    const sn=sin(steer),cs=cos(steer);
    const P=(u,h,t=0)=>{
      t+=h*lean;
      return [x+(A*u-B*t)*scale,y+h*scale,z+(B*u+A*t)*scale]
    };
    // The fork, grips, mirrors and basket rotate together about the headset.
    const swing=axis=>(u,h,t=0)=>{
      const d=u-axis;
      return P(axis+d*cs-t*sn,h,t*cs+d*sn)
    };
    const W=swing(fork),H=swing(.36);
    const line=(c,p,q,r,r2=r,n=rodCount[detail],cap=false,k=metal,F=P)=>
      tube(c,k,F(...p),F(...q),r*scale,r2*scale,n,cap);
    function strip(c,k,a,b,loop=false){
      for(let i=0;i<a.length-1+Number(loop);i++){
        const j=(i+1)%a.length;
        face(c,k,a[i],b[i],b[j],a[j]);
      }
    }
    function cap(c,k,p,up){
      for(let j=1;j+1<p.length;j++)face(c,k,p[0],p[up?j+1:j],p[up?j:j+1]);
    }
    // Lofts have independent section centres and an optional fore-aft rake.
    // A low exponent leaves a broad flat flank, a higher one rounds the saddle.
    function loft(c,k,sections,e=.66,n=shellCount[detail],F=P,closed=true){
      let last;
      for(const [u,h,len,width,rake=0,shade=1,offset=0] of sections){
        const row=[];
        for(let i=0;i<n;i++){
          const a=turn*i/n,du=signedPow(cos(a),e);
          row.push(F(u+du*len,h+du*rake,offset+signedPow(sin(a),e)*width));
        }
        if(last)strip(shade===1?c:tone(c,shade),k,last,row,true);
        else if(closed)cap(tone(c,.7),k,row,false);
        last=row;
      }
      if(closed)cap(c,k,last,true);
    }
    function slab(c,k,u,h,v,a,b,d,F=P){
      const row=y=>[F(u+a,y,v+d),F(u-a,y,v+d),F(u-a,y,v-d),F(u+a,y,v-d)];
      const p=row(h),q=row(h+b);
      strip(c,k,p,q,true);face(c,k,...p);face(c,k,...q.reverse())
    }
    // Concentric bezels, reflectors, mirrors and lenses normal to the u-axis.
    function lens(F,u,y,z,w,h,depth,c,l,n=detail===2?14:8,forward=1,kind=glass){
      const rim=(x,r)=>Array.from({length:n},(_,i)=>{
        const a=turn*i/n;return F(u+x*forward,y+h*r*cos(a),z+w*r*sin(a)*forward)
      });
      let p=rim(-depth,.74),q=rim(0,1),r=rim(.003,.78);
      cap(c,plain,p,true);strip(c,plain,q,p,true);
      strip(detail===2?alloy:c,metal,r,q,true);cap(l,kind,r,false);
    }
    function stay(c,pts,r,k=metal,F=P,n=rodCount[detail]){
      let last;
      for(const p of pts){
        const q=F(...p);
        if(last)tube(c,k,last,q,r*scale,r*scale,n,false);
        last=q
      }
    }
    return {P,W,H,line,strip,loft,slab,lens,stay};
  }
  function wheel(v,m,front){
    const {detail:d,kind,body,accent,r,fork,rear,bike}=v;
    const {P,W,line}=m,axle=front?fork:rear,F=front?W:P;
    const road=kind==='road',hire=kind==='hire',small=kind==='step',
          rim=hire?body:road?0x616268:bike?alloy:chrome;
    const w=bike?(road?.028:.023):small?.044:.052;
    const n=bike&&d===0&&!blender?16:tyreCount[d],inner=r-(bike?.049:small?.079:.089),mid=inner+(bike?.018:.023);
    const pt=(a,R,t)=>F(axle+R*cos(a),r+R*sin(a),t);
    // One shared profile from one rim bead, over the tread, to the other bead.
    // The spokes sit in the air gap between the beads.
    function profile(rings,count,a,b){
      let previous;
      for(let i=0;i<=count;i++){
        const angle=a+(b-a)*i/count,row=rings.map(([R,t])=>pt(angle,R,t));
        if(i)for(let j=1;j<rings.length;j++)
          face(rings[j][2],rings[j][3]??plain,previous[j-1],row[j-1],row[j],previous[j]);
        previous=row;
      }
    }
    const section=[[inner,-w*.66],[mid,-w*.91,rim,metal]];
    if(d===2)section.push([r-w*.41,-w,sidewall]);
    section.push([r,-w*.54,tire],[r,w*.54,tire]);
    if(d===2)section.push([r-w*.41,w,tire]);
    section.push([mid,w*.91,sidewall],[inner,w*.66,rim,metal]);
    if(d>0)section.push([inner,-w*.66,iron]);
    profile(section,n,0,turn);
    if(!road){
      const start=(front?.04:-.06)*PI,end=(front?.85:.998)*PI;
      const c=front?accent:bike?body:iron,t=w*1.38,R=r+(bike?.021:.031);
      const sh=[[r+.007,-t],[R,-t*.86,c,metal],[R,t*.86,c,metal],[r+.007,t,c,metal]];
      if(d===2&&!bike){
        sh.splice(1,2,[R,-t*.86,c,metal],[R+.019,-.43*t,c,metal],[R+.019,.43*t,c,metal],[R,t*.86,c,metal]);
        sh[0]=[r-.032,-t];sh[sh.length-1]=[r-.032,t,c,metal]
      }
      profile(sh,Math.ceil(n*(end-start)/turn),start,end)
    }
    const spindle=bike?.063:.078,hub=bike?(front?.022:.035):(front?.048:.092);
    const axis=(c,a,b,rad,n,mat=metal)=>line(c,[axle,r,a],[axle,r,b],rad,rad,n,true,mat,F);
    axis(bike?alloy:iron,-spindle,spindle,hub,d===2?12:6);
    if(bike){
      const n=[6,9,15][d];
      for(let i=0;i<n;i++){
        const a=i*PI/n+.089,t=i%2===1?.019:-.019,dx=(inner+.006)*cos(a),dy=(inner+.006)*sin(a);
        if(d===2){
          for(const s of sides)line(alloy,[axle+s*dx,r+s*dy,0],[axle-s*.017*sin(a),r+s*.017*cos(a),s*t],.0019,.0019,3,false,metal,F);
        }else line(alloy,[axle-dx,r-dy,-t],[axle+dx,r+dy,t],.0028,.0028,3,false,metal,F);
      }
      if(d>0){
        const a=front?1.18:3.68;
        face(gold,plain,pt(a-.18,.195,0),pt(a+.18,.195,0),pt(a+.18,.218,0),pt(a-.18,.218,0));
      }
    }else{
      const spokes=front?6:5;
      for(let i=0;i<spokes;i++){
        const a=turn*i/spokes,span=front?.161:.235;
        for(const s of sides){
          const D=hub*.87,t=s*w*.53;
          const p=pt(a-.18,D,t),q=pt(a+.07,inner+.005,t),u=pt(a+span+.12,inner+.005,t),b=pt(a+.42,D,t);
          face(i%2?alloy:chrome,metal,p,q,u,b);
          if(d>0)face(ash,metal,q,p,pt(a-.18,D,0),pt(a+.07,inner+.005,0));
        }
      }
      if(d===2){
        for(const s of sides){
          axis(alloy,.078*s,.084*s,hub*.73,10);
          axis(iron,.084*s,.091*s,.013,6);
        }
        if(front){
          profile([[.065,.033],[.091,.033,alloy,metal]],16,0,turn);
          for(let i=0;i<6;i++){
            const a=turn*i/6;
            face(alloy,metal,pt(a,.043,.033),pt(a+.22,.043,.033),pt(a+.49,.066,.033),pt(a+.38,.066,.033));
          }
        }
      }
    }
  }

  // Tapered wire shopping basket with a folded lip and handle.
  function basket(v,m){
    const {detail:d,kind}=v,{H,line,slab,stay}=m;
    const u=.576,h=v.bike?.748:.663,height=v.bike?.221:.205;
    const c=v.basket,w=v.bike?.189:.18,a=.151,grid=[3,5,8][d];
    const ring=t=>[u,h+t*height,a*(.782+t*.218),w*(.76+.24*t)];
    slab(c,plain,u,h,0,a*.792,.017,w*.777,H);
    for(const s of sides){
      line(iron,[.397,h+.044,s*.063],[u+.038,h,s*.108],.011,.011,4,false,metal,H);
    }
    for(const t of d===2?[.41,.78,1]:[1]){
      const [x,y,b,l]=ring(t);
      const path=[[x+b,y,l],[x-b,y,l],[x-b,y,-l],[x+b,y,-l],[x+b,y,l]];
      stay(c,path,t===1?.01:.0045,plain,H,4)
    }
    for(const s of sides){
      for(let i=0;i<grid;i++){
        const q=i*2/grid-1;
        for(const lateral of [true,false]){
          const p=t=>{
            const [x,y,b,l]=ring(t);return lateral?[x+s*q*b,y,s*l]:[x-s*b,y,s*q*l]
          };
          line(c,p(.02),p(1),.0048,.0045,3,false,plain,H)
        }
      }
    }
    if(v.kind==='hire'||d===2){
      slab(c,plain,u+a-.006,h+.061,0,.007,.107,.066,H);
      const x=u+a+.002;
      face(v.kind==='hire'?v.body:alloy,metal,H(x,h+.087,-.045),H(x,h+.126,-.045),H(x,h+.126,.045),H(x,h+.087,.045));
    }
  }
  function pedals(v,m,u,h){
    const {P,line,slab}=m,d=v.detail,a=v.pedal;
    const n=d===2?14:6;
    line(alloy,[u,h,-.062],[u,h,.06],.036,.036,6,true);
    line(v.kind==='hire'?v.body:ash,[u,h,.055],[u,h,.071],.089,.089,n,true);
    if(d===2){
      line(alloy,[u,h,.071],[u,h,.076],.069,.069,n,true);
      line(iron,[u,h,.076],[u,h,.081],.057,.057,n,true);
    }
    for(const s of sides){
      const U=u+s*.157*cos(a),H=h+s*.157*sin(a);
      line(iron,[u,h,.079*s],[U,H,.085*s],.016,.011,4);
      slab(black,plain,U,H-.013,.121*s,.042,.026,.05);
      if(d>0){
        slab(gold,plain,U+.043,H-.006,.128*s,.003,.012,.033);
        const X=v.rear,Y=v.r;
        line(ash,[u,h+s*.082,.064],[X,Y+s*.026,.064],.005,.006,3);
        if(s>0&&v.kind!=='road'){
          face(v.kind==='hire'?v.body:iron,metal,P(X-.037,Y-.017,.073),P(u+.063,h-.008,.073),
            P(u+.052,h+.094,.073),P(X-.021,Y+.045,.073));
        }
      }
    }
  }
  function bicycle(v,m){
    const {kind,detail:d,body:c,r,fork:f,rear:b,seatHeight:h}=v;
    const {P,H,line,slab,stay,loft,lens}=m,road=kind==='road',hire=kind==='hire';
    const stem=road?.928:1.035,bar=road?.32:.284,saddle=road?-.239:-.268;
    const center=[-.068,.301],seat=[saddle,h],head=[.365,.823];
    // The diamond frame is triangulated about the bottom bracket. The hire
    // bikes have a low, curved step-through tube and a lock over the rear tyre.
    line(c,center,[-.223,.752],.025,.018);
    line(alloy,[-.216,.724],seat,.016);
    for(const s of sides){
      line(c,[b,r,s*.051],[-.069,.298,s*.038],.015,.013);
      line(c,[b,r,s*.055],[-.205,.706,s*.012],.013,.011);
      line(road?ash:c,[f,r,s*.056],[.456,.55,s*.05],.014,road?.022:.015);
      line(road?chrome:c,[.456,.55,s*.05],[.393,.693,s*.031],.013,.016);
    }
    if(road){
      line(c,center,[.406,.656],.029,.034);
      line(c,[-.198,.688],head,.022,.027);
      line(iron,[.398,.664,-.067],[.398,.664,.067],.024);
      if(d>0){
        line(0xccd458,[.134,.443],[.263,.549],.033,.036);
        line(0xd4d2c8,[.028,.412],[.168,.516],.006,.006,3);
        line(iron,[.398,.649,-.075],[.398,.649,.075],.019,.019,5,true);
      }
    }else{
      line(c,center,[.08,.316],.034,.031);
      line(c,[.073,.316],[.221,.399],.031,.029);
      line(c,[.215,.392],[.398,.692],.028,.038);
      if(!hire)line(c,[-.19,.643],[.38,.751],.017,.02);
      if(hire){
        for(const s of sides)line(iron,[-.36,.594,.081*s],[-.383,.664,.057*s],.032,.037);
        slab(iron,plain,-.384,.656,0,.048,.042,.081);
        slab(0xf4f2e5,plain,-.386,.698,0,.025,.003,.029);
        line(0xf5f6ea,[.261,.464],[.313,.553],.034,.035);
      }else{
        for(const s of sides)line(alloy,[b,r,s*.066],[-.631,.721,.072*s],.011);
        slab(iron,metal,-.556,.702,0,.217,.031,.079);
        slab(reflector,plain,-.778,.684,0,.012,.041,.051);
      }
    }
    line(c,[.412,.625],head,.036,.031);
    line(road?ash:chrome,head,[.334,stem],.017,.016);
    // Black vinyl saddle, broader at the rear, with a tucked-in nose.
    loft(v.seat,plain,[[saddle-.008,h-.025,.099,.069,.004],[saddle-.013,h+.01,.122,.096,-.005],
      [saddle-.023,h+.037,.108,.077,-.002]],.79);
    line(v.seat,[saddle-.016,h+.009],[saddle+.145,h+.024],.035,.016,6,true,plain);
    const L=road?.388:.302;
    line(ash,[.334,stem],[L,stem+.045],.02);
    line(road?iron:chrome,[L,stem+.045,-.153],[L,stem+.045,.153],.015,.015,5,false,metal,H);
    for(const s of sides){
      const u=L-(road?.041:.091),y=stem+(road?.048:.073),end=[u,y,bar*s];
      line(black,[L,stem+.045,.144*s],end,.021,.018,5,true,plain,H);
      if(d>0){
        line(alloy,[L,stem+.042,.154*s],[u+.056,y-.03,bar*s],.007,.005,4,false,metal,H);
        stay(black,[[L,stem+.044,.155*s],[L+.08,stem-.055,.116*s],[.46,.801,.071*s],[.39,.696,s*.042]],.004,plain,H,3);
      }
    }
    if(d>0&&!road){
      lens(H,.438,.701,0,.043,.042,.067,iron,chrome,8,1,metal);
      line(alloy,[L,stem+.045,-.116],[L,stem+.078,-.116],.026,.031,7,true,metal,H)
    }
    pedals(v,m,-.068,.301);
    if(v.basket)basket(v,m);
  }
  function saddle(v,m){
    const {detail:d,body:c,seat:leather,kind}=v,{loft,line,slab}=m,step=kind==='step';
    const n=d===2?12:8;
    if(step){
      line(ash,[-.241,.351],[-.28,.713],.048,.024);
      line(alloy,[-.265,.59],[-.28,.741],.025);
      loft(leather,plain,[[-.275,.681,.114,.101,.01],[-.277,.739,.166,.144],
        [-.278,.775,.128,.124,-.014]],.72);
      loft(leather,plain,[[-.559,.583,.133,.109],[-.556,.638,.137,.116],[-.556,.667,.113,.089]],.53);
      for(const s of sides)line(alloy,[-.27,.563,.108*s],[-.695,.573,.108*s],.024);
      slab(reflector,plain,-.707,.523,0,.018,.056,.086)
    }else{
      // A raised pillion and a low rider's seat share a slim welt.
      const foot=[[-.372,.633,.294,.161,-.035],[-.367,.67,.334,.174,-.034]];
      loft(black,plain,foot,.67,n);
      loft(leather,plain,[foot[1],[-.369,.737,.326,.176,-.034],[-.382,.764,.29,.155,-.044]],.68,n);
      if(d>0)loft(tone(leather,1.76),plain,[[-.367,.674,.337,.178,-.034],[-.367,.682,.337,.178,-.034]],.68,n,m.P,false);
      if(d===2){
        loft(leather,plain,[[-.536,.767,.139,.156,-.01],[-.538,.788,.156,.159,-.014],
          [-.545,.804,.122,.131,-.008]],.68,12);
        for(const s of sides)line(black,[-.422,.739,.175*s],[-.429,.806,.126*s],.014);
        line(ash,[-.429,.805,-.13],[-.429,.805,.13],.014)
      }
      slab(reflector,plain,-.735,.56,0,.023,.068,.103);
      for(const s of sides)line(chrome,[-.53,.644,.162*s],[-.764,.63,.136*s],.016);
      line(chrome,[-.764,.63,-.136],[-.764,.63,.136],.015)
    }
    if(v.cargo){
      const lid=v.cargo;
      for(const s of sides)line(ash,[-.532,.513,.098*s],[-.76,.766,.117*s],.021);
      loft(iron,plain,[[-.77,.706,.115,.143],[-.769,.771,.175,.198],[-.761,.866,.199,.211]],.63);
      loft(lid,metal,[[-.761,.866,.199,.211],[-.757,.928,.173,.202],[-.75,.96,.139,.163]],.63);
      loft(reflector,plain,[[-.914,.872,.048,.149],[-.906,.913,.047,.137]],.47,n);
      slab(chrome,metal,-.965,.823,0,.006,.03,.034)
    }else if(v.backrest){
      const high=step?.834:.942,b=step?-.683:-.7;
      for(const s of sides)line(chrome,[b+.046,step?.575:.644,s*.061],[b-.038,high,s*.062],.012);
      loft(leather,plain,[[b-.029,high-.068,.033,.104],[b-.036,high+.023,.046,.126],[b-.041,high+.069,.032,.101]],.53,n);
    }
  }
  function frameParts(v,m){
    const {detail:d,rear:b,fork:f,r,body:c,kind}=v;
    const {P,line,slab,stay}=m,step=kind==='step';
    for(const s of sides){
      line(iron,[b,r,.101*s],[-.12,.214,.092*s],.035,.041);
      line(ash,[f,r,.073*s],[.493,.489,.059*s],.026,.022);
      line(d===2?chrome:c,[.498,.47,.059*s],[.424,.681,.025*s],.018,.021);
      line(chrome,[b+.008,r,.106*s],[-.377,.533,.13*s],.016);
      line(iron,[b+.053,r+.083,.113*s],[-.377,.533,.131*s],.027,.025);
      if(d===2){
        // Shock-absorber coils and folding pillion rests.
        const pts=[];
        for(let j=0;j<=24;j++){
          const t=j/24,a=4*turn*t;
          pts.push([b+.044+.059*t+.035*cos(a),r+.083+.126*t-.019*cos(a),s*(.112+.031*sin(a))])
        }
        stay(alloy,pts,.006,metal,P,3);
        line(ash,[-.215,.25,.139*s],[-.307,.285,.237*s],.017,.023,5,true,plain);
      }
    }
    // A tilted green registration plate on a black mudflap.
    const offset=step?.02:0;
    line(iron,[-.591,.491],[-.751+offset,.351],.037,.028);
    slab(ash,plain,-.72+offset,.372,0,.018,.111,.055);
    function decal(yy,tt,hh,w,delta,col){
      const p=(h,t)=>P(-.753+offset+.34*(h-.324)-delta,h,t);
      face(col,plain,p(yy,tt+w),p(yy+hh,tt+w),p(yy+hh,tt-w),p(yy,tt-w))
    }
    decal(.247,0,.144,.095,0,black);
    decal(.262,0,.122,.085,.003,0xdadfd7);
    decal(.265,0,.041,.087,.005,0x266550);
    if(d>0){
      for(let j=-2;j<=2;j++){
        decal(.318,j*.027,.026,.005,.006,0x47635b);
        decal(.355,j*.027,.01,.008,.006,0x47635b);
      }
    }
  }
  function fairing(v,m){
    const {detail:d,kind,body:c,accent:t,trim}=v;
    const {P,loft,line,slab,lens}=m,step=kind==='step',retro=kind==='retro';
    // A slim rocker panel surrounds the recessed non-slip footboard.
    loft(step?c:trim,step?metal:plain,[[.032,.13,.326,.141],[.033,.172,.35,.172],
      [.031,.239,.346,.172]],.46);
    loft(ash,plain,[[.031,.237,.339,.162],[.021,.256,.32,.165]],.48);
    if(d===2)for(let j=-3;j<=3;j++)slab(black,plain,.045,.257,j*.039,.183,.005,.007);
    if(step){
      // Low open e-bike with removable pack behind the seat post.
      line(c,[-.155,.198],[-.268,.527],.052,.07);
      line(c,[.294,.204],[.431,.629],.048,.053);
      line(c,[.452,.49],[.366,.913],.057,.045);
      loft(c,metal,[[-.436,.453,.236,.116],[-.442,.55,.264,.14],[-.433,.579,.222,.128]],.51);
      loft(v.pack,plain,[[-.285,.256,.088,.136],[-.306,.56,.109,.144],[-.298,.596,.082,.125]],.55);
      if(d>0)for(const s of sides){
        slab(iron,plain,-.303,.367,.144*s,.047,.125,.005);
        slab(alloy,metal,-.294,.482,.149*s,.023,.007,.003)
      }
      if(d>0)for(const s of sides)line(chrome,[.277,.247,.132*s],[.397,.619,.044*s],.012);
      return
    }
    // Painted side shell curves over the rear wheel. A separate central tunnel
    // gives the chassis its characteristic step-through silhouette.
    loft(trim,plain,[[-.193,.162,.111,.106],[-.228,.276,.137,.122],[-.302,.506,.173,.132]],.54);
    const e=retro?.78:.49;
    loft(c,metal,[[-.354,.356,.255,.119,-.104],[-.386,.434,.305,.178,-.079],
      [-.401,.55,.346,.195,-.039],[-.396,.626,.33,.18,-.045],[-.377,.668,.307,.151,-.037]],e);
    for(const s of sides){
      const p=(u,h,z)=>P(u,h,z*s);
      // Side flash and the small two-tone wing badge below the saddle.
      if(d>0){
        face(trim,plain,p(-.577,.469,.175),p(-.28,.403,.181),p(-.262,.419,.181),p(-.575,.491,.18));
        face(chrome,metal,p(-.418,.459,.19),p(-.24,.443,.178),p(-.226,.454,.177),p(-.439,.475,.192));
        face(v.badge,plain,p(-.423,.56,.202),p(-.373,.52,.204),p(-.392,.581,.202));
        face(v.badge,plain,p(-.367,.52,.204),p(-.327,.563,.201),p(-.357,.582,.201));
      }
    }
    loft(trim,plain,[[.277,.184,.071,.133],[.395,.476,.079,.171],[.379,.784,.102,.163],
      [.348,.948,.048,.091]],.66);
    loft(c,metal,[[.309,.207,.054,.121],[.418,.481,.08,.173],
      [.431,.679,.115,.185],[.417,.831,.121,.158],[.365,.951,.071,.102]],retro?.87:.56);
    if(v.classic){
      // Silver scooter outside the engineering school. The lamp sits on the
      // handlebar nacelle, with a tapered chrome horn cover on the leg shield.
      loft(0x93999e,metal,[[.508,.505,.011,.026],[.543,.664,.022,.041],
        [.539,.806,.023,.034],[.483,.894,.013,.017]],.64,8);
      for(const s of sides){
        m.stay(chrome,[[.311,.227,.123*s],[.398,.477,.171*s],[.425,.672,.186*s],
          [.417,.824,.161*s],[.366,.942,.102*s]],.008,metal,P,5);
        m.stay(alloy,[[-.721,.561,.067*s],[-.647,.615,.147*s],[-.477,.62,.184*s],
          [-.225,.579,.177*s],[-.137,.492,.152*s]],.008,metal,P,5);
        // Low cast side casing and cooling ribs above the rear axle.
        loft(0xb4b7b8,metal,[[-.471,.129,.169,.044,.01,1,.126*s],
          [-.477,.177,.201,.056,.014,1,.126*s],[-.487,.236,.151,.046,.017,1,.126*s]],.62,10);
        for(let j=0;j<3;j++)line(ash,[-.56,.156+j*.018,.179*s],[-.42,.168+j*.018,.179*s],.004,.004,4);
      }
      face(0x56657a,metal,P(.567,.728,-.018),P(.567,.763,-.018),P(.567,.763,.018),P(.567,.728,.018));
      for(let j=0;j<4;j++)slab(iron,plain,.534+j*.005,.546+j*.025,0,.007,.012,.021+j*.002);
    }else if(retro){
      lens(P,.57,.773,0,.094,.098,.082,t,0xb5c5c6,d===2?20:10);
      if(d>0)lens(P,.579,.773,0,.065,.068,.016,chrome,0xe6e6dc,d===2?16:8,1,metal);
    }
    if(d>0&&!v.classic){
      for(let j=0;j<3;j++)slab(ash,plain,.508+j*.007,.527+j*.028,0,.009,.012,.033+j*.006);
      if(!retro)slab(v.badge,plain,.547,.705,0,.008,.048,.024);
    }
  }
  function controls(v,m){
    const {detail:d,kind,body:c}=v,{H,loft,line,lens,stay,slab}=m;
    const step=kind==='step',E=step?1.009:1.035;
    line(ash,[.379,.86],[.326,E],.034,.041,6);
    loft(step?ash:c,step?plain:metal,[[.361,E-.073,.069,.082],[.362,E-.011,.092,.134],
      [.341,E+.042,.071,.095]],.67,shellCount[d],H);
    line(iron,[.327,E,-.213],[.327,E,.213],.025,.025,6,false,plain,H);
    if(v.classic){
      lens(H,.478,E+.005,0,.083,.083,.093,chrome,0xb6c9d4,18);
      lens(H,.49,E+.005,0,.057,.057,.016,alloy,0xe7e6df,16,1,metal);
    }else if(kind!=='retro')lens(H,.47,E-.019,0,step?.057:.088,step?.051:.061,.066,chrome,0xe0e4d6,d===2?16:8,1,metal);
    if(d>0){
      loft(black,plain,[[.32,E+.028,.065,.093,.006],[.317,E+.052,.061,.079,.005]],.56,8,H);
      face(0x42535a,glass,H(.293,E+.052,-.051),H(.293,E+.052,.051),
        H(.361,E+.058,.046),H(.361,E+.058,-.046));
      if(d===2)for(let j=-1;j<=1;j++)slab(alloy,metal,.28,E+.049,j*.028,.004,.004,.008,H);
    }
    for(const s of sides){
      line(c,[.324,E,.101*s],[.322,E,.21*s],.038,.029,d===0?4:6,true,plain,H);
      line(black,[.323,E,.202*s],[.282,E-.004,.337*s],.021,.019,5,true,plain,H);
      if(d>0){
        stay(chrome,[[.318,E-.007,s*.187],[.369,E-.026,.225*s],[.337,E-.023,.331*s]],.007,metal,H,4);
        line(ash,[.308,E,.204*s],[.302,E,.232*s],.031,.031,6,true,plain,H);
        lens(H,.367,E,.178*s,.026,.014,.029,iron,gold,6,1,plain)
      }
      if(v.mirrors===0||v.mirrors===1&&s>0)continue;
      const x=.349+v.tilt,y=E+v.rise,z=(.306+v.rise*.125)*s;
      stay(v.mirrorStem,[[.33,E-.009,.175*s],[.358,E+.072,.211*s],[x,y,.316*s]],.009,metal,H,4);
      lens(H,x-.014,y,z,v.round?.055:.07,.052,.029,iron,0xbcc8d0,d===2?14:d===1?8:6,-1)
    }
  }
  function helmet(v,m){
    const {P,loft,stay}=m,step=v.kind==='step';
    const c=v.helmet,x=step?-.284:-.324,h=step?.773:.766,n=v.detail===2?16:9;
    loft(black,plain,[[x,h,.139,.123],[x,h+.042,.16,.144]],.91,n);
    loft(c,metal,[[x,h+.038,.16,.145],[x,h+.111,.161,.145],
      [x-.008,h+.188,.132,.121],[x-.012,h+.236,.056,.069]],.92,n);
    for(let j=0;j<8;j++){
      const a=(j-4)*.289,b=a+.289;
      const pt=(u,t,r)=>P(x+.174*r*cos(u),h+t,.151*r*sin(u));
      face(0x445058,glass,pt(a,.046,1),pt(a,.154,.956),pt(b,.154,.956),pt(b,.046,1))
    }
    stay(black,[[x,h+.011,-.092],[x-.047,h-.004,-.181],[x+.013,h-.106,-.194],[x+.065,h,-.141]],.007,plain);
  }
  // The leg blanket hangs from the grips and curls back past the rider's
  // knees. Side seams, edge binding and mittens follow the same draped sheet.
  function blanket(v,m){
    const {detail:d,coat:c,kind,flap}=v,{P,H,line,strip,stay}=m;
    const step=kind==='step',E=step?1.009:1.035,N=[6,8,12][d];
    const lining=tone(c,.61),edge=v.binding;
    const shift=step?-.084:-.013,back=v.wrap;
    const sections=[
      [.354+shift,.301,.28,.46+back,-.024],
      [.444+shift,.448,.306,.542+back,.017],
      [.486+shift,.624,.322,.575+back,.054],
      [.481+shift,.796,.331,.49+back,.096],
      [.423,E-.035,.359,.288+back,.157],
      [.348,E+.043,.351,.172,.089],
      [.218,E+.039,.313,.151,.116],
      [.112,E-.061,.253,.129,.131]
    ];
    let last;
    const seams=[[],[]];
    for(let j=0;j<sections.length;j++){
      if(d===0&&(j===1||j===3||j===6))continue;
      const [u,h,w,reach,drop]=sections[j],points=[];
      for(let i=0;i<=N;i++){
        const q=(i/N-.5)*2,t=PI*.5*q;
        const crinkle=.014*sin(q*8+j*1.7+flap)+.009*cos(i*3.677+flap);
        const x=u-reach*(1-cos(t))+.028*q*q*q+crinkle*cos(t);
        const y=h-drop*q*q+.028*sin(4*t+flap)*(j===0||j===7?1:.25)+.007*cos(i*3.71+j);
        const z=w*(.868*sin(t)+.132*q)+crinkle*sin(t);
        points.push([x,y,z])
      }
      const row=points.map(p=>P(...p));
      if(last)strip(tone(c,1+.036*sin(flap+j)),cloth,last,row);
      if(d>0&&(j===0||j===7))stay(edge,points,.008,plain,P,3);
      seams[0].push(points[0]);seams[1].push(points[N]);
      last=row
    }
    for(const s of sides){
      if(d>0)stay(edge,seams[s===1?1:0],.008,plain,P,3);
      // Insulated handlebar mitts with dark openings and a rolled cuff.
      const rim=(u,y,t,h,w)=>Array.from({length:d===2?10:6},(_,i)=>{
        const r=turn*i/(d===2?10:6);return H(u,y+h*cos(r),s*t+w*sin(r))
      });
      const a=rim(.398,E,.252,.056,.069),b=rim(.292,E,.278,.088,.114),
            l=rim(.181,E-.06,.292,.091,.091),r=rim(.163,E-.07,.294,.083,.088),
            inside=rim(.169,E-.069,.294,.061,.066);
      strip(c,cloth,a,b,true);strip(c,cloth,b,l,true);
      strip(edge,plain,l,r,true);strip(lining,plain,r,inside,true);
      for(let i=0;i<inside.length;i++){
        face(black,plain,inside[i],inside[(i+1)%inside.length],H(.219,E-.055,.294*s));
        face(c,plain,a[i],H(.416,E,.252*s),a[(i+1)%a.length])
      }
    }
  }

  function vehicle(v){
    const {scale,angle,bike}=v,m=local(v);
    wheel(v,m,false);wheel(v,m,true);
    if(bike)bicycle(v,m);
    else{
      frameParts(v,m);fairing(v,m);saddle(v,m);controls(v,m);
      if(v.basket)basket(v,m);
      if(v.helmet)helmet(v,m)
    }
    m.line(black,bike?[-.114,.297,-.048]:[-.121,.204,-.106],[-.218,.009,-.295],.012,.014,4,false,plain);
    if(v.detail>0)m.slab(ash,plain,-.217,0,-.295,.036,.014,.021);
    // Split oblique footprints in half so the pedestrian can still pass
    // around a front wheel without bumping into an empty diagonal corner.
    const A=abs(cos(angle)),B=abs(sin(angle)),width=bike?.331:.408;
    const parts=min(A,B)>.22?2:1,L=(bike?1.716:1.647)/parts;
    for(let i=0;i<parts;i++){
      const [X,,Z]=m.P((i-.5*(parts-1))*L,0,-.033);
      block(X,Z,scale*(A*L+B*width),scale*(B*L+A*width),.282,bike?.38:.48)
    }
  }
  // The distant model reuses each wheel centre, lean, paint and steering.
  // It is never registered with the navigation mesh or the Blender exporter.
  function silhouette(v){
    const {P,W,strip,line,slab,loft}=local(v),{rear,fork,r,bike,body}=v;
    for(const [u,F] of [[rear,P],[fork,W]]){
      const ring=(radius,t)=>Array.from({length:8},(_,j)=>F(u+radius*cos(j*PI/4),r+radius*sin(j*PI/4),t));
      const d=bike?.02:.056;
      strip(tire,plain,ring(r,-d),ring(r,d),true);
      strip(tire,plain,ring(r,d),ring(bike?r-.048:.012,d),true);
    }
    if(bike){
      line(body,[rear,r,0],[-.17,.78,0],.023,.023,3);
      line(body,[-.08,.3,0],[.35,.76,0],.033,.029,3);
      line(body,[-.08,.3,0],[-.17,.83,0],.025,.017,3);
      line(body,[rear,r,0],[-.08,.3,0],.023,.023,3)
    }else{
      loft(body,plain,[[-.35,.21,.275,.12],[-.35,.47,.356,.194],[-.34,.66,.29,.174]],.66,5);
      slab(body,plain,.13,.13,0,.28,.1,.156);
      line(body,[.38,.19,0],[.34,.78,0],.128,.148,5);
    }
    slab(v.seat,plain,bike?-.18:-.34,bike?.81:.66,0,bike?.13:.28,.08,bike?.086:.159);
    line(iron,[fork,r,0],[.34,.99,0],bike?.026:.048,.026,3);
    line(iron,[.34,.99,-.29],[.34,.99,.29],.025,.025,3);
    if(v.basket)slab(v.basket,plain,.521,.65,0,.112,.19,.16,W)
  }
  // Plan each court independently so an edit on one street never changes
  // the colours, steering, luggage or parked positions in another view.
  function court(name,base,randomSeed,choices,plan){
    seed=randomSeed;
    const row=[];
    function park(x,z,degrees,type,level=0,options={}){
      const kind=type||one(choices),bike=['road','city','hire'].includes(kind),
            step=kind==='step',hire=kind==='hire',road=kind==='road';
      const body=options.body??one(hire?shared:bike?cycles:enamels),trim=one([ash,iron,black]);
      const cargo=!bike&&dice()<(step?.21:.29)?one([body,trim,black]):0;
      const detail=blender?max(level-1,0):level;
      row.push({
        x,y:typeof base==='function'?base(x,z):base,z,kind,detail,body,trim,bike,angle:degrees*PI/180,scale:range(.95,1.042),
        lean:range(-.139,-.038),steer:range(-.216,.207),pedal:range(.15,PI),seatHeight:range(.823,.924),
        r:bike?.337:step?.201:.223,fork:bike?.522:step?.508:.559,rear:bike?-.524:step?-.497:-.533,
        seat:one([vinyl,black,0x3c3836,0x604338,vinyl]),pack:one([body,body,trim,ash]),
        accent:one([body,body,body,trim]),badge:one([gold,reflector,0x438b8c]),
        mirrors:dice()>.89?1:2,round:dice()>.39,rise:range(.162,.241),tilt:range(-.06,.058),
        mirrorStem:one([ash,iron,alloy]),cargo,backrest:!cargo&&dice()<.58,
        helmet:!bike&&dice()<.11?one([ivory,body,ash,0xe1a24b]):0,
        basket:(hire||step||kind==='city'&&dice()<.74||kind==='urban'&&dice()<.31)?one([iron,black,ash,0xbdbfb7]):0,
        coat:!bike&&dice()<.634?one(quilts):0,binding:one([ash,iron,0xb7b3a4,0xe3d6c8]),
        wrap:range(-.106,.086),flap:range(-PI,PI),
        ...options
      })
    }
    function line(x,z,n,alongX,deg,pitch,level=0,skip=[]){
      for(let i=0;i<n;i++){
        if(skip.includes(i))continue;
        const a=i*pitch+range(-.044,.044),b=range(-.135,.135);
        park(x+(alongX?a:b),z+(alongX?b:a),deg+range(-8.6,8.6)+(dice()<.27?180:0),null,level)
      }
    }
    plan(park,line);
    // Short groups keep the meshes on 16-bit indices and local bounds.
    let budget=0,part=0;
    const lots=[];
    for(const v of row){
      const count=v.bike?[1050,1490,2650][v.detail]:[1450,2370,4660][v.detail];
      if(!budget||budget+count>27500){
        const id='24 车行/'+name+(part?' '+(part+1):'');
        group(id);lots.push({id,row:[]});part++;budget=0
      }
      vehicle(v);lots[part-1].row.push(v);budget+=count
    }
    if(webLOD)for(const lot of lots){
      group(lot.id+'/远景',false);
      for(const v of lot.row)silhouette(v)
    }
    group('23 冬季/挡风被 · '+name);
    for(const v of row)if(v.coat)blanket(v,local(v));
  }
  const electric=['retro','urban','step','step','urban','step','city','hire'];
  const mixed=['step','step','urban','retro','urban','road','road','city','hire','city'];
  const wine=0x913637,sea=0x8fc9bb,pearl=0xeae4da;

  // Library south wall. Leave the centre of the west walk and the recessed
  // entrance clear. The groups further out on the paving are more scattered.
  const westPaving=x=>x< -28.27?.021:x< -23.8?0:.009;
  court('图书馆西南角 · 墙根',westPaving,11031,electric,(park,line)=>{
    line(-28.82,-38.52,3,true,87,.992,1);
    line(-25.31,-38.46,11,true,75,.939,1,[3,8]);
    park(-30.69,-37.26,13,'step',1,{body:0xd9b8be,coat:ivory});
    park(-30.82,-38.47,196,'retro',1,{body:pearl,coat:0x929b90});
    park(-30.67,-39.69,-8,'urban',1,{body:iron,coat:0});
    park(-20.83,-31.72,3,'hire',1,{body:0xeebe29});
  });
  court('图书馆西南角 · 铺地',westPaving,314159,electric,(park,line)=>{
    park(-30.07,-36.12,2,'step',2,{body:0xd3c4df,coat:0xc7b8a6});
    park(-29.81,-34.86,-13,'urban',2,{body:black,coat:0xbd9ca6});
    park(-30.32,-33.11,18,'retro',2,{body:sea,coat:0xa4af96,cargo:iron});
    park(-29.61,-31.89,13,'step',2,{body:ivory,coat:0,basket:iron,cargo:ivory});
    park(-28.98,-30.46,-9,'step',2,{body:pearl,coat:0x8c97b0,cargo:0,backrest:true});
    park(-24.55,-35.18,44,'urban',2,{body:0x75958c,coat:0xb9caba});
    park(-23.21,-35.69,47,'city',1,{body:0xd6d8ca});
    park(-22.09,-35.48,-125,'step',1,{body:0x656b73,coat:ivory});
    park(-20.74,-35.29,58,'step',1,{body:sea,coat:0x9599a2});
    park(-19.45,-35.1,-118,'retro',1,{body:pearl,coat:0xe3bdc4});
    // Red front mudguard and cream leg shield seen against the limestone.
    park(-24.26,-31.84,35,'retro',2,{body:0xf3e6c8,accent:0xbd202f,coat:0,cargo:0,backrest:true,round:true,seat:vinyl,lean:-.099,steer:.157,helmet:0});
    park(-23.34,-33.18,24,'step',2,{body:0xece8df,coat:0x969caa,backrest:true,basket:iron});
    park(-19.03,-32.96,145,'city',2,{body:0x7ac8bb,basket:0xd2d0c1});
    park(-18.26,-31.6,169,'step',2,{body:0xb7d6ce,coat:0xafa2ac});
    park(-29.12,-27.77,-3,'step',1,{body:ivory,coat:0xb6bbb6,cargo:iron,basket:black});
  });

  court('图书馆西南角 · 芒草丛与花箱',.021,64231,mixed,(park,line)=>{
    park(-27.25,-19.97,171,'hire',2,{body:0x56d7bd,basket:iron,steer:.187,seat:vinyl});
    park(-27.46,-20.96,168,'step',2,{body:0xb2d1c3,basket:0xe4dad4,coat:0xadbcb5,helmet:0});
    park(-27.96,-23.46,21,'urban',2,{body:ivory,coat:0xa38c9d,seat:0x554a43,helmet:0});
    park(-26.3,-25.81,-8,'step',2,{body:pearl,coat:0xd4bbca,basket:ivory});
    park(-26.07,-24.57,184,'road',1,{body:iron});
    park(-11.73,-.87,91,'city',2,{body:0x8d9b90,basket:iron,seat:0x594740});
  });
  // Dormitory court. The two large breaks are aligned with the west lobby
  // and the cross court path. Canopy and plane trees belong to dorm.mjs.
  const finishCourt=courtSpan();
  court('三号公寓 · 北院',.012,141421,mixed,(park,line)=>{
    line(75.26,-30.83,14,true,97,.948,0,[2,9]);
    line(75.47,-28.61,14,true,-86,.945,0,[4,10,13]);
    line(75.35,-23.43,14,true,-84,.958,0,[4,11]);
    line(75.36,-21.16,14,true,83,.955,0,[0,3,7,10,12]);
    park(75.27,-20.87,99,'road',1,{body:0x2d4449});
    park(81.78,-20.78,83,'step',1,{body:ivory,coat:wine})
  });
  court('三号公寓 · 南院',.012,271828,mixed,(park,line)=>{
    line(75.36,-12.92,14,true,-83,.95,1,[0,1,5,8,12]);
    park(75.24,-12.84,-67,'road',2,{body:0x30798a});
    park(76.29,-12.77,98,'step',2,{body:ash,coat:black,helmet:pearl});
    park(82.89,-12.91,-91,'urban',2,{body:pearl,coat:0xd4b3bf,seat:0x563b2e});
    line(75.23,-10.68,14,true,88,.95,0,[2,5,9,11]);
    line(75.38,-5.96,14,true,84,.948,0,[1,7,9]);
    line(75.23,-3.66,13,true,-99,.954,0,[4,5,11]);
  });
  court('三号公寓 · 悬铃木东侧',.012,80318,mixed,(park,line)=>{
    line(71.95,-48.14,13,false,178,.97,0,[3,11]);
    line(71.9,-33.68,10,false,7,.954,1,[5]);
    park(71.93,-22.81,166,'road',2,{body:pearl});
    park(71.67,-21.66,-11,'step',2,{body:iron,coat:wine,cargo:iron});
    park(72.21,-20.39,188,'city',2,{body:0x2d3940,basket:ash});
    park(71.88,-13.87,-9,'retro',2,{body:0xfdedc4,coat:0,cargo:ash});
    park(71.93,-12.69,6,'road',2,{body:0x3a474c});
    park(72.13,-11.52,-5,'urban',2,{body:iron,coat:0x784451});
    park(71.78,-10.31,162,'step',2,{body:pearl,coat:0x353842});
    line(71.96,-6.41,5,false,17,1.04,1,[3]);
    park(71.89,-7.625,162,'urban',2,{body:0x252527,coat:0x935051,backrest:true});
    park(72.07,-8.855,3,'road',2,{body:0x2d6964,basket:iron});
    park(75.37,-8.32,-80,'step',2,{body:0xf0e8dc,coat:0x756b77});
    park(76.38,-8.3,93,'road',2,{body:0x274142});
    park(77.3,-8.47,92,'step',2,{body:0x907875,coat:0x685255});
    park(78.256,-8.34,-84,'city',1,{body:0x334c63,basket:iron});
  });
  finishCourt();
  court('图书馆东侧 · 树带外侧',.008,20331,mixed,(park,line)=>{
    line(66.56,-45.18,9,false,174,.967,0,[3,5]);
    line(66.52,-32.69,5,false,9,.954,0,[2]);
    park(66.48,-27.86,167,'road',1,{body:0xddd5c0});
    park(66.56,-26.68,-23,'step',1,{body:iron,coat:0x873d47,basket:black});
    park(66.35,-23.72,188,'road',2,{body:0x303438,steer:-.18,lean:-.112,seat:black});
  });
  // The two slatted boxes stand across the ends of the bays, at the tree.
  group('24 车行/图书馆东侧 · 木花箱');
  for(const x of [66.91,68.46]){
    const z=-24.66;
    box(0x49332a,plain,x,.062,z,1.482,.432,.558);
    for(const s of sides){
      for(let j=0;j<5;j++){
        const c=tone(0x966348,1+.087*cos(j*3.2+x));
        box(c,K.wood,x,.079+j*.084,z+s*.289,1.478,.073,.027);
        box(c,K.wood,x+s*.745,.079+j*.084,z,.029,.073,.562);
      }
      for(const t of sides)box(0x735640,metal,x+s*.723,.013,z+t*.281,.059,.532,.071);
      box(0xb38056,K.wood,x,.496,z+s*.28,1.515,.054,.079);
      box(0xab7952,K.wood,x+s*.724,.496,z,.069,.054,.509)
    }
    flat(0x504633,plain,x,.498,z,1.371,.476);
    for(let j=0;j<32;j++){
      const X=x+.61*sin(j*2.399),Z=z+.183*cos(j*9.141),h=.593+.048*sin(j*4.51);
      face(j%2?0x747342:0x7c7847,plain,[X-.055,.499,Z],[X+.013,.499,Z+.043],[X+.068,h,Z-.072])
    }
    block(x,z,1.518,.612,.39,.49)
  }

  // Engineering School entrance. Most scooters sit between the road and
  // trees. A few detached vehicles face across the paving towards the steps.
  court('工学院 · 林下',-.043,202612,mixed,(park,line)=>{
    for(const [x,a] of [[-62.36,174],[-66.18,4]]){
      line(x,-80.87,19,false,a,.91,0,[2,9,14]);
      line(x,-60.26,19,false,a+8,.91,0,[4,10,15]);
    }
    line(-64.28,-78.57,17,false,14,.87,0,[2,7,14]);
    line(-64.29,-60.2,18,false,169,.85,0,[1,5,11,12]);
    park(-62.05,-64.38,29,'hire',2,{body:0x2dbda7});
    park(-62.16,-59.83,171,'step',2,{body:0x495158,coat:0x6a3540,cargo:iron});
    park(-62.23,-56.59,203,'urban',2,{body:pearl,coat:0xd9d0c4});
  });
  court('工学院 · 台阶前',-.043,1107,electric,(park,line)=>{
    park(-56.96,-55.67,-54,'retro',2,{body:0xbec1c2,accent:0xcaced1,coat:0,seat:vinyl,cargo:0,backrest:false,helmet:0,round:true,steer:.189,classic:true});
    park(-58.84,-68.86,-62,'step',2,{body:0xd8dfc4,coat:0xe0d9bd,cargo:0,helmet:0});
    park(-58.53,-70.01,-41,'urban',2,{body:0x343941,coat:0x7a8196});
    park(-59.16,-71.57,17,'step',1,{body:pearl,coat:sea});
    park(-59.26,-59.14,31,'step',2,{body:0x8faaaa,coat:0xb8adb5});
    park(-59.35,-60.26,193,'urban',2,{body:0x51514f,coat:0xe7d8ce});
    park(-59.57,-57.93,20,'road',2,{body:iron,basket:iron});
    park(-59.12,-67.45,19,'city',2,{body:0x54464a,basket:iron});
    park(-59.32,-65.83,4,'retro',2,{body:0xf2d3c5,coat:0x9a7991});
  });
}
