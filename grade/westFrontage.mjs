// 西门一带无专门模型的墙面。沿用原楼层、窗格、入口和单栋地形锚点。
// 楼梯间、遮阳板与材料为构造推演。局部横轴 u 从室外看向右递增，
// 深度从外墙起算，正值朝街。首层突出物控制在原有门框的 22 cm 内。
import {facadePlan} from './facadeGrammar.mjs';
import {siteTools} from './siteTools.mjs';
import {altitude} from './relief.mjs';

// 楼梯间在屋面收头。主体背靠外墙，女儿墙以上补齐背面和盖板后沿。
function head(w,K,b,u,width,out,rise,paint){
 const {pane,relief}=w,{h}=b,back=-1.47;
 relief(paint,K.stone,u,h-.137,width,rise+.137,out,back);
 pane(paint,K.stone,u,h+.082,back,-width,rise-.082);
 relief(0x797b77,K.zinc,u,h+rise-.027,width+.23,.136,out+.102,back-.116);
 pane(0x797b77,K.zinc,u,h+rise-.027,back-.116,-width-.23,.136);
 pane(0x676964,K.grille,u,h+.19,out+.018,width*.67,rise-.366)
}

// 住宅沿已有门厅起竖向窗带。低层砖楼的休息平台错半层开窗，
// 浅色楼与高层用整窗。仅北墙可加细节的四栋将窗带让开原侧牌。
function stair(w,K,b,u,overDoor){
 const {storey,relief,pane}=w,{h,family:{rim,trim},high}=b;
 const split=b.style==='brick'||b.style==='russet';
 const y=overDoor?3.506:.458,t=overDoor?.343:.173;
 const tone=split?0xd8c6a8:high?0x617b7d:0x61776e;
 relief(tone,K.stone,u,y,2.91,h-y-.092,t);
 for(const side of [-1,1])
  relief(split?trim:rim,K.stone,u+side*1.36,y,.17,h-y-.126,t+.029,t);
 for(let j=overDoor?1:0;j<b.floors;j++){
  const bottom=j*storey;
  if(split){
   for(let i=0;i<2;i++){
    const x=u+(i-.5)*1.202,a=bottom+.596+i*1.341;
    pane(0x534c45,K.frame,x,a,t+.014,1.106,1.154);
    pane(0x455963,(j+i+b.number)%7===0?K.lit:K.window,x,a+.069,t+.028,.994,1.022);
    pane(rim,K.metal,x,a+.776,t+.042,1.035,.048)
   }
  }else{
   const a=bottom+.714;
   pane(0x425b67,(j+b.number)%5===1?K.lit:K.glass,u,a,t+.014,2.332,1.972);
   pane(rim,K.metal,u,a,t+.029,.087,1.972);
   pane(rim,K.metal,u,a+1.354,t+.044,2.33,.064);
   pane(0xbfb6a5,K.stone,u,a-.139,t+.017,2.469,.126)
  }
 }
 head(w,K,b,u,3.027,t+.036,high?1.21:.826,rim)
}

export function westHousing(w,K,b,f,{openings,door}){
 if(door!=null){
  stair(w,K,b,door,true);
  return
 }
 if(f.dir!=='n'||!b.clad.includes(b.front)||openings.length<8)return;
 const axes=[openings[2]];
 if(openings.length>=13)axes.push(openings.at(-3));
 for(const x of axes)stair(w,K,b,x,false);
 return axes
}

// 实验楼：两翼各自的原入口上方是深蓝灰双跨窗带。外侧金属遮阳板
// 从一层窗楣起挑，沿两个开间的分缝做翼板。短墙和共墙不跨缝。
export function westLab(w,K,b,f,{l,r,door,openings}){
 const {storey,bay,relief,pane}=w,{h,floors,family:{rim,trim}}=b;
 function shades(a,d){
  if(d-a<2.7)return;
  for(let j=0;j<floors;j++){
   const y=j*storey+2.869;
   relief(rim,K.stone,(a+d)/2,y,d-a,.121,.41);
   pane(0x61747a,K.metal,(a+d)/2,y,.429,d-a,.057)
  }
 }
 if(door!=null){
  const u=door;
  relief(0x36515b,K.frame,u,3.506,6.303,h-3.585,.322);
  for(const side of [-1,1]){
   const x=u+side*1.453;
   relief(rim,K.stone,u+side*3.056,3.514,.298,h-3.601,.622);
   relief(0x98a7a7,K.metal,x,3.528,.079,h-3.625,.411,.31);
   for(let j=1;j<floors;j++){
    const a=j*storey+.603;
    pane(0x4c6975,(j+side+floors)%5===0?K.lit:K.glass,x,a,.347,2.778,2.19);
    pane(0xb2bcba,K.metal,x,a+1.612,.373,2.777,.076);
    pane(0x849999,K.panel,x,a-.145,.355,2.773,.114)
   }
  }
  relief(rim,K.stone,u,3.521,.155,h-3.633,.48,.316);
  head(w,K,b,u,6.571,.697,1.275,rim);
  pane(0x45636b,K.metal,u,3.042,1.602,6.9,.346);
  // 分段收进门厅两侧立柱，避免横板贯穿楼梯间玻璃。
  if(floors>2&&openings.length>=4){
   shades(openings[0]-1.378,u-3.18);
   shades(u+3.18,openings.at(-1)+1.378)
  }
 }
 if(!f.nx||openings.length<3)return;
 shades(openings[0]-1.378,openings.at(-1)+1.378);
 for(let i=1;i<openings.length;i+=2){
  const x=openings[i]-bay/2;
  if(x-l>bay&&r-x>bay)relief(trim,K.metal,x,2.912,.118,h-3.076,.532)
 }
}

