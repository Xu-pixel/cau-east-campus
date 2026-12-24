// Coordinates in site metres. Positive heading turns from north towards east.
// Only the parking footprints join the walking grid, never a moving vehicle.
const {PI,sin,cos,abs,max,min,hypot,atan2,floor}=Math;
const right=PI/2;
function row(x,z,yaw,count,spacing=.8){
 return Array.from({length:count},(_,i)=>({
  x:x+i*spacing*cos(yaw),z:z+i*spacing*sin(yaw),kind:'bike',yaw:yaw+(.024*((i*3)%7-3))
 }))
}
function car(x,z,yaw){return {kind:'car',x,z,yaw}}
function stop(id,name,x,z,yaw,parked,kinds=['bike','car']){
 return {id,name,x,z,yaw,parked,kinds}
}
export const rideStations=[
 stop('arena','奥运体育馆西侧',-6.6,166.2,.057,[
  ...row(-10.62,150.88,right,10),...row(-13.32,150.94,right,10),...row(-10.62,161.24,right,1)
 ],['bike']),
 stop('avenue','西门林荫道',-482,123.45,right,[
  ...row(-473.9,115.48,PI,5),car(-465.6,127.55,right)
 ]),
 stop('alumni','校友之家',-312,148.27,right,[
  ...row(-308,151.92,0,4)
 ]),
 stop('garden','经管院花廊',-352,373,0,[
  ...row(-358.6,375.25,right,3)
 ]),
 stop('north','北门林荫路',-93,-265,PI,[
  ...row(-87.74,-253.61,0,1),...row(-87.74,-256,PI,1)
 ]),
 stop('library','图书馆北路',7,-151.35,right,[]),
 stop('river','沿河车场',83.846,-122.702,2.631,[
  car(84.53,-108.623,-.51),car(87.90,-102.602,2.631)
 ]),
 stop('dorm','公三门前路',69.65,-15,PI,[
  ...row(77.2,-12.6,-right,4)
 ]),
 stop('east','风味餐厅南',266,249.5,-right,[
  car(230.25,257.44,right)
 ])
];
export const parking=rideStations.flatMap(r=>r.parked);
const occupied=parking.map(({kind,x,z,yaw})=>{
 const car=kind==='car',a=car?1.018:.302,b=car?2.16:.891;
 const w=abs(cos(yaw))*a+abs(sin(yaw))*b,d=abs(sin(yaw))*a+abs(cos(yaw))*b;
 return [x-w,z-d,x+w,z+d]
});
const tagged=new WeakSet();
export function withRideParking(data){
 if(tagged.has(data))return data;
 const copy={...data,obstacles:[...data.obstacles,...occupied]};
 tagged.add(copy);
 return copy
}

export const clamp=(x,a,b)=>max(a,min(b,x));
export const bearing=t=>atan2(sin(t),cos(t));
export const chassis={
 bike:{axle:1.116,radius:.309,half:.32,length:.887,top:5.55,sprint:7.4,reverse:1.45,accel:2.6,drag:1.25,brake:5.9,turn:.61},
 car: {axle:2.62,radius:.318,half:.947,length:2.132,top:7.4,sprint:10.85,reverse:3.32,accel:3.4,drag:1.45,brake:9.1,turn:.633}
};
function indexRoads(ways){
 const map=new Map(),edges=[];
 const cell=(x,z)=>floor(x/12)+128*floor(z/12);
 for(const {kind,width,points} of ways){
  if(kind!=='road'||width<3.2)continue;
  for(let i=1;i<points.length;i++){
   const [x,z]=points[i-1],[u,v]=points[i],dx=u-x,dz=v-z,len=hypot(dx,dz);
   if(len<.05)continue;
   const dir=atan2(dx,-dz),road={x,z,fx:dx/len,fz:dz/len,len,dir,width};
   edges.push(road);
   // The radius on both sides of a rounded join is part of the lane.
   const radius=width*.5;
   for(let j=floor((min(z,v)-radius)/12);j<=floor((max(z,v)+radius)/12);j++)
    for(let k=floor((min(x,u)-radius)/12);k<=floor((max(x,u)+radius)/12);k++){
     const id=k+128*j;
     if(!map.has(id))map.set(id,[]);
     map.get(id).push(road)
    }
  }
 }
 const along=(r,x,z)=>clamp((x-r.x)*r.fx+(z-r.z)*r.fz,0,r.len);
 function includes(x,z,clearance){
  const near=map.get(cell(x,z));
  if(!near)return false;
  for(const r of near){
   const a=along(r,x,z);
   if((x-r.x-r.fx*a)**2+(z-r.z-r.fz*a)**2<=(r.width*.5-clearance)**2)return true
  }
  return false
 }
 return {along,includes,edges}
}

