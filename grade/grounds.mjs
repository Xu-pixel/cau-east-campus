// 校园平面。用《现状图》的 0–150 m 比例尺（约 224 px）手描道路中心线，
// 主要转折以教学楼、工学院、北门、运动场和主楼为控制点，对齐局部模型。
// X 向东，Z 向南。景观总图补花园和广场支路。宽度、楼高及小路为估计。
import {metric,SX,SZ,DX,DZ,localZ,ZAt,localPoint} from './survey.mjs';
import {plan3} from './residence.mjs';
import {minzhu,parkingAprons} from './southeastPlan.mjs';
import {waterEntrance} from './gateWalkPlan.mjs';
import {teaching} from './teaching.mjs';
import {firstHallPlan,firstDoor} from './firstHallPlan.mjs';
import {secondHallPlan as second,secondDoor} from './secondHallPlan.mjs';
import {facultyPins,foodX,foodPorch} from './facultyPlan.mjs';
import {annex} from './diningAnnex.mjs';
import {diningPins,diningHall,dormDoor} from './diningPlan.mjs';
import {academicStops} from './westAcademicPlan.mjs';
import {libraryPlots} from './westLibrary.mjs';
import {drawFacades} from './facadeGrammar.mjs';
import {westCourt,westLab,westHousing,westLabPaths} from './westFrontage.mjs';
import {sciencePlots} from './westScience.mjs';
import {marketPins,stalls,workshop,waterWing,waterHall} from './marketPlan.mjs';
export function grounds(api){
 const {group,face,flat,box,block,post,sign,tree,K,R}=api;
 const {city,stone,frame,plain,grass,pave,road,glass,hedge}=K;
 const ways=[],pads=[],buildings=[],pins=[],parks=[],courts=[],gates=[];
 const way=(kind,width,...points)=>ways.push({kind,width,points});
 const rd=(width,...points)=>way('road',width,...points);
 const walk=(width,...points)=>way('walk',width,...points);
 const pad=(x,z,r,b,kind='pave')=>pads.push([x,z,r,b,kind]);
 const pin=(s,x,z,a,b,l=0)=>pins.push([s,x,z,a,b,l]);
 const center=[[200,811],[228,785],[626,752],[815,734],[915,716],[957,820],[1058,937],[1155,1078],[1274,1234],[1484,1457],[1484,1583],[1280,1583],[1291,1791],[242,1816]].map(p=>localPoint(...p));
 const upper=[[377,154],[629,52],[678,168],[836,497],[912,670],[627,712],[595,583],[486,324],[476,324]].map(p=>localPoint(...p));
 const river=[[754,31],[825,218],[938,503],[993,654],[1035,773],[1138,920],[1225,1038],[1330,1170],[1465,1312],[1520,1360]].map(p=>localPoint(...p));
 const plan={engineering:api.engineeringFootprint,ways,pads,buildings,pins,parks,courts,gates,center,upper,river};
 // 既有近景铺装的通行范围。车库、楼体、花坛与树干仍单独检测碰撞。
 pad(-43,-133,59,43);pad(-44,-146,-17.7,-133);pad(-17.7,-135.9,60,-133);
 pad(-2,-145.3,58,-135.9);pad(-44,-166,55,-145.3);
 pad(-150,-130,-58,-6);pad(-151,-170,-58,-129);pad(59,-60.45,172,41);
 pad(-43,51,206,231);pad(89,36,203,52);pad(-94,-273,-64,-253);
 // 门前通路、校外人行道。主路到水院北侧折向西北，走 41、42 号楼之间。
 rd(11,[-50.5,428],[-50.5,-139]); rd(7.4,[-50.5,-139],[-50.5,-191],[-54,-197],[-69,-200],[-78.5,-213],[-78.5,-266]);
 rd(10,[-78.5,-266],[-78.5,-310]);
 rd(9,[-475,-201],[-334,-201],[-213,-196],[-81,-196],[-69,-200]);
 rd(6,[-78.5,-210],[-66,-204],[-17,-204],[-10,-201],[-10,-174]);
 rd(6,[-213,-241],[-189,-241],[-184,-253],[-178,-253]);rd(5,[-78.5,-254],[-63,-254],[-17,-254],[-14,-244],[-14,-206]);
 rd(6,[-212,-217],[-173,-217],[-172,-203],[-110,-203],[-103,-207],[-84,-207],[-78.5,-210]);
 rd(7,[-212,-249],[-212,-191],[-211,-111],[-211,113],[-211,291]);
 const alongRiver=[[62.1,-139],localPoint(1104,1009),localPoint(1151,1082),localPoint(1180,1120),localPoint(1210,1154),localPoint(1248,1204),[204,44.7]];
 rd(7,[-50.5,-164],[28,-164],[54,-163],[62.1,-139]);
 rd(7,...alongRiver);
 rd(4,[-50.5,-138.3],[-30,-138.3],[-18.8,-138.3]);
 rd(4,[.35,-141.98],[54,-141.98],[62.1,-139]);
 rd(7,[-50.5,-139],[-95,-139],[-142,-139]);
 rd(6,[-141,-196],[-141,-117],[-141,-79],[-132,-77],[-108,-77],[-108,-67]);
 rd(6,[-211,-77],[-141,-77],[-134,-77],[-134,-.32]);
 walk(4,[-50.5,-62.2],[-70,-62.2]);
 rd(7.25,[-50.5,-.32],[-134,-.32],[-211,-.32]);
 walk(3.05,[-57.6,7.74],[-134,7.74],[-211,7.74]);rd(6,[-211,-81],[-291,-67],[-374,-55],[-445,-44]);
 walk(5.18,[-50.5,38.57],[-114.72,38.57]);walk(5.2,[-211,38.57],[-140.3,38.57]);rd(5,[-211,48],[-248,48]);
 rd(8,[-50.5,103],[-65,108],[-210,108],[-328,108],[-491,108]);
 rd(7,[-492,-165.5],[-477,-165.5],[-477,-191],[-475,-201]);
 rd(6,[-477,-165.5],[-477,108]);rd(6,[-477,-165.5],[-445,-165.5],[-339,-173],[-212,-175]);
 // 东门在三号公寓与运动场之间，西门在教学区南侧，两个路口错开。
 rd(9,[-50.5,47.5],[62.1,47.5],[204,44.7],[217,44.7]);
 // Continuous north-south street on the west frontage of No. 3. The entrance
 // pavement crosses the road but never replaces it with a footpath.
 rd(6.2,[62.1,-139],[62.1,-66],[62.1,-3.02],[62.1,47.5]);
 walk(3.4,[57.4,-3.02],[62.1,-3.02],[73.84,-3.02],[88.4,-3.02]);
 pin('公三门前路',62.1,19.6,62.1,19.6,1);
 const northFront=[[62.1,-66],[84,-66],[105,-66],alongRiver[2]];rd(6,...northFront);
 rd(7,[204,44.7],[207,75],[207,229],[201,238],[94,238],[-50.5,238]);
 rd(6,[102,46.1],[102,66],[94,73],[94,160],[94,238]);
 rd(6,[207,168],[255,168],[306,168],[324,190],[328,245]);
 rd(6,[201,238],[204,237],[294,237],[327,244]);
 walk(4,[217,52],[217,156],[238,168]);
 walk(4,[293,169],[293,237]);walk(4,[216,129],[270,129]);
 walk(3.5,[315,229],[315,195],[295,195]);walk(4,[221,237],[221,246],[322,246],[328,245]);
 walk(4,[-4,49],[-4,155],[-4,166],[-4,222],[-4,238]);
 walk(4,[-50.5,160],[-4,160]);walk(4,[22,238],[22,225]);
 // 老图书馆、经管院、东西教学楼、主楼广场与三座南向校门。
 rd(6,[-329,133],[-303,133],[-211,133]);rd(6,[-303,133],[-303,231],[-314,237],[-328,237]);
 rd(6,[-329,109],[-329,229],[-327,248],[-327,294],[-326,309],[-326,368]);
 rd(5,[-211,169],[-238,169],[-238,189],[-211,194],[-51,194]);
 rd(5,[-211,192],[-248,192],[-270,192],[-276,199]);rd(5,[-303,199],[-275,199]);
 rd(6,[-327,247],[-211,247],[-51,247]);
 rd(8,[-458,285],[-329,285],[-211,285],[-50.5,285]);
 rd(7,[-279,285],[-279,412],[-279,430]);rd(7,[-148,285],[-148,386],[-148,408]);
 rd(6,[-326,360],[-279,360],[-271,366],[-151,366],[-144,365],[-50.5,365]);
 rd(7,[-279,405],[-216,405],[-148,405],[-50.5,405],[0,405],[204,405]);
 rd(6,[-50.5,332],[-146,332]);rd(5,[-48,395],[-67,395],[-67,363]);
 rd(6,[-461,242],[-433,242],[-433,284],[-408,300],[-372,330],[-372,403],[-278,403]);
 rd(5,[-476,108],[-476,244],[-476,348],[-474,398],[-408,400]);
 walk(4,[-476,369],[-441,402],[-371,402]);walk(4,[-408,301],[-328,301]);
 rd(5,[-433,242],[-327,242]);walk(4,[-357,245],[-357,207],[-327,207]);
 walk(5,[-216,285],[-216,311]);walk(5,[-235,285],[-235,311]);
 walk(8,[-216,343],[-216,433]);rd(5,[-279,360],[-279,299],[-148,299]);
 rd(7,[0,239],[0,408]);rd(6,[0,330],[198,330]);rd(6,[70,239],[70,330]);
 rd(6,[164,239],[164,395],[200,395]);rd(5,[164,267],[195,267],[195,DZ(waterHall.n-1.2)]);
 walk(3.72,[0,DZ(minzhu.z)],[-50.5,DZ(minzhu.z)]);walk(4,[164,373],[211,373],[210,302],[DX(waterHall.r+1.15),297]);
 walk(4,[4,360],[93,360],[153,360],[164,360]);
 // 西北家属区。支路围合住宅组团，东南角留出幼儿园及南北步道。
 rd(5,[-387,-170],[-374,-55],[-387,-45],[-387,108]);rd(5,[-334,-173],[-331,-139],[-322,-63],[-327,-45],[-327,107]);
 rd(5,[-261,-174],[-260,-69],[-258,-13],[-258,108]);walk(3,[-327,-35],[-258,-35]);
 rd(5,[-277,-199],[-277,-244],[-212,-244]);rd(5,[-377,-201],[-377,-213],[-343,-213],[-343,-201]);
 rd(4.5,[-445,-165.5],[-445,-35]);rd(5,[-476,-35],[-443,-35],[-387,-37],[-327,-37]);
 for(const z of [-2,26,57])rd(5,[-477,z],[-257,z]);
 walk(3,[-261,64],[-238,64],[-235,49]);walk(4,[-356,246],[-405,246]);
 // 石板房南路以北。两排家属楼沿斜向街道排列，保留两条慢行支路。
 rd(6,[-78.5,-310],[-97,-313.5],[-118.2,-357.8],[-126.3,-382.2],[-155.8,-438],[-173.5,-482.8],[-193.1,-530.9],[-202.7,-586.8],[-223.8,-619],[-240.8,-622.9],[-253.8,-662.8],[-265.8,-701.4]);
 rd(5,[-118.2,-357.8],[-79,-364.6],[-62.2,-375.5],[-57.6,-395.5],[-145,-646],[-162,-664.1],[-219.6,-640.3],[-223.8,-619]);
 rd(5,[-126.3,-382.2],[-204.1,-344.9],[-216.9,-413],[-231.6,-458.4],[-250.5,-505.9],[-274.4,-565.5],[-225.9,-584.2],[-202.7,-586.8]);
 rd(5,[-193.1,-530.9],[-250.5,-505.9]);rd(5,[-173.5,-482.8],[-231.6,-458.4]);rd(5,[-155.8,-438],[-216.9,-413]);
 rd(5,[-225.9,-584.2],[-240.8,-622.9],[-300.4,-603.8]);
 rd(5,[-322.9,-643.3],[-253.8,-662.8],[-173.6,-693.3]);
 rd(5,[-331,-679.7],[-265.8,-701.4],[-187.5,-735.9]);
 // 景观总图的求是园、求真、学源、一亩四园、月迹、谷仓、兴农园和智农园。
 // Keep the original base panel for the baked road/grass seam. The
 // new parking surface covers its western end in both renderers.
 const xingnong=[-142,339,-56,360];
 for(const p of [[-199,136,-64,176],[-208,197,-60,242],[-320,231,-220,245],[-148,290,-60,329],xingnong,[-271,371,-156,403],[6,332,159,358],[-338,-140,-265,-73]])parks.push(p);
 for(const x of [-173,-105])for(const z of [136,176])walk(2.4,[x,z],[-139,156]);
 walk(3.3,[-211,156],[-192,156]);walk(3,[-174,156],[-106,156]);walk(3,[-93,156],[-50.5,156]);
 walk(3,[-139,129],[-139,179]);walk(3.6,[-192,130],[-86,130],[-86,156]);walk(3,[-207,134],[-192,134],[-192,194]);
 for(const z of [202,218,233])walk(3.2,[-211,z],[-50.5,z]);
 for(const x of [-174,-139,-100])walk(2.4,[x,194],[x,247]);
 walk(3,[-90,218],[-73,233],[-62,247]);walk(3,[-102,285],[-73,266],[-74,247]);
 walk(4,[-326,236],[-211,236]);walk(3,[-282,247],[-282,226]);
 walk(4,[-148,332],[-111,332],[-49,365]);walk(4,[-148,365],[-108,365],[-51,332]);
 walk(3,[-148,293],[-89,308],[-56,308]);walk(3,[-92,285],[-92,332]);
 for(const x of [-252,-178])walk(3,[x,366],[x,405]);walk(3,[-276,385],[-150,385]);
 for(const x of [23,68,103,141])walk(3,[x,330],[x,360]);walk(3,[0,345],[165,345]);
 walk(4,[-337,-93],[-211,-93]);walk(3,[-303,-137],[-303,-59]);
 walk(4,[-134,-58],[-140,-5],[-211,-5]);
 for(const x of [-216,-279,-50.5])walk(6,[x,405],[x,433]);
 // 校界外道路画在图中作为参照，行走只延伸到校门和北区过街通道。
 way('street',24,[-542,434],[369,434]);way('street',33,[-512,-729],[-512,448]);
 way('street',24,[-519,-275],[-265,-281],[-79,-290],[84,-302]);
 for(const [u,v,w] of [[-491,108,-510],[-491,-165.5,-510],[217,44.7,222]])walk(6,[u,v],[w,v]);
 for(const [l,b,r,f] of [[-262,184,-239,199],[-239,347,-191,406],[-270,363,-161,374],[65,-103,83,-57],[-148,366,-66,399],[5,332,158,358]]){
  pad(l,b,r,f,'stone')
 }
 for(const [l,b,r,f] of [[6,249,63,322],[77,249,156,322]]){courts.push([l,b,r,f]);pad(l,b,r,f,'court')}
 for(const [s,x,z,a,b,dir] of [
  ['北门',-78.5,-267,-77,-264,0],['东门',209,44.7,205,44.7,1],['西门',-485,108,-476,108,1],['西北门',-487,-165.5,-478,-165.5,1],
  ['老校门',-279,413,-279,405,0],['南门',-216,413,-216,405,0],['东南门',-50.5,413,-50.5,405,0]]){
  gates.push([s,x,z,dir]);pin(s,x,z,a,b,-1)
 }
 // 既有建筑仅补平面。非核心区使用体块，层数代表图上标注或估算。
 function mark(l,n,r,s,type=0,solid=false){buildings.push([l,n,r,s,type]);if(solid)block((l+r)/2,(n+s)/2,r-l,s-n,0)}
 mark(-29.4,-133,49.4,-40);mark(8,65.6,77,DZ(119.65),1);mark(DX(15.18),DZ(119.65),DX(88.45),DZ(139),1);
 for(const rect of api.engineeringFootprint)mark(...rect);
 mark(-124.3,-169.2,-100.6,-143.7);
 mark(-128,-190.8,-55.4,-172.7);mark(-42.5,-192,-17.8,-172.4,2);
 mark(-173.7,-251.15,-86.9,-226.35,3);mark(-68.3,-241.85,-18.7,-217.05,3);
 for(const [l,n,r,s] of plan3){
  const x=DX(l),X=DX(r);
  mark(x,localZ(x,n),X,localZ(x,s),3,true)
 }
 group('25 校园/简化建筑与屋檐');
 // The outline controls both collisions and the map. Cladding describes
 // visual character only, never an inferred use or extra destination.
 function mass(l,n,r,s,floors,category=0,options={},row=null){
  mark(l,n,r,s,category,true);
  const spec={bounds:[l,n,r,s],floors,type:category===2?'lab':'teaching',...options};
  if(row)row.push(spec);
  else drawFacades(api,[spec])
 }
 // 院系和环路内的教学楼群。
 mass(-201,-190,-157,-174,7,0,{title:'信电学院'});
 mass(-201,-103,-154,-81,7,0,{clad:'en'}); // information.mjs
 // The auditorium and its overhead crossing use site coordinates in auditorium.mjs.
 mass(-201,-34,-146,-10,3,0,{type:'workshop',title:'机械工程训练中心',axis:-175});
 teaching(api,plan);
 group('25 校园/简化建筑与屋檐');
 mass(-179,116,-96,124,3,3,{clad:'new',frontage:westCourt}); // westFronts.mjs
 mass(-186,137,-175,172,3,0,{front:'e',frontage:westCourt});
 mass(-105,137,-94,172,3,0,{front:'w',frontage:westCourt});
 mass(-174,180,-106,188,3,3,{front:'n',frontage:westCourt});
 const {west,east,north,south,axis}=firstHallPlan;
 mark(DX(west),DZ(north),DX(east),DZ(south),0,true);
 // The west hall has a projecting centre and a recessed apron on each side.
 mark(DX(second.west),DZ(second.north),DX(second.east),DZ(second.wing),0,true);
 mark(DX(second.axis-second.shoulder),DZ(second.wing),DX(second.axis+second.shoulder),DZ(second.south),0,true);
 // BLD-01 retains all three map footprints. See mainHall.mjs for the facade.
 mark(-269,318,-163,341,0,true);mark(-272,311,-258,347,0,true);mark(-168,311,-154,347,0,true);
 // The western teaching buildings keep a single map outline and collision
 // for each wing. Detailed shells and entrance furniture are added later.
 for(const [l,n,r,b,,t] of [...libraryPlots,...sciencePlots])mark(l,n,r,b,t,true);
 mark(-325,151,-308,227,0,true);
 const labRow=[];
 mass(-463,312,-419,366,7,2,{front:'n',frontage:westLab},labRow);
 mass(-453,366,-411,387,5,2,{frontage:westLab},labRow);
 drawFacades(api,labRow);
 // The map and the collision rectangles both describe the ground floor.
 const {west:mw,east:me,north:mn,south:ms,z:pass,half:radius}=minzhu;
 mark(DX(mw),DZ(mn),DX(me),DZ(pass-radius),0,true);
 mark(DX(mw),DZ(pass+radius),DX(me),DZ(ms),0,true);
 southGym(api,mark,pad,pin);
 // 一号公寓保留测绘占地及碰撞，双塔与平台在 south.mjs 中单独建造。
 mark(14,366,151,390,3,true);mark(14,390,52,400,3,true);mark(117,390,151,400,3,true);
 group('25 校园/南区与东区楼体');
 // The two arms of 88号楼 meet east of the open court beside the ball fields.
 for(const {l,n,r,s} of [waterHall,waterWing])mark(DX(l),DZ(n),DX(r),DZ(s),0,true);
 // The service wing and residence keep their outlines. The new shops
 // sit behind the east pavement, facing west across the lane.
 mark(172,344,204,360,0,true);mark(173,379,204,391,3,true);
 for(const {l,n,r,s} of [stalls,workshop])mark(DX(l),DZ(n),DX(r),DZ(s),2,true);
 mark(176,251,238,263,0,true); // North entrance in international.mjs
 mass(228,92,252,115,4,2);
 mass(226,141,277,155,5,0,{title:'八号楼',number:8,type:'dorm',clad:'sw'}); // international.mjs
 // Residence 2 retains both original rectangles. The dining entrance is
 // on the west face of its lower wing, across from the cycle shelter.
 mark(230,177,284,192,3,true);mark(247,192,283,230,3,true);
 mark(302,204,310,226,2,true);
 mark(DX(annex.l),DZ(annex.n),DX(annex.r),DZ(annex.s),2,true);
 mark(DX(diningHall.l),DZ(diningHall.n),DX(diningHall.r),DZ(diningHall.s),2,true);
 mass(-9,-189,28,-174,3,2);
 group('25 校园/简化建筑与屋檐');
 // 河对岸的住宅轮廓，给车库上方留出天空缝隙。
 for(const [x,z,h] of [[73,-206,31],[91,-188,34],[113,-174,29],[144,-159,36],[158,-126,30]]){
  box(0xbabcbc,city,x,-.19,z,16,h,24);
  box(0xdfe0dc,stone,x,h-.23,z,16.4,.47,24.4);
  for(let j of [-1,1])box(0xdedbd2,stone,x-8.05,0,z+9.3*j,.68,h,1.81)
 }
 // The three surveyed houses by the alumni lane retain their own plates.
 function lanePlate(no,x,z){
  const y=no===6?3.974:3.29;
  z+=1.61;
  function panel(color,offset,width,height,depth){
   box(color,plain,x,y-height/2,z+offset,width,height,depth)
  }
  panel(0xf2ebd7,.046,2.14,.70,.105);
  panel(0x145a50,.108,2.05,.62,.036);
  const digits=String(no);
  function letter(text,offset,w,h){
   sign(text,x+offset,y,z+.147,w,h,'s','#fff9ea','housing')
  }
  for(let i=0;i<digits.length;i++)letter(digits[i],-.47+.354*(i-(digits.length-1)/2),.29,.59);
  letter('号楼',.41,.82,.52)
 }
 // 生活区依片区分排。保留编号，不向院落里铺设贯通的虚构车道。
 for(const [x,z,w,f,num] of [
  [-382,-239,96,14,29],[-269,-235,49,12,30],[-469,-193,72,6,26],[-392,-193,69,6,27],[-308,-193,83,6,28],
  [-474,-135,23,5,25],[-473,-105,23,6,24],[-473,-71,23,5,20],[-473,-50,23,5,19],
  [-467,-25,68,5,18],[-467,6,68,5,17],[-467,35,68,5,16],[-467,66,68,5,15],
  [-380,-25,46,5,14],[-380,6,46,5,13],[-380,35,46,5,12],[-380,66,46,5,11],
  [-319,6,52,5,22],[-319,35,52,5,21],[-319,66,44,3,9],[-251,66,31,3,10],[-319,116,24,2,7],[-284,116,24,2,6],[-245,116,24,2,5]
 ]){
  // Keep their surveyed shells on the map. The three low brick houses
  // and the alumni installation share a detailed modelling pass.
  let a=x+w/2,b=z+14;
  if(num===29){b=-213;a=-348}else if(num===30)b=-197;else if(num>=26)b=-173+Math.max(0,(-a-339)*7.5/106);
  else if(num>=19&&num<=25&&x<-450){a=-477;b=z+5}
  else if(num>7)b=({[-25]:-2,6:26,35:57,66:108})[z]??z+25;
  else b=133;
  // No. 6 has its own white lintel. The green lane plate sits on
  // the brick near the corner, not directly on top of the inscription.
  if(num<=7){
   mark(x,z,x+w,z+11,3,true);
   group('25 校园/老图书馆后街 · 路边号牌');
   if(num===6)lanePlate(num,x+18.83,z+9.52);
   else lanePlate(num,x+w/2,z+11)
  }else mass(x,z,x+w,z+(num>25?15:11),f,3,{
   type:'residence',number:num,front:a<x?'w':'s',axis:a<x?b:x+w/2,frontage:westHousing,
   clad:z===66?'sew':'' // existing westFronts.mjs elevations
  });
  pin(num+'号楼',x+w/2,z+6,a,b,2)
 }
 mass(-250,11,-222,36,2,2,{frontage:westLab});mass(-315,-29,-270,-20,2,2,{frontage:westLab});
 mass(-315,-15,-270,-6,5,3,{type:'residence',number:23,frontage:westHousing});
 pin("23号楼",-294,-10,-294,-2,2);mass(-324,-150,-267,-138,3,2,{frontage:westLab});
 for(const [no,x,z,w,f] of [[31,-298,-678,45,6],[32,-284,-637,45,6],[33,-263,-597,43,6],[34,-239,-559,46,6],[35,-217,-705,58,6],[36,-204,-664,51,6],[37,-216,-503,46,9],[38,-198,-456,47,9],[39,-184,-411,46,9],[40,-152,-349,56,13]]){
  // 北区楼排和挡墙沿河岸转角。逐段记录错落外轮廓。
  const row=[];
  for(let i=0;i<4;i++){
   let u=x+(i-2)*w/4,v=z-(i-1.5)*w*.36/4;
   mass(u,v-6,u+w/4,v+6,f,3,{type:'residence',number:no,wing:i,front:i===1?'n':null,axis:x-2.25},row)
  }
  drawFacades(api,row);
  const dest={31:[-299,-690],32:[-284,-654],33:[-264,-615.5],34:[-238,-579.5],35:[-217,-723],36:[-204,-681.7],37:[-216,-521.4],38:[-198,-473.1],39:[-184,-427.3],40:[-152,-370]}[no];
  pin(no+'号楼',x,z,...dest,2)
 }
 // Walking anchors are on an entrance or a connected lane.
 const aptAxis=DX((SX(14)+SX(151))/2);
 for(const p of [
  ['图书馆',10,-87,0,-38],['求是园',4,5,.6,-3,1],['西门厅',-30,-98,-31.8,-98,2],
  ['地库入口',-18,-140,-29,-140,1],['体育馆',DX(48.8),DZ(187),DX(-2.5),DZ(186)],
  ['东操场',152,140,151,141],['三号公寓',107,-3.02,81,-3.02],['工学院',-90,-62,-69.6,-62.2],
  ['第三教学楼',-132,18,-128.6,8.25],['食品学院',-132,59,DX(foodX),DZ(foodPorch.start+1.8),1],['水院',-98,-180,...waterEntrance,1],
  ['水利实验室',-113,-156,-95,-148,2],['信电学院',-158,-137.9,-141,-137.9,1],['训练中心',-175,-22,-175,0,2],
  ['主楼',-216,331,-216,351.56],['礼农园',-216,385,-216,385,2],
  ['第一教学楼',DX(axis),DZ((north+south)/2),DX(firstDoor[0]),DZ(firstDoor[1]),1],
  ['第二教学楼',DX(second.axis),DZ((second.north+second.south)/2),DX(secondDoor[0]),DZ(secondDoor[1]),1],
  ...academicStops.map(({name,pin:[x,z],door:[u,v]})=>[name,DX(x),DZ(z),DX(u),DZ(v),name==='老图书馆'?0:1]),
  ['一号公寓',aptAxis,380,aptAxis,359,1],['二号公寓',263,201,DX(dormDoor[0]),DZ(dormDoor[1]),1],
  ['八号楼',244,149,245,168,1],['国际学院',DX(206.62),DZ(268.26),DX(206.62),DZ(262.03),2],['人发学院',-23,317,-50.5,315,2],
  ['西区家属院',-389,-78,-387,-45],['北区家属院',-165,-504,-173.5,-482.8],
  ['41号楼',-130,-238,-130,-206,1],['42号楼',-43,-229,-43,-204,1],['松庭',-293,-109,-303,-93,2],
  ['兴农园',-98,348,-111,332,2],['智农园',82,345,78,345,2],['一亩四园',-159,218,-139,218,2],['学源',-75,152,-76,156,2],
  ['月迹',DX(-109),DZ(270),DX(-108.64),DZ(280.85),2],['谷仓',DX(-109),DZ(229),DX(-103.47),DZ(246.12),2],['求真',-263,237,-263,236,2],['百年校钟',103,345,103,339,2]
 ])pin(...p);
 for(const [name,[x,z],[u,v]] of [...facultyPins,...marketPins,...diningPins])pin(name,DX(x),DZ(z),DX(u),DZ(v),2);
 group('25 校园/校道、步道与滨河绿带',false);
 westLabPaths(api,plan,labRow);
 function strip(points,w,c,k,y,rounded=true){
  // Extrude in final site metres. Mesh output passes through the same grid as
  // the detailed meshes, so undo that grid on these already metric vertices.
  points=points.map(metric);
  const pt=(x,z)=>{let u=DX(x);return [u,y,localZ(u,z)]};
  for(let i=1;i<points.length;i++){
   const [x,z]=points[i-1],[a,b]=points[i],dx=a-x,dz=b-z,l=Math.hypot(dx,dz);
   if(l<.01)continue;
   const u=-dz*w/(2*l),v=dx*w/(2*l);
   face(c,k,pt(x+u,z+v),pt(a+u,b+v),pt(a-u,b-v),pt(x-u,z-v));
  }
  if(rounded)for(const [x,z] of points){
   const p=j=>pt(x+Math.cos(j*Math.PI/6)*w*.5,z-Math.sin(j*Math.PI/6)*w*.5);
   for(let i=0;i<12;i++)face(c,k,pt(x,z),p(i),p(i+1))
  }
 }
 for(const [l,n,r,s] of parks)flat(0x7c9751,grass,(l+r)/2,-.137,(n+s)/2,r-l,s-n);
 xingnong[0]=DX(parkingAprons[0][2]); // exposed garden on both maps
 for(const [l,n,r,s,t] of pads)if(t==='stone')flat(0xb7b5b0,pave,(l+r)/2,-.071,(n+s)/2,r-l,s-n);
 strip(river,36,0x8c9873,grass,-.134);strip(river,15,0x779ea2,K.water,-.11);
 // The graded road mesh includes sidewalks, crossing cuts and road paint.
 for(const {points,width:w,kind:t} of ways){
  if(t==='street')strip(points,w,0x767878,road,-.091)
 }
 group('25 校园/球场场地',false);
 for(const [l,n,r,s] of courts){
  flat(0x739592,plain,(l+r)*.5,-.079,(n+s)*.5,r-l,s-n);
  // 运动场面层、标线和出入口交给 south.mjs 统一放置。
 }
 group('25 校园/校门与路旁树列');
 // 主楼门前两翼绿岛。礼农园的中轴是步行广场，角部各留通道。
 for(let x of [-237,-195])for(let z of [376,395]){
  const w=22,d=12;
  box(0xc5b9a8,stone,x,-.083,z,w,.151,d);
  box(0x86934f,grass,x,.068,z,w-.28,.032,d-.28);
  block(x,z,w,d,0);api.map.push([x,z,w,d,1,.10]);
  for(let a of [-7,0,7]){
   tree(x+a,z,6.4,2.68,0);box(0x536936,hedge,x+a,.102,z,6.34,.44,2.99)
  }
 }
 for(let s of [-1,1]){
  for(let j=0;j<7;j++)tree(-216+s*(37.7+j*1.32),355+j*7.29+(j===2?2.55:0),9.62,2.87,0);
 }
 for(const [name,x,z,d] of gates.slice(1)){
  if(name==='东南门'||name==='西门'||name==='老校门')continue; // 由各自的门楼模型提供通道
  for(const a of [-1,1]){
   const X=x+(d?0:a*5.1),Z=z+(d?a*5.1:0);
   box(0xc2b59e,stone,X,-.21,Z,1.05,3.06,1.05);box(0x8c867c,frame,X,2.82,Z,1.31,.22,1.31);
   post(0xeee7d7,K.lantern,X,3.02,Z,.22,.41,8);block(X,Z,1.05,1.05,0);
   const u=X+(d?0:a*5),v=Z+(d?a*5:0);
   box(0xb8afa0,stone,u,-.19,v,d?.54:9.28,1.98,d?9.28:.54);block(u,v,d?.54:9.28,d?9.28:.54,0);
   if(a>0)sign(name,u+(d?(x>0?-.29:.29):0),1.12,v+(d?0:-.29),name.length*.78,.76,d?(x>0?'w':'e'):'n','#873b2b')
  }
 }
 // Aisle trees are kept out of adjoining roads. Coarse crowns at campus scale.
 const touches=(x,z)=>ways.some(({points,width})=>points.slice(1).some(([a,b],i)=>{
  const [u,v]=points[i],dx=a-u,dz=b-v,t=Math.max(0,Math.min(1,((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz)));
  return (x-u-dx*t)**2+(z-v-dz*t)**2<(width*.5+1.55)**2
 }));
 for(const [x,z,X,Z] of [[-59,149,-59,410],[-42,149,-42,409],[-218,-186,-218,303],[-203,-186,-203,293],[-465,101,-61,101],[-465,116,-61,116],[-400,292,-55,292],[-178,400,174,400],[-83,231,204,231],[-448,-202,-227,-202],[-79,-345,-185,-569],[-213,-312,-274,-527],[215,71,215,224],[72,-150,72,-69],[-48,-251,-21,-251]]){
  let count=Math.ceil(Math.hypot(X-x,Z-z)/11.6);
  for(let i=0;i<count;i++){
   let a=x+i*(X-x)/count,b=z+i*(Z-z)/count;
   if((b===231&&a>16&&a<59)||touches(a,b)||buildings.some(([l,n,r,s])=>a>l-1&&a<r+1&&b>n-1&&b<s+1))continue;
   // Preserve seed order when moving trunks out of the two shelters.
   if(b===231&&a> -32&&a< -6)b=DZ(258.15);
   if(a===215&&b>172){
    if(b>207){a=DX(217.91);b=DZ(219.31)}
    else if(b>185){a=DX(218.23);b=DZ(186.86)}
    else {a=DX(218.23);b=DZ(178.32)}
   }
   // Set the older avenue behind the new pavement, preserving the original RNG calls.
   if(z===101||z===116){
    let u=SX(a);
    if(z===101){
     if(u> -133&&u< -124)u=-124.04;
     b=DZ(113.71)
    }else if(u> -408&&u< -373){
     u=u< -390?-417+(u+405)*.56:-370+(u+388)*.52;b=DZ(135.64)
    }
    a=DX(u);block(a,b,DX(u+.173)-DX(u-.173),.34,0)
   }
   tree(a,b,R(7,12),R(2.1,3.3),2)
  }
 }
 // Keep the green backdrop beyond the lane from encroaching on the paths
 // leading into Songting or the school yard.
 for(let i=0;i<7;i++)for(let j=0;j<6;j++){
   const f=Math.sin(i*311.953+j*25.17),a=-222.77-i*6.81+1.57*f,b=7.373-j*8.1+2.71*Math.cos(i*61+j*37.07);
   if(touches(a,b)||buildings.some(([l,n,r,s])=>a>l-1&&a<r+1&&b>n-1&&b<s+1))continue;
   tree(a,b,16.51+2.66*f,4.64+Math.cos(i*58.24+j*9.122),2)
 }
 return plan;
}

// 南侧附馆与球场之间的东西向道路。站台朝南，候车座椅在车道北侧。
function southGym(api,mark,pad,pin){
 const {box,flat,sign,block,group,K}=api;
 const {frame,plain,stone,pave,glass,metal,slat,road}=K;
 const center=45,front=222;
 group('12 体育馆/主馆南侧金属肋与门厅');
 mark(DX(7.6),DZ(139),DX(96.52),DZ(235),1);
 const band=(c,k,x,y,v,w,h,d)=>box(c,k,x,y,front+v,w,h,d);
 for(let i=0;i<22;i++){
  const u=(i-10.5)*3.36;
  band(0x40525b,glass,center+u,.02,0,3.35,5.65,.268);
  for(let j=-1;j<=1;j++)band(0x838884,metal,center+u+j*1.12,.02,.148,.071,5.7,.085);
  for(let j=1;j<=2;j++)band(0xb7bbb6,metal,center+u,j*1.91,.143,3.36,.076,.119);
  band(0x909895,slat,center+u,5.6,.15,3.352,9.94,.74);
  if(i%3===1)band(0xd0cbc0,stone,center+u,0,.479,.463,5.67,.68)
 }
 // South return with pitch .672 m and a different recess / reveal ratio.
 const a=center-10.5*3.36-2*.672-.0865,b=center+10.5*3.36+2*.672+.0865;
 api.front(0xd0d2ca,K.gymSouth,(a+b)*.5,5.61,front+.913,b-a,9.968);
 for(const t of [a,b])band(0xadb2ae,metal,t,5.61,.611,.028,9.968,.597);
 band(0xa6a8a8,metal,(a+b)*.5,5.599,.612,b-a,.021,.576);
 band(0x4f5355,frame,center,15.411,.54,74.3,.154,1.003);
 band(0xa7aba9,metal,center,4.07,1.18,18,.34,2.6);
 band(0x444944,frame,center,3.07,1.072,10.2,1,.126);
 band(0x323d41,frame,center,7.414,1.022,20.92,3.714,.236);
 for(const s of [-1,1])band(0xbac1bc,metal,center,9.182+s*1.857,1.161,21.003,.128,.214);
 sign('中国农业大学体育馆',center,9.249,front+1.202,15.916,1.784,'s','#f8f5e3','lit');
 for(let j=-3;j<=3;j++){
  band(0xb4b5b0,metal,center+j*1.32,0,.411,1.31,3.12,.675);
  band(0x394b52,glass,center+j*1.32,.094,.77,1.2,2.88,.127);
  band(0xcacbc6,metal,center+j*1.32+.48,.95,.902,.04,.77,.06)
 }
 block(center,front+.51,74,.97,0);
 group('12 体育馆/南侧车道与停车标线');
 pad(14,222,72,236);
 flat(0xbcbbb2,pave,43,-.049,227,58,9.88);
 flat(0x707578,road,37.8,-.035,232.82,34.6,3.56);
 for(let i=0;i<18;i++)flat(0xe5dbbc,plain,21.5+i*1.94,-.021,234.48,1.22,.103);
 for(let x of [20.6,54.98])flat(0xe5dbbc,plain,x,-.021,232.82,.097,3.36);
 pin('体育馆南公交站',DX(-20.81),DZ(243.273),DX(-17.42),DZ(242.03));
}
