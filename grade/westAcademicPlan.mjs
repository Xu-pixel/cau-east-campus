// Entrance coordinates are in site metres. Walk to the apron and teleport to a
// wider view. Keep the original short pin labels for saved map selections.
import {SX,SZ} from './survey.mjs';
import {walkLook,followWalk} from './marketPlan.mjs';

const lib={name:'老图书馆',eye:[-239.2,192.6],look:[SX(-245),192.6],door:[-252.6,192.6],pin:[SX(-255),192.6],pitch:.22};
const econ={name:'经管院',eye:[-350.25,361.36],look:[SX(-334),361.36],door:[-363.05,361.36],pin:[SX(-342.5),361.36],pitch:.21};
const hall={name:'理学院',eye:[-392.2,116.6],look:[-391.54,135.05],door:[-391.54,130.14],pin:[-391.54,SZ(135)],pitch:.25};
const metal={name:'金工楼',eye:[-393,309],look:[SX(-390),SZ(278)],door:[SX(-390),303.35],pin:[SX(-390),SZ(270)],pitch:.185};
export const academicStops=[econ,lib,hall,metal];
export const academicDoors={libraryZ:lib.look[1],econZ:econ.look[1],shopX:metal.look[0]};
export const academicForecourts=academicStops.map(({name,eye,pitch})=>[name,[...eye,pitch]]);
export const pavilion=[-290.8,253.92];
export function academicTitle(x,z){
 if(x<-345&&x>-369&&z>333&&z<387)return '经济管理学院';
 if(x<-226&&x>-259&&z>178&&z<206)return '老图书馆';
 if(x<-370&&x>-411&&z>114&&z<135.3)return '理学院 · 逸夫楼';
 if(x<-378&&x>-434&&z>299&&z<312)return '金工楼';
 if(x<-241&&x>-318&&z>240&&z<260)return '求真';
 // The western street is a long way from a pin. Don't choose the nearest
 // dorm across two blocks, or show the garden before entering its paths.
 if(x>-374&&x<-348&&z>129&&z<167)return '理学院 · 逸夫楼';
 if(x>-375&&x<-360&&z>=181&&z<207)return '校医院门前';
 if(x>-366&&x<-349&&z>=167&&z<246)return '计算机楼西侧林荫路';
 if(x>-370&&x<-345&&z>=246&&z<=306)return '第二教学楼西侧';
 if(x>-410&&x<-349&&z>=312&&z<=333)return '金工楼与经管院之间';
 if(x>-349&&x<-324&&z>335&&z<374)return '主楼西侧花架';
 if(x>-321&&x<-223&&z>145&&z<154)return '老图书馆北侧';
 if(x>-259&&x<-238&&z>=206&&z<240)return '老图书馆南侧'
}

const view=(label,[x,z],[u,v],h,fov=62)=>[label,null,[x,1.67,z,u,h,v,fov]];
const gable=[-357.81,147.92],stair=[-243.62,147.61];
const lane=[-357.12,220.43],north=[-302.7,147.48],garden=[-271.6,249.1],corner=[-345.4,343.41];
export const academicViews=[
 view('经管院出发 · 漫步西部教学区',econ.eye,econ.look,5.56,61),
 view('老图书馆 · 石狮与门厅',lib.eye,lib.look,6.4,73),
 view('金工楼南侧',metal.eye,metal.look,5.13,60),
 view('理学院 · 逸夫楼北门',hall.eye,hall.look,6.35,63),
 view('经管院门前',[-354.15,353.7],econ.look,4.38,65),
 view('从二教往西门的林荫路',lane,[-354.14,199.3],4.65,66),
 view('老图书馆北面',north,[-278.9,161.5],6.8,63),
 view('求真 · 林下小亭',garden,pavilion,3.18,58),
 view('主楼西侧花架',corner,[-337.8,353.81],2.31,66),
 view('逸夫楼 · 题字山墙',gable,[SX(-343),141.52],6.65,59),
 view('老图书馆 · 北侧外梯',stair,[-233.8,153.64],5.47,69)
];

// The longer walk crosses the road in front of the workshop, then heads
// north along the plane trees. Return via the lane behind buildings 5–7.
const beforeShop=[-407.74,317.28],outside=[-404.72,302.53],bend=[-356.9,303.14];
const toNorth=[bend,[-353.34,299.68],[-353.38,264.7],[-356.92,243],lane,
 [-356.95,193.8],[-356.95,151.84],[-356.95,126.5],[-361.84,122.32],[-385.6,120.25],[-390.99,120.54],[-392.9,122.13],[-392.88,124.76],[-390.23,125.28]];
