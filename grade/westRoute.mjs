// Centre positions of the nine parked cars, shared by geometry and shadow.
export const westBays=[-231,-239.2,-254.5,-262.6,-286.8,-295.7,-311.2,-321.3,-339.6];

// Metric walking views, ordered from the gym to the outside of the west portal.
// Keep new views appended so campus photo links keep their original numbers.
export const westViews=[
 ['体育馆往西门',null,[-57.4,1.67,80,-16,-5.32,165,62]],
 ['斑马线转角',null,[-56.35,1.67,109,-70.3,1.09,123.4,67]],
 ['林荫车道',null,[-90.5,1.67,121,-164,-2.08,122.8,61]],
 ['圆弧门厅',null,[-130.4,1.67,121.4,-141,3.61,100,66]],
 ['十字路口',null,[-207.24,1.67,120.97,-280,-4.94,119.07,66]],
 ['树池步道',null,[-256.98,1.67,116.36,-315,-1.93,128,63]],
 ['石球前庭',null,[-371.8,1.67,121.6,-403.5,2.31,137,64]],
 ['西门门岗',null,[-415.3,1.67,123.23,-429,.93,125.39,72]],
 ['回望门岗',null,[-436.42,1.67,121.95,-426,1.39,123.3,68]],
 ['门外树道',null,[-460.55,1.67,122.1,-500,-1.05,122,61]],
 ['临街楼洞',null,[-486,1.67,122.1,-496,1.97,120.9,66]],
 ['从西门进校',null,[-508.2,1.67,122.1,-488.4,4.82,122.1,64]]
];
const origin=([,,[x,,z]])=>[x,z];
export const westTrail=[origin(westViews[0]),[-56.35,108.9],[-56.87,113.47],[-58.41,116.09],
 [-61.57,118.43],[-66.42,120.53],[-72.26,122.1],[-218.35,122.1],[-356.97,122.1],
 [-428,122.1],[-496.8,122.1],origin(westViews.at(-1))];

// From the paving stop, stay on the tree-lined north footway up to the lodge.
// Cross at the mouth of the branch, then pass through the centre of the canopy.
const footway=[origin(westViews[5]),[-273.94,116.36],[-352.7,116.36],[-405.32,116.36],
 [-406.69,116.69],[-407.57,118.36],[-410.23,121.4],[-412.8,122.1],...westTrail.slice(-3)];
// Approaching the lodge from the street, use the open centre too. The general
// shortest-path solver can otherwise choose the pavement behind the columns.
const inbound=[origin(westViews[8]),...westTrail.slice(0,-2).reverse()];
const outward=[origin(westViews[7]),[-422.19,122.1],...westTrail.slice(-3)];
const turn=[origin(westViews[1]),...westTrail.slice(2)];
const routes=[westTrail,westTrail.slice().reverse(),footway,inbound,outward,turn];

// Apply only to these pairs of endpoints. A manual walk, a map pick or an
// obstruction still falls back to the ordinary campus pathfinder.
export function westCourse(nav,from,to){
 const close=(a,b,d)=>Math.hypot(a[0]-b[0],a[1]-b[1])<d;
 const line=routes.find(path=>close(path[0],from,.71)&&close(path.at(-1),to,.12));
 if(!line)return;
 for(let i=1;i<line.length;i++)if(!nav.clear(i===1?from:line[i-1],line[i],.37))return;
 return line.slice(1)
}
