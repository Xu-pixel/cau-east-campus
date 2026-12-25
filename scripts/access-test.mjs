import {build} from '../grade/site.mjs';
import {navigation} from '../grade/nav.mjs';
import {checkSurveySeam} from './survey-seam.mjs';
import assert from 'node:assert/strict';
const parts=new Map(),min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
let vertices=0,indices=0,degenerate=0;
const data=build({emit:b=>{
 if(!b.name.includes('公三攀岩场'))return;
 const p=b.position;
 assert.equal(b.normal.length,p.length);assert.equal(b.color.length,p.length*4/3);
 for(let i=0;i<p.length;i++){
  const a=p[i];assert(Number.isFinite(a));const j=i%3;
  min[j]=Math.min(a,min[j]);max[j]=Math.max(a,max[j]);
 }
 const tri=b.index;
 for(let i=0;i<tri.length;i+=3){
  const a=tri[i]*3,q=tri[i+1]*3,c=tri[i+2]*3;
  assert(a<p.length&&q<p.length&&c<p.length);
  const u=p[q]-p[a],v=p[q+1]-p[a+1],w=p[q+2]-p[a+2],x=p[c]-p[a],y=p[c+1]-p[a+1],z=p[c+2]-p[a+2];
  if(Math.hypot(v*z-y*w,w*x-z*u,u*y-x*v)<1e-9)degenerate++;
 }
 vertices+=p.length/3;indices+=b.index.length;
 parts.set(b.name,(parts.get(b.name)||0)+b.index.length/3);
}});
console.log('bounds',min,max,vertices,indices/3,'degenerate',degenerate);
console.log(Object.fromEntries(parts));
checkSurveySeam(data.layout.ways);
const nav=navigation(data);
const tests=[[[176.18,61.95],[169.57,46.94]],[[169.46,46.78],[163.41,46.19]],[[172.87,46.2],[172.1,35.65]],[[186.33,46.7],[174.04,44.35]],[[160.74,60.32],[168.02,46.21]],[[113,46.05],[175,46.05]],[[153,57.2],[191,57.2]],[[68.95,60.24],[168.4,46.12]]];
let fails=0;
for(const [a,b] of tests){
 let start=nav.spawn(...a),route=nav.route(start,b);
 const end=route.at(-1)||[0,0],delta=Math.hypot(end[0]-b[0],end[1]-b[1]);
 let pt=start,clear=true;
 for(const next of route){if(!nav.clear(pt,next,.285))clear=false;pt=next}
 console.log(a,start,'to',b,nav.open(...b),route.length,delta.toFixed(2),clear);if(!clear||delta>1.12)fails++;
}
for(const p of [[166.5,40.7],[168.4,37],[165.1,42.81],[170.31,35.04],[173.44,41.29]])assert(!nav.open(...p));
assert(parts.size>=7);assert.equal(degenerate,0);assert.equal(fails,0);
