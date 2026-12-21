// Coordinates are final survey metres. A stop has one origin, one view
// direction and the remainder of its walk. Keep the original hash order.
const entrance=[
 [-46.19,440.24],[-44.81,436.84],[-44.48,434.1],[-44.48,421.48],[-43.94,419.78],
 [-42.53,418.45]
];
const turn=[
 [-40.27,417.66],[-29.41,417.66],[-4.1,417.66],[-1.82,417.22],[0.04,415.46]
];
const lane=[
 [0.94,412.79],[1.05,400]
];
const garden=[
 [1.05,371.98],[1.64,369.76],[3.53,367.31],[5.37,366.52],[11.6,366.52],
 [15.26,368.44],[40.55,368.52],[53.95,369.41]
];
const dorm=[
 [64.1,370.9],[75.4,372.18],[82.3,372.95],[88.18,372.84],[93.8,371.74],
 [96.64,369.91],[97.59,367.68],[97.86,365.18],[98.41,363.08],[99.5,361.11],
 [101.39,359.68]
];
const clock=[
 [103.9,358.72],[109.39,358.6],[116.37,358.19],[120.31,356.4],[124.67,354.51]
];
const corner=[
 [146.83,354.51]
];
const redBrick=[
 [158.33,354.51],[161.41,353.91],[163.67,352.11],[165.11,349.83]
];
const alley=[
 [165.31,345.21],[165.31,313.17],[165.31,297.2]
];
const college=[
 [165.31,281.28],[165.31,263.51],[165.31,257.64],[166.09,254.35],[168.28,252.33],
 [172.25,251.11],[202.22,251.11],[205.41,251.29],[207.25,252.18],[208.33,253.73],
 [208.29,255.62],[206.49,257.06],[203.45,257.38],[194.45,257.38],[171.65,257.38],
 [164.54,257.38],[161.33,256.63],[158.7,255.1],[155.3,252.79],[151.07,251.84]
];
const track=[
 [145.41,251.11],[80.53,251.11]
];
const station=[
 [7.45,251.11],[4.85,250.47],[2.94,249.41],[1.34,247.15],[1.27,239.9],
 [0.71,236.77],[-0.67,234.38],[-3.56,232.2],[-5.5,228]
];
const court=[
 [-10.5,207],[-16.8,197.22],[-18.63,192.14],[-19.54,187.01],[-19.37,183.56],
 [-18.8,181.89],[-17.989,181.23],[-16.57,181.05]
];

const stadium=[...station,...court];
const southernRoad=[...track,...stadium];
const pastCollege=[...college,...southernRoad];
const alongFence=[...alley,...pastCollege];
const aroundCorner=[...corner,...redBrick,...alongFence];
const pastClock=[...clock,...aroundCorner];
const hall=[...dorm,...pastClock];
const forecourt=[...garden,...hall];
const pastMinzhu=[...lane,...forecourt];
const turnRight=[...turn,...pastMinzhu];
export const eastTrail=[...entrance,...turnRight];

// The direct avenue, two cross-court lanes and the accessible rear lane
// of the college are independent of the longer, pedestrian-gate walk.
const avenue=[
 [-53.6,441.5],[-53.6,433],[-54.29,429.18],[-54.99,417.68],[-54.99,316],
 [-54.99,257],[-54.51,237.19],[-52.93,234.11],[-50.15,232.32],[-46.31,231.57],
 [-42.96,229.94],[-40.08,229.92],[-36,224.51],[-24.3,213.32],[-18.41,206.39],
 ...court.slice(1)];
const rear=[
 [169.29,286.67],[173.58,286.1],[184.33,286.1],[189.922,286.1],[196.12,286.1],
 [225.1,286.12],[234.72,286.12],[237.27,285.19],[238.07,283.5],[238.07,259.75],
 [237.41,256.89],[235.62,254.98],[232.45,253.41],[219,252.36],[206.62,251.46],
 [202.22,251.11],[180,251.11],...southernRoad];
const service=[
 [1.17,355],[1.17,346.72],[1.17,334],[1.17,251],...stadium.slice(4)];
const central=[
 [79.97,354.51],[79.97,345.23],[78.92,316.2],[78.92,258],[78.1,254.3],
 [76.14,252.18],[72.31,251.11],...stadium];

// Follow the filmed direction as well. From the shuttle, take the
// opening between the red posts and stay beside the yellow benches.
// The short ramp walk uses the same landing and steps as manual walking.
const northHall=[
 [165.31,263.51],[166.27,260.71],[168.51,258.44],[171.65,257.38],[188.47,257.38],[196.1,257.38],
 [200.71,257.1],[203.53,256.73],[205.07,257.02],[206.13,257.63],[206.62,258.41]];
const pastBenches=[
 [1.17,334],[1.17,346.71],[1.24,349.69],[2.4,352.31],[4.77,353.95],
 [8.64,354.53],[48.19,354.53],[79.34,354.53],[99,354.53],[115.47,354.53],
 ...corner,...redBrick,...alley,college[0],...northHall];
