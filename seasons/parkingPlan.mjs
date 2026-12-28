// Static, surveyed-site metres. Yaw is clockwise from north. The same list
// feeds the instances and walk/drive obstacles. No meshes or RNG at import.
import {SX,SZ} from '../grade/survey.mjs';
import {bayRows,bayWidth,lotHeight} from '../grade/southeastPlan.mjs';
import {firstHallPlan as first} from '../grade/firstHallPlan.mjs';
import {secondHallPlan as second} from '../grade/secondHallPlan.mjs';

const {PI,sin,cos,abs}=Math, E=PI/2;
export const parkingSpaces=[];
const white=0xf0eee6,pearl=0xe8ebef,silver=0xb1b9c1,slate=0x343f4a,black=0x232b34;
const cycles=[0x4b6774,0xf2b946,0x4c5156,0x78b9af,0xb44e43,0x407dbe,0x95a1ab,0xe4b2b1];
const mopeds=[0x374151,0xf2e7cf,0x806e6e,0xa6bfbb,0x48566a,0xb0a9a9];
function add(area,shape,x,z,yaw,color,base){
 parkingSpaces.push({area,kind:shape==='bike'||shape==='scooter'?'bike':'car',shape,x,z,yaw,color,base})
}
function cyclesAt(area,row,yaw,slots,base){
 // Indices are selected by hand. Negative indices (one-based) are scooters.
 for(const id of slots){
  const scooter=id<0,k=scooter?-id-1:id,[x,z]=row(k);
  const seed=parkingSpaces.length+3*k;
  const palette=scooter?mopeds:cycles;
  add(area,scooter?'scooter':'bike',x,z,yaw+(seed%5-2)*.007,palette[(seed*7+Math.floor(seed/3)+3)%palette.length],base)
 }
}

// Film 1. Inside the river apron, behind the two ride cars and parallel
// to the coach. The narrow service alley at the library stays clear.
add('river','van',91,-96.913,2.631,white,-.058);

// Film 2. Two spaces left between the existing avenueCorner bikes. Do
// not overlay an entire second row on the built-in turquoise/yellow rack.
add('fence','bike',-502.79,-265.38-.612,E,0x5aa99b,.04);
add('fence','bike',-502.79,-251.216+1.224,E,0xeabb42,.04);

// Film 3. Shop under the north stair, inside the shoulder between the
// white edge stripe (x=-514.978) and the stone kerb (x=-510.415).
add('bridge','suv',-511.96,100.31,.012,black,-.091);
add('bridge','sedan',-511.95,105.72,-.01,silver,-.091);

// Film 4. gateWalk used the old survey grid. Put a wheel *between* the
// two neighbouring U stands instead of centring it on a steel hoop.
const water='water';
add(water,'suv',SX(-85.424),SZ(-171.22),E+.009,black,.042);
add(water,'van',SX(-63.8),SZ(-171.22),-E-.011,pearl,.042);
cyclesAt(water,i=>[SX(-85.981+(i-3.5)*.765),SZ(-168.35)],PI,[0,1,-3,4,5,6,-8],.042);
cyclesAt(water,i=>[SX(-63.317+(i-3)*.765),SZ(-168.216)],PI,[0,-2,2,3,4,6],.042);
cyclesAt(water,i=>[SX(-99.509),SZ(-159.56+(i-5.5)*.765)],E,[0,-2,2,4,5,7,8,-10,11],.043);
// The short U-stand at the north gate straddles a raised tree bed.
// Leave it empty so neither wheel clips the kerb or the entry path.

// Film 5. The teaching halls use wheelRack. Keep a few gaps for the
// differently spaced steel loops and leave the door axes and aisles free.
function rack(area,x,z,count,slots,back=false){
 cyclesAt(area,i=>[x+(i-(count-1)/2)*.604,z+(back?-.784:.784)],back?PI:0,slots,.034)
}
rack('first',first.axis-41.73,first.south+2.35,6,[0,1,3,4,5]);
rack('first',first.axis-34.72,first.south+2.35,9,[0,2,3,4,6,7]);
rack('second',second.axis+45.084,second.wing+2.829,8,[0,1,2,4,6]);
rack('second',second.axis+36.434,second.wing+2.829,8,[1,3,4,5,7]);
rack('hall',-237.77,SZ(318)-2.04,8,[0,1,2,4,5,7],true);
rack('hall',-215.881,SZ(318)-2.04,8,[0,2,5,6,7],true);
for(const [i,shape,c] of [[0,'van',pearl],[1,'sedan',slate],[3,'suv',white],[4,'compact',0xc2613d]]){
 add('hall',shape,second.axis+6.84+2.643*(i+.5),330.48,.009*(i-2),c,.026)
}
// Looking south towards the north steps. Preserve both through paths.
add('hall','sedan',-231.89,331.02,-E+.01,black,.026);
add('hall','suv',-215.48,331.23,E-.008,silver,.026);
add('hall','van',-231.99,334.28,E+.012,white,.026);

// The trellis and the west academic walk have sideways parking hoops.
for(const [z,slots] of [[349.71,[0,2,3,4,6,7]],[373.35,[0,1,3,5,6,8]]])
 cyclesAt('garden',i=>[-362.045,z+(i-4)*.63],-E,slots,.036);
add('garden','compact',-356.84,347.75,-.004,white,.017);
for(const z of [193.52,212.32])
 cyclesAt('west',i=>[-351.53,z+(i-2.5)*.63],-E,[0,2,4,5],.036);

// Daytime approach from the southeast gate towards the first teaching
// building. Index the lines in the same order as the painted bays.
// Keep through lanes clear and leave gaps at the southern turning heads.
for(const [row,slot,model,color] of [
 [0,0,'van',silver],[0,2,'sedan',white],[0,4,'suv',pearl],
 [1,1,'suv',silver],[1,2,'sedan',pearl],[1,4,'sedan',slate],
 [2,3,'suv',black],[3,1,'sedan',white],[3,4,'sedan',0x754647],
 [4,0,'sedan',slate],[4,3,'van',white],[4,4,'suv',black],
 [5,1,'suv',silver],[5,2,'sedan',white],[5,5,'sedan',pearl],
 [6,1,'sedan',black],[7,0,'suv',white],[7,3,'sedan',slate],
 [8,1,'sedan',silver],[8,4,'suv',pearl],[9,0,'sedan',white],
 [9,3,'sedan',slate],[10,1,'suv',silver],[10,2,'sedan',white],
 [11,2,'suv',black],[11,4,'sedan',pearl]
]){
 const [x,z,,d]=bayRows[row];
 add('southeast',model,x,z+(slot+.5)*bayWidth,d*E+((row+slot)%3-1)*.013,color,lotHeight)
}

// Half extents include mirrors, bumpers and handlebars. Unlabelled vehicles
// are the original ride stations and retain their existing dimensions.
const halfSize={
 car:[1.018,2.16],cycle:[.302,.891],sedan:[1.018,2.166],suv:[1.018,2.166],
 compact:[.98,1.98],van:[.984,2.235],scooter:[.314,.854],bike:[.286,.876]
};
export function parkingBounds({kind,x,z,yaw,shape}){
 const [a,b]=halfSize[shape??(kind==='car'?'car':'cycle')];
 const w=abs(cos(yaw))*a+abs(sin(yaw))*b,d=abs(sin(yaw))*a+abs(cos(yaw))*b;
 return [x-w,z-d,x+w,z+d]
}
