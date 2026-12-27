import {winterBatch} from './winterBotany.mjs';
import {plantTexels} from './plantTextures.mjs';
import {treeForm,series} from './treeForms.mjs';
import {planeRim,tulipRim,atlasFrames} from './leafShapes.mjs';
// Procedural branch sprays. R stores leaf lightness, GB the local normal deviations.
// The root sits at (0.5, 0.051) in each frame. UVs leave a gutter for filtering.
const {sin,cos,PI,floor,round,sqrt,abs,max,min,hypot}=Math,tau=2*PI;
const add=(a,b,f=1)=>[a[0]+f*b[0],a[1]+f*b[1],a[2]+f*b[2]];
const diff=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit=p=>{let d=hypot(p[0],p[1],p[2])||1;return [p[0]/d,p[1]/d,p[2]/d]};
const along=(a,b,t)=>add(a,diff(b,a),t);
const lift=(p,a,r,h)=>[p[0]+cos(a)*r,p[1]+h,p[2]+sin(a)*r];
export function leafTexture(T,flowering=false){
 const canvas=document.createElement('canvas'),size=512;
 canvas.width=canvas.height=plantTexels();
 const step=canvas.width/255,resolution=126*step/size;
 const g=canvas.getContext('2d'),r=series(2074119);
 const channel=n=>round(min(255,max(0,n*255)));
 const ink=(a,b,c)=>'rgb('+channel(a)+','+channel(b)+','+channel(c)+')';
 const deposit=(a,b,m,t)=>a+(b-a)*t+4*m*t*(1-t);
 function twig(x,y,u,v,b,w){
  const d=hypot(v-y,u-x)||1,dx=(v-y)*w/(2*d),dy=(x-u)*w/(2*d);
  g.fillStyle=ink(.1,.49,.53);g.beginPath();
  g.moveTo(x-dx,y-dy);g.quadraticCurveTo((x+u-dx)*.5+b*2,(y+v-dy)*.5,u-dx*.19,v-dy*.19);
  g.lineTo(u+dx*.19,v+dy*.19);g.quadraticCurveTo((x+u+dx)*.5+b*2,(y+v+dy)*.5,x+dx,y+dy);
  g.fill()
 }
 function blade(x,y,angle,len,width,light,tile){
  if(flowering){
   // Uneven groups of five petals at the tip of each thin shoot, two
   // different normal directions per pair. Keep the branch masks identical.
   const layers=2+(len>16?1:0);
   for(let j=0;j<layers;j++){
    let a=angle+j*2.347,px=x+cos(a)*len*.448,py=y+sin(a)*len*.448;
    let l=(1.073+.74*sin(px*2.73+py*3.19))*.199*len+.79;
    let face=.462+.521*Math.abs(cos(py*.247));
    g.save();g.translate(px,py);g.rotate(a);g.scale(1,face);
    for(let h=0;h<5;h++){
     let phase=a+h*1.256637;
     g.rotate(1.256637);
     g.fillStyle=ink(.316+.503*light+.13*cos(phase),.5+.33*cos(phase),.5+.32*sin(phase));
     g.beginPath();g.ellipse(.586*l,0,.613*l,.457*l,0,0,tau);g.fill()
    }
    g.fillStyle=ink(.95,.55,.65);g.beginPath();g.arc(0,0,l*.316,0,tau);g.fill();g.restore()
   }
   return
  }
  const vx=cos(angle)*len,vy=sin(angle)*len;
  const bend=r(-.24,.24),nx=-sin(angle)*width,ny=cos(angle)*width;
  const high=r(.38,.51),low=tile===0||tile===3?.79:.6;
  const u=r(.11,.89),v=r(.1,.91),d=r(-.1,.135);
  if(tile===1){
   // The two fan lobes have separate normals and forked, radiating veins.
   // The third quadrant is also the far representation of the 3D ginkgo.
   g.save();g.translate(x,y);g.rotate(angle);g.scale(len,1.19*sqrt(width*len));
   g.strokeStyle=ink(light*.74,u,v);g.lineWidth=.083;
   g.beginPath();g.moveTo(0,0);g.lineTo(.23,0);g.stroke();
   for(const side of [-1,1]){
    const k=side+bend*.34;
    g.fillStyle=ink(light+d*side,u+side*.16,v-side*.088);
    g.beginPath();g.moveTo(.18,0);g.quadraticCurveTo(.56,.35*k,.75,.98*k);
    g.quadraticCurveTo(.93,.888*k,.94,.59*k);
    g.quadraticCurveTo(1.04,.43*k,.988,.134*k);
    g.lineTo(.79+bend*.39,0);g.closePath();g.fill();
    g.strokeStyle=ink(light+.14,u+.08*side,v);g.lineWidth=.034;
    g.beginPath();
    for(let j=0;j<4;j++){
     const f=.12+.17*j;
     g.moveTo(.22,0);g.quadraticCurveTo(.623,f*.33*k,.95-f*f*.34,f*k)
    }
    g.stroke()
   }
   g.restore();return
  }
  if(tile===2||tile===3){
   const rim=tile===2?planeRim:tulipRim;
   g.save();g.translate(x,y);g.rotate(angle-PI/2);g.scale(len*.809,len);
   for(const side of [-1,1]){
    const lightness=light+side*d;
    g.fillStyle=ink(lightness,u+.123*side,v);
    g.beginPath();g.moveTo(0,0);
    for(const [xx,yy] of rim)g.lineTo(xx*side,yy);
    g.closePath();g.fill();
    g.lineWidth=.034;g.strokeStyle=ink(lightness+.159,u,v);
    g.beginPath();g.moveTo(0,0);g.lineTo(0,tile===2?1:.78);
    for(const i of tile===2?[1,7,12]:[2,6]){
     g.moveTo(0,.12);g.lineTo(rim[i][0]*.91*side,rim[i][1]*.94)
    }
    g.stroke()
   }
   g.restore();return
  }
  // Two differently lit faces of a folded lamina. The midrib runs through the tip.
  for(let s of [-1,1]){
   const m=bend+s;
   const shade=g.createLinearGradient(x,y,x+vx,y+vy);
   shade.addColorStop(0,ink(light+s*d-.119,u,v));
   shade.addColorStop(.61,ink(light+s*d+.053,u+s*.109,v-s*.095));
   shade.addColorStop(1,ink(light+s*d-.052,u-.021,v));
   g.fillStyle=shade;
   g.beginPath();g.moveTo(x,y);
   g.bezierCurveTo(x+vx*.19+nx*m*.73,y+vy*.19+ny*m*.73,
      x+vx*high+nx*m*1.31,y+vy*high+ny*m*1.31,x+vx*low+nx*m*.69,y+vy*low+ny*m*.69);
   g.quadraticCurveTo(x+vx*.87+nx*m*.45,y+vy*.87+ny*m*.45,x+vx,y+vy);
   g.quadraticCurveTo(x+vx*.51+nx*(bend*1.6-s*.12),y+vy*.51+ny*(bend*1.6-s*.12),x,y);
   g.closePath();g.fill()
  }
  if(width>3.7){
   // Layer branching veins into the same premultiplied normal atlas so
   // their contrast decays with the area of a projected leaf.
   g.strokeStyle=ink(light+.088,u-.032,v+.028);g.lineWidth=.35;
   g.beginPath();
   for(const f of [.23,.415,.60])for(const side of [-1,1]){
    g.moveTo(x+f*vx+bend*nx,y+f*vy+bend*ny);
    const d=(.84-.47*f)*side+bend;
    g.quadraticCurveTo(x+(f+.068)*vx+.82*d*nx,y+(f+.068)*vy+.82*d*ny,
        x+(f+.18)*vx+d*nx,y+(f+.18)*vy+d*ny)
   }
   g.stroke()
  }
  if(width>4.7){
   g.lineWidth=.72;g.strokeStyle=ink(light+.15,u,v);
   g.beginPath();g.moveTo(x,y);g.lineTo(x+vx*.46+nx*bend,y+vy*.46+ny*bend);
   g.lineTo(x+vx*.87,y+vy*.87);g.stroke()
  }
 }
 // The fourth tile is reserved for conifers. Render short, tapering
 // needles onto the branch once, before generating filtered mip levels.
 function conifer(){
  const pick=series(518312);
  for(let i=-3;i<=3;i++){
   const dx=i*61+pick(-12,12),dy=418-15*i*i+pick(-22,10),bow=pick(-18,18);
   const x=t=>256+dx*t+4*t*(1-t)*bow;
   const y=t=>26+dy*t;
   twig(256,26,x(1),y(1),bow,4.8);
   for(let j=0;j<24;j++){
    const t=.05+.94*(j+pick(.24,.72))/24,sgn=j%2?1:-1;
    const az=Math.atan2(dy,dx)+sgn*pick(.44,1.36);
    const size=pick(63,128)*(1.24-.68*t);
    const a=x(t),b=y(t),u=min(470,max(42,a+cos(az)*size)),v=min(469,max(78,b+sin(az)*size));
    twig(a,b,u,v,0,2.8);
    const tone=pick(.25,.63)+.099*t;
    for(let k=0;k<31;k++){
     const f=(k+pick(0,1))/31,sign=k%2===0?1:-1;
     const px=a+(u-a)*f,py=b+(v-b)*f;
     const theta=Math.atan2(v-b,u-a)+sign*pick(.35,1.31)*(1.23-.56*f);
     const len=pick(11,30),tx=cos(theta),ty=sin(theta),w=pick(.94,2.5);
     g.fillStyle=ink(tone+.11*f+pick(-.11,.16),.5+.3*tx,.5+.25*ty);
     g.beginPath();g.moveTo(px-ty*w,py+tx*w);g.lineTo(px+tx*len,py+ty*len);
     g.lineTo(px+ty*w,py-tx*w);g.fill()
     if(w>1.62){
      g.strokeStyle=ink(tone+.189+.11*f,.5+.24*tx,.5+.19*ty);g.lineWidth=.32;
      g.beginPath();g.moveTo(px,py);g.lineTo(px+tx*len*.89,py+ty*len*.89);g.stroke()
     }
    }
   }
  }
 }
 for(let j=0;j<atlasFrames.length;j++){
  // Top row of the canvas maps to the higher V coordinates in WebGL.
  const [left,bottom,w]=atlasFrames[j];
  g.setTransform(w*step/size,0,0,-resolution,left*step,canvas.height-bottom*step);
  if(j===4&&!flowering){conifer();continue}
  const total=[7,6,6,6,9][j],dense=[7,7,6,6,9][j],wide=[.74,.56,.71,.68,.77][j];
  for(let k=0;k<total;k++){
   const f=(k+.5)/total*2-1;
   const x=256,y=26,U=256+f*200+r(-17,17),V=(451-f*f*166)*r(.78,1.06),bend=r(-27,27);
   twig(x,y,U,V,bend,r(1.75,3.12));
   for(let i=0;i<dense;i++){
    const t=.10+.77*(i+r(.11,.88))/dense;
    let a=deposit(x,U,bend,t),b=y+(V-y)*t;
    let side=(i+k)%2===0?-1:1;
    let ang=Math.atan2(V-y,U-x)+side*r(.4,1.35);
    let len=r(90,173)*(1.09-t*.37);
    let c=min(453,max(59,a+len*cos(ang))),d=min(451,max(108,b+len*sin(ang)));
    let curl=r(-23,23);
    twig(a,b,c,d,curl,r(1.19,2.11));
    const pairs=floor(r(6,10)),shade=r(.36,.75)+t*.13;
    for(let n=0;n<pairs;n++){
     let h=(n+r(.24,.87))/pairs;
     let S=n%2===0?1:-1;
     let px=deposit(a,c,curl,h),py=b+(d-b)*h;
     let az=ang+S*r(.38,1.37);
     let ex=px+cos(az)*r(4,22),ey=py+sin(az)*r(4,21);
     twig(px,py,ex,ey,0,1.05);
     for(let q=0;q<2;q++){
      let size=r(10.8,23.4)*(j===1?.94:j===0?1.02:1.21);
      let direction=az+(q?1:-1)*r(.17,1.33);
      const endU=ex+cos(direction)*size,endV=ey+sin(direction)*size;
      if(endU<20||endU>492||endV<25||endV>492)continue;
      // Leave irregular gaps between tips instead of a solid outline.
      const leafWidth=size*wide*r(.185,.505),light=shade+r(-.225,.23);
      if(q===1&&n%4===j&&i%3!==0)continue;
      blade(ex,ey,direction,size,leafWidth,light,j)
     }
    }
   }
  }
 }
 const t=new T.CanvasTexture(canvas);
 // The shaders unpremultiply once, after filtering and mip interpolation.
 t.premultiplyAlpha=true;t.anisotropy=8;
 return t
}

