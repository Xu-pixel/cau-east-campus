// A block stays in its existing batch. Walls share the renderer's K.city
// openings; only shapes with depth or an address need separate geometry.
// All lengths past the boundary conversion are final survey metres.
import {SX,SZ,DX,DZ} from './survey.mjs';
import {altitude} from './relief.mjs';

const {min,max,abs,ceil,floor,round}=Math;
const storey=3.1, bay=3.31;
const sides={s:[0,1],e:[1,0],n:[0,-1],w:[-1,0]};
// The blue channel's low three bits select the room type in both shaders.
// Keep the same window height datum as the material; neither lighting path
// needs new uniforms, samplers, UV streams, or per-window submissions.
const profiles={
 teaching:{wall:0xb77b60,rim:0xe3d9c4,trim:0x97725d,ink:0x693833},
 workshop:{wall:0x9f6050,rim:0xd5c8b4,trim:0x6b7776,ink:0x693833},
 lab:{wall:0xbbb9aa,rim:0xe1ded2,trim:0x66808a,ink:0x304b55},
 dorm:{wall:0xad6948,rim:0xe3d4ba,trim:0x974b3b,ink:0x723729},
 brick:{wall:0xb47358,rim:0xdecfb8,trim:0x98563d,ink:0x325950},
 russet:{wall:0xa65d48,rim:0xd9c7ad,trim:0x844436,ink:0x4e5142},
 sand:{wall:0xc7ae87,rim:0xe4d8c4,trim:0x977358,ink:0x39514e},
 tower:{wall:0xc1bebc,rim:0xebdfca,trim:0x748980,ink:0x3b5553}
};
const base=t=>t===0xb77b60||t===0xc7ae87||t===0xb1aa99?1.52:.31;
const limit=(n,l,r)=>max(l,min(n,r));

// Input bounds use the same local drawing coordinates as grounds.mjs.
// "clad" denotes surveyed elevations built later by a dedicated module.
// A stepped row only needs one four-sided address and one main entry.
export function facadePlan(specs){
 const blocks=specs.map(({bounds:[x,z,X,Z],floors,type='teaching',front='s',number,title,wing,clad='',axis,frontage})=>{
  const l=SX(x),r=SX(X),n=SZ(z),s=SZ(Z),u=SX((x+X)/2);
  const high=floors>=9,home=type==='residence';
  const style=home?high?'tower':['sand','brick','russet'][number%3]||'brick':type;
  const family=profiles[style];
  const level=altitude(u,s);
  const address=!number?'':wing==null?'snew':['w','n','s','e'][wing];
  return {l,n,r,s,floors,high,home,level,style,family,number,title,wing,clad,front,axis,address,frontage,
   h:floors*storey,name:'25 校园/单栋@'+u+','+s}
 });
 for(const b of blocks){
  // Keep the roof of the contiguous stepped footprints level without
  // changing the terrain anchors used by the original placement batches.
  const ref=b.wing==null?b:blocks.find(w=>w.wing===1&&w.number===b.number)??b;
  b.rise=ref.level-b.level;
  b.faces=[];
  for(const [dir,[nx,nz]] of Object.entries(sides)){
   const v=nx*(nx>0?b.r:b.l)+nz*(nz>0?b.s:b.n);
   const u0=nz*b.l-nx*b.n,u1=nz*b.r-nx*b.s;
   const lo=min(u0,u1),hi=max(u0,u1);
   let spans=[[lo,hi]],covered=[];
   for(const other of blocks){
    if(other===b)continue;
    const v0=nx*(nx>0?other.l:other.r)+nz*(nz>0?other.n:other.s);
    if(abs(v0-v)>1e-5)continue;
    const a=nz*other.l-nx*other.n,d=nz*other.r-nx*other.s;
    const start=max(lo,min(a,d)),end=min(hi,max(a,d));
    if(end<=start)continue;
    spans=spans.flatMap(([l,r])=>[[l,min(start,r)],[max(end,l),r]]).filter(([l,r])=>r>l+.001);
    if(b.h>other.h)covered.push([start,end]);
   }
   const entry=b.front===dir;
   const center=b.axis!=null&&entry?(nx?-nx*SZ(b.axis):nz*SX(b.axis)):(lo+hi)/2;
   const ranges=spans.map(([l,r])=>{
    const openings=[];
    // The shader suppresses incomplete edge windows. Keep risers, AC
    // brackets and entries on the same world-space centre lines.
    const margin=[1.29,1.48,1.48,1.61,1.13,.86,.86,1.48][b.family.wall&7];
    for(let i=ceil((l+margin)/bay-.5);(i+.5)*bay<=r-margin;i++)openings.push((i+.5)*bay);
    let door;
    if(entry&&center>=l&&center<=r){
     const offset=b.home?0:bay/2,clear=b.home?2.22:3.82;
     const axes=openings.map(x=>x+offset).filter(x=>x>l+clear&&x<r-clear);
     door=b.clad.includes(dir)?center:axes.sort((a,d)=>abs(a-center)-abs(d-center))[0]??limit(center,l+clear,r-clear)
    }
    return {l,r,openings,door}
   });
   b.faces.push({dir,nx,nz,v,lo,hi,entry,center,ranges,covered,
    reserved:b.clad.includes(dir),label:b.address.includes(dir)})
  }
 }
 return blocks
}

