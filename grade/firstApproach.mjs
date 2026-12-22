// BLD-02 · From the east return of 马锦明大楼 to 一教, in site metres.
// Fixed furniture and parking bays only, matching the rest of the campus.
import {SX,SZ,DX,DZ} from './survey.mjs';
import {siteTools} from './siteTools.mjs';
import {lamp,stripe} from './lanes.mjs';
import {firstHallPlan} from './firstHallPlan.mjs';

const {axis:X,south:F,west:W,east:E,lane}=firstHallPlan;
const outer=SX(-154),stone=0xbeb9ab,grey=0x948f83,ink=0x454c4e;
const both=[-1,1];
export function firstApproach(api,plan){
 const s=siteTools(api,plan,'一教'),{group}=s;
 group('门前石铺地与弧形花池');
 apron(s);
 group('非机动车停放区与分类回收点');
 stands(s);
 group('校道树列与灯旗');
 avenue(s,api);
 group('主楼东侧门与石墩');
 sideEntry(s);
 group('主楼北侧树池与人行道');
 court(s,api);
 group('丁字路口标线',false);
 turn(s)
}

function apron(s){
 const {flat,box,pad,K,post,block}=s;
 const w=E-W,mid=(W+E)/2,edge=lane-4.164;
 flat(0xb3aa9a,K.pave,mid,.032,(F+edge)/2,w+.06,edge-F);
 pad(W,F,E,lane-3.62);
 // Bridge the old grass margin on either end to the western path and east walk.
 flat(0xbcb5a7,K.pave,W-2.15,.03,F+2.92,4.274,5.86);
 pad(W-4.32,F,W+.52,F+6.32);
 const z=F+4.235;
 // The two planter rims are concentric. A stepped edging leaves room to turn
 // under the canopy from either side, as in the last two seconds of the clip.
 for(const d of both){
  const x=X+5.846*d;
  post(0xaf9874,K.stone,x,.031,z,1.13,.44,24);
  post(0xd3bb91,K.stone,x,.462,z,1.163,.117,24);
  post(0xc3ac86,K.stone,x,.569,z,.929,.126,24);
  post(0x56493a,K.plain,x,.689,z,.798,.018,24);
  shrubs(s,x,z,d);
  // Two overlapping spans leave the rounded corners walkable.
  block(x,z,2.244,1.32,.312);block(x,z,1.35,2.237);
  const u=X+d*4.486;
  flat(0x9b8a75,K.stone,u,.048,F+2.59,.15,3.73)
 }
 box(0x998e7d,K.stone,X,-.149,F+4.454,8.84,.21,.069);
 flat(0xad9d89,K.stone,X,.048,F+4.852,8.94,.714)
}

// Low evergreen shoots above the stone rim. The spiral and paired leaves use
// a local phase, so the avenue and the rest of the campus keep their seeds.
function shrubs({quad,rod,K},x,z,phase){
 const colors=[0x526039,0x738040,0x64703c,0x939053,0x516640];
 for(let i=0;i<48;i++){
  const a=i*2.39996+phase,r=Math.sqrt((i+.5)/48),h=.193+.32*(1-r*r)+.106*Math.sin(6.3*a);
  const p=t=>[x+Math.cos(a)*r*(.47+.262*t),.693+h*t,z+Math.sin(a)*r*(.47+.262*t)];
  rod(0x785637,K.wood,p(0),p(1),.013,.005,4);
  for(let j=0;j<9;j++){
   const q=p(.153+.105*j),b=a+j*2.39,c=Math.cos(b),d=Math.sin(b);
   const point=(u,v,y)=>[q[0]+c*u-d*v,q[1]+y,q[2]+d*u+c*v];
   const v=.027+.011*Math.sin(a-j),t=.052+.033*Math.cos(3*b);
   quad(colors[(i*3+j)%5],K.plain,q,point(.061,v,.058),point(.136,0,t),point(.072,-v,.033))
  }
 }
}

