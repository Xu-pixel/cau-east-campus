import {test} from 'bun:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {serviceCourt} from '../grade/serviceCourt.mjs';
import {navigation} from '../grade/nav.mjs';
import {createCampusLife} from '../seasons/campusLife.mjs';

// Take the actual metric footprints from the annex, without building the campus.
const buildings=[],skip=()=>{};
serviceCourt({K:{},box:skip,block:skip,face:skip,flat:skip,tube:skip,tree:skip,panel:skip,group:skip,
 mark:(...bounds)=>buildings.push(bounds)},skip,skip);
const blocked=(x,z,pad=0)=>buildings.some(([l,n,r,s])=>x>l-pad&&x<r+pad&&z>n-pad&&z<s+pad);
const close=(a,b)=>assert(Math.abs(a-b)<1e-6,a+' ≠ '+b);

for(const aspect of [16/9,393/852])test('观光车经过附馆时，转头避开冷却塔并平缓恢复 · '+aspect,()=>{
 const cam=new T.PerspectiveCamera(60,aspect,.065,1000),full=aspect<.9?8.6:7.85;
 const data={bounds:[-10,120,40,130],layout:{buildings,ways:[],pads:[[-10,40,120,130]]},
  obstacles:buildings,surface:{sample:()=>0}};
 const nav=navigation(data),life=createCampusLife({T,cam,data},nav);
 const arm=()=>Math.hypot(cam.position.x-life.cart.x,cam.position.z-life.cart.z);
 life.board(2,62.5);
 life.advance(23);life.camera();
 close(arm(),full);close(cam.rotation.x,-.206);
 // Fifteen left-arrow presses put the original camera behind the fence.
 for(let i=0;i<15;i++)life.pan(-.09,0);
 let hits=0;
 for(let i=0;i<180;i++){
  life.advance(1/60);life.camera();
  const {x,z,yaw}=life.cart,angle=yaw-1.35-.23;
  if(blocked(x-Math.sin(angle)*full,z+Math.cos(angle)*full))hits++;
  assert(arm()>2.2&&arm()<=full+1e-6);
  for(let j=1;j<=32;j++){
   const u=x+(cam.position.x-x)*j/32,v=z+(cam.position.z-z)*j/32;
   assert(!blocked(u,v,.12),'视线进入附馆 '+u+', '+v)
  }
 }
 assert(hits>60,'未覆盖原穿模区间');
 const short=arm();
 assert(short<4.5&&cam.position.y>4&&cam.rotation.x<-.4);
 life.pan(1.35,0);life.advance(1/60);life.camera();
 assert(arm()>short&&arm()<short+1);
 life.advance(2);life.camera();close(arm(),full);
 life.pov();life.camera();close(arm(),2.11);close(cam.position.y,1.769);
 assert(nav.open(...life.dismount()))
});
