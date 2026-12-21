import {lamp,roadHump,stripe} from './lanes.mjs';
import {bikes,cover,crossing,drain,hedge,lampPost,rail,speedMark,verge} from './eastStreet.mjs';

// Southeast arrival and the two sides of Minzhu. Keep the entrance accessible
// on both sides of the east pillar. The centre drive continues to the gym.
export function arrival(s,api){
 const {box,post,block,flat,sign,pad,glow,K,group}=s;
 group('东南门人行口');
 pad(-49.65,418.31,-42.83,441.78);
 flat(0xb9b5a9,K.pave,-45.92,.031,440.18,6.72,2.87);
 for(const x of [-48.98,-47.21,-45.38,-43.56]){
  // The tops of the four turnstiles face the street. Recessed readers,
  // return panels and a separate strip of light under the blue canopy.
  for(const d of [-1,1]){
   const z=429.4+d*.575;
   box(0x29383b,K.glass,x,1.038,z,.251,.021,.256);
   box(0x689c8b,K.lantern,x,1.058,z,.122,.01,.032);
   box(0x42535c,K.frame,x,.215,z+d*.189,.269,.497,.024);
   box(0x8fa9ad,K.metal,x,.246,z+d*.204,.233,.424,.016)
  }
 }
 for(let j=0;j<10;j++)box(0x7e8689,K.frame,-46.15,2.842,427.809+j*.349,5.71,.036,.054);
 for(const x of [-48.261,-44.53]){
  for(let j=0;j<2;j++)post(0xf0e8d8,K.glow,x,2.797,428.22+2.46*j,.098,.039,10);
  // Brass insets lead through the lane, clear of the pier and the guard room.
  for(const z of [432.46,426.99])for(const d of [-1,1])
   stripe(s,x,z-.271,x+d*.177,z+.016,.045,.056,0xe2b348)
 }
 for(const d of [-1,1]){
  const x=-54.99+8.65*d;
  for(const f of [-1,1]){
   const z=425.69+f*1.184;
   box(0x777062,K.metal,x,.054,z,.615,.081,.167);
   box(0xffcb85,K.glow,x,.135,z,.528,.011,.115);glow(x,z,2.19,1.94,.395)
  }
  // Light parapet reveals on the three projecting stone caps.
  for(let i=0;i<3;i++)box(0xc7bcaa,K.stone,x,4.163+i*.55,425.69,1.633,.102,1.635)
 }
 box(0x263e4a,K.frame,-41.672,2.59,431.271,2.26,.202,.062);
 box(0x445a65,K.glass,-41.672,1.122,431.288,1.938,1.446,.051);
 box(0x7a898c,K.metal,-41.672,1.12,431.33,.081,1.495,.076);
 for(let i=0;i<2;i++)box(0xdddcc9,K.lit,-42.151+i*.966,1.151,431.329,.839,.65,.042);
 box(0x313a3e,K.frame,-41.672,2.725,431.379,2.26,.101,.321);
 box(0xffedcd,K.light,-41.672,2.697,431.492,1.954,.058,.052);
 // White treads, the accessible gap, and a yellow kerb by the shelter.
 for(let j=0;j<10;j++)flat(0xe5e2d7,K.plain,-46.315,-.1,414.6+j*.666,3.18,.296);
 flat(0xbab8ac,K.pave,-45.72,.026,422.246,7.44,2.271);
 flat(0xbeb8a9,K.pave,-45.57,.023,412.17,7.02,3.617);
 pad(-49.05,409.3,-42.21,416.2);
 for(let j=0;j<9;j++){
  const z=433.61+j*.243;
  flat(0xbf9a54,K.plain,-44.503,.051,z,.39,.193);
  for(let i=0;i<3;i++)flat(0xddbd72,K.plain,-44.638+i*.13,.055,z,.047,.163)
 }
 for(const x of [-59.52,-52.107]){
  for(const d of [-1,1])stripe(s,x,422.28,x+.394*d,422.88,.089,-.094);
  flat(0xe2dbca,K.plain,x,-.095,423.23,.082,1.68)
 }
 // Clear the first sidewalk at the junction. Put the short sign and
 // planting beside it, leaving the frontage of Minzhu legible at the turn.
 const x=-42.49,z=411.46;
 post(0x465557,K.metal,x,-.04,z,.065,3.351,8);
 block(x,z,.187,.187,.31);
 for(const [j,label] of ['体育馆 ↑','一号公寓 →'].entries()){
  const h=2.75-j*.446;
  box(0x314842,K.frame,x,h,z,2.213,.419,.12);
  box(0xa29b78,K.metal,x,h+.411,z,2.184,.019,.131);
  sign(label,x,h+.208,z+.071,j?1.647:1.357,.287,'s','#f0e8ce','strong')
 }
 lampPost(s,-42.07,413.58,-1.21,0,4.63);
 for(const X of [-37.71,-26.74,-15.26,-5.09]){
  post(0x45473c,K.frame,X,.02,413.18,.091,.38,8);
  post(0xffdca2,K.glow,X,.4,413.18,.095,.186,8);
  post(0x41413b,K.frame,X,.588,413.18,.11,.052,8);
  block(X,413.18,.212,.212,.247);glow(X,413.35,3.21,2.94,.57)
 }
 for(const X of [-32.6,-13.88,18.4])drain(s,X,420.763,-.103,true);
 for(const X of [-21.73,8.72,43.2])cover(s,X,416.36);
 crossing(s,-6.6,417.68,9,false);
 // The recessed apron by the residence corner and the back of Minzhu.
 residenceLane(s,api);
 mainDrive(s,api)
}

