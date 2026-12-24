// West of the main hall. New paths follow the perimeter of the existing
// graded road network. All other distances in this module are site metres.
import {DX,DZ} from './survey.mjs';
import {siteTools} from './siteTools.mjs';
import {westLibrary} from './westLibrary.mjs';
import {westScience} from './westScience.mjs';
import {westLaneFront} from './westLaneFront.mjs';
import {westPavilion} from './westPavilion.mjs';
import {pavilion} from './westAcademicPlan.mjs';
import {hedge,verge,lampPost} from './eastStreet.mjs';
import {directory} from './westStreet.mjs';
import {wheelRack,bannerLamp} from './teachingDetails.mjs';
import {lamp} from './lanes.mjs';

const both=[-1,1],paver=0xb6a99b,concrete=0xb6afa2;
const ivory=0xe6dfcf;
function path(s,l,n,r,b,y=.024,c=paver){
 s.flat(c,s.K.pave,(l+r)/2,y,(n+b)/2,r-l,b-n);
 s.pad(l,n,r,b)
}

// Rounded, brick-edged garden paths. The collision mask follows the same
// centreline as the faces, including on the short bends near the trellis.
function curve(s,points,w=2.05,y=.027){
 s.group('弧形步道',false);
 const len=Math.ceil(points.slice(1).reduce((d,[x,z],i)=>d+Math.hypot(x-points[i][0],z-points[i][1]),0)/.69);
 const [a,b,c,d]=points;
 let prev;
 for(let j=0;j<=len;j++){
  const t=j/len,u=1-t;
  const [x,z]=[0,1].map(i=>a[i]*u**3+3*b[i]*u*u*t+3*c[i]*u*t*t+d[i]*t**3);
  const [dx,dz]=[0,1].map(i=>(b[i]-a[i])*u*u+2*(c[i]-b[i])*t*u+(d[i]-c[i])*t*t);
  const k=w/(2*Math.hypot(dx,dz));
  const p=[-1,-.88,.88,1].map(f=>[x+f*k*dz,y,z-f*k*dx]);
  if(prev)for(let i=0;i<3;i++)s.quad(i===1?0xab9788:0xc7ba9f,i===1?s.K.pave:s.K.stone,prev[i],p[i],p[i+1],prev[i+1]);
  const e=w*.45;
  s.pad(x-e,z-e,x+e,z+e);prev=p
 }
}

// Closed bays are deliberately empty, like the rest of the survey. Only
// the low steel wheel stands have a collider, never the painted rectangles.
function bay(s,x,z,count,deep=2.47){
 const {K,block,box,flat,rod}=s,w=count*.63,bothEnds=count*.315;
 flat(0xb3a794,K.pave,x,.036,z,deep,w);
 for(const f of both){
  flat(ivory,K.plain,x+f*deep/2,.048,z,.064,w+.06);
  flat(ivory,K.plain,x,.048,z+f*bothEnds,deep,.052)
 }
 const X=x-deep*.29;
 for(const f of both)box(0x595d5a,K.metal,X+f*.194,.044,z,.058,.061,w);
 for(let j=0;j<count;j++){
  const u=z-bothEnds+.315+j*.63;
  for(const f of both){
   const t=u+f*.073;
   rod(0x8a918c,K.metal,[X-.194,.074,t],[X-.065,.39,t],.021,.021,5);
   rod(0x969f9e,K.metal,[X-.065,.39,t],[X+.194,.074,t],.021,.021,5)
  }
  box(0x8a918c,K.metal,X-.065,.371,u,.049,.045,.182)
 }
 block(X,z,.437,w,.21)
}