function wheelRack(s,x,z,count){
 const {box,rod,K,block}=s,len=count*.604;
 for(const d of both)box(ink,K.metal,x,.039,z+d*.19,len+.132,.056,.055);
 for(let i=0;i<count;i++){
  const u=x+(i-(count-1)*.5)*.604;
  for(const d of both){
   rod(0x989f9d,K.metal,[u+d*.088,.07,z-.19],[u+d*.088,.397,z+.045],.022,.022,5);
   rod(0x899190,K.metal,[u+d*.088,.397,z+.045],[u+d*.088,.07,z+.19],.021,.021,5)
  }
  box(0xa5aaa9,K.metal,u,.377,z+.041,.202,.038,.051)
 }
 block(x,z,len+.07,.47,.198)
}

function stands(s){
 const {box,flat,sign,block,K}=s;
 for(const d of both){
  for(const [offset,n] of [[11,9],[23.4,10],[34.72,9],[41.73,6]]){
   const x=X+d*offset,z=F+2.35,w=n*.604+.41;
   wheelRack(s,x,z,n);
   flat(0xe3dfcf,K.plain,x,.045,z+1.682,w,.063);
   for(const b of both)flat(0xded9cd,K.plain,x+b*w*.5,.044,z+.682,.064,2.04)
  }
 }
 // Four bins under a shallow metal canopy. The sign faces the street.
 const x=X+17.42,z=F+2.58;
 box(0x364943,K.metal,x,.051,z-.41,2.59,2.16,.161);
 box(0xbac3b0,K.plain,x,1.185,z-.309,2.32,.808,.056);
 box(0x428064,K.frame,x,1.707,z-.248,2.32,.31,.082);
 sign('垃圾分类',x,1.862,z-.196,1.016,.227,'s');
 box(0x38443e,K.metal,x,2.16,z+.08,2.87,.104,1.274);
 for(const d of both)box(0x485b50,K.metal,x+1.276*d,.039,z+.422,.074,2.159,.085);
 const labels=['可回收物','厨余垃圾','其他垃圾','有害垃圾'];
 for(const [i,c] of [0x33618b,0x338363,0x494d50,0xab3743].entries()){
  const a=x+(i-1.5)*.584;
  box(c,K.plain,a,.124,z+.174,.524,.873,.558);
  box(c,K.frame,a,.978,z+.17,.553,.093,.608);
  box(0x1e2523,K.frame,a,.847,z+.46,.301,.067,.018);
  sign(labels[i],a,.63,z+.472,.434,.127,'s','#f6f3eb')
 }
 block(x,z+.079,2.644,1.085,.244)
}

function avenue(s,api){
 const {tree,box,sign,K}=s;
 // Platanus trunks are whitewashed by treeForm. Keep the axis open even at
 // summer crown radius. The near trees flank the viewer, not the doorway.
 for(const d of both){
  for(const [u,h,r] of [[9.63,14.8,3.04],[19.62,14.41,3.67],[30.12,16.31,3.79],[42.05,14.92,3.62]]){
   const x=X+u*d,z=lane-5.565+.21*d;
   tree(x,z,h+(d>0?.92:0),r,6);
   pit(s,x,z,.032)
  }
  for(const offset of [15.62,36.2]){
   const x=X+offset*d,z=lane-5.129;
   lamp(s,x,z,0,1.362,6.15);
   api.info.push([DX(x),6.124,DZ(z+1.36),1.045]);
   for(const y of [2.675,4.965])box(0xa5a7a4,K.metal,x,y,z,1.638,.043,.061);
   for(const b of both){
    const a=x+b*.422;
    box(0xa8362f,K.fabric,a,2.709,z,.654,2.24,.034);
    box(0xdb9d72,K.plain,a,2.866,z+.023,.646,.043,.012);
    box(0xe5b484,K.plain,a,4.713,z+.024,.643,.027,.012);
    for(const [i,ch] of [...(b===1?'育天下之英才':'解民生之多艰')].entries())
     sign(ch,a,4.43-i*.258,z+.043,.211,.214,'s','#f8e6cb','serif')
   }
  }
 }
}

