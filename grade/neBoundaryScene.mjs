// Keep wall centre lines in the same metres as navigation. Convert each
// corner back to the drawing grid separately, including the special Z scale
// along apartment 3. The normal terrain pass lifts every vertex afterwards.
import {DX,localZ,SX,SZ} from './survey.mjs';
import {siteTools} from './siteTools.mjs';
import {neGates,neWalls} from './neBoundary.mjs';

const both=[-1,1],iron=0x304943,steel=0x8b9593,cream=0xd5cbb8;
function frame(api,{a:[x,z],b:[X,Z]}){
 const length=Math.hypot(X-x,Z-z),c=(X-x)/length,s=(Z-z)/length;
 function p(u,y,v){
  const a=DX(x+c*u-s*v);
  return [a,y,localZ(a,z+s*u+c*v)]
 }
 // A continuous course has no internal end faces. Only the posts and
 // the outer ends of short trim pieces need closed returns.
 function band(color,k,l,r,y,h,w,depth=0,ends=false,soffit=false){
  const t=y+h,f=depth+w/2,n=depth-w/2;
  const a=p(l,y,f),b=p(r,y,f),d=p(r,t,f),e=p(l,t,f);
  const A=p(l,y,n),B=p(r,y,n),D=p(r,t,n),E=p(l,t,n);
  api.face(color,k,a,b,d,e);
  api.face(color,k,B,A,E,D);
  api.face(color,k,e,d,D,E);
  if(ends){api.face(color,k,A,a,e,E);api.face(color,k,b,B,D,d)}
  if(soffit)api.face(color,k,A,B,b,a)
 }
 function leaf(color,k,l,r,y,t){
  const a=p(l,y,0),b=p(r,y,0),d=p(r,t,0),e=p(l,t,0);
  api.face(color,k,a,b,d,e);api.face(color,k,b,a,e,d)
 }
 return {length,p,band,leaf}
}

function fencing(api){
 const {K,group,face}=api;
 const piers=new Set(),snow=[];
 const sorted=[
  ['residential','北区家属院 · 灰砖短墙和铁网'],
  ['outer','石板房南路 · 石基绿栏与转角'],
  ['campus','教学区北界 · 砖柱和竖向透空栏杆'],
  ['mesh','沿河路 · 临水围栏和灌木'],
  ['rail','公三东路 · 长扶手与银灰护栏']
 ];
 for(const [style,name] of sorted){
  group('25 校园/'+name);
  const bank=style==='mesh',low=style==='rail',inner=style==='campus';
  const north=style==='residential',outer=style==='outer';
  const height=low?1.21:bank?1.96:inner?1.91:outer?2.24:2.09;
  const plinth=bank||low?.124:inner?.354:outer?.938:.656;
  const metal=low?steel:bank?0x303936:outer?0x235847:iron;
  const postColor=inner?0xa26750:north?0xa2937f:0xada79c;
  const stem=bank||low?.084:inner?.324:.302;
  for(const wall of neWalls){
   if(wall.style!==style)continue;
   const {length:L,p,band,leaf}=frame(api,wall);
   // Post spacing is adapted to each straight run, never to a nearby
   // parallel road. This avoids slivers and holes at the angle changes.
   const n=Math.max(1,Math.round(L/(bank||low?3.08:inner?3.24:outer?4.22:4.86)));
   const w=L/n;
   for(let i=0;i<=n;i++){
    const u=i*w,key=i===0?wall.a.join():i===n?wall.b.join():null;
    if(!key||!piers.has(key)){
     if(key)piers.add(key);
     const big=!bank&&!low&&(inner||i%3===0||key);
     if(big){
      const l=u-stem/2,r=u+stem/2;
      band(postColor,inner?K.brick:K.stone,l,r,-.235,height+.298,stem,0,true);
      band(cream,K.granite,l-.036,r+.036,height+.059,.104,stem+.072,0,true,true);
      if(inner){
       band(0x736b62,K.granite,l-.012,r+.012,-.24,.57,stem+.024,0,true);
       band(0x5e635f,K.metal,l-.011,r+.011,height-.022,.047,stem+.022,0,true)
      }
     }else{
      band(metal,K.metal,u-.042,u+.042,plinth-.05,height-plinth+.142,.085,0,true);
      if(bank||low)band(0x525c5c,K.frame,u-.07,u+.07,plinth-.033,.12,.145,0,true)
     }
    }
    if(i===n)break;
    const v=(i+1)*w;
    // The footing and rails are split at each post to follow changes
    // in gradient. All bottom vertices are below the grass and kerb.
    const stone=inner?0x9b8777:bank||low?0x776f65:outer?0x898884:0x908e84;
    const width=inner?.279:bank||low?.268:.292;
    band(stone,K.stone,u,v,-.275,plinth+.275,width);
    if(!(bank||low))band(0xbeb6a7,K.granite,u,v,plinth-.018,.082,width+.058);
    const bottom=plinth+(bank||low?.072:.138);
    for(const y of [bottom,height-.061])
     band(metal,K.metal,u,v,y,.052,.063,0,false,true);
    if(bank||north){
     leaf(metal,K.chain,u,v,bottom+.021,height-.036);
     if(bank){
      // The narrow continuous bed in walk 1 is on the road side.
      const h=.407+.073*Math.cos(i*4.284);
      band(i%2?0x505e3e:0x5d6644,K.hedge,u+.012,v-.012,-.231,h+.219,.586,.421,true);
      if(i%3!==1){
       const t=i*5.267+L;
       snow.push([p,u+.31+.23*Math.cos(t),v-.67-.47*Math.sin(t),h-.008,.43,.21+.037*Math.cos(t)])
      }
     }
    }else{
     if(low)for(const y of [.494,.847])band(steel,K.metal,u,v,y,.037,.04,0,false,true);
     const count=Math.max(2,Math.round(w/(low?.519:inner?.182:.214)));
     const half=low?.021:inner?.019:.016;
     for(let j=1;j<count;j++){
      const t=u+j*w/count;
      leaf(metal,K.metal,t-half,t+half,bottom+.01,height+(low?-.05:.048));
      if(inner){
       // Two orthogonal flanges keep the narrow iron sections visible
       // from the pavement as well as from the opposite side of the gate.
       const a=p(t,bottom+.01,half),b=p(t,bottom+.01,-half);
       const c=p(t,height+.048,-half),d=p(t,height+.048,half);
       face(0x243b36,K.metal,a,b,c,d);face(0x243b36,K.metal,b,a,d,c)
      }
     }
    }
    if((inner||outer||north)&&w>1&&i%4!==2){
     const shift=.5+.242*Math.sin(8.1*u+L);
     snow.push([p,u+.19+shift*.27*w,v-.211-(1-shift)*.24*w,plinth+.064,0,width*.55])
    }
   }
  }
 }
 // The posts, mesh and rails above remain active in both seasons. Only
 // interrupted snow shoulders disappear when switching back to autumn.
 group('23 冬季/东北校界 · 压顶和绿篱上的残雪',false);
 for(const [p,l,r,y,v,h] of snow){
  const a=p(l,y-.016,v),b=p(r,y-.016,v);
  const top=p(l+(r-l)*.43,y+.047,v+.11*h);
  const edge=[a,p(l+.113,y-.009,v+h),p(r-.19,y-.01,v+h*.93),b,
   p(r-.1,y-.012,v-h),p(l+.17,y-.01,v-.84*h)];
  for(let j=0;j<edge.length;j++)face(0xe1e6ec,K.snow,edge[j],edge[(j+1)%edge.length],top)
 }
}

