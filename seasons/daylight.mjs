// Representative solar declinations for the four landscape states. Local solar
// noon is at 12. These artistic controls don't require a date, GPS or network.
export const months=['春季','夏季','秋季','冬季'];
export const weathers=['晴朗','阴天','雨后','积雪'];
export const presets=[
 [1,690,0],[1,1180,2],[1,700,0],[3,678,0],[1,1025,0],
 [0,1110,0],[3,1000,3],[2,1050,0],[3,1245,0]
];
export function clock(t){return String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')}
const mix=(a,b,u)=>a+(b-a)*u;
const blend=(a,b,u)=>a.map((q,i)=>mix(q,b[i],u));
const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
export function skyRig(year,time,weather){
 const rad=Math.PI/180,lat=40*rad,dec=[9,21,-5,-21][year]*rad;
 const h=(time/60-12)*15*rad;
 const {sin,cos}=Math;
 const x=-cos(dec)*sin(h),z=sin(lat)*cos(dec)*cos(h)-cos(lat)*sin(dec);
 const altitude=(cos(lat)*cos(dec)*cos(h)+sin(lat)*sin(dec));
 const night=1-smooth(-.21,.035,altitude),level=smooth(-.115,.22,altitude);
 const gold=(1-smooth(.11,.52,altitude))*(1-night);
 const lamp=1-smooth(-.086,.15,altitude);
 const overcast=[0,.961,.41,.74][weather];
 const frost=weather===3;
 const dir=[x,Math.max(.082,altitude),z];
 // Fade through civil twilight before introducing the cool nocturnal key.
 const dayKey=blend([2.36,2.21,1.94],[3.0,1.63,.733],gold);
 const intensity=smooth(-.026,.145,altitude)*(1-overcast);
 const key=blend(dayKey.map(v=>v*intensity),[.03,.044,.074],night);
 const bounce=blend([.46,.59,.795],[.414,.451,.583],gold);
 const cloudy=blend(bounce,[.764,.818,.915],overcast);
 const sky=blend(blend([.192,.182,.29],cloudy,level),[.048,.063,.116],night);
 const haze=mix(.00335,.0057,overcast)+.0012*night;
 const power=mix(mix(.43,1.77,level),.038,night);
 const sunset=(1-smooth(.021,.47,altitude))*(1-night);
 const exposure=mix(1,1.33,night)+.09*overcast;
 return {dir,key,sky,power,haze,exposure,sunset,lamp,climate:[year,weather,night,gold],frost,overcast,altitude}
}
