// Rear lane of the international college, in survey metres. The walk shows
// the white corner and its outside stair. There is no legible name here.
import {frontage} from './marketFront.mjs';

export const annex={l:222.9,n:292.34,r:234.18,s:299.53};
const entrance={l:annex.l,r:228.71,n:289.389,s:annex.n,run:.319,rise:.145,count:6};
const cut={l:202.75,r:204.87,n:289.525,s:292.285,run:.28,rise:.131,count:4};
const foot=.034,top=p=>foot+p.count*p.rise;
const landing=top(entrance),soil=top(cut);
const beds=[[198.611,cut.l],[cut.r,entrance.l],[entrance.r,annex.r]];

// The narrow opening crosses the planter and rejoins the existing paved
// lane. Keep the through drive west of it open beside the original cedars.
export function annexHeight(x,z){
 const p=x>=cut.l&&x<=cut.r?cut:x>=entrance.l&&x<=entrance.r?entrance:null;
 if(!p||z<p.n||z>=p.s)return;
 const d=p===cut?Math.min(z-p.n,p.s-z):z-p.n;
 return foot+p.rise*Math.min(p.count,1+Math.floor(d/p.run))
}

function stairs(s,p){
 const {K,box}=s,x=(p.l+p.r)/2,w=p.r-p.l;
 function tread(a,b,y){
  box(0x938e82,K.worn,x,-.094,(a+b)/2,w,y+.035,b-a);
  box(0xc4bfb0,K.stone,x,y-.059,(a+b)/2,w,.059,b-a)
 }
 const inset=(p.count-1)*p.run;
 for(let i=0;i<p.count-1;i++){
  const h=foot+(i+1)*p.rise;
  tread(p.n+i*p.run,p.n+(i+1)*p.run,h);
  if(p===cut)tread(p.s-(i+1)*p.run,p.s-i*p.run,h)
 }
 tread(p.n+inset,p===cut?p.s-inset:p.s,top(p))
}

// One mitred rim for the straight runs and the rounded corner. Project the
// coping inward so the new brick face follows the old collision boundary.
export function cedarBed(s,edge){
 const {K,quad}=s,N=edge.length;
 const normals=edge.map(([x,z],i)=>{
  const [a,b]=edge[(i+1)%N],d=Math.hypot(a-x,b-z);
  return [(z-b)/d,(a-x)/d]
 });
 const inside=edge.map(([x,z],i)=>{
  const [u,v]=normals[(i+N-1)%N],[a,b]=normals[i];
  const scale=.183/(1+u*a+v*b);
  return [x+scale*(u+a),z+scale*(v+b)]
 });
 const at=([x,z],h)=>[x,h,z],cap=soil+.096;
 for(let i=0;i<N;i++){
  const j=(i+1)%N,a=edge[i],b=edge[j],A=inside[i],B=inside[j];
  quad(0x9f5038,K.clay,at(b,-.16),at(a,-.16),at(a,cap),at(b,cap));
  quad(0x9c644a,K.worn,at(A,cap),at(B,cap),at(b,cap),at(a,cap));
  quad(0x6e5747,K.stone,at(A,soil),at(B,soil),at(B,cap),at(A,cap));
  if(i>0&&i<N-1)quad(0x847b4f,K.grass,at(inside[0],soil),at(B,soil),at(A,soil))
 }
}

// Called in the old hedge slots, not at the end of the scene. Four rows,
// twelve colour / height pairs each, so the planting RNG stays in step.
export function gardenShrubs(s,api){
 const {post,K,rod,tree}=s;
 const crowns=[[201.06,290.97],[210.41,291.52],[216.15,290.92],[235.28,290.17]];
 const strips=[beds[0],[cut.r,213.61],[213.61,entrance.l],beds[2]];
 for(const [i,[l,r]] of strips.entries()){
  const span=(r-l-.76)/12;
  for(let j=0;j<12;j++){
   const x=l+.38+(j+.5)*span,z=290.72+.27*Math.sin(2.25*j+i);
   const col=api.pick([0x5e713e,0x607448,0x64754a,0x52623b]),h=api.R(.37,.78);
   const radius=.316+.31*span;
   post(col,K.hedge,x,soil-.032,z,radius,h,5,radius*.69);
   if(j%2===0){
    const a=[x,soil+.079,z-.162],b=[x-.21,soil+h+.25,z-.31];
    rod(0x65513e,K.bark,a,b,.02,.007,4);
    rod(0x74604a,K.bark,[x-.105,soil+h*.5+.165,z-.236],[x+.135,b[1]-.09,b[2]-.208],.011,.004,3)
   }
  }
  const [x,z]=crowns[i];
  tree(x,z,10.48+.61*Math.sin(x),i===3?2.73:3.534,i%2===0?4:0)
 }
}

