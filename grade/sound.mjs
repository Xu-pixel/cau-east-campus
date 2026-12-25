// Web Audio runs only after an explicit click. No recordings or remote files.
export function plazaSound(){
 let ctx,master,noise,wet,enabled=false,pausedByTab=false;
 function gain(parent,level){
  const g=ctx.createGain();g.gain.value=level;g.connect(parent);return g
 }
 function filtered(parent,hz,quality,loop,start=0,duration=0,finished){
  const node=ctx.createBufferSource(),f=ctx.createBiquadFilter();
  node.buffer=noise;node.loop=loop;
  f.type='bandpass';f.Q.value=quality;f.frequency.value=hz;
  node.connect(f).connect(parent);
  if(loop)node.start(0,Math.random()*6);
  else{
   node.onended=()=>{
    node.onended=null;
    node.disconnect();f.disconnect();parent.disconnect();
    finished()
   };
   node.start(start,Math.random()*6,duration)
  }
 }
 function breeze(parent,hz,q,level,speed){
  const air=gain(parent,level),wave=ctx.createOscillator(),lfo=gain(air.gain,level*.35);
  wave.frequency.value=speed;wave.connect(lfo);wave.start();
  filtered(air,hz,q,true)
 }
 function create(){
  ctx=new AudioContext();
  master=gain(ctx.destination,0);
  noise=ctx.createBuffer(2,ctx.sampleRate*8,ctx.sampleRate);
  for(let i=0;i<2;i++){
   const a=noise.getChannelData(i);
   for(let j=0;j<a.length;j++)a[j]=Math.random()*2-1
  }
  // Soft wind and the broad distant sound of the city, plus leaves after rain.
  breeze(master,154,.87,.123,.073);
  breeze(master,590,1.1,.035,.121);
  wet=gain(master,0);breeze(wet,2320,1.06,.016,.183);
 }
 function ambience(rain){
  if(wet)wet.gain.setTargetAtTime(rain?1:0,ctx.currentTime,.35)
 }
 function ramp(v){
  const f=master.gain,t=ctx.currentTime;
  f.cancelScheduledValues(t);f.setTargetAtTime(v,t,v?.07:.013)
 }
 async function toggle(rain){
  if(!ctx)create();
  if(!enabled){
   await ctx.resume();
   ambience(rain);enabled=true;ramp(1)
  }else{
   enabled=false;ramp(0);
   setTimeout(()=>{if(!enabled)ctx.suspend()},120)
  }
  return enabled
 }
 document.addEventListener('visibilitychange',()=>{
  if(!enabled)return;
  if(document.hidden){pausedByTab=true;ctx.suspend()}
  else if(pausedByTab){pausedByTab=false;ctx.resume()}
 });
 // Short heel strike and a lighter sole scuff, timed by the camera gait.
 function step(foot,speed,rain){
  if(!enabled||ctx.state!=='running'||speed<.25)return;
  const pan=ctx.createStereoPanner();pan.pan.value=foot%2?.13:-.13;pan.connect(master);
  const t=ctx.currentTime,m=Math.min(1.38,speed/1.55)*(.85+.28*Math.random());
  let pending=0;
  function finished(){if(--pending===0)pan.disconnect()}
  function hit(hz,q,volume,delay,duration){
   const v=gain(pan,0),at=t+delay;
   v.gain.setValueAtTime(0,at);
   v.gain.linearRampToValueAtTime(volume*m,at+.009);
   v.gain.exponentialRampToValueAtTime(.0001,at+duration);
   pending++;
   filtered(v,hz*(.93+Math.random()*.14),q,false,at,duration,finished)
  }
  hit(126,1.02,1.25,0,.235);
  hit(570,.85,.21,.012,.162);
  hit(rain?3300:2000,.83,rain?.058:.03,.058,.224);
 }
 return {toggle,step,ambience}
}