function trellis(s,api){
 const {K,box,rod,block,quad}=s,x=-338.3,z=354.42,wood=0x896342;
 s.group('经管院 · 藤架与坐凳');
 path(s,x-2.02,z-5.96,x+2.02,z+5.96,.035,0xb8a897);
 for(const f of both){
  const u=x+f*1.59;
  for(let i=-2;i<=2;i++){
   const v=z+i*2.61;
   box(0x9a8c75,K.stone,u,-.105,v,.384,.453,.384);
   box(wood,K.wood,u,.30,v,.216,2.37,.216);
   box(0x745336,K.wood,u,2.439,v,.363,.169,.381);
   for(const k of both)rod(wood,K.wood,[u,2.08,v],[u,2.64,v+k*.547],.067,.076,5);
   block(u,v,.386,.386,.355)
  }
  box(0x6d4d35,K.wood,u,2.6,z,.202,.234,11.26);
  for(let i=-2;i<2;i++){
   const v=z+(i+.5)*2.61;
   for(let j=-1;j<=1;j++)box(0x986b46,K.wood,u-f*.215+j*.16,.447,v,.148,.076,2.47);
   box(0x624931,K.wood,u,.731,v,.139,.097,2.49);
   for(const t of both)box(0x6a5040,K.wood,u-f*.225,.032,v+t*.815,.391,.428,.13);
   block(u-f*.219,v,.515,2.49,.31)
  }
 }
 for(let i=-10;i<=10;i++)box(wood,K.wood,x,2.785,z+i*.549,4.01,.125,.105);
 // Fine trailing shoots under the trellis retain patches of open sky.
 for(let j=0;j<38;j++){
  const a=j*2.3997,u=x+1.59*Math.sin(a),v=z+api.R(-5.3,5.3);
  const h=api.R(.13,.36);
  box(api.pick([0x536e36,0x49642d,0x648141]),K.hedge,u,2.861,v,api.R(.8,1.42),h,api.R(1.17,2.19));
  for(let k=0;k<12;k++){
   const b=a+k*2.4,A=u+.634*Math.sin(b),B=v+.723*Math.cos(b);
   const y=api.R(2.74,2.94),t=api.R(.074,.238);
   quad(api.pick([0x668339,0x456126,0x56752a]),K.hedge,[A-.145,y,B],[A,y-t,B+.147],[A+.144,y+.012,B],[A,y+.139,B-.131])
  }
 }
}

function economicsCourt(s,api){
 const {group,tree,box,flat,K}=s;
 group('经管院 · 林下停车带');
 path(s,-367.6,333.46,-354.59,389.29,.017,0xb9ac9d);
 path(s,-363.12,311.61,-355.65,333.72,.021,0xaa9e90);
 path(s,-367.55,323.29,-354.72,326.45,.03,concrete);
 path(s,-367.59,355.62,-354.37,367.2,.031,0xc3b7a8);
 for(const z of [337.7,345.62,353.74,365.52,377.48,385.7]){
  verge(s,-361.94,z,api.R(11.4,13.7),api.R(3.58,4.38),false,.027)
 }
 for(const z of [341.61,349.71,373.35,381.59])bay(s,-362.17,z,9);
 for(const [n,b] of [[334.3,355.44],[367.56,388.4]]){
  flat(ivory,K.plain,-360.72,.041,(n+b)/2,.085,b-n);
  box(0xa09580,K.stone,-367.12,-.088,(n+b)/2,.73,.312,b-n);
  box(0x596c35,K.hedge,-367.12,.21,(n+b)/2,.71,.36,b-n)
 }
 for(const z of [337.6,377.6])lamp(s,-355.49,z,1.3,0,6.6);
 for(const x of [-364,-373.6,-384.5,-395.7,-414,-421])tree(x,329.17,api.R(7.3,10.2),api.R(2.33,3.4),0);
 tree(-363.85,316.5,11.63,3.88,6);
 group('主楼西草坪 · 弧形砖径');
 // Existing lawn trees belong to secondApproach. Thread the paths between
 // their roots instead of replacing the earlier planting grid.
 for(const [n,b] of [[331.4,343.1],[345.4,359.29],[365.69,378.5]])hedge(s,api,-347.67,(n+b)/2,1.036,b-n,.54);
 curve(s,[[-349,343.14],[-338.55,343.16],[-336.99,342.17],[-338.3,349.46]],2.24);
 curve(s,[[-338.3,359.45],[-338.09,365.35],[-344.09,363.13],[-349.1,362.9]],2.33);
 curve(s,[[-343,382.15],[-342.6,372.49],[-336.5,370.18],[-338.3,359.71]],1.95,.022);
 curve(s,[[-339.23,343.89],[-335.8,340.6],[-328.44,336.82],[-324.2,323.82]],2.03,.02);
 for(const [x,z] of [[-344.28,350.6],[-343.44,358.4],[-333.09,357.1],[-332.6,352.3],[-328,364.7],[-345.5,372.58]]){
  tree(x,z,api.R(4.6,6.8),api.R(1.65,2.47),1)
 }
 trellis(s,api)
}