const toLibrary=[[-382.17,124.99],[-372.84,122.15],[-360.81,122.17],[-356.84,126.95],[-356.84,143.32],
 [-352.68,147.52],north,[-267.84,147.55],[-224.41,147.55],[-218.68,152.47],
 [-218.5,178.62],[-222.8,182.96],[-235.62,183.08],[-235.94,186.67],lib.eye,[-249.3,192.6]];
const toGarden=[[-248.63,200.09],[-245.89,205.68],[-245.83,238.7],[-245.84,248.67],[-249.72,249.1],garden,[-285.97,249.1],[-285.97,253.92],pavilion];
const lines=[
 [econ.eye,[-359.45,361.36],[-359.41,330.1],[-362.45,324.93],[-403.84,324.91],[-407.96,324.45],beforeShop,
  [-408.81,307.75],outside,...toNorth,...toLibrary,...toGarden],
 [lib.eye,lib.door],[metal.eye,[-402.34,307.64],metal.door],[hall.eye,hall.door],
 [[-354.15,353.7],[-358.52,360.1],econ.door],[lane,...toNorth.slice(toNorth.indexOf(lane)+1),hall.door],
 [north,...toLibrary.slice(toLibrary.indexOf(north)+1),lib.door],
 [garden,...toGarden.slice(toGarden.indexOf(garden)+1)],
 [corner,[-340.68,343.64],[-338.6,344.57],[-338.02,346.64],[-338.3,349.2],[-338.3,359.5],[-345.62,362.85],econ.eye],
 [gable,[-358.14,131.74],[-365.44,131.12],[-375.34,131.05],hall.door],
 [stair,...toLibrary.slice(toLibrary.indexOf(north)+2),lib.door]
];
export const academicTargets=lines.map(line=>line.at(-1));
export const academicCourse=(nav,p,goal)=>followWalk(lines,nav,p,goal);

export function academicGaze(path,p){
 if(!path.length)return;
 const [x,z]=p,{yaw,glance,fade}=walkLook(path,p,6.5);
 const end=path.at(-1),clamp=v=>Math.max(0,Math.min(1,v));
 const distance=([a,b])=>Math.hypot(a-x,b-z);
 const near=([a,b])=>Math.hypot(a-end[0],b-end[1])<.12;
 // Keep the camera on the building at the end of a short walk. Ease back
 // into the direction of travel when passing a facade on the longer one.
 for(const stop of academicStops){
  const front=near(stop.door),back=stop!==econ&&near(stop.eye);
  const dist=distance(stop.look);
  if((front||back)&&dist<32){
   const [u,v]=stop.look;
   return glance(u,v,Math.atan2(1.94,Math.max(6,dist)),clamp((32-dist)/11))
  }
 }
 if(near(pavilion)&&distance(pavilion)<14)return glance(pavilion[0]-4,pavilion[1],.123,clamp((14-distance(pavilion))/6));
 if(!near(pavilion)&&distance(pavilion)<5)return [yaw,.064];
 const look=(u,v,h,w)=>{
  const d=Math.atan2(u-x,z-v)-yaw;
  return glance(u,v,h,w*clamp((Math.cos(d)+.56)/.72))
 };
 if(x<-381&&z>298&&z<326)return look(...metal.look,.197,.97*fade(x,-427,-382,16)*fade(z,298,326,4.3));
 if(z>335&&x<-349)return look(...econ.look,.212,.92*fade(z,342,377,12));
 if(z<140&&x<-367)return glance(...hall.look,.263,fade(x,-418,-368,15));
 if(z>=134&&z<166&&x>-365&&x<-348)return look(SX(-343),141.52,.333,.84*fade(z,134,166,10)*fade(x,-365,-348,6));
 if(z>175&&z<229&&x<-350&&x>-364)return look(-350.47,202.73,.213,.65*fade(z,182,224,13));
 if(z>139&&z<153&&x>-268&&x<-221)return look(-233.86,153.64,.326,.84*fade(x,-261,-221,13));
 if(z>139&&z<153&&x>-315&&x<-268)return look(-278.92,161.42,.218,.72*fade(x,-314,-268,16));
 if(z>174&&z<211&&x>-254&&x<-216)return look(...lib.look,.197,.96*fade(z,174,211,10));
 if(z>242&&z<259&&x<-258&&x>-310)return look(...pavilion,.112,.82*fade(x,-310,-258,14)*clamp((distance(pavilion)-5)/4));
 return [yaw,.068]
}
