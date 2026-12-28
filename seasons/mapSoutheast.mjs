// Shared by the pre-entry map and in-world map. This is a parking
// footprint, not a destination or a route through the parked vehicles.
import {minzhu,parkingAprons,bayRows,bayWidth,bayDepth} from '../grade/southeastPlan.mjs';

export function drawSoutheast(g,scale){
 g.save();
 g.fillStyle='#c4cbd0';
 for(const [l,n,r,b] of parkingAprons)g.fillRect(l,n,r-l,b-n);
 if(scale>=.68){
  g.fillStyle='#e6e9e8';
  for(const [x,n,count] of bayRows)g.fillRect(x-bayDepth*.5,n,bayDepth,count*bayWidth);
  // Draw a parking pictogram in the base layer, without adding a text
  // label or a selectable stop. Route lines and names take precedence.
  const size=Math.min(13,15/scale),blue='#34648a';
  g.save();g.translate(-108.85,402.7);g.scale(size,size);
  g.fillStyle=blue;g.fillRect(-.5,-.5,1,1);
  g.fillStyle='#fff';g.fillRect(-.21,-.32,.136,.64);
  g.beginPath();g.moveTo(-.11,-.32);g.lineTo(.127,-.32);g.lineTo(.241,-.211);
  g.lineTo(.241,-.017);g.lineTo(.127,.092);g.lineTo(-.11,.092);g.fill();
  g.fillStyle=blue;g.fillRect(-.074,-.199,.18,.17);g.restore()
 }
 // Keep the two wings legible, including at scales where the building's
 // drop shadow would otherwise cover half the walkway.
 const {west,east,z,half}=minzhu;
 g.fillStyle='#fffdf4';g.fillRect(west-1,z-half,east-west+2,2*half);
 if(scale>.58){
  g.fillStyle='#956950';
  for(const a of [-1,1])g.fillRect(west,z+a*half-.211,east-west,.422)
 }
 g.restore()
}