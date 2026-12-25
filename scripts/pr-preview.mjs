// Render a stable comparison on a CPU-only GitHub runner. No credentials,
// webhooks or network textures are needed after the two local builds.
import {mkdirSync,readdirSync} from 'node:fs';
import {join} from 'node:path';
import {launchBrowser} from './browser.mjs';

const out='artifacts/preview';
mkdirSync(out,{recursive:true});
const browser=await launchBrowser();
async function render(folder,tag){
 const assets=new Set(readdirSync(join(folder,'assets')));
 const server=Bun.serve({hostname:'127.0.0.1',port:0,fetch(req){
  const path=new URL(req.url).pathname;
  if(path==='/')return new Response(Bun.file(join(folder,'index.html')));
  if(path.startsWith('/assets/')&&assets.has(path.slice(8)))
   return new Response(Bun.file(join(folder,path)));
  return new Response(null,{status:404})
 }});
 const p=await browser.newPage({viewport:{width:768,height:432}});
 console.log('Rendering',tag);
 p.setDefaultTimeout(120000);
 const errors=[];
 p.on('pageerror',err=>errors.push(err.message.slice(0,300)));
 p.on('console',m=>{
  if(m.type()==='error')errors.push(m.text().slice(0,300));
  if(['warning','error'].includes(m.type()))console.log(tag,m.type(),m.text().slice(0,300))
 });
 try{
  // Low-core runners default to laptop mode, which waits for a manual
  // texture upgrade. Request full textures on both sides of the comparison.
  await p.goto('http://127.0.0.1:'+server.port+'/?renderer=webgl&device=desktop&light=3#1');
  await p.waitForSelector('#loader[hidden]',{state:'attached',timeout:180000});
  console.log(tag,'First frame');
  if(await p.locator('#detailInfo').count()){
   // The software renderer can block long enough during shader compilation
   // to trip the first volume's timeout. Exercise the normal recovery path.
   for(let attempt=0;attempt<2;attempt++){
    await p.waitForFunction(()=>{
     const {detail,light}=document.querySelector('#view').dataset;
     return [detail,light].every(value=>value==='ready'||value==='failed')
    },null,{polling:500,timeout:240000});
    const {detail,light}=await p.locator('#view').evaluate(v=>({...v.dataset}));
    console.log(tag,{detail,light});
    if(detail==='ready'&&light==='ready')break;
    if(attempt)throw Error('Missing lighting or material data after retry');
    if(light==='failed')await p.locator('#retryLight').evaluate(b=>b.click());
    if(detail==='failed')await p.locator('#retryDetail').evaluate(b=>b.click())
   }
  }
  await p.addStyleTag({content:'#hud,#aim{display:none!important}'});
  for(const id of [1,5]){
   // SwiftShader can spend tens of seconds per frame. Synchronize on the
   // camera change and a completed paint, including the initial #1 view.
   const title=await p.evaluate(async id=>{
    const hash='#'+id;
    if(location.hash!==hash){
     const previous=document.title;
     const moved=new Promise(resolve=>addEventListener('hashchange',resolve,{once:true}));
     location.hash=hash;
     await moved;
     if(location.hash!==hash||document.title===previous)throw Error('Camera did not switch to '+hash)
    }
    await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));
    const {draw}=document.querySelector('#view').dataset;
    if(draw&&draw!=='full')throw Error('Incomplete WebGL frame at '+hash);
    return document.title
   },id);
   console.log(tag,'View',id,title);
   if(errors.length)throw Error(errors[0]);
   await p.screenshot({path:out+'/'+tag+'-'+id+'.jpg',quality:91})
  }
 }catch(err){
  console.error(tag,errors,await p.locator('#view').evaluate(v=>({...v.dataset})).catch(()=>null));
  throw err
 }finally{await p.close();server.stop(true)}
}
try{
 await render('dist','after');
 if(process.argv[2])await render(process.argv[2],'before')
}finally{await browser.close()}
