// A solid outer fence, a warm divider and paired gateposts leave the
// path itself unobstructed. Coordinates stay in survey metres on both maps.
export function drawBoundary(g,{fences,gates},scale){
 if(!fences)return;
 g.save();
 g.lineCap='butt';g.lineJoin='round';
 const px=1/scale;
 for(const divider of [false,true]){
  g.beginPath();
  for(const [a,b,k] of fences){
   if(!!k!==divider)continue;
   g.moveTo(...a);g.lineTo(...b)
  }
  g.lineWidth=px*(divider?3.4:2.5);g.strokeStyle='#fffdf1c2';g.stroke();
  g.lineWidth=px*(divider?1.95:1.3);g.strokeStyle=divider?'#a46033':'#476453';g.stroke()
 }
 for(const [a,b,divider] of gates){
  const size=Math.min(2.35*px,Math.hypot(b[0]-a[0],b[1]-a[1])*.23);
  if(size<.72*px)continue;
  g.fillStyle=divider?'#83461b':'#1d5741';
  for(const [x,z] of [a,b])g.fillRect(x-size/2,z-size/2,size,size)
 }
 g.restore()
}