// Circular crossed red and blue plate beside the small side entrance.
function noStopping(s,x,z){
 const {post,box,block,quad,K}=s;
 post(0xaaaead,K.metal,x,.008,z,.042,2.872,7);
 const y=2.674;
 // Use metric discs. A local cylinder stretches on the survey grid here.
 const rim=(i,r,v)=>[x+r*Math.cos(i*Math.PI/12),y+r*Math.sin(i*Math.PI/12),z+v];
 for(let i=0;i<24;i++)quad(0x864338,K.metal,rim(i,.356,-.063),rim(i+1,.356,-.063),rim(i+1,.356,.063),rim(i,.356,.063));
 for(const f of both){
  const u=z+f*.065;
  for(let i=0;i<24;i++){
   const a=rim(i,.291,f*.063),b=rim(i+f,.291,f*.063);
   quad(0x194878,K.plain,[x,y,u],a,b);
   quad(0xba3d32,K.plain,a,rim(i,.356,f*.063),rim(i+f,.356,f*.063),b)
  }
  for(const d of both){
   const v=u+f*.028;
   const a=.188,b=.227;
   const corners=[[x-b,y-a*d,v],[x-a,y-b*d,v],[x+b,y+a*d,v],[x+a,y+b*d,v]];
   quad(0xc44f36,K.plain,...(f*d>0?corners:corners.reverse()))
  }
 }
 box(0xebeadb,K.metal,x,2.062,z,.782,.223,.068);
 s.sign('严禁停车',x,2.174,z+.042,.641,.16,'s','#384043');
 block(x,z,.18,.18,.28)
}

