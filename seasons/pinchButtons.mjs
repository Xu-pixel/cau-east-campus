// Chromium can omit the compatibility click for a tap just after a pinch.
// For a short, stationary one-finger press in that window only, cancel the
// synthetic mouse events and activate the button once at touchend. Outside
// that window keep native clicks, including keyboard and assistive input.
export function pinchButtons(surfaces,buttons){
 let until=-1,press;
 const passive={passive:true};
 for(const canvas of surfaces){
  let multi=false;
  canvas.addEventListener('touchstart',e=>{
   press=null;until=-1;
   if(e.touches.length>=2)multi=true
  },passive);
  canvas.addEventListener('touchcancel',()=>{multi=false;press=null;until=-1},passive);
  canvas.addEventListener('touchend',e=>{
   if(multi&&!e.touches.length){multi=false;until=e.timeStamp+400}
  },passive)
 }
 const matches=t=>press&&t&&press.id===t.identifier&&Math.hypot(t.clientX-press.x,t.clientY-press.y)<9;
 for(const b of buttons){
  b.addEventListener('touchstart',e=>{
   press=null;
   if(e.timeStamp>until||e.touches.length!==1||b.disabled)return;
   until=-1;
   const t=e.touches[0];
   press={b,time:e.timeStamp,id:t.identifier,x:t.clientX,y:t.clientY}
  },passive);
  b.addEventListener('touchmove',e=>{
   if(e.touches.length!==1||!matches(e.touches[0]))press=null
  },passive);
  b.addEventListener('touchcancel',()=>{press=null},passive);
  b.addEventListener('touchend',e=>{
   const t=e.changedTouches[0];
   const tap=press?.b===b&&matches(t)&&!e.touches.length&&e.timeStamp-press.time<360;
   press=null;
   if(!tap||!e.cancelable||e.defaultPrevented||b.disabled||
     !b.contains(b.ownerDocument.elementFromPoint(t.clientX,t.clientY)))return;
   e.preventDefault();b.click()
  },{passive:false})
 }
}
