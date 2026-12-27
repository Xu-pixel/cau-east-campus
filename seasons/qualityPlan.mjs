// Public choices are independent of the renderers' historical preset names.
// 'auto' used to mean high resolution in WebGPU, and still does in the driver.
const levels=[
 {id:'eco',label:'省电',preset:'eco',density:1},
 {id:'smooth',label:'流畅',preset:'smooth',density:1},
 {id:'high',label:'高清',preset:'auto',density:2},
 {id:'fine',label:'电影',preset:'fine',density:3}
];
export const qualityChoices=[{id:'auto',label:'自动'},...levels.map(({id,label})=>({id,label}))];
const choices=qualityChoices.map(({id})=>id);
const groundChoices=['auto','off','light','natural','dense'];
const storageKey='cau.graphics.v1';
const valid=(value,options)=>options.includes(value)?value:'auto';

export function graphicsOptions(value){
 return {quality:valid(value?.quality,choices),ground:valid(value?.ground,groundChoices)}
}
// A one-visit safety cap. Keep explicit lower settings and leave saved
// preferences intact, including dense ground that would defeat a tier cap.
export function startingGraphics(preferred,recovery,safe=false){
 const options=graphicsOptions(preferred);
 if(!recovery&&!safe)return options;
 const eco=recovery?.repeat||options.quality==='eco';
 const ground=eco||options.ground==='off'?'off':
  ['natural','dense'].includes(options.ground)?'light':options.ground;
 return {quality:eco?'eco':'smooth',ground}
}
export function loadGraphics(){
 try{return graphicsOptions(JSON.parse(localStorage.getItem(storageKey)))}
 catch{return graphicsOptions()}
}
export function saveGraphics(options){
 // Only an explicit user preference survives refresh. Never persist a temporary
 // slowdown, screen size, GPU identifier, frame times or character information.
 try{
  const v=graphicsOptions(options);
  if(v.quality==='auto'&&v.ground==='auto')localStorage.removeItem(storageKey);
  else localStorage.setItem(storageKey,JSON.stringify(v))
 }catch{ /* Browser storage can be disabled, including in private tabs. */ }
}

// Some embedded browsers expose a capability but reject the getter.
// A denied optional hint should behave exactly like an absent one.
export function browserHint(key,env=globalThis.navigator){
 try{return env?.[key]}catch{return undefined}
}

// A local hint, never a gate: a small memory class or a chat webview
// benefits from a direct route map without requesting the 3D engines.
export function suggestMap(memory,agent=''){
 return (memory>0&&memory<=4)||/MicroMessenger\/|\bQQ\/|QQBrowserLite\//i.test(agent)
}

// Select a starting budget only. The live frame-rate controller below
// measures the actual scene. Never store adapter details or benchmark scores.
export function recommendDevice({touch=false,memory=0,threads=0,info}={}){
 if(touch)return 'mobile';
 const limited=(memory>0&&memory<=4)||(threads>0&&threads<=4);
 const integrated=/^(intel|qualcomm|arm|imagination)$/i.test(info?.vendor??'')&&
  !/\barc\b/i.test(info?.device??'');
 return limited||integrated||info?.isFallbackAdapter?'laptop':'desktop'
}

export async function detectDevice(gpu,hints){
 const initial=recommendDevice(hints);
 if(initial!=='desktop')return initial;
 if(!gpu)return 'laptop';
 // Overlap a bounded capability check with the existing starter download.
 // No extra GPUDevice, canvas, test scene or network access.
 let timer;
 try{
  const adapter=await Promise.race([
   gpu.requestAdapter({powerPreference:'high-performance'}),
   new Promise(resolve=>{timer=setTimeout(()=>resolve(null),600)})
  ]);
  return adapter?recommendDevice({...hints,info:adapter.info}):'laptop'
 }catch{return 'laptop'}
 finally{clearTimeout(timer)}
}

export function qualityPlan({webgl=false,touch=false,device,options}={}){
 const ceiling=webgl||touch||device==='laptop'||device==='mobile'?1:2;
 let settings,index,quietUntil,slow,fast;
 function reset(){slow=fast=0}
 function select(value,restore=false){
  const before=settings;
  settings=graphicsOptions(value);
  if(!restore&&before?.quality===settings.quality)return;
  index=settings.quality==='auto'?ceiling:levels.findIndex(level=>level.id===settings.quality);
  quietUntil=0;reset()
 }
 select(options);
 return {
  select,reset,
  get settings(){return settings},
  get level(){return levels[index]},
  get ground(){
   return settings.ground==='auto'?levels[index].density:groundChoices.indexOf(settings.ground)-1
  },
  // Only complete moving windows count. A cut, tab switch, or rest breaks
  // the sequence. Slow down promptly, recover cautiously, never enter MSAA.
  sample(fps,now){
   if(settings.quality!=='auto'||!Number.isFinite(fps)||fps<=0){reset();return false}
   const low=index===1?27:36;
   slow=fps<low?slow+1:0;
   fast=fps>=53&&now>=quietUntil?fast+1:0;
   if(index>0&&slow>=2){
    index--;quietUntil=now+10000
   }else if(index<ceiling&&fast>=8){
    index++;quietUntil=now+10000
   }else return false;
   reset();return true
  }
 }
}