function avenue(s,api){
 const {tree,group,pad,flat,box,K}=s;
 group('逸夫楼 · 门庭两翼');
 for(const x of [-403.35,-379.74]){
  wheelRack(s,x,134.26,9);
  for(const u of [-3.83,3.83])hedge(s,api,x+u,134.88,1.31,1.1,.78)
 }
 // A lawn and a low brick return below the gold characters, leaving the
 // centre of the eastern pavement clear to walk round the corner.
 flat(0x879f54,K.grass,-371.21,-.042,148.02,5.92,28.77);
 hedge(s,api,-373.39,148.31,1.2,22.4,.69);
 group('从金工楼到逸夫楼 · 路边步道');
 // Stop each raised strip at a cross street, leave the crossing in the
 // graded surface and keep the visual kerbs clear of the side entrances.
 const panels=[
  [-364.8,129.88,-359.97,189.7],[-364.8,195.18,-359.97,219.08],[-364.8,221.66,-359.97,242.13],
  [-353.93,129.88,-350.08,144.49],[-353.93,150.62,-350.46,241.91],
  [-358.74,263.11,-355.69,303.71],[-349.68,264.91,-346.33,303.71]
 ];
 for(const [l,n,r,b] of panels){
  path(s,l,n,r,b,.021,0xb4a999);
  const x=r<-355?r-.078:l+.078;
  flat(0xc79947,K.stone,x,.027,(n+b)/2,.137,b-n);
  for(let z=n+1.79;z<b;z+=2.04)flat(0x988e82,K.plain,(l+r)/2,.028,z,r-l-.33,.021)
 }
 pad(-364.8,129.42,-359.8,242.24);
 path(s,-375.42,129.36,-364.57,133.39,.024);
 path(s,-374.38,166.25,-364.57,169.11);
 path(s,-374.55,189.63,-359.88,195.27,.019,concrete);
 path(s,-391.41,219.01,-360.05,221.75,.015);
 path(s,-387.4,248.87,-359.55,252.42,.024);
 path(s,-377.84,186.77,-374.2,188.97,.022);
 // A sloped continuation follows the bend around the north-west corner
 // of the workshop instead of covering it with a rectangular plaza.
 curve(s,[[-362.4,241.36],[-362.3,244.5],[-360.73,250.29],[-357.35,263.76]],3.23,.022);
 curve(s,[[-352.32,241.37],[-352.23,244],[-351.5,247.54],[-350.68,249.44]],3.04,.022);
 group('从金工楼到逸夫楼 · 行道树');
 for(const z of [135.86,144.29,152.61,160.86,171.12,179.74,187.3,198.42,206.23,214.03,224.23,232.65,240.22]){
  verge(s,-361.08,z,api.R(10.9,13.7),api.R(3.87,4.42),false,.021)
 }
 for(const z of [136.74,154.92,163.79,172.46,181.52,190.23,197.14,208.66,216.52,225.47,234.91]){
  verge(s,-353.02,z,api.R(9.87,12.67),api.R(3.51,4.1),false,.021)
 }
 for(const z of [268.75,276.16,283.8,291.23,298.92]){
  verge(s,-348.59,z,api.R(10.2,12.6),api.R(3.51,4.05),false,.022);
  tree(-361.45,z-.83,api.R(9.69,11.76),api.R(3.27,4.03),6)
 }
 for(const [x,z] of [[-365.82,245],[-352.34,145.31],[-367.58,138.48],[-368.12,157.56],[-369.6,186.1],
  [-368.3,200.21],[-368,214.7],[-369,231.14],[-373.2,240.41],[-380.95,207.24],
  [-392.84,170.38],[-401.69,176.64],[-389.83,203],[-384.72,182.65],[-387,228.89],[-398.2,246.13]]){
  tree(x,z,api.R(7.05,10.26),api.R(2.41,3.72),0)
 }
 for(const [x,z] of [[-371,152.1],[-342.46,157.65],[-331.56,155.76],[-376.61,231.11],[-367.81,223.72]]){
  tree(x,z,8.16,2.74,4)
 }
 for(const [n,b] of [[135.19,161.82],[170.6,186.3],[197.9,214.55],[224,239.93]])hedge(s,api,-366.48,(n+b)/2,1.25,b-n,.65);
 for(const z of [142.44,176.9,212.95,238.51])lampPost(s,-360.6,z,1.26,0,5.81);
 for(const z of [159.87,195.41,231.61])lampPost(s,-353.53,z,-1.27,0,5.83);
 lamp(s,-357,268.04,1.39,0,6.73);
 lamp(s,-357,295.93,1.39,0,6.73);
 noStopping(s,-360.71,202.92);
 for(const z of [177.06,193.52,212.32,221.24,230.45])bay(s,-351.53,z,6,1.72);
 for(const z of [275.83,284.34,293.12])hedge(s,api,-345.64,z,1.05,7.93,.57);
 bannerLamp(s,api,-348.76,302.08,true);
 directory(s,-347.22,301.91,-1);
 api.bin(DX(-348.13),DZ(299.84),.024,2);
 // Small lawn returns between the tree rows at the clinic.
 for(const [x,z,w,d] of [[-367.81,150.5,7.12,31.3],[-369.1,179.47,9.94,17.93],[-375.2,207.25,20.77,21.78],[-373.48,234.47,16.9,24.13]]){
  flat(0x839656,K.grass,x,-.034,z,w,d)
 }
}

function workshopCourt(s,api){
 const {tree,flat,K,group}=s;
 group('金工楼 · 工作场与入口');
 path(s,-435.44,299.31,-355.66,303.79,.019,0xb4a895);
 path(s,-410.22,311.59,-406.29,325.32,.024);
 path(s,-435.88,260.78,-433.06,301.8);
 path(s,-378.16,258.34,-374.33,301.26,.025,concrete);
 path(s,-383.01,265.13,-375.64,271.57,.032);
 path(s,-431.48,269.43,-382.27,274.13,.027,0xaeaa9a);
 for(const [a,b] of [[-430.7,-416.41],[-401.77,-382.98]]){
  flat(0xb6ab98,K.pave,(a+b)/2,.026,300.85,b-a,2.87);
  for(let x=a+.83;x<b;x+=3.4)flat(ivory,K.plain,x,.041,300.85,.051,2.66)
 }
 for(const x of [-431.43,-424.52,-418.74,-389.97,-380.89,-368.32])verge(s,x,300.88,api.R(8.7,10.5),api.R(3.29,3.61));
 // A planted edge encloses the view towards the western boundary.
 for(const z of [265.7,276.32,286.54,296.61,303.23,313.66,325.12]){
  tree(-445.76,z,api.R(9.32,12.58),api.R(3.3,4.33),2);
  if(z<297)tree(-450.02,z+4.8,api.R(7.41,11.38),3.17,0)
 }
 for(const x of [-438.61,-431.82,-424.61,-420.19,-402.76,-393.56,-385.04,-376.23,-366.82])tree(x,313.49,api.R(8.36,11.54),api.R(2.94,3.74),6);
 for(const x of [-430.23,-415.85,-393.45,-374.5,-362.1])tree(x,265.52,api.R(7.2,11),api.R(2.72,3.67),0);
 for(const z of [274,282.17,290.71,297.2])tree(-372.74,z,api.R(7.5,10),api.R(2.6,3.4),1);
 for(const z of [274.51,285,296.43])hedge(s,api,-370.49,z,2.13,9.18,.93);
 wheelRack(s,-368.28,299.13,10);
 for(const x of [-421.11,-397.18,-371.08])lamp(s,x,302.94,0,1.14);
 for(const x of [-401.62,-415.32])hedge(s,api,x,299.93,1.14,.97,.682)
}