function pit(s,x,z,y){
 const {box,flat,K}=s;
 flat(0x5a5143,K.plain,x,y+.012,z,1.22,1.27);
 for(const d of both){
  box(grey,K.stone,x,y,z+d*.641,1.346,.042,.078);
  box(grey,K.stone,x+d*.633,y,z,.072,.042,1.211)
 }
}

function sideEntry(s){
 const {box,flat,K,post,block,pad}=s;
 const end=SZ(311),pitch=(SZ(347)-end)/11,z=end+pitch*1.5;
 // The main hall wing is already modeled. Tie the door and grille spacing
 // to its eleven original bays rather than creating a second elevation.
 box(0xbab8b0,K.stone,outer+.079,-.223,end+8.21,.197,1.052,16.412);
 box(0x9b9d95,K.stone,outer+.136,.802,end+8.21,.223,.126,16.487);
 for(let i=0;i<5;i++){
  if(i===1)continue;
  const u=end+pitch*(i+.5);
  // Flat painted bars avoid specular slivers when viewed almost edge-on.
  for(let j=-4;j<=4;j++){
   const x=outer+.213,v=u+j*.186;
   s.quad(0x656967,K.plain,[x,1.067,v+.021],[x,1.067,v-.021],
    [x,3.131,v-.021],[x,3.131,v+.021])
  }
  for(const y of [1.133,2.86])box(ink,K.metal,outer+.222,y,u,.025,.045,1.825);
  box(0xccc9bf,K.metal,outer+.39,.971,u+.324,.338,.582,.799);
  for(let k=0;k<6;k++)box(0x797a72,K.metal,outer+.567,1.042+k*.081,u+.317,.019,.042,.652);
  for(const y of [5.71,9.52,13.31])box(0x8c8379,K.frame,outer+.207,y,u,.041,.056,1.697)
 }
 flat(0xa7a294,K.pave,outer+1.18,.032,end+8.41,2.512,16.84);
 pad(outer,end-.51,outer+2.69,end+17);
 box(0x766c5d,K.frame,outer+.092,.689,z,.193,2.985,1.955);
 box(0x414b4f,K.glass,outer+.209,.829,z,.091,2.662,1.686);
 box(0xb2a58d,K.metal,outer+.273,.818,z,.047,2.671,.061);
 box(stone,K.stone,outer+.744,3.77,z,1.582,.176,2.622);
 for(const d of both){
  box(0xc4bdae,K.stone,outer+.44,.041,z+d*1.18,.862,1.12,.142);
  post(0xf5f0dc,K.light,outer+.319,3.239,z+d*1.166,.111,.184,10)
 }
 box(stone,K.stone,outer+.459,.019,z,.931,.709,2.35);
 for(let i=0;i<5;i++)box(0xb9b5ab,K.stone,outer+1.045+i*.302,.02,z,.305,.59-i*.118,2.109);
 block(outer+1.217,z,2.45,2.37,.27);
 // Drum-shaped stone vehicle stops. The middle of the lane is for walkers.
 for(const u of [-2.797,1.911]){
  const x=X+u,v=z+2.32;
  post(0xc8c7be,K.stone,x,-.122,v,.184,.092,12,.227);
  post(stone,K.stone,x,-.031,v,.227,.439,12,.205);
  post(grey,K.stone,x,.407,v,.184,.029,12);
  post(0xd8d6cd,K.stone,x,.436,v,.197,.111,12,.158);
  block(x,v,.442,.442,.364)
 }
 wheelRack(s,outer+.887,end+1.025,2);
 for(const v of [z+5.5,z+6.66]){
  box(0x82888b,K.metal,outer+.688,.049,v,.091,.568,.061);
  box(0x82888b,K.metal,outer+1.401,.049,v,.091,.568,.061);
  box(0x90989a,K.metal,outer+1.045,.586,v,.799,.066,.076);
  block(outer+1.045,v,.8,.1,.126)
 }
}

