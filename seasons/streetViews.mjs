// Extras come after the field album. Authored in surveyed metres, each
// position has a short, reversible walk past the curb or planted strip.
export const streets=[
 ['经管院街角',[-353.7,1.67,355.8,-359,0.91,349,52],[-356.12,342.01]],
 ['水院车架',[-91,1.67,-179.7,-99,1.19,-182.5,53],[-103.61,-173.63]],
 ['教学楼车位',[-293.5,1.67,323.4,-284,1.56,330,51],[-279.6,325.06]],
 ['马锦明楼北',[-224.6,1.67,316.9,-227,1.5,333,59],[-223.01,330.81]],
 ['天桥路侧',[-508.51,1.67,112,-512.54,1.09,102,55],[-510.2,98.1]]
];
export const groves=[
 ['西区林荫道',[-417.98,1.67,114.76,-420.52,0.08,113.71,55],[-431.91,116.11]],
 ['红砖楼下',[-193.36,1.67,265.76,-211.8,4.42,273.67,65],[-207.36,265.76]],
 ['北区绿带',[-96,1.59,-297,-115.4,2.29,-286.75,66],[-96,-311]],
 ['体育馆南路',[-18.62,1.67,262.2,-22.8,.72,260.18,54],[-29.22,253.05]],
 ['广场树池',[17.6,1.59,52,15.8,0.12,47.8,58],[18.77,38.05]]
];

export function streetViews(stations){
 const groups=[],targets=[];
 for(const [label,entries] of [['路旁与车架',streets],['林下与草坪',groves]]){
  const ids=[];
  for(const [name,pose,end] of entries){
   targets.push([stations.length,end]);ids.push(stations.push([name,null,pose]))
  }
  groups.push([label,ids])
 }
 return {groups,targets}
}
