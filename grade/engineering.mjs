import {northWingWest} from './facultyPlan.mjs';
import {DX} from './survey.mjs';

// 现状图的工学院由南、北两翼和中间教学楼围合。东立面朝向图书馆。
// X 向东、Z 向南。平面轮廓、碰撞及地图共用同一组坐标，单位约为米。
export function engineering({box,flat,face,front,tube,post,oval,hoop,block,halo,sign,tree,group,pick,tone,R,rnd,K,info}){
  const {plain,stone,glass,frame,brick,metal,light,window,spandrel,lit,lantern}=K;
  const {sin,cos,PI}=Math;
  const wall=0x9d5749, tile=0x995245, old=0x884138, pale=0xe0dacf, cap=0xede8dc,
        sill=0xb7b5a9, nickel=0xd4d4ca, rail=0x6c716e, graphite=0x343c41,
        blue=0x164579, enamel=0xf1e9d5, rim=0xd7caa8;
  const H=27.14,step=3.75,footprint=[];
  const {hedge,worn,perforated}=K;
  function facade(x,z,sx,sz){
    const at=(u,y,v)=>[x+sx*u-sz*v,y,z+sz*u+sx*v];
    const piece=(color,kind,u,y,v,w,h,d)=>box(color,kind,...at(u,y,v),sx?w:d,h,sx?d:w);
    const line=(color,a,b,r,n=5)=>tube(color,metal,at(...a),at(...b),r,r,n,false);
    return {at,piece,line};
  }
  const label=(part)=>group('10 西街/工学院 · '+part);
  function mass(l,n,r,s,h=H,c=wall,k=brick){
    const x=(l+r)/2,z=(n+s)/2,w=r-l,d=s-n;
    box(c,k,x,-.14,z,w,h+.14,d);
    box(pale,stone,x,h-.86,z,w+.24,1.02,d+.24);
    box(rail,metal,x,h+.16,z,w+.33,.11,d+.33);
    box(0x888682,plain,x,h+.27,z,w-.21,.054,d-.21);
    block(x,z,w,d,1.64);
    footprint.push([l,n,r,s]);
  }
  label('两翼与中段');
  mass(-125.4,-34.25,-65.85,-13.72);
  const wing=DX(northWingWest);
  mass(wing,-111.32,-67.35,-90.51);
  mass(-98,-90.51,-79.56,-34.25,H+.72,pale,stone);
  mass(-79.56,-71.28,-75.38,-53.15,H+1.01,pale,stone);
  mass(-79.56,-86.4,-77.04,-71.28,H-.35);
  mass(-76.67,-96.36,-66.94,-87.82,H+1.07);
  const right=-65.85,south=-13.72,panel=9.21;
  const East=facade(right,south,0,-1),B=East.piece,A=East.at;
  // Wide recessed masonry panels with pale slab bands on the southeast corner.
  label('铭牌墙与校徽');
  B(pale,stone,panel*.5,-.092,.238,panel,H+.851,.554);
  B(0xa25b4b,brick,panel*.5,.85,.53,panel-1.58,13.19,.163);
  B(0x8f463b,brick,panel*.5,14.81,.53,panel-1.58,11.54,.163);
  B(0xdad4c9,stone,panel*.5,14.12,.565,panel-.031,.634,.241);
  B(cap,stone,panel*.5,26.412,.545,panel,1.486,.185);
  for(const x of [.396,panel-.396])B(pale,stone,x,.64,.593,.789,25.96,.19);
  B(sill,metal,panel*.5,27.86,.36,panel+.125,.092,.781);
  B(0xb7aea2,stone,panel*.5,.04,.54,panel,.79,.39);
  const sealU=3.66,sealY=23.71;
  const disc=(color,r,v,w,kind=metal)=>tube(color,kind,A(sealU,sealY,v),A(sealU,sealY,v+w),r,r,56);
  disc(0x4a3733,1.135,.612,.092,plain);
  disc(rim,1.117,.704,.067);
  disc(blue,1.062,.771,.023,plain);
  disc(enamel,.996,.794,.018,plain);
  disc(blue,.847,.812,.019,plain);
  function badge(a,b,r,c=enamel,v=.844){
    const p=([du,dy])=>A(sealU+du,sealY+dy,v);
    tube(c,metal,p(a),p(b),r,r,5,false)
  }
  function panelArt(...points){
    const pts=points.map(([u,y])=>A(sealU+u,sealY+y,.846));
    face(enamel,plain,...pts)
  }
  // Bird and two sheaves of wheat inside the rim, with a gear and open book below.
  panelArt([-.455,-.19],[.46,.227],[.084,.277],[-.28,.091]);
  panelArt([-.282,.087],[.084,.27],[.227,.52],[-.056,.424]);
  panelArt([-.056,.424],[.227,.52],[.073,.616],[-.157,.671]);
  for(const s of [-1,1]){
    let pt;
    for(let i=0;i<=12;i++){
      const angle=-.831+i*.137;
      const q=[s*.721*cos(angle),.035+.738*sin(angle)];
      if(pt)badge(pt,q,.016);
      if(i%2===1){
        badge(q,[q[0]-s*.101,q[1]+.109],.017);
        badge(q,[q[0]+s*.067,q[1]+.135],.014)
      }
      pt=q
    }
    badge([0,-.66],[s*.312,-.561],.041);
    badge([0,-.731],[s*.361,-.619],.016);
  }
  for(let i=-4;i<=4;i++){
    const a=i*.237;
    const pt=d=>[d*sin(a),d*cos(a)-.874];
    badge(pt(.471),pt(.555),.041)
  }
  for(let j=0;j<36;j++){
    const a=j*PI/18;
    badge([.906*cos(a),.906*sin(a)],[.948*cos(a),.948*sin(a)],.018,blue,.821)
  }
  sign('1952',...A(sealU,sealY-.281,.883),.451,.172,'e','#fff5d8');
  // Separate shadows sit behind the vector glyphs, keeping them readable down the axis.
  for(const [index,char] of [...'工学院'].entries()){
    const y=21.59-index*2.436,u=3.919;
    sign(char,...A(u+.083,y-.092,.681),2.026,2.355,'e','#3e2920');
    sign(char,...A(u,y,.829),2.017,2.334,'e','#fff1ce');
  }
  sign('COLLEGE OF ENGINEERING',...A(2.317,19.2,.779),6.742,.471,'vertical','#ffedc8');
  // Pale frame and dark red infill, topped by a clerestory at each landing.
  function stair(f,L,yTop){
    const b=f.piece;
    b(0x8b463a,brick,L/2,.1,.048,L-.09,yTop-.32,.13);
    for(const i of [0,L])b(pale,stone,i,.04,.118,.5,yTop,.27);
    for(let j=0;j<7;j++){
      const y=j*step+.03;
      b(pale,stone,L/2,y,.148,L,.63,.242);
      const w=L*.46,mid=L*.385;
      b(graphite,frame,mid,y+2.68,.126,w,.669,.114);
      for(let a=0;a<4;a++)b(0x577080,window,mid+(a-1.5)*w/4,y+2.732,.203,w*.25-.044,.545,.043);
    }
    b(pale,stone,L/2,7*step,.197,L+.31,yTop-7*step,.28);
  }
  label('南翼东端高窗与连廊');
  stair(facade(right,-25.37,0,-1),8.88,H+.18);
  const landing=facade(right,-25.37,0,-1).piece;
  landing(pale,stone,4.44,H+.15,-3.41,9.421,3.32,7.411);
  landing(tile,brick,4.44,H+.18,.342,8.391,2.252,.127);
  landing(graphite,frame,3.272,H+1.725,.442,4.462,.581,.125);
  for(let j=0;j<5;j++)landing(0x627483,window,1.527+j*.865,H+1.756,.515,.834,.462,.052);
  landing(sill,metal,4.44,H+3.472,-3.44,9.578,.118,7.589);
  landing(0x857d75,plain,4.44,H+3.587,-3.44,9.225,.035,7.239);
  label('北翼转角楼梯间');
  const U=facade(-76.67,-87.82,1,0);
  for(let j=0;j<7;j++){
    const y=j*step;
    U.piece(pale,stone,4.86,y+.1,.063,9.72,.68,.243);
    U.piece(0x88453b,brick,4.73,y+.806,.058,8.62,3.037,.17);
    U.piece(nickel,frame,8.03,y+.98,.214,1.262,2.78,.24);
    for(let r of [-1,1])for(let k=0;k<3;k++)
      U.piece(0x465966,window,8.04+r*.286,y+1.009+k*.906,.36,.524,.836,.13);
  }
  for(let x of [.24,9.26])U.piece(pale,stone,x,.01,.176,.813,H+1.27,.38);
  U.piece(pale,stone,4.86,26.35,.192,9.79,1.925,.523);
  stair(facade(-66.94,-87.82,0,-1),8.54,H+1.24);
  stair(facade(-67.35,-100.01,0,-1),11.31,H+.14);
  // Windows sit inside pale horizontal slab bands. Use a single quad for each pane.
  function row(f,L,count,ac=0,shift=0){
    const D=L/count,b=f.piece;
    function pane(c,k,u,y,v,w,h){
     face(c,k,f.at(u-w/2,y,v),f.at(u+w/2,y,v),f.at(u+w/2,y+h,v),f.at(u-w/2,y+h,v))
    }
    for(let j=0;j<7;j++){
      let y=step*j;
      b(pale,stone,L/2,y+.094,.14,L,.562,.225);
      for(let i=0;i<count;i++){
        const u=(i+.5)*D,w=D*.708,h=j===0?2.254:1.975;
        b(tone(tile,.88+.11*cos(j*.82+i*2.3)),brick,u,y+.673,.008,D-.03,3.15,.222);
        b(0xd6d6ca,metal,u,y+1.02,.166,w+.161,h+.12,.187);
        for(let k=0;k<3;k++){
         const v=u+(k-1)*w/3,a=sin((i+2)*17.41+k+j*3.32+shift);
         pane(tone(a<-.61?0x455465:0x566975,.96+a*.16),window,v,y+1.075,.264,w/3-.041,h);
        }
        b(nickel,metal,u,y+1.075+h*.718,.28,w,.056,.029);
        b(sill,stone,u,y+.976,.251,w+.237,.064,.298);
        if(j===0&&ac===2){
          for(let k=-7;k<=7;k++)b(nickel,metal,u+k*w/15,y+1.047,.316,.022,h+.05,.03)
        }
        if(!ac||!j)continue;
        const X=u+(i%2?-.28:.28);
        b(0x6a6a63,metal,X,y+.106,.469,.968,.73,.623);
        pane(0xe0ded6,K.grille,X,y+.118,.792,.958,.701);
        if(ac===2)for(const k of [-1,1])b(rail,metal,X+k*.35,y+.048,.46,.079,.077,.68)
      }
    }
    for(let i=0;i<=count;i+=2)b(pale,stone,D*i,.046,.168,.506,H-.82,.31);
    for(let i=2;i<count;i+=4)b(sill,metal,D*i-.18,.007,.36,.119,H-.57,.162)
  }
  label('南翼外墙及内院回折');
  row(facade(-125.4,-13.72,1,0),59.55,17,1);
  row(facade(-65.85,-34.25,-1,0),13.71,4,2);
  row(facade(-98,-34.25,-1,0),27.4,8,1);
  label('南翼西山墙 · 外挑阳台、窄窗和蓝色玻璃竖带');
  const west=facade(-125.4,-34.25,0,1),W=west.piece;
  W(0x914c40,K.clay,10.265,-.046,.064,20.53,H-.65,.174);
  W(pale,stone,9.02,0,.184,2.77,H,.175);
  for(const u of [.31,18.1,20.24])W(cap,K.plaster,u,0,.177,.538,H,.267);
  for(let j=0;j<7;j++){
   const y=j*step;
   if(j%2===1){
    W(sill,metal,3.84,y+1.55,.19,5.991,.69,.111);
    for(let i=0;i<6;i++)W(0x506679,window,1.357+i*.993,y+1.608,.256,.941,.568,.042)
   }
   W(pale,stone,14.21,y+.168,.178,7.85,.512,.131);
   W(0x425865,window,9.09,y+.943,.308,1.31,1.65,.086);
   W(sill,metal,9.09,y+.941,.371,.055,1.658,.052);
   for(let i=0;i<2;i++){
    W(graphite,frame,19.22,y+1.88*i,.304,1.68,1.89,.112);
    for(const side of [-1,1])W(0x375463,glass,19.22+.393*side,y+1.88*i+.033,.382,.766,1.803,.06)
   }
   if(j<3)continue;
   W(pale,stone,8.86,y,.946,4.49,.368,1.596);
   W(0xbeb9af,stone,8.86,y+.351,1.722,4.497,.309,.165);
   W(rail,metal,8.86,y+1.496,1.727,4.47,.068,.055);
   for(let k=0;k<=27;k++)W(nickel,metal,6.817+k*.151,y+.64,1.716,.033,.889,.036);
   for(let s of [-1,1])W(pale,stone,8.86+s*2.114,y,1.076,.294,3.75,1.429)
  }
  W(cap,stone,8.86,26.24,.944,4.62,.439,1.879);
  W(pale,metal,9.08,3.217,.804,3.24,.094,1.359);
  W(0x696f72,metal,9.081,.035,.328,1.346,2.948,.084);
  label('南翼内侧窗带');
  label('北翼与中段内院');
  row(facade(-67.35,-111.32,-1,0),-67.35-wing,12);
  row(facade(wing,-111.32,0,1),20.81,6);
  // The north wing facing the enclosed walk is in engineeringCourt.mjs.
  row(facade(-98,-90.51,0,1),56.26,16,1);
  row(facade(-79.56,-90.51,1,0),2.89,1);
  row(facade(-79.56,-34.25,0,-1),18.9,5,2);
  row(facade(-79.56,-86.4,0,-1),4.11,1);
  row(facade(right,south-panel,0,-1),2.44,1);
  row(facade(-67.35,-96.36,0,-1),3.65,1);
  for(let z of [-53.15,-71.28])row(z>-60?facade(-79.56,z,1,0):facade(-75.38,z,-1,0),4.18,1);

  label('屋面女儿墙、机房与管道');
  for(const [x,z,w,d] of [[-86,-24,7,4.2],[-91,-66.7,6,6],[-97,-101,8,3.4]]){
    box(0xbeb6a7,stone,x,H+.24,z,w,2.78,d);
    box(cap,stone,x,H+2.99,z,w+.39,.178,d+.39);
    for(let i=0;i<7;i++)box(rail,metal,x,H+1.17+.103*i,z+d/2+.022,w*.54,.048,.071)
  }
  for(const [x,z] of [[-68.4,-17],[-73.87,-93.64],[-103,-21],[-116,-25]])
    post(rail,metal,x,H,z,.048,3.41,8);
  entrance();
  return footprint;
  function entrance(){
   const steel=nickel,ink=graphite,rail=0x555755;
   const wall=(x,z,dir=0)=>{
    const P=(u,y,v)=>dir===1?[x+v,y,z-u]:[x+u,y,z+v];
    const b=(c,k,u,y,v,w,h,d)=>box(c,k,...P(u,y,v),dir?d:w,h,dir?w:d);
    const f=(c,k,u,y,v,w,h)=>face(c,k,P(u-w/2,y,v),P(u+w/2,y,v),P(u+w/2,y+h,v),P(u-w/2,y+h,v));
    function win(u,y,v,w,h,n){
      b(0x454547,frame,u,y,v,w+.127,h+.121,.083);
      f(0xd9dbd7,plain,u,y+.023,v+.051,w+.047,h+.052);
      const d=(w-.066)/n;
      for(let a=0;a<n;a++){
        const X=u+(a+.5-n*.5)*d;
        f(tone(a%3?0x456071:0x485765,.95+.19*cos(y*a+X)),window,X,y+.064,v+.065,d-.057,h-.042)
      }
      b(nickel,metal,u,y+h*.731,v+.089,w,.063,.052);
      if(h>2.25)b(nickel,metal,u,y+.791,v+.092,w,.05,.046);
      b(0xb9b6ae,metal,u,y-.04,v+.075,w+.167,.078,.215)
    }
    return {P,b,f,win}
   };
   label('东门厅、凸窗与连续窗');
   const eastDoor=wall(-77.05,-62.25,1);
   const {b,f,P,win}=eastDoor;
   for(let j=1;j<=6;j++){
    const Y=.807+3.75*j;
    for(let u of [-7.27,-4.68,2.04,3.995])win(u,Y,1.735,1.025,2.518,2);
    b(0xd5caba,stone,-1.08,Y-.8,1.968,4.94,3.756,.676);
    win(-1.08,Y+.24,2.342,4.85,1.954,7);
    for(let s of [-1,1])wall(-75.06,-61.17-s*2.471).win(0,Y+.24,0,.605,1.964,1);
    for(let i=0;i<4;i++)b(0x9b9082,plain,-1.98,Y-.765+i*.94,1.688,14.08,.009,.018)
   }
   for(let q of [-6.17,1.491])b(0xbfb8ad,stone,q,.696,1.697,.086,26.284,.087);
   b(0xcfc6b7,stone,-1.08,26.22,1.96,5.04,2.35,.71);
   b(cap,stone,-1.08,28.55,1.952,5.27,.119,1.07);
   // Northern red-brick bays with perforated AC covers and bars on the lower windows.
   for(let j=0;j<7;j++){
    let y=j*step;
    b(pale,stone,7.073,y+.073,1.777,4.23,.66,.25);
    b(old,brick,7.073,y+.728,1.746,4.23,3.098,.21);
    win(7.06,y+1.1,1.91,2.99,2.007,4);
    if(!j)for(let k=-9;k<=9;k++)b(nickel,metal,7.06+k*.151,1.191,2.053,.027,1.966,.041);
    else{
      b(0x66605d,metal,6.772,y+.073,2.107,1.026,.72,.636);
      f(0xe1e0d9,K.grille,6.772,y+.103,2.433,1.001,.688)
    }
   }
   // The projecting return is continuous with the laboratory wall on its north side.
   for(let j=0;j<7;j++){
    const base=j*step;
    b(pale,stone,16.62,base+.073,1.12,15.03,.64,2.25);
    b(0x854239,brick,16.62,base+.711,1.091,15.03,3.125,2.18);
    for(let k=0;k<4;k++){
      let a=11.07+k*3.687;
      win(a,base+1.08,2.238,2.16,2.01,3);
      if(j){
        b(0x66605d,metal,a-.182,base+.12,2.624,1.02,.714,.652);
        f(0xe1e0d9,K.grille,a-.182,base+.124,2.957,1.01,.697)
      }
      else for(let m=-6;m<=6;m++)b(nickel,metal,a+m*.153,1.09,2.355,.03,2.02,.037)
    }
   }
   b(pale,stone,16.62,26.25,1.13,15.31,1.07,2.4);
   block(-75.93,-78.87,2.214,15.03,0);
   footprint.push([-77.04,-86.39,-74.82,-71.34]);
   label('东门台阶与院标');
  for(let j=0;j<7;j++){
   b(0xa59d8e,worn,1.91,-.045,4.86-j*.313,15.642,.151*(j+1),.33);
   b(0xbbb5a8,stone,1.91,.092+j*.151,4.901-j*.313,15.693,.03,.343);
   b(rail,metal,1.91,.108+j*.151,5.03-j*.313,15.583,.017,.048)
  }
  b(0xb1ac9e,stone,1.91,-.053,2.418,15.69,1.094,1.103);
  b(ink,frame,-1.65,.844,1.851,5.46,3.01,.413);
  for(let i=-2;i<=2;i++){
   b(steel,metal,-1.65+i*1.065,1.04,2.044,1.052,2.707,.127);
   f(0x354450,glass,-1.65+i*1.065,1.149,2.119,.955,2.47);
   b(steel,metal,-1.65+i*1.065+.32,1.72,2.17,.037,.706,.063)
  }
  // Suspended glass canopy, balcony rail and brushed-metal doorplates.
  b(0xb6aea2,stone,-1.75,3.888,2.264,6.39,.206,1.251);
  b(0x43616a,glass,-1.65,4.269,3.094,7.26,.062,2.638);
  b(nickel,metal,-1.65,4.29,4.449,7.41,.11,.087);
  for(let k=-3;k<=3;k++){
   const u=-1.65+k*1.157;
   b(nickel,metal,u,4.072,3.07,.127,.207,2.979);
   b(rail,metal,u,4.319,3.04,.048,.056,2.75);
   if(k%2===0)tube(steel,metal,P(u,4.324,4.23),P(u,6.844,2.368),.039,.039,7)
  }
  b(rail,metal,-1.65,5.295,2.664,5.81,.07,.082);
  for(let j=-16;j<=16;j++)b(steel,metal,-1.65+j*.167,4.292,2.663,.024,1.02,.038);
  for(const side of [-1,1]){
   b(0xb8b4a9,worn,-1.65+side*3.171,1.078,2.131,.86,2.775,.165);
   for(let i=0;i<6;i++){
    b(i%2?0xb1afa1:0x938c7a,metal,-1.65+side*3.171,1.188+i*.431,2.242,.769,.377,.073);
    b(0x274c43,frame,-1.65+side*3.171,1.482+i*.431,2.291,.75,.077,.038)
   }
  }
  sign('工学院',...P(-4.821,3.48,2.311),.637,.178,'e','#2c302e');
  for(let s of [-1,1]){
   for(let j=0;j<5;j++){
    b(0xe5dfcf,stone,-1.65+s*2.96,1.23+.437*j,1.713,.694,.399,.051);
    b(0x284d44,metal,-1.65+s*2.96,1.566+.437*j,1.748,.684,.05,.017)
   }
   post(0x494943,frame,...P(2.36+s*.53,1.058,2.464),.215,.46,10,.273);
   oval(0x3c511f,hedge,...P(2.36+s*.53,1.886,2.464),.396,.514,.395,10,7,.102)
  }
  // Twin freestanding COE marks with the same casting on opposite plinths.
  for(const shift of [0,-13.455]){
  const b=(c,k,u,...rest)=>eastDoor.b(c,k,u+shift,...rest);
  const P=(u,...rest)=>eastDoor.P(u+shift,...rest);
  const y0=1.514;
  b(0x064884,plain,5.441,1.082,2.487,3.553,.456,.492);
  b(0xeae8df,plain,3.948,y0,2.551,.135,.917,.199);
  const heart=t=>[4.457+.42*sin(t)**3,2.061+.026*(13*cos(t)-5*cos(2*t)-2*cos(3*t)-cos(4*t))];
  for(let j=0;j<36;j++){
   const a=heart(j*PI/18),q=heart((j+1)*PI/18);
   for(let v of [2.46,2.69])face(0xc41635,plain,P(4.457,2.042,v),P(...a,v),P(...q,v));
   face(0x98112b,plain,P(...a,2.46),P(...q,2.46),P(...q,2.69),P(...a,2.69))
  }
  for(let x of [5.269,6.021])for(let j=0;j<36;j++){
   if(x<5.3&&(j<5||j>=31))continue;
   let point=(t,r,v)=>P(x+cos(t*PI/18)*.372*r,1.979+sin(t*PI/18)*.466*r,v);
   for(let v of [2.46,2.69])face(0xeeeae5,plain,point(j,1,v),point(j+1,1,v),point(j+1,.65,v),point(j,.65,v));
   for(let r of [1,.65])face(0xc8c7c2,plain,point(j,r,2.46),point(j+1,r,2.46),point(j+1,r,2.69),point(j,r,2.69))
  }
  b(pale,plain,6.554,y0,2.551,.136,.916,.205);
  for(let k=0;k<3;k++)b(pale,plain,6.855,y0+.393*k,2.55,.498,.128,.204);
  }
   block(-73.67,-64.16,3.337,15.69,1.26);
   for(let [u,len] of [[-10.91,9.8],[14.91,10.19]]){
     b(0x989185,worn,u,-.063,3.518,len,1.24,1.259);
     b(0x574e3e,plain,u,1.18,3.518,len-.131,.041,1.184);
     for(let i=0;i<len/.589;i++)oval(0x576031,hedge,...P(u-len*.5+.364+i*.57,1.34,3.474),.41,.315,.37,7,4,.195);
     block(-73.532,-62.25-u,1.28,len,.86)
   }
   flat(0xbab6b1,K.pave,-65.073,-.043,-62.87,14.64,42.1);
   // Narrow school banner in front of the north end of the raised bed.
   const banner=10.54;
   post(0x989992,metal,...P(banner,.012,6.51),.059,5.494,10,.047);
   for(const h of [2.91,4.996])b(0x66686b,metal,banner-.39,h,6.51,.826,.037,.054);
   f(0x9d4639,K.flagB,banner-.39,2.947,6.537,.714,2.049);
   block(-70.54,-62.25-banner,.19,.188,.346);
   // Dense parking flanks a clear entrance. Cool grey tree surrounds follow the curb.
   for(const [x,z] of [[-69,-43.58],[-69,-51.33],[-69.44,-55.94],[-60.58,-59.41],[-68.95,-72.11],[-69,-79.02],[-63.89,-82.97],[-63.59,-45.02]]){
     const mature=x===-60.58;
     tree(x,z,R(7.1,10.7)*(mature?.946:1),R(1.67,2.48)*(mature?1.44:1),mature?0:1);
     if(x< -68)block(x,z,.45,.45,.71);
     flat(0x584739,plain,x,-.023,z,1.13,1.13);
     for(const d of [-1,1]){
       box(0x908e89,stone,x,-.065,z+d*.59,1.24,.074,.061);
       box(0x908e89,stone,x+d*.59,-.065,z,.061,.074,1.12)
     }
   }
  }
}