// 两翼门厅以实际开间轴线为准。路沿取自现有“步道侧壁”两段直线，
// 只在原草坪加铺石板，不延长车道或移动树列。尺寸为场地米。
export function westLabPaths(api,plan,row){
 const {quad,pad,K}=siteTools(api,plan);
 const edge=0x858982,slab=0xb5b3a8,riser=0x797569;
 for(const b of facadePlan(row)){
  const {nz:d,v,ranges}=b.faces.find(f=>f.entry);
  const x=d*ranges.find(a=>a.door!=null).door,z=d*v;
  const north=d<0,depth=north?3.62:2.6,half=1.92,wide=4.14;
  const verge=X=>north?313.323+(X+465.5293)*(.0069/26.244):
   409.0993+(X+450.7721)*(.686/29.8303);
  // 行走矩形在接缝处重合，给寻路网格留出双侧余量。可见面分块相接，
  // 在人行道下方收进 18 mm，低 12 mm，避免两层石板共面。
  const landing=z+d*(depth-.16),link=z+d*(depth-1);
  const end=verge(x)+d*1.09;
  pad(x-wide+.16,Math.min(z,landing),x+wide-.16,Math.max(z,landing));
  pad(x-half+.12,Math.min(link,end),x+half-.12,Math.max(link,end));
  const reach=u=>d*(verge(x+d*u)-z)+.018;
  const pt=(u,t)=>[x+d*u,.004,z+d*t];
  function band(c,k,a,b,start,finish){
   const far=u=>pt(u,finish??reach(u));
   quad(c,k,far(a),far(b),pt(b,start),pt(a,start))
  }
  // 横跨地形折线的侧边在坡度变化处细分，贴合自动切分的铺地顶面。
  function skirt(a,b){
   const m=a.map((n,i)=>(n+b[i])/2),height=p=>altitude(p[0],p[2]);
   if(Math.abs(height(a)+height(b)-2*height(m))>.0004){
    skirt(a,m);skirt(m,b);return
   }
   quad(riser,K.stone,[a[0],-.184,a[2]],[b[0],-.184,b[2]],b,a)
  }
  const trim=.18;
  for(const side of [-1,1]){
   const apron=side*wide,path=side*half;
   const l=side<0?apron:apron-trim,r=side<0?path:path-trim;
   band(edge,K.stone,l,l+trim,0,depth);
   band(edge,K.stone,r,r+trim,depth);
   const outline=[pt(apron,0),pt(apron,depth),pt(path,depth),pt(path,reach(path))];
   if(side>0)outline.reverse();
   for(let i=1;i<outline.length;i++)skirt(outline[i-1],outline[i])
  }
  const w=wide-trim,h=half-trim;
  band(0x99988d,K.stone,-w,w,0,.32);
  band(0xbfbdb1,K.pave,-w,w,.32,depth-trim);
  band(edge,K.stone,-w,w,depth-trim,depth);
  band(slab,K.pave,-h,h,depth)
 }
}

// 学源西侧四翼只处理朝院一面。砖红窗间墙、浅色连楣和竖向分格
// 围绕原来的双开间门厅布置，保留西路沿街面与两端的专用模型。
export function westCourt(w,K,b,f,{door,openings}){
 if(door==null)return;
 const {pane,relief,bay,storey}=w,{h,family:{rim}}=b,u=door;
 relief(0x795143,K.brick,u,3.508,6.613,h-3.587,.242);
 for(const k of [-1,0,1])
  relief(rim,K.stone,u+k*3.12,3.51,k?.372:.216,h-3.601,.449);
 for(let j=1;j<b.floors;j++){
  const y=j*storey+.712;
  for(const side of [-1,1]){
   const x=u+side*1.526;
   pane(0x46443f,K.frame,x,y-.079,.263,2.596,2.107);
   pane(0x536264,j===2&&side===1?K.lit:K.window,x,y,.286,2.441,1.951);
   for(const k of [-1,1])pane(rim,K.metal,x+k*.414,y,.309,.062,1.951);
   pane(rim,K.metal,x,y+1.424,.329,2.44,.068);
   relief(rim,K.stone,x,y-.159,2.729,.102,.412,.225)
  }
 }
 relief(rim,K.stone,u,h-.292,6.857,.278,.541);
 pane(0x814b37,K.frame,u,3.065,1.604,6.72,.308);
 for(let i=1;i<openings.length;i+=2){
  const x=openings[i]-bay/2;
  if(Math.abs(x-u)<3.8)continue;
  relief(0x914c37,K.brick,x,.484,.324,h-.617,.216);
  relief(rim,K.stone,x,2.859,.513,.154,.283)
 }
}