function oldLibrary(s,api){
 const {tree,group,flat,K,box}=s;
 group('老图书馆 · 北巷和宿舍楼下的步道');
 path(s,-353.91,141.79,-221.21,144.59,.021);
 path(s,-322.99,150.52,-221.36,153.55,.024,0xb5a99c);
 path(s,-331.54,150.51,-328.96,241.84,.017,concrete);
 path(s,-323.03,153.42,-320.56,209.99,.021);
 path(s,-320.9,181.9,-282.28,184.36,.026);
 path(s,-225.13,150.32,-221.31,180.58,.019);
 path(s,-225.13,185.32,-221.31,203.19,.019);
 path(s,-225.13,210.17,-221.31,247.28,.018);
 path(s,-247.34,209.25,-244.43,247.73,.021);
 path(s,-318.88,237.64,-245.91,240.14,.018);
 path(s,-315.37,240.07,-313.12,247.83,.021);
 for(const x of [-347,-337,-318,-310,-301.1,-292.9,-284.65,-276.14,-267.65,-259.21,-250.71,-242.55,-226.25]){
  verge(s,x,151.69,api.R(10.1,12.96),api.R(3.38,4.22),false,.024)
 }
 for(const x of [-342.25,-310.54,-297.6,-278.97,-255.5,-233.37]){
  tree(x,143.12,api.R(7.53,9.24),api.R(2.75,3.32),0)
 }
 for(const x of [-319.78,-300.74,-247.71,-227.12])tree(x,142.84,8.3,2.99,0);
 for(const x of [-344.59,-313.46,-282.14,-249.5,-227.43])lampPost(s,x,143.82,0,1.18);
 for(const x of [-339,-306,-266,-237.3])hedge(s,api,x,142.35,6.15,.858,.55);
 for(const z of [161.13,172.79,180.19,189.65,201.59,216.52,227.16,237.7]){
  tree(-321.55,z,api.R(8.6,11),api.R(3.13,3.64),6)
 }
 for(const [x,z,k] of [[-314.4,163.64,4],[-312.3,172.83,1],[-305.1,179.84,0],[-292.27,177.97,1],[-287.2,197.9,0],
  [-309.29,191.41,5],[-296.42,192.73,6],[-306.1,205.13,0],[-287.32,216.65,4],[-280.1,211.73,0],
  [-272.41,215.94,1],[-238.46,216.1,0],[-229.18,226.85,4],[-234.81,237.05,1]]){
  tree(x,z,api.R(6.7,10.2),api.R(2.53,3.45),k)
 }
 group('老图书馆 · 石狮前庭与雪松');
 path(s,-258.31,180.99,-223.12,202.66,.022,0xc4b6a5);
 path(s,-225.15,180.53,-218.79,185.41,.017,concrete);
 path(s,-231.02,197.71,-222.32,205.26,.023,concrete);
 for(const x of [-253.07,-247.35,-241.65,-235.92,-230.18]){
  flat(0xa89883,K.plain,x,.032,192.22,.024,20.72)
 }
 for(const z of [186.27,198.43])flat(0xa99987,K.plain,-241.19,.034,z,32.7,.026);
 for(const x of [-249.5,-240.19,-231])for(const z of [184.12,200.45]){
  flat(ivory,K.plain,x,.038,z,8.56,.067);
  for(const a of [-4.25,-1.42,1.42,4.25])flat(ivory,K.plain,x+a,.04,z+(z<190?-1:1)*1.12,.065,2.24)
 }
 for(const [x,z,r] of [[-252.83,177.54,3.17],[-245.32,175.12,3.48],[-234.93,175.17,3.29],
  [-236.69,201.47,3.71],[-229.08,210.79,2.94],[-242.8,212.93,3.02]])tree(x,z,api.R(8.9,12.15),r,4);
 for(const x of [-239.17,-228.9])lampPost(s,x,178.93,0,1.39);
 lamp(s,-226.54,200.89,-1.12,0,5.95);
 wheelRack(s,-242.55,198.93,11);
 wheelRack(s,-233.73,184.53,8);
 for(const [x,z,w,d] of [[-256.71,181.6,2.45,5.47],[-256.93,200.07,1.68,3.26],[-229.84,177.96,5.43,1.25]]){
  hedge(s,api,x,z,w,d,.52);
  for(let j=0;j<18;j++){
   const a=x+api.R(-.38,.38)*w,b=z+api.R(-.38,.38)*d,h=api.R(.737,.898);
   const rose=api.pick([0xc7424c,0xcc6a63,0xb1383d]);
   s.rod(0x496332,K.plain,[a-.036,.621,b],[a,h,b],.011,.007,4);
   s.post(rose,K.plain,a,h-.039,b,.025,.072,6,.081);
   s.post(0xdc8875,K.plain,a,h+.032,b,.044,.023,5,.038)
  }
 }
}

