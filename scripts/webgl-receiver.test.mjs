import {test,expect} from 'bun:test';
import {Matrix3,Matrix4,OrthographicCamera,Vector3} from 'three';
import {placeShadow} from '../seasons/shadowGrid.mjs';
import {renderBudget} from '../seasons/resolution.mjs';
import {receiverDepthScale,sunFilter} from '../seasons/webgl/sharedLight.mjs';
import {arrivalFrag} from '../seasons/webgl/arrival.mjs';
import {objFrag} from '../seasons/webgl/shaders.mjs';

// Intersect each texel's orthographic ray with the actual receiver plane.
// This gives a reference independent of the shader's projected normal.
function measure(size,wide,winter,normal,count){
 const sun=new Vector3(...(winter?[-.49,.525,.87]:[.57,.85,.68])).normalize();
 const center=new Vector3(44,1,-18),span=wide?658:242;
 const camera=new OrthographicCamera(-span/2,span/2,span/2,-span/2,1,wide?2049:524);
 const hull=wide?[[-580,-340],[310,-340],[310,350],[-580,350]]:null;
 placeShadow(camera,sun,center,wide?1024:245,span,size,hull);
 const vp=new Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
 const cosine=normal.dot(sun);
 const slope=normal.clone().applyMatrix3(new Matrix3().setFromMatrix4(vp))
  .multiplyScalar(receiverDepthScale(camera,size)/cosine);
 const axis=center.clone().project(camera).addScalar(1).multiplyScalar(size/2).floor();
 const lift=wide?.061+.064*(1-cosine):.018+.036*(1-cosine);
 const bias=(.000075+.00015*(1-cosine))*(wide?.517:1);
 const radius=2048*(wide?.00032:winter?.000299:.000384);
 const projectedHeight=normal.dot(center),point=new Vector3();
 function rayDepth(x,y,height){
  point.set(2*x/size-1,2*y/size-1,0).unproject(camera);
  point.addScaledVector(sun,(projectedHeight+height-point.dot(normal))/cosine);
  return (point.project(camera).z+1)*.5
 }
 const depth24=z=>Math.round(z*16777215)/16777215;
 let old=0,acne=0,leaks=0,error=0;
 for(let i=0;i<16;i++)for(let j=0;j<16;j++){
  const x=axis.x+(i+.5)/16,y=axis.y+(j+.5)/16;
  const q=rayDepth(x,y,lift),a=2*Math.PI*((i*37+j*53)%113)/113;
  let dx=Math.cos(a),dy=Math.sin(a);
  for(let k=0;k<count;k++){
   const r=Math.sqrt((k+.22)/count)*radius;
   const u=Math.floor(x+dx*r)+.5,v=Math.floor(y+dy*r)+.5;
   const z=depth24(rayDepth(u,v,0)),block=depth24(rayDepth(u,v,wide?.25:.12));
   const receiver=q+(u-x)*slope.x+(v-y)*slope.y;
   error=Math.max(error,Math.abs(receiver-rayDepth(u,v,lift)));
   if(q-bias>z)old++;
   if(receiver-bias>z)acne++;
   if(receiver-bias<=block)leaks++;
   [dx,dy]=[-.73737*dx+.67549*dy,-.67549*dx-.73737*dy]
  }
 }
 return {old,acne,leaks,error}
}

test('WebGL preview and detailed passes share the same texel-centred receiver comparison',()=>{
 for(const shader of [arrivalFrag,objFrag])expect(shader.includes(sunFilter)).toBe(true);
 expect(sunFilter).toContain('texelFetch(uShadow,tap,0)');
 expect(sunFilter).toContain('dot(vec2(tap)+.5-center,slope)');
 expect(sunFilter).toContain('step(receiver-bias,z)')
});

test('summer road reproduces stronger aliasing at phone pitch and removes it without losing kerb shadows',()=>{
 const original=[];
 for(const device of ['mobile','laptop','desktop']){
  const {shadow}=renderBudget({device});
  const result=measure(shadow,false,false,new Vector3(0,1,0),5);
  original.push(result.old);
  expect(result.acne).toBe(0);
  expect(result.leaks).toBe(0)
 }
 expect(original[0]).toBeGreaterThan(original[1]);
 expect(original[1]).toBeGreaterThan(original[2]);
 expect(original[2]).toBeGreaterThan(0)
});

test('near and fitted wide maps follow tilted planes at every budget and sample count',()=>{
 for(const size of [1024,1536,2048])for(const wide of [false,true])for(const winter of [false,true]){
  for(const n of [[.08,1,-.04],[0,0,1]])for(const taps of [2,5,16]){
   const result=measure(size,wide,winter,new Vector3(...n).normalize(),taps);
   expect(result.error).toBeLessThan(1e-10);
   expect(result.acne).toBe(0);
   expect(result.leaks).toBe(0)
  }
 }
});