// One unwrapped revolution per trunk or main limb. Keep the second UV
// byte at zero on the smallest twigs. Values 1…127 measure distance
// along a limb. On trunks 128…255 carries the hand-painted lime line
// in local tree coordinates, before terrain draping.
const up=[0,1,0],mul=(p,k)=>[p[0]*k,p[1]*k,p[2]*k];
function at(path,t){
 const q=max(0,min(path.length-1,t*(path.length-1))),i=min(floor(q),path.length-2);
 return along(path[i],path[i+1],q-i)
}
function taper(path,d,tip,power=1){
 return path.map((_,i)=>tip+(d-tip)*(1-i/(path.length-1))**power)
}

// Parallel transport around curved leaders. Fluting twists from the root
// buttresses up to the first fork. Duplicate the seam only on textured limbs.
function wood(batch,tone,K,form,trimNearTrees){
 const {vertex,quad}=batch;
 const {phase,wash}=form;
 return function stem(path,radii,sides,color,mat=K.bark,lod=false,foot=false,cap=false){
  // true is the near-only tier. The numeric tier 2 also appears in the
  // medium canopy. Keep the path generation and all seeded draws intact.
  if(trimNearTrees&&lod===true)return;
  const textured=foot||sides>=5;
  let u,prev,distance=0;
  for(let j=0;j<path.length;j++){
   const p=path[j],lo=max(0,j-1),hi=min(path.length-1,j+1);
   const d=diff(path[hi],path[lo]),axis=unit(d);
   const taper=(radii[lo]-radii[hi])/max(.01,hypot(...d));
   if(!u)u=unit(cross(axis,abs(axis[1])>.93?[0,0,1]:up));
   const v=unit(cross(axis,u));u=cross(v,axis);
   if(textured&&j)distance+=hypot(...diff(p,path[j-1]));
   const longitudinal=foot?(wash&&p[1]<wash?255:128):textured?min(127,1+round(distance*8.5)):0;
   const ring=[];
   for(let i=0;i<sides+Number(textured);i++){
    const a=tau*(i%sides)/sides;
    const radial=add(mul(u,cos(a)),v,sin(a));
    const twist=phase+min(1.3,distance*.38);
    const ridge=sin(3*a+twist)+.56*sin(5*a+phase*.72+.49*twist);
    const depth=foot?.055+.154*max(0,1-p[1]*1.48):textured?.039:0;
    // Uneven cambium and compression wood change the actual outline.
    const eccentric=foot?.077*sin(2*a+phase+.36*p[1])+.023*sin(8*a-.41*p[1]+phase):0;
    const point=add(p,radial,radii[j]*(1+depth*ridge+eccentric));
    if(foot&&wash&&abs(p[1]-wash)<.05)point[1]+=.019*sin(6*a+phase)+.008*cos(10*a);
    const slope=depth*(3*cos(3*a+twist)+2.8*cos(5*a+phase*.72+.49*twist))+
      (foot?.154*cos(2*a+phase+.36*p[1])+.184*cos(8*a-.41*p[1]+phase):0);
    const n=unit(add(add(radial,axis,taper),cross(axis,radial),-slope));
    const c=tone(color,(.981+.055*ridge)*(foot&&j<3?[.43,.65,.87][j]:j===0?.85:1));
    ring.push(vertex(point,n,c,mat,textured?round(255*i/sides):0,longitudinal))
   }
   if(!textured)ring.push(ring[0]);
   if(prev)for(let i=0;i<sides;i++)quad(prev[i],prev[i+1],ring[i+1],ring[i],lod);
   if(cap&&j===path.length-1){
    const c=0xa38560,center=vertex(p,axis,c,K.bark);
    const rim=ring.map(i=>batch.copyVertex(i,0x896f50,K.bark,axis));
    for(let i=0;i<sides;i++)(lod?batch.extra:batch.base).push(center,rim[i],rim[i+1])
   }
   prev=ring
  }
 }
}