function residenceLane(s,api){
 const {group,box,block,pad,flat,K,glow}=s;
 group('一号公寓西巷与民主楼东侧');
 pad(-12.392,350.1,-2.61,414.73);pad(2.68,353.38,14.12,415.02);
 flat(0xb2b0a5,K.pave,-8.1,.023,383.084,8.78,61.91);
 flat(0xafa99e,K.pave,8.86,.024,385.91,10.22,57.22);
 flat(0x6e7270,K.road,-7.84,.032,384.18,5.079,55.65);
 for(const j of [0,1,2]){
  const z=361.36+j*14.03;
  for(let k=0;k<=4;k++)flat(0xd9d7cb,K.plain,-7.841,.042,z+k*2.856,5.07,.059);
  for(let k=0;k<4;k++){
   if(k===3-j||k===1&&j===0)continue;
   const Z=z+(k+.5)*2.856;
   s.sedan(-7.88,Z,.033,k%3?0:2,api.pick([0xe5e3d9,0xcad0d4,0x344151,0x4f5154,0xedece5]),false,1,api.R(-.019,.021));
   for(const f of [-1,1])box(0x414348,K.frame,-9.758,.036,Z+f*.76,.156,.12,.456)
  }
 }
 for(let [i,Z] of [363.5,375,389,403.7].entries()){
  verge(s,7.14,Z,0,0,true);
  if(i<2)hedge(s,api,8.859,Z,1.287,3.42,.434);
  else hedge(s,api,11.39,Z,3.47,i===2?4.72:3.849,.574);
  glow(10,Z-.44,3.11,4.62,.23)
 }
 bikes(s,api,8.96,395.28,6,2,1,.029,[3]);
 bikes(s,api,8.47,368.32,5,0,.949,.029,[2]);
 hedge(s,api,10.98,411.89,4.94,4.994,.94);
 box(0x3a4747,K.metal,13.18,.025,407.55,.43,2.61,2.68);
 box(0x7e9693,K.lit,12.948,.724,407.55,.056,1.52,2.45);
 box(0x293942,K.frame,12.84,2.51,407.55,.769,.144,2.84);
 block(13.18,407.55,.489,2.721,.48);
 s.sign('一号学生公寓',12.915,2.376,407.55,1.486,.218,'w','#faf5d7','strong');
 for(const z of [365.606,379.61,401.51]){
  drain(s,3.18,z);lampPost(s,-11.44,z+2.12,1.16,0,5.579)
 }
 for(const z of [370.14,394.26,408.18])cover(s,-1.13,z);
 roadHump(s,0,405.08,6.83,-.117);
 crossing(s,0,381.77,9);
 for(let j=0;j<3;j++)flat(0xdfcf94,K.plain,-.04,-.095,386.34+j*4.51,.097,1.93);
 // Curved boundaries of the first riding bays at the west edge of the plaza.
 rail(s,5.097,390.94,5.598);
 rail(s,5.108,399.926,4.712);
 for(const z of [355.28,409.79])speedMark(s,.043,z)
}

