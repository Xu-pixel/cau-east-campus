// Browser integration: exercise the actual UI and walk through the same
// physics loop at its normal fixed step. The probe only advances simulated
// time. It never assigns a waypoint, a pose, a journal step or an arrival.
import {build} from 'esbuild';
import {launchBrowser} from './browser.mjs';
import assert from 'node:assert/strict';
import {mkdirSync,readFileSync,writeFileSync,unlinkSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {campus} from '../seasons/campus.mjs';
import {streets,groves} from '../seasons/streetViews.mjs';
import {neViews} from '../grade/neViews.mjs';

const out=resolve('artifacts/checks/welcome');
mkdirSync(out,{recursive:true});
const probe=resolve(out,'probe-'+process.pid+'.html');
const source=readFileSync('seasons/app.mjs','utf8').replace('/* DEV */',`
 let testClock=performance.now();
 window.state=()=>({position:[...p],dest:journey.target,done:journey.journal?.done,path:path.length,paused,
    menu:journey.menu,role:journey.plan?.role,walk,air:flight.height,ride:ride.kind,pov:ride.pov,
    speed:ride.speed,mesh:mesh?.count,title:document.title,gender:ride.gender});
 window.runLeg=()=>{
  const previous=journey.journal?.step;
  let distance=0,climb=0;
  testClock=Math.max(testClock,performance.now())+100;
  const dt=1/90;
  for(let frame=0;frame<7200;frame++){
   if(!path.length||paused||previous!==journey.journal?.step)break;
   for(let i=0;i<9;i++){
    const [x,z]=p,h=nav.footHeight(p);
    update(dt);
    distance+=hypot(x-p[0],z-p[1]);climb=max(climb,abs(nav.footHeight(p)-h));
    if(!nav.open(...p)&&!p.deck)throw Error('footprint at '+p)
   }
   journey.update(testClock+=100)
  }
  journey.update(testClock+=600);
  return {...window.state(),distance,climb}
 };
`);
const {outputFiles:[bundle]}=await build({
 stdin:{contents:source+'\nopenWelcome();boot()',resolveDir:resolve('seasons')},
 bundle:true,write:false,target:'es2022',format:'iife',keepNames:true,minify:true,
 logOverride:{'empty-import-meta':'silent'},
 loader:{'.bin':'binary','.hdr':'binary','.jpg':'binary','.wgsl':'text','.svg':'text'}
});
const html=readFileSync('seasons/index.html','utf8').replace('<script type="module" src="/main.ts"></script>',()=>'<script>'+bundle.text.replace(/<\/script/gi,'<\\/script')+'</script>');
const browser=await launchBrowser(),errors=[];
let created=false,page;
try{
 writeFileSync(probe,html,{flag:'wx'});created=true;
 page=await browser.newPage({viewport:{width:1366,height:768}});
 page.on('pageerror',e=>errors.push(e.message.slice(0,280)));
 page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,280))});
 await page.context().setOffline(true);
 await page.goto(pathToFileURL(probe).href);
 const snap=()=>page.evaluate(()=>window.state());
 const shot=name=>page.screenshot({path:resolve(out,name+'.jpg'),quality:93});
 const leg=()=>page.evaluate(()=>window.runLeg());
 const press=k=>page.keyboard.press(k),click=q=>page.click(q);
 const wait=fn=>page.waitForFunction(fn,null,{timeout:120000});
 const set=async(gate,dorm,meal)=>{
  if(!await page.isVisible('[data-role="fresh"]'))await press('i');
  await click('[data-role="fresh"]');
  await click('[data-gender="female"]');
  await click('[data-spawn="'+gate+'"]');
  await page.selectOption('#aDorm',dorm);await page.selectOption('#aMeal',meal);
  await click('#aStart');
  await wait(()=>window.state?.().mesh&&window.state().role==='fresh'&&!document.querySelector('#journey').hidden);
  assert.equal((await snap()).dest,campus.checkIn)
 };
 await click('[data-role="fresh"]');
 assert.equal(await page.inputValue('#aDorm'),'三号公寓');
 await click('[data-gender="female"]');
 assert.equal(await page.inputValue('#aDorm'),'一号公寓');
 await page.selectOption('#aDorm','二号公寓');
 await press('i'); // Keyboard shortcuts must stay inside the welcome overlay.
 await click('[data-gender="male"]');
 assert.equal(await page.inputValue('#aDorm'),'二号公寓');
 await click('[data-back="roles"]');
 const audit=[];
 for(let i=0;i<campus.gates.length;i++){
  const gate=campus.gates[i],dorm=campus.dorms[i%campus.dorms.length][0];
  const meal=campus.meals[i%campus.meals.length];
  await set(gate,dorm,meal);
  const visits=[campus.checkIn,dorm,meal];
  for(const [j,place] of visits.entries()){
   if(!i&&!j){
    await click('#jLead');await press('r');assert((await snap()).paused);
    await click('#identity');await click('#freeCampus');assert((await snap()).paused);
    await click('#jLead')
   }else await press('r');
   const result=await leg();
   assert.deepEqual(result.done,visits.slice(0,j+1),JSON.stringify({gate,dorm,meal,j,result}));
   assert(result.distance>0&&result.climb<=.245,result.climb+' m rise');
   assert.equal(result.path,0);
   audit.push({gate,place,metres:Math.round(result.distance),rise:result.climb});
   if(!i){await page.waitForTimeout(430);await shot('visit-'+(j+1))}
  }
  console.log(gate,'→',visits.join(' → '),'OK');
  if(i===0){
   await click('#jLead');assert(!await page.isVisible('#journey'));
   await press('g');assert.deepEqual((await snap()).done,[])
  }
 }
 await set('东南门','一号公寓','');
 await press('j');await page.selectOption('#jStation','arena');await click('#jMount');
 assert.equal((await snap()).ride,'bike');assert.equal((await snap()).gender,'female');
 await press('v');assert((await snap()).pov);assert.equal((await snap()).gender,'female');
 await click('#jLead');assert.equal((await snap()).ride,null);
 assert.deepEqual((await leg()).done,[campus.checkIn]);
 await press('r');await leg();
 await page.selectOption('#jMeal','风味餐厅');
 await press('r');assert.deepEqual((await leg()).done,[campus.checkIn,'一号公寓','风味餐厅']);
 await press('i');await click('#quickCampus');await page.fill('#aTo','ICB');await press('Enter');
 await click('#aGoMap');
 const map=await snap();assert(map.path>0&&map.done===undefined);
 assert.equal((await leg()).path,0);assert((await snap()).position[0]>170);
 // These links must leave every older camera ID intact. Walk to the
 // other end and back, including the busiest rows of parked vehicles.
 for(const [j,[name,[x,,z],end]] of [...streets,...groves,...neViews].entries()){
  const id=281+j;
  await page.evaluate(n=>{location.hash=String(n)},id);
  await page.waitForFunction(label=>document.title.includes(label),name,{timeout:10000});
  for(const [u,v] of [end,[x,z]]){
   await press('r');
   const result=await leg();
   assert(result.distance>10&&result.path===0,name+' path '+JSON.stringify(result));
   assert(Math.hypot(result.position[0]-u,result.position[1]-v)<.13,name+' endpoint')
  }
 }
 console.log('Street, grove and northeast views 281–298 plus 36 local walks OK.');
 assert.deepEqual(errors,[]);
 writeFileSync(resolve(out,'walks.json'),JSON.stringify(audit,null,2));
 console.log(audit.length,'complete legs. Resume, restart, vehicle handoff, arbitrary meal, quick map and ICB OK.')
}catch(e){
 console.error(errors);
 if(page){console.error(await page.evaluate(()=>window.state?.()??document.getElementById('status')?.innerText));await page.screenshot({path:resolve(out,'failure.jpg')})}
 throw e
}finally{await browser.close();if(created)unlinkSync(probe)}
