// Exercise the actual input handlers and WebGPU camera. Only this temporary
// build exposes a read-only snapshot of the pose and the canvas labels.
import {build} from 'esbuild';
import {launchBrowser} from './browser.mjs';
import assert from 'node:assert/strict';
import {mkdirSync,readFileSync,writeFileSync,unlinkSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {flightLimit} from '../grade/flight.mjs';
import {academicStops} from '../grade/westAcademicPlan.mjs';

const out=resolve('artifacts/checks/travel');
mkdirSync(out,{recursive:true});
const probe=resolve(out,'probe-'+process.pid+'.html');
const source=readFileSync('seasons/app.mjs','utf8').replace('/* DEV */',`
 window.verifyLandings=()=>{
  const sites=buildings.map(([x,z,r,b])=>[(x+r)/2,(z+b)/2]).concat(pins.map(pin=>pin.slice(3,5)));
  return sites.filter(([x,z])=>{
   const pos=nav.landing(x,z,flight.clearLanding);
   return !pos||!nav.open(...pos)||!flight.clearLanding(...pos)
  })
 };
 window.pose=()=>({x:p[0],z:p[1],eye:cam.position.toArray(),yaw,pitch,fov:optics.fov,
  height:flight.height,agl:cam.position.y-altitude(...p),ground:nav.open(...p),
  direction:cam.getWorldDirection(new T.Vector3()).toArray(),cameraYaw:-cam.rotation.y,
  path:path.length,day:calendar,atlas:{...atlas},stick:[...stick],stickId,labels:hits.map(([x,y,,,pin])=>[pin[0],x/map.width,y/map.height])})
`);
const {outputFiles:[bundle]}=await build({
 stdin:{contents:source+'\nboot()',resolveDir:resolve('seasons')},
 bundle:true,write:false,target:'es2022',format:'iife',keepNames:true,minify:true,
 loader:{'.bin':'binary','.hdr':'binary','.jpg':'binary','.wgsl':'text','.svg':'text'}
});
const html=readFileSync('seasons/index.html','utf8')
 .replace('<script type="module" src="/main.ts"></script>',()=>'<script>'+bundle.text.replace(/<\/script/gi,'<\\/script')+'</script>');
const browser=await launchBrowser();
const errors=[];
async function open(mobile){
 const viewport=mobile?{width:390,height:844}:{width:1280,height:720};
 const page=await browser.newPage({viewport,isMobile:mobile,hasTouch:mobile});
 page.on('pageerror',e=>errors.push(e.message.slice(0,255)));
 page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,255))});
 await page.context().setOffline(true);
 await page.goto(pathToFileURL(probe).href);
 await page.locator('#loader').waitFor({state:'hidden',timeout:120000});
 const pose=()=>page.evaluate(()=>window.pose());
 const shot=name=>page.screenshot({path:resolve(out,name+'.jpg'),quality:94});
 const mapPoint=async name=>{
  const hit=(await pose()).labels.find(a=>a[0]===name);assert(hit,name+' missing');
  const rect=await page.locator('#map').boundingBox();
  const x=rect.x+rect.width*hit[1],y=rect.y+rect.height*hit[2];
  if(mobile)await page.touchscreen.tap(x,y);else await page.mouse.click(x,y);
  await page.locator('#mapBox').waitFor({state:'hidden'})
 };
 return {page,pose,shot,mapPoint}
}
async function desktop(){
 const {page:p,pose,shot,mapPoint}=await open(false);
 const key=k=>p.keyboard.press(k),wait=fn=>p.waitForFunction(fn,null,{timeout:12000});
 const first=await pose();
 await key('m');await shot('map');
 assert.equal(await p.getAttribute('#jumpMap','aria-pressed'),'true');
 await p.focus('#destinations');await key('m');
 assert(await p.isVisible('#mapBox'),'typing in a select must not toggle the map');
 await mapPoint('图书馆');
 const lib=await pose();assert(lib.ground&&Math.abs(lib.x)<.5&&Math.abs(lib.z-1)<.5);
 await p.waitForTimeout(600);await shot('library');
 assert.deepEqual(lib.day,first.day);assert.equal(lib.path,0);
 await p.mouse.move(630,350);await p.mouse.wheel(0,-106);
 // A bookmarked walk may start with a different lens. One notch must
 // change the walking FOV by the wheel delta and leave the map untouched.
 await p.waitForFunction(fov=>Math.abs(window.pose().fov-(fov-106*.0011*19))<.01,lib.fov,{timeout:12000});
 assert.equal((await pose()).atlas.width,first.atlas.width);
 await key('m');await p.click('#northMap');await mapPoint('北区家属院');
 assert((await pose()).z< -460);
 await key('m');await p.selectOption('#destinations',{label:'东操场'});
 assert((await pose()).x>140);
 await key('m');await p.click('#walkMap');
 await p.selectOption('#destinations',{label:'体育馆'});
 assert((await pose()).path>0);
 await key('v');assert.equal((await pose()).path,0);
 await wait(()=>window.pose().height>8);
 await p.keyboard.down('Shift');await p.keyboard.down('e');
 await wait(()=>window.pose().height===80);
 await p.keyboard.up('e');
 // The boost modifier can be released one or more frames later.
 await p.waitForTimeout(120);await p.keyboard.up('Shift');
 let high=await pose();
 assert.equal(high.height,flightLimit);assert(Math.abs(high.agl-flightLimit)<1e-4);
 await p.keyboard.down('w');
 await p.waitForFunction(a=>Math.hypot(window.pose().x-a.x,window.pose().z-a.z)>2,high);
 await p.keyboard.up('w');await key('m');await mapPoint('图书馆');
 high=await pose();assert.equal(high.height,flightLimit);
 assert(Math.abs(high.x)<.5);assert.deepEqual(high.day,first.day);
 await p.waitForTimeout(650);await shot('flight');
 await p.keyboard.down('q');await p.keyboard.down('Shift');
 await wait(()=>window.pose().height===3);await p.keyboard.up('q');await p.keyboard.up('Shift');
 await key('v');
 const landed=await pose();assert(landed.ground&&landed.height===0);
 assert.deepEqual(await p.evaluate(()=>window.verifyLandings()),[]);
 await key('v');await key('g');assert.equal((await pose()).height,0);
 // Wait for the camera to render at the walking origin before measuring
 // the jump. The preceding frame can still belong to the flight.
 await wait(()=>{
  const {x,z,eye,agl}=window.pose();
  return Math.hypot(x-eye[0],z-eye[2])<.12&&Math.abs(agl-1.67)<.12
 });
 const rest=await pose();
 await key('Space');
 await p.waitForFunction(y=>window.pose().eye[1]>y+.16,rest.eye[1]);
 assert.equal((await pose()).height,0);
 await p.waitForTimeout(720);
 await key('Space');await key('Space');
 await wait(()=>window.pose().height>=3);
 const hover=await pose();
 await p.waitForTimeout(420);
 assert(Math.abs((await pose()).height-hover.height)<.2);
 await p.keyboard.down('Space');
 await p.waitForFunction(h=>window.pose().height>h+3,hover.height);
 await p.keyboard.up('Space');
 const up=await pose();
 await p.keyboard.down('Shift');
 await p.waitForFunction(h=>window.pose().height<h-1,up.height);
 await p.keyboard.up('Shift');
 await p.waitForTimeout(360);
 await key('Space');await key('Space');
 const down=await pose();
 assert(down.ground&&down.height===0);
 console.log('Tap jump, double Space, hover, hold Space, Shift and safe landing OK');
 // One shared name in the dropdown, a clear forecourt on jump, and the
 // actual winter doors (rather than the middle of the podium) on foot.
 const meal='风味餐厅 · 公寓四食堂';
 await key('m');
 assert.equal(await p.locator('#destinations option').filter({hasText:/风味餐厅|公寓四食堂/}).count(),1);
 await p.selectOption('#destinations',{label:meal});
 // A map jump changes the walking point immediately. The Three camera
 // follows it on the next rendered frame, including on a busy GPU.
 await wait(()=>{const {eye,x,z}=window.pose();return Math.hypot(eye[0]-x,eye[2]-z)<.04});
 const front=await pose();
 assert(front.ground&&front.direction[0]>.86&&Math.hypot(front.x-217.06,front.z-223.15)<.04);
 await key('m');await p.click('#meMap');
 const labels=(await pose()).labels.map(([name])=>name);
 assert(labels.includes('风味餐厅')&&labels.includes('二号公寓'));
 await shot('dining-map');
 await p.click('#walkMap');await p.selectOption('#destinations',{label:meal});
 assert((await pose()).path>0);
 await key('r');assert.equal(await p.getAttribute('#walk','aria-label'),'继续漫步');
 await key('r');await wait(()=>!window.pose().path);
 const atDoor=await pose();
 assert(atDoor.ground&&Math.hypot(atDoor.x-232.99,atDoor.z-222.12)<.14);
 for(const {name,eye:[x,z],look:[u,v]} of academicStops){
  await key('m');await p.click('#jumpMap');
  // 理学院 also occurs at the end of 经济管理学院. Match an entire
  // component of the displayed name, including either of the short aliases.
  const labels=await p.locator('#destinations option').allTextContents();
  const hits=labels.filter(label=>label.split(' · ').includes(name));
  assert.equal(hits.length,1,name);
  await p.selectOption('#destinations',{label:hits[0]});
  await wait(()=>{const {eye,x,z}=window.pose();return Math.hypot(eye[0]-x,eye[2]-z)<.04});
  const at=await pose();
  assert(at.ground&&Math.hypot(at.x-x,at.z-z)<.05,name+' landing');
  assert((at.direction[0]*(u-x)+at.direction[2]*(v-z))/Math.hypot(u-x,v-z)>.89,name+' facing away')
 }
 console.log('Desktop: west academic arrivals, dining entrance, map, zoom, walking route, flight, 3–80 m altitude, landing, preset reset OK');
 await p.close()
}
async function mobile(){
 const {page:p,pose,shot,mapPoint}=await open(true);
 const client=await p.context().newCDPSession(p);
 const touches=(type,...points)=>client.send('Input.dispatchTouchEvent',{type:'touch'+type,
  touchPoints:points.map(([x,y],id)=>({x,y,id}))});
 const checkLayout=async()=>{
  const ok=await p.evaluate(()=>{
   const rect=id=>document.getElementById(id).getBoundingClientRect();
   const map=rect('mapBox');
   if(map.width)return map.x>=0&&map.right<=innerWidth&&map.y>=0&&map.bottom<=innerHeight&&
    ['map','mapTools','destinations','plusMap'].every(id=>rect(id).left>=map.x&&rect(id).right<=map.right+1&&rect(id).bottom<=map.bottom);
   return rect('travel').right<=rect('calendarToggle').left&&rect('tools').right<=innerWidth
  });
  assert(ok,JSON.stringify(p.viewportSize())+' controls clipped or overlapping')
 };
 await checkLayout();await shot('phone');
 const a=await pose();
 await touches('Start',[198,438]);await touches('Move',[265,381]);await touches('End');
 await p.waitForFunction(a=>window.pose().cameraYaw>a.yaw+.07&&window.pose().direction[1]>a.direction[1]+.07,a);
 const b=await pose();assert(b.yaw>a.yaw&&b.pitch>a.pitch);
 await touches('Start',[258,390]);await touches('Move',[189,449]);await touches('End');
 const c=await pose();assert(c.yaw<b.yaw&&c.pitch<b.pitch);
 await touches('Start',[110,370],[280,370]);await touches('Move',[93,370],[300,370]);
 await touches('Move',[70,370],[324,370]);await touches('End');
 assert((await pose()).fov<c.fov);
 await p.tap('#mapToggle');await checkLayout();await shot('phone-map');
 const m=await p.locator('#map').boundingBox(),mid=m.y+m.height/2;
 await touches('Start',[157,mid],[230,mid]);await touches('Move',[100,mid],[287,mid]);await touches('End');
 assert((await pose()).atlas.width<800);assert(await p.isVisible('#mapBox'));
 await p.tap('#mainMap');
 await mapPoint('图书馆');assert(Math.abs((await pose()).x)<.5);
 // Force a genuine loss of capture while the finger is still down.
 await touches('Start',[68,649]);await touches('Move',[68,586]);
 assert((await pose()).stick[1]>.5);
 const stickId=await p.evaluate(()=>{
  const view=document.getElementById('view'),id=window.pose().stickId;
  if(!view.hasPointerCapture(id))throw Error('joystick did not capture the active finger');
  view.addEventListener('lostpointercapture',e=>window.releasedStick=e.pointerId,{once:true});
  view.releasePointerCapture(id);
  return id
 });
 await touches('Move',[68,572]);
 // CDP acknowledges an input before the compositor necessarily dispatches it.
 await p.waitForFunction(id=>window.releasedStick===id,stickId,{timeout:5000});
 assert.deepEqual((await pose()).stick,[0,0]);
 assert(await p.isHidden('#stick'));
 await touches('End');
 await p.tap('#fly');await p.waitForFunction(()=>window.pose().height>=19.99);
 const up=await p.locator('#ascend').boundingBox();
 const u=[up.x+up.width/2,up.y+up.height/2];
 await touches('Start',[68,649]);await touches('Move',[68,586]);
 assert((await pose()).stick[1]>.5);
 await touches('Start',[68,586],u);
 await p.waitForFunction(()=>window.pose().height>23&&window.pose().z< -1);
 await touches('End');await p.waitForTimeout(580);
 const d=await pose();await shot('phone-flight');
 const down=await p.locator('#descend').boundingBox();
 await touches('Start',[down.x+20,down.y+20]);await p.waitForFunction(h=>window.pose().height<h-2,d.height);
 await touches('Cancel');await p.waitForTimeout(950);
 const released=await pose();await p.waitForTimeout(350);
 assert(Math.abs((await pose()).height-released.height)<.05);
 await p.tap('#fly');const landed=await pose();
 assert(landed.ground&&landed.height===0);
 for(const [width,height] of [[320,640],[360,780],[844,390],[568,320]]){
  await p.setViewportSize({width,height});await checkLayout();
  await p.tap('#mapToggle');await checkLayout();
  if(width===844||width===320)await shot('map-'+width);
  await p.tap('#mapBox .close')
 }
 console.log('Mobile: right/up, left/down, pinch, map tap, joystick + ascent, cancel, landing and responsive layout OK');
 await p.close()
}
let created=false;
try{
 writeFileSync(probe,html,{flag:'wx'});created=true;
 await desktop();await mobile();assert.deepEqual(errors,[])
}catch(err){
 console.error(errors);
 for(const c of browser.contexts())for(const p of c.pages()){
  console.error(await p.evaluate(()=>window.pose?.()??document.getElementById('status')?.innerText));
  await p.screenshot({path:resolve(out,'failure.jpg')})
 }
 throw err
}finally{await browser.close();if(created)unlinkSync(probe)}
