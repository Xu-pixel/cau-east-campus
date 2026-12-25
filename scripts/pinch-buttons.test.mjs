import {test} from 'bun:test';
import assert from 'node:assert/strict';
import {pinchButtons} from '../seasons/pinchButtons.mjs';

function target(){
 const listeners=new Map();
 return {addEventListener(name,handle){listeners.set(name,handle)},
  fire(name,timeStamp,touches,changedTouches=[],props={}){
   const event={timeStamp,touches,changedTouches,cancelable:true,defaultPrevented:false,
    preventDefault(){this.defaultPrevented=true},...props};
   listeners.get('touch'+name)(event);
   return event.defaultPrevented
  }}
}
const finger=(x=60,id=1)=>({identifier:id,clientX:x,clientY:46});
function setup(){
 const view=target(),map=target(),button=target(),other=target();
 let clicks=0;
 for(const b of [button,other]){
  b.ownerDocument={elementFromPoint:()=>b};
  b.contains=el=>el===b;
  b.click=()=>clicks++
 }
 pinchButtons([view,map],[button,other]);
 const pinch=surface=>{
  surface.fire('start',0,[finger()]);
  surface.fire('start',20,[finger(),finger(156,2)]);
  surface.fire('end',62,[finger()],[finger(190,2)]);
  surface.fire('end',72,[],[finger(49)])
 };
 return {view,map,button,other,pinch,count:()=>clicks}
}
test('the first short tap following a scene or map pinch activates once at release',()=>{
 const {view,map,button,other,pinch,count}=setup();
 for(const [i,element] of [view,map].entries()){
  pinch(element);
  button.fire('start',92,[finger()]);
  assert.equal(count(),i);
  assert(button.fire('end',140,[],[finger(64)]));
  assert.equal(count(),i+1);
  other.fire('start',185,[finger()]);
  assert(!other.fire('end',222,[],[finger()]));
  assert.equal(count(),i+1)
 }
});
test('single gestures, cancelled presses, holds, movement and displaced targets keep native handling',()=>{
 for(const reason of ['ordinary','late','long','drag','cancel','other','disabled','covered','uncancellable','handled','two','mismatch']){
  const {view,button,other,pinch,count}=setup();
  if(reason!=='ordinary')pinch(view);
  const t=reason==='late'?500:93;
  button.fire('start',t,reason==='two'?[finger(),finger(160,2)]:[finger()]);
  if(reason==='drag')button.fire('move',t+20,[finger(81)]);
  if(reason==='cancel')button.fire('cancel',t+20,[],[finger()]);
  if(reason==='disabled')button.disabled=true;
  if(reason==='covered')button.ownerDocument.elementFromPoint=()=>other;
  const cancelled=(reason==='other'?other:button).fire('end',t+(reason==='long'?420:80),[],
   [finger(60,reason==='mismatch'?3:1)],{cancelable:reason!=='uncancellable',defaultPrevented:reason==='handled'});
  assert.equal(cancelled,reason==='handled',reason);
  assert.equal(count(),0,reason)
 }
})
