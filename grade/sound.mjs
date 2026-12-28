import {soundMix,clockStrike} from './soundscape.mjs';
// Web Audio runs only after an explicit click. No recordings or remote files.
export function plazaSound(onBlocked){
 let ctx,master,noise,wet,wind,leaves,local,enabled=false,pausedByTab=false;
 let suspendTimer,disposed=false,revision=0;
 let nextMix=0,nextBounce=0,nextDrop=0,lastMinute,lastClock=-Infinity,lastBell=-Infinity;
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
  ctx=new AudioContext({latencyHint:'playback'});
  master=gain(ctx.destination,0);
  noise=ctx.createBuffer(2,ctx.sampleRate*8,ctx.sampleRate);
  for(let i=0;i<2;i++){
   const a=noise.getChannelData(i);
   for(let j=0;j<a.length;j++)a[j]=Math.random()*2-1
  }
  // Soft wind and the broad distant sound of the city, plus leaves after rain.
  wind=gain(master,1);leaves=gain(master,1);
  breeze(wind,154,.87,.123,.073);
  breeze(leaves,590,1.1,.035,.121);
  wet=gain(master,0);breeze(wet,2320,1.06,.016,.183);
 }
 function outdoor(){
  const cicada=gain(master,0),court=gain(master,0),street=gain(master,0);
  // Modulated narrow bands evoke insects without a pitch sequence.
  const pulse=gain(cicada,.53),flicker=ctx.createOscillator();
  flicker.frequency.value=17.1;
  flicker.connect(gain(pulse.gain,.455));flicker.start();
  breeze(pulse,4870,14,.021,.257);
  breeze(pulse,5723,19,.011,.181);
  breeze(court,727,2.93,.052,.327);
  breeze(street,313,1.65,.074,.258);
  breeze(street,847,3.65,.041,.39);
  return {cicada,court,street}
 }
 function tap(hz,q,level,duration){
  const at=ctx.currentTime,v=gain(master,0);
  v.gain.setValueAtTime(0,at);
  v.gain.linearRampToValueAtTime(level,at+.006);
  v.gain.exponentialRampToValueAtTime(.0001,at+duration);
  filtered(v,hz,q,false,at,duration,()=>{})
 }
 // Single struck metal bell, modelled as decaying inharmonic partials.
 function strike(small,strength){
  const t=ctx.currentTime;
  const modes=small?[[1574,1,.57],[2641,.49,.33],[4360,.19,.18],[5612,.09,.085]]:
   [[199,1,3.93],[404,.52,3.05],[533,.41,1.96],[852,.21,1.08],[1243,.125,.61]];
  for(const [hz,g,d] of modes){
   const osc=ctx.createOscillator(),v=gain(master,0);
   osc.frequency.value=hz;
   v.gain.setValueAtTime(0,t);
   v.gain.linearRampToValueAtTime(g*strength,t+.003);
   v.gain.exponentialRampToValueAtTime(.00001,t+d);
   osc.connect(v);osc.onended=()=>{osc.disconnect();v.disconnect();osc.onended=null};
   osc.start(t);osc.stop(t+d+.018)
  }
 }
 function ring(){
  if(!enabled||ctx.state!=='running')return false;
  if(ctx.currentTime-lastBell>=.42){
   lastBell=ctx.currentTime;strike(true,.043);tap(2960,.91,.059,.061)
  }
  return true
 }
 function ambience(area,force=false){
  if(!enabled||ctx.state!=='running'||document.hidden)return;
  const t=ctx.currentTime;
  if(!force&&t<nextMix)return;
  nextMix=t+.25;
  const target=(node,level)=>node.gain.setTargetAtTime(level,t,.385);
  if(typeof area==='boolean'){target(wet,area?1:0);return}
  local??=outdoor();
  const mix=soundMix(area);
  target(wind,mix.breeze);target(leaves,mix.leaves);target(wet,mix.wet);
  for(const name of ['cicada','court','street'])target(local[name],mix[name]);
  if(mix.court>.23&&t>=nextBounce){
   tap(168+36*Math.random(),3.2,.28*mix.court,.269);
   nextBounce=t+.82+Math.random()*2.85
  }
  if(mix.wet>.27&&t>=nextDrop){
   tap(1920+1800*Math.random(),5,.027*mix.wet,.093);
   nextDrop=t+.3+2.16*Math.random()
  }
  if(mix.bell>.05&&t-lastClock>=12&&clockStrike(lastMinute,mix.minutes)){
   strike(false,.085*mix.bell);lastClock=t
  }
  lastMinute=mix.minutes
 }
 function ramp(v){
  const f=master.gain,t=ctx.currentTime;
  f.cancelScheduledValues(t);f.setTargetAtTime(v,t,v?.07:.013)
 }
 function background(){
  pausedByTab=true;
  // Silence the output even if the browser declines to suspend the context.
  ramp(0);ctx.suspend().catch(()=>{})
 }
 async function toggle(area){
  if(disposed)return false;
  revision++;clearTimeout(suspendTimer);
  if(!ctx)create();
  if(!enabled){
   await ctx.resume();
   if(disposed)return false;
   enabled=true;lastMinute=undefined;
   // The first resume can finish after visibilitychange fired with sound off.
   if(document.hidden)background();
   else{ambience(area,true);ramp(1)}
  }else{
   enabled=false;pausedByTab=false;ramp(0);
   suspendTimer=setTimeout(()=>ctx.suspend().catch(()=>{}),120)
  }
  return enabled
 }
 async function visibility(){
  if(!enabled)return;
  if(document.hidden){revision++;background()}
  else if(pausedByTab){
   pausedByTab=false;
   const token=++revision;
   try{
    await ctx.resume();
    if(token===revision)ramp(1)
   }catch{
    if(token===revision){enabled=false;onBlocked?.()}
   }
  }
 }
 document.addEventListener('visibilitychange',visibility);
 function dispose(){
  if(disposed)return;
  disposed=true;enabled=false;revision++;clearTimeout(suspendTimer);
  document.removeEventListener('visibilitychange',visibility);
  if(ctx&&ctx.state!=='closed'){ramp(0);ctx.close().catch(()=>{})}
 }
 // Short heel strike and a lighter sole scuff, timed by the camera gait.
 function step(foot,speed,weather){
  if(!enabled||ctx.state!=='running'||speed<.25)return;
  const rain=weather===2||weather===true;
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
  if(weather===3){
   hit(178,1.31,.65,0,.192);
   hit(1246,.95,.129,.011,.211);
   hit(3460,1.15,.053,.036,.169);
   hit(2178,1.48,.076,.114,.177);
   return
  }
  hit(126,1.02,1.25,0,.235);
  hit(570,.85,.21,.012,.162);
  hit(rain?3300:2000,.83,rain?.058:.03,.058,.224);
 }
 return {toggle,step,ambience,ring,dispose,get enabled(){return enabled}}
}
