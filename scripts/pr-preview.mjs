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
 const errors=[];
 p.on('pageerror',err=>errors.push(err.message.slice(0,300)));
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,300))});
 try{
  await p.goto('http://127.0.0.1:'+server.port+'/?renderer=webgl&light=3#1');
  await p.waitForSelector('#loader[hidden]',{state:'attached',timeout:180000});
  if(await p.locator('#detailInfo').count())
   await p.waitForSelector('#view[data-detail="ready"][data-light="ready"]',{timeout:120000});
  await p.addStyleTag({content:'#hud,#aim{display:none!important}'});
  for(const id of [1,5]){
   await p.evaluate(id=>location.hash=String(id),id);
   await p.evaluate(()=>new Promise(r=>{let n=7;function next(){if(--n)requestAnimationFrame(next);else r(true)}requestAnimationFrame(next)}));
   if(errors.length)throw Error(errors[0]);
   await p.screenshot({path:out+'/'+tag+'-'+id+'.jpg',quality:91})
  }
 }finally{await p.close();server.stop(true)}
}
try{
 await render('dist','after');
 if(process.argv[2])await render(process.argv[2],'before')
}finally{await browser.close()}
