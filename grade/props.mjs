// Campus transport and street furniture. Local positive u points forwards, v to the driver's right.
export function addProps({box,flat,face,tube,block,halo,sign,group,pick,R,rnd,K,info},{fleetOnly=false}={}) {
  const {plain,metal,glass,frame,lantern}=K;
  const {PI,cos,sin,abs}=Math, twoPI=PI*2;
  const rubber=0x20262b, chrome=0xb6bdbf, alloy=0x899399, black=0x1b262d, trim=0x383f42,
        grille=0x131a1e, tire=0x202324, window=0x314958, red=0x942e25, amber=0xe9ad4d,
        milk=0xe3e2da, asphalt=0x51565b, paint=0xdedbc7;
  const both=[-1,1],directions=[[1,0],[0,1],[-1,0],[0,-1]];
  function local(x,y,z,direction,tilt=0){
    const [ex,ez]=directions[direction], a=ex*cos(tilt)-ez*sin(tilt), b=ez*cos(tilt)+ex*sin(tilt);
    const P=(u,h,v)=>[x+a*u-b*v,y+h,z+b*u+a*v];
    const rod=(c,p,q,r,r2=r,segments=5,cap=false,k=metal)=>tube(c,k,P(...p),P(...q),r,r2,segments,cap);
    const band=(c,k,p,q)=>{
      for(let i=0;i<p.length;i++){
        const j=(i+1)%p.length;
        face(c,k,p[i],q[i],q[j],p[j]);
      }
    };
    const cap=(c,k,p,up=true)=>{
      for(let i=1;i<p.length-1;i++)face(c,k,p[0],p[up?i+1:i],p[up?i:i+1]);
    };
    function slab(c,k,u,h,v,w,t,d){
      if(!tilt){box(c,k,...P(u,h,v),ex?w:d,t,ex?d:w);return}
      const ring=e=>[P(u+w/2,e,v+d/2),P(u-w/2,e,v+d/2),P(u-w/2,e,v-d/2),P(u+w/2,e,v-d/2)];
      const lo=ring(h),hi=ring(h+t);
      band(c,k,lo,hi);cap(c,k,lo,false);cap(c,k,hi);
    }
    // Corner-cut sections keep the bonnet, waist and glasshouse continuous at oblique angles.
    function hull(c,k,sections){
      let prev;
      for(const [h,f,r,w,cut,bend] of sections){
        const next=[
          P(f-cut,h,w),P(r+cut,h,w),P(r,h,w-bend),P(r,h,bend-w),
          P(r+cut,h,-w),P(f-cut,h,-w),P(f,h,bend-w),P(f,h,w-bend)
        ];
        if(prev)band(c,k,prev,next);else cap(c,k,next,false);
        prev=next;
      }
      cap(c,k,prev);
    }
    const hit=(w,d,f=.51,t=.72)=>block(x,z,abs(a)*w+abs(b)*d,abs(a)*d+abs(b)*w,f,t);
    return {P,rod,slab,hull,hit};
  }
  function wheel({rod},u,r,w,deep=1){
    for(const s of both){
      const side=(color,off,offset,r1,r2,cap=true)=>rod(color,[u,r,s*(w+off)],[u,r,s*(w+offset)],r1,r2,16,cap,plain);
      side(tire,-.178*r/.33,0,r,r);
      side(0x2b2c2d,0,.013,r*.998,r*.914);
      side(alloy,.014,.023,r*.693,r*.66);
      side(trim,.024,.027,r*.576,r*.567);
      if(deep)for(let j=0;j<5;j++){
        const t=j*twoPI/5;
        rod(chrome,[u,r,s*(w+.039)],[u+cos(t)*r*.603,r+sin(t)*r*.603,s*(w+.034)],.084*r,.108*r,4);
      }
      side(chrome,.032,.052,r*.231,r*.202);
    }
  }
  function sedan(x,z,y,d,c,on=false,detail=1,tilt=0){
    const car=local(x,y,z,d,tilt),{P,slab:b,hull,hit,rod}=car;
    const front=2.286,back=-2.295;
    hull(trim,plain,[[.157,2.122,-2.11,.782,.25,.17],[.244,2.264,-2.271,.836,.238,.14]]);
    hull(c,metal,[[.244,2.267,-2.272,.837,.241,.134],[.449,front,back,.869,.233,.117],
       [.724,2.236,-2.257,.874,.30,.166],[.872,1.95,-2.156,.821,.29,.098],[.914,1.166,-1.828,.799,.206,.092]]);
    hull(window,glass,[[.914,1.171,-1.826,.792,.28,.123],[1.294,.535,-1.248,.696,.182,.104],
       [1.392,.329,-1.012,.649,.116,.086]]);
    hull(c,metal,[[1.392,.334,-1.018,.655,.139,.097],[1.441,.231,-.898,.613,.104,.088],[1.459,.101,-.651,.512,.07,.061]]);
    wheel(car,-1.431,.326,.899,detail);wheel(car,1.371,.326,.899,detail);
    for(const s of both){
      rod(c,[1.016,.887,.781*s],[.267,1.406,.651*s],.043,.035);
      rod(trim,[-.163,.899,.794*s],[-.193,1.402,.654*s],.05,.043);
      rod(c,[-1.573,.899,.785*s],[-.943,1.401,.656*s],.089,.068);
      b(alloy,metal,-.234,.886,.806*s,2.632,.022,.031);
      b(black,frame,-.028,.197,.828*s,2.072,.042,.061);
      for(const pos of [-1.124,-.058])b(detail?chrome:alloy,metal,pos,.781,.858*s,.192,.043,.039);
      rod(trim,[.724,.949,s*.77],[.72,1.002,s*.944],.033);
      b(c,metal,.716,.974,.952*s,.148,.084,.197);b(black,glass,.633,.977,.955*s,.021,.068,.173);
      b(red,plain,-2.258,.593,.546*s,.104,.136,.388);
      b(0xe29c7e,plain,-2.312,.653,.52*s,.013,.026,.293);
      b(black,frame,2.224,.521,s*.528,.102,.146,.408);
      b(on?0xffe8ba:chrome,on?lantern:metal,2.269,.56,.531*s,.027,.083,.362);
      if(on){
        const p=P(2.319,.59,.527*s);
        info.push([...p,.56]);
        const [xx,,zz]=P(4.63,0,.686*s);
        halo(xx,zz,d%2?1.8:5.42,d%2?5.42:1.8,.91);
      }
    }
    b(grille,frame,2.268,.339,0,.067,.235,.632);
    if(detail)for(let j=0;j<4;j++)b(alloy,metal,2.31,.391+.046*j,0,.013,.01,.608);
    b(0x385288,plain,-2.299,.436,0,.019,.116,.43);
    b(0x3b5884,plain,2.304,.307,0,.022,.117,.43);
    hit(4.6,1.89,.67,.85);
  }
  // Campus coach, painted skirt, continuous glass, folding entrance and rooftop AC.
  function shuttle(x,z,dir=0,y=-.082){
    const goal=local(x,y,z,dir),{P,slab:b,rod,hull,hit}=goal,
          blue=0x225772, teal=0x338ea3, windshield=0x293f4f;
    hull(blue,metal,[[.25,5.191,-5.181,1.14,.19,.131],[.617,5.34,-5.33,1.201,.211,.141],
                    [1.106,5.34,-5.33,1.217,.214,.117]]);
    hull(milk,metal,[[1.106,5.342,-5.333,1.217,.214,.117],[1.558,5.334,-5.319,1.216,.207,.117]]);
    hull(windshield,glass,[[1.558,5.337,-5.31,1.215,.209,.127],[2.96,5.122,-5.194,1.19,.159,.091]]);
    hull(milk,metal,[[2.96,5.122,-5.196,1.19,.159,.091],[3.121,4.978,-5.096,1.134,.169,.123],[3.19,4.72,-4.997,.967,.201,.185]]);
    wheel(goal,-3.078,.516,1.225);wheel(goal,2.667,.516,1.225);
    for(const s of both){
      for(let j=0;j<10;j++){
        const u=-5.003+j*1.118;
        rod(black,[u,1.559,s*1.217],[u,2.966,s*1.188],.046,.045,4);
      }
      for(let j=0;j<4;j++)b(trim,metal,-1.587+j*1.106,.457,s*1.221,.014,.628,.011);
      b(black,frame,-.014,1.538,s*1.213,10.148,.095,.038);
      b(black,frame,-.045,2.864,s*1.186,9.873,.104,.038);
      b(alloy,frame,-.073,2.586,s*1.197,9.981,.021,.031);
      b(teal,metal,-.045,.994,s*1.219,10.128,.111,.024);
      b(milk,metal,-.045,.368,s*1.201,10.128,.045,.023);
      for(let i=0;i<6;i++)b(amber,plain,-4.52+i*1.82,.554,s*1.218,.126,.052,.015);
      for(let i=0;i<8;i++)b(black,frame,-4.443,.587+i*.048,s*1.223,1.07,.029,.016);
      rod(trim,[4.81,2.831,s*1.165],[5.423,2.776,s*1.56],.035,.041);
      b(blue,metal,5.422,2.361,s*1.56,.149,.457,.172);
      b(alloy,glass,5.333,2.402,s*1.56,.041,.38,.145);
      b(trim,frame,5.33,.546,s*.835,.049,.289,.431);
      b(0xffebcf,lantern,5.36,.638,s*.83,.041,.136,.37);
      b(amber,metal,5.35,.568,s*.83,.035,.043,.374);
      b(red,frame,-5.347,.39,s*.951,.048,.57,.211);
      b(amber,plain,-5.375,.725,s*.951,.016,.155,.188);
      info.push([...P(5.428,.713,s*.844),.63]);halo(x+(dir===2?-8.43:8.43),z+s*.905,6.8,2.48,.77);
      rod(black,[5.313,1.571,s*.953],[5.239,2.022,s*.128],.019);
      sign('中国农业大学',x+(dir===2?.225:-.225),1.299+y,z+s*1.232,1.944,.285,s>0?'s':'n','#304758','wide');
    }
    for(let u of [3.881,4.484]){
      b(black,frame,u,.282,1.223,.595,2.538,.06);
      b(window,glass,u,.491,1.259,.495,2.25,.019);
      b(chrome,metal,u,.371,1.247,.488,.051,.024);
    }
    for(let j=0;j<3;j++)b(black,metal,5.343,.643+j*.054,0,.041,.028,1.055);
    b(0xd5b24e,plain,5.361,.418,0,.021,.166,.473);
    b(0xd5b24e,plain,-5.351,.542,0,.016,.178,.473);
    b(black,frame,5.202,2.628,0,.057,.274,1.448);
    sign('校 园 班 车',...P(5.236,2.767,0),1.179,.205,dir===2?'w':'e','#ffd897','wide');
    b(0xc4c7c3,metal,-.752,3.162,0,3.978,.254,1.917);
    for(const u of [-1.898,-.748,.409]){
      rod(alloy,[u,3.413,0],[u,3.449,0],.485,.469,16,true);
      rod(trim,[u,3.45,0],[u,3.458,0],.421,.421,16,true);
      for(let j=-3;j<=3;j++)b(chrome,metal,u,3.459,j*.104,.843-.054*abs(j),.013,.023);
    }
    hit(10.77,2.59,1.06,.94);
  }
  const cyclePaint=[0x338697,0x385687,0x505959,0x242932,0xd9a941,0x374557,0x8d433a,0xb5c1c6,0x559fc4];
  // Build a second fleet on metric coordinates without placing the default cars twice.
  if(fleetOnly)return {sedan,cycle};
  group('15 交通/校道车辆');
  for(const [z,d,c] of [[-75,1,0x4b555c],[-44,3,0xece8dc],[88,1,0xd7d6cc],[81,3,0x7d8388],[73,1,0x344051]]){
    sedan(-56.24,z,-.085,d,c);
  }
  sedan(-99,-9.42,-.068,0,0x4b5359,true);


  group('15 交通/南侧停车区');
  const colors=[0xe1e2df,0xf4f1e6,0x425572,0x484e50,0xc7ccc9,0x263343,0x7d8992];
  for(let j=0;j<=12;j++){
    const x=-37.91+2.795*j;
    flat(paint,plain,x,-.016,58.864,.083,5.36);
    if(j===12)break;
    flat(paint,plain,x+1.4,-.015,61.548,2.776,.08);
    for(const side of both)box(asphalt,plain,x+1.397+.747*side,-.022,61.166,.422,.096,.163);
    if(j===2||j===5||j===6||j===10)continue;
    sedan(x+1.399+R(-.06,.08),58.685+R(-.103,.07),-.022,pick([1,3,3]),pick(colors),false,0);
  }
  // Pushbikes use unbroken concentric tyre sections, linked spoke hubs and real baskets.

  function cycle(x,z,y,dir,electric=false){
    const {P,rod,slab:b,hit}=local(x,y,z,dir,R(-.089,.089));
    const rim=pick([0x696c6a,0xc2c1b9,0x979fa2]), color=pick(cyclePaint), r=electric?.221:.325, step=twoPI/20;
    function bikeRim(u,isFront){
      const side=electric?.054:.024;
      for(let p=0;p<20;p++){
        const a=p*step,t=a+step;
        const v=(s,w,g)=>P(u+cos(g)*w,r+sin(g)*w,s);
        const f=(c,k,s0,w0,s1,w1)=>face(c,k,v(s0,w0,a),v(s0,w0,t),v(s1,w1,t),v(s1,w1,a));
        f(tire,plain,-side*.75,r,side*.75,r);
        const inside=electric?r-.095:r-.055;
        for(const s of both){
          const mid=electric?r-.068:r-.037;
          if(s===1){f(rubber,plain,.75*side,r,side,mid);f(rim,metal,side,mid,side*.66,inside)}
          else{f(rubber,plain,-side,mid,-.75*side,r);f(rim,metal,-side*.66,inside,-side,mid)}
        }
        f(trim,metal,side*.66,inside,-side*.66,inside);
        if(p>=1&&p<=(isFront?7:9)){
          f(color,metal,-side*1.35,r+.027,side*1.35,r+.027);
          f(color,metal,side*1.35,r+.027,side*1.35,r+.011);
          f(color,metal,-side*1.35,r+.011,-side*1.35,r+.027);
        }
      }
      const hr=electric?.105:.039;
      rod(trim,[u,r,-side*1.42],[u,r,side*1.42],hr,hr,electric?12:7,true);
      const n=electric?5:7;
      for(let i=0;i<n;i++){
        const a=i*PI/n+.25,w=r-.05,p=cos(a)*w,h=sin(a)*w;
        rod(rim,[u-p,r-h,-.008],[u+p,r+h,.008],electric?.011:.0041,undefined,3);
      }
    }
    bikeRim(.518,true);bikeRim(-.518,false);
    for(const s of both){
      rod(color,[.518,r,.058*s],[.373,.716,0],.017,.02);
      rod(trim,[-.518,r,s*.062],[-.08,.307,s*.06],electric?.028:.015);
      rod(rim,[-.519,r,s*.067],[-.248,.711,.041*s],electric?.023:.012);
    }
    // Double-step frame, centre stand, saddle, lamp and stem.
    rod(trim,[.384,.697,0],[.326,1.006,0],.021);
    rod(color,[.43,.535,0],[.358,.902,0],electric?.048:.029);
    rod(trim,[.331,.994,0],[.273,1.069,0],.018);
    rod(chrome,[.273,1.069,-.156],[.273,1.069,.156],.017);
    for(const s of both)rod(black,[.276,1.069,s*.143],[.223,1.044,s*.281],.022,.022,5,true);
    rod(black,[-.09,.269,-.04],[-.189,0,-.164],.011);
    rod(trim,[.375,.876,0],[.462,.891,0],.053,.046,8,true);
    rod(milk,[.462,.891,0],[.479,.893,0],.042,.037,8,true);
    if(!electric){
      const sh=R(.801,.936),saddle=[-.261,sh,0];
      rod(color,[-.069,.299,0],[-.229,.734,0],.023,.019);
      rod(rim,[-.222,.718,0],saddle,.014);
      rod(color,[-.067,.299,0],[.399,.631,0],.024);
      rod(color,[-.189,pick([.541,.679]),0],[.367,.769,0],.017);
      rod(black,[-.36,sh,0],[-.246,sh+.017,0],.062,.059,6,true);
      rod(black,[-.25,sh+.017,0],[-.116,sh+.023,0],.055,.019,6,true);
      rod(rim,[-.076,.308,-.066],[-.076,.308,.066],.083,.083,10,true);
      rod(black,[-.562,.33,.054],[-.039,.317,.054],.032,.051,5,true);
      for(const s of both){
        rod(black,[-.076,.308,.065*s],[-.076+.082*s,.308+.136*s,.071*s],.013);
        b(black,plain,-.076+.082*s,.297+.136*s,.113*s,.077,.028,.114);
        rod(rim,[-.526,.334,.05*s],[-.631,.713,.072*s],.011);
      }
      b(rim,metal,-.55,.695,0,.38,.027,.148);
      b(red,plain,-.74,.673,0,.019,.039,.07);
    }else{
      b(trim,plain,.031,.19,0,.63,.109,.351);b(color,metal,.039,.189,0,.679,.071,.359);
      b(color,metal,-.391,.407,0,.473,.268,.353);
      b(trim,plain,-.386,.672,0,.579,.104,.355);
      b(black,plain,-.39,.772,0,.511,.033,.334);
      rod(color,[-.163,.282,0],[-.238,.56,0],.063,.094);
      rod(color,[.311,.253,0],[.389,.69,0],.057,.082);
      b(red,plain,-.634,.532,0,.031,.093,.177);
      for(const s of both){
        rod(trim,[.336,1.057,s*.124],[.397,1.179,s*.257],.009);
        b(black,frame,.401,1.152,s*.253,.048,.075,.116);
        b(chrome,metal,.373,1.164,s*.253,.01,.053,.092);
      }
      if(rnd()<.62){b(trim,metal,-.698,.532,0,.308,.28,.359);b(color,metal,-.698,.814,0,.332,.041,.366)}
    }
    if(rnd()<.71){
      b(trim,frame,.568,.721,0,.239,.019,.283);
      rod(trim,[.378,.753,0],[.555,.717,0],.027);
      for(const s of both){
        rod(trim,[.427,.922,s*.165],[.709,.922,s*.165],.01);
        rod(trim,[.568+s*.141,.922,-.165],[.568+s*.141,.922,.165],.01);
        for(let j=-2;j<=2;j++){
          rod(trim,[.568+j*.058,.732,.138*s],[.568+j*.07,.922,.163*s],.005,.005,3);
          rod(trim,[.568+s*.121,.732,j*.061],[.568+s*.14,.922,j*.075],.005,.005,3);
        }
      }
    }
    hit(1.74,.428,.28,.51);
  }
  function rack(x,z,count,y,dir,gap=.912){
    const length=count*gap+.18;
    for(const sign of both)flat(paint,plain,x+sign*.976,y+.003,z,.051,length);
    for(const sign of both)flat(paint,plain,x,y+.003,z+sign*length/2,2.006,.059);
    for(let i=0;i<count;i++){
      if(i===3&&count>6)continue;
      const Z=z+(i-(count-1)/2)*gap+R(-.048,.048);
      cycle(x+R(-.081,.081),Z,y,rnd()<.81?dir:(dir+2)%4,rnd()<.232);
    }
  }
  group('15 交通/工学院自行车');



  group('15 交通/侧院停车带');



  rack(67.82,28,7,-.046,2);
  // Paired recycling units with recessed aperture, steel legs and coloured insets.
  group('16 校园设施/分类回收箱');
  function bin(x,z,y,dir){
    const {slab:b,hit}=local(x,y,z,dir);
    b(trim,metal,0,0,0,1.014,.088,.403);
    b(black,frame,0,.085,0,.932,.722,.401);
    b(alloy,metal,0,.797,0,.963,.034,.458);
    b(trim,frame,0,.832,0,.865,.172,.249);
    for(const i of [-1,0,1])b(alloy,metal,.478*i,.059,0,.041,.968,.399);
    b(chrome,metal,0,1.006,0,1.077,.046,.529);
    b(trim,frame,0,1.052,0,.156,.013,.219);
    for(const s of both){
      const c=s>0?0x387376:0x38638b;
      b(c,metal,.239*s,.181,0,.417,.57,.419);
      for(const t of both){
        b(0xceddd6,metal,.239*s,.627,.212*t,.227,.021,.009);
        b(0xb1c6be,metal,.239*s,.549,.212*t,.126,.036,.009);
        b(trim,frame,.239*s,.841,.132*t,.378,.152,.042);
      }
    }
    hit(1.03,.53,.48,.71);
  }
  bin(-26.214,-10.9,0,0);
  bin(16.35,-10.627,0,0);
  bin(-32.921,7.761,0,1);
  bin(40.733,12.879,0,1);
  bin(-41.701,-42.113,.018,1);
  bin(52.88,-41.12,0,1);
  bin(-33.741,41.419,0,0);
  // Re-use the same metric street furniture on the west and north approaches.
  return {sedan,cycle,bin,shuttle};
}