// Use the same fitted ground and clearance queries as walking. Public roads,
// pedestrian flyovers and the two levels of the gallery are not car lanes.
export function rideNetwork(data,nav){
 const roads=indexRoads(data.layout.ways),surface=data.surface;
 const blockedMat=(x,z)=>surface?.material?.(x,z)===8;
 function fits(kind,x,z,yaw){
  if(!Number.isFinite(x+z+yaw)||!chassis[kind])return false;
  const dx=sin(yaw),dz=-cos(yaw),car=kind==='car';
  if(car&&!roads.includes(x,z,.94))return false;
  if(!nav.open(x,z,car?.54:.321)||blockedMat(x,z))return false;
  const ground=nav.height(x,z);
  if(!Number.isFinite(ground))return false;
  if(!car){
   if(!nav.open(x+dx*.135,z+dz*.135,.365))return false;
   for(const d of [-.628,.628]){
    const u=x+dx*d,v=z+dz*d;
    if(!nav.open(u,v,.292)||blockedMat(u,v)||abs(nav.height(u,v)-ground)>.115)return false
   }
  }else{
   // Ten overlapping discs enclose the corners of our 4.26 × 1.84 m
   // body. Radius stays inside the 0.7 m neighbourhood indexed by nav.
   for(const d of [-1.708,-.854,0,.854,1.708]){
    const u=x+dx*d,v=z+dz*d;
    if(!roads.includes(u,v,.78))return false;
    for(const t of [-.472,.472]){
     const a=u-dz*t,b=v+dx*t;
     if(!nav.open(a,b,.647)||blockedMat(a,b)||abs(nav.height(a,b)-ground)>.228)return false
    }
   }
  }
  return true
 }
 function lane(kind,x,z,yaw,d){
  const a=sin(yaw),b=-cos(yaw);
  const step=kind==='car'?.73:.478;
  for(let i=0;i<=d;i+=step)if(!fits(kind,x+a*i,z+b*i,yaw))return i;
  return d
 }
 function find(kind,p,yaw=0,id){
  if(kind!=='car'&&kind!=='bike'||!Number.isFinite(p[0]+p[1]+yaw))return null;
  const stop=id==null?null:rideStations.find(s=>s.id===id);
  if(id!=null&&!stop?.kinds.includes(kind))return null;
  const ax=stop?.x??p[0],az=stop?.z??p[1],dir=stop?.yaw??yaw;
  const result=(x,z,yaw)=>({x,z,yaw:bearing(yaw),distance:hypot(x-p[0],z-p[1])});
  if(stop&&fits(kind,ax,az,dir))return result(ax,az,dir);
  let best=null,cost=Infinity;
  const car=kind==='car',distance=car?13:6;
  const tryPose=(x,z,h,penalty)=>{
   const d=hypot(ax-x,az-z)+penalty;
   if(d>=cost)return;
   const n=lane(kind,x,z,h,distance);
   if(n<(car?3.1:1.42))return;
   const score=d+(distance-n)*(car?1.48:1.2);
   if(score>=cost)return;
   cost=score;best=result(x,z,h)
  };
  if(!car){
   // First try keeping the rider at the exact same place. A forward
   // clearance test turns away from the door if the walker faces a wall.
   for(const i of [0,1,-1,2,-2,3,-3,4,-4,5,-5,6,-6,7,-7,8]){
    const h=dir+i*PI/8;
    tryPose(ax,az,h,abs(i)*.136);
    if(cost===0)return best
   }
   if(cost<1.4)return best;
   for(const i of [0,1,-1,2,-2,3,-3,4]){
    const h=dir+i*PI/4;
    for(const r of [1.2,2.6,4.2]){
     const x=ax+sin(h)*r,z=az-cos(h)*r;
     if(!nav.clear([ax,az],[x,z]))continue;
     for(const angle of [0,right,-right])tryPose(x,z,h+angle,abs(i)*.125)
    }
   }
   if(best)return best
  }
  // Project to the closest clear stretch, on the right hand side of each
  // eligible segment. Keep the discovered distance for the confirmation UI.
  const options=[];
  for(const r of roads.edges){
   const a=roads.along(r,ax,az);
   if(hypot(r.x+r.fx*a-ax,r.z+r.fz*a-az)>72)continue;
   for(const sign of [1,-1]){
    const h=r.dir+(sign<0?PI:0),error=abs(bearing(h-dir));
    for(const shift of [0,2.3,-2.3,5,-5,10,-10,19,-19,30,-30]){
     const b=a+shift;
     if(b<0||b>r.len)continue;
     for(const offset of [min(1.55,r.width*.182),0]){
      const x=r.x+r.fx*b-r.fz*offset*sign,z=r.z+r.fz*b+r.fx*offset*sign;
      const penalty=(offset?0:1.29)+error*.81;
      options.push({x,z,h,penalty,score:hypot(ax-x,az-z)+penalty})
     }
    }
   }
  }
  options.sort((a,b)=>a.score-b.score);
  for(const option of options){
   if(option.score>=cost)break;
   tryPose(option.x,option.z,option.h,option.penalty)
  }
  return best
 }
 function exit(kind,p,yaw){
  // Take the traffic-free side if the driver's side is obstructed.
  for(const sign of [-1,1])for(const offset of [0,.6,-.6]){
   const side=(kind==='bike'?.68:1.48)*sign;
   const x=p[0]+cos(yaw)*side+sin(yaw)*offset,z=p[1]+sin(yaw)*side-cos(yaw)*offset;
   if(nav.open(x,z,.34)&&nav.clear(p,[x,z])&&abs(nav.height(x,z)-nav.height(...p))<.164)return [x,z]
  }
  return [p[0],p[1]]
 }
 // A camera is not constrained to paving. Test only scenery, not painted
 // edges or the navigation grid. Approaching an obstacle pulls it in
 // immediately. Releasing the spring is damped by the presentation layer.
 const blocks=new Map(),cell=(x,z)=>floor(x/8)+256*floor(z/8);
 for(const box of withRideParking(data).obstacles){
  const [l,n,r,s]=box;
  for(let i=floor((l-.185)/8);i<=floor((r+.185)/8);i++)
   for(let j=floor((n-.185)/8);j<=floor((s+.185)/8);j++){
    const key=i+256*j;
    if(!blocks.has(key))blocks.set(key,[]);
    blocks.get(key).push(box)
   }
 }
 function boom(x,z,angle,limit){
  const dx=-sin(angle),dz=cos(angle);
  for(let s=.26;s<limit+.21;s+=.146){
   const u=x+dx*s,v=z+dz*s,near=blocks.get(cell(u,v));
   if(near&&near.some(([l,n,r,b])=>u>l-.18&&v>n-.18&&u<r+.18&&v<b+.18))return clamp(s-.245,.2,limit)
  }
  return limit
 }
 return {fits,find,exit,boom}
}

