// Ground-level details on the existing walkable surfaces. All coordinates are metres.
// The sloping faces, grilles and thresholds lie within the current navigation heights.
// Their own deterministic pattern does not consume the campus vegetation random stream.
export function kerb({box,flat,face,front,tube,post,oval,hoop,block,halo,sign,tree,group,pick,tone,R,rnd,K,info,blender,map,plants}){
  const {plain,stone,frame,metal,tile,pave,road}=K;
  const {abs,min,max,sin,cos,PI,ceil,round}=Math;
  const tau=PI*2, sides=[-1,1], charcoal=0x30363a, joint=0x4a4d4b, steel=0x788283,
       granite=0xb1b1aa, inset=0x464c50, zinc=0x949a99, edge=0xc3c1b5, iron=0x626665;
  // A short row of repeated fasteners and small cast-iron parts is drawn as top faces only.
  function disc(x,y,z,r,c,k=metal,n=6){
    const ring=i=>[x+cos(tau*i/n)*r,y,z+sin(tau*i/n)*r];
    const a=ring(0);let b=ring(1);
    for(let j=2;j<n;j++){let d=ring(j);face(c,k,a,d,b);b=d}
  }
  function bar(x,z,X,Z,y,w,c,k=metal){
    const dx=X-x,dz=Z-z,m=.5*w/(Math.hypot(dx,dz)||1),s=dz*m,t=dx*m;
    face(c,k,[x+s,y,z-t],[x-s,y,z+t],[X-s,y,Z+t],[X+s,y,Z-t]);
  }
  // A plane from an inside edge to an outside edge, facing up irrespective of direction.
  function slope(x,z,X,Z,w,y,Y,c,k){
    let dx=X-x,dz=Z-z,m=w*.5/Math.hypot(dx,dz),s=dz*m,t=dx*m;
    face(c,k,[x+s,y,z-t],[x-s,y,z+t],[X-s,Y,Z+t],[X+s,Y,Z-t])
  }
  // Slotted channels with independent steel edge profiles. The large runs have inset
  // expansion gaps. Shorter runs have removable heel-safe stainless grates.
  function channel(x,z,L,across,y,style=0){
    const W=style===0?.078:style===1?.152:.193;
    const pad=(u,v,Y,w,d,c,k=metal)=>flat(c,k,x+(across?u:v),Y,z+(across?v:u),across?w:d,across?d:w);
    pad(0,0,y,L,W,charcoal,frame);
    const n=ceil(L/(style===0?1.125:.966)), span=L/n;
    for(let i=0;i<n;i++){
      const u=(i+.5)*span-L*.5;
      const color=tone(zinc,1+.058*sin(i*1.73+z));
      for(const s of sides)pad(u,s*(W/2-.011),y+.002,span-.006,.018,color);
      if(style===0){
        pad(u,0,y+.003,span-.013,.015,steel);
        pad(u+span*.46,0,y+.004,.023,.045,inset,frame);
      }else{
        const count=round(span/.047);
        for(let j=0;j<count;j++)pad(u+span*((j+.5)/count-.5),0,y+.0025,span/count-.018,W-.036,color);
        pad(u,0,y+.0033,span-.007,.012,steel);
        for(const s of sides)pad(u+s*(span/2-.013),0,y+.004,.015,W-.009,zinc);
      }
    }
  }
  group('07 广场/南门门槛与防滑嵌条',false);
  // Align to the narrow doorway, without a platform projecting across the plaza.
  const door=1.22;
  flat(0x34393c,frame,door,.018,-44.522,7.86,1.142);
  for(let i=0;i<32;i++){
    const z=-45.06+i*.0347;
    flat(i%2?0x505152:0x535756,plain,door,.019,z,7.842,.029);
    flat(0x767d7d,metal,door,.021,z-.01,7.842,.005);
  }
  for(let i=0;i<=6;i++)flat(zinc,metal,door+7.839*(i/6-.5),.022,-44.52,.016,1.141);
  for(let s of sides){
    flat(zinc,metal,door,.021,-44.522+s*.56,7.86,.022);
    let x=door+s*2.89;
    flat(0x747675,metal,x,.027,-45.36,1.926,.48);
    for(let i=0;i<3;i++)flat(charcoal,frame,x,.029,-45.23-i*.064,1.912,.019);
    for(let t of sides)disc(x+t*.8,.031,-45.19,.012,edge);
  }
  // Recessed drainage at the open threshold and stone perimeter joints.
  channel(.61,-41.593,22.873,true,.013,1);
  channel(-11.986,-39.763,2.38,true,.019);
  channel(13.555,-39.763,2.218,true,.019);
  for(let [a,b] of [[-29.55,-14.26],[15.94,49.57]]){
    let n=round((b-a)/1.12),w=(b-a)/n;
    for(let i=0;i<n;i++){
      const x=a+(i+.5)*w;
      flat(tone(0x9d9e98,1+.041*cos(x*1.98)),stone,x,.014,-39.814,w-.009,.341);
      flat(0xb5aea2,stone,x,.016,-39.639,w-.007,.044)
    }
    channel((a+b)/2,-39.501,b-a,true,.022)
  }
  // Narrow facade channels at the side entrances are interrupted by the canopies.
  for(const [x,z] of [[-30.054,-99.22],[50.055,-74.17]]){
    const side=x<0?-1:1;
    channel(x,(-40.05+z+8.58)/2,-z-48.63,false,.023);
    channel(x,(z-8.58-132.94)/2,z-8.58+132.94,false,.023);
    channel(x+side*1.101,z,15.73,false,.024,1);
    for(let step=-1;step<=1;step++){
      const Z=z+step*4.96;
      box(steel,metal,x-side*.534,.002,Z,.175,.034,3.53);
      for(let j=0;j<6;j++)flat(0x74776f,frame,x+side*(-.362+.044*j),.031,Z,.017,3.439)
    }
  }
  group('07 广场/嵌灯压边与中轴箅子',false);
  // Match the existing 8 × 6 array of flush linear fittings.
  for(let i=0;i<8;i++)for(let j=0;j<6;j++){
    const x=-19.91+i*4.21,z=-12.1-j*4.27-((i+2*j)%3)*.95;
    for(let s of sides){
      flat(0x797d7b,metal,x+.099*s,.026,z,.016,1.191);
      flat(0x8b8f8d,metal,x,.026,z+.57*s,.182,.047);
      for(let t of sides)disc(x+t*.064,.029,z+s*.567,.0087,charcoal,frame);
    }
  }
  for(let x=-42.1;x<59;x+=4.62)for(const z of [-8.62,5.06]){if(Math.abs(x-.625)<6.74)continue;
    for(let i=0;i<=5;i++)flat(steel,metal,x,.026,z+i*.079-.1975,.529,.017);
    for(const s of sides){
      flat(zinc,metal,x+.27*s,.028,z,.024,.48);
      flat(zinc,metal,x,.028,z+.227*s,.529,.022);
      for(const t of sides)disc(x+.261*s,.031,z+.207*t,.012,charcoal,frame)
    }
  }
  for(const z of [-8.13,4.576]){
    // Saw-cut expansion joints beside the two long transverse promenades.
    for(const x of [-31.362,24.783])flat(0x585a5a,frame,x,.021,z,x<0?22.568:67.71,.018)
  }
  // Granite cope joints and narrow bevel around the clipped lawns.
  group('08 景观/花池石材贴边',false);
  for(const [x,z,w,d,t] of map){
    if(t!==1||x>59||z<-93||z>43)continue;
    for(const s of sides){
      const faceX=x+s*(w/2-.048),faceZ=z+s*(d/2-.048);
      let n=round((d-.19)/.97),span=(d-.19)/n;
      for(let j=0;j<n;j++){
        const Z=z+span*(j+.5-n/2);
        flat(tone(0xb9b8ae,1+.052*sin(x*.22+j*1.88)),stone,faceX,.134,Z,.076,span-.013);
        slope(faceX+s*.037,Z,faceX+s*.052,Z,span-.011,.134,.115,0xaaa99e,stone);
        flat(0x858479,frame,faceX,.136,Z+span*.5,.081,.009);
      }
      n=max(1,round(w/.972));span=w/n;
      for(let i=0;i<n;i++){
        const X=x+(i+.5-n/2)*span;
        flat(tone(0xbab9af,1+.035*cos(z+i*3.6)),stone,X,.134,faceZ,span-.009,.077);
        slope(X,faceZ+s*.037,X,faceZ+s*.052,span-.009,.134,.115,0xa8a89c,stone);
        if(i>0)flat(0x828079,frame,X-span*.5,.137,faceZ,.008,.083)
      }
    }
  }
  group('08 景观/花箱包角与压条');
  for(const [x,z,w,d,t,h,border] of map){
    if(t!==0||!border)continue;
    const top=.025+h*.68;
    // The narrow box sections surrounding the two inset squares join end-to-end.
    // Coat only external faces at those junctions. Every vent remains inside the footprint.
    for(const side of sides)for(const across of [true,false]){
      const length=across?w:d,depth=across?d:w;
      if(length<.56)continue;
      const edge=(c,k,u,y,v,W,H,D)=>{
        const a=side*(depth*.5+v);
        box(c,k,x+(across?u:a),y,z+(across?a:u),across?W:D,H,across?D:W)
      };
      edge(0x4c4238,frame,0,.015,.002,length-.021,.053,.013);
      edge(0x63402f,K.wood,0,top-.026,.005,length-.011,.027,.017);
      edge(0x613c2a,plain,0,top*.53,.001,length-.011,.008,.009);
      const count=ceil(length/1.495);
      for(let i=0;i<=count;i++){
        const u=(i/count-.5)*(length-.062);
        edge(0x684835,metal,u,.068,.007,.039,top-.091,.015);
        for(const Y of [.103,top-.058])edge(0x897b68,metal,u,Y,.017,.015,.014,.009)
      }
    }
  }
  // Short ramps connect the zebra crossings to the two unobstructed links around
  // the existing row of planter boxes, leaving the pedestrian promenade clear.
  group('07 广场/西街缘石与缓坡',false);
  const links=[[-101.74,-96.33],[-43.64,-40.42],[-9.725,-7.91],[4.16,6.09],[29.771,31.695]];
  function graniteEdge(a,b){
    const n=round((b-a)/.941),width=(b-a)/n;
    for(let j=0;j<n;j++){
      const z=a+(j+.5)*width,c=tone(0xa7a99f,1+.055*cos(j*3.22+a));
      box(c,stone,-43.014,-.097,z,.239,.125,width-.009);
      slope(-43.122,z,-43.161,z,width-.009,.029,-.016,0x90938b,stone);
      flat(0x84847b,frame,-43.014,.03,z+width*.5,.211,.01);
    }
  }
  let run=-132.6;
  for(const [a,b] of links){
    graniteEdge(run,a);
    const l=b-a,z=(a+b)*.5;
    const n=ceil(l/.807);
    for(let j=0;j<n;j++){
      const Z=a+(j+.5)*l/n;
      slope(-43.099,Z,-44.466,Z,l/n-.006,.024,-.079,tone(0xb4b4ac,.97+.045*sin(j*3.98)),stone);
    }
    for(let k=0;k<3;k++)flat(0x72756e,frame,-43.28-k*.078,.015-.0059*k,z,.018,l-.093);
    for(const s of sides){
      const Z=z+s*l*.5;
      const p=[-43.1,.025,Z+s*.341],q=[-43.1,.024,Z],r=[-44.466,-.079,Z];
      face(0xb2b2aa,stone,p,s>0?q:r,s>0?r:q);
      const end=[-43.1,-.079,Z+s*.341];
      face(0x777a75,stone,p,s>0?r:end,s>0?end:r)
    }
    run=b;
  }
  graniteEdge(run,42.96);
  for(const z of [-115.2,-86.112,-62.1,-35.33,-15.73,1.563,15.53,37.523]){
    flat(0x74736e,plain,-43.463,-.079,z,.552,.862);
    flat(charcoal,frame,-43.463,-.073,z,.456,.793);
    for(const s of sides)flat(steel,metal,-43.463+s*.221,-.068,z,.029,.786);
    for(let j=0;j<13;j++)flat(iron,metal,-43.463,-.065,z-.366+j*.061,.423,.033);
    flat(steel,metal,-43.463,-.062,z,.043,.75)
  }
  for(const z of [-43.374,-8.832,5.279]){
    flat(0xbebdb7,stone,-57.344,-.078,z,1.081,1.431);
    slope(-57.976,z,-56.623,z,1.393,.024,-.074,0xb3b3ab,stone)
  }
  // Reinforced inspection covers. A cast perimeter ring, two lifting slots and
  // a raised lozenge tread make their scale legible at pedestrian height.
  group('07 广场/铸铁检修井盖',false);
  function cover(x,z,y,r=.364,light=false){
    const clr=light?0x85857e:0x555954;
    post(joint,frame,x,y-.021,z,r+.052,.024,32);
    post(tone(clr,1.18),metal,x,y+.003,z,r+.027,.007,32);
    post(charcoal,frame,x,y+.01,z,r,.002,32);
    post(clr,metal,x,y+.012,z,r-.015,.004,32);
    const ring=(a,d)=>[x+d*cos(a),z+d*sin(a)];
    for(let i=0;i<24;i++){
      const a=tau*i/24,b=tau*(i+1)/24;
      const e=ring(a,r-.047),f=ring(b,r-.047);
      bar(...e,...f,y+.018,.011,tone(clr,.64),frame);
      if(i%3===0)disc(x+(r+.012)*cos(a),y+.014,z+(r+.012)*sin(a),.0092,joint,frame);
    }
    for(let k=-3;k<=3;k++)for(let j=-3;j<=3;j++){
      const d=r*.193;
      if((k*k+j*j)>10||(k===0&&j===0))continue;
      let X=x+d*j,Z=z+d*k;
      if(j===0&&abs(k)===3)flat(charcoal,frame,X,y+.02,Z,.071,.027);
      else{
        const s=(j+k)%2?1:-1;
        bar(X-.019,Z-.022*s,X+.019,Z+.022*s,y+.019,.012,tone(clr,1.22));
      }
    }
    disc(x,y+.02,z,.038,tone(clr,.78),frame,16);
    disc(x,y+.021,z,.026,clr,metal,12)
  }
  for(const [x,z,y,r] of [[-45.78,-27.267,-.085,.379],[-53.175,6.37,-.085,.342],[-45.986,25.15,-.085,.375],
       [-47.236,-69.39,-.085,.35],[61.347,-21.823,-.085,.353],[23.653,46.537,-.082,.361]]){
    cover(x,z,y,r)
  }
  for(const [x,z,y,r] of [[-32.365,-44.66,0,.301],[-32.29,-89.05,0,.261],[-41.778,-19.2,0,.249],
      [-28.442,-8.262,.013,.223],[23.618,-8.847,.013,.217],[47.616,-38.427,0,.28],[-17.356,-38.317,.009,.196],
      [51.734,-63.776,0,.25],[-26.911,38.16,.009,.229]]){
    cover(x,z,y,r,true)
  }
  group('09 小品/灯杆法兰与检修口');
  function fixture(x,z,h,arm,y){
    post(0x8f928d,metal,x,y-.041,z,.235,.094,12,.215);
    post(0x50585b,metal,x,y+.053,z,.192,.047,10,.186);
    for(let i=0;i<4;i++){
      const a=i*PI/2+.785;
      post(steel,metal,x+.175*cos(a),y+.099,z+.175*sin(a),.022,.032,6);
      disc(x+.175*cos(a),y+.132,z+.175*sin(a),.012,edge)
    }
    post(steel,metal,x,.495,z,.151,.083,9,.091);
    box(0x464f51,frame,x,.168,z+.135,.096,.244,.024);
    box(steel,metal,x,.183,z+.149,.071,.211,.013);
    for(const i of [.201,.377])tube(0x4c5557,frame,[x,i,z+.155],[x,i,z+.161],.009,.009,6);
    post(railColor,metal,x,h-.587,z,.074,.077,8);
    tube(0x838780,metal,[x,h-.552,z],[x+arm*.49,h-.013,z],.028,.028,5,false);
    post(0x6e7878,metal,x,h-.124,z,.079,.198,9,.074);
    box(0x888d89,metal,x+arm,h+.237,z,.544,.028,.205);
    for(let j=0;j<5;j++)box(0x6e7976,metal,x+arm-.201+.102*j,h+.261,z,.032,.027,.184);
    box(0xbbbcac,metal,x+arm,h+.066,z,.778,.064,.033);
  }
  const railColor=0x768080;
  for(let z=-126;z<43;z+=18.5){
    if(abs(z)<=6||abs(z-47)<=5)continue;
    fixture(-42.6,z,6.62,-1.25,0);
    fixture(58.26,z,6.56,1.11,0)
  }
  for(let x=-34.8;x<58;x+=18.76)fixture(x,42.3,5.99,.21,.012);
  // Bicycle wheel guides are entirely inside the existing parking rectangles.
  // The unoccupied bay in each long row is deliberately left as a walk-through gap.
  group('15 交通/不锈钢自行车轮架');
  function rack(x,z,n,y,dir,gap=.912){
    for(let i=0;i<n;i++){
      if(i===3&&n>6)continue;
      const Z=z+(i-(n-1)/2)*gap, X=x+dir*.435;
      for(const side of sides){
        const near=Z+side*.188, low=X+dir*.078, high=X+dir*.387;
        box(0x777e80,metal,(low+high)*.5,y-.006,near,.392,.035,.075);
        for(const a of [low,high])post(zinc,metal,a,y+.029,near,.021,.016,6);
        let prev;
        for(const [u,h] of [[.099,.023],[.099,.119],[.162,.218],[.234,.258],[.318,.236],[.371,.154],[.371,.024]]){
          const q=[X+u*dir,y+h,near];
          if(prev)tube(0x949a9b,metal,prev,q,.019,.019,5,false);
          prev=q
        }
      }
    }
  }






  rack(67.82,28,7,-.046,-1);
}
