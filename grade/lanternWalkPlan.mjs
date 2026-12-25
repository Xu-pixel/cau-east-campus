// Site metres. Building corners use the survey. The bends and canopy spans
// between the two lanes are estimates fitted to the walking footage.
import {SX,SZ} from './survey.mjs';
import {followWalk,walkLook} from './marketPlan.mjs';
export const oldHouses=[[-319,7],[-284,6],[-245,5]].map(([u,no])=>({
 no,l:SX(u),r:SX(u+24),axis:SX(u+12),n:SZ(116),s:SZ(127)
}));
export const club={x:oldHouses[1].axis-4.48,z:143.12};
export const courtSign={x:-364.92,z:370.26};
export const bentWalk={x:-323.91,z:397.92,r:10.34,a:1.30,b:3.28};
export function arcPoint(t,offset=0){
 const {x,z,r,a,b}=bentWalk,u=a+(b-a)*t;
 return [x+(r+offset)*Math.cos(u),z+(r+offset)*Math.sin(u)]
}
export const eastPath=[[-300.08,415.69],[-309.63,414.55],[-312.13,405.61],arcPoint(0)];
export const westPath=[arcPoint(1),[-333.16,389.81],[-342.91,392.56],[-343,386.31]];
export const forkPath=[atBend(eastPath,.75),[-318.27,403.72],[-307.87,396.44],[-311.55,385.77]];
export const fencePath=[forkPath[0],[-316.86,414.33],[-326.97,414.18],[-337.37,414.42]];
// Two short connections through the lawn. They meet the existing trellis
// at opposite ends, so a longer walk need not turn around on a narrow path.
export const gardenIn=[[-299.91,373.28],[-321.6,374.19],[-320.63,336.6],[-338.44,343.39]];
export const gardenOut=[[-338.22,361.53],[-331.26,375.34],[-314.56,365.32],[-311.66,380.37]];
export function atBend([a,b,c,d],t){
 const v=1-t;
 return [0,1].map(k=>a[k]*v**3+3*b[k]*t*v*v+3*c[k]*v*t*t+d[k]*t**3)
}
const sample=(path,n)=>Array.from({length:n},(_,i)=>atBend(path,(i+1)/n));
const arch=Array.from({length:17},(_,i)=>arcPoint(i/16));
const gate=[-296.37,412.45],approach=[gate,eastPath[0],...sample(eastPath,8)];
const pastArc=[...arch.slice(1),...sample(westPath,6),[-343,383.12],[-343,382.15]];
const straight=[[-342.71,379.17],[-341.38,375.15],[-339.36,370.58],[-338.39,366.19],[-338.3,359.68]];
const intoGarden=[...pastArc,...straight,[-338.3,349.23],[-338.21,346.62],[-338.86,344.12],[-340.68,343.64],[-345.4,343.41]];
const toCollege=[[-339.34,361.75],[-342.98,362.99],[-348.89,362.9],[-353.7,362.68],[-359.46,361.36]];
const card=[-358.53,371.2],clubEye=[club.x-.12,149.16],clinic=[-356.9,193.8];
const toClub=[[-359.42,330.1],[-354.28,324.84],[-353.34,307.7],[-353.38,264.7],
 [-356.92,243],clinic,[-356.95,151.84],[-353.63,147.52],[-327.11,147.52],[-303.46,147.55],clubEye];
const side=[-299.28,146.96],axis=oldHouses[1].axis;
const toLane=[[-288.83,147.54],[-268.06,147.54],[-242.43,147.54],[-224.44,147.54],[-218.46,143.56],[-218.46,125.51]];
const gateway=[[-296.37,389.61],[-296.37,414.09],[-296.37,417.6],[-296.37,421.54],[-296.37,425.92],[-296.37,433.39]];
const atTrack=[139.57,251.11],pastGym=[atTrack,[80.53,251.11],[21.93,251.11],[-21.82,251.11],
 [-50.38,251.11],[-53.74,249.9],[-54.99,246.63],[-54.99,211.83],[-58.37,207.57],
 [-101.48,207.57],[-167.58,207.57],[-214.66,207.57],[-218.35,211.86],
 [-218.35,248.48],[-218.35,303.82],[-222.43,307.74],[-251.64,307.74],[-292.28,307.74],
 [-296.37,312.26],[-296.37,347.53],...gateway.slice(0,2)];
