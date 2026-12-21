import {winterBatch} from './winterBotany.mjs';
import {plantTexels} from './plantTextures.mjs';
// Four procedural branch sprays. R stores leaf lightness, GB the local normal deviations.
// The root sits at (0.5, 0.055) in each quadrant. UVs leave a gutter for filtering.
const {sin,cos,PI,floor,round,sqrt,abs,max,min,hypot}=Math,tau=2*PI;
const add=(a,b,f=1)=>[a[0]+f*b[0],a[1]+f*b[1],a[2]+f*b[2]];
const diff=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit=p=>{let d=hypot(p[0],p[1],p[2])||1;return [p[0]/d,p[1]/d,p[2]/d]};
const along=(a,b,t)=>add(a,diff(b,a),t);
const lift=(p,a,r,h)=>[p[0]+cos(a)*r,p[1]+h,p[2]+sin(a)*r];
function series(initial){
 let s=initial;
 return (a=0,b=1)=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return a+(b-a)*s/4294967296}
}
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
  if(tile===2){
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
 for(let j=0;j<4;j++){
  // Top row of the canvas maps to the higher V coordinates in WebGL.
  g.setTransform(resolution,0,0,-resolution,(j&1)*129*step,canvas.height-floor(j/2)*129*step);
  if(j===3&&!flowering){conifer();continue}
  const total=[7,7,6,9][j],dense=[7,7,7,9][j],wide=[.70,.65,.551,.77][j];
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
      let size=r(9.3,23.4)*(j===2?.91:j===3?1.19:1.0);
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
function coat(y,limit){
 return limit&&y<limit?255:128
}
function limbStep(path,j){
 return j?hypot(...diff(path[j],path[j-1])):0
}
function trunkNormal(radial,axis,taper,slope){
 return unit(add(add(radial,axis,taper),cross(axis,radial),-slope))
}

// Coordinates are in metres. The browser and the clay export share trunk knots,
// all fork locations and crown extents. Each planted point owns its random stream.
export function grove({plants,blender,emit,group,face,oval,tone,K}){
 const cells=new Map();
 for(const tree of plants){
  const id=(tree[4]===4?'常绿_':'')+[floor(tree[0]/44),floor(tree[1]/44)].join('_');
  if(!cells.has(id))cells.set(id,[]);
  cells.get(id).push(tree)
 }
 const up=[0,1,0];
 for(const [cell,trees] of cells){
  const name='14 树木/树阵 '+cell,shadow=trees.some(p=>p[4]!==2);
  if(blender)group(name,shadow);
  const P=[],N=[],C=[],UV=[],base=[],twigs=[],extra=[];
  function vertex(p,n,color,k,u=0,v=0){
   const i=P.length/3;
   P.push(p[0],p[1],p[2]);
   N.push(round(n[0]*127),round(n[1]*127),round(n[2]*127));
   C.push(color>>16,(color>>8)&255,color&255,k);
   UV.push(u,v);return i
  }
  // Parallel-transported rings share vertices even at the bends of a fork.
  function stem(points,radii,sides,color,detail=false,flare=0,paint=0,mat=K.bark){
   // Drop only the subpixel stem cylinders at the far tier. Branch
   // sprays, main trunks and crown silhouettes remain in the base tier.
   const ids=detail?extra:sides<=4&&radii[0]<.068?twigs:base;
   const continuous=!blender&&mat===K.bark&&sides>=4&&points.length>2;
   let prev,u,distance=0;
   for(let j=0;j<points.length;j++){
    const p=points[j],lo=max(0,j-1),hi=min(points.length-1,j+1);
    const d=diff(points[hi],points[lo]),axis=unit(d),taper=(radii[lo]-radii[hi])/max(.01,hypot(...d));
    if(!u)u=unit(cross(axis,abs(axis[1])<.93?up:[0,0,1]));
    const v=unit(cross(axis,u));u=cross(v,axis);
    const ring=[];
    if(continuous)distance+=limbStep(points,j);
    const longitudinal=sides>=7?coat(p[1],paint):min(127,1+round(distance*8.5));
    for(let i=0;i<sides+(continuous?1:0);i++){
     const a=tau*(i%sides)/sides;
     const radial=[u[0]*cos(a)+v[0]*sin(a),u[1]*cos(a)+v[1]*sin(a),u[2]*cos(a)+v[2]*sin(a)];
     const ridge=sin(3*a+flare)+.54*sin(5*a+flare*.6+j*.17);
     const depth=flare?(j<3?.13:.036):0;
     const r=radii[j]*(1+depth*ridge);
     const point=add(p,radial,r);
     let col=color;
     if(flare)col=tone(col,(.968+ridge*.055)*(j===0?.62:j===1?.85:1));
     if(continuous){
      const slope=depth*(3*cos(3*a+flare)+2.7*cos(5*a+flare*.6+j*.17));
      ring.push(vertex(point,trunkNormal(radial,axis,taper,slope),col,mat,round(255*i/sides),longitudinal))
     }else ring.push(blender?point:vertex(point,unit(add(radial,axis,taper)),col,mat))
    }
    if(prev){
     for(let i=0;i<sides;i++){
      const k=continuous?i+1:(i+1)%sides;
      if(blender)face(color,mat,prev[i],prev[k],ring[k],ring[i]);
      else ids.push(prev[i],prev[k],ring[k],prev[i],ring[k],ring[i])
     }
    }
    prev=ring
   }
  }
  for(const [x,z,h,radius,style] of trees){
   const r=series((739773+Math.imul(round(x*127),8533))^Math.imul(round(z*137),1664525));
   const pick=x=>x[floor(r(0,x.length))];
   const leafKind=style===4?K.needles:style===1?K.ginkgo:K.leaf;
   const far=style===2,slim=style===1,road=abs(x)>52||z< -130||z>51;
   const chest=h*(slim?.0084:road?.0154:.0101)*r(.84,1.08);
   const bark=pick([0x736454,0x665e52,0x7d7262,0x716456,0x534a3d]);
   const tint=slim?pick([0x87974d,0x859956,0x94a951,0x87984b]):
     pick([0x59774e,0x718649,0x718c48,0x617a47,0x809254,0x6d884d,0x7d8b4a,0x708957]);
   const phase=r(0,tau),lean=lift([x,0,z],phase,h*r(.014,.074),h);
   const baseY=max(2.07,h*r(.231,style===3?.404:.335)),length=h-baseY;
   const tall=baseY+length*.83;
   const axis=(y)=>[x+(lean[0]-x)*(y/h)**2+.042*sin(phase+y*.95),y,z+(lean[2]-z)*(y/h)**2+.043*sin(y*1.34-phase)];
   const hue=slim?2:pick([0,0,1,2,3]);
   // A bent, non-square patch anchored exactly where its branch ends. Normals
   // and shade vary along the shoots, independent of their two-sided planes.
   function spray(root,az,tilt,height,w,roll,c,detail=false,variant=hue){
    if(blender)return;
    const upD=[cos(az)*cos(tilt),sin(tilt),sin(az)*cos(tilt)];
    const tangent=[-sin(az),0,cos(az)];
    const side=unit(add(tangent,cross(upD,tangent),Math.tan(roll)));
    const end=add(root,upD,height*.946);
    const bottom=add(root,upD,-height*.054);
    const back=add(bottom,side,-w*.47),front=add(bottom,side,w*.47);
    // Twist around the diagonal using the original two triangles. A signed
    // edge lift breaks up flat, parallel fans when seen from underneath.
    const fold=cross(upD,side),twist=.195*w*sin(az*17.3+roll*1.7+phase);
    const l=add(add(end,side,-w*.53),fold,twist),q=add(add(end,side,w*.53),fold,-twist);
    l[1]+=.076*w;q[1]-=.067*w;
    // Bend the leaf normals toward the crown envelope. Bake a gentle
    // occlusion into the vertex pigment, independent of camera or time.
    const radial=[(root[0]-x)/radius,(root[1]-baseY)/length-.38,(root[2]-z)/radius];
    const open=min(1,hypot(...radial)*.89+max(0,radial[1])*.66);
    const nr=unit(add([cos(az)*.67,.28+.52*upD[1],sin(az)*.67],radial,.85));
    variant=leafKind===K.needles?3:leafKind===K.ginkgo?2:variant%2;
    const u=variant%2*129,v=floor(variant/2)*129;
    const a=sin(az*41.6)>0?u:u+126,b=u*2+126-a;
    const c0=tone(c,.64+.20*open),c1=tone(c,.968+.18*open);
    const i=vertex(back,unit(add(nr,side,-.73)),c0,leafKind,a,v);
    vertex(front,unit(add(nr,side,.73)),c0,leafKind,b,v);
    vertex(q,unit(add(add(nr,upD,.37),side,.62)),c1,leafKind,b,v+126);
    vertex(l,unit(add(add(nr,upD,.44),side,-.62)),c1,leafKind,a,v+126);
    (detail?extra:base).push(i,i+1,i+2,i,i+2,i+3)
   }
   if(style===4){
    // A persistent, tiered crown for the deodars lining the classroom wing.
    const foot=axis(-.23),firHue=pick([0x415b43,0x456245,0x415c41,0x486343]);
    stem([foot,axis(.13),axis(.36),axis(h*.18),axis(h*.58),axis(h*.981)],[chest*1.53,chest*1.21,chest*1.08,chest*.88,chest*.47,.015],16,bark,false,phase);
    for(let i=0;i<54;i++){
     const a=i*2.398+phase+r(-.23,.23),t=(i+.65)/54,y=h*(.202+.739*t);
     const root=axis(y),span=radius*(1.-.942*t**1.42)*r(.8,1.093);
     const bend=lift(root,a,span*.53,-.11*span),tip=lift(root,a,span,.113*span);
     stem([root,bend,tip],[chest*.31*(1.-.64*t),.026,.004],3,bark,i%3===2);
     if(blender){if(i%2===0)oval(firHue,K.leaf,...bend,span*.632,h*.062,span*.617,5,4,.21);continue}
     for(const s of [-1,0,1]){
       const base=along(root,bend,r(.45,1.16)),a2=a+s*r(.345,.781);
       let color=tone(firHue,(.766+t*.351)*r(.757,1.337));
       spray(base,a2,r(-.161,.431),span*.8+h*.048,span*.592+h*.038,r(-.96,.931),color,false,s?3:1);
       spray(along(bend,tip,r(.28,.86)),a2+s*.18,r(.23,.99),span*.32+h*.048,span*.41+h*.028,r(-1.25,1.11),tone(color,1.11),i%3===1,3)
     }
    }
    continue
   }
   if(far){
    const foot=axis(-.37),tip=axis(h*.67);
    stem([foot,tip],[chest,.025],4,bark);
    for(let i=0;i<6;i++){
     const a=i*2.4+phase,t=i/6;
     const s=along(foot,tip,.43+.25*t);
     if(blender){
      const p=lift(s,a,radius*.53,h*.27);
      oval(tint,K.leaf,...p,.74*radius,h*.244,.71*radius,5,4,.21)
     }else{
      spray(s,a,r(.44,.93),min(h*.57,radius*1.42),radius*1.41,r(-.96,.96),tone(tint,r(.82,1.04)),false,3);
      spray(s,a+.47,r(1.04,1.49),h*r(.54,.65),radius*1.43,r(-.98,1.11),tone(tint,r(.96,1.14)),false,0)
     }
    }
    continue
   }
   const wash=road&&r()<.93?r(.93,1.11):0;
   const nodes=[-.38,.087,.265,.55,wash?wash-.012:.84,wash?wash+.012:1.22,baseY,baseY+.24*length,baseY+.49*length,baseY+.68*length,tall];
   const sizes=[1.87,1.42,1.115,1.02,.98,.954,.81,.62,.43,.278,.102];
   const pole=nodes.map(axis);
   stem(pole,sizes.map(s=>s*chest),slim?14:18,bark,false,phase,wash);
   function trunk(y){
    for(let j=1;j<nodes.length;j++)if(y<=nodes[j])return along(pole[j-1],pole[j],(y-nodes[j-1])/(nodes[j]-nodes[j-1]));
    return pole.at(-1)
   }
   if(!road&&h<8.2&&r()<.29){
    const anchor=trunk(1.89);
    for(let j=0;j<3;j++){
     const foot=lift([x,-.06,z],phase+j*tau/3,.78,0);
     stem([foot,anchor],[.034,.029],5,0x896845,false,0,0,K.wood)
    }
    stem([trunk(1.808),trunk(1.954)],[chest+.034,chest+.031],8,0x3a4241,false,0,0,K.frame)
   }
   // Young tapered crowns, taller avenue forks and more spreading garden trees.
   const axial=style===3||x< -69&&z>2.5&&z<6.2;
   const count=axial?28:slim?17:floor(r(14,20)),ratio=axial?1.19:slim?.813:1.04;
   const reach=radius*ratio;
   const cardH=min(h*(slim?.15:.176),radius*.28+h*.079)*r(.81,1.08);
   const cardW=min(reach*(slim?.586:.682),h*.154)*r(.79,1.095);
   for(let j=0;j<count;j++){
    const t=(j+.31)/count,a=phase+j*2.40+r(-.48,.48);
    const profile=slim?.73+.217*sin(4.26*t)-.312*t:axial?.55+.44*sin(t*3.15):.645+.26*sin(t*3.73)-.092*t;
    const radius=reach*profile*r(.608,1.135);
    const start=trunk(baseY+length*(.25*t+.32*t*t));
    const center=lift(axis(baseY+length*(.16+.75*t)),a,radius,.17*sin(a*5));
    const fork=lift(along(start,center,r(.43,.55)),a+1.57,radius*r(-.20,.20),h*r(-.026,.031));
    const baseFork=lift(along(start,fork,.44),a+1.51,radius*r(-.13,.13),r(-.037,.183));
    const tip=lift(along(start,center,r(.74,.87)),a+1.57,radius*r(-.16,.16),r(-.09,.1));
    const girth=chest*(.41-.28*t)*r(.88,1.17);
    stem([start,baseFork,fork,tip],[girth,girth*.82,girth*.64,.009],4,bark);
    const y=baseY+length*(.16+.75*t),light=.87+.20*t;
    if(blender)oval(tint,K.leaf,...center,cardW*.65,cardH*.54,cardW*.65,7,5,.2);
    for(let side of [0,1,-1]){
     const begin=side===0?tip:along(fork,tip,r(.052,.87));
     const az=a+side*r(.63,1.52);
     const stemLen=radius*r(.275,.505);
     const ap=side===0?begin:lift(begin,az,stemLen,(y-begin[1])*r(.21,.85)+r(-.182,.201));
     if(side)stem([begin,ap],[girth*.55,.006],3,bark);
     const n=side?4:5;
     const phase=r(-.9,.9),size=r(.78,1.13);
     for(let k=0;k<n;k++){
      const orient=az+(k-(n-1)/2)*r(.62,1.57);
      const angle=.16+t*.46+(slim?.24:0)+r(-.76,1.16);
      const turn=phase+k*1.4;
      const height=cardH*size*r(.66,1.02),width=cardW*r(.61,.94);
      const c=tone(tint,light*r(.825,1.204));
      spray(ap,orient,min(1.58,angle),height,width,turn,c,false,r()<.52?hue:floor(r(0,4)))
     }
     if(side){
      const a=az+side*r(.33,1.18);
      const elbow=along(begin,ap,.59);
      const end=lift(elbow,a,radius*r(.215,.491),r(-.25,.351));
      stem([elbow,end],[.012,.004],3,bark,true);
      spray(end,a,r(-.69,.71),cardH*.59,cardW*.57,r(-1,1),tone(tint,light*.94),true,2);
      if(!blender){for(let k=0;k<2;k++){
       const start=k===0?ap:end,rot=a+1.3*Math.cos(start[0]*11.57+start[2]*6.18+k*3.47),length=cardH*(k?.34:.435);
       const distal=lift(start,rot,length,length*(.394+.566*sin(a*2.54+j)));
       stem([start,distal],[.006,.0017],3,bark,true);
       spray(distal,rot+.767,sin(a*5.9+az)*.76+.25,cardH*.467,cardW*.42,sin(rot)*1.1,tone(tint,light*1.018),true,(k+j)%3)
      }}
      spray(end,a+r(.81,1.93),r(-.58,1.13),cardH*.64,cardW*.54,r(-1,1),tone(tint,light*1.16),true,hue);
      if(blender)oval(tint,K.leaf,...ap,cardW*.33,cardH*.4,cardW*.36,6,4,.17)
     }
    }
   }
   // Older limbs carry short, unevenly spaced twiglets below the leaf mass.
   const g=series(floor(phase*1289273));
   const twigCount=road?8:11;
   for(let j=0;j<twigCount;j++){
    const t=(j+.31)/twigCount;
    const y=baseY+length*(.25*t+.32*t*t);
    const start=trunk(y),a=phase+j*2.4+g(-.9,.9);
    const middle=lift(start,a,reach*g(.20,.37),g(.08,.34));
    const tip=lift(middle,a+g(-1.23,1.23),reach*g(.18,.36),g(-.07,.45));
    stem([start,middle,tip],[chest*.18,chest*.09,.0024],3,bark,true);
    const off=lift(middle,a+g(.57,2.12),reach*g(.14,.23),g(-.14,.25));
    stem([middle,off],[chest*.083,.0021],3,bark,true);
    for(let k=0;k<2;k++)spray(off,a+g(-1.7,1.7),g(-.46,.89),cardH*g(.32,.55),cardW*.44,g(-1.4,1.4),tone(tint,g(.84,1.04)),true,2);
    if(g()<.67)spray(tip,a+g(-1.38,1.44),g(-.28,.93),cardH*g(.45,.72),cardW*.55,g(-1.3,1.3),tone(tint,g(.94,1.07)),true,2)
   }
   for(let j=0;j<7;j++){
    const y=baseY+length*(.1+.69*(j+r(.1,.91))/7);
    const anchor=trunk(y),az=phase+j*2.387+1.24;
    const spur=lift(anchor,az,reach*r(.24,.58),h*r(.02,.11));
    const secondary=lift(spur,az+r(-1.23,1.23),reach*r(.09,.26),r(-.12,.26));
    stem([anchor,spur,secondary],[.023,.014,.005],3,bark,true);
    for(let k=0;k<3;k++)spray(secondary,az+k*2.34,r(-.21,1.49),cardH*r(.62,.86),cardW*.81,r(-1.37,1.19),tone(tint,r(.89,1.06)),true,2);
   }
   const peak=pole.at(-1);
   if(blender)oval(tint,K.leaf,...peak,cardW*.52,cardH*.61,cardW*.52,6,5,.14);
   for(let i=0;i<7;i++)spray(peak,phase+i*2.4,r(.67,1.56),cardH*r(.63,.97),cardW*.79,r(-1.24,1.38),tone(tint,r(1.02,1.19)),false,i%4);
  }
  if(!blender&&P.length){
   const Idx=P.length/3<65535?Uint16Array:Uint32Array;
   emit({name,shadow,position:Float32Array.from(P),normal:Int8Array.from(N),color:Uint8Array.from(C),
    uv:Uint8Array.from(UV),index:Idx.from(base.concat(twigs,extra)),lodCount:base.length+twigs.length,farCount:base.length})
  }
 }
 winterGrove({blender,emit,group,face,tone,K},cells)
}

// Bare crowns are built from the same planting coordinates. The trained
// leaders in the forecourt, the ginkgo rows, spreading ornamental trees and
// taller planes each have a different branching habit and pruning height.
function winterGrove(api,cells){
 const {K,blender,tone,face}=api,up=[0,1,0];
 const mul=(p,s)=>[p[0]*s,p[1]*s,p[2]*s];
 function at(path,u){
  const t=min(path.length-1,max(0,(path.length-1)*u)),i=min(path.length-2,floor(t));
  return along(path[i],path[i+1],t-i)
 }
 for(const [cell,trees] of cells){
     if(cell.startsWith('常绿_'))continue;
   const batch=winterBatch(api,'23 冬季/乔木 '+cell,trees.some(t=>t[4]!==2));
  const {vertex,quad,card}=batch;
  for(const [x,z,summerH,summerR,style] of trees){
   const r=series(Math.imul(round(x*213),536807)^Math.imul(round(291*z),1574621)^758933);
   const pick=a=>a[floor(r(0,a.length))];
   const far=style===2;
   const serviceLane=x> -166&&x< -96&&z> -14&&z<9;
   const near=!far&&(serviceLane||x>73&&x<129&&z>32&&z<59||x>-82&&x<77&&z>-146&&z<63||
     x> -24&&x<61&&z>228&&z<244||x> -8&&x<6&&z>=244&&z<259);
   const plane=!far&&x>=65&&x<=73&&z<40&&z>-134;
   const teachingVerge=serviceLane&&z>3.4&&style===1;
   const oldRow=serviceLane&&z<0&&style===0;
   const eastEntrance=x> -61&&x< -60&&z> -60&&z< -59;
   const avenue=!far&&z>40&&z<45&&x>=-42&&x<129;
   const wrapped=!far&&x>-42&&x<59&&z>-131&&z<32&&
      (x>12&&(z<0||x>41)||z<0&&z>-40&&x< -26&&x>-33);
   const westCourt=x> -40&&x< -36&&z< -40&&z> -115;
   const ornamental=near&&!wrapped&&(westCourt||z>5&&z<43&&x>-42&&x<50&&style!==1);
   const upright=near&&!plane&&!wrapped&&!ornamental&&
     (x>-42&&x<23&&z<44||x< -56&&x> -63&&z>-58||oldRow);
   const spreading=near&&x< -53&&z<=-58;
   const height=summerH*(plane?1.22:wrapped?.838:upright?1.16:westCourt?.688:ornamental?.86:spreading?1.43:1.);
   const crown=summerR*(serviceLane&&z<0?1.18:plane?1.298:wrapped?.746:upright?.96:spreading?1.54:1.);
   const girth=height*(serviceLane&&z<0?.018:teachingVerge?.011:plane?.0188:wrapped?.0138:ornamental?.018:upright?.0134:spreading?.0186:.015)*r(.87,1.1);
   const bark=plane?0xa6a39a:avenue||serviceLane?pick([0x56493d,0x4a4138,0x554f45,0x625448,0x4e4337]):ornamental?pick([0x796e61,0x807464,0x74695d]):
     wrapped?pick([0x756757,0x645749,0x77695c]):pick([0x726353,0x726859,0x5d5448,0x867867,0x6e6256]);
   const cloth=pick([0x214f46,0x28594c,0x264d44,0x275348,0x285451]);
   const kind=plane?K.plane:K.bark;
   const phase=r(0,tau),drift=r(.013,.049);
   const baseY=oldRow?r(4.07,5.16):z>=40&&z<45&&x>=-42&&x<76?r(2.71,3.32):wrapped?r(1.89,2.31):ornamental?r(.84,1.34):plane?r(2.51,3.14):
     upright?r(2.04,2.58):max(1.87,height*r(.192,.302));
   const axis=y=>[x+drift*y*cos(phase)+.023*sin(y*2.4+phase),y,z+drift*y*sin(phase)+.027*cos(y*1.79+phase)];
   const sleeveEnd=baseY+r(.46,.91);
   const road=!far&&!plane&&(x< -50||x>61||z< -133||z>=49);
   const wash=teachingVerge?0:eastEntrance?1.16:oldRow?1.005:(serviceLane||z>40&&z<45||road&&r()<.69)?r(.89,1.183):plane?1.04:0;

   // Transport the frame around bends. At the end of a sleeve, duplicate
   // the rim so the adjacent triangle stays wholly within one material.
   function stem(path,radii,sides,color,mat=kind,detail=false,foot=false,wrap=0,cap=false){
    const last=path.length-1;
    const continuous=foot||!detail&&sides>=4;
    let U,prev,prevMat,distance=0;
    for(let j=0;j<=last;j++){
     const p=path[j],lo=max(0,j-1),hi=min(last,j+1);
     const d=diff(path[hi],path[lo]),axis=unit(d);
     const taper=(radii[lo]-radii[hi])/max(.01,hypot(...d));
     if(!U)U=unit(cross(axis,abs(axis[1])>.93?[0,0,1]:up));
     const V=unit(cross(axis,U));U=cross(V,axis);
     if(continuous)distance+=limbStep(path,j);
     const longitudinal=foot?coat(p[1],wash):continuous?min(127,1+round(distance*8.5)):0;
     const meshRing=(k)=>{
      const ring=[];
      for(let i=0;i<=sides;i++){
       if(i===sides&&(blender||k!==K.wrap&&!continuous)){ring.push(ring[0]);break}
       const t=tau*(i%sides)/sides;
       const radial=add(mul(U,cos(t)),V,sin(t));
       const ridge=sin(3*t+phase)+.56*sin(5*t+phase*.72+j*.283);
       const flute=foot&&j<3?.13:foot?.038:.025;
       const pt=add(p,radial,radii[j]*(1+flute*ridge)+(k===K.wrap?.004:0));
       if(blender){ring.push(pt);continue}
       let c=k===K.wrap?cloth:color;
       c=tone(c,(.979+.047*ridge)*(foot&&j<=1?.68:1));
       const slope=foot?flute*(3*cos(3*t+phase)+2.8*cos(5*t+phase*.72+j*.283)):0;
       const n=foot?trunkNormal(radial,axis,taper,slope):unit(add(radial,axis,taper));
       ring.push(vertex(pt,n,c,k,round(255*i/sides),longitudinal))
      }
      return ring
     };
     const k=wrap&&j<=wrap?K.wrap:mat;
     if(prevMat!==k&&j>0){
      // Continue from the existing edge without interpolating the material
      // code across the following segment.
      prev=prev.map((index,i)=>{
       if(blender||i===sides&&!continuous)return index;
       return batch.copyVertex(index,color,mat)
      });
      if(!continuous)prev[sides]=prev[0]
     }
     const ring=meshRing(k);
     if(prev){
      for(let i=0;i<sides;i++){
       if(blender)face(color,k,prev[i],prev[i+1],ring[i+1],ring[i]);
       else quad(prev[i],prev[i+1],ring[i+1],ring[i],detail)
      }
     }
     if(cap&&j===last){
      const c=plane?0xb19a68:0xad936c;
      const center=blender?p:vertex(p,axis,c,K.bark);
      const rim=blender?ring:ring.map(i=>batch.copyVertex(i,c,K.bark,axis));
      for(let i=0;i<sides;i++){
       if(blender)face(c,K.bark,p,rim[i],rim[i+1]);
       else (detail?batch.extra:batch.base).push(center,rim[i],rim[i+1])
      }
     }
     prevMat=k;prev=ring
    }
   }
   function spray(p,az,tilt,size,detail=false,variant){
    const rad=[cos(az),0,sin(az)],lat=[-rad[2],0,rad[0]];
    const dir=add(mul(rad,cos(tilt)),up,sin(tilt));
    const roll=r(-1.53,1.54);
    const side=add(mul(lat,cos(roll)),cross(dir,lat),sin(roll));
    const tile=variant??(serviceLane||z>40&&z<57?pick([0,1,2,3,5]):plane&&r()<.167?pick([8,9]):wrapped||upright?
       pick([0,1,1,2,3,5]):pick([1,3,3,4,5,6]));
    const norm=unit([rad[0],r(.25,1.21),rad[2]]);
    if(near)size*=serviceLane||z>40&&z<57?1.694:wrapped?1.176:plane?1.197:1.268;
    const w=size*r(.66,1.26);
    card(tile,p,mul(dir,size),mul(side,w),tone(0xf3f2e9,r(.8,1.085)),norm,detail,r()<.5)
   }
   function curved(start,end,a,n,bow,jitter,arch=0){
    const points=[start],sway=r(-1,1)*jitter*1.5;
    for(let i=1;i<n;i++){
     const f=i/n,v=sin(PI*f);
     let point=lift(along(start,end,f),a,bow*v+r(-jitter,jitter),v*arch+r(-jitter,jitter));
     points.push(lift(point,a+PI*.5,sway*v+r(-jitter,jitter),0))
    }
    points.push(end);return points
   }
   const taper=(path,a,b,power=1)=>path.map((_,i)=>b+(a-b)*(1-i/(path.length-1))**power);
   if(far){
    // Reduced branching for the peripheral skyline, still rooted in the site.
    const pole=[axis(-.41),axis(baseY),axis(height*.59)];
    stem(pole,[girth*1.32,girth*.84,girth*.42],4,bark);
    for(let j=0;j<6;j++){
     const a=phase+2.399*j+r(-.41,.41),t=j/6;
     const root=at(pole,.5+.5*t);
     const end=lift(axis(height*(.52+.29*t)),a,crown*(.77-.39*t),0);
     const branch=curved(root,end,a,2,crown*.041,.18);
     stem(branch,[girth*(.45-.19*t),girth*.247,.019],3,bark);
     for(let i=0;i<3;i++){
      const q=i===0?at(branch,.62):end;
      spray(q,a+r(-1.17,1.17),r(.38,1.41),height*r(.24,.382),false,i===1?7:pick([4,6,7]))
     }
    }
    continue
   }
   const topY=upright?height*.923:baseY+(wrapped?sleeveEnd-baseY+.19:min(.99,height*.128));
   const nodes=[-.31,.08,.23,.46];
   if(wash&&baseY>wash+.11)nodes.push(wash-.016,wash+.016);
   nodes.push(baseY);
   if(upright){
    for(let i=1;i<=11;i++)nodes.push(baseY+(topY-baseY)*i/11)
   }else{
    nodes.push(baseY+.226,wrapped?sleeveEnd:baseY+(topY-baseY)*.67,topY)
   }
   const pole=nodes.map(axis);
   const sizes=nodes.map((y,i)=>{
    if(i<3)return [1.69,1.35,1.094][i]*girth;
    if(y<=baseY)return girth*(1.068-.216*y/baseY);
    const t=(y-baseY)/(topY-baseY);
    return girth*(.852-(upright?.794:.295)*t)
   });
   stem(pole,sizes,near?20:14,bark,kind,false,true,wrapped?nodes.length-2:0);
   const trunk=y=>{
    for(let i=1;i<nodes.length;i++)if(y<=nodes[i])
     return along(pole[i-1],pole[i],(y-nodes[i-1])/(nodes[i]-nodes[i-1]));
    return pole.at(-1)
   };
   if(wrapped){
    // Loose fastening bands above the root flare and below the first crotch.
    for(let y of [r(.33,.51),baseY-r(.11,.22),sleeveEnd-.063]){
     let d=girth*(y<.61?1.198:y<baseY?.992:.76);
     const path=[trunk(y-.051),trunk(y-.036),trunk(y+.045),trunk(y+.052)];
     stem(path,[d-.011,d,d+.003,d-.003],11,cloth,K.wrap,true)
    }
    if(!blender){
     // The last turn folds across the first fork. Its short free tail
     // crinkles outward, breaking the otherwise smooth cylindrical edge.
     let last;
     for(let i=0;i<=23;i++){
      const t=i/23,a=phase+t*tau*1.242,loose=max(0,6*t-5);
      const y=baseY-.127+.314*t+.017*sin(2*a)+.047*loose;
      const radius=girth*(.998+.043*cos(3*a))+.005+.018*loose;
      const ring=[];
      for(let j=-1;j<=1;j++){
       const h=y+j*(.059+.008*cos(a));
       const p=lift(trunk(h),a,radius+.0054*(j===0?-1:1)+.004*sin(4*a+.84*j),0);
       const n=unit([cos(a),-.185*j+.146*sin(6*a),sin(a)]);
       ring.push(vertex(p,n,tone(cloth,1.052+.061*j+.089*loose),K.wrap,round(255*t)))
      }
      if(last)for(let j=0;j<2;j++)quad(last[j],last[j+1],ring[j+1],ring[j],true);
      last=ring
     }
    }
   }
   // Short sawn stubs are visible below the first living shoots.
   if(near&&!upright){
    const total=plane?3:wrapped?2:1;
    for(let i=0;i<total;i++){
     const a=phase+i*2.38+1.32;
     const root=trunk(baseY+r(.03,topY-baseY));
     const end=lift(root,a,girth*r(1.02,1.53),girth*r(.43,1.48));
     const d=girth*r(.233,.404);
     stem([root,along(root,end,.68),end],[d*1.51,d,d*.87],7,bark,root[1]<sleeveEnd&&wrapped?K.wrap:kind,true,false,0,true)
    }
   }

   // The taper of each supporting limb constrains its daughter's diameter.
   // A last tier of spatial forks carries the finest asymmetrical twig sprays.
   function twigBranch(begin,a,horiz,dy,width,ordinal,detail=false){
    const end=lift(begin,a,horiz,dy);
    const len=hypot(horiz,dy),angle=Math.atan2(dy,horiz);
    const scale=upright?.384:wrapped?.436:.526;
    const jitter=len*r(.018,.048);
    const path=curved(begin,end,a,near?4:3,horiz*r(-.074,.103),jitter,upright?len*.138:len*r(-.128,.089));
    const hue=plane?0x7c7165:tone(bark,r(.84,1.036));
    stem(path,taper(path,width,min(.009,width*.424),1.1),width>.035?5:3,hue,K.bark,detail);
    spray(end,a+r(-.47,.47),angle+r(-.38,.5),max(.29,len*scale*r(.78,1.45)),detail);
    const sub=near?(upright?4:wrapped?3:4):1;
    for(let k=0;k<sub;k++){
     const side=(k+ordinal)%2?1:-1;
     const t=.19+.63*(k+r(.05,.96))/sub;
     const anchor=at(path,t);
     const rad=a+side*r(.56,1.68);
     const size=len*(1.-.28*t)*r(.275,.501);
     const turn=angle+r(-.861,.717);
     const lean=max(upright?-.61:-.21,min(1.55,turn));
     const tip=lift(anchor,rad,size*cos(lean),size*sin(lean));
     const spur=curved(anchor,tip,rad,2,0,size*.06);
     const fine=detail||k>=2;
     if(!blender||!fine){
      const base=max(.0052,width*(.61-.33*t));
      stem(spur,[base,base*.69,min(.0044,base*.56)],3,hue,K.bark,fine||2)
     }
     spray(tip,rad+r(-.67,.67),lean+r(-.48,.67),max(.239,size*r(.784,1.31)),fine||2);
     if(near&&!wrapped) spray(spur[1],rad+side*1.11,lean+r(-.69,.85),max(.208,size*r(.63,1.04)),true)
    }
   }
   if(upright){
    const total=floor(r(19,25));
    for(let j=0;j<total;j++){
     const f=(j+r(.02,.91))/total,angle=phase+j*2.39996+r(-.61,.61);
     const root=trunk(baseY+(topY-baseY)*f);
     const radial=crown*(.851-.67*f)*r(.68,1.21);
     const y=crown*(.377+.048*f)*r(.38,.96);
     twigBranch(root,angle,radial,y,girth*(.281-.217*f),j);
    }
    for(let i=0;i<3;i++)spray(pole.at(-1),phase+i*2.365,r(1.106,1.554),height*r(.061,.108));
    continue
   }

   const count=plane?floor(r(5,8)):wrapped?floor(r(4,6)):floor(r(4,7));
   const live=height-baseY;
   for(let j=0;j<count;j++){
    const main=j===0;
    const a=phase+j*2.39996+r(-.392,.392);
    const root=main?pole.at(-1):trunk(baseY+(topY-baseY)*(j-1+r(.04,.69))/count);
    const slope=main?.12:wrapped?r(.441,.784):r(.55,.994);
    const extent=crown*slope;
    const tall=main?.9:wrapped?r(.572,.925):r(.483,.887);
    const tip=lift(axis(baseY+live*tall),a,extent,0);
    const leader=curved(root,tip,a,near?8:5,extent*r(-.056,.214),min(.159,live*(wrapped?.016:.022)),live*r(-.092,.071));
    const width=girth*(main?.557:r(.32,.527));
    const clipped=wrapped&&r()<.27;
    const tipSize=clipped?width*r(.329,.598):min(.012,width*.189);
    const band=wrapped&&!main&&root[1]<sleeveEnd-.026?1:0;
    stem(leader,taper(leader,width,tipSize,.888),near?7:5,bark,kind,false,false,band,clipped);
    if(!clipped){
     const size=live*r(.116,.239);
     spray(tip,a,r(.689,1.482),size);
     spray(tip,a+1.88,r(.817,1.614),size*r(.57,1.21))
    }
    const shoots=near?(serviceLane||plane||spreading?9:wrapped?5:6):4;
    for(let i=0;i<shoots;i++){
     const u=.126+.81*(i+r(.14,.85))/shoots;
     const start=at(leader,u);
     const az=a+(i%2?1:-1)*r(.42,main?2.48:1.729);
     const scale=r(.647,1.274)*(1.-.45*u);
     const radial=crown*scale*(wrapped?r(.164,.462):r(.187,.511));
     const rise=live*scale*(wrapped?r(.116,.317):plane?r(.07,.276):r(-.018,.217));
     const d=max(.007,width*r(.306,.594)*(1.-.66*u));
     twigBranch(start,az,radial,rise,d,i+j)
    }
   }
  }
  batch.close()
 }
}