function wall(api,b,f){
 const {nx,nz,v,dir}=f;
 const at=(u,y,t)=>[DX(nz*u+nx*(v+t)),y+b.rise,DZ(-nx*u+nz*(v+t))];
 function pane(c,k,u,y,z,w,h){
  const a=u-w/2,d=u+w/2;
  api.face(c,k,at(a,y,z),at(d,y,z),at(d,y+h,z),at(a,y+h,z))
 }
 // No hidden rear quads on wall-mounted ledges. Ends are optional when
 // they die into continuous returns, as on the balcony slab/band joint.
 function relief(c,k,u,y,w,h,t,z=0,ends=true){
  const a=u-w/2,d=u+w/2,top=y+h;
  const A=at(a,y,t),B=at(d,y,t),C=at(d,top,t),D=at(a,top,t);
  const L=at(a,y,z),R=at(d,y,z),S=at(a,top,z),T=at(d,top,z);
  api.face(c,k,A,B,C,D);
  api.face(c,k,D,C,T,S);api.face(c,k,L,R,B,A);
  if(ends){
   api.face(c,k,L,A,D,S);api.face(c,k,B,R,T,C)
  }
 }
 function text(label,u,y,t,width,h,color,style=''){
  const [x,Y,z]=at(u,y,t),X=SX(x),Z=SZ(z),local=nx?DZ:DX;
  const dim=nx?Z:X;
  // Labels are lifted at their own positions, but the building is rigid.
  api.sign(label,x,Y+b.level-altitude(X,Z),z,local(dim+width/2)-local(dim-width/2),h,dir,color,style)
 }
 function coping(l,r){
  // Mitre both edges of the parapet at exterior corners. Undersides
  // continue back to the wall, with no exposed gap over a shared wall.
  const h=b.h,lo=h-.099,hi=h+.435;
  const t=b.clad?.301:.212;
  const a=l===f.lo?l-t:l,d=r===f.hi?r+t:r;
  const innerL=l===f.lo?l+.194:l,innerR=r===f.hi?r-.194:r;
  const L=at(a,lo,t),R=at(d,lo,t),S=at(a,hi,t),T=at(d,hi,t);
  const U=at(innerL,hi,-.194),V=at(innerR,hi,-.194);
  api.face(b.family.rim,api.K.stone,L,R,T,S);
  api.face(0x969183,api.K.stone,S,T,V,U);
  api.face(0x777371,api.K.stone,at(l,lo,0),at(r,lo,0),R,L);
  api.face(0x9e9e92,api.K.zinc,at(innerR,h+.087,-.194),at(innerL,h+.087,-.194),U,V);
  pane(0x908a80,api.K.frame,(a+d)/2,lo,t+.012,d-a,.089)
 }
 return {pane,relief,text,coping,bay,storey}
}

function address(w,K,no,u,y,t,primary){
 const {relief,pane,text}=w;
 const size=primary?1:.79,digits=String(no);
 relief(0xe7dcbe,K.stone,u,y-.338*size,2.08*size,.676*size,t+.054,primary?t-.008:0);
 pane(0x15564d,K.plain,u,y-.3*size,t+.065,2*size,.60*size);
 const style=primary?'housing':'gable';
 for(let i=0;i<digits.length;i++)
  text(digits[i],u+(-.475+.323*(i-(digits.length-1)/2))*size,y,t+.083,.303*size,.535*size,'#fff9ea',style);
 text('号楼',u+.354*size,y,t+.083,.785*size,.49*size,'#fff9ea',style)
}

