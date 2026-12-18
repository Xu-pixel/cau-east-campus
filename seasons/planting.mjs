// Use the original, draped garden triangles. No point is distributed on a path,
// curb or water plane. Each 3 m neighbourhood owns a reproducible set of roots.
import * as T from 'three/webgpu';
import {attribute,varying,positionLocal,uv,positionWorld,cameraPosition,wgslFn} from 'three/tsl';
import {altitude} from '../grade/relief.mjs';
import leaves from './sprigs.wgsl';
import surface from './bladeNormals.wgsl';
import growth from './growth.wgsl';
import breeze from './wind.wgsl';
export function undergrowth(){
 const cells=new Map(),backdrop=new Map(),cache=new Map(),sz=3;
 const wide=sz*16;
 const cell=(x,z)=>x+z*2048;
 let id=1;
 function collect(b){
  const {name,index:ind,position:p,color,normal}=b;
  if(name.startsWith('23 冬季/地被细节')){
   // Remove old diamond clippings and fallen leaves that would puncture
   // the snow cap. Keep the woody cut shoots, straw and curved hedge skin.
   const limit=b.lodCount;let n=0,lod=0;
   for(let i=0;i<ind.length;i+=3){
    const k=color[ind[i]*4+3];if(k===0||k===39)continue;
    ind[n++]=ind[i];ind[n++]=ind[i+1];ind[n++]=ind[i+2];
    if(i<limit)lod=n
   }
   b.index=ind.subarray(0,n);b.lodCount=lod;
   return n>0
  }
  const hedge=name.startsWith('08 景观/地被细节');
  if(hedge){
   // Keep only the continuous shrub core. All old triangle tufts and
   // four-corner leaf cards are replaced with curved geometry below.
   let n=0;
   for(let i=0;i<ind.length;i+=3)if(color[ind[i]*4+3]===7){
    ind[n++]=ind[i];ind[n++]=ind[i+1];ind[n++]=ind[i+2]
   }
   b.index=ind.subarray(0,n);
   if(!n)return false
  }
  if(!/^(08|10|12|19|20|21|22|25|26|28|29) /.test(name))return true;
  for(let j=0;j<b.index.length;j+=3){
   const k=color[ind[j]*4+3];
   if(k!==7&&k!==8)continue;
   const a=ind[j]*3,e=ind[j+1]*3,q=ind[j+2]*3;
   if(k===8&&normal[a+1]<85||k===7&&normal[a+1]<-71)continue;
   let ax=p[a],ay=p[a+1],az=p[a+2];
   let u=p[e]-ax,v=p[e+1]-ay,w=p[e+2]-az,X=p[q]-ax,Y=p[q+1]-ay,Z=p[q+2]-az;
   const area=.5*Math.hypot(v*Z-w*Y,w*X-u*Z,u*Y-v*X);
   if(area<.00006)continue;
   // Keep large triangles cheap by testing sample points on a cell grid.
   const terrain=name.startsWith('29 ');
   const base=terrain&&k===8&&Math.abs(ay-altitude(ax,az)+.17)<.002;
   const grid=base?backdrop:cells,step=base?wide:sz;
   const lo=Math.floor(Math.min(ax,p[e],p[q])/step),ro=Math.floor(Math.max(ax,p[e],p[q])/step);
   const no=Math.floor(Math.min(az,p[e+2],p[q+2])/step),so=Math.floor(Math.max(az,p[e+2],p[q+2])/step);
   const detail=k===7?1:0,det=u*Z-X*w;
   const density=k===8?(terrain?640:875):hedge?292:name.startsWith('08 ')?48:178;
   const entry={ax,ay,az,u,v,w,X,Y,Z,area,detail,det,density,terrain,id:base?0:id++,nx:normal[a]/127,ny:normal[a+1]/127,nz:normal[a+2]/127};
   for(let i=lo;i<=ro;i++)for(let h=no;h<=so;h++){
    const k0=cell(i,h);if(!grid.has(k0))grid.set(k0,[]);
    grid.get(k0).push(entry)
   }
  }
  return true
 }
 // The low landscape extends under pavement. Clip roots against the highest
 // actual triangle rather than filling a radius around the camera.
 function surfaceY(rows,x,z){
  let y=-Infinity;
  for(const f of rows){
   if(f.detail||!f.det)continue;
   const dx=x-f.ax,dz=z-f.az;
   const a=(dx*f.Z-dz*f.X)/f.det,b=(dz*f.u-dx*f.w)/f.det;
   if(a>=0&&b>=0&&a+b<=1)y=Math.max(y,f.ay+a*f.v+b*f.Y)
  }
  return y
 }
 function grow(i,h,key,triangles,base,paving){
  let seed,out=[];
  const rand=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296};
  for(const {ax,ay,az,u,v,w,X,Y,Z,area,detail,det,density,terrain,id,nx,ny,nz} of triangles){
   const global=area>12&&detail===0;
   seed=(Math.imul(3141569,id)^(global?Math.imul(key,86539):0))>>>0;
   const count=Math.floor((global?sz*sz:area)*density+rand());
   for(let l=0;l<count;l++){
    let a=rand(),b=rand(),r=rand(),s=rand();
    if(global){
     const dx=(a+i)*sz-ax,dz=(b+h)*sz-az;
     a=(dx*Z-dz*X)/det;b=(dz*u-dx*w)/det;
     if(a<0||b<0||a+b>1)continue;
    }else if(a+b>1){a=1-a;b=1-b}
    const x=ax+a*u+b*X,z=az+a*w+b*Z;
    if(Math.floor(x/sz)!==i||Math.floor(z/sz)!==h)continue;
    const y=ay+a*v+b*Y;
    if(terrain&&!detail&&paving(x,z)>y-.002)continue;
    out.push(x,y,z,r,nx,ny,nz,detail+s*.985);
   }
  }
  if(base){
   // Coarse rejection keeps most street cells empty. Further test every
   // surviving root at full precision, including the corners of junctions.
   seed=(Math.imul(key,99767)^0x3274c951)>>>0;
   for(let row=0;row<10;row++)for(let col=0;col<10;col++){
    const u=i*sz+.3*col,v=h*sz+.3*row;
    if(Number.isFinite(paving(u+.15,v+.15))||Number.isFinite(surfaceY(triangles,u+.15,v+.15)))continue;
    for(let j=0;j<34;j++){
     const x=u+.3*rand(),z=v+.3*rand();
     if(Number.isFinite(paving(x,z))||Number.isFinite(surfaceY(triangles,x,z)))continue;
     const y=surfaceY(base,x,z);
     if(Number.isFinite(y))out.push(x,y,z,rand(),0,1,0,rand()*.985)
    }
   }
  }
  const result=Float32Array.from(out);cache.set(key,result);return result
 }
 function attach(scene,uniforms,shadowFunctions,paving,wear,imprint,wind){
  const influence=attribute('imprint','vec3');
  // Read the same metric atlas as the paving. Only submitted roots are
  // sampled, once per instance update, never once per blade vertex.
  function soil(x,z,attribute,idx){
   const u=Math.min(212,Math.max(-184,x)),v=Math.min(254,Math.max(-164,z));
   const i=Math.floor(566+(u+184)*7+(x-u)*1.41),j=Math.floor(1070+(v+164)*6.44+(z-v)*1.415);
   const u0=Math.floor((x+192)*8),v0=Math.floor((z+296)*4096/552);
   const k=4*(u0+3584*v0),inMap=u0>=0&&v0>=0&&u0<3584&&v0<4096;
   attribute.setXYZ(idx,(imprint[4*(i+3584*j)+2]||0)/255,inMap?imprint[k]/255:1,inMap?imprint[k+1]/255:0)
  }
  const socket=attribute('socket','vec4'),axis=attribute('axis','vec4');
  const mat=new T.NodeMaterial();
  mat.positionNode=wgslFn(growth+"\n"+breeze)(positionLocal,socket,axis,cameraPosition,uniforms[4],wear,influence.x,wind);
  const face=varying(wgslFn(surface)(attribute('profile','vec3'),socket,axis));
  mat.fragmentNode=wgslFn(leaves+'\n'+shadowFunctions)(positionWorld,uv(),face,socket,axis,cameraPosition,...uniforms,wear,influence);
  mat.toneMapped=false;mat.side=T.DoubleSide;
  function layer(isBox,cap){
   const g=new T.InstancedBufferGeometry(),index=[],position=[],uvs=[];
   const steps=isBox?6:3,stride=isBox?3:2;
   for(let blade=0;blade<8;blade++){
    const start=position.length/3;
    for(let n=0;n<=steps;n++){
     const t=n/steps;
     for(let col=0;col<stride;col++){
      const u=col/(stride-1);position.push(t,2*u-1,blade);uvs.push(u,t);
      if(col<stride-1&&n<steps){
       const j=start+n*stride+col;
       index.push(j,j+1,j+stride,j+1,j+1+stride,j+stride)
      }
     }
    }
   }
   g.setIndex(index);g.setAttribute('position',new T.Float32BufferAttribute(position,3));
   g.setAttribute('profile',new T.Float32BufferAttribute(position,3));
   g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));
   const a=new T.InstancedBufferAttribute(new Float32Array(cap*4),4);
   const b=new T.InstancedBufferAttribute(new Float32Array(cap*4),4);
   const c=new T.InstancedBufferAttribute(new Float32Array(cap*3),3);
   g.setAttribute('imprint',c);g.setAttribute('socket',a);g.setAttribute('axis',b);g.instanceCount=0;
   const blades=new T.Mesh(g,mat);blades.frustumCulled=false;blades.visible=false;
   blades.name=isBox?'黄杨枝叶':'四季草坪';blades.renderOrder=2;scene.add(blades);
   return {cap,g,blades,a,b,c,count:0}
  }
  const lawn=layer(false,132000),buxus=layer(true,45500),layers=[lawn,buxus];
  const hide=()=>{lawn.blades.visible=buxus.blades.visible=false};
  const last=new T.Vector3(10000,0,0);
  const frustum=new T.Frustum(),vp=new T.Matrix4(),orient=new T.Quaternion();
  const bounds=new T.Box3();
  let field=0,aspect=0;
  function prepare(camera,disabled,cold){
   const eye=camera.position;
   hide();
   if(disabled||Math.abs(eye.y)>21)return;
   // A padded cell test keeps the entire visible swath resident across
   // short steps and small turns, even near the corner of a wide screen.
   if(eye.distanceToSquared(last)>.7*.7||1-Math.abs(orient.dot(camera.quaternion))>.00125||
       Math.abs(camera.fov-field)>2||camera.aspect!==aspect){
    orient.copy(camera.quaternion);field=camera.fov;aspect=camera.aspect;
    frustum.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),camera.coordinateSystem,camera.reversedDepth);
    lawn.count=buxus.count=0;last.copy(eye);
    const tiles=[],keep=new Set();
    const cx=Math.floor(eye.x/sz),cz=Math.floor(eye.z/sz);
    for(let h=cz-8;h<=cz+8;h++)for(let i=cx-8;i<=cx+8;i++){
     const key=cell(i,h),list=cells.get(key)||[];
     const base=backdrop.get(cell(Math.floor(i/16),Math.floor(h/16)));if(!list.length&&!base)continue;
     let d=((i+.5)*sz-eye.x)**2+((h+.5)*sz-eye.z)**2;
     if(d>24*24)continue;
     keep.add(key);
     const pad=1.2+.145*Math.sqrt(d);
     bounds.min.set(i*sz-pad,-3-pad,h*sz-pad);
     bounds.max.set((i+1)*sz+pad,7+pad,(h+1)*sz+pad);
     if(frustum.intersectsBox(bounds))tiles.push({i,h,key,list,base,d})
    }
    for(const key of cache.keys())if(!keep.has(key))cache.delete(key);
    tiles.sort((a,b)=>a.d-b.d);
    for(const {i,h,key,list,base} of tiles){
     const patch=cache.get(key)||grow(i,h,key,list,base,paving);
     for(let j=0;j<patch.length;j+=8){
      let dx=eye.x-patch[j],dy=eye.y-patch[j+1],dz=eye.z-patch[j+2];
      const d=Math.sqrt(dx*dx+dy*dy+dz*dz),bush=patch[j+7]>=1;
      if(d>(bush?17.7:21.52)||patch[j+7]%1>(bush?20:11.6)/Math.max(1,(d-1.36)**2))continue;
      const bank=bush?buxus:lawn;
      if(bank.count>=bank.cap)continue;
      soil(patch[j],patch[j+2],bank.c,bank.count);
      const dest=bank.count++*4;
      for(let m=0;m<4;m++){bank.a.array[dest+m]=patch[j+m];bank.b.array[dest+m]=patch[j+m+4]}
     }
    }
    for(const {count,g,a,b,c} of layers){
     g.instanceCount=count;
     for(const att of [a,b,c]){
      att.clearUpdateRanges();att.addUpdateRange(0,Math.max(att.itemSize,count*att.itemSize));att.needsUpdate=true
     }
    }
   }
   for(const {blades,count} of layers)blades.visible=count>0&&(!cold||blades===lawn.blades)
  }
  return {prepare,hide}
 }
 return {collect,attach}
}

