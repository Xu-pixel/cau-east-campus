import {SX,SZ} from '../grade/survey.mjs';
import {roundedBox} from './roundedBox.mjs';
import {bellPlaza,courtLayout,treeBeds,longSeats} from '../grade/southCourtPlan.mjs';

// Both atlases draw in site metres. Keep the two court layouts and the
// paved walk by the clock legible even when no 3D assets are loaded.
export function drawSports(g,bounds,scale){
 const colored=(x,z,w,h,color)=>{
  g.fillStyle=color;g.fillRect(x-w/2,z-h/2,w,h)
 };
 const box=(x,z,w,h,r,c)=>{
  g.beginPath();roundedBox(g,x-w/2,z-h/2,w,h,r);
  if(c){g.fillStyle=c;g.fill()}else g.stroke()
 };
 const stripe=(x,z,width)=>{
  g.beginPath();g.moveTo(x-width/2,z);g.lineTo(x+width/2,z);g.stroke()
 };
 g.save();
 colored(...bellPlaza,'#e6e1cf');
 for(const [x,z,w] of treeBeds)colored(x,z,w,z<365?3.2:2.62,'#8ab082');
 for(const [l,r] of longSeats)colored((l+r)/2,348.2,r-l,2.2,'#d6aa58');
 for(const [l,n,r,b] of bounds){
  const {west,courts}=courtLayout(l,n,r,b);
  colored((l+r)/2,(n+b)/2,r-l,b-n,'#95b9aa');
  if(scale<.42)continue;
  for(const [x,z] of courts){
   const w=west?9:15,h=west?18:28;
   if(west)colored(x,z,14.9,31,'#78a89d');
   colored(x,z,w,h,west?'#c68d76':'#619b92');
   if(!west)for(const d of [-1,1])colored(x,z+d*11.12,4.9,5.67,'#c48572');
   g.lineWidth=Math.min(.85,.72/scale);g.strokeStyle='#ffffeee0';
   box(x,z,w,h,0);stripe(x,z,w);
   if(scale>1.3){
    if(west)for(const d of [-3,3])stripe(x,z+d,w);
    else{g.beginPath();g.arc(x,z,1.81,0,2*Math.PI);g.stroke()}
   }
  }
 }
 // The rectangular plan coordinates used for the track are not final
 // metres. Project both edges through the same survey as the main map.
 for(const [l,n,r,b,c] of [[105.24,50.54,197.76,227.46,'#c78569'],[115,60.3,188,217.7,'#82b37d']]){
  const w=SX(r)-SX(l),h=SZ(b)-SZ(n);
  box((SX(l)+SX(r))/2,(SZ(n)+SZ(b))/2,w,h,w/2,c)
 }
 g.lineWidth=Math.min(1,.9/scale);g.strokeStyle='#fafffda6';
 const x=SX(151.5),z=SZ(139);
 box(x,z,SX(185.5)-SX(117.5),SZ(191.5)-SZ(86.5),0);
 stripe(x,z,SX(185.5)-SX(117.5));
 g.beginPath();g.arc(x,z,9.15,0,Math.PI*2);g.stroke();
 g.restore()
}