// Rigid metal jambs and panes sit within the pedestrian collision margin.
// Only the underside of the awning projects into the approach, above 2.85 m.
function entrance(w,K,b,u){
 const {relief,pane,text}=w,{rim,ink}=b.family;
 const {home}=b,width=home?3.08:6.19,span=width+.882,edge=home?1.14:1.58;
 relief(0x434648,K.frame,u,-.48,width,3.4,.112);
 const count=home?2:4,leaf=(width-.49)/count;
 for(let i=0;i<count;i++){
  const x=u+(i+.5-count/2)*leaf;
  pane(0x405659,K.glass,x,.15,.142,leaf-.069,2.13);
  pane(0x516368,K.glass,x,2.362,.142,leaf-.069,.407);
  pane(0xb2b9b5,K.metal,x,1.14,.15,leaf-.066,.062)
 }
 for(const k of [-1,1]){
  relief(rim,K.stone,u+k*(width*.5-.073),-.47,.248,3.37,.222);
  relief(0xadb2ac,K.metal,u+k*.11,.81,.037,.56,.213,.133)
 }
 const card=u+width*.5-.073;
 pane(0x363e3a,K.frame,card,1.231,.238,.165,.303);
 pane(0x8fbaa8,K.light,card,1.411,.244,.119,.074);
 relief(0x49443d,K.metal,u,2.871,span+.062,.115,edge+.025);
 relief(b.title?ink:rim,K.stone,u,2.985,span,b.title?.734:.474,edge);
 relief(0x87827c,K.zinc,u,b.title?3.718:3.458,span+.125,.071,edge+.066);
 pane(0xffe8bd,K.light,u,2.788,.151,width-.485,.057);
 if(b.title)text(b.title,u,3.35,edge+.038,min(span-.69,b.title.length*.681),.59,'#fff0d2');
 if(b.number)address(w,K,b.number,u,3.211,edge,true)
}

function airUnit(w,K,u,y){
 w.relief(0xd2d0bd,K.frame,u,y,.875,.487,.415);
 w.pane(0x857e77,K.fan,u-.091,y+.019,.426,.564,.445)
}

function balconies(w,K,b,u){
 const {relief,pane}=w,{rim,trim}=b.family;
 const width=3.026,depth=b.high?.62:.817;
 for(let j=1;j<b.floors;j++){
  const y=j*storey;
  // Full-width front, short opaque returns and a slim metal cap.
  relief(rim,K.stone,u,y+.014,width,.168,depth);
  relief(trim,K.panel,u,y+.182,width-.108,.576,depth-.055,depth-.147);
  pane(trim,K.panel,u,y+.182,depth-.147,.108-width,.575);
  pane(0x5a625f,K.metal,u,y+.747,depth-.047,width-.06,.076)
 }
 for(const k of [-1,1])
  relief(rim,K.stone,u+k*(width/2-.074),storey+.182,.129,b.h-storey-.264,depth-.092);
}

