// One run per build, fresh profile. Windows reports committed private bytes,
// Linux counts private resident pages. Compare only inside one OS + backend.
export const limits={
 gpu:{first3Dms:32_000,privateMiB:3900,frameP95ms:100},
 gl:{first3Dms:45_000,privateMiB:3900,frameP95ms:155},
 // CPU renderers can submit in bursts. A 9-frame "P95" is just
 // the single slowest frame. Compare medians, keep a distinct stall limit.
 software:{first3Dms:215_000,privateMiB:3850,frameP50ms:60_000,frameMaxms:140_000,windowMs:495_000}
};
const relative={
 first3Dms:[1.35,1200],privateMiB:[1.16,100],frameP95ms:[1.32,6],frameP50ms:[1.4,2100],windowMs:[1.38,9500]
};
// Do not mistake a privacy-redacted name, the HUD's anonymous label or a
// software Vulkan adapter for evidence of hardware acceleration.
export function driverValid(profile,adapter,expected){
 if(typeof adapter!=='string'||!adapter.trim())return false;
 if(profile==='software'){
  const driver=adapter.match(/\b(swiftshader|llvmpipe)\b/i)?.[1].toLowerCase();
  return !!driver&&(!expected||driver===expected)
 }
 if(/swiftshader|llvmpipe|softpipe|software|rasterizer|basic render|\bWARP\b|fallback/i.test(adapter))return false;
 return /NVIDIA|GeForce|Radeon|\bAMD\b|Intel|Apple|Qualcomm|Adreno|ARM\b|Mali\b|PowerVR|Imagination|Samsung|Broadcom/i.test(adapter)
}
export function privatePages(text){
 const matched=[...text.matchAll(/^Private_(Clean|Dirty|Hugetlb):\s+(\d+)\s+kB\s*$/gm)];
 if(!matched.some(m=>m[1]==='Clean')||!matched.some(m=>m[1]==='Dirty'))throw Error('Missing private page counters');
 return matched.reduce((sum,m)=>sum+Number(m[2]),0)*1024
}
export function percentile(times,q){
 if(!times.length||!times.every(t=>Number.isFinite(t)&&t>0))throw Error('Missing or invalid frame intervals');
 return times.slice().sort((a,b)=>a-b)[Math.ceil(times.length*q)-1]
}
function validTurn(turn,gl){
 const ready=p=>p?.place==='1'&&p.mode==='3'&&p.detail==='ready'&&p.light==='ready'&&
  /^\d+$/.test(p.slot)&&(!gl||p.draw==='full');
 // The #1 walking start faces due north. Even nine minimum 1 ms updates
 // at 1.48 rad/s exceed .01 rad. Idle draws must never count as a turn.
 return ready(turn?.from)&&ready(turn.to)&&turn.from.slot===turn.to.slot&&
  turn.from.walking===false&&turn.to.walking===true&&turn.leftWalk===false&&
  Number.isFinite(turn.radians)&&turn.radians>.01
}
export function violations(report,reference){
 const profile=report.profile,budget=limits[profile],bad=[];
 if(!Object.hasOwn(limits,profile))return ['Unknown benchmark profile'];
 const soft=profile==='software';
 for(const current of [report,...(reference?[reference]:[])]){
  if(current.profile!==profile||current.platform!==report.platform||
    current.backend!==(profile==='gpu'?'WebGPU':'WebGL 2')||current.width!==1920||current.height!==1080||
    current.quality!=='fine'||current.device!=='desktop')bad.push('Profile mismatch: expected desktop fine 1920x1080 with the requested driver');
  if(!Number.isInteger(current.frames)||(soft?current.frames!==9:current.frames<120)||!Number.isInteger(current.samples)||current.samples<5)
   bad.push('Insufficient frame or memory samples');
  if(!driverValid(profile,current.adapter))bad.push(soft?'Expected SwiftShader or llvmpipe':'Unverified hardware adapter');
  if(!validTurn(current.turn,profile!=='gpu'))bad.push((current===report?'Candidate':'Baseline')+' missing #1 right turn or full winter scene');
  if(soft&&(current.frameP50ms>current.frameMaxms||current.windowMs<current.frameMaxms||
    current.windowMs>current.frames*current.frameMaxms+1))
   bad.push('Expected valid software intervals');
 }
 if(reference&&report.adapter!==reference.adapter)bad.push('Different graphics adapters');
 if(reference&&report.turn?.from?.slot!==reference.turn?.from?.slot)bad.push('Different light slots');
 for(const [key,max] of Object.entries(budget)){
  const n=report[key],base=reference?.[key];
  if(!Number.isFinite(n)||n<=0||(reference&&(!Number.isFinite(base)||base<=0))){bad.push(key+' missing');continue}
  if(n>max)bad.push(key+' '+n+' exceeds '+max);
  if(reference&&key!=='frameMaxms'){
   const [ratio,pad]=relative[key];
   // Single software frames can stall for a scheduler quantum. Make the
   // runner absorb short pauses without hiding large relative regressions.
   const slack=soft&&key==='first3Dms'?7500:pad;
   const allowed=base*ratio+slack;
   if(n>allowed)bad.push(key+' '+n+' exceeds same-run baseline '+base+' (limit '+allowed.toFixed(1)+')')
  }
 }
 return bad
}