// A single perennial skeleton, two seasonal sets of terminal sprays. Never
// duplicate thousands of main limbs to change colours or remove the leaves.
export function grove(api){
 for(const _ of groveBatches(api)){}
}
export function* groveBatches(api){
 const cells=new Map();
 for(const t of api.plants){
  const form=treeForm(t),id=floor(form.x/44)+'_'+floor(form.z/44);
  if(!cells.has(id))cells.set(id,[]);
  cells.get(id).push(form)
 }
 let completed=0;
 for(const [id,trees] of cells){
  const shadow=trees.some(t=>!t.background);
  const group=name=>winterBatch(api,name+id,shadow);
  const woodwork=group('14 树木/枝干_'),summer=group('14 树木/树阵 ');
  const winter=group('23 冬季/乔木 '),evergreen=group('14 树木/常绿_');
  for(const form of trees)grow(form,api,woodwork,form.conifer?evergreen:summer,winter);
  for(const batch of [woodwork,summer,winter,evergreen])batch.close();
  yield ++completed/cells.size;
 }
}

function grow(form,{tone,K,trimNearTrees=false},woodwork,foliage,winter){
 const {x,z,phase,height:h,reach,thickness:d,fork,profile,bark,tint,near,background,old,veteran,wrapped,wash,species,tile,conifer,young}=form;
 const plane=species==='plane',fan=species==='ginkgo',pine=species==='pine',tulip=species==='tulip';
 const kind=plane?K.plane:conifer?K.pineBark:old||veteran||species==='pagoda'&&form.seed%3===0?K.furrow:K.bark;
 const stem=wood(woodwork,tone,K,form,trimNearTrees);
 const r=series(form.seed^0x12479),leaf=series(form.seed^0xae731),bud=series(form.seed^0x51d56);
 const lean=r(.018,old?.095:pine?.108:.056),sweep=r(.037,.101);
 const axis=y=>{
  const t=max(0,y)/h,drift=y*lean*(.78+.47*t);
  return [x+cos(phase)*drift+sweep*(sin(phase+y*.9)-sin(phase)),y,
          z+sin(phase)*drift+sweep*(cos(phase+y*1.14)-cos(phase))]
 };
 function curved(root,tip,a,n,bow,arch,jitter){
  const path=[root],sway=r(-1,1)*bow;
  for(let i=1;i<n;i++){
   const u=i/n,w=sin(PI*u),q=along(root,tip,u);
   const p=lift(q,a,w*bow+r(-jitter,jitter),arch*w+r(-jitter,jitter));
   path.push(lift(p,a+PI*.5,sway*w+r(-jitter,jitter),0))
  }
  path.push(tip);return path
 }
 // Keep sockets and all LODs on the identical physical junctions.
 function leaves(root,a,tilt,size,width,lod=false,toneScale=1){
  // Sample before culling so later leaves keep their exact shape and tint.
  const roll=leaf(-1.43,1.43)*(conifer?.54:1),twirl=leaf(-.21,.21);
  const flip=leaf()<.5,shade=leaf(.88,1.16);
  if(trimNearTrees&&lod===true)return;
  const {vertex,quad}=foliage;
  const k=conifer?K.needles:fan?K.ginkgo:K.leaf;
  const dir=[cos(a)*cos(tilt),sin(tilt),sin(a)*cos(tilt)];
  const lat=[-sin(a),0,cos(a)];
  const side=add(mul(lat,cos(roll)),cross(dir,lat),sin(roll));
  const bottom=add(root,dir,-size*.051),end=add(root,dir,size*.949);
  const twist=mul(cross(dir,side),width*twirl);
  const radial=[(root[0]-x)/reach,(root[1]/h-.54)*1.74,(root[2]-z)/reach];
  const open=min(1,hypot(...radial)*.82+max(0,radial[1])*.56);
  const n=unit(add([cos(a)*.62,.25+.45*dir[1],sin(a)*.62],radial,.93));
  // Two species share quadrant 1, with independent gutters. The four
  // consecutive corners also carry the basis for instanced close foliage.
  const [u,v,du]=atlasFrames[tile];
  const l=flip?u:u+du,b=u*2+du-l;
  const dye=tone(tint,toneScale*shade*(.79+.30*open));
  const c0=tone(dye,.71+.13*open),c1=tone(dye,1.04+.13*open);
  const i=vertex(add(bottom,side,-width*.48),unit(add(n,side,-.67)),c0,k,l,v);
  vertex(add(bottom,side,width*.48),unit(add(n,side,.67)),c0,k,b,v);
  vertex(add(add(end,side,width*.52),twist),unit(add(add(n,dir,.33),side,.64)),c1,k,b,v+126);
  vertex(add(add(end,side,-width*.52),twist,-1),unit(add(add(n,dir,.38),side,-.64)),c1,k,l,v+126);
  quad(i,i+1,i+2,i+3,lod)
 }
 function buds(root,a,tilt,size,lod=false){
  const roll=bud(-1.43,1.43),lat=[-sin(a),0,cos(a)];
  const dir=[cos(a)*cos(tilt),sin(tilt),sin(a)*cos(tilt)];
  const w=add(mul(lat,cos(roll)),cross(dir,lat),sin(roll));
  const brush=plane&&bud()<.32?8+floor(bud(0,2)):fan?floor(bud(0,3)):tulip?floor(bud(1,5)):floor(bud(2,7));
  const spread=bud(.74,1.21),shade=bud(.78,1.08),incline=bud(.27,.82),flip=bud()<.5;
  if(trimNearTrees&&lod===true)return;
  const aspect=fan?.66:old?.94:.92;
  size*=young?.96:old?.97:veteran?1.32:1.28;
  winter.card(brush,root,mul(dir,size),mul(w,size*aspect*spread),tone(0xc6bfba,shade),
   unit([cos(a),incline,sin(a)]),lod,flip)
 }
 // Low pollarded crown. The arching scaffold persists under the seasonal
 // sprays, including the curved tips visible when the leaves have fallen.
 if(form.weeping){
  const head=axis(.628*h);
  stem([axis(-.22),axis(.49),axis(1.08),axis(.582*h),head],
   [d*2.2,d*1.82,d*1.44,d*1.26,d*1.7],10,bark,kind,false,true,true);
  for(let i=0;i<9;i++){
   const a=phase+2*PI*i/9+r(-.17,.17),w=reach*r(.77,.99);
   const elbow=lift(head,a-.21,w*.28,h*r(.105,.178));
   const crown=lift(elbow,a+.17,w*.32,h*r(.018,.087));
   stem([head,elbow,crown],[d*.93,d*.7,d*.38],6,bark,kind);
   leaves(elbow,a,leaf(.29,.95),w*.62,w*.72);
   for(let j=-1;j<2;j++){
    const az=a+.66*j+r(-.18,.18);
    const arch=lift(crown,az,w*r(.224,.418),h*r(-.101,-.031));
    const tip=lift(arch,az+.21,w*.064,-h*r(.125,.246));
    const end=lift(tip,az-.09,-w*.084,-h*r(.041,.146));
    stem([crown,arch,tip,end],[d*.33,d*.211,d*.095,.004],4,bark);
    buds(tip,az,-1.32,.425);
    for(let k=0;k<5;k++){
     const point=k<3?along(crown,arch,.39*k):along(arch,tip,(k-3)*.77);
     const dir=az+leaf(-1.18,1.18),size=w*leaf(.396,.67);
     leaves(point,dir,leaf(-1.72,-.71)+max(0,3-k)*.38,size,size*.9,k===1);
     leaves(point,dir+.92,leaf(-1.6,-1.08),size*.92,size*.76,true,.93)
    }
   }
  }
  return
 }
 // Even skyline plantings keep visible wood up to the outer sprays. A
 // distant tree is also reachable on foot on the western campus.
 if(background){
  const base=axis(h*.31),top=axis(h*.79);
  stem([axis(-.33),axis(.19),base,top],[1.54*d,d,.79*d,.087*d],8,bark,kind,false,true);
  for(let j=0;j<8;j++){
   const f=(j+.4)/8,a=phase+2.4*j+r(-.52,.52);
   const start=along(base,top,f*.87),size=reach*profile(a)*r(.63,1.08)*(1-.51*f);
   const tip=lift(start,a,size,h*r(.14,.27));
   const branch=curved(start,tip,a,2,.12*size,-.13,.085);
   stem(branch,[d*(.42-.22*f),d*.19,.011],3,bark);
   for(let i=0;i<3;i++){
    const s=i-1,from=i===1?tip:branch[1],az=a+s*r(.63,1.72);
    const end=i===1?tip:lift(from,az,size*.61,h*r(.039,.136));
    if(i!==1)stem([from,end],[d*.18,.005],3,bark,K.bark,2);
    buds(end,az,r(.27,1.48),h*r(.17,.27),s?2:false);
    leaves(end,az,leaf(.18,1.45),h*leaf(.239,.325),reach*1.03,s?2:false)
   }
  }
  return
 }

 const straight=fan||tulip||conifer&&!pine;
 const baseY=conifer?(pine?.42:.168)*h:fork;
 const topY=straight?h*(conifer?.99:.934):baseY+min(h*.145,old?.62:1.12);
 // Round the change of direction into the first fork. An extra
 // eccentric collar follows the branch, so the bark flares into the
 // parent instead of ending at the intersection of two tubes.
 function bough(path,thickness,sides,cap=false){
  if(near){
   const first=path[0],next=path[1],len=hypot(...diff(next,first));
   if(len>.124){
    const t=min(.72,1.04*d/len),socket=along(first,next,t);
    socket[1]-=.21*thickness[0];
    path=[first,socket,...path.slice(1)];
    thickness=[thickness[0],thickness[0]*.963,...thickness.slice(1)]
   }
  }
  stem(path,thickness,sides,bark,kind,false,false,cap)
 }
 const nodes=[-.27,.074,.207,.435];
 if(near){
  for(let y=.595;y<baseY-.045;y+=.189)if(!wash||abs(wash-y)>.09)nodes.push(y);
  nodes.push(baseY-.108)
 }
 if(wash)nodes.push(wash-.043,wash+.043);
 nodes.push(baseY);nodes.sort((a,b)=>a-b);
 const levels=straight?9:3;
 for(let i=1;i<=levels;i++)nodes.push(baseY+(topY-baseY)*i/levels);
 const pole=nodes.map(axis);
 const sizes=nodes.map((y,i)=>{
  if(i<3)return [1.88,1.395,1.165][i]*d;
  if(y<=baseY)return d*(1.059-.212*y/baseY+.035*sin(phase+4.73*y)+
   (straight?.052:.192)*max(0,1-(baseY-y)/.32));
  return d*(.854-(straight?.8:.323)*(y-baseY)/(topY-baseY))
 });
 stem(pole,sizes,near?24:12,bark,kind,false,true);
 function trunk(y){
  for(let i=1;i<nodes.length;i++)if(y<=nodes[i])return along(pole[i-1],pole[i],(y-nodes[i-1])/(nodes[i]-nodes[i-1]));
  return pole.at(-1)
 }
 if(near){
  // Buttress ribs thicken where the trunk enters the earth. Keep their
  // extremities inside the pits and below paving on the smallest wells.
  const rootRng=series(form.seed^37245);
  const total=old||veteran?6:4;
  for(let i=0;i<total;i++){
   const a=phase+(i+rootRng(-.24,.24))*tau/total;
   const scale=d*rootRng(.71,1.17);
   const rise=scale*rootRng(1.36,2.51);
   const p=lift(trunk(rise),a,d*.69,0);
   const q=lift(trunk(.09),a,d*1.17,.013);
   const end=lift([x,-.13,z],a+rootRng(-.19,.19),min(.58,2.18*scale+d*.64),0);
   stem([p,q,end],[.26*scale,.445*scale,.12*scale],5,tone(bark,.78),kind,true,true)
  }
  // Short occluded cuts with a raised collar and exposed end grain.
  if(!wrapped&&!conifer){
   for(let j=0;j<(young?1:old?3:2);j++){
    const y=baseY-rootRng(.09,max(.14,min(.63,baseY-1.47)));
    const p=trunk(y),a=phase+2.377*j+rootRng(-.63,.63);
    const width=d*rootRng(.137,.266);
    const q=lift(p,a,d*rootRng(.932,1.151),width*rootRng(.45,1.63));
    stem([p,along(p,q,.69),along(p,q,.84),q],[width*1.34,width*1.31,width*1.09,width*.83],7,tone(bark,.85),kind,true,false,true)
   }
  }
 }
 if(wrapped){
  // The cloth sits above the bark, only in winter. End below the live
  // leaders and anchor the loose turn to the same curved centreline.
  const cloth=0x26564a,sleeve=wood(winter,tone,K,form,trimNearTrees);
  const tip=baseY+.116;
  const sleevePath=nodes.filter(y=>y<=baseY).concat(tip);
  const wrapRadius=y=>d*(1.128-.205*y/baseY)+.014;
  sleeve(sleevePath.map(trunk),sleevePath.map((y,i)=>i<3?sizes[i]+.011:wrapRadius(y)),16,cloth,K.wrap,false,true);
  for(const y of [.43,baseY-.22,tip-.06]){
   const D=wrapRadius(y)+.009;
   sleeve([trunk(y-.033),trunk(y+.041)],[D,D+.003],14,tone(cloth,1.23),K.wrap,true)
  }
  let prev;
  if(!trimNearTrees)for(let j=0;j<24;j++){
   const t=j/23,a=phase+t*tau*1.36,y=baseY-.218+.344*t+.012*sin(a*2);
   const radius=wrapRadius(y)+.011+.047*max(0,6*t-5);
   const i=winter.vertex(lift(trunk(y),a,radius,-.051),[cos(a),0,sin(a)],cloth,K.wrap,round(255*t));
   winter.vertex(lift(trunk(y),a,radius+.009,.051),[cos(a),0,sin(a)],tone(cloth,1.16),K.wrap,round(255*t));
   if(j)winter.quad(prev,i,i+1,prev+1,true);
   prev=i
  }
 }
 if(conifer){
  // Cedar: tiered boughs with a dipping elbow and pendant tips. Chinese
  // pine: open, irregular scaffold, rising elbows and flatter sunlit pads.
  const levels=pine?4:floor(r(9,14));
  const extent=h-baseY;
  for(let tier=0;tier<levels;tier++){
   const level=(tier+.25)/levels;
   const count=pine?3:floor(r(3,6)),shift=phase+tier*2.39+r(-.51,.51);
   const y=pine?baseY+.149*h*level:baseY+extent*level;
   for(let j=0;j<count;j++){
    const a=shift+(j+r(-.19,.19))*tau/count;
    const start=trunk(min(topY,y+r(-.13,.14)));
    const radius=reach*profile(a)*r(.83,1.17)*(pine?1.-.46*level:1.-.89*level**1.38);
    const rise=pine?extent*(.28+.36*level)*r(.56,1.17):radius*(.002+.234*level)+.076;
    const tip=lift(start,a,radius,rise);
    const branch=curved(start,tip,a,pine?6:4,.079*radius,radius*(pine?.109:-.116),radius*.032);
    const width=d*(pine?.458:.26)*(1-.69*level);
    bough(branch,taper(branch,width,.006),pine?7:tier<3?6:4);
    const laterals=pine?9:5;
    for(let i=0;i<laterals;i++){
     const t=.241+.759*(i+r(.13,.98))/laterals;
     const anchor=at(branch,t);
     const s=i%2?1:-1,az=a+s*r(.55,1.32);
     const size=(radius*.31+h*.038)*r(.69,1.19)*(1.23-.55*t);
     const shoulder=lift(anchor,az,size*.52,pine?.18*size:r(-.12,.21)*size);
     const bud=lift(shoulder,az+s*.243,size*.36,size*(pine?.127:-.151));
     const lod=i%3===1?2:false;
     stem([anchor,shoulder,bud],[width*.5,.013,.003],3,bark,K.bark,lod);
     const light=.86+level*.25;
     const spread=size*(pine?1.06:1.19)+.167;
     leaves(shoulder,az,leaf(-.34,.26)+(pine?.56:0),spread,spread*.91,lod,light);
     leaves(bud,az+s*.44,leaf(-.68,.22)+(pine?.87:0),spread*.67,spread*.68,true,light*1.1);
     if(pine)leaves(shoulder,az-s*.83,leaf(.25,.97),spread,spread*1.03,lod,light)
    }
    leaves(tip,a,pine?.48:-.47,h*.084+radius*.14,h*.077+radius*.156,false,1.08);
    if(!pine)leaves(at(branch,.42),a+.34,-.27,h*.094+radius*.257,h*.116+radius*.214,false,.88)
   }
  }
  if(!pine){
   const tip=pole.at(-1),end=lift(tip,phase,h*.034,h*.021);
   stem([tip,end],[.014,.003],3,bark);
   for(let i=0;i<5;i++)leaves(tip,phase+i*2.39,leaf(.29,1.25),h*.05,h*.041,false,1.12)
  }
  return
 }
 // Build terminal branches once. Winter buds and summer leaf stalks are
 // siblings attached to exactly the same points, with separate RNG streams.
 const size=min(1.71,max(.84,reach*.305+h*.043))*(young?.83:1);
 function terminal(start,a,span,rise,width,ordinal,level){
  const end=lift(start,a,span,rise),length=hypot(span,rise);
  const angle=Math.atan2(rise,span);
  const path=curved(start,end,a,near?4:2,span*r(-.16,.136),length*r(-.126,.102),length*.041);
  const hue=tone(bark,r(.79,1.05));
  stem(path,taper(path,width,min(.005,width*.298),1.13),width>.043?5:3,hue,kind);
  const weight=.902+.193*level;
  const scale=size*leaf(.83,1.14);
  const budSize=max(.62,min(h*.204,length*.832+.33));
  buds(end,a+bud(-.43,.43),angle+bud(-.38,.57),budSize);
  for(let j=0;j<3;j++){
   const az=a+(j-1)*leaf(.697,1.54);
   leaves(end,az,min(1.47,angle*.56+leaf(-.51,1.08)),scale*leaf(.86,1.26),scale*leaf(.74,1.16),false,weight)
  }
  const count=near?(fan?5:4):3;
  for(let j=0;j<count;j++){
   const s=(j+ordinal)%2?1:-1,t=.107+.816*(j+r(.11,.96))/count;
   const root=at(path,t),az=a+s*r(.51,1.579);
   const len=(length*.43+.19)*r(.54,1.32)*(1.07-.27*t);
   const tilt=max(-.42,min(1.48,.67*angle+r(-.47,.88)+(fan?.21:.163)));
   const tip=lift(root,az,len*cos(tilt),len*sin(tilt));
   const lod=j<2?2:true;
   const branch=curved(root,tip,az,2,.043*len,-.049*len,.049*len);
   const w=max(.004,width*(.66-.39*t));
   if(near)stem(branch,[w,w*.59,.0023],3,hue,kind,lod);
   else stem([root,tip],[w,.003],3,hue,kind,lod);
   buds(tip,az+bud(-.546,.546),tilt+bud(-.24,.485),min(1.73,.451+len*bud(.71,1.25)),lod);
   const spread=scale*leaf(.54,1.06);
   leaves(tip,az,tilt+leaf(-.69,.58),spread,spread*leaf(.78,1.25),lod,weight);
   leaves(near?branch[1]:along(root,tip,.5),az-s*1.048,leaf(-.68,1.04),spread*.92,spread*.93,lod,weight*.92);
   if(near&&j<3){
    // Short alternately placed spurs, rather than identical radiating fans.
    const scion=at(branch,r(.32,.75)),bearing=az+s*r(.56,1.71);
    const shoot=lift(scion,bearing,len*r(.23,.56),len*r(-.32,.41));
    stem([scion,shoot],[w*.43,.0019],3,hue,kind,true);
    buds(shoot,bearing,tilt+bud(-.71,.57),budSize*bud(.48,.83),true);
    leaves(shoot,bearing,leaf(-.48,1.18),spread*.76,spread*.81,true,weight)
   }
  }
 }

 if(straight){
  // Excurrent crowns retain the leader. Ginkgo short shoots gather on
  // rising arms, while tall tulip trees carry longer, flatter laterals.
  const n=young?14:fan?18:near?23:17;
  for(let i=0;i<n;i++){
   const t=(i+r(.02,.87))/n,a=phase+i*2.39996+r(-.65,.65);
   const u=t**1.14;
   const start=trunk(baseY+(topY-baseY)*u);
   const span=reach*profile(a)*(.69+.26*sin(PI*u)-.56*u**2)*r(.75,1.17);
   const dy=(h-start[1])*r(.153,fan?.463:.327)*(young?1.4:1);
   const w=d*(fan?.387:.332)*(.987-.771*u)*r(.77,1.16);
   const az=a+r(-.283,.283);
   const shoulder=lift(start,a,span*.49,dy*(fan?.378:.31));
   const elbow=lift(along(start,shoulder,.39),a+1.55,.067*span,(fan?-.038:.037)*dy);
   bough([start,elbow,shoulder],[w*1.41,w,w*.71],near?7:4);
   terminal(shoulder,az,span*.62,dy*(fan?.62:.74),w*.71,i,u);
   if(i%3!==2&&u<.88)terminal(shoulder,az+(i%2?1:-1)*r(.69,1.41),span*r(.32,.64),dy*r(.27,.81),w*.46,i+1,u)
  }
  const tip=pole.at(-1);
  for(let j=0;j<3;j++){
   buds(tip,phase+2.37*j,1.31,h*.106);
   leaves(tip,phase+2.37*j,1.27,size*.91,size*.72)
  }
  return
 }
 // Open vase on the library frontage, wider elbows on the old plane row.
 // Stagger the crotches, then turn a horizontal lower limb toward the light.
 const count=floor(r(4,plane?8:7)),live=h-baseY;
 for(let j=0;j<count;j++){
  const a=phase+j*tau/count+r(-.317,.317);
  const root=j===0?pole.at(-1):trunk(baseY+(topY-baseY)*(j-1+r(.01,.522))/count);
  const length=reach*profile(a)*(j===0?r(.23,.53):r(.67,1.09));
  const rise=live*(j===0?.91:r(.498,.854));
  const width=d*(j===0?.533:r(.339,.519));
  const lean=a+r(-.28,.28);
  const tip=lift(axis(baseY+rise),lean,length,0);
  const elbow=lift(root,a,length*r(.408,.629),rise*(old?r(.155,.317):r(.241,.418)));
  const lower=curved(root,elbow,a,near?4:3,.091*length,.041*rise,width*.81);
  const leader=lower.concat(curved(elbow,tip,lean,near?6:4,.177*length,-.042*rise,.135).slice(1));
  // Form a thick collar and a changing tangent at the crotch.
  leader[1]=lift(along(root,leader[1],.61),a+1.57,.034*length,.068);
  leader[2]=lift(leader[2],a-1.57,.04*length,.041);
  const clipped=wrapped&&j>0&&r()<.28;
  const radii=taper(leader,width,clipped?width*.41:.008,.917);
  radii[0]*=1.44;radii[1]*=1.19;
  bough(leader,radii,near?10:5,clipped);
  if(!clipped){
   buds(tip,lean,bud(.76,1.39),size*1.17);
   for(let i=0;i<4;i++)leaves(tip,lean+i*1.63,leaf(.41,1.49),size,size*.879,false,1.07)
  }
  // Suckers grow on the inside of the bend. These small side shoots
  // break the long bare sections visible against winter sky.
  if(near){
   for(let i=0;i<3;i++){
    const u=.16+.197*i,p=at(leader,u);
    const az=a+(i%2?1:-1)*bud(.69,1.77);
    const q=lift(p,az,reach*bud(.081,.242),live*bud(.028,.151));
    const bend=lift(along(p,q,.57),az+1.57,.117,.052);
    stem([p,bend,q],[width*.26,width*.136,.004],3,bark,kind,true);
    buds(q,az,.819,size*.74,true);
    buds(bend,az+1.14,.46,size*.483,true);
    leaves(q,az,leaf(.04,1.19),size*.66,size*.62,true,.88)
   }
  }
  const shoots=near?(plane||old?8:6):4;
  for(let i=0;i<shoots;i++){
   const t=(old?.286:.191)+(old?.664:.761)*(i+r(.039,.933))/shoots;
   const origin=at(leader,t);
   const az=a+(i%2?1:-1)*r(.488,j===0?2.513:1.693);
   const spread=(1.-.47*t)*profile(az)*r(.79,1.292);
   const radial=reach*spread*r(.245,.588);
   const dy=live*spread*r(old?.044:.024,.29);
   terminal(origin,az,radial,dy,max(.008,width*r(.421,.668)*(1-.78*t)),i+j,t)
  }
 }
}
