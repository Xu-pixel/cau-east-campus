// A normal task gives both painting and input a turn, without the
// priority boost of a scheduler.yield continuation or nested timer clamping.
export function yieldToBrowser(){
 return new Promise(resolve=>{
  const {port1,port2}=new MessageChannel();
  port1.onmessage=()=>{port1.close();port2.close();resolve()};
  port2.postMessage(null)
 })
}
