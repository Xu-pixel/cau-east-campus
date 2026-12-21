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
export function skyRig(year,time,weather,day=0){
 const rad=Math.PI/180,lat=40*rad,dec=[9,21,-5,-21][year]*rad;
 // The Beijing winter references are civil, not solar time. The clock
 // offset and lower December declination matter at the edge of the field.
 const h=(time/60-12-(day?.205:0))*15*rad;
 const {sin,cos}=Math;
 const x=-cos(dec)*sin(h),z=sin(lat)*cos(dec)*cos(h)-cos(lat)*sin(dec);
 const altitude=(cos(lat)*cos(dec)*cos(h)+sin(lat)*sin(dec));
 const night=1-smooth(-.226,-.012,altitude),level=smooth(-.115,.252,altitude);
 const gold=(1-smooth(.11,.52,altitude))*(1-night);
 // Later slots lose window spill. The road luminaires remain on.
 const quiet=time<720?1.-smooth(285,442,time):smooth(1155,1395,time);
 const lamp=(1-smooth(-.056,.172,altitude))*(1-.145*quiet);
 // The street survey on the 17th has softer shadows and a much paler
 // horizon than the track footage on the 15th. Share one sky per session.
 const veil=day===17?(time<720?.387:.46):day===18?.038:0;
 const overcast=veil||[0,.961,.41,.74][weather];
 const frost=weather===3;
 const dir=[x,Math.max(.036,altitude),z];
 // Fade through civil twilight before introducing the cool nocturnal key.
 const amber=1-smooth(.035,.29,altitude);
 const dayKey=blend([2.36,2.21,1.94],blend([3.16,2.28,1.41],[3.65,1.59,.64],amber),gold);
 const intensity=smooth(-.008,.102,altitude)*(1-overcast);
 const winterNight=year===3&&weather===0;
 const winterSun=year===3&&weather===0&&time<720;
 const direct=winterSun?blend(dayKey,[3.39,2.379,.896],gold*.834):dayKey;
 const key=blend(direct.map(v=>v*intensity),winterNight?[.047,.054,.082]:[.057,.085,.152],night);
 // Preserve the blue skylight after the direct beam has disappeared.
 const bounce=blend([.46,.59,.795],[.46,.535,.752],gold);
 const cloudy=blend(bounce,[.722,.821,.963],overcast);
 const sky=blend(blend([.233,.251,.437],cloudy,level),winterNight?[.067,.067,.071]:[.076,.106,.21],night);
 const haze=mix(winterNight?.00207:.00325,.0063,overcast)+.0007*night+.00054*gold;
 const power=mix(mix(.43,1.77,level),.038,night);
 const sunset=(1-smooth(.021,.47,altitude))*(1-night);
 const exposure=day===17&&time>960?3.12:1+.205*night+.063*overcast+.063*gold;
 const scatter=[1,1.39,1.19,1.12][weather];
 const cast=day===17&&time>960?[.923,1.097,1.04]:day===15&&time<720?[.846,.916,.992]:[1,1,1];
 const fill=sky.map((v,i)=>v*cast[i]*mix(1,scatter*(1.-.248*quiet),night));
 return {dir,key,sky:fill,power,haze,exposure,sunset,lamp,climate:[year,weather,night,gold],frost,overcast,altitude}
}
