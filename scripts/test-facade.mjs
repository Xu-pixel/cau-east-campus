// Test the actual WebGPU render paths without adding debug hooks to the app.
// A moving lens shift pans the scene exactly one pixel per frame. Read back
// the same piece of wall each time to exclude real motion from the metric.
import {build} from 'esbuild';
import {launchBrowser} from './browser.mjs';
import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync,unlinkSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

const out=resolve('artifacts/checks/facade');
mkdirSync(out,{recursive:true});
const file=resolve(out,'probe-'+process.pid+'.html');
const {outputFiles:[bundle]}=await build({
 stdin:{contents:"import {init} from './seasons/engine.mjs';window.boot=init(document.querySelector('canvas'),'auto');",resolveDir:resolve('.')},
 bundle:true,write:false,format:'iife',target:'es2022',minify:true,keepNames:true,
 loader:{'.bin':'binary','.hdr':'binary','.jpg':'binary','.wgsl':'text'}
});
const views=[
 ['二教门楣与方柱',[-296.37,1.806,332.12],[-296.37,7.876,296.894],46,[3,886,0],[495,402,285,139]],
 ['二教回纹与木匾',[-289.23,2.16,304.324],[-296.37,3.31,298.754],60,[3,886,0],[383,141,400,300]],
 ['二教门廊东侧',[-289.03,2.3238,303.407],[-296.37,3.3838,298.854],62,[3,886,0],[383,141,400,300]],
 ['主楼北门与窗列',[-242.9,1.762,307.4],[-224.155,7.722,341.705],53,[3,886,0],[476,87,674,468]],
 ['信电跨路连廊',[-157.78,20.39,-146.14],[-160.265,8.23,-114.68],49,[3,1077,3],[515,318,242,119]],
 ['报告厅北墙',[-155.8,2.14,-152.5],[-140.6,6.38,-135.1],54,[3,1164,0],[426,192,445,229]],
 ['工学院晨窗',[93,24.9,-4.6],[-72,24.2,6],43,[0,271,0],[858,345,105,64]],
 ['图书馆夜景',[60,23,37],[-5,12,-34],49,[3,1140,3],[805,177,411,172]],
 ['图书馆南面',[10,2.1,28],[10,16,-44],42,[2,1000,0],[238,127,504,166]],
 // Frame the lower edge of the red fascia. It used to share a plane
 // with the metal lip across the supermarket and flash while passing.
 ['商业街超市招牌与下沿',[204.76,.80924,354.6],[215.12,1.41924,354.7],60,[1,895,0],[256,175,736,306]],
 ['留学生公寓弧形门头',[190.95345,.45190,386.74],[189.64345,4.30190,398.23],74,[1,895,0],[319,204,719,338]],
 ['88号楼竖牌和门牌',[164.36,1.11443,339.135],[173.08,6.69743,334.712],68,[1,895,0],[383,115,376,526]],
 ['风味餐厅双行门牌与门斗',[217.06,1.57,223.15],[235.76,5.81,222.12],57,[3,1018,0],[343,207,590,394]],
 ['二号公寓花窗与门廊',[254.32,1.05,250.63],[261.48,2.74,243.42],69,[3,956,0],[199,157,783,450]],
 ['图文店招牌与钢梯',[284.63,.91,248.48],[305.1,4.16,237.67],57,[3,1018,0],[400,161,525,355]],
 ['经管院木匾与檐下回纹',[-350.25,1.884,361.36],[-367.6,5.774,361.36],61,[1,574,0],[461,260,360,211]],
 ['老图书馆石狮与门厅',[-239.2,2.346,192.6],[-258.31,7.076,192.6],62,[1,574,0],[304,300,685,287]],
 ['金工楼雨篷',[-393,2.08,309],[-408.83,5.54,299.304],60,[1,574,0],[436,227,407,303]],
 ['逸夫楼山墙题字',[-357.81,2.427,147.92],[-374.26,7.407,141.52],59,[1,574,0],[477,110,255,345]]
];
const browser=await launchBrowser();
let generated=false;
try{
 writeFileSync(file,'<!doctype html><meta charset="utf-8"><style>body{margin:0}</style><canvas></canvas><span id="status" hidden></span><script>'+bundle.text.replace(/<\/script/gi,'<\\/script')+'</script>',{flag:'wx'});
 generated=true;
 const page=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1});
 const errors=[];
 page.on('pageerror',error=>errors.push(error.message.slice(0,280)));
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,280))});
 await page.context().setOffline(true);
 await page.goto(pathToFileURL(file).href,{timeout:90000});
 const results=await page.evaluate(async views=>{
  const e=await window.boot,c=e.cam,view=document.querySelector('canvas');
  const temp=document.createElement('canvas'),ctx=temp.getContext('2d',{alpha:false});
  const results=[];
  e.lens.grain=0;e.setWind(0);
  for(const [name,eye,target,angle,date,[x,y,w,h]] of views){
   c.clearViewOffset();c.position.set(...eye);c.fov=angle;c.lookAt(...target);e.setMode(-1,date);
   temp.width=w;temp.height=h;
   function read(offset){
    c.setViewOffset(view.width,view.height,offset,0,view.width,view.height);
    e.render(1/30,true,true);
    ctx.drawImage(view,x-offset,y,w,h,0,0,w,h);
    const rgb=ctx.getImageData(0,0,w,h).data;
    const y709=new Float32Array(w*h);
    for(let i=0;i<y709.length;i++){
     y709[i]=.2126*rgb[4*i]+.7152*rgb[4*i+1]+.0722*rgb[4*i+2]
    }
    return y709
   }
   function diff(a,b){
    let sum=0,large=0;
    for(let i=0;i<a.length;i++){
     const d=Math.abs(a[i]-b[i]);
     sum+=d;if(d>25)large++
    }
    return {mean:sum/(w*h),large}
   }
   c.near=.064;e.discontinuity();const a=read(0);
   c.near=1.1;e.discontinuity();const b=read(0);
   let low=255,high=0;
   for(const value of a){low=Math.min(low,value);high=Math.max(high,value)}
   c.near=.064;e.discontinuity();
   let prev,delta=0,spikes=0;
   for(let n=0;n<20;n++){
    const frame=read(n);
    if(n>=8){const d=diff(frame,prev);delta+=d.mean;spikes+=d.large}
    prev=frame
   }
   await e.ready();
   results.push({name,range:high-low,depth:diff(a,b),motion:delta/12,spikes:spikes/(w*h*12)})
  }
  return results
 },views);
 // Exercise the real scene target above the old movement limit. Checking
 // the canvas alone would miss a smaller framebuffer upscaled in post.
 await page.setViewportSize({width:2048,height:1152});
 const sizes=await page.evaluate(async()=>{
  const e=await window.boot,r=e.renderer,draw=r.render.bind(r),seen=new Set();
  r.render=(scene,camera)=>{
   if(scene===e.scene&&camera===e.cam){
    const target=r.getRenderTarget();
    seen.add([target.width,target.height].join('x'))
   }
   return draw(scene,camera)
  };
  try{
   e.resize();e.discontinuity();
   for(let i=0;i<32;i++){
    const moving=i>=6&&i<24;
    if(moving){e.cam.position.x+=.08;e.cam.rotateY(.002)}
    e.render(.04,true,moving,i===22);
    if(i%4===3)await e.ready()
   }
  }finally{r.render=draw}
  return [...seen]
 });
 assert.deepEqual(sizes,['2048x1152']);
 console.log(JSON.stringify(results,null,2));
 assert.deepEqual(errors,[]);
 for(const v of results){
  assert(v.range>55,v.name+' 缺少明暗细节');
  assert(v.depth.mean<.08&&v.depth.large<6,v.name+' 切换裁剪面后有遮挡冲突');
  assert(v.motion<2.5&&v.spikes<.01,v.name+' 移动过程中亮度跳变过大')
 }
}finally{await browser.close();if(generated)unlinkSync(file)}
