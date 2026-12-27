import {presets} from './daylight.mjs';
import {lang} from './locale.mjs';

// Keep a plain station and light for older viewers. The compact part contains
// only the virtual lens and sky. No role, journal, device, clock or URL passthrough.
function nearest(stations,[x,z]){
 let best=Infinity,index=0;
 stations.forEach(([, ,pose],i)=>{
  const d=(pose[0]-x)**2+(pose[2]-z)**2;
  if(d<best){best=d;index=i}
 });
 return index
}

function lightFor([s,t,w]){
 let best=Infinity,index=0;
 presets.forEach(([year,time,weather],i)=>{
  if(i===2)return;
  const d=Math.abs(t-time);
  const cost=Math.min(d,1440-d)+Math.abs(year-s)*34+(weather!==w?84:0);
  if(cost<best){best=cost;index=i}
 });
 return index
}

export function viewURL(origin,stations,shot){
 const {place,p,walk,deck,height,yaw,pitch,orbit,mode,calendar,fov,eye,ev}=shot;
 const station=stations[place]?place:nearest(stations,p);
 const url=new URL('/',origin);
 url.hash=String(station+1);
 const [s,t,w,day=0]=calendar;
 url.searchParams.set('light',String(mode<0?lightFor(calendar):mode));
 const values=[1,station,mode,s,t,w,day,Math.atan2(Math.sin(yaw),Math.cos(yaw))*10000,pitch*10000,
  fov*100,eye*100,ev*10,walk?(height?2:deck?3:1)+(stations[place]?0:4):0,...(walk?[p[0]*100,p[1]*100,height*100]:orbit.map(n=>n*100))];
 url.searchParams.set('shot',values.map(n=>Math.round(n).toString(36)).join('.'));
 url.searchParams.set('lang',lang());
 return url.href
}

export function readView(url,stations,[left,right,north,south],maxHeight){
 const code=url.searchParams.get('shot');
 if(!code||code.length>105||!/^(-?[0-9a-z]{1,5}\.){15}-?[0-9a-z]{1,5}$/.test(code))return null;
 const [version,place,mode,s,t,w,day,a,b,f,h,e,flags,x,z,u]=code.split('.').map(s=>parseInt(s,36));
 if(version!==1||url.hash!=='#'+(place+1)||!stations[place]||flags<0||flags>7||flags===4)return null;
 const kind=flags&3;
 if(s<0||s>3||w<0||w>3||w===3&&s!==3||t<0||t>=1440||day<0||day>31||mode< -1||mode>=presets.length)return null;
 if(Math.abs(a)>31416||Math.abs(b)>15708||f<1500||f>11500||h<125||h>195||Math.abs(e)>20)return null;
 const calendar=day?[s,t,w,day]:[s,t,w];
 const mark={place,yaw:a/10000,pitch:b/10000,walk:kind!==0,fov:f/100,eye:h/100,ev:e/10,mode,calendar};
 if(kind===0){
  if(!stations[place][1]||x<=0||x>150000||z<1200||z>13000||u< -2000||u>15000)return null;
  mark.orbit=[x/100,z/100,u/100];
  mark.p=[stations[place][2][0],stations[place][2][2]]
 }else{
  if(x/100<left||x/100>right||z/100<north||z/100>south)return null;
  if(kind===2?(u<300||u>maxHeight*100):u!==0)return null;
  if(flags&4)mark.place=-1;
  mark.height=u/100;mark.deck=kind===3;mark.p=[x/100,z/100]
 }
 return mark
}

export function printURL(href){
 const url=new URL(href);
 if(url.hostname==='127.0.0.1'||url.hostname==='localhost'||url.hostname==='[::1]'){
  // A phone cannot reach the desktop loopback server. On older releases the
  // readable station in the fragment still takes the recipient to the site.
  return 'https://cau.touchfish.space/'+url.search+url.hash
 }
 return url.href
}