const throughGarden=[[-300.79,412.27],[-302.5,410.97],[-302.5,388.83],[-302.55,383.08],
 [-300.89,374.57],gardenIn[0],...sample(gardenIn,16),
 [-338.54,345.59],[-338.3,349.23],[-338.3,359.56],gardenOut[0],...sample(gardenOut,12),
 [-311.55,383.08],forkPath.at(-1),...sample(forkPath.slice().reverse(),12),
 ...approach.slice(-2),...pastArc.slice(0,-1),[-351.58,383.14],[-352.49,371.46],card,
 [-359.38,367.46],toCollege.at(-1)];
const backToGym=[...toLane.slice(0,4),[-218.35,147.52],[-214.95,148.55],[-202.22,148.55],[-202.22,144.48],
 [-153.64,144.48],[-100.19,144.48],[-98.66,146.34],[-98.66,169.13],[-96.95,170.24],
 [-62.32,170.24],[-55.05,170.24]];
export const nightCircuit=[...pastGym,...throughGarden,...toClub,...backToGym];
const lines=[
 [arch[0],...pastArc,...straight,...toCollege,[-363.05,361.36]],
 [gate,...approach.slice(1),...intoGarden],
 [[-338.3,345.76],[-338.3,349.23],[-338.3,359.48],...straight.slice(0,-1).reverse(),[-343,382.15],...pastArc.slice(0,-1).reverse(),arch[0],...approach.slice(0,-1).reverse()],
 [card,[-359.38,367.46],toCollege.at(-1),[-363.05,361.36]],
 [clubEye,[club.x,145.19]],
 [side,[-294.3,146.91],[axis,146.21],[axis,143.13]],
 [toCollege.at(-1),...toClub],
 [[-309.29,147.53],[-300.5,147.54],[-293.41,147.54],...toLane],
 [forkPath.at(-1),...sample(forkPath.slice().reverse(),9),...approach.slice(0,-3).reverse()],
 [arch[10],...arch.slice(11),...sample(westPath,6),[-343,383.12],[-351.58,383.14],[-352.49,371.46],card],
 gateway,nightCircuit,
 [...pastGym.slice(13),...gateway.slice(2)],
 [clubEye,...backToGym],
 backToGym.slice(-3)
];
const view=(i,name,[x,z],h,fov=64)=>[name,null,[lines[i][0][0],1.67,lines[i][0][1],x,h,z,fov]];
export const lanternViews=[
 view(0,'竹影弯廊 · 走向经管院',arcPoint(.31,.23),1.63,70),
 view(1,'老校门 · 灯下入园',[-296.45,425.69],3.06,68),
 view(2,'藤架 · 穿过两段花廊',[-338.39,356.85],1.92,66),
 view(3,'经管院 · 院徽与灯牌',[courtSign.x,370.54],1.73,68),
 view(4,'校友之家 · 六号楼',[club.x,club.z],1.39,62),
 view(5,'六号楼前 · 回家的路',[club.x+.88,club.z],1.53,64),
 view(6,'从经管院到校友之家',[-367.1,361.36],3.9,72),
 view(7,'老图书馆后街',[-289.17,143.54],2.39,64),
 view(8,'竹林岔路',[-310.89,398.81],1.57,66),
 view(9,'廊下长凳',arcPoint(.89,.61),1.73,69),
 view(10,'白杨道 · 走过老校门',[-296.37,425.69],3.13,46),
 view(11,'冬夜长线 · 从操场出发',[139.1,141.83],7.97,56),
 view(12,'马锦明大楼北侧',[ -223.31,335.61],9.87,62),
 view(13,'六号楼到体育馆',[-270.94,146.82],2.843,61),
 view(14,'学源步道 · 体育馆夜景',[-34.83,177.08],5.46,64)
];
export const lanternTargets=lines.map(line=>line.at(-1));
export const lanternCourse=(nav,p,goal)=>followWalk(lines,nav,p,goal);
export const lanternPins=[
 ['竹影弯廊',arcPoint(.47,1.17),arcPoint(.39)],
 ['校友之家',[club.x,club.z],[club.x,145.19]],
 ['主楼西侧花架',[-339.88,354.4],[-338.3,354.4]]
];
export const lanternForecourts=lanternPins.map(([name],i)=>{
 const [x,y,z,u,v,w]=lanternViews[[0,4,2][i]][2];
 return [name,[x,z,Math.atan2(v-y,Math.hypot(u-x,w-z))]]
});
export function lanternTitle(x,z){
 if(x> -345&&x< -299&&z>387&&z<413)return x< -317&&z>393?'竹影弯廊':'主楼西侧花园';
 if(x> -302&&x< -283&&z>139&&z<151.6)return '校友之家 · 六号楼'
}
export function lanternGaze(path,p){
 if(!path.length)return;
 const [x,z]=p,dist=([u,v])=>Math.hypot(x-u,z-v);
 const {yaw,glance,fade}=walkLook(path,p,z>385&&x< -300?3.74:5.26);
 const end=path.at(-1),near=([a,b])=>Math.hypot(end[0]-a,end[1]-b)<.15;
 const pass=(a,b,e,w)=>{
  const d=Math.atan2(a-x,z-b)-yaw;
  return glance(a,b,e,w*Math.min(1,Math.max(0,(Math.cos(d)+.62)/.72)))
 };
 if(x> -51&&z>243&&z<259){
  if(x>89)return pass(99.11,151.75,.09,.69*fade(x,92,174,38));
  if(x> -10)return pass(28,225,.189,.79*fade(x,-9,82,28));
  return pass(-20.81,243.273,.06,.616*fade(x,-44,3,17))
 }
 if(x> -230&&x< -204&&z>253&&z<310)return pass(-223.31,335.61,.19,.81*fade(z,253,312,14));
 if(x< -224&&x> -309&&z>300&&z<316){
  if(x> -261)return pass(-223.31,335.61,.194,.67*fade(x,-260,-217,16));
  return pass(-296.37,294.42,.187,.76*fade(x,-304,-265,11))
 }
 if(x> -300&&x< -292&&z>373&&z<425.69)return pass(-296.37,425.69,.116,.96*fade(z,373,425.69,8));
 if(x> -217&&x< -113&&z>139&&z<151)return pass(-154.11,138.19,.128,.58*fade(x,-193,-111,21));
 if(x> -93&&x< -53&&z>159&&z<181)return pass(-22,181.36,.14,.95*fade(x,-91,-39,13));
 if(z>386&&x< -300){
  if(z>=410&&x> -307&&near(gate))return glance(-296.58,425.66,.175,fade(x,-307,-289,4));
  return [yaw,.018]
 }
 if(x< -350&&z>349&&z<379){
  if(near(card))return glance(courtSign.x,courtSign.z,.012,fade(z,355,388,10));
  if(near(toCollege.at(-1))||near([-363.05,361.36]))return glance(-367.6,361.36,.212,fade(z,347,375,10));
  return pass(-366.1,361.36,.192,.95*fade(z,350,372,8))
 }
 if(x< -345&&z<226&&z>133){
  if(z>177)return pass(-350.52,202.52,.155,.65*fade(z,178,221,13));
  return pass(SX(-343),141.52,.305,.84*fade(z,134,167,11))
 }
 if(x> -314&&x< -277&&z<153&&z>140){
  if(near([axis,143.13]))return glance(axis,141.43,.22,fade(x,-299,-280,6));
  if(near(clubEye)||near([club.x,145.19]))return glance(club.x,club.z,-.10,Math.min(1,Math.max(0,(15-dist(clubEye))/8)));
  return pass(club.x,club.z,-.06,.92*fade(x,-309,-285,8))
 }
 return [yaw,.049]
}

