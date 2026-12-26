// All positions are scene metres. Never use device position, time or microphone.
const fade=(distance,radius)=>{
 const f=Math.max(0,1-distance/radius);
 return f*f*(3-2*f)
};
export function soundMix({x=0,y=1.67,z=0,season=1,minutes=720,weather=0}={}){
 const rain=weather===2,snow=weather===3;
 const day=Math.min(1,Math.max(0,(minutes-303)/132),Math.max(0,(1194-minutes)/120));
 const air=fade(Math.max(0,y-6),59);
 const field=fade(Math.hypot(Math.max(0,Math.abs(x-153.2)-43),Math.max(0,Math.abs(z-153.64)-51)),72);
 const shops=fade(Math.hypot(x-211.5,Math.max(0,Math.abs(z-375.64)-31)),39);
 const canopy=.46+.54*Math.max(fade(Math.hypot(x-5,z-24),174),fade(Math.hypot(x+159,z-241),110),fade(Math.hypot(x+171,z+485),120));
 const bell=fade(Math.hypot(x-107.77,z-368.7),97)*air;
 const open=minutes>390&&minutes<1340;
 return {
  breeze:snow?.53:rain?.83:season===2?1.14:.93,
  leaves:canopy*air*(season===3?.34:1),
  wet:rain?air:0, snow,
  cicada:season===1&&!rain&&!snow?canopy*day*air*(weather===1?.58:1):0,
  court:field*(open?.43+.57*day:.03)*(rain||snow?.17:1)*air,
  street:shops*(open?1:.065)*air, bell, minutes:Math.floor(minutes)
 }
}
// One strike on an hour boundary. Scrubbing over many hours must not queue a
// string of chimes. An exact hour selected on the calendar is also eligible.
export function clockStrike(previous,next){
 if(previous==null||previous===next)return false;
 const t=(next-previous+1440)%1440;
 return next%60===0||t<=3&&next%60<t
}