// Exact constant-curvature rear axle integration. Even at the maximum speed
// no substep moves an axle by more than 7 cm. A rejected substep never
// changes heading, so the same steering in reverse releases the vehicle.
export function advanceRide(state,network,dt,{throttle=0,steer=0,brake=false,boost=false}={}){
 const {kind}=state,car=kind==='car',ch=chassis[kind];
 const left=state.x,top=state.z,yaw=state.yaw;
 const damp=(v,goal,k)=>v+(goal-v)*(1-Math.exp(-k*dt));
 const axis=clamp(steer,-1,1),input=clamp(throttle,-1,1);
 const target=brake?0:input*(input>=0?(boost?ch.sprint:ch.top):ch.reverse);
 const previous=state.velocity;
 const stopping=brake||previous*input<0;
 const rate=stopping?ch.brake:input?ch.accel:ch.drag;
 let velocity=previous+clamp(target-previous,-dt*rate,dt*rate);
 if(previous*velocity<0||(!target&&abs(velocity)<.007))velocity=0;
 state.braking=stopping;
 const next=axis*ch.turn/(1+(car?.015:.026)*velocity*velocity);
 state.steer=damp(state.steer,next,car?9:12);
 if(abs(state.steer)<.0003)state.steer=0;
 const k=Math.tan(state.steer)/ch.axle;
 const d=(velocity+previous)*.5*dt,n=max(1,Math.ceil(abs(d)/(.07*cos(state.steer))));
 let covered=0;
 if(d){
  const segment=d/n,half=segment*k*.5;
  const chord=abs(k)>.0000001?2*sin(half)/k:segment;
  for(let i=0;i<n;i++){
   const dir=state.yaw+half,h=state.yaw+2*half;
   const x=state.x+sin(dir)*chord+(sin(h)-sin(state.yaw))*ch.axle*.5;
   const z=state.z-cos(dir)*chord-(cos(h)-cos(state.yaw))*ch.axle*.5;
   if(!network.fits(kind,x,z,h)){
    velocity=0;state.blocked=true;break
   }
   state.x=x;state.z=z;state.yaw=h;covered+=segment;state.blocked=false
  }
 }else if(!input)state.blocked=false;
 const lean=car?clamp(velocity**2*k*.003,-.028,.028):-clamp(velocity**2*k*.042,-.185,.185);
 state.velocity=velocity;
 state.roll=damp(state.roll,lean,8);
 if(abs(state.roll)<.0001)state.roll=0;
 state.spin-=covered/ch.radius;
 if(input&&covered)state.pedal-=covered/1.025;
 return hypot(state.x-left,state.z-top)>1e-7||state.yaw!==yaw
}