function passages(api,layout){
 const {box,sign,glow,group,K}=siteTools(api,layout,'东北校界');
 group('门柱灯与双面分区牌');
 for(const {id,a,b} of neGates){
  if(id==='east'||id==='north')continue;
  if(id==='reader'){
   // Filmed inner threshold. Both labels sit on the existing canopy
   // fascia, well above the open reader, with no new obstruction.
   const x=SX(-52.269);
   for(const s of both){
    const z=SZ(-186.06+s*2.219),dir=s<0?'n':'s';
    box(0x284c43,K.metal,x,2.598,z,3.2,.347,.09);
    sign(s<0?'教学区':'家属区',x,2.774,z+s*.055,1.018,.24,dir,'#fff6dc','lit')
   }
   continue
  }
  const upper=id==='upper';
  for(const [j,[x,z]] of [a,b].entries()){
   const side=j===0?-1:1;
   // Gate lanterns are centred on the solid jambs. The offset sign
   // returns along the fence so no part projects into a lane.
   const y=upper?2.252:2.073;
   box(0x515e59,K.metal,x,y-.009,z,.338,.086,.339);
   box(0xffedd2,K.lantern,x,y+.072,z,.243,.216,.243);
   box(0x384d49,K.metal,x,y+.288,z,.364,.05,.363);
   for(const u of both)for(const v of both)
    box(0x394a46,K.metal,x+u*.12,y+.069,z+v*.12,.026,.224,.026);
   glow(x,z,3.56,3.56,.43);
   if(j===1)continue;
   const X=x+side*1.42;
   box(0xcac4ad,K.metal,X,1.21,z,1.952,.582,.124);
   for(const v of both){
    const name=upper?'北区家属院':v<0?'教学区':'家属区';
    box(v<0&&!upper?0x235747:0x485760,K.metal,X,1.239,z+v*.071,1.887,.525,.029);
    sign(name,X,1.503,z+v*.098,upper?1.568:.981,.339,v<0?'n':'s','#fff8df')
   }
  }
 }
}

// Between the fence and the river there is room for a second tree line.
// Keep gaps between the clumps and preserve the original avenue and lamps.
function riverPlanting(api){
 const {K}=api;
 api.group('25 校园/东北街巷 · 河岸灌木与下层树带');
 // Two long grass sheets around the library ramp use different end
 // points in the dormitory survey grid. Their common edge diverges by
 // about 23 cm here. Back the seam with grass just below both sheets.
 // The normal terrain pass folds this strip along all local contours.
 const ground=(x,z)=>[DX(x),-.18,localZ(DX(x),z)];
 api.face(0x788653,K.grass,ground(67,-143.36),ground(371,-143.36),
  ground(371,-146.02),ground(67,-146.02));
 for(const wall of neWalls){
  if(!wall.id.startsWith('bank-'))continue;
  const {length:L,p}=frame(api,wall);
  for(let i=0;i<L-2;i+=7.86){
   const t=i*.687+L;
   const depth=-4.627+1.64*Math.sin(t);
   for(let j=0;j<4;j++){
    const h=.52+.18*Math.cos(t+j*1.7);
    const at=p(i+.602+j*1.119,h*.512,depth+.621*Math.sin(j*2+t));
    api.oval(j%2?0x586341:0x69784d,K.hedge,...at,1.162,h,.979,7,4,.174)
   }
   if(Math.cos(t)<-.4)continue;
   const [x,,z]=p(i+4.31,0,-12.874+1.79*Math.cos(t));
   api.tree(x,z,8.71+1.71*Math.sin(t),2.814+.29*Math.cos(t),z< -50?2:0)
  }
 }
}

export function neBoundaryScene(api,layout){
 fencing(api);
 passages(api,layout);
 riverPlanting(api)
}