function mainDrive(s,api){
 const {K,box,block,flat,pad,tree,group,glow}=s;
 group('民主楼正门与南北林荫路');
 // Retain both westbound turns to the fields and the forecourt entrance.
 // No grid or collider bridges a side street.
 pad(-49.192,267.3,-40.38,414.5);pad(-65.56,269.4,-60.12,414.57);
 flat(0xb5b0a3,K.pave,-46.39,.025,342.19,6.07,142.054);
 flat(0xbdb3a6,K.pave,-42.046,.016,343.24,2.702,129.6);
 flat(0xaca899,K.pave,-44.96,.006,263.69,8.647,15.368);
 flat(0xb2ac9e,K.pave,-42.33,.01,275.97,3.036,11.79);
 for(const [a,b] of [[269.92,303.41],[312.27,353.07],[359.94,384.01],[391.88,407.51]]){
  flat(0xaca89e,K.pave,-63.096,.024,(a+b)/2,5.095,b-a);
  flat(0xb0a490,K.stone,-60.811,.028,(a+b)/2,.235,b-a);
  if(b-a>15)hedge(s,api,-66.49,(a+b)/2,1.66,b-a-3.1,.627)
 }
 for(const Z of [293.7,307.31,319.48,331.59,343.12,354.33,365.07,375.83,386.64,395.31,403.74]){
  verge(s,-45.53,Z,0,0,true);block(-45.53,Z,.42,.42,.43)
 }
 for(const z of [294.27,320.09,343.76,365.77,376.58,395.96,404.42]){
  verge(s,-64.45,z,0,0,true);block(-64.45,z,.39,.39,.42)
 }
 for(const [i,z] of [302.37,322.64,345.51,367.28,387.46,405.46].entries()){
  lamp(s,-49.018,z,-1.81,0,7.81);
  if(i!==4)lamp(s,-61.078,z,1.81,0,7.81);
  drain(s,-49.88,z-2.5);drain(s,-60.094,z+1.1);
  cover(s,-56.81,z-4.82)
 }
 for(const z of [337.28,341.84]){
  box(0x706e65,K.stone,-41.012,-.016,z,.52,.89,.5);
  box(0xffdaa1,K.glow,-41.012,.868,z,.431,.15,.411);
  box(0x5d564d,K.frame,-41.012,1.02,z,.594,.075,.562);
  glow(-40.891,z,4.56,3.44,.73);block(-41.012,z,.51,.51,.4)
 }
 flat(0xc6c1b6,K.pave,-44.72,.033,339.563,8.91,3.56);
 crossing(s,-54.99,339.59,15);
 for(const z of [293.68,381.63])roadHump(s,-54.99,z,10.799,-.118);
 for(const z of [322.98,364.57,397.49])for(const d of [-1,1])speedMark(s,-54.99+d*2.72,z);
 for(const [a,b] of [[295.38,310.33],[312.84,327.64],[351.6,366.94],[370.11,383.5],[386.96,399.61]]){
  flat(0x56693e,K.grass,-41.986,.021,(a+b)/2,1.84,b-a);
  hedge(s,api,-41.994,(a+b)*.5,1.62,b-a-.216,.42)
 }
 for(const z of [295,348.2,392])glow(-37.81,z,5.23,8.16,.26);
 for(const z of [269.6,278.9])tree(-43.84,z,10.97,3.33);
 bikes(s,api,-42.55,279.88,7,2,.919,.029,[5]);
 bikes(s,api,-42.24,329.76,5,2,.933,.026,[1]);
 for(const j of [0,1]){
  const z=378.81+j*8.63;
  s.sedan(-50.821,z,-.121,3,j?0xb7bec2:0x394756,false,1,.019);
  for(const a of [-1,1])flat(0xdedbc8,K.plain,-51.08,-.105,z+a*3.38,2.62,.077)
 }
}
