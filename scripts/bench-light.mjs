// Run after assets:check and assets.mjs prepare. No hooks in the shipping HTML.
// Each batch ends on a GPU queue fence. This tests renderer throughput, not display FPS.
import {build} from 'esbuild';
import {chromium} from 'playwright-core';
import {resolve} from 'node:path';
import {mkdirSync,unlinkSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
const [label='current',width='1600',height='900',quality='auto',root='.',suite='campus']=process.argv.slice(2);
if(!/^[\w-]+$/.test(label)||!['smooth','auto','fine','ultra'].includes(quality))throw Error('label or quality');
const out=resolve('artifacts/checks/bench');
mkdirSync(out,{recursive:true});
const views=suite==='snow'?[
 [70,[5.609,1.699,18.9501],[15.609,.5572,20.0729],54.6645,[3,1077,3]],
 [69,[17.34,2.49,35.62],[11.72,2.8,18.71],49,[3,671,3]],
 [42,[-58.3,1.67,-.84],[-89,3.62,1.63],48,[3,668,3]]
]:suite==='nature'?[
 [67,[22.92,2.29,13.45],[22.682,2.89,12.03],46,[2,505,0]],
 [68,[22.86,3.15,35.13],[21.85,4.06,32.3],50,[0,588,0]],
 [58,[20.534,1.67,38.421],[23.346,-.41,34.286],47,[1,555,0]],
 [42,[-58.3,1.67,-.84],[-89,3.62,1.63],48,[3,668,3]],
 [69,[17.34,2.49,35.62],[11.72,2.8,18.71],49,[3,671,3]]
]:[
 [42,[-58.3,1.67,-.84],[-89,3.62,1.63],48,[2,447,0]],
 [3,[-5.7,1.67,-9.128],[-.2,11,-41.82],73,[0,984,0]],
 [58,[20.534,1.67,38.421],[23.346,-.41,34.286],47,[1,555,0]],
 [66,[11.69,1.67,56.65],[12.34,1.71,78.65],50,[2,388,0]],
 [2,[91.44,24.29,-4.8],[-72,22.14,6],43,[1,1125,0]],
 [8,[-.06,2.16,8.96],[.255,3.16,4.4],74,[3,1040,2]]
];
const {outputFiles:[js]}=await build({
 stdin:{contents:"import {init} from './seasons/engine.mjs';window.boot=init(document.querySelector('canvas'));",resolveDir:resolve(root)},
 bundle:true,keepNames:true,minify:true,target:'es2022',format:'iife',write:false,
 loader:{'.hdr':'binary','.jpg':'binary','.wgsl':'text'}
});
const file=resolve(out,label+'-'+process.pid+'.html');
const pageHTML='<!DOCTYPE html><meta charset="utf-8"><style>body{margin:0}canvas{width:100vw;height:100vh}</style><canvas></canvas><span id="status" hidden></span><script>'+js.text.replace(/<\/script/gi,'<\\/script')+'</script>';
const b=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge',headless:true,args:['--force-high-performance-gpu','--use-angle=d3d11','--disable-background-networking']});
let generated=false;
try{
 writeFileSync(file,pageHTML,{flag:'wx'});generated=true;
 const p=await b.newPage({viewport:{width:+width,height:+height}});
 p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,300))});
 p.on('pageerror',e=>console.error(e.message.slice(0,300)));
 await p.context().setOffline(true);
 await p.goto(pathToFileURL(file).href,{timeout:90000});
 const stats=await p.evaluate(async({views,quality})=>{
  const e=await window.boot,c=e.cam,renderer=e.renderer;
  e.setQuality(quality);
  const {width,height}=document.querySelector('canvas');
  const results=[],median=a=>a.slice().sort((x,y)=>x-y)[a.length>>1];
  let mirrors=0;
  const draw=renderer.render.bind(renderer);
  renderer.render=(s,camera)=>{
   if(s===e.scene&&camera.isPerspectiveCamera&&camera!==c)mirrors++;
   return draw(s,camera)
  };
  for(const [id,start,target,fov,light] of views){
   c.position.set(...start);c.fov=fov;c.lookAt(...target);c.updateProjectionMatrix();e.setMode(-1,light);
   e.discontinuity();e.render(1/60,true,true);await e.ready();
   const n=10,times=[],passes=[],cutoffs=[],counts=[];
   const shoots=e.scene.children.filter(m=>m.name.includes("几何叶片"));
   for(let j=-2;j<7;j++){
    mirrors=0;
    const t=performance.now();
    for(let k=0;k<n;k++){
     const a=2*Math.PI*((j+2)*n+k)/(n*9);
     c.position.x=start[0]+.65*Math.sin(a);c.position.z=start[2]+.47*Math.cos(a);
     c.lookAt(...target);c.rotateY(.085*Math.sin(a));e.render(1/60,true,true)
    }
    await e.ready();
    if(j>=0){
     if(e.windState){cutoffs.push(e.windState[2]);counts.push(shoots.reduce((n,m)=>n+(m.visible?m.geometry.instanceCount:0),0))}
     times.push(+((performance.now()-t)/n).toFixed(2));passes.push(mirrors/n)}
   }
   const mean=a=>a.reduce((a,b)=>a+b,0)/a.length;
   results.push({id,light,ms:median(times),mirror:+mean(passes).toFixed(2),times,
     ...(counts.length?{minRadius:+Math.min(...cutoffs).toFixed(2),maxShoots:Math.max(...counts)}:{})});
  }
  return {gpu:e.gpu,width,height,quality,results};
 },{views,quality});
 console.log(JSON.stringify(stats));writeFileSync(resolve(out,label+'.json'),JSON.stringify(stats,null,2));
}finally{await b.close();if(generated)unlinkSync(file)}