function garden(s,api){
 const {group,tree,K,flat}=s;
 group('求真 · 林荫步道');
 // Maintain a continuous east-west through walk and connect BOTH ends
 // of the pavilion. The middle of the north side has a curved seat.
 path(s,-330.7,247.77,-245.58,250.39,.019,0xb1a390);
 path(s,-297.3,252.74,-284.86,255.12,.029);
 for(const x of [-296.23,-285.97])path(s,x-1.07,249,x+1.07,254.31,.026);
 for(const x of [-316.21,-302.23,-282.69,-268.88,-253.35])lampPost(s,x,246.59,0,.824,3.23);
 for(let i=0;i<11;i++){
  const x=-319.4+i*6.85;
  tree(x,244.21+api.R(-.43,.43),api.R(5.4,8.43),api.R(2.21,3.06),i%3?0:1);
  if(x<-299||x>-282)tree(x+1.26,253.11+api.R(-.52,.52),api.R(6.5,9.2),api.R(2.27,3.41),i%2?0:1)
 }
 for(const x of [-334.84,-327.97,-321.01,-313.64,-305.98,-295.68,-286.63,-279.11,-271.82,-262.5,-253.71,-247.83,-229.71]){
  tree(x,257.14,api.R(8.36,11.29),api.R(3.11,3.94),6)
 }
 for(const x of [-316.54,-309.05,-295.22,-282.79,-272.89,-261.23,-253.47])tree(x,241.94,api.R(9.71,12.03),api.R(3.57,4.28),6);
 for(const [a,b] of [[-320.67,-302.52],[-297.13,-291.96],[-280.75,-257.43],[-254.5,-248.64]]){
  hedge(s,api,(a+b)/2,245.89,b-a,.89,.426)
 }
 for(const [a,b] of [[-318,-312.59],[-308.04,-301.63],[-281.81,-278.41],[-273.6,-260.93],[-255.97,-251.62]]){
  hedge(s,api,(a+b)/2,251.72,b-a,.765,.53)
 }
 for(const [x,z] of [[-310.72,251.94],[-275.9,252.21],[-258.27,251.95]]){
  flat(0xbeb39f,K.pave,x,.027,z,3.74,1.3);
  api.bench(DX(x),DZ(z),DX(x+1.5)-DX(x-1.5))
 }
 westPavilion(s,api,...pavilion)
}

export function westAcademic(api,plan){
 const s=siteTools(api,plan,'西部教学区');
 westLibrary(s,api,plan);
 westScience(s,api,plan);
 westLaneFront(s,api,plan);
 economicsCourt(s,api);
 workshopCourt(s,api);
 avenue(s,api);
 oldLibrary(s,api);
 garden(s,api)
}