function court(s,api){
 const {flat,pad,box,block,tree,K}=s;
 const w=X-3.674,e=X+3.661,n=lane+4.097;
 // The junction separates the stone forecourt from the paved main-hall yard.
 // Match existing kerbs and leave the surveyed east–west service road open.
 function pave(l,a,r,b,y=.026){
  flat(0x998e81,K.pave,(l+r)/2,y,(a+b)/2,r-l,b-a);pad(l,a,r,b)
 }
 pave(W,n,w,318.81);
 pave(W,326.65,w,335.62);
 pave(e,n,X+15.77,336.18);
 pave(e,336.18,X+10.07,352.27);
 // Light granite lips and low beds on the left of the northbound walk.
 for(const [x,z,width,depth] of [
  [X-16.41,315.33,10.71,2.71],[X-31.22,315.33,10.58,2.71],
  [X-26.24,331.3,12.64,3.73],[X+10.3,322.76,5.34,12.95],
  [X+7.47,342.58,3.62,10.19]
 ]){
  box(0xb4b1a7,K.stone,x,.017,z,width,.256,depth);
  box(0xd1cec3,K.stone,x,.261,z,width+.11,.098,depth+.11);
  box(0x797d53,K.grass,x,.347,z,width-.374,.047,depth-.38);
  block(x,z,width+.099,depth+.099,.22)
 }
 // Use the existing row, keeping other planting and its random sequence intact.
 for(const p of api.plants){
  const x=SX(p[0]),z=SZ(p[1]);
  if(x<W-1||x>E||Math.abs(z-SZ(292))>.03)continue;
  if(Math.abs(x-X)<23){
   p[2]=13.61+.6*Math.cos(x);p[3]=2.92;p[4]=6
  }
  block(x,z,.441,.441,.15)
 }
 for(const [dx,z,h,r] of [[-7.12,313.957,15.42,2.34],[6.85,313.944,14.98,2.36],
   [-8.39,330.721,15.76,3.35],[5.38,340.271,15.5,3.02],[-37.07,332.16,12.156,3.77]]){
  tree(X+dx,z,h,r,6);pit(s,X+dx,z,.026)
 }
 for(const [dx,z,h] of [[8.917,318.76,6.84],[11.652,325.27,7.78],[7.59,344.44,8.27]]){
  tree(X+dx,z,h,h*.322,4)
 }
 // Bay ends and the shallow drainage grate seen on the approach.
 for(let j=0;j<6;j++)flat(0xe3dfd2,K.plain,w-2.843-j*2.669,.044,332.574,.072,5.474);
 flat(0xe3dfd2,K.plain,w-9.513,.045,329.858,13.42,.075);
 flat(0x202223,K.plain,X,-.111,349.51,.887,.496);
 for(let j=-5;j<=5;j++)flat(0x53544d,K.plain,X+j*.08,-.104,349.51,.031,.484);
 flat(0x63625f,K.plain,X,-.104,349.51,.878,.043)
}

function turn(s){
 // Faded two-way arrow on the existing asphalt. The arrowheads point along
 // the teaching lane, not across the pavement toward the building entrance.
 const paint=0xc2c1b3,y=-.098,z=lane+5.886;
 stripe(s,X,z+2.13,X,z,.139,y,paint);
 for(const d of both){
  stripe(s,X,z,X+.614*d,z-.42,.146,y+.002,paint);
  const a=[X+d*.464,y+.005,z-.704],b=[X+d*1.146,y+.005,z-.684],c=[X+d*.727,y+.005,z-.159];
  s.quad(paint,s.K.plain,a,d>0?c:b,d>0?b:c)
 }
}