// Layered, seamless boxwood colour + relief tile. Under the actual sprays this
// provides leaf-sized occlusion variation at distances where they become subpixel.
export function boxwood(){
 const canvas=document.createElement('canvas'),s=canvas.height=canvas.width=1536;
 const ctx=canvas.getContext('2d',{alpha:false});let seed=2177;
 const r=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296};
 ctx.fillStyle='#182513';ctx.fillRect(0,0,s,s);
 for(let j=0;j<11200;j++){
  const x=r()*s,y=r()*s,ang=6.28*r(),scale=14+18*r(),w=scale*(.34+.28*r()),k=r(),v=(.41+.59*j/11200)*(.52+.62*r());
  const c=(t)=>'rgb('+Math.round((68+31*k)*v*t)+','+Math.round((105+21*k)*v*t)+','+Math.round((41+14*k)*v*t)+')';
  for(let dx of [0,x<54?s:x>s-54?-s:null])for(let dy of [0,y<54?s:y>s-54?-s:null]){
   if(dx===null||dy===null)continue;
   ctx.save();ctx.translate(x+dx,y+dy);ctx.rotate(ang);ctx.scale(scale,w);
   ctx.beginPath();ctx.ellipse(.06,.17,1.19,1.13,0,0,6.284);ctx.fillStyle='rgba(8,16,3,.44)';ctx.fill();
   for(const side of [-1,1]){
    ctx.beginPath();ctx.moveTo(-1,0);ctx.bezierCurveTo(-.57,1.35*side,.46,1.25*side,1,0);ctx.closePath();
    ctx.fillStyle=c(side<0?.872:1.092);ctx.fill()
   }
   ctx.fillStyle=c(1.41);ctx.fillRect(-1,-.022,1.64,.045);ctx.restore()
  }
 }
 const t=new T.CanvasTexture(canvas);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t
}
