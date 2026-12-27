import {TAU,sub,unit,cross,coat} from './rideMesh.mjs';

// 车头朝 -Z。驾驶位在左侧，所有点与车体合批，不添加骨骼或独立材质。
export function addDriver(shape,compact){
 const {quad,ell,extrude}=shape,{sin,cos}=Math,x=-.36;
 const coatBlue=0x173957,pine=0x0a605b,yoke=0x247672,cloth=0x23344a;
 const skin=0xc38b66,hair=0x302824,sole=0x19232c,cap=0xf4e8c7;
 const tape=coat(0xe9ecaa,.68),rim=0x17242c;

 // 连接相邻截面，鼻翼、鬓角等只有少量局部色差。
 function join(a,b,tint){
  for(let i=0;i<a.length;i++){
   const j=(i+1)%a.length;
   quad(typeof tint==='function'?tint(i):tint,a[i],b[i],b[j],a[j])
  }
 }
 function close(face,c){
  for(let i=1;i<face.length-1;i++)quad(c,face[0],face[i+1],face[i])
 }
 // 坐垫顶面 0.9465 m，靠背前缘 -0.8775 m。躯干自腰向前倾，
 // 肩胛处一道连续反光条。截面正前方保留一片平面给帽檐和面部。
 const n=compact?6:8;
 let row;
 function section(y,z,rx,rz,c){
  const next=Array.from({length:n},(_,i)=>{
   const t=(i-.5)*TAU/n;
   return [x+rx*sin(t),y,z-rz*cos(t)/cos(Math.PI/n)]
  });
  if(row)join(row,next,c);
  row=next
 }
 section(.944,-.998,.169,.103);
 section(1.047,-.994,.177,.109,cloth);
 section(1.137,-.999,.163,.106,coatBlue);
 section(1.354,-1.014,.199,.118,pine);
 section(1.39,-1.019,.205,.119,tape);
 section(1.463,-1.026,.218,.11,yoke);
 section(1.513,-1.04,.145,.085,coatBlue);
 section(1.534,-1.048,.083,.071,coatBlue);
 section(1.585,-1.065,.058,.053,skin);
 section(1.61,-1.094,.073,.086,skin);
 section(1.671,-1.075,.092,.111,i=>i>=2&&i<=n-2?hair:skin);
 section(1.748,-1.069,.095,.111,i=>i>=2&&i<=n-2?hair:skin);
 section(1.767,-1.067,.105,.117,cap);
 section(1.82,-1.061,.09,.097,cap);
 section(1.843,-1.061,.056,.056,cap);
 close(row,cap);

 // 轻微下弯的鸭舌帽。前端包边比帽顶暗，逆光下也能读出轮廓。
 const bill=[[-.089,1.757,-1.113],[-.076,1.741,-1.232],[-.047,1.742,-1.267],
  [.047,1.742,-1.267],[.076,1.741,-1.232],[.089,1.757,-1.113]];
 const brim=bill.map(([u,y,z])=>[x+u,y,z]);
 close(brim,cap);
 const under=brim.map(([u,y,z])=>[u,y-.009,z]);
 for(let i=0;i<5;i++)quad(0xb7ac91,brim[i],brim[i+1],under[i+1],under[i]);
 if(!compact)close(under.reverse(),0xad9f80);

 // 帽檐下留少量深色短线。鼻尖的三个面嵌入脸部，侧面也有轮廓。
 const tip=[x,1.668,-1.204],root=[x,1.706,-1.181];
 const left=[x-.017,1.657,-1.181],right=[x+.017,1.657,-1.181];
 quad(skin,root,tip,left);
 quad(skin,root,right,tip);
 quad(0xb97e5d,tip,right,left);
 quad(0x884f43,[x-.016,1.64,-1.185],[x+.016,1.64,-1.185],
  [x+.011,1.636,-1.185],[x-.011,1.636,-1.185]);
 for(const d of [-1,1]){
  const eye=x+d*.027;
  quad(hair,[eye-.007,1.704,-1.186],[eye+.007,1.704,-1.186],
   [eye+.005,1.697,-1.186],[eye-.005,1.697,-1.186]);
  if(!compact)ell(skin,x+d*.088,1.675,-1.076,.015,.026,.017,4,2)
 }

 // 方向盘下缘避开膝部。轮毂包住原转向柱端点，轮圈沿斜面生成。
 const hub=[x,1.245,-1.246],R=.167;
 const at=(a,r=R,d=0)=>[x+r*cos(a),hub[1]+.8*r*sin(a)+.6*d,hub[2]-.6*r*sin(a)+.8*d];
 const count=compact?8:12;
 const wheel=Array.from({length:count},(_,i)=>{
  const a=i*TAU/count;
  return [at(a,R+.014),at(a,R-.008,.014),at(a,R-.008,-.014)]
 });
 for(let i=0;i<count;i++)join(wheel[i],wheel[(i+1)%count],rim);
 ell(rim,x,1.226,-1.245,.054,.053,.043,compact?4:6,2);
 for(const a of [0,Math.PI,Math.PI*1.5])
  quad(rim,at(a-.08),at(a+.08),at(a+.48,.031),at(a-.48,.031));

 // 在肘、膝处取前后肢段的角平分面，转折处连续，不用相交的圆柱拼接。
 function limb(points){
  const sides=compact?4:6;
  let last;
  for(let j=0;j<points.length;j++){
   const [p,r,color]=points[j];
   const a=j?unit(sub(p,points[j-1][0])):null;
   const b=j+1<points.length?unit(sub(points[j+1][0],p)):null;
   const tangent=a&&b?unit(a.map((v,i)=>v+b[i])):a||b;
   const front=unit(cross(tangent,[1,0,0])),right=cross(front,tangent);
   const ring=Array.from({length:sides},(_,i)=>{
    const t=TAU*i/sides;
    return p.map((v,k)=>v+r*(cos(t)*front[k]+sin(t)*right[k]))
   });
   if(last)join(last,ring,color);
   else close(ring.slice().reverse(),points[1][2]);
   last=ring
  }
  close(last,points.at(-1)[2])
 }
 for(const side of [-1,1]){
  const hand=at(side===1?Math.PI/6:Math.PI*5/6);
  const u=t=>x+side*t;
  limb([
   [[u(.153),1.456,-1.025],.056],
   [[u(.208),1.415,-1.019],.075,yoke],
   [[u(.244),1.197,-1.005],.061,pine],
   [[u(.173),1.284,-1.226],.047,pine],
   [[u(.161),1.295,-1.257],.038,coatBlue],
   [hand,.042,skin],
   [[hand[0]-.004*side,hand[1]+.009,hand[2]-.036],.025,skin]
  ]);
  const z=side===1?-1.314:-1.288;
  limb([
   [[u(.086),1.018,-.981],.069],
   [[u(.116),1.024,-1.146],.078,cloth],
   [[u(.143),1.004,z],.074,cloth],
   [[u(.13),.668,z+.054],.048,cloth]
  ]);
  // 鞋底贴在车内地板上，右脚稍向前。
  extrude(sole,[u(.13),.616,z+.054],[0,0,-1],[0,1,0],
   [[-.058,0],[.15,0],[.143,.056],[.027,.102],[-.048,.091]],.111)
 }
}