const fromBus=[
 [-21.72,244.42],[-13.5,244.56],[-11.37,244.656],[-8.51,244.656],
 [-3.44,244.64],[-1.22,245.74],[0.53,247.74],[1.17,251],...pastBenches];
const ramp=[
 [180.78,257.44],[182.57,257.69],[183.87,258.42],[184.57,259.57],[184.58,261.5],
 [184.86,262.38],[185.78,262.76],[197.42,262.76],[200.84,262.66],[203.21,262.38],
 [205.39,261.91],[206.21,261.33],[206.62,260.51],northHall.at(-1)];

const stops=[
 ['东南门漫步',eastTrail,[-49.21,2.71,425.32,65]],
 ['进门右转',turnRight,[-.2,3.88,414.11,62]],
 ['民主楼东侧',pastMinzhu,[7.04,5.56,375,62]],
 ['公寓西角',forecourt,[51,10.9,384.31,65]],
 ['一号公寓',hall,[85,5.12,388.28,65]],
 ['校钟灯阶',pastClock,[107.77,2.19,368.7,60]],
 ['球场长椅',[[120.51,354.51],...aroundCorner],[168,4.4,350.1,63]],
 ['红砖楼口',[...redBrick,...alongFence],[179.94,5.4,339,64]],
 ['球场东巷',alongFence,[165.2,2.56,306,62]],
 ['学院后院',rear,[190,3.42,289.41,66]],
 ['国际学院西',pastCollege,[176.92,8.21,271.75,70]],
 ['国际学院北厅',[[193.5,245.61],[180,251.11],...southernRoad],[201.04,4.02,262.84,66]],
 ['操场南沿',southernRoad,[87,2.4,251,60]],
 ['体育馆南门',track.slice(1).concat(stadium),[37,4.74,246.2,63]],
 ['校车站口',stadium,[-21,2.67,243,60]],
 ['体育馆回程',eastTrail.slice().reverse(),[-18.41,3.57,212.66,64]],
 ['主路直达',avenue,[-54.9,3.13,423.33,60]],
 ['主路回校门',avenue.slice().reverse(),[4.88,6.41,207.38,70]],
 ['球场西巷',service,[.4,2.3,333,62]],
 ['球场中路',central,[75,4.76,280.4,60]],
 ['校车站到学院',fromBus,[-11.22,1.98,244.08,69]],
 ['路桩望公寓',pastBenches,[10,3.9,384,61]],
 ['北厅坡道',ramp,[191.24,2.22,262.55,63]]
];
export const eastViews=stops.map(([name,[[x,z]],look])=>[name,null,[x,1.67,z,...look]]);
export const eastTargets=stops.map(([,line])=>line.at(-1));

// Apply only to exact pairs of stops. Map picks, manual detours or changes
// to the obstacle layout still use the campus-wide shortest path.
const walks=new WeakSet();
const near=(a,b,r)=>Math.hypot(a[0]-b[0],a[1]-b[1])<r;
export function eastCourse(nav,index,from,to){
 const line=stops[index]?.[1];
 if(!line)return;
 const reverse=near(to,line[0],.12);
 const points=reverse?line.slice().reverse():line;
 if(!near(from,points[0],.71)||!near(to,points.at(-1),.12))return;
 for(let i=1;i<points.length;i++){
  if(!nav.clear(i===1?from:points[i-1],points[i],.37))return
 }
 const path=points.slice(1);
 walks.add(path);
 return path
}

// Look a few metres ahead through bends. Blend toward visible landmarks as
// they enter the forward field, never turning back to follow one behind us.
// Mouse or touch rotation takes precedence for the rest of the walk.
const landmarks=[
 // x, z, height above the eye, range, weight
 [18,387,9,61,.43],[48,387,6.4,34,.36],[83.36,385.77,5.74,31,.91],[107.77,368.7,1.04,19,.9],
 [178,338,4.01,24,.34],[177,270.9,8.8,31,.88],[206.62,262.94,2.18,30,.91],
 [48.63,235.6,4.23,38,.75],[-15.32,243.24,1.32,30,.52],[6.88,195.74,9.59,45,1]
];
export function eastGaze(path,[x,z]){
 if(!walks.has(path))return;
 let u=x,v=z,left=4.23;
 for(const [a,b] of path){
  const d=Math.hypot(a-u,b-v);
  if(d>left){u+=(a-u)*left/d;v+=(b-v)*left/d;break}
  left-=d;u=a;v=b
 }
 let yaw=Math.atan2(u-x,z-v),pitch=.046;
 for(const [a,b,h,range,weight] of landmarks){
  const d=Math.hypot(a-x,b-z);
  if(d>=range)continue;
  const turn=Math.atan2(a-x,z-b)-yaw;
  const dot=Math.cos(turn);
  const t=weight*Math.min(1,(range-d)/(.55*range))*Math.max(0,Math.min(1,(dot+.35)*1.65));
  yaw+=Math.atan2(Math.sin(turn),dot)*t;
  pitch+=(Math.min(.4,Math.atan2(h,d))-pitch)*t
 }
 return [yaw,pitch]
}
