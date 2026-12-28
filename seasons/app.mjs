import {roundedBox} from './roundedBox.mjs';
import {openWelcome,inWelcome,dismissWelcome,campusReady,pendingEntrance,resumeEntrance} from './arrival.mjs';
import {createRide} from './ride.mjs';
import {createCampusLife} from './campusLife.mjs';
import {shuttlePanel} from './shuttlePanel.mjs';
import {createParking} from './parking.mjs';
import {createGroundCover} from './groundCover.mjs';
import {retireGeometry} from './retireGeometry.mjs';
import {qualityPlan,loadGraphics,saveGraphics,startingGraphics} from './qualityPlan.mjs';
import {bindQualityShortcut} from './qualityShortcut.mjs';
import {storageControls} from './sceneStorage.mjs';
import {pinchButtons} from './pinchButtons.mjs';
import {watchGraphics} from './recovery.mjs';
import {arrangeMap,scaleDistance} from './mapLabels.mjs';
import {campusHUD} from './campusHUD.mjs';
import {createPlaceGuide} from './placeGuide.mjs';
import {isEnglish,onLanguage,tr} from './locale.mjs';
import {ui} from './chromeLocale.mjs';
import {englishName,shortEnglishName} from './placeEnglish.mjs';
import {viewURL,readView} from './viewLink.mjs';
import {finishTour,replaceAddress} from './shareLink.mjs';
import {nightAlbum} from './nightAlbum.mjs';
import {withRideParking} from './rideCourse.mjs';
import {loadPaths,walkTo} from './paths.mjs';
import {advance,hideLoader,fail} from './loader.mjs';
import {mapPins,bindPlaces} from './placeSearch.mjs';
import {clock,months,weathers,presets,skyRig} from './daylight.mjs';
import {commonTimes,nearestTime} from './lightSlots.mjs';
import {frameAt,duration} from './itinerary.mjs';
import {cinemaFrame,cinemaDuration,reelSeconds,reels,dissolve} from './cinema.mjs';
import {bridge} from '../grade/hallPlan.mjs';
import {altitude} from '../grade/relief.mjs';
import {handheld,sensor,traverse,trailView} from '../grade/motion.mjs';
import {navigation} from '../grade/nav.mjs';
import {neWalls,neGates} from '../grade/neBoundary.mjs';
import {drawBoundary} from './mapBoundary.mjs';
import {drawSports} from './mapAthletics.mjs';
import {drawSoutheast} from './mapSoutheast.mjs';
import {westViews,westTrail,westCourse} from '../grade/westRoute.mjs';
import {eastViews,eastTargets,eastCourse,eastGaze} from '../grade/eastRoute.mjs';
import {flightController,flightLimit} from '../grade/flight.mjs';
import {plazaSound} from '../grade/sound.mjs';
const $=id=>document.getElementById(id),view=$('view');
const {sin,cos,min,max,hypot,atan2,abs}=Math,clamp=(v,a,b)=>min(b,max(a,v));
import {SX,SZ,toSiteCamera,metric} from '../grade/survey.mjs';
const stations=[
 ['广场全景',[68,28,40,1,11,-36,46],[1,1.67,2,1,9.3,-43,67]],
 ['中轴西望',[71.9,22.3,.1,-44,19.7,-1.6,43],[21,1.67,1,-36,6,-4,68]],
 ['图书馆',null,[-5.7,1.67,-9.25,-.2,11,-42,73]],
 ['树阵花园',null,[27,1.67,18,6,7,-43,64]],
 ['体育馆',null,[-35,1.67,144,5,10,103,65]],
 ['工学院',null,[-37.83,1.67,-47.83,-75,10.68,-62.7,61]],
 ['南门正面',[-2.22,1.67,-1.4,-2.22,1.67,-45.45,32.5],[-.74,1.67,-24.5,1.1,4.92,-45,73]],
 ['盾徽广场',[-.06,2.16,8.4,.255,3.16,4.4,74],[-.06,1.67,8.4,3.27,11.63,-40,77]],
 ['三号公寓',null,[66.55,1.67,-7.21,97,16.29,-21.64,67]],
 ['东操场',null,[194,1.67,144,78,9.5,66,43]],
 ['体育馆东',null,[160,1.67,99,84,12.5,108,43]],
 ['公寓全景',null,[190,1.67,192,128,11,45,44]],
 ['图书馆西',null,[-51,1.67,-103.6,-29,4.65,-94.52,44]],
 ['北侧路口',null,[-40.82,1.67,-136.25,-107,5.8,-141.9,43]],
 ['北门',null,[-77.5,1.67,-282,-78.5,3.2,-264,49]],
 ['东南广场',null,[58.34,1.67,12.92,38.87,7.99,-10.13,58.5]],
 ['公寓门厅',null,[82.8,1.67,-14.9,97.4,3.62,-17.35,63]],
 ['东侧步道',null,[63.35,1.67,-20.3,67,3.1,-55,46]],
 ['花园西望',null,[28.33,1.67,4.11,-52,6.46,5.92,42]],
 ['阅览室',null,[23.86,1.67,-9.7,-12.36,4.94,-41,27.6]],
 ['旱喷泉',null,[-7.56,1.67,-10.42,-17.31,1.65,-1.56,45]],
 ['西南转角',null,[-26.16,1.67,-27.96,-44.34,12.55,-52.48,56.2]],
 ['西侧步道',null,[-35.36,1.67,-63.54,-30.93,5.55,-105,53]],
 ['林荫路',null,[-36.34,1.67,-115.4,-35.6,-1.66,-138,51]],
 ['工院台阶',null,[-49.95,1.67,-54.8,-74.8,6.97,-66.23,45.4]],
 ['长椅花架',null,[-35.16,1.67,-53.48,-32.28,0.63,-57.51,57]],
 ['体育馆南公交站',null,[-36.4,1.67,232.95,-19.21,2.21,230.23,62]],
 ['芒草花境',null,[-30.07,1.67,-13.7,-29.65,-7.67,-40,54]],
 ['楼间小径',null,[-31.49,1.67,-30.69,-33.18,4.04,-62,43.8]],
 ['体育馆前',null,[15.47,1.67,44.44,26.8,8.52,65,57]],
 ['操场北望',null,[197,1.67,196,111,14.61,39.1,33]],
 ['地库入口',null,[-37.32,1.67,-133.58,-17.7,2.23,-140.6,41]],
 ['林带开口',null,[-36.39,1.67,-117.14,-47.41,.23,-122.42,47]],
 ['主楼',null,[-216,1.67,393,-216,7,333,48]],
 ['西门',null,[-471,1.67,108,-487,2.14,108,50]],
 ['东门',null,[201,1.67,44.7,215,1.9,44.7,52]],
 ['东南门',null,[-50.5,1.67,400,-50.5,2.2,414,55]],
 ['老图书馆',null,[-253,1.67,192,-253,7.5,158,56]],
 ['北区家属院',null,[-173.5,1.67,-482.8,-194,5,-539,55]],
 ['公三门前路',null,[61.88,1.67,29.24,67.21,3.44,-8.1,66]]
];
for(const view of stations){view[1]=toSiteCamera(view[1]);view[2]=toSiteCamera(view[2])}
// The old #38 looked north into the library's blank side wall. Stand on
// the apron and face the actual east entrance, in final survey metres.
stations[37][2]=[-232.7,1.67,188.29,-257.42,7.6,192.6,59];
// These cameras use the same metre coordinates as the film and building study.
// Keep the familiar #2 and #8 hotkeys. The on-foot partners start on the paving.
stations[1]=['中轴西望',[91.44,24.29,-4.8,-72,22.14,6.008,43.82],[-31.43,1.67,2.53,-79.35,9.53,4.24,57]];
stations.push(
 ['三教东翼',null,[-46.07,1.67,41.333,-71.38,7.94,24.34,43]],
 ['工院南路',null,[-58.3,1.67,-.84,-89,3.62,1.63,48]],
 ['三教连廊',null,[-66.5,1.67,50,-108,4.04,49.36,46]],
 ['东庭院',null,[-90.05,1.67,50.19,-125.61,4.91,47.24,47]],
 ['三教北门',null,[-135.89,1.67,-2.43,-141.34,5.55,12.02,53]],
 ['体育馆北',null,[30,1.67,34,29,11,76,47]],
 ['林下步道',null,[-72.44,1.67,7.381,-87.44,3.46,9.51,47]]
);
// Camera locations for the west and east faces are metric. All other
// locations, exterior campus assets, street furniture and the bus are unchanged.
stations[4]=['体育馆西',[-42.411,2.217,95.67,7.3,17.564,154.88,31.63],[-42.411,1.67,95.67,7.3,14.18,154.88,53]];
stations[10]=['体育馆东',[201.642,1.967,169.284,91,40.18,189.79,51.914],[201.642,1.67,169.284,90.06,11.59,184.6,47]];
stations.push(
 ['西南全景',[-41.9,.73,242.7,7,3.356,211.723,80.24],[-41.9,1.67,242.7,7.03,9.23,195.38,59]],
 ['折板屋顶',[-143.65,94.625,313.15,45,8.38,171.29,34.76],[-26.1,1.67,221.6,7.55,14.33,190.34,59]],
 ['西门五环',[-22.91,6.86,195.69,7.09,17.16,206.71,35.62],[-22.91,1.67,195.69,7.17,10.68,201.23,62]],
 ['东面檐带',[125.68,2.965,133.16,92.56,7.34,158.6,37.93],[125.68,1.67,133.16,93.592,4.32,180.7,56]]
);
// The west-end photo was taken from the cross street, looking north-east.
stations[8]=['三号公寓',null,[72.1,1.67,6.13,100.6,15,-3.05,69]];
stations[16]=['公寓门厅',null,[85.7,1.67,-1.2,100.6,3.2,-3.02,60]];
stations[39]=['公三门前路',null,[69.78,1.67,36,70.65,1.2,-5,59]];
stations.push(
 ['男生楼西南',null,[12.42,1.67,60.305,71.6,23.84,22.9,47.6]],
 ['公三西院',[18,101,86,118,18,-6,51],[75,1.67,-2.85,98.5,11.4,-3.04,66]],
 ['南翼楼梯',null,[57.3,1.67,52,78.1,19.3,35.5,70]],
 ['公三路缘',null,[72.28,1.67,17,74.7,.46,7,54]],
 ['主路纵坡',null,[-54.29,1.67,109,-54.99,1.1,207,48]],
 ['北区坡道',null,[-112.1,1.67,-330.42,-130.2,1.39,-366,52]],
 ['水渠草坪',null,[20.534,1.67,38.421,23.346,-.41,34.286,47.087]],
 ['绿篱近景',null,[21.59,1.67,36.61,21.84,.19,34.15,47]],
 ['水畔花园',null,[22.07,1.63,36.04,26.85,.89,30.2,52]],
 ['攀岩墙全景',[176.18,1.99,61.95,166.5,1.99,39.77,49.8],[176.18,1.67,61.95,166.5,7.94,39.77,47]],
 ['岩点近景',null,[169.46,1.67,46.78,166.4,2.38,40.43,56]],
 ['岩壁俯瞰',[187,23,58,166,10,38.2,50],[172.87,1.67,46.2,166.5,7.14,39.77,72]],
 ['东侧岩道',[188.82,5.92,38.8,167.94,8.11,38,52],[186.33,1.67,46.7,168.78,7.7,37.12,55]],
 ['南翼拱廊',null,[160.74,1.67,60.32,166.62,8.03,40.11,59]],
 ['北馆侧梯',null,[11.69,1.67,56.65,12.34,1.71,78.65,50.24]],
 ['银杏近枝',[22.92,2.29,13.45,22.682,2.89,12.03,46],[23.15,1.67,14.22,22.37,3.09,11.78,51]],
 ['水畔树荫',[22.86,3.15,35.13,21.85,4.06,32.3,50],[22.6,1.67,35.97,21.66,4.31,32.27,54]],
 ['水畔园路',[17.34,2.49,35.62,11.72,2.8,18.71,49],[17.36,1.67,35.62,11.72,2.52,18.71,53]],
 ['雪径东望',[5.609,1.699,18.9501,15.609,0.5572,20.0729,54.6645],[5.609,1.67,18.95,15.609,.53,20.073,54.66]]
);
import {photoViews} from '../grade/photoViews.mjs';
import {firstDoor,firstForecourt,firstGaze,firstViews} from '../grade/firstHallPlan.mjs';
import {secondDoor,secondForecourt,secondGaze,secondViews,secondCourse} from '../grade/secondHallPlan.mjs';
import {facultyViews,facultyTargets,facultyCourse,facultyGaze,facultyForecourts} from '../grade/facultyPlan.mjs';
import {diningViews,diningTargets,diningCourse,diningGaze,diningForecourts,diningName,diningTitle} from '../grade/diningPlan.mjs';
import {academicViews,academicTargets,academicCourse,academicGaze,academicForecourts,academicTitle} from '../grade/westAcademicPlan.mjs';
import {marketViews,marketTargets,marketCourse,marketGaze,marketForecourts,shopfrontTitle} from '../grade/marketPlan.mjs';
import {gardenViews,gardenPose,gardenTargets,gardenGaze,gardenCourse,galleryPick,drawGarden} from '../grade/northGardenPlan.mjs';
const atGym=i=>i===4||i===10||(i>=47&&i<=50);
// South walk-ups use final site metres, after the legacy survey pass.
stations.push(
 ['东南门进校',null,[-54.98,1.67,444.21,-54.4,3,423.3,59]],
 ['门内路口',null,[-53.68,1.67,419.38,6,9.58,407.5,58]],
 ['公主楼全景',null,[79.41,1.67,338.55,83.3,22.6,398.1,66]],
 ['楼前广场',null,[45.6,1.67,367.55,89.3,9.2,388.4,63]],
 ['百年校钟',null,[107.5,1.67,360.85,107.77,2.02,368.7,55]],
 ['球场南沿',null,[22,1.67,350.51,54,2.26,346.92,61]],
 ['场边看馆',null,[79.06,1.67,351.3,70.9,5.58,280.4,57]],
 ['南区俯瞰',[-19,132,278,34,9,378,60],[79.33,1.67,348.75,83.36,21.5,398,68]],
 ['主楼广场',null,[-214.69,1.67,397.78,-228.49,15.6,365.5,52.15]],
 ['主席像近景',[-222.88,8.96,385.16,-223.31,9.14,381.15,32.6],[-222.1,1.67,391.54,-223.31,7.18,381.15,38.7]],
 ['国际学院',null,[206.62,1.67,244.29,206.62,7.54,268.26,63]],
 ['北厅与 ICB',null,[196.07,1.67,249.52,200.52,3.72,262.33,61.72]],
 ['学院西侧',null,[164.4,1.67,281.37,177,8.67,271.77,71.84]],
 ['操场东南角',null,[203.92,1.67,226.72,223.85,6.46,223.13,61.1]],
 ['操场东路',null,[208.01,1.67,219.41,211.75,3.17,194.24,63.7]],
 ['馆前群雕',null,[-8.017,1.67,183.38,1.36,2.47,186.94,43.9]],
 ['五环广场',null,[-16.57,1.67,180.69,6.88,11.26,195.74,66.6]],
 ['校车候车区',null,[-30.12,1.67,244.37,-13.26,1.921,244.15,76]],
 ['体育馆南路',null,[-52.3,1.67,248.4,-55.05,2.09,271.43,61.49]],
 ['球场西侧',null,[0.31,1.67,262.31,0,2.216,313.44,61]],
 ['体育馆门厅',null,[-5.82,1.67,212.44,9.34,3.64,204.26,55.3]],
 ['馆前旗台',null,[-16.03,1.67,208.06,-26.94,5.93,237.74,55.22]]
);
const westStart=stations.length;
stations.push(...westViews);
const eastStart=stations.length;
stations.push(...eastViews);
const photoStart=stations.length;
const padPhoto=n=>String(n).padStart(2,'0');
for(const {number,label,pose} of photoViews)stations.push([padPhoto(number)+' '+label,null,pose]);
// Append after the album so existing numeric bookmarks keep their original views.
const firstStart=stations.length;
const isPhoto=i=>i>=photoStart&&i<firstStart;
stations.push(...firstViews);
const secondStart=stations.length;
stations.push(...secondViews);
const gardenStart=stations.length;
stations.push(...gardenViews);
const facultyStart=stations.length;
stations.push(...facultyViews);
const marketStart=stations.length;
stations.push(...marketViews);
const diningStart=stations.length;
stations.push(...diningViews);
import {fieldRoutes} from './fieldRoutes.mjs';
import {streetViews} from './streetViews.mjs';
import {neViews} from '../grade/neViews.mjs';
import {westWalkViews} from '../grade/westWalkViews.mjs';
import {waterForecourt} from '../grade/gateWalkPlan.mjs';
const academicStart=stations.length;
stations.push(...academicViews);
const field=fieldRoutes(stations);
const street=streetViews(stations);
const northeastStart=stations.length;
stations.push(...neViews.map(([name,pose])=>[name,null,pose]));
// Append only. Camera ids are also printed in the QR links on postcards.
const westWalkStart=stations.length;
stations.push(...westWalkViews.map(([name,pose])=>[name,null,pose]));
const atAcademic=i=>i>=academicStart&&i<academicStart+academicViews.length;
const atDining=i=>i>=diningStart&&i<diningStart+diningViews.length;
const atMarket=i=>i>=marketStart&&i<marketStart+marketViews.length;
const atFaculty=i=>i>=facultyStart&&i<facultyStart+facultyViews.length;
const atGarden=i=>i>=gardenStart&&i<gardenStart+gardenViews.length;
const atSecond=i=>i>=secondStart&&i<secondStart+secondViews.length;
const northTrail=[[-112.1,-330.42],...[[ -118.2,-357.8],[-126.3,-382.2],[-155.8,-438],[-173.5,-482.8],[-193.1,-530.9]].map(metric)];
const stroll=new Map([
 ...firstViews.map((_,i)=>[firstStart+i,firstDoor]),
 ...secondViews.map((_,i)=>[secondStart+i,secondDoor]),
 ...gardenTargets.map((goal,i)=>[gardenStart+i,goal]),
 ...facultyTargets.map((goal,i)=>[facultyStart+i,goal]),
 ...marketTargets.map((goal,i)=>[marketStart+i,goal]),
 ...diningTargets.map((goal,i)=>[diningStart+i,goal]),
 ...academicTargets.map((goal,i)=>[academicStart+i,goal]),
 ...field.targets,...street.targets,
 ...neViews.map(([, ,end],i)=>[northeastStart+i,end]),
 ...westWalkViews.map(([, ,end],i)=>[westWalkStart+i,end]),
 ...eastTargets.map((goal,i)=>[eastStart+i,goal]),
 ...westViews.map((_,i)=>[westStart+i,i===westViews.length-1||i===8?westTrail[0]:westTrail.at(-1)]),
 [70,[-54.95,411.1]],
 [71,[0.15,417.6]],
 [72,[84,379.33]],
 [73,[83.34,383.12]],
 [74,[112.24,373.5]],
 [75,[75.18,351.39]],
 [76,[79,257.81]],
 [77,[83.35,382]],
 [78,[-217,377.1]],
 [79,[-229.51,378.74]],
 [80,[206.62,262.03]],
 [81,[186.13,262.78]],
 [82,[189.1,253.89]],
 [83,[208.94,218.38]],
 [84,[208.68,174.21]],
 [85,[-2.1,193.8]],
 [86,[-5,201.8]],
 [87,[-17.41,242.13]],
 [88,[-54.93,294]],
 [89,[0.99,350.2]],
 [90,[6.94,205.06]],
 [91,[-17.42,242.03]],
 [26,[-17.44,242.036]],
 [65,[13.52,70.12]],
 [60,[169.57,46.94]],[61,[163.41,46.19]],[62,[172.1,35.65]],[63,[174.04,44.35]],[64,[168.02,46.21]],
 [57,[22.45,26.29]],[58,[21.62,32.27]],[59,[26.2,33.57]],
 [51,[68.95,60.24]],[52,[97.49,-3.04]],[53,[72.65,34.4]],[54,[70.65,-3.02]],[55,[-54.99,338.1]],[56,northTrail.at(-1)], [8,[97.84,-3.02]],[16,[97.84,-3.02]],[39,[70.65,-34.1]],
 [4,[-4.29,166.66]],[10,[105,186.3]],[47,[-2,193.83]],[48,[-4,169]],[49,[-2,204]],[50,[102.23,188.47]],
 [1,[-140.17,8.751]], [40,[-68.9,50.11]], [41,[-127.43,.16]],
 [42,[-123.62,49.907]], [43,[-122.14,49.75]], [44,[-140.18,8.63]],
 [45,[46.41,67.32]], [46,[-140.19,8.24]]
]);
const exitIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg>';
const touch=matchMedia('(pointer:coarse)').matches;
// One entry point. Old deep links select the same presets as the in-page controls.
import {campus,startsFor,localName} from './campus.mjs';
const starts=new Map([
 ...field.starts,
 ...startsFor({base:0,first:firstStart,second:secondStart,garden:gardenStart,faculty:facultyStart,market:marketStart,dining:diningStart,academic:academicStart})
]);
async function start(webgl,starter,profile,guard){
 if(guard.lost)return;
 const {device,constrained}=profile;
 view.dataset.device=device;
 const search=new URLSearchParams(location.search);
 const startKey=search.get('start')||location.pathname.split('/')[1];
 // Enter on foot at the library. Named links retain their own time and view.
 const [initialStation,year,minutes,weather,glPreset]=starts.get(startKey)??[2,1,600,0,0];
 let homeStation=initialStation,homeSky=[year,minutes,weather];
 const renderer=webgl?await import('./webgl/engine.mjs'):await import('./engine.mjs');
 if(guard.lost)return;
 const {recovery}=profile;
 let preferred=profile.options??recovery?.snapshot?.graphics??loadGraphics();
 // Do not immediately rebuild the same high-memory configuration after
 // a device loss. The lighter profile is for this visit only.
 const options=startingGraphics(preferred,recovery);
 const graphics=qualityPlan({webgl,touch,device,options});
 if(webgl){
  $('rendererName').textContent='WebGL 2';
  $('calendarToggle').title='光照预设（L）';
  $('calendarToggle').setAttribute('aria-controls','cameraBox');
  $('openSky').hidden=true;
  $('quickViews').open=true;
 }
 function lightChange(state,id){
  view.dataset.light=state;
  view.dataset.slot=id;
  $('retryLight').hidden=state!=='failed';
  if(state==='failed')hint('当前使用基础光照，可在相机面板重试');
  if(state==='ready'){changed=true;engine.discontinuity()}
 }
 const hasStarter=!!starter;
 const store=storageControls({device,constrained,touch,recovery,webgl});
 const engine=await renderer.init(view,graphics.level.preset,starter,lightChange,advance,{device,constrained,store});
 starter=null;
 if(guard.lost)return;
 const {cam,data,T}=engine,nav=navigation(withRideParking(data));
 let mesh=null;
 const loadMesh=()=>loadPaths().then(m=>{
  if(guard.lost||mesh===m)return;
  mesh=m;journey?.refreshRoute()
 }).catch(()=>{ /* Live clearance checks remain available without an offline mesh. */ });
 const flight=flightController(data.bounds,engine.scene.children);
 const ride=createRide(engine,nav);
 const cover=createGroundCover(engine,nav),parking=createParking(engine,nav);
 // Freeze both spatial queries while every CPU-side triangle is still live.
 flight.prime();cover.prime();
 const geometry=retireGeometry(engine,view);
 const life=createCampusLife(engine,nav,constrained);
 // Reuse the same transform for the main view, captures and the guided film.
 const area={x:0,y:0,z:0,season:1,minutes:813,weather:0,lamp:0,mode:0,quality:0,active:false};
 function paintFrame(dt,onFoot,moving,save=false,elapsed=dt){
  area.x=cam.position.x;area.y=cam.position.y;area.z=cam.position.z;
  area.active=moving&&!save;
  area.quality=mode===2?0:graphics.ground;
  cover.update(area);
  area.quality=graphics.level.density;
  parking.update(area);
  const streetMotion=life.draw(area);
  engine.render(dt,onFoot,moving,save,elapsed,streetMotion);
  geometry.sweep()
 }
 let journey=null,guide=null,originPlan=null,brakeFor=0,album=null;
 const startLight=Number(search.get('light')??([48,49].includes(+location.hash.slice(1))?'1':[11,51].includes(+location.hash.slice(1))?'0':'4'));
 let calendar=[1,813,0],keeping=false,busy=false;
 const evening=m=>m<0?skyRig(...calendar).lamp>.42:m===1||m>=5;
 $('device').textContent=engine.gpu.replace(/^ANGLE \([^,]+, /,'').replace(/ \(0x[0-9A-F]+\).*| Direct3D.*$/i,'');
 let mode=0,place=0,walk=false,yaw=0,pitch=0,FOV=46,p=[0,0],groundY=0,target=new T.Vector3(),distance=0;
 let keys=new Set(),path=[],stick=[0,0],velocity=[0,0],rotated=false;
 let touches=new Map(),lastPinch=0,tap,stickId=-1;
 let changed=true,settled=0,prev=performance.now(),hintTimer,actualFov=45;
 const rig=handheld(),{optics}=rig,sound=plazaSound(()=>{
  audioState(false);hint('浏览器未能开启声音')
 });
 const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(reduceMotion)optics.sway=0;else if(touch)optics.sway=.52;
 const filmDefaults={grain:.52,bloom:.67,vignette:.73,falloff:.22};
 Object.assign(optics,filmDefaults);
 let personalFov=optics.fov;
 let focusCourt=false,guided=false,paused=false,cruise=0,progress=0,capture=false;
 const lockMouse=()=>document.pointerLockElement===view;
 const focusView=()=>view.focus({preventScroll:true});
 const knobs=[
  ['height','视线高度',1.25,1.95,.01,x=>x.toFixed(2)+' m'],
  ['fov','垂直视角',26,102,1,x=>Math.round(x)+'°'],
  ['sway','步行晃动',0,1.7,.05,x=>Math.round(x*100)+'%'],
  ['sensitivity','鼠标灵敏度',.25,2.5,.05,x=>Math.round(x*100)+'%'],
  ['bloom','高光辉光',0,1.8,.01,x=>Math.round(x*100)+'%'],
  ['falloff','近景虚化',0,1.6,.01,x=>Math.round(x*100)+'%'],
  ['vignette','暗角',0,1.6,.01,x=>Math.round(x*100)+'%'],
  ['grain','胶片颗粒',0,2,.05,x=>Math.round(x*100)+'%'],
  ['ev','曝光补偿',-2,2,.1,x=>(x>0?'+':'')+x.toFixed(1)+' EV']
 ];
 const controls=knobs.filter(([key])=>!webgl||!['bloom','falloff','vignette'].includes(key)).map(([key,txt,min,max,step,fmt])=>{
  let label=document.createElement('label'),input=document.createElement('input'),output=document.createElement('output');
  Object.assign(input,{type:'range',min,max,step,value:optics[key],id:'set-'+key});input.setAttribute('aria-label',txt);
  label.append(txt,input,output);$('sliders').append(label);
  function sync(){input.value=optics[key];output.textContent=fmt(optics[key])}
  input.oninput=()=>{optics[key]=Number(input.value);if(key==='fov')personalFov=optics.fov;sync();changed=true};
  sync();return sync
 });
 function collapseSky(){
  $('calendar').hidden=true;$('calendarToggle').setAttribute('aria-expanded','false')
 }
 function toggleSky(event){
  if(webgl){releaseForPanel();cameraMenu();return}
  const open=$('calendar').hidden;
  closePanels();
  if(!open){focusView();return}
  releaseForPanel();
  document.body.classList.remove('hide');
  resetKeys();$('calendar').hidden=false;
  $('calendarToggle').setAttribute('aria-expanded','true');
  $('calendar').scrollTop=0;
  if(!event?.detail)switchTime.find(b=>b.tabIndex===0).focus()
 }
 function cameraMenu(show=$('cameraBox').hidden||$('cameraBox').classList.contains('quickQuality')){
  $('cameraBox').classList.remove('quickQuality');
  if(show&&flight.height)resetKeys();
  if(show)collapseSky();
  if(show&&!$('mapBox').hidden)mapToggle(false);
  $('cameraBox').hidden=!show;$('camera').setAttribute('aria-expanded',String(show));
  if(webgl)$('calendarToggle').setAttribute('aria-expanded',String(show));
  if(show){chooseGroup(currentGroup(place));showRate();$('cameraBox').scrollTop=0;$('save').focus({preventScroll:true})}
  else focusView()
 }
 function closePanels(){
  collapseSky();
  if(!$('cameraBox').hidden)cameraMenu(false);
  if(!$('mapBox').hidden)mapToggle(false)
 }
 $('camera').onclick=()=>cameraMenu();
 bindQualityShortcut({cameraMenu,releaseForPanel});
 $('advanced').ontoggle=()=>{
  if($('advanced').open&&!$('cameraBox').hidden){
   showRate();$('advanced').scrollIntoView({block:'start'})
  }
 };
 function audioState(on){
  const btn=$('audio');
  btn.setAttribute('aria-pressed',String(on));btn.title=on?'关闭环境声':'开启环境声'
 }
 $('audio').onclick=async()=>{
  closePanels();focusView();
  const btn=$('audio');btn.disabled=true;
  try{
   audioState(await sound.toggle(area))
  }catch{hint('浏览器未能开启声音')}
  finally{btn.disabled=false}
 };
 function bikeBell(){
  if(ride.kind!=='bike')return;
  if(!sound.ring())hint('点下方扬声器开启环境声，就能按铃了')
 }
 $('save').onclick=()=>{cameraMenu(false);capture=true};
 let printing=false;
 function makeCard(){
  if(capture||printing)return;
  releaseForPanel();closePanels();resetKeys();
  // Keep the caption, file name and share link in the same language while
  // toBlob and the lazy-loaded print dialog are still pending.
  $('localeToggle').disabled=true;
  printing=true;capture=true
 }
 $('postcard').onclick=makeCard;
 async function printFrame(blob,frame){
  try{
   if(guard.lost)return;
   if(!blob)throw Error('没有读取到画面');
   const {openCard}=await import('./postcard.mjs');
   if(guard.lost)return;
   const dialog=openCard(blob,frame);
   await new Promise(done=>dialog.addEventListener('close',done,{once:true}))
  }catch(error){console.warn('明信片未生成',error);hint('未能生成明信片，请稍后重试')}
  finally{printing=false;$('localeToggle').disabled=false;if(!guard.lost)focusView();changed=true}
 }
 function saveFrame(){
  // Read the freshly composited frame before the composited WebGPU canvas is cleared.
  capture=false;
  if(printing){
   const shot={p,place,deck:p.deck,height:flight.height,walk,yaw,pitch,orbit:[distance,FOV,target.y],
    mode,calendar,fov:optics.fov,eye:optics.height,ev:optics.ev};
   // The photo keeps the bike. The link returns to a stationary, safe view.
   if(ride.active)Object.assign(shot,{walk:true,place:-1,p:[cam.position.x,cam.position.z],yaw:-cam.rotation.y,pitch:cam.rotation.x,fov:62});
   const frame={name:filename(tr('-明信片','-postcard')),label:ui(sceneLabel),
    mode,calendar:calendar.slice(),url:viewURL(location.origin,stations,shot)};
   try{view.toBlob(blob=>printFrame(blob,frame),'image/png')}
   catch{printing=false;$('localeToggle').disabled=false;hint('浏览器未能读取画面')}
   return
  }
  const name=filename('');
  view.toBlob(blob=>{
   if(!blob){hint('未能保存画面');return}
   const a=document.createElement('a');
   a.href=URL.createObjectURL(blob);a.download=name;
   a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  },'image/png')
 }
 function filename(ext){
  if(isEnglish()){
   const location=ui(stations[place]?.[0]||sceneLabel).replace(/[\\/:*?"<>|]/g,'-');
   return ['East Campus',location,ui(months[calendar[0]]),ui(weathers[calendar[2]]),clock(calendar[1]).replace(':','')+ext,Date.now()].join('-')+'.png'
  }
  return '东校区-'+(stations[place]?.[0]||'漫游')+'-'+months[calendar[0]]+weathers[calendar[2]]+'-'+clock(calendar[1]).replace(':','')+ext+'-'+Date.now()+'.png'
 }
 let detailTask;
 const detailInfo=$('detailInfo'),detailChoice=$('detailChoice'),upgrade=$('upgradeTextures');
 function textureState(state){
  view.dataset.detail=state;
  const base=state==='preview',loading=state==='loading',retry=state==='failed';
  detailChoice.hidden=!(base||loading||retry);
  if(!detailChoice.hidden){
   $('detailHint').textContent=base?'基础材质 · 节省内存':retry?'高清材质暂未加载':'正在加载高清材质';
   upgrade.textContent=base?'加载高清材质':retry?'重试':'加载中…';
   upgrade.disabled=loading
  }
  $('retryDetail').hidden=!retry
 }
 upgrade.onclick=()=>loadDetails();
 function loadDetails(){
  if(guard.lost)return Promise.resolve(false);
  if(!hasStarter||view.dataset.detail==='ready')return Promise.resolve(true);
  if(view.dataset.detail==='unsupported')return Promise.resolve(false);
  if(detailTask)return detailTask;
  textureState('loading');
  detailInfo.textContent='正在后台加载高清材质';
  let live=true;
  detailTask=engine.enhance((n,total)=>{
   if(!live||guard.lost)return;
   detailInfo.textContent=n<total?'高清材质加载中 · '+n+' / '+total:'正在准备高清材质'
  }).then(()=>{
   if(guard.lost)return false;
   detailInfo.textContent='1K'+' 材质已就绪';
   textureState('ready');changed=true;
   return true
  }).catch(error=>{
   if(guard.lost)return false;
   console.warn('保留基础材质',error);
   if(error?.code==='WEBGL_DETAIL_COMPILE'){
    textureState('unsupported');
    const message='高清程序未能编译，已保留基础画面。请刷新后重试。';
    detailInfo.textContent=$('detailHint').textContent=message;
    detailChoice.hidden=false;upgrade.hidden=true;
    hint(message,4200);
    return false
   }
   textureState('failed');
   detailInfo.textContent='高清材质加载失败，已保留基础材质';
   hint('可继续漫游，在相机面板重试高清材质');
   return false
  }).finally(()=>{live=false;detailTask=null});
  return detailTask
 }
 $('retryDetail').onclick=loadDetails;
 $('retryLight').onclick=()=>engine.irradiance.select(calendar);
 const next=()=>new Promise(requestAnimationFrame);
 $('lock').onchange=()=>{optics.lock=engine.lens.lock=$('lock').checked;if(!optics.lock)engine.resetExposure();changed=true};

 function showGraphics(){
  const {level,settings,ground}=graphics;
  $('quality').value=settings.quality;$('groundDensity').value=settings.ground;
  view.dataset.level=level.id;view.dataset.ground=String(ground);
  const automatic=settings.quality==='auto';
  const density=['草丛已关','稀疏草丛','自然草丛','茂密草丛'][ground];
  $('qualitySummary').textContent=(automatic?'自动 · ':'')+level.label;
  const description=automatic?'移动时按帧率调整画质':level.id==='eco'?'限制分辨率，降低功耗':level.id==='smooth'?'降低分辨率和反射开销':
   level.id==='high'?'更清晰的远景与反射':'适合拍照，显卡负担较高';
  $('qualityState').textContent=description+' · '+density
 }
 function chooseGraphics(restore,groundOnly=false){
  const previous=graphics.level;
  graphics.select(restore?null:{quality:$('quality').value,ground:$('groundDensity').value},restore);
  if(graphics.level!==previous)engine.setQuality(graphics.level.preset);
  // A single edit after recovery must not save the other temporary cap.
  preferred=restore?graphics.settings:groundOnly?{...preferred,ground:graphics.settings.ground}:
   {...preferred,quality:graphics.settings.quality};
  saveGraphics(preferred);showGraphics();clearRate();engine.discontinuity();changed=true
 }
 showGraphics();
 $('quality').onchange=()=>chooseGraphics(false);
 $('groundDensity').onchange=()=>chooseGraphics(false,true);
 $('defaults').onclick=()=>{
  chooseGraphics(true);engine.resetExposure();personalFov=handheld().optics.fov;
  Object.assign(optics,handheld().optics,filmDefaults);
  if(reduceMotion)optics.sway=0;else if(touch)optics.sway=.52;
  controls.forEach(f=>f());$('lock').checked=false;changed=true
 };
 // Browsers require a real gesture. The first movement key can both
 // start walking and capture the mouse. Esc keeps it free until a click or P.
 let requesting=false,mouseTap=null,lockOnMove=!touch;
 function releaseForPanel(){
  if(lockMouse()){lockOnMove=!touch;document.exitPointerLock()}
 }
 function lookHint(){
  $('lookHint').textContent=touch?'拖动环视':lockMouse()?'Esc 释放鼠标':
   lockOnMove?'起步或单击锁定鼠标':'单击或按 P 锁定鼠标'
 }
 function dragFallback(){
  requesting=false;lockOnMove=false;lookHint();
  hint('浏览器未开启鼠标锁定，可按住画面拖动环视',2700)
 }
 async function pointer(){
  if(lockMouse()){document.exitPointerLock();return}
  if(requesting)return;
  lockOnMove=false;
  closePanels();focusView();requesting=true;
  try{await view.requestPointerLock()}catch{dragFallback()}
 }
 $('lockmouse').onclick=pointer;
 document.addEventListener('pointerlockerror',dragFallback);
 document.addEventListener('pointerlockchange',()=>{
  const locked=lockMouse();requesting=false;
  touches.clear();tap=null;releaseStick();
  if(!locked){resetKeys();mouseTap=null}
  $('aim').hidden=!locked;
  lookHint();
  hint(locked?'移动鼠标环视　·　Esc 释放鼠标':'已释放鼠标',1500)
 });
 document.addEventListener('mousemove',e=>{
  if(!lockMouse()||!(e.movementX||e.movementY))return;
  const rate=.00182*optics.sensitivity*(walk?optics.fov:FOV)/73;
  const dx=e.movementX*rate,dy=e.movementY*rate;
  if(walk){
   turnHead(dx,-dy);
   // Apply the input this frame. Do not reset the phase of a footstep.
   rig.aim(yaw,pitch)
  }else orbit(dx,dy);
  if(mouseTap&&(mouseTap.len+=hypot(e.movementX,e.movementY))>8)mouseTap=null
 });
 function orbit(dx,dy){
  yaw+=dx;pitch=clamp(pitch-dy,-1.38,place===79?min(.84,Math.asin(min(.97,(target.y-1.21)/distance))):(atGym(place)||place>=60)?Math.asin(clamp((target.y-(place>=60?.95:.44))/max(1,distance),-1,.985)):place===6?0:place===7?Math.asin(Math.min(1,2.3/distance)):place===1?.008:-.024);changed=true
 }
 function turnHead(x,y){
  if(ride.active){ride.look(x,y);changed=true;return}
  yaw+=x;pitch=clamp(pitch+y,-1.31,1.4);rotated=true;
  changed=true
 }
 function opening(){
  jump(0,true);place=-1;
  p=nav.spawn(traverse[0],traverse[1]);groundY=nav.height(...p);
  [yaw,pitch]=trailView(0);rig.snap(yaw,pitch);updateButton();changed=true
 }
 function tour(){
  album?.close();
  if(!path.length&&journey?.active()){journey.lead();return}
  if(ride.active){hint('请先下车，再开始漫步');return}
  if(flight.height){hint('点击「降落」或双击空格返回步行');return}
  closePanels();focusView();
  if(path.length){
   paused=!paused;cruise=0;resetKeys();updateButton();changed=true;return
  }
  // New outdoor viewpoints keep the visitor on location. An ordinary map
  // trip uses exactly the same pause, look-around and takeover controls.
  const local={
   5:[-69.6,-62.2],8:[96.12,-17.32],9:[151.5,139],10:[84.23,104.7],11:[189.67,94],
   12:[-28.72,-96.75],13:[-96.4,-151.12],14:[-51,-103.6],
   15:[16.42,-6.6],16:[96.12,-17.32],17:[57.94,-52.8],18:[-9,3.85],
   19:[-11.4,-38.54],20:[-11.4,3.78],21:[-35.33,-54.2],22:[-35.11,-98.14],
   23:[-36,-129],24:[-69.6,-62.2],25:[-35.21,-76.65],26:[48.84,230.48],
   27:[-35.24,-43.1],28:[-35.36,-94],29:[29.42,60.46],30:[151,132],
   31:[-30.2,-140.5],32:[-46,-120.34],33:[-216,353],34:[-327,108],
   35:[102,44.7],36:[-50.5,238],37:[-211,194],38:[-78.5,-310],39:[62.1,-66]
  };
  if(stroll.has(place)){
   if(!walk)jump(place,true);
   let goal=stroll.get(place);
   if(!!goal.deck===!!p.deck&&hypot(goal[0]-p[0],goal[1]-p[1])<1.25){
    const origin=stations[place][2];
    goal=atGarden(place)?gardenPose(place-gardenStart):field.pose(place)??[origin[0],origin[2]]
   }
   autoWalk(goal[0],goal[1],goal.deck);focusCourt=place===51&&path.length>0&&goal[0]>42;return
  }
  if(walk&&local[place]){
   let [x,z]=metric(local[place]);
   if(hypot(x-p[0],z-p[1])<1.25){const origin=stations[place][2];x=origin[0];z=origin[2]}
   autoWalk(x,z);return
  }
  opening();
  const dest=traverse.slice(2);
  path=nav.route(p,dest);
  if(!path.length){hint('路线暂不可用');return}
  guided=true;rotated=false;progress=0;
  updateButton();changed=true
 }
 $('walk').onclick=tour;
 function home(){
  album?.close();
  if(location.hash)replaceAddress(location.pathname+location.search);
  if(originPlan){handleEntry({...originPlan});return}
  jump(homeStation,true)
 }
 $('reset').onclick=home;

 function hint(text,duration=2000){
  clearTimeout(hintTimer);$('hint').textContent=text;$('hint').style.opacity=text?1:0;
  if(duration)hintTimer=setTimeout(()=>{$('hint').style.opacity=0},duration)
 }
 const buttons=stations.map(([name],i)=>{
  let btn=document.createElement('button');btn.dataset.place=String(i+1);btn.textContent=name;btn.title=name+(i<10?'  '+(i+1)%10:'');
  const view=photoViews[i-photoStart];
  if(view?.clip)btn.title=view.clip+' · '+view.time+' 秒 · '+view.label;
  btn.onclick=()=>view?selectPhoto(i-photoStart):jump(i);
  $('places').insertBefore(btn,$('location'));return btn
 });
 const groups=[
  ['公寓与路', [61,62,63,64,65,52,53,54,9,17,12,40,55,56,57,18]],
  ['图书馆', [70,67,68,69,58,59,60,3,8,7,1,2,16,4,19,20,21,22,13,14,23,24,26,28,29,32,33]],
  ['体育馆', [5,87,86,91,92,48,49,11,50,51,46,66,30,27,88,89,90,10,31]],
  ['教学区等', [41,42,43,44,45,47,6,25,34,79,80,35,36,37,38,39,15]],
  ['东北与家属区',neViews.map((_,i)=>northeastStart+i+1)],
  ...street.groups,
  ['一教与二教',[...firstViews.map((_,i)=>firstStart+i+1),...secondViews.map((_,i)=>secondStart+i+1)]],
  ['一教北花园',gardenViews.map((_,i)=>gardenStart+i+1)],
  ['食品学院、三教与工院',facultyViews.map((_,i)=>facultyStart+i+1)],
  ['商业街与留学生公寓',marketViews.map((_,i)=>marketStart+i+1)],
  ['餐厅与二号公寓',diningViews.map((_,i)=>diningStart+i+1)],
  ['西部教学区',academicViews.map((_,i)=>academicStart+i+1)],
  ['西区街景',westWalkViews.map((_,i)=>westWalkStart+i+1)],
  ...field.groups,
  ['南区', [71,72,73,74,75,76,77,78,81,82,83,84,85]],
  ['西门沿线',westViews.map((_,i)=>westStart+i+1)],
  ['东南沿线',eastViews.map((_,i)=>eastStart+i+1)],
  ['实拍点',photoViews.slice(0,18).map(v=>photoStart+v.number)],
  ['信电夜景',photoViews.slice(18,22).map(v=>photoStart+v.number)],
  ['视频路线',photoViews.slice(22).map(v=>photoStart+v.number)]
 ];
 const currentGroup=i=>Math.max(0,groups.findIndex(([,list])=>list.includes(i+1)));
 function chooseGroup(k){
  const list=groups[k][1];
  $('places').classList.toggle('wideNames',list.some(n=>stations[n-1][0].length>7));
  buttons.forEach((button,i)=>{
   button.hidden=!list.includes(i+1);
   button.style.order=String(list.indexOf(i+1)+1)
  });
  for(const [n,b] of [...$('groups').children].entries())b.setAttribute('aria-pressed',String(k===n))
 }
 groups.forEach(([name,list],i)=>{
  const b=document.createElement('button');b.textContent=name;b.setAttribute('aria-controls','places');
  b.onclick=()=>chooseGroup(i);$('groups').append(b)
 });
 chooseGroup(0);
 const modes=[...document.querySelectorAll('[data-mode]')];
 const colorChips=['#89d4ff','#677ebc','#fffaf1','#bdd8e7','#f3ac4f','#f5adbe','#b8c3ff','#f47790','#232b4f'];
 modes.forEach((b,i)=>{b.style.setProperty('--chip',colorChips[i]);b.style.order=[0,6,8,1,2,3,5,4,7][i]});
 const switchYear=[...document.querySelectorAll('[data-year]')],switchWeather=[...document.querySelectorAll('[data-weather]')];
 const slotColors=['#969bd8','#e3a28b','#f6c688','#f6daa1','#a5d6f0','#abd3e1','#f4bd79','#ee936f','#d78780','#9d90bf','#7889bb','#64769b'];
 const switchTime=commonTimes.map((minutes,i)=>{
  const button=document.createElement('button');
  button.type='button';button.dataset.hour=minutes;button.textContent=clock(minutes);
  button.style.setProperty('--sky',slotColors[i]);
  $('timeSlots').append(button);
  return button
 });
 function syncButtons(buttons,index,focusIndex=index){
  buttons.forEach((b,i)=>{
   b.setAttribute('aria-pressed',String(i===index));
   b.tabIndex=i===focusIndex?0:-1
  })
 }
 function updateCalendar(){
  const [y,t,w]=calendar;
  $('wind').disabled=y===3||mode===2;
  $('windLevel').textContent=$('wind').disabled?'静止':+$('wind').value?$('wind').value+'%':'无风';
  const index=commonTimes.indexOf(t),closest=nearestTime(t);
  $('clockSlider').value=t;$('hours').value=clock(t);
  $('timeSource').textContent=calendar[3]?'实拍时刻':index<0?'预设时刻':'当前';
  $('hours').title=index<0?'切换季节或天气将采用 '+clock(closest):clock(t);
  $('sunLabel').textContent=webgl?modes[mode].textContent:months[y]+'　'+clock(t)+'　'+(mode===2?'白模':weathers[w]);
  syncButtons(switchYear,y);
  syncButtons(switchWeather,w);
  syncButtons(switchTime,index,commonTimes.indexOf(closest))
 }
 function lighting(m,custom){
  album?.close();
  calendar=[...(custom||presets[m])];
  area.mode=m;[area.season,area.minutes,area.weather]=calendar;
  area.lamp=skyRig(...calendar).lamp;
  mode=m;ride.light(evening(m));document.body.classList.toggle('dusk',evening(m));
  modes.forEach((b,i)=>b.setAttribute('aria-pressed',String(m===i)));
  clearRate();engine.setMode(m,custom);sound.ambience(area,true);changed=true;updateCalendar()
 }
 function changePart(i,value){
  // Only a manual sky change leaves the dated photo / director lighting.
  // Opening the panel or changing wind and wear preserves the original shot.
  const values=calendar.slice(0,3);values[i]=value;
  values[1]=nearestTime(values[1]);
  if(i===2&&value===3)values[0]=3;
  if(i===0&&value!==3&&values[2]===3)values[2]=0;
  lighting(-1,values)
 }
 function bindChoices(buttons,part){
  // One Tab stop per group. Moving within the grid must not move the camera.
  const count=buttons.length,stride=count>4?4:1;
  buttons.forEach((button,i)=>{
   button.onclick=()=>changePart(part,part===1?commonTimes[i]:i);
   button.onkeydown=e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    const target={ArrowLeft:i-1,ArrowRight:i+1,ArrowUp:i-stride,ArrowDown:i+stride,Home:0,End:count-1}[e.key];
    if(target===undefined)return;
    e.preventDefault();e.stopPropagation();
    const next=buttons[(target+count)%count];
    next.focus();next.click()
   }
  })
 }
 bindChoices(switchYear,0);bindChoices(switchTime,1);bindChoices(switchWeather,2);
 function setWear(percent){
  $('wear').value=percent;
  $('wearLevel').textContent=percent+'%';
  $('wear').setAttribute('aria-valuetext',percent===0?'原版':percent+'%');
  engine.setWear(percent*.01);changed=true
 }
 // A shortcut always changes the view and the calendar together.
 for(const [name,id,y,t,w] of [
   ['雪径东望',70,3,1077,3],['雪后园路',69,3,671,3],
   ['水畔晨光',60,2,408,0],['林间夕照',42,0,1072,0],
   ['中轴暮色',2,2,1096,0],['广场雪夜',3,3,1090,3],
   ['银杏近枝',67,2,505,0],['水畔树荫',68,0,588,0],
   ['夏日草浪',58,1,542,0],['雪后灯影',42,3,1018,3]
 ]){
   const b=document.createElement('button'),time=document.createElement('small');
   b.type='button';b.dataset.moment=id===42&&w===3?'snow':id;b.textContent=name;
   time.textContent=months[y][0]+' '+clock(t);b.append(time);
   b.title=stations[id-1][0]+' · '+months[y]+' '+clock(t)+' · '+weathers[w];
   b.onclick=()=>{jump(id-1);lighting(-1,[y,t,w])};
   $('moments').append(b)
 }
 $('wear').oninput=e=>setWear(+e.target.value);
 function setWind(v){$('wind').value=v;engine.setWind(v/100);updateCalendar();changed=true}
 $('wind').oninput=e=>setWind(+e.target.value);
 $('resetSky').onclick=()=>{setWear(100);setWind(82);lighting(-1,homeSky)};
 $('meadow').onclick=()=>jump(57);
 // A single short list gives first-time visitors a way to try a whole
 // route, while the ordinary camera groups still allow free exploration.
 const routePicker=$('routePicker');
 for(const [key,name] of field.trips)routePicker.add(new Option(name,key));
 if(field.starts.some(([key])=>key===startKey))routePicker.value=startKey;
 $('beginTrip').onclick=()=>{
  const [id,y,t,w,preset]=starts.get(routePicker.value);
  const destination=new URL(location.href);
  destination.hash='';destination.searchParams.set('start',routePicker.value);
  replaceAddress(destination);
  originPlan=null;journey.start(null);resetTitle();
  homeStation=id;homeSky=[y,t,w];
  jump(id,true);
  if(webgl)lighting(preset);else lighting(-1,[y,t,w]);
  tour()
 };
 $('calendarToggle').onclick=toggleSky;
 $('openSky').onclick=toggleSky;
 modes.forEach((b,i)=>b.onclick=()=>{lighting(i);cameraMenu(false)});
 function selectPhoto(index){
  const {number,minutes,day}=photoViews[index];
  jump(photoStart+index);
  if(!search.has('light')){
   lighting(webgl?(minutes>1080?8:3):-1,[3,minutes,0,day])
  }
  replaceAddress('#photo-'+number)
 }
 function stepPhoto(delta){
  const i=place-photoStart;
  if(i>=0&&i<photoViews.length)selectPhoto((i+delta+photoViews.length)%photoViews.length)
 }
 $('photoPrev').onclick=()=>stepPhoto(-1);
 $('photoNext').onclick=()=>stepPhoto(1);
 $('photoTitle').onclick=()=>cameraMenu(true);
 function updateButton(){
  const shot=photoViews[place-photoStart];
  $('photoBar').hidden=!shot;
  if(place<0&&(location.hash.startsWith('#photo-')||location.hash==='#pavers'||location.hash==='#lamps'||(!flight.height&&location.hash==='#bridge')))replaceAddress(location.pathname+location.search);
  if(shot){
   $('photoCount').textContent=padPhoto(shot.number)+' / '+photoViews.length;
   $('photoName').textContent=shot.label;
   $('photoTitle').title=shot.clip?shot.clip+' · '+shot.time+' 秒，查看全部机位（C）':'查看全部实拍机位（C）'
  }
  const active=path.length>0&&!paused;
  const action=active?'暂停漫步':paused?'继续漫步':'自动漫步';
  $('playHint').textContent=action;
  $('walk').setAttribute('aria-pressed',String(active));
  $('walk').setAttribute('aria-label',action);
  $('walk').title=action+'（R）';
  document.body.classList.toggle('walking',walk);
  const flying=flight.height>0;
  document.body.classList.toggle('flying',flying);
  $('altimeter').hidden=!flying;
  $('fly').setAttribute('aria-pressed',String(flying));
  $('flyLabel').textContent=flying?'降落':'飞行';
  $('moveHint').textContent=flying?'平移':'行走';
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===place)))
 }
 const liftButtons=[$('ascend'),$('descend')],liftPointers=new Map();
 let liftPulse=0;
 $('ceiling').textContent='上限 '+flightLimit;
 function showAltitude(){
  const value=flight.height.toFixed(1);
  if($('meters').textContent!==value)$('meters').textContent=value;
  $('flightHeight').classList.toggle('limit',flight.height>=flightLimit)
 }
 let lastSpace=-Infinity,hop=0,hopSpeed=0,boostOnly=false;
 function resetKeys(){
  brakeFor=0;journey?.release();
  lastSpace=-Infinity;hop=hopSpeed=0;boostOnly=false;
  keys.clear();velocity=[0,0];touches.clear();tap=mouseTap=null;releaseStick();
  flight.brake();liftPointers.clear();liftPulse=0;
  for(const btn of liftButtons)btn.classList.remove('pressed')
 }
 liftButtons.forEach((btn,i)=>{
  const dir=i===0?1:-1;
  btn.oncontextmenu=e=>e.preventDefault();
  btn.onpointerdown=e=>{
   if(e.button!==0)return;
   e.preventDefault();btn.setPointerCapture(e.pointerId);
   liftPointers.set(e.pointerId,dir);btn.classList.add('pressed');
   liftPulse=dir*.12
  };
  btn.onlostpointercapture=btn.onpointerup=btn.onpointercancel=e=>{
   if(!liftPointers.delete(e.pointerId))return;
   if(e.type==='pointercancel')liftPulse=0;
   if(!Array.from(liftPointers.values()).includes(dir))btn.classList.remove('pressed')
  };
  btn.onclick=e=>{if(e.detail===0)liftPulse=dir*.12}
 });
 function safeLanding([x,z],height){
  const deck=field.below(x,z);
  if(deck&&altitude(x,z)+height>=nav.footHeight(deck))return deck;
  const road=nav.landing(x,z,flight.clearLanding);
  if(road)return road;
  // Outside the road network use the closest unobstructed entrance.
  const dist=pin=>hypot(pin[3]-x,pin[4]-z);
  const pin=pins.filter(a=>nav.open(a[3],a[4])&&flight.clearLanding(a[3],a[4])).sort((a,b)=>dist(a)-dist(b))[0];
  return pin?.slice(3,5)
 }
 function land(){
  const dest=safeLanding(p,flight.height);
  if(!dest){hint('下方没有道路，请飞回校区后降落');return false}
  const offset=hypot(p[0]-dest[0],p[1]-dest[1]);
  flight.stop();p=dest;groundY=nav.footHeight(p);
  pitch=clamp(pitch,-.12,.4);rig.snap(yaw,pitch);
  hint(offset<.5?'已降落':'已降落到附近道路 · 偏移 '+Math.round(offset)+' 米');
  return true
 }
 function toggleFlight(doubleTap=false){
  if(ride.active){hint('请先下车，再起飞');return}
  resetKeys();cancelPath();closePanels();focusView();
  if(flight.height){if(!land())return}
  else{
   if(!walk){
    const {x,y,z}=cam.position;
    p=[x,z];walk=true;optics.fov=personalFov;controls[1]();
    const height=y-altitude(x,z);
    flight.start(p,height>6?height:0)
   }else{
    // Flight moves freely in plan, independent of the current walking level.
    const above=field.below(...p);
    const from=p.deck&&above?nav.footHeight(p)-altitude(...p)+optics.height:0;
    if(p.deck)p=[...p];
    flight.start(p,from)
   }
   if(doubleTap===true)flight.brake();
   else pitch=min(pitch,-.28);
   showAltitude();
   hint((touch?'按住右侧箭头升降':'空格上升 · Shift 下降 · 双击空格降落')+'　限高 '+flightLimit+' 米',2800)
  }
  place=-1;eyeShift=0;focusCourt=false;clearRate();engine.discontinuity();changed=true;updateButton()
 }
 $('fly').onclick=()=>toggleFlight();
 let eyeShift=0;
 function enterOnFoot(){
  if(walk)return;
  if(place!==7&&!(atGym(place)&&cam.position.y<4.7)){jump(place,true);return}
  const {x,y,z}=cam.position;
  p=nav.spawn(x,z);groundY=nav.height(...p);walk=true;
  eyeShift=clamp(y+.015-optics.height-groundY,-.55,1.25);
  optics.fov=atGym(place)?clamp(cam.fov,43,84):personalFov;controls[1]();
  rig.snap(yaw,pitch);clearRate();engine.discontinuity();updateButton();changed=true
 }
 let titleX=NaN,titleZ=NaN,sceneLabel='东校区';
 function syncTitle(){
  const title=tr('中国农业大学','China Agricultural University')+' | '+ui(sceneLabel);
  if(document.title!==title)document.title=title
 }
 function locationTitle(x,z,label){
  titleX=x;titleZ=z;
  label||=field.title(x,z)||academicTitle(x,z)||diningTitle(x,z)||shopfrontTitle(x,z);
  if(!label){
   let best=100**2;
   for(const [name,u,v,a,b] of data.layout.pins){
    const distance=min((x-u)**2+(z-v)**2,(x-a)**2+(z-b)**2);
    if(distance<best){label=name;best=distance}
   }
  }
  sceneLabel=label||'东校区';syncTitle()
 }
 function jump(i,onFoot=false){
  album?.close();
  if(ride.active){ride.stop();journey.refreshRide()}
  if(!isPhoto(i)&&(location.hash.startsWith('#photo-')||location.hash==='#pavers'||location.hash==='#lamps'||location.hash==='#bridge'))replaceAddress(location.pathname+location.search);
  flight.stop();eyeShift=0;
  resetKeys();place=max(0,i);i=place;walk=onFoot||!stations[i][1];
  if(lockMouse()&&!walk)document.exitPointerLock();
  closePanels();focusView();hint('',0);
  let [x,y,z,u,v,w,fov]=stations[i][walk?2:1];
  if(i===2&&onFoot){
   // Leave the recorded #3 view unchanged. From the south plaza, keep
   // the library crest below the controls and in view on narrow phones.
   const aim=-clamp((1.25-innerWidth/innerHeight)*16,0,14);
   [x,y,z,u,v,w,fov]=[0,1.67,3.4,aim,11.8,-44,73]
  }
  optics.fov=walk&&i>=8?fov:personalFov;controls[1]();
  yaw=atan2(u-x,z-w);pitch=atan2(v-y,hypot(u-x,w-z));FOV=fov;
  target.set(u,v,w);distance=hypot(u-x,v-y,w-z);
  const raised=atGarden(i)?gardenPose(i-gardenStart):field.pose(i);
  p=raised?.deck?raised:nav.spawn(x,z);groundY=nav.footHeight(p);
  // A close entrance behind the lens must not supersede the selected view.
  guide?.focus(westWalkViews[i-westWalkStart]?.[3],p,yaw);
  locationTitle(...p,photoViews[i-photoStart]?.label||stations[i][0]);
  path=[];rotated=guided=paused=false;progress=cruise=0;
  rig.snap(yaw,pitch);clearRate();engine.discontinuity();changed=true;updateButton();
 }
 function cancelPath(){
  if(!path.length)return;
  path=[];guided=paused=false;cruise=0;updateButton();changed=true
 }
 function autoWalk(x,z,deck=false){
  album?.close();
  if(ride.active)goFoot();
  focusCourt=false;
  enterOnFoot();
  const [l,r,b,f]=data.bounds;
  if(!(x>l&&x<r&&z>b&&z<f)){hint('请在广场或周边步道内选点',2100);return}
  let result;
  if(place===56){
   const line=z< -500?northTrail:northTrail.slice().reverse();
   if(hypot(line[0][0]-p[0],line[0][1]-p[1])<1.5&&hypot(line.at(-1)[0]-x,line.at(-1)[1]-z)<.1)
    result=line.slice(1);
  }
  if(place>=westStart&&place<westStart+westViews.length)result=westCourse(nav,p,[x,z]);
  if(place>=eastStart&&place<photoStart)result=eastCourse(nav,place-eastStart,p,[x,z]);
  if(atSecond(place))result=secondCourse(nav,p,[x,z]);
  const goal=deck?Object.assign([x,z],{deck}):[x,z];
  if(atGarden(place))result=gardenCourse(nav,p,goal);
  if(atFaculty(place))result=facultyCourse(nav,p,goal);
  if(atMarket(place))result=marketCourse(nav,p,goal);
  if(atDining(place))result=diningCourse(nav,p,goal);
  if(atAcademic(place))result=academicCourse(nav,p,goal);
  if(field.has(place))result=field.course(place,nav,p,goal);
  result??=place<0?walkTo(nav,mesh,p,goal):nav.route(p,goal);
  while(result.length&&hypot(result[0][0]-p[0],result[0][1]-p[1])<.045)result.shift();
  if(!result.length){hint(hypot(x-p[0],z-p[1])<.45?'已到达':'这里无法到达，请选择附近的步道',2100);return}
  path=result;rotated=guided=paused=false;cruise=0;updateButton();changed=true
 }
 function viewRay(clientX,clientY){
  // A map jump updates the place prompt even if the GPU is still draining
  // the previous view. Raycast from the new pose without queuing a frame.
  if(changed&&walk&&!flight.height&&!ride.active){
   position();cam.updateProjectionMatrix();cam.updateMatrixWorld(true)
  }
  const ray=new T.Raycaster();
  ray.setFromCamera(new T.Vector2(...sensor(clientX*2/innerWidth-1,1-clientY*2/innerHeight,cam.aspect,walk)),cam);
  return ray.ray
 }
 function pick(clientX,clientY){
  if(ride.active)return;
  if(flight.height){hint('飞行中可在地图上点选传送');return}
  const ray=viewRay(clientX,clientY);
  let point=null;
  const {origin,direction}=ray;
  const raised=walk&&(field.pick(p,origin,direction)||galleryPick(p,origin,direction));
  if(raised){autoWalk(raised[0],raised[1],true);return}
  const below=t=>origin.y+t*direction.y<=nav.height(origin.x+t*direction.x,origin.z+t*direction.z);
  if(direction.y<.025){
   let prev=0;
   for(let t=.2;t<430;t+=Math.min(1.6,.135+.027*t)){
    if(below(t)){
     let a=prev,b=t;
     for(let j=0;j<12;j++){const m=(a+b)/2;if(below(m))b=m;else a=m}
     point=ray.at((a+b)/2,new T.Vector3());break
    }
    prev=t
   }
  }
  if(point)autoWalk(point.x,point.z);else hint('请双击地面',1300)
 }
 function mapToggle(show=$('mapBox').hidden){
  if(show){
   releaseForPanel();resetKeys();collapseSky();
   if(!$('cameraBox').hidden)cameraMenu(false)
  }
  if(!show)resetSearch();
  // Keep the same language control (and its focus handlers) available
  // alongside search while the navigation bar is covered.
  const button=$('localeToggle');
  if(show)$('mapModes').after(button);
  else $('sceneOptions').prepend(button);
  $('mapBox').hidden=!show;
  for(const btn of [$('location'),$('mapToggle')])btn.setAttribute('aria-expanded',String(show));
  dragMap=null;map.style.cursor='';
  if(show){
   setMapMode(true);resizeMap();
   const [x,z]=walk?p:[cam.position.x,cam.position.z];
   if(abs(x-atlas.x)>atlas.width*.5||abs(z-atlas.z)>atlas.width*map.height/map.width*.5)placeMap(x,z,atlas.width);
   drawMap();$('jumpMap').focus({preventScroll:true})}
  else focusView()
 }
 $('location').onclick=$('mapToggle').onclick=()=>mapToggle();
 $('info').onclick=()=>{cameraMenu(false);resetKeys();$('help').showModal()};
 document.querySelectorAll('.close').forEach(b=>{
  b.innerHTML=exitIcon;b.onclick=b.dataset.close==='help'?()=>$('help').close():closePanels
 });
 $('help').onclick=e=>{if(e.target===$('help'))$('help').close()};
 async function full(){
  closePanels();focusView();
  try{
   if(document.fullscreenElement)await document.exitFullscreen();
   else await document.documentElement.requestFullscreen()
  }catch{hint('当前窗口不支持全屏，请使用浏览器的全屏功能。')}
 }
 document.addEventListener('fullscreenchange',()=>{
  const on=!!document.fullscreenElement;
  $('full').setAttribute('aria-pressed',String(on));$('full').title=(on?'退出':'进入')+'全屏（F）'
 });
 $('full').onclick=full;
 function zoom(v){
  if(ride.active)return;
  if(walk){optics.fov=clamp(optics.fov+v*19,26,102);personalFov=optics.fov;controls[1]()}
  else if(atGym(place)){distance=clamp(distance*Math.exp(v),8.7,326);orbit(0,0)}
  else if(place===79){
   // Follow the face when inspecting it, then the whole silhouette.
   distance=clamp(distance*Math.exp(v),2.34,10.19);
   const t=clamp((distance-4.04)/6.15,0,1);
   target.y=9.14+.376*clamp((4.04-distance)/1.7,0,1)-2.279*t;
   FOV=32.6+t*7.96;
   orbit(0,0)
  }
  else if(atGarden(place)||atFaculty(place)||atMarket(place)||atDining(place)||atAcademic(place)||field.has(place)){distance=clamp(distance*Math.exp(v),32,atGarden(place)?172:355);orbit(0,0)}
  else if(place>=60){distance=clamp(distance*Math.exp(v),13.5,58);orbit(0,0)}
  else distance=clamp(distance*Math.exp(v),place===7?3.6:place===6?18:51,place===7?8.9:place===1?172:154);
  if(place===7&&!walk)orbit(0,0);
  changed=true
 }
 view.addEventListener('wheel',e=>{e.preventDefault();zoom(clamp(e.deltaY*.0011,-.25,.25))},{passive:false});
 view.addEventListener('pointerdown',e=>{
  if(e.button!==0)return;
  if(lockMouse()){
   const t=performance.now();
   if(mouseTap&&t-mouseTap.t<370){
    const {x,y}=mouseTap;mouseTap=null;pick(x,y)
   }else mouseTap={x:innerWidth/2,y:innerHeight/2,t,len:0};
   return
  }
  const dismiss=!$('cameraBox').hidden||!$('mapBox').hidden||!$('calendar').hidden;
  closePanels();focusView();view.setPointerCapture(e.pointerId);
  const x=e.clientX,y=e.clientY;
  const thumb=e.pointerType==='touch'&&x<innerWidth*.4&&y>innerHeight*.52&&stickId<0&&!touches.size;
  touches.set(e.pointerId,{x,y,x0:x,y0:y,thumb,dismiss,t:performance.now(),start:e.timeStamp,len:0});
  if(touches.size>1)for(const pt of touches.values()){pt.thumb=false;pt.len=10}
  lastPinch=0
 });
 view.addEventListener('pointermove',e=>{
  if(lockMouse())return;
  if(e.pointerId===stickId){moveStick(e);return}
  let a=touches.get(e.pointerId);if(!a)return;
  // Reveal the thumb control where the drag begins, leaving taps available for navigation.
  if(a.thumb){
   if(hypot(e.clientX-a.x0,e.clientY-a.y0)<7)return;
   enterOnFoot();
    touches.delete(e.pointerId);stickId=e.pointerId;
   stickOrigin=[a.x0,a.y0];
   Object.assign($('stick').style,{left:a.x0+'px',top:a.y0+'px'});
   $('stick').hidden=false;moveStick(e);return
  }
  let dx=e.clientX-a.x,dy=e.clientY-a.y;a.x=e.clientX;a.y=e.clientY;a.len+=hypot(dx,dy);
  if(touches.size>1){
   let [v,w]=[...touches.values()],m=hypot(v.x-w.x,v.y-w.y);
   if(lastPinch>0)zoom(Math.log(lastPinch/max(1,m)));lastPinch=m;
   return
  }
  const finger=e.pointerType==='touch',rate=(finger?2.54:1.54)/max(442,innerHeight);
  if(walk){
   const sign=finger?1:-1;
   turnHead(sign*dx*rate,-sign*dy*rate)
  }
  else orbit(dx*rate,dy*rate);
  changed=true
 });
 view.addEventListener('pointerup',e=>{
  if(e.pointerId===stickId){releaseStick();return}
  let a=touches.get(e.pointerId);touches.delete(e.pointerId);
  if(!a||a.dismiss||a.len>6||e.timeStamp-a.start>400)return;
  if(tap&&a.t-tap.t<370&&hypot(a.x-tap.x,a.y-tap.y)<23){tap=null;mouseTap=null;pick(a.x,a.y);return}
  // A tap on the highlighted facade can open its card. Do not take over a
  // stick gesture, mouse lock, a drag or the first tap on the ground.
  if(e.pointerType==='touch'&&stickId<0&&!touches.size&&guide?.available&&
   guide.tapFacade(viewRay(a.x,a.y),altitude))return;
  tap=a;
  // A real click is the browser gesture that grants relative mouse input.
  // Leave touch, stylus, click-drag and panel dismissal unlocked.
  if(e.pointerType==='mouse'&&!ride.active){mouseTap=a;pointer()}
 });
 function cancelViewPointer(e){
  // A normal pointerup also releases capture. Keep that tap for the next click.
  if(e.type==='lostpointercapture'&&e.pointerId!==stickId&&!touches.has(e.pointerId))return;
  touches.delete(e.pointerId);
  if(e.pointerId===stickId)releaseStick();
  tap=mouseTap=null;lastPinch=0
 }
 view.addEventListener('pointercancel',cancelViewPointer);
 view.addEventListener('lostpointercapture',cancelViewPointer);
 let stickOrigin=[0,0];
 function releaseStick(){
  stickId=-1;stick=[0,0];$('stick').hidden=true;$('knob').style.transform=''
 }
 function moveStick(e){
  const dx=e.clientX-stickOrigin[0],dy=e.clientY-stickOrigin[1],r=max(31,hypot(dx,dy));
  stick=[dx/r,-dy/r];
  $('knob').style.transform='translate('+stick[0]*31+'px,'+(-stick[1]*31)+'px)';
  cancelPath()
 }
 const movingKeys=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];
 addEventListener('keydown',e=>{
  if(guard.lost||printing||inWelcome()||guide?.active||journey?.menu||busy||$('help').open||e.ctrlKey||e.altKey||e.metaKey)return;
  const target=e.target instanceof Element?e.target:null;
  let k=e.code;
  if(life.riding){shuttle.key(e);return}
  if(film){
   if(film.cinema){
    if(k==='KeyF'){
     e.preventDefault();if(!e.repeat)document.dispatchEvent(new Event('campus:showcase'));return
    }
    if(['ArrowLeft','ArrowRight','PageDown','PageUp'].includes(k)){
     e.preventDefault();
     if(!e.repeat){
      const step=k==='ArrowLeft'||k==='PageUp'?-1:1;
      const at=Math.floor((film.skip??film.playhead)/reelSeconds);
      film.skip=((at+step+reels.length)%reels.length)*reelSeconds
     }
     return
    }
    if(k==='Space'){
     e.preventDefault();
     if(!e.repeat){
      film.paused=!film.paused;
      if(film.paused)film.playhead=film.shown??film.playhead;
      film.elapsed=0
     }
     return
    }
    if(k==='F11'||k==='ShiftLeft'||k==='ShiftRight'||k==='Tab')return
   }
   e.preventDefault();if(!e.repeat)endStory();return
  }
  if(k==='Escape'&&!$('calendar').hidden){closePanels();focusView();return}
  if(k==='Escape'&&!$('mapBox').hidden){mapToggle(false);return}
  // Reserve native type-ahead in the route, graphics and destination menus.
  if(target?.tagName==='SELECT'&&k!=='Escape'&&k!=='KeyC')return;
  if(isPhoto(place)&&(k==='BracketLeft'||k==='BracketRight')){
   e.preventDefault();if(!e.repeat)stepPhoto(k==='BracketRight'?1:-1);return
  }
  if(k==='KeyM'){e.preventDefault();if(!e.repeat){document.body.classList.remove('hide');mapToggle()}return}
  if(!$('mapBox').hidden)return;
  if(k==='KeyL'){e.preventDefault();if(!e.repeat)toggleSky();return}
  if(k==='KeyK'){e.preventDefault();if(!e.repeat){if(lockMouse())document.exitPointerLock();document.body.classList.remove('hide');jump(60)}return}
  if(k==='KeyB'){e.preventDefault();if(!e.repeat){if(lockMouse())document.exitPointerLock();document.body.classList.remove('hide');jump(57)}return}
  if(k==='KeyT'){e.preventDefault();if(!e.repeat)startStory(e.shiftKey);return}
  if(k==='KeyO'){e.preventDefault();if(!e.repeat)makeCard();return}
  if(k==='KeyN'&&ride.kind==='bike'){e.preventDefault();if(!e.repeat)bikeBell();return}
  if(k==='KeyU'){e.preventDefault();if(!e.repeat)boardShuttle();return}
  if(k==='KeyI'||k==='KeyJ'||k==='KeyX'&&ride.active||k==='KeyV'){
   e.preventDefault();if(e.repeat)return;
   if(k==='KeyI')selectIdentity();
   else if(k==='KeyJ')journey.openRide();
   else if(k==='KeyX')goFoot();
   else if(ride.active)journey.pov();
   else toggleFlight();
   return
  }
  if(flight.height&&(k==='KeyE'||k==='KeyQ')){
   e.preventDefault();
   if($('calendar').hidden&&$('cameraBox').hidden&&$('mapBox').hidden)keys.add(k);
   return
  }
  if(k==='KeyE'&&guide?.available&&$('cameraBox').hidden&&$('calendar').hidden){
   if(!e.repeat)guide.open();
   return
  }
  if(k==='Space'){
   if(target?.closest('input,summary,button,a,[contenteditable]')||!$('cameraBox').hidden||!$('calendar').hidden)return;
   e.preventDefault();
   if(e.repeat||keys.has(k))return;
   if(ride.active){keys.add(k);return}
   const now=e.timeStamp;
   if(now>=lastSpace&&now-lastSpace<=320){
    // Keep held movement keys through a double tap, even while travelling.
    const held=[...keys].filter(code=>movingKeys.includes(code)||code==='ShiftLeft'||code==='ShiftRight');
    toggleFlight(true);
    for(const code of held)keys.add(code);
    if(flight.height)keys.add(k);
    return
   }
   if(!flight.height&&walk&&!hopSpeed&&!hop)hopSpeed=4.55;
   lastSpace=now;keys.add(k);return
  }
  if(target?.tagName==='INPUT'&&k.startsWith('Arrow'))return;
  if(movingKeys.includes(k)){
   const captureMouse=!ride.active&&target&&lockOnMove&&!e.repeat&&!lockMouse()&&!requesting&&
    $('calendar').hidden&&$('cameraBox').hidden&&$('mapBox').hidden&&
    !target.closest('input,select,button,summary,[contenteditable]');
   e.preventDefault();enterOnFoot();cancelPath();keys.add(k);
   if(captureMouse)pointer();
   return
  }
  if(e.repeat)return;
  keys.add(k);
  if(k==='KeyC'){
   releaseForPanel();
   document.body.classList.remove('hide');
   cameraMenu()
  }
  if(k==='KeyG')home();
  if(k==='KeyP')pointer();
  if(k==='KeyR')tour();
  if(k==='Escape'){
   if(lockMouse()){document.exitPointerLock();return}
   if(!$('cameraBox').hidden){cameraMenu(false);return}
   if(album?.active){album.close();focusView();return}
   if(document.body.classList.contains('hide'))document.body.classList.remove('hide');
   else if(ride.active)goFoot();else if(flight.height)toggleFlight();else if(path.length)cancelPath();
   else if(journey?.journal)$('journeyHead').click();else home()
  }
  if(/^Digit[0-9]$/.test(k))jump((Number(k.slice(-1))+9)%10);
  if(k==='KeyH'){closePanels();focusView();document.body.classList.toggle('hide')}
  if(k==='KeyF')full();
 });
 addEventListener('keyup',e=>{
  // Releasing E before Shift must not produce a one-frame drop after a
  // boosted flight. A fresh Shift press still descends immediately.
  if(flight.height&&keys.has(e.code)&&(e.code==='KeyE'||e.code==='KeyQ')&&
    (keys.has('ShiftLeft')||keys.has('ShiftRight')))boostOnly=true;
  keys.delete(e.code);
  if(!keys.has('ShiftLeft')&&!keys.has('ShiftRight'))boostOnly=false
 });
 addEventListener('blur',()=>{resetKeys();if(lockMouse())document.exitPointerLock()});
 // Coalesce resize storms from rotation, split views and mobile browser chrome.
 let pendingResize;
 addEventListener('resize',()=>{
  clearTimeout(pendingResize);
  if(guard.lost||busy)return;
  pauseSampling();
  pendingResize=setTimeout(()=>{
   if(guard.lost||busy)return;
   try{engine.resize()}catch(error){guard.halt(error);return}
   clearRate();changed=true;
   if(film?.cinema)film.redraw=2;
   if(!$('mapBox').hidden){resizeMap();drawMap()}
  },145)
 });
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){
   resetKeys();pauseSampling();
   if(film&&!film.cinema&&film.origin!=null)film.hiddenAt??=performance.now()
  }else if(film?.cinema)film.redraw=2;
  else if(film?.hiddenAt!=null){
   // The short tour uses absolute RAF times. Exclude time spent in another
   // tab so returning after a phone call doesn't silently finish the tour.
   film.origin+=performance.now()-film.hiddenAt;
   delete film.hiddenAt
  }
 });
 function update(dt){
  if(!walk||$('help').open||ride.active&&(!$('mapBox').hidden||!$('cameraBox').hidden||!$('calendar').hidden))return;
  if(hopSpeed||hop){
   // A hop changes eye elevation only. Walking collisions still apply.
   hopSpeed-=15.8*dt;hop=max(0,hop+hopSpeed*dt);
   if(!hop)hopSpeed=0;
   changed=true
  }
  if(eyeShift!==0){
   eyeShift*=Math.exp(-5.7*dt);if(abs(eyeShift)<.0005)eyeShift=0;changed=true
  }
  let v=code=>keys.has(code)?1:0,turn=v('ArrowRight')-v('ArrowLeft');
  let f=v('KeyW')+v('ArrowUp')-v('KeyS')-v('ArrowDown')+stick[1],s=v('KeyD')-v('KeyA')+stick[0];
  if(ride.active){
   if(ride.update(dt,p,{throttle:f,steer:s+turn,brake:keys.has('Space')||journey.brake||brakeFor>0,boost:keys.has('ShiftLeft')||keys.has('ShiftRight')}))changed=true;
   brakeFor=max(0,brakeFor-dt);yaw=ride.yaw;
   return
  }
  if(turn)turnHead(turn*dt*1.48,0);
  const shift=keys.has('ShiftLeft')||keys.has('ShiftRight');
  const norm=max(1,hypot(f,s)),fast=shift&&(!flight.height||keys.has('KeyE')||keys.has('KeyQ'));
  const spd=flight.height?(fast?34:13):(fast?3.71:1.57)*(f<0?.76:f===0?.88:1);
  let vx=(sin(yaw)*f+cos(yaw)*s)/norm*spd,vz=(-cos(yaw)*f+sin(yaw)*s)/norm*spd;
  while(path.length&&!paused&&hypot(p[0]-path[0][0],p[1]-path[0][1])<.047){
   path.shift();
   if(!path.length){
    velocity=[0,0];cruise=0;hint(guided?'已到图书馆南门':'已到达',1600);
    guided=false;updateButton()
   }
  }
  const automatic=path.length>0&&!paused;
  if(automatic){
   const dx=path[0][0]-p[0],dz=path[0][1]-p[1],len=hypot(dx,dz);
   const goal=fast?3.36:guided?1.61:1.82;
   cruise+=(goal-cruise)*(1-Math.exp(-dt*4.5));
   let k=min(cruise,path.length>1?goal:max(.14,Math.sqrt(3.2*len)),len/dt)/len;
   vx=dx*k;vz=dz*k;
   if(!rotated){
    if(place>=60&&place<=64&&!guided){
     // Keep the wall in view during the short approach until the user turns.
     const side=p[1]<40.1&&p[0]>170;
     const u=(side?169.95:166.91)-p[0],v=p[1]-(side?36.5:40.12);
     const t=1-Math.exp(-dt*3.1),theta=atan2(u,v)-yaw,d=hypot(u,v);
     yaw+=atan2(sin(theta),cos(theta))*t;
     pitch+=(atan2(clamp(.38*d,1.28,6.08),d)-pitch)*t
    }
    else if(focusCourt&&!guided){
     const u=81.25-p[0],v=p[1]-25.14;
     const theta=atan2(u,v)-yaw;
     yaw+=atan2(sin(theta),cos(theta))*(1-Math.exp(-dt*2.87));
     pitch+=(atan2(21.15,hypot(u,v))-pitch)*(1-Math.exp(-dt*2.87))
    }
    else if(guided)[yaw,pitch]=trailView(progress/Math.hypot(traverse[2]-traverse[0],traverse[3]-traverse[1]));
    else{
     const look=place>=eastStart&&place<photoStart?eastGaze(path,p):
      atGarden(place)?gardenGaze(path,p):
      atFaculty(place)?facultyGaze(path,p):
      atMarket(place)?marketGaze(path,p):
      atDining(place)?diningGaze(path,p):
      atAcademic(place)?academicGaze(path,p):
      field.has(place)?field.gaze(place,path,p):
      atSecond(place)?secondGaze(path,p):
      place>=firstStart&&place<firstStart+firstViews.length?firstGaze(path,p):null;
     const theta=(look?.[0]??atan2(dx,-dz))-yaw;
     // Limit turns on guided approaches. Manual look-around takes precedence.
     const delta=atan2(sin(theta),cos(theta))*(1-Math.exp(-dt*(look?3.7:4.8)));
     const rate=dt*(1.18+.54*max(0,cruise-1.82));
     yaw+=look||reduceMotion||journey?.active()?clamp(delta,-rate,rate):delta;
     const ahead=nav.height(p[0]+sin(yaw)*5,p[1]-cos(yaw)*5);
     pitch+=((look?.[1]??.046)+clamp((ahead-nav.footHeight(p))/5,-.045,.045)-pitch)*(1-Math.exp(-dt*2.87))
    }
   }
  }
  const t=automatic?1:1-Math.exp(-dt*(norm===1&&f===0&&s===0?13:9.6));
  velocity[0]+=(vx-velocity[0])*t;velocity[1]+=(vz-velocity[1])*t;
  if(hypot(...velocity)<.012&&!automatic)velocity=[0,0];
  const [x,z]=p;
  if(flight.height){
   // Preserve the old boosted E/Q controls as aliases.
   let vertical=keys.has('KeyE')||keys.has('KeyQ')?v('KeyE')-v('KeyQ'):v('Space')-Number(shift&&!boostOnly);
   for(const dir of liftPointers.values())vertical+=dir;
   if(!liftPointers.size)vertical+=Math.sign(liftPulse);
   liftPulse=Math.sign(liftPulse)*max(0,abs(liftPulse)-dt);
   const blocked=flight.blocked;
   const lifted=flight.step(p,dt,...velocity,clamp(vertical,-1,1),fast);
   if(lifted||x!==p[0]||z!==p[1])changed=true;
   if(!blocked&&flight.blocked)hint('前方有建筑，请先升高',1500);
   return
  }
  nav.move(p,velocity[0]*dt,velocity[1]*dt);
  const l=hypot(p[0]-x,p[1]-z);
  if(l<.000001&&automatic&&cruise>.01)cancelPath();
  progress+=l;
  const ground=nav.footHeight(p),dy=ground-groundY;
  groundY+=dy*(1-Math.exp(-dt*10.4));
  const step=rig.footfall,unsettled=rig.tick(dt,p[0]-x,p[1]-z,yaw,pitch);
  if(rig.footfall!==step)sound.step(rig.footfall,l/dt,area.weather);
  if(l>0||unsettled||abs(dy)>.00035||automatic)changed=true
 }
 function position(){
  if(life.riding){
   if(cam.view?.enabled)cam.clearViewOffset();
   life.camera();actualFov=cam.fov;Object.assign(engine.lens,optics);
   return
  }
  // Shift the architectural lens vertically at eye level to match the front
  // photograph. The walking camera always has an unshifted optical centre.
  if(!walk&&(place===6||place===60)){
   cam.setViewOffset(innerWidth,innerHeight,0,-innerHeight*.323,innerWidth,innerHeight)
  }else if(cam.view?.enabled)cam.clearViewOffset();
  if(ride.active){
   ride.camera(cam);actualFov=cam.fov=ride.fov(cam.aspect);
   Object.assign(engine.lens,optics);
   if(!$('mapBox').hidden&&performance.now()-mapTime>=50)drawMap();
   return
  }
  if(flight.height){
   cam.near=.12;
   cam.position.set(p[0],altitude(...p)+flight.height,p[1]);
   cam.rotation.set(pitch,-yaw,0,'YXZ');showAltitude()
  }else if(walk){
   cam.near=.064;
   rig.place(cam,p,groundY+eyeShift+hop)
  }else{

   let d=cos(pitch)*distance;
   cam.position.set(target.x-d*sin(yaw),target.y-distance*sin(pitch),target.z+d*cos(yaw));
   // Keep an orbit clear of nearby roofs.
   let x=cam.position.x,z=cam.position.z;
   if(atGarden(place)||atFaculty(place)||atMarket(place)||atDining(place)||atAcademic(place)||field.has(place))cam.position.y=max(cam.position.y,atGarden(place)?26.5:38);
   if(x>-34&&x<57&&z<-38&&z>-145)cam.position.y=max(cam.position.y,41);
   if(x>=73&&x<=172&&z<44&&z>-49){
    const rim=(v,a,b)=>clamp((v-a)/(b-a),0,1);
    const lip=max(rim(x,96.5,101.5),rim(z,16.9,22.3),rim(-z,22.5,28.35));
    cam.position.y=max(cam.position.y,53.8*lip*rim(x,73,77.28))
   }
   if(x<-67&&x>-215&&z<101&&z> -124)cam.position.y=max(cam.position.y,37);
   if(!atGym(place)){
    if(x>5&&z>=63&&place<60)cam.position.y=max(cam.position.y,31);
   }else{
    // Only the building has to be cleared. An eye on the track stays on the track.
    const l=Math.min(x-3.1,99.3-x,z-73.4,239.14-z);
    const t=clamp(l/2.93,0,1);
    cam.position.y=max(cam.position.y,.437+(z<133?21.6:30.73)*t*t*(3-2*t))
   }
   cam.near=.44;cam.lookAt(target)
  }
  actualFov=clamp((walk?optics.fov:FOV)+max(0,1.49-innerWidth/innerHeight)*(walk?18:place===7?19:28),32,101);if(!walk&&place===1){
   const ratio=innerWidth/innerHeight;
   actualFov=clamp(360/Math.PI*Math.atan(Math.tan(Math.PI/360*FOV)*1.5/ratio),32,94);
  }
  if(walk&&(place===80||place===81||place===85||place===86||place===eastStart||place===eastStart+11))actualFov=min(101,actualFov+max(0,1-innerWidth/innerHeight)*19);
  // The long bronze plinth extends to both sides of the portrait frame.
  // Maintain horizontal coverage at the default lens, while allowing zoom.
  if(walk&&place===85)actualFov=max(actualFov,min(103,360/Math.PI*Math.atan(Math.tan(optics.fov*Math.PI/360)*1.13/cam.aspect)));
  if(!walk&&place===79)actualFov=FOV+max(0,.95-innerWidth/innerHeight)*39;
  if(!walk&&place===60)actualFov=clamp(FOV+max(0,.748-innerWidth/innerHeight)*48,32,96);
  if(walk&&place===51){
   actualFov=clamp(optics.fov+Math.max(0,1.6-innerWidth/innerHeight)*32,32,102)
  }
  if(!walk&&atGym(place)){
   const r=place===47?4/3:place===48?401/306:1.49;
   actualFov=clamp(360/Math.PI*Math.atan(Math.tan(FOV*Math.PI/360)*max(1,r/(innerWidth/innerHeight))),20,114)
  }
  const reference=photoViews[place-photoStart];
  if(walk&&reference){
   // Never crop a portrait clip to fit a landscape window. The calibrated
   // vertical angle is exact at the source aspect, then expand the short axis.
   const scale=max(1,reference.aspect/cam.aspect);
   actualFov=min(114,360/Math.PI*Math.atan(Math.tan(optics.fov*Math.PI/360)*scale))
  }
  if(walk&&field.has(place))actualFov=field.frame(place,cam.aspect,actualFov);
  cam.fov=actualFov;
  Object.assign(engine.lens,optics);
  if(!$('mapBox').hidden&&performance.now()-mapTime>=50)drawMap()
 }
 const map=$('map'),ctx=map.getContext('2d'),baseMap=document.createElement('canvas');
 const {ways,buildings,pads,parks,courts,river,center,upper}=data.layout;
 const pins=mapPins(data.layout);
 const mapLines=parts=>parts.map(({a,b,kind})=>[a,b,Number(kind==='divider')]);
 const fenceMap={fences:mapLines(neWalls),gates:mapLines(neGates)};
 let mapTime=0,mapReady=false,dragMap=null,instant=true,hits=[],roadNames=[];
 const atlas={x:-96,z:68,width:966};
 // A walking route ends at the door. A landmark teleport should show the
 // destination from its forecourt, with space to take off above the trees.
 const forecourts=new Map([
  ['第一教学楼',firstForecourt],
  ['第二教学楼',secondForecourt],
  ['月迹',[-97.8,290.35,.327]],['谷仓',[-103.47,246.12,.094]],
  ['主楼',[-214.69,397.78,.268]],
  ['西门',[-480.98,122.1,.108]],['校医院',[-364.5,192.34,.112]],
  ...facultyForecourts,...marketForecourts,...diningForecourts,...academicForecourts,...field.forecourts,
  ['东南门',[-54.99,444.1,.057]],['一号公寓',[83.36,360.41,.292]],['百年校钟',[107.77,360.56,.055]],
  ['国际学院',[206.62,244.29,.24]],['体育馆南公交站',[-37.63,246.08,.041]],['图书馆',[0,1,.29]],['体育馆',[-37,185,.17]],['第三教学楼',[-135.89,-2.43,.21]],
  ['工学院',[-54,-64,.24]],['三号公寓',[73,5.5,.28]],
  ['信电学院',[-155.9,-145.48,.246]],['曾宪梓报告厅',[-138.7,-71.1,.274]],
  ['水院',waterForecourt],['水利实验室',[-84.59,-148.27,.121]]
 ]);
 function resizeMap(){
  // Keep lettering legible on phones without changing the map's aspect ratio.
  const width=clamp(Math.round(map.getBoundingClientRect().width*2.25),590,1410);
  if(width===map.width)return;
  map.width=width;map.height=Math.round(width*117/141);mapReady=false
 }
 const scale=()=>map.width/atlas.width;
 const mp=e=>{const r=map.getBoundingClientRect();return [(e.clientX-r.left)/r.width*map.width,(e.clientY-r.top)/r.height*map.height]};
 const worldAt=([x,z])=>[atlas.x+(x-map.width/2)/scale(),atlas.z+(z-map.height/2)/scale()];
 const placeMap=(x,z,w)=>{
  atlas.width=clamp(w,99,1650);
  atlas.x=clamp(x,data.bounds[0],data.bounds[1]);atlas.z=clamp(z,data.bounds[2],data.bounds[3]);mapReady=false;drawMap()
 };
 function zoomMap(m,at=[map.width/2,map.height/2]){
  const [x,z]=worldAt(at),k=clamp(atlas.width*m,99,1650)/atlas.width;
  placeMap(x+(atlas.x-x)*k,z+(atlas.z-z)*k,atlas.width*k)
 }
 $('mainMap').onclick=()=>placeMap(-96,68,966);
 $('northMap').onclick=()=>placeMap(-195,-530,615);
 $('neMap').onclick=()=>placeMap(-12,-137,556);
 $('meMap').onclick=()=>placeMap(...(walk?p:[cam.position.x,cam.position.z]),310);
 $('plusMap').onclick=()=>zoomMap(.65);$('minusMap').onclick=()=>zoomMap(1/.65);
 function setMapMode(teleport){
  instant=teleport;
  $('jumpMap').setAttribute('aria-pressed',String(instant));
  $('walkMap').setAttribute('aria-pressed',String(!instant));
  const action=instant?(flight.height?'保持飞行，点选位置传送':'点选传送，自动落在附近道路'):flight.height?'先降落，再步行前往所选地点':'点选目的地，沿路步行前往';
  $('mapTip').textContent=action+(touch?' · 双指缩放':' · 拖动平移')
 }
 $('jumpMap').onclick=()=>setMapMode(true);
 $('walkMap').onclick=()=>setMapMode(false);
 // Keep the map labels compact. The dropdown also includes the names
 // visible on the door, without adding duplicate destinations.
 const doorNames=new Map([['经管院','经济管理学院 · 经管院'],['理学院','理学院 · 逸夫楼'],['风味餐厅',diningName],['公主楼东侧','公主楼东侧 · 女生公寓'],['壹品图文','壹品图文广告']]);
 const mapName=([name])=>isEnglish()?shortEnglishName(name):name==='月迹'?'月迹 · 老水塔':name;
 const pinTitle=([name])=>isEnglish()?englishName(doorNames.get(name)||name):doorNames.get(name)||mapName([name]);
 const resetSearch=bindPlaces(pins,data.layout.gates,pinTitle,pin=>travel(pin[1],pin[2],pin,instant));
 map.onwheel=e=>{e.preventDefault();zoomMap(Math.exp(clamp(e.deltaY,-160,160)*.0026),mp(e))};
 const spanOf=([x,y],[u,v])=>max(1,hypot(x-u,y-v));
 const middle=([x,y],[u,v])=>[(x+u)/2,(y+v)/2];
 map.onpointerdown=e=>{
  if(e.button!==0)return;
  const pos=mp(e);
  if(!dragMap&&e.isPrimary){
   map.setPointerCapture(e.pointerId);
   dragMap={id:e.pointerId,start:pos,a:pos,x:atlas.x,z:atlas.z,drag:false}
  }else if(dragMap&&!dragMap.pinch&&e.pointerType==='touch'){
   map.setPointerCapture(e.pointerId);
   dragMap.drag=true;
   dragMap.pinch={id:e.pointerId,b:pos,width:atlas.width,span:spanOf(dragMap.a,pos),anchor:worldAt(middle(dragMap.a,pos))}
  }
 };
 map.onpointermove=e=>{
  if(!dragMap)return;
  const pinch=dragMap.pinch;
  if(dragMap.id===e.pointerId)dragMap.a=mp(e);
  else if(pinch?.id===e.pointerId)pinch.b=mp(e);
  else return;
  if(pinch){
   const [x,y]=middle(dragMap.a,pinch.b);
   const width=clamp(pinch.width*pinch.span/spanOf(dragMap.a,pinch.b),99,1650);
   placeMap(pinch.anchor[0]-(x-map.width/2)*width/map.width,pinch.anchor[1]-(y-map.height/2)*width/map.width,width);
   return
  }
  const [x,z]=dragMap.a,dx=x-dragMap.start[0],dz=z-dragMap.start[1];
  if(!dragMap.drag&&hypot(dx,dz)<12)return;
  dragMap.drag=true;map.style.cursor='grabbing';
  placeMap(dragMap.x-dx/scale(),dragMap.z-dz/scale(),atlas.width)
 };
 map.onlostpointercapture=map.onpointercancel=e=>{
  if(dragMap?.id===e.pointerId||dragMap?.pinch?.id===e.pointerId){dragMap=null;map.style.cursor=''}
 };
 map.onpointerup=e=>{
  if(dragMap?.id!==e.pointerId&&dragMap?.pinch?.id!==e.pointerId)return;
  const dragged=dragMap.drag;dragMap=null;map.style.cursor='';
  if(dragged)return;
  const pos=mp(e),hit=hits.find(([x,z,w,h])=>abs(x-pos[0])<w/2&&abs(z-pos[1])<h/2);
  const [x,z]=worldAt(pos),direct=instant||e.shiftKey;
  let pin=hit?.[4];
  if(!pin&&!(flight.height&&direct)){
   // Building footprints lead to their entrance even when the label was
   // suppressed to keep a small screen readable.
   const box=buildings.find(([l,n,r,b])=>x>=l&&x<=r&&z>=n&&z<=b);
   if(box){
    const [l,n,r,b]=box;
    pin=pins.find(([,u,v])=>u>=l&&u<=r&&v>=n&&v<=b)
   }
  }
  travel(x,z,pin,direct)
 };
 function travel(x,z,pin,direct){
  const [l,r,n,b]=data.bounds;
  const approach=direct&&pin&&forecourts.get(pin[0]);
  let [a,c]=approach||(pin?pin.slice(3,5):[x,z]);
  const inAir=direct&&flight.height>0;
  // Frame the library facade from across the square on high approaches.
  if(inAir&&pin?.[0]==='图书馆')c+=max(0,flight.height-28);
  const upper=!pin&&field.map(a,c);
  const dest=inAir?(a>=l&&a<=r&&c>=n&&c<=b?[a,c]:null):upper||nav.landing(a,c,direct?flight.clearLanding:undefined);
  if(!dest){$('mapTip').textContent='此处离校内道路较远，请点选道路或地名';return}
  mapToggle(false);
  if(ride.active)goFoot();
  if(!direct){
   if(flight.height)toggleFlight();
   if(!flight.height)autoWalk(dest[0],dest[1],dest.deck);
   return
  }
  resetKeys();cancelPath();
  if(!walk){walk=true;optics.fov=personalFov;controls[1]()}
  p=dest;place=-1;eyeShift=0;focusCourt=false;progress=0;
  locationTitle(...p,pin?.[0]);
  const offset=hypot(p[0]-a,p[1]-c);
  const [u,v]=approach?.[3]??(pin?pin.slice(1,3):[x,z]);
  if((pin||offset>2)&&hypot(u-p[0],v-p[1])>.3)yaw=atan2(u-p[0],p[1]-v);
  if(inAir){
   flight.start(p,flight.height);
   if(pin)pitch=-atan2(flight.height*.78,max(14,hypot(u-p[0],v-p[1])))
  }else{
   groundY=nav.footHeight(p);pitch=approach?approach[2]:pin ? .08 : -.035;rig.snap(yaw,pitch)
  }
  guide.focus(inAir?null:pin?.[0],p,yaw);
  clearRate();engine.discontinuity();updateButton();changed=true;
  hint(pin?'已到达 · '+pinTitle(pin):offset>1?'已传送至附近道路':'已传送',1600)
 }
 function drawBase(g){
  const s=scale(),W=map.width,H=map.height,px=x=>(x-atlas.x)*s+W/2,pz=z=>(z-atlas.z)*s+H/2;
  g.fillStyle='#efeee6';g.fillRect(0,0,W,H);
  g.setTransform(s,0,0,s,px(0),pz(0));g.lineJoin='round';g.lineCap='round';
  const rect=(l,n,r,b,c)=>{g.fillStyle=c;g.fillRect(l,n,r-l,b-n)};
  function line(points,c,w){
   g.beginPath();for(let q of points)g.lineTo(...q);
   if(!w){g.closePath();g.fillStyle=c;g.fill()}else{g.lineWidth=w;g.strokeStyle=c;g.stroke()}
  }
  for(const area of [center,upper]){line(area,'#c7d7b7');line([...area,area[0]],'#899f86',1.4/s)}
  line(river,'#abcbc9',36);line(river,'#83b6c1',17);
  for(let [x,z,u,v,k] of pads)rect(x,z,u,v,k==='court'?'#80a897':'#eae8dc');
  for(let r of parks)rect(...r,'#acc99e');
  for(let kind of ['street','walk','road','lane']){
   for(let {kind:k,points,width:w} of ways)if(k===kind){
    if(k==='road')line(points,'#fcfcf7',w+3.5);
    line(points,k==='street'?'#ccd0cd':k==='lane'?'#b7b8b0':k==='walk'?'#fffdf4':'#ffffff',w)
   }
  }
  for(let [x,z,u,v,t] of buildings){
   rect(x+1.8,z+1.9,u+1.8,v+1.9,'#45554d3d');
   rect(x,z,u,v,['#ba8063','#ac5e49','#8b958e','#cfb288'][t])
  }
  // A lighter span distinguishes the elevated bridge from both solid footprints.
  const {west,east,z,depth}=bridge;
  rect(west,z-depth/2,east,z+depth/2,'#c3a994');
  for(const side of [-1,1])line([[west,z+side*depth/2],[east,z+side*depth/2]],'#785c49',.42);
  for(const [X,Z,w,d,k] of data.map)if(k!==4)rect(X-w/2,Z-d/2,X+w/2,Z+d/2,['#709167','#9cb589','#86bac9','#ae826b'][k]);
  drawSports(g,courts,s);drawSoutheast(g,s);
  drawGarden(g);field.draw(g);
  // The backing canvas is larger than its displayed CSS rectangle.
  drawBoundary(g,fenceMap,s*(map.clientWidth||W)/W);
  if(s>3.6)for(const [x,z,h,r] of data.plants){
   g.fillStyle='#5e865883';g.beginPath();g.arc(x,z,min(1.8,r*.72),0,Math.PI*2);g.fill()
  }
  g.resetTransform();g.textAlign='center';g.textBaseline='middle';g.font='600 27px "Microsoft YaHei",sans-serif';
  g.fillStyle='#586e70';
  roadNames=[];
  const westX=px(SX(-512)),westY=pz(SZ(16));
  const westLabel=ui('学清路'),westSpan=isEnglish()?g.measureText(westLabel).width:105;
  if(westX>23&&westX<W-23&&westY>westSpan/2+5&&westY<H-westSpan/2-5){
   if(isEnglish()){
    g.save();g.translate(westX,westY);g.rotate(-Math.PI/2);g.fillText(westLabel,0,0);g.restore()
   }else for(const [i,glyph] of [...westLabel].entries())g.fillText(glyph,westX,westY+(i-1)*34);
   roadNames.push([westX,westY,34,westSpan])
  }
  // Slide street names along their centreline near a cropped map edge.
  // Do not leave a single clipped character or cover the compass.
  for(const [name,x,z,a] of [['石板房南路',-271,-280,-.045],['清华东路',-92,434,0],['小月河',160,-119,.87]]){
   const t=ui(name);
   const length=g.measureText(t).width,dx=abs(cos(a)),dz=abs(sin(a));
   const w=length*dx+31*dz,h=length*dz+31*dx;
   const anchor=px(SX(x)),u=clamp(anchor,w/2+15,W-w/2-15),v=pz(SZ(z))+(u-anchor)*Math.tan(a);
   if(abs(u-anchor)>min(92*s,length+14)||v<h/2+9||v>H-h/2-9||u+w/2>W-104&&v-h/2<139)continue;
   g.save();g.translate(u,v);g.rotate(a);g.fillText(t,0,0);g.restore();
   roadNames.push([u,v,w,h])
  }
  g.fillStyle='#284c40';g.font='bold 32px sans-serif';g.fillText('N',W-53,46);
  line([[W-54,66],[W-37,119],[W-54,107],[W-71,119]],'#284c40');
  const dist=scaleDistance(W/s);
  g.textAlign='left';g.font='bold 26px sans-serif';g.fillText(dist+' m',28,H-56);
  g.fillRect(28,H-34,s*dist,6)
 }
 function paintMapNames(player,trail){
  const s=scale(),W=map.width,H=map.height,destination=journey?.target;
  const project=(x,z)=>[(x-atlas.x)*s+W/2,(z-atlas.z)*s+H/2];
  const route=trail.map(a=>project(...a));
  const font=level=>'600 '+((level<0?28:level===0?31:27)-(isEnglish()?3:0))+'px "Microsoft YaHei",sans-serif';
  ctx.save();ctx.resetTransform();ctx.textAlign='center';ctx.textBaseline='middle';
  hits=arrangeMap({W,H,scale:s,pins,project,player:project(...player),route,destination,forecourts,roadNames,
   measure:pin=>{ctx.font=font(pin[5]);return ctx.measureText(mapName(pin)).width}});
  for(const [u,v,w,h,pin] of hits){
   const [x,z]=project(pin[1],pin[2]);
   if(abs(u-x)<w/2+3&&abs(v-z)<h/2+3)continue;
   ctx.strokeStyle='#38584a99';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(u,v);ctx.lineTo(x,z);ctx.stroke()
  }
  for(const [u,v,w,h,pin] of hits){
   const selected=pin[0]===destination,level=pin[5];
   ctx.font=font(level);ctx.fillStyle=selected?'#a43659':level<0?'#185748':level===0?'#fffdf8f5':'#f8f9f2ee';
   ctx.beginPath();roundedBox(ctx,u-w/2,v-h/2,w,h,9);ctx.fill();
   ctx.fillStyle=selected||level<0?'#fff':'#233e36';ctx.fillText(mapName(pin),u,v+1)
  }
  ctx.restore()
 }
 function drawMap(){
  mapTime=performance.now();
  if(!mapReady){
   baseMap.width=map.width;baseMap.height=map.height;
   drawBase(baseMap.getContext('2d'));mapReady=true
  }
  ctx.resetTransform();ctx.drawImage(baseMap,0,0);
  const s=scale();ctx.setTransform(s,0,0,s,map.width*.5-atlas.x*s,map.height*.5-atlas.z*s);
  let [x,z]=walk?p:[cam.position.x,cam.position.z];
  const trail=path.length?path:journey?.preview||[],end=journey?.goal();
  if(trail.length){
   ctx.lineJoin='round';ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x,z);
   for(const a of trail)ctx.lineTo(...a);
   ctx.lineWidth=10/s;ctx.strokeStyle='#ffffffce';ctx.stroke();
   ctx.lineWidth=6/s;ctx.strokeStyle=path.length?'#1661bc':'#ac395d';ctx.stroke()
  }
  if(trail.length||end){
   const mark=trail.at(-1)??end;
   ctx.beginPath();ctx.arc(...mark,10/s,0,Math.PI*2);
   ctx.fillStyle=path.length?'#1661bc':'#ac395d';ctx.fill();ctx.strokeStyle='white';ctx.lineWidth=3/s;ctx.stroke()
  }
  paintMapNames([x,z],trail.length?trail:end?[end]:[]);
  ctx.save();ctx.translate(x,z);ctx.scale(2.48/s,2.48/s);ctx.rotate(yaw);ctx.beginPath();ctx.moveTo(0,-10.6);ctx.lineTo(6.2,6.9);ctx.lineTo(0,4);ctx.lineTo(-6.2,6.9);ctx.closePath();ctx.strokeStyle='white';ctx.lineWidth=3;ctx.stroke();ctx.fillStyle='#125fbf';ctx.fill();ctx.restore()
 }
 // Count rendered animation frames only. Opening the menu after coming
 // to rest shows the last complete second of motion, never a static RAF rate.
 let measured='',span=0,samples=0,stamp=0;
 const readout=$('performanceReadout');
 function showRate(){
  const size=engine.sceneSize;
  readout.hidden=!size&&!measured;
  readout.textContent=size?
   [tr('场景 ','Scene ')+size.width+' × '+size.height,tr('输出 ','Output ')+view.width+' × '+view.height,measured].filter(Boolean).join('　'):measured;
  const level=$('heightReadout');level.hidden=!walk;
  if(walk){
   const [x,z]=p,delta=(altitude(x+8*sin(yaw),z-8*cos(yaw))-altitude(x,z))*12.5;
   const grade=Math.abs(delta)<.05?tr('近水平','level'):(delta>0?tr('上坡 ','up '):tr('下坡 ','down '))+Math.abs(delta).toFixed(1)+'%';
   level.textContent=tr('估算高差　脚下 ','Elevation ~ ')+nav.footHeight(p).toFixed(2)+tr(' m　前方 ',' m · ahead ')+grade;
  }
 }
 function pauseSampling(){
  stamp=span=samples=0;graphics.reset()
 }
 function clearRate(){
  measured='';pauseSampling();showRate()
 }
 function sampleRate(now,moving){
  if(!moving||inWelcome()||guide.active||journey.menu||!$('cameraBox').hidden||!$('mapBox').hidden||!$('calendar').hidden||
     $('help').open||document.hidden||revealing||detailTask){pauseSampling();return}
  if(stamp&&now-stamp>450)pauseSampling();
  if(stamp&&now>stamp){
   span+=now-stamp;samples++;
   if(span>=1000){
    const fps=samples*1000/span;
    measured=tr('最近移动约 ','Moving ~ ')+Math.round(fps)+tr(' 帧/秒',' fps');
    span=samples=0;
    if(graphics.sample(fps,now)){
     engine.setQuality(graphics.level.preset);showGraphics();
     stamp=0;return
    }
   }
  }
  stamp=now
 }
 function prepareChoice(){
  releaseForPanel();closePanels();resetKeys();hint('',0);
  document.body.classList.remove('hide')
 }
 function selectIdentity(){
  prepareChoice();openWelcome(true)
 }
 function resetTitle(){
  const name=originPlan?.spawn||originPlan?.from;
  const text=name?tr('回到'+name+(originPlan.role==='fresh'?'，重新报到':''),'Return to '+shortEnglishName(name)+(originPlan.role==='fresh'?' & restart check-in':'')):tr('回到起始机位','Return to start');
  $('reset').setAttribute('aria-label',text);
  $('reset').title=text+tr('（G）',' (G)')
 }
 function mount(kind,id){
  if(!ride.mount(kind,p,yaw,id))return false;
  album?.close();
  flight.stop();walk=true;cancelPath();resetKeys();place=-1;
  yaw=ride.yaw;pitch=eyeShift=0;focusCourt=false;groundY=nav.footHeight(p);
  locationTitle(...p);focusView();clearRate();engine.discontinuity();updateButton();changed=true;
  return true
 }
 function goFoot(){
  if(flight.height){toggleFlight();return !flight.height}
  focusView();
  if(!ride.active){enterOnFoot();return true}
  yaw=ride.yaw;ride.exit(p);resetKeys();
  pitch=.035;groundY=nav.footHeight(p);rig.snap(yaw,pitch);
  optics.fov=personalFov;controls[1]();journey.refreshRide();
  locationTitle(...p);clearRate();engine.discontinuity();updateButton();changed=true;
  return true
 }
 function showRoute(dest,route){
  mapToggle(true);setMapMode(false);
  const target=pins.find(pin=>pin[0]===journey.target);
  const line=[p,...route,dest];
  if(target)line.push(target.slice(1,3));
  const xs=line.map(a=>a[0]),zs=line.map(a=>a[1]),l=min(...xs),r=max(...xs),n=min(...zs),s=max(...zs);
  placeMap((l+r)/2,(n+s)/2,max(135,(r-l)*1.38+70,(s-n)*map.width/map.height*1.24+50));
  $('walkMap').focus({preventScroll:true})
 }
 guide=createPlaceGuide({pins,forecourts,buildings,
  prepare:()=>{prepareChoice();pauseSampling()},
  resume:()=>{focusView();prev=performance.now();changed=true},
  locate:([name,x,z])=>{mapToggle(true);placeMap(x,z,220);$('mapTip').textContent='地图中心 · '+localName(name)}
 });
 journey=campusHUD({pins,ride,state:()=>({p,yaw,walk,air:flight.height,path,paused}),actions:{
  // A native dialog emits close asynchronously after the passenger panel
  // takes focus. Do not steal the keyboard back when it finally fires.
  hint,prepare:prepareChoice,focus:()=>{if(!life.riding)focusView()},identity:selectIdentity,mount,exit:goFoot,map:showRoute,bell:bikeBell,
  handbrake:()=>{brakeFor=1.4},
  invalidate:()=>{focusView();engine.discontinuity();changed=true},
  mapDirty:()=>{mapReady=false;changed=true},
  route:goal=>walkTo(nav,mesh,p,goal),
  lead:dest=>{closePanels();focusView();place=-1;autoWalk(...dest)},
  pause:()=>{if(path.length)tour()},cancel:cancelPath
 }});
 function boardShuttle(){
  if(life.riding||printing||busy||film||guard.lost)return;
  const hidden=document.body.classList.contains('hide');
  if(ride.active)goFoot();
  album?.close();prepareChoice();cancelPath();flight.stop();
  if(hidden)document.body.classList.add('hide');
  life.board(...p);
  locationTitle(...p,'校园观光车');
  view.inert=true;
  walk=true;place=-1;eyeShift=0;focusCourt=guided=paused=false;progress=cruise=0;
  shuttle.show(true);clearRate();engine.discontinuity();changed=true
 }
 function leaveShuttle(){
  if(!life.riding)return;
  if(!guard.lost)finishTour('shuttle');
  const stop=life.cart.stop;
  p=life.dismount();groundY=nav.footHeight(p);
  // At a stop look towards its landmark. Away from a stop keep the road
  // heading so the rider can continue walking in the same direction.
  const landmark=stop&&pins.find(pin=>pin[0]===stop.name);
  yaw=landmark?atan2(landmark[1]-p[0],p[1]-landmark[2]):life.cart.yaw;
  pitch=.035;rig.snap(yaw,pitch);optics.fov=personalFov;controls[1]();
  shuttle.show(false);view.inert=false;focusView();resetKeys();
  guide?.focus(null);
  locationTitle(...p,stop?.label);clearRate();engine.discontinuity();updateButton();journey.refreshRide();changed=true
 }
 const shuttle=shuttlePanel(life,{board:boardShuttle,exit:leaveShuttle,
  invalidate:()=>{engine.discontinuity();changed=true}
 });
 function handleEntry(plan){
  focusView();
  if(plan.resume){changed=true;return}
  album?.close();
  ride.setGender(plan.gender);
  const name=plan.spawn||plan.from;
  const pin=pins.find(a=>a[0]===name);
  originPlan=pin?{...plan}:null;resetTitle();
  if(!pin){
   journey.start(null);
   if(plan.night)album.open();else jump(homeStation,true);
   if(plan.cinema)startStory(true,false);
   return
  }
  prepareChoice();focusView();ride.stop();flight.stop();cancelPath();
  walk=true;place=-1;eyeShift=0;focusCourt=false;progress=cruise=0;
  rotated=guided=paused=false;
  p=nav.spawn(pin[3],pin[4]);groundY=nav.footHeight(p);
  const gate=campus.gates.includes(name);
  yaw=gate?atan2(p[0]-pin[1],pin[2]-p[1]):atan2(pin[1]-p[0],p[1]-pin[2]);
  pitch=gate?.024:.16;rig.snap(yaw,pitch);optics.fov=personalFov;controls[1]();
  guide.focus(name,p,yaw);
  locationTitle(...p,name);clearRate();engine.discontinuity();updateButton();changed=true;
  journey.start({...plan});loadMesh();
  const dest=plan.to&&pins.find(a=>a[0]===plan.to);
  if(dest)autoWalk(dest[3],dest[4]);
  else hint(name+' · '+(plan.role==='fresh'?'先去中心体育馆报到':'自由漫游'),2000)
 }
 function fromAlbum(shared=false){
  if(location.hash==='#pavers'){
   jump(0,true);
   p=nav.spawn(.25,34.3);groundY=nav.height(...p);
   yaw=atan2(.29,4.8);pitch=atan2(-3.59,hypot(.29,4.8));
   optics.fov=50;controls[1]();rig.snap(yaw,pitch);
   replaceAddress('#pavers');
   if(!search.has('light'))webgl?lighting(6):lighting(-1,[3,1077,3]);
   return true
  }
  if(location.hash==='#lamps'){
   jump(41);
   p=nav.spawn(-67.13,-3.847);groundY=nav.height(...p);
   yaw=Math.atan2(-21.87,11.635);pitch=.011;
   rig.snap(yaw,pitch);replaceAddress('#lamps');
   if(!search.has('light'))webgl?lighting(6):lighting(-1,[3,1018,3]);
   return true
  }
  if(location.hash==='#bridge'){
   // Match the overhead field check at 20 m AGL, looking south-west.
   jump(photoStart+19);
   p=[-157.78,-146.14];flight.start(p,20);place=-1;
   locationTitle(...p,'信电学院连廊');
   yaw=atan2((bridge.west+bridge.east)*.5-p[0],p[1]-bridge.z);pitch=-.372;optics.fov=49;controls[1]();
   rig.snap(yaw,pitch);showAltitude();updateButton();
   if(!search.has('light'))webgl?lighting(6):lighting(-1,[3,1077,3]);
   return true
  }
  const photo=Number(location.hash.match(/^#photo-(\d{1,2})$/)?.[1]);
  if(photoViews[photo-1]){selectPhoto(photo-1);return true}
  const id=Number(location.hash.slice(1));
  if(!Number.isInteger(id)||id<1||id>stations.length)return false;
  // A shared camera's compact payload is paired with its numeric fragment.
  // Rewriting #128 to #photo-1 here would discard that payload on refresh.
  if(!shared&&isPhoto(id-1))selectPhoto(id-photoStart-1);else jump(id-1);
  return true
 }
 // Opening a bookmark while the role picker is on screen is a same-page
 // navigation. A valid camera link takes precedence over an older choice.
 function readCameraLink(shared=false){
  if(life.riding)leaveShuttle();
  if(guide.active)guide.close();
  if(!fromAlbum(shared))jump(homeStation,true);
  else if(dismissWelcome())focusView()
 }
 const sharedView=readView(new URL(location.href),stations,data.bounds,flightLimit);
 readCameraLink(!!sharedView);
 lookHint();
 if(search.has('light'))lighting(Number.isInteger(startLight)&&startLight>=0&&startLight<modes.length?startLight:0);
 else if(!isPhoto(place)&&location.hash!=='#bridge'&&location.hash!=='#lamps'&&location.hash!=='#pavers'){
  if(webgl)lighting(glPreset);else lighting(-1,homeSky)
 }
 album=nightAlbum({stations,jump,lighting,makeCard,release:releaseForPanel,focus:focusView});
 if(search.get('night')==='1'&&!recovery&&!sharedView)album.open(Number(location.hash.slice(1)));
 addEventListener('hashchange',()=>readCameraLink());
 let lastAir=0,adaptUntil=0,film=null,shot=-1,warmTurns=null,revealing=true;
 function drawStory(seconds,dt,still=0){
  const cinema=film?.cinema;
  const {pose:[x,y,z,X,Y,Z,angle],light,ev,k,settings,phase}=cinema?cinemaFrame(seconds,nav):frameAt(seconds,nav);
  const cut=shot!==k||still>0;
  if(cut)locationTitle(x,z,cinema?reels[k].place:undefined);
  shot=k;
  Object.assign(engine.lens,optics,{lock:false,ev:ev+optics.ev,grain:optics.grain*.66});
  if(cinema&&cut){
   if(webgl){if(mode!==light)lighting(light)}
   else lighting(-1,settings);
   document.body.dataset.chapter=String(k+1);
  }else if(!cinema&&!keeping&&mode!==light)lighting(light);
  if(cut)engine.discontinuity();
  cam.clearViewOffset();cam.near=.085;
  cam.fov=clamp(angle+Math.max(0,1.63-innerWidth/innerHeight)*28,30,104);
  cam.position.set(x,y,z);cam.lookAt(X,Y,Z);
  for(let n=0;n<Math.max(1,still);n++)paintFrame(dt,true,!cut,false);
  if(cinema){
   if(cut){film.dissolve.show();film.saved=false}
   if(!film.saved&&(phase>.978||film.skip!==undefined)){film.dissolve.capture();film.saved=true}
  }
 }
 function startStory(cinema=false,fullscreen=true){
  if(film||guard.lost||busy||printing)return;
  if(life.riding)leaveShuttle();
  if(ride.active)goFoot();
  album?.close();
  if(lockMouse())document.exitPointerLock();
  resetKeys();cancelPath();closePanels();hint('',0);focusView();
  keeping=$('follow').checked;
  film={origin:null,sceneLabel,titleX,titleZ,light:mode,settings:calendar.slice(),exposure:engine.exposure,hidden:document.body.classList.contains('hide')};
  if(cinema){
   const chapter=Number(new URLSearchParams(location.search).get('chapter'));
   const start=Number.isInteger(chapter)&&chapter>=1&&chapter<=reels.length?chapter-1:0;
   Object.assign(film,{cinema:true,playhead:start*reelSeconds,elapsed:0,paused:false,redraw:1,dissolve:dissolve(view,constrained)});
   document.body.classList.add('cinema');
   if(fullscreen)document.dispatchEvent(new Event('campus:showcase'))
  }
  document.body.classList.add('hide');shot=-1
 }
 function endStory(){
  if(!film)return;
  if(film.cinema){
   if(!guard.lost)finishTour('cinema');
   film.dissolve.dispose();
   document.body.classList.remove('cinema');delete document.body.dataset.chapter;
   document.dispatchEvent(new Event('campus:showcase-cancel'))
  }
  document.body.classList.toggle('hide',film.hidden);
  sceneLabel=film.sceneLabel;syncTitle();titleX=film.titleX;titleZ=film.titleZ;
  keeping=false;
  if(guard.lost){
   // Recovery needs the original light and position. The old GPU can no
   // longer accept texture uploads or a final render from the film.
   mode=film.light;calendar=film.settings;film=null;return
  }
  lighting(film.light,film.light<0?film.settings:undefined);engine.exposure=film.exposure;film=null;position();engine.discontinuity();
  changed=true;prev=performance.now();focusView()
 }
 $('story').onclick=()=>startStory();
 $('cinemaStart').onclick=()=>startStory(true);
 document.addEventListener('campus:exit-showcase',()=>{if(film?.cinema)endStory()});
 addEventListener('pointerdown',e=>{
  if(!film)return;
  e.preventDefault();e.stopPropagation();endStory()
 },true);
 addEventListener('wheel',e=>{if(film){e.stopPropagation();endStory()}},true);
 addEventListener('hashchange',endStory,true);
 function loop(now){
  if(guard.lost)return;
  try{frame(now)}catch(error){guard.halt(error)}
 }
 function frame(now){
  if(busy||document.hidden){lastAir=0;requestAnimationFrame(loop);return}
  if(sound.enabled)sound.ambience(area);
  const dt=clamp((now-prev)*.001,.001,.14);prev=now;
  engine.checkProgress?.(dt);
  if(!printing&&!inWelcome()&&!guide.active&&!journey.menu&&!$('help').open&&$('mapBox').hidden&&!film?.paused)life.advance(dt);
  if(life.riding){
   const cart=life.cart;
   p[0]=cart.x;p[1]=cart.z;yaw=cart.yaw;
   shuttle.status();
   if(!engine.backpressured){
    position();paintFrame(dt,true,true);sampleRate(now,true);changed=false
   }
   requestAnimationFrame(loop);return
  }
  if(film){
   if(film.cinema){
    // A busy GPU skips a presentation, not the elapsed time. Keep long
    // interruptions bounded so no cut is missed. WebKit can clear the first
    // presentation after rotating a paused canvas. Present the same pose on
    // two consecutive available frames after resize/resume, then idle again.
    if(!film.paused)film.elapsed=Math.min(.18,film.elapsed+dt);
    if(!engine.backpressured&&(!film.paused||film.redraw||film.skip!==undefined)){
     film.shown=film.playhead;film.redraw=Math.max(0,film.redraw-1);
     drawStory(film.shown,film.elapsed||dt);
     if(film.skip!==undefined){
      film.playhead=film.skip;film.skip=undefined;film.redraw=Math.max(1,film.redraw)
     }else film.playhead=(film.playhead+film.elapsed)%cinemaDuration;
     film.elapsed=0
    }
    requestAnimationFrame(loop);return
   }
   film.origin??=now;
   const seconds=(now-film.origin)/1000;
   if(seconds<duration){
    if(!engine.backpressured)drawStory(seconds,dt);
    requestAnimationFrame(loop);return
   }
   endStory()
  }
  const covered=printing||inWelcome()||guide.active;
  if(!covered&&!journey.menu&&!$('help').open){
   const count=Math.ceil(dt*90);
   for(let i=0;i<count;i++)update(dt/count);
   if(album.active&&(flight.height||path.length||movingKeys.some(k=>keys.has(k))||stick[0]||stick[1]))album.close();
   if(!album.active)journey.update(now)
  }
  guide.update(now,p,yaw,walk&&!covered&&!revealing&&!flight.height&&!ride.active&&!isPhoto(place)&&
   !journey.menu&&!$('help').open&&$('mapBox').hidden&&$('cameraBox').hidden&&$('calendar').hidden&&!document.body.classList.contains('hide'));
  if(walk&&(p[0]-titleX)**2+(p[1]-titleZ)**2>=36)locationTitle(...p);
  if(changed){settled=0;adaptUntil=now+2020}
  // The illustrated welcome and quick map cover the entire canvas. Finish
  // pending uploads and shader switches, then leave the hidden scene at rest.
  const animate=!covered&&((!webgl&&engine.inBreeze()&&now-lastAir>=1000/30-1)||
   (!journey.menu&&!$('help').open&&$('mapBox').hidden&&life.due(now,area)));
  const accumulating=webgl?settled<32:engine.needsSamples;
  if(engine.consumeUpgrade?.())changed=true;
  const active=changed||capture;
  if((capture||!engine.backpressured)&&(active||(!covered&&!revealing&&!engine.refining&&(animate||accumulating||(!optics.lock&&now<adaptUntil))))){
   const elapsed=lastAir?Math.max(0,now-lastAir)*.001:dt;lastAir=now;
   sampleRate(now,walk&&changed&&!capture);
   position();paintFrame(dt,walk,changed,capture,elapsed);settled++;changed=false;
   if(capture)saveFrame();
  }
  if(warmTurns&&!engine.backpressured&&!engine.uploading&&!warmTurns(now,active,!!detailTask)){
   warmTurns=null;
   geometry.sweep(Infinity)
  }
  requestAnimationFrame(loop)
 }
 pinchButtons([view,map],document.querySelectorAll('#travel button,#qualityToggle,#localeToggle,#mapBox button,#calendarToggle'));
 onLanguage(()=>{
  syncTitle();resetTitle();clearRate();updateCalendar();hint('',0);
  mapReady=false;changed=true;
  if(!$('mapBox').hidden)drawMap()
 });
 // Save a pedestrian bookmark on context loss. A vehicle or an auto-walk
 // always returns stationary so recovery cannot carry a visitor through a gate.
 profile.snapshot=()=>{
  resetKeys();clearTimeout(pendingResize);sound.dispose();
  // The panorama drag surface and the outgoing dissolve both cover the
  // normal loader. Remove them before focusing the recovery controls.
  if(film)endStory();
  if(life.riding){
   shuttle.show(false);view.inert=false;
   p=life.dismount();yaw=life.cart.yaw;pitch=.035;optics.fov=personalFov;
   titleX=titleZ=NaN
  }
  return {p:p.slice(0,2),deck:!!p.deck,height:flight.height,yaw,pitch,walk,place,fov:optics.fov,calendar,mode,
    label:sceneLabel,titleX,titleZ,
   orbit:walk?undefined:[distance,FOV,target.y],
   plan:journey.plan,completed:journey.journal?.done,origin:originPlan,gender:ride.gender,graphics:preferred}
 };
 function resumeBookmark(mark,shared=false){
  if(!mark||!Array.isArray(mark.p)||mark.p.length!==2||!mark.p.every(Number.isFinite)||
     ![mark.yaw,mark.pitch,mark.fov].every(Number.isFinite))return;
  if(mark.walk){
   const upper=mark.deck&&Object.assign([...mark.p],{deck:true});
   const q=mark.height>0?(shared?mark.p.slice():safeLanding(mark.p,mark.height)):
    upper&&Number.isFinite(nav.footHeight(upper))?upper:nav.landing(...mark.p)||safeLanding(mark.p,0);
   // Even if no safe point can be found, keep the starting camera and
   // restore the task journal and light independently.
   if(q){
    p=q;groundY=nav.footHeight(p);walk=true;eyeShift=0;flight.stop();
    if(shared&&mark.height>0)flight.start(p,mark.height);
    // Keep the station's two-way walk and photo controls if still on foot.
    place=!mark.height&&Number.isInteger(mark.place)&&stations[mark.place]?mark.place:-1;
    yaw=mark.yaw;pitch=mark.pitch;rig.snap(yaw,pitch);
    optics.fov=clamp(mark.fov,26,102);controls[1]();
    const sameArea=Number.isFinite(mark.titleX)&&Number.isFinite(mark.titleZ)&&
     hypot(mark.titleX-p[0],mark.titleZ-p[1])<6&&typeof mark.label==='string'&&mark.label.length<120;
    if(sameArea)locationTitle(mark.titleX,mark.titleZ,mark.label);
    else if(shared&&place>=0&&hypot(stations[place][2][0]-p[0],stations[place][2][2]-p[1])<6){
     locationTitle(...p,photoViews[place-photoStart]?.label||stations[place][0])
    }
    else locationTitle(...p)
   }
  }else if(Number.isInteger(mark.place)&&stations[mark.place]){
   jump(mark.place);
   if(Array.isArray(mark.orbit)&&mark.orbit.length===3&&mark.orbit.every(Number.isFinite)&&mark.orbit[0]>0){
    [distance,FOV,target.y]=mark.orbit;
    yaw=mark.yaw;pitch=mark.pitch;rig.snap(yaw,pitch)
   }
  }
  if(shared){
   optics.height=mark.eye;optics.ev=mark.ev;controls.forEach(sync=>sync())
  }
  if(mark.origin&&pins.some(pin=>pin[0]===mark.origin.spawn||pin[0]===mark.origin.from)){
   originPlan=mark.origin;resetTitle()
  }
  ride.setGender(mark.gender||mark.origin?.gender);
  const plan=mark.plan;
  if(plan?.role==='fresh'&&campus.dorms.some(d=>d[0]===plan.dorm)&&(!plan.meal||campus.meals.includes(plan.meal))){
   journey.start(plan,Array.isArray(mark.completed)?mark.completed:[]);loadMesh()
  }
  if(Number.isInteger(mark.mode)&&mark.mode>=0&&mark.mode<modes.length)lighting(mark.mode);
  else if(!webgl&&mark.mode===-1&&Array.isArray(mark.calendar)&&[3,4].includes(mark.calendar.length)&&mark.calendar.every(Number.isFinite))lighting(-1,mark.calendar);
  updateButton();changed=true;engine.discontinuity()
 }
 if(!recovery&&sharedView)resumeBookmark(sharedView,true);
 else if(!recovery?.snapshot?.entrance)resumeBookmark(recovery?.snapshot);
 advance(89);
 $('status').textContent=webgl?'正在绘制校园场景':'正在准备校园材质';
 await next();await next();
 // On a cold WebGL start the first synchronous draw can hold the main
 // thread beyond the GI timeout, even if the response has already arrived.
 // Give the requested sky a short head start. Slow links keep direct light.
 if(webgl)await Promise.race([engine.irradiance.ready(),new Promise(resolve=>setTimeout(resolve,200))]);
 else{
  advance(92,720);
  await engine.prepareMaterials();
  if(guard.lost)return;
  $('status').textContent='正在绘制校园场景'
 }
 // Draw the first still behind the loader. A light update or input during
 // the GPU wait invalidates it. Otherwise leave the fade to the compositor.
 if(guard.lost)return;
 position();paintFrame(.033,walk,true);changed=false;
 advance(95);
 await engine.ready?.();
 if(guard.lost)return;
 geometry.sweep(Infinity);
 if(!webgl){
  position();paintFrame(.016,walk,changed);changed=false;
  await engine.ready();
  if(guard.lost)return;
 }
 prev=performance.now();requestAnimationFrame(loop);
 await hideLoader(()=>{
  if(guard.lost)return;
  revealing=false;
  campusReady(handleEntry);
  if(!recovery&&!sharedView&&search.get('tour')==='shuttle')boardShuttle();
  if(!recovery&&!sharedView&&search.get('tour')==='cinema')startStory(true,false);
  if(recovery&&!resumeEntrance(recovery.snapshot?.entrance,device)){
   focusView();hint('漫游已恢复，移动已暂停 · 本次使用'+graphics.level.label+'画质',3200)
  }
  if(hasStarter&&(recovery||constrained||graphics.level.id==='eco'||graphics.settings.quality==='smooth')){
   textureState('preview');detailInfo.textContent='基础材质 · 可在画质设置中升级'
  }else if(hasStarter)loadDetails();
  else textureState('ready');
  if(!webgl&&!guard.lost)engine.prepareTurns().then(task=>{if(!guard.lost)warmTurns=task}).catch(error=>console.warn('无法预热视角',error))
 });

 /* DEV */
}
export function boot(webgl=false,starter,onUnsupported,entry={}){
 const device=entry.device??(touch?'mobile':'desktop');
 const profile={...entry,device,webgl,constrained:device!=='desktop'};
 const guard=watchGraphics(view,profile,()=>{
  const entrance=pendingEntrance();
  dismissWelcome();
  return entrance?{entrance,graphics:profile.options}:profile.snapshot?.()
 });
 requestAnimationFrame(()=>start(webgl,starter,profile,guard).catch(error=>{
  if(guard.lost)return;
  if(!webgl&&error?.code==='WEBGPU_INIT'&&onUnsupported)onUnsupported();
  else fail(error)
 }))
}