// Match the garden geometry on the small map without turning a drawing
// into another, wider route mask. Offset the ochre line over the seats.
export function drawLanternWalk(g){
 g.save();g.lineCap='round';g.lineJoin='round';
 const stroke=(fn,w,c)=>{
  g.lineWidth=w;g.strokeStyle=c;g.beginPath();
  for(let i=0;i<=26;i++)g.lineTo(...fn(i/26));
  g.stroke()
 };
 for(const path of [eastPath,westPath,forkPath,fencePath,gardenIn,gardenOut])stroke(t=>atBend(path,t),1.73,'#f9f7ee');
 stroke(t=>arcPoint(t),2.12,'#fbf8ed');
 stroke(t=>arcPoint(t,1.21),.7,'#bf8c4c');
 stroke(t=>atBend([[-343,382.15],[-342.6,372.49],[-336.5,370.18],[-338.3,359.71]],t),1.92,'#f9f7ee');
 g.fillStyle='#c49b62';g.fillRect(-339.92,349.02,3.24,10.74);
 g.fillStyle='#967957';g.fillRect(club.x-3.08,club.z-.336,6.16,.672);
 g.restore()
}

export function alumniHeight(x,z){
 if(z<141||z>144)return;
 for(const b of oldHouses){
  const u=x-b.axis,t=z-b.s;
  if(Math.abs(u)<=1.569&&t>=0&&t<2.175)return t<=1.86?.197:.109;
  if(b.no===6&&u>=1.46&&u<=5.88&&t>=.487&&t<=1.844)return .197-.174*(u-1.46)/4.42
 }
}