function detail(w,K,b,f,range){
 const {relief,pane}=w,{l,r,openings,door}=range,m=(l+r)/2,len=r-l;
 const {h,home,family:{rim,trim},style}=b;
 const front=door!=null,u=door??m;
 const balcony=[];
 if(f.reserved){
  // Tall red gable and window details come from international.mjs; its
  // original wall sign was buried beneath the later brick veneer.
  if(front&&b.title){
   relief(b.family.ink,K.plain,u,2.929,3.101,.749,.479,.121);
   w.text(b.title,u,3.298,.52,2.19,.558,'#fff0d2')
  }
  else if(front&&b.number)address(w,K,b.number,u,3.29,1.688,true)
 }else{
  if(front)entrance(w,K,b,u);
  // 只向未由专用模型接管的外墙开放。楼梯间占用的窗轴不再挂空调。
  const stairs=b.frontage?.(w,K,b,f,range);
  if(len>5.15){
   for(const i of [l+.193,r-.193])relief(trim,K.stone,i,.46,.238,h-.47,.091)
  }
  if((!home||f.dir==='s')&&len>6){
   for(let j=home?2:1;j<b.floors;j+=home?3:1){
    const y=j*storey+.077;
    relief(rim,K.stone,m,y,len-.042,.118,.148)
   }
  }
  if(!home&&len>8){
   for(let i=1;i<openings.length;i+=style==='lab'?2:3){
    const v=openings[i]-bay*.5;
    if(abs(v-u)<3.55&&front)continue;
    relief(trim,K.stone,v,.51,style==='workshop'?.378:.198,h-.517,.187);
    if(style==='lab')pane(0xb8c7c8,K.metal,v,.53,.2,.047,h-.56)
   }
  }
  const main=f.dir==='s'&&len>=7;
  if(main&&home){
   const step=b.wing!=null?7:b.high?5:4;
   for(let i=b.wing==null?1:floor(openings.length/2);i<openings.length;i+=step){
    const v=openings[i];
    if((!front||abs(v-u)>3.91)&&v-l>1.58&&r-v>1.58){
     balconies(w,K,b,v);balcony.push(v)
    }
   }
  }
  if(openings.length>=2&&(main||front||f.dir==='n')&&(b.wing==null||f.dir==='n')){
   const seed=abs(round(f.v+f.lo))%min(3,openings.length);
   for(let i=seed;i<openings.length;i+=4){
    const x=openings[i];
    if(front&&abs(x-u)<4.12||balcony.includes(x)||stairs?.includes(x))continue;
    for(let j=f.label&&!front?2:1+(i%2);j<b.floors;j+=3)airUnit(w,K,x+.475,j*storey+.131)
   }
  }
 }
 if(f.label&&!front&&len>=4.2){
  const place=[m,...openings].filter(x=>x>l+1.23&&x<r-1.23&&balcony.every(a=>abs(x-a)>2.42))[0];
  if(place!=null)address(w,K,b.number,place,3.211,f.reserved?.328:.182,false)
 }
}

function roof(api,b){
 const {K}=api,{l,n,r,s,h,wing,style,family:{rim,trim}}=b;
 function box(c,k,x,y,z,w,a,d){
  const A=DX(x-w/2),B=DX(x+w/2),N=DZ(z-d/2),S=DZ(z+d/2);
  api.box(c,k,(A+B)/2,y+b.rise,(N+S)/2,B-A,a,S-N)
 }
 const x=(l+r)/2,z=(n+s)/2;
 api.flat(0x797a75,K.zinc, (DX(l)+DX(r))/2,h+.091+b.rise,(DZ(n)+DZ(s))/2,DX(r)-DX(l),DZ(s)-DZ(n));
 if(wing!=null&&wing!==1&&wing!==3)return;
 const lab=style==='lab'||style==='workshop';
 const w=min((r-l)*.39,lab?12.6:7.84),d=min((s-n)*.52,4.7),a=b.high?2.31:1.57;
 box(0xbeb4a2,K.stone,x,h+.083,z,w,a,d);
 box(rim,K.stone,x,h+a+.079,z,w+.38,.174,d+.36);
 box(0x454748,K.frame,x,h+.441,z+d/2+.042,w*.729,a-.582,.113);
 for(const sign of [-1,1])box(0x6d746f,K.grille,x+sign*w*.17,h+.506,z+d/2+.11,w*.296,a-.725,.067);
 if(lab||b.high){
  for(const sign of [-1,1]){
   const start=x+sign*w*.336;
   box(trim,K.metal,start,h+a+.238,z,.889,.751,1.014);
   box(0x757672,K.zinc,start,h+a+.97,z,1.038,.128,1.168)
  }
 }
}

export function drawFacades(api,specs){
 const {K}=api,blocks=facadePlan(specs);
 for(const b of blocks){
  api.group(b.name);
  roof(api,b);
  for(const f of b.faces){
   const w=wall(api,b,f);
   const {h,family:{wall:color}}=b;
   const skin=(l,r)=>w.pane(color,K.city,(l+r)/2,-base(color),0,r-l,h+base(color));
   // A shorter neighbour needs no hidden backing wall. The higher slab
   // continues above its neighbour, but without projecting ledges.
   for(const [l,r] of f.covered)skin(l,r);
   for(const range of f.ranges){
    const {l,r}=range,m=(l+r)/2,len=r-l;
    skin(l,r);
    w.relief(0x959083,K.stone,m,-1.52,len,2.017,.063,0,false);
    w.coping(l,r);
    detail(w,K,b,f,range)
   }
  }
 }
}