const white=0xd9d9d1,alloy=0xb3b5ae;
function grille(s,f,u,w){
 const {K}=s,y=1.731,h=1.076;
 f.pane(0x565750,K.frame,u,y-.046,.019,w+.105,h+.112);
 f.pane(0x374346,K.glass,u,y,.037,w,h);
 f.slab(0xb6b4a9,K.stone,u,y-.079,.06,w+.144,.071,.172);
 const count=Math.ceil(w/.162);
 for(let i=0;i<=count;i++)
  f.pane(0x9d9e97,K.metal,u+w*(i/count-.5),y,.091,.029,h);
 f.pane(alloy,K.metal,u,y+h*.46,.109,w+.04,.036)
}

function whiteCorner(s){
 const {K,box,rod,block,glow}=s;
 const {l,r,n,s:b}=annex,x=(l+r)/2,z=(n+b)/2;
 const roof=4.405,soffit=4.065,fascia=5.17,edge=290.334;
 const a=225.09,end=230.46,rail=291.105;
 const north=frontage(s,'n',n),east=frontage(s,'e',r);
 box(0x999384,K.worn,x,-.171,z,r-l,landing+.171,b-n);
 box(white,K.plaster,x,landing,z,r-l,soffit-landing,b-n);
 grille(s,north,232.345,2.621);
 grille(s,east,293.847,1.886);
 grille(s,east,297.29,1.856);
 north.slab(0xa89176,K.panel,223.971,landing,.08,1.754,soffit-landing-.023,.16);
 north.slab(0x746856,K.stone,223.971,landing,.187,1.784,.158,.054);

 // Leave a real stairwell in the projecting roof. The flight climbs east
 // behind the tall front band, under which the two light boxes are visible.
 function deck(left,right,near,far){
  box(0xc8c8bd,K.stone,(left+right)/2,soffit,(near+far)/2,right-left,roof-soffit,far-near)
 }
 const west=l-.374,e=r+.29,back=b+.274;
 deck(west,e,n,back);
 deck(west,a,edge,n);
 deck(end,e,edge,n);
 deck(a,end,edge,rail-.114);
 for(const u of [west+.38,a-.112,end+.267,e-.395])
  box(0xb2b1a7,K.stone,u,3.85,(n+edge)/2,.213,.215,n-edge);
 for(const v of [edge+.077,back-.077])
  box(white,K.plaster,(west+e)/2,roof,v,e-west,fascia-roof,.154);
 for(const u of [west+.078,e-.078])
  box(white,K.plaster,u,roof,(back+edge)/2,.156,fascia-roof,back-edge-.308);
 box(white,K.plaster,(west+e)/2,3.94,edge-.046,e-west,.473,.092);
 const lip=frontage(s,'n',edge);
 for(const u of [west+.879,west+2.11]){
  lip.slab(0x777974,K.frame,u,4.296,.112,.416,.394,.246);
  lip.pane(0xbec2bf,K.panel,u,4.32,.251,.362,.331);
  lip.pane(0xdad9c9,K.flood,u,4.32,.264,.341,.064)
 }
 for(const [f,lo,hi] of [[frontage(s,'n',edge+.077),west+.096,e-.096],
                        [frontage(s,'e',e-.078),edge+.154,back-.103]]){
  const steps=Math.ceil((hi-lo)/.928);
  for(let i=0;i<=steps;i++){
   const u=lo+i*(hi-lo)/steps;
   f.slab(alloy,K.metal,u,fascia,0,.029,.387,.029)
  }
  for(const h of [.169,.375])f.slab(alloy,K.metal,(hi+lo)/2,fascia+h,0,hi-lo,.031,.04)
 }
 const count=20,run=(end-a)/count,rise=(roof-landing)/count;
 for(let i=0;i<count;i++){
  const u=a+run*(i+.5),h=landing+rise*(i+1);
  box(0xc8c7bc,K.stone,u,landing,(n+rail)/2,run,h-landing,n-rail);
  for(let j=0;j<2;j++){
   const X=u+(j-.5)*run/2;
   rod(alloy,K.metal,[X,h-.024,rail+.04],[X,h+.832+(j-.5)*rise/2,rail+.04],.017,.017,4)
  }
 }
 rod(alloy,K.metal,[a,landing+.832+rise*.5,rail+.04],[end,roof+.832+rise*.5,rail+.04],.036,.036,6);
 block((a+end)/2,(n+rail)/2,end-a,n-rail,.277);
 box(0xfff4cf,K.glow,223.864,4.003,291.233,.944,.062,.163);
 glow(223.87,290.65,5.54,4.63,.68)
}

export function rearGarden(s){
 s.group('国际学院 · 南侧白房与外楼梯');
 whiteCorner(s);
 stairs(s,entrance);
 stairs(s,cut);
 for(const [l,r] of beds){
  const n=cut.n,b=r===annex.r?annex.n:cut.s;
  cedarBed(s,[[l,n],[r,n],[r,b],[l,b]]);
  s.block((l+r)/2,(n+b)/2,r-l,b-n,.39)
 }
}
