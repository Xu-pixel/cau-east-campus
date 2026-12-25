import {test} from 'bun:test';
import assert from 'node:assert/strict';
import {Box3,Vector3,OrthographicCamera,WebGPUCoordinateSystem} from 'three';
import {metric} from '../grade/survey.mjs';
import {waterReceivers,pavingY,channelY} from '../seasons/reflectionZones.mjs';
import {releaseLayout} from './release-layout.mjs';
import {skyRig} from '../seasons/daylight.mjs';
import {lightSlots} from '../seasons/lightSlots.mjs';
import {placeShadow,shadowReceivers} from '../seasons/shadowGrid.mjs';

test('gates, walls, streets and lamps fit the light projection at all baked times',()=>{
 const {layout:{pins,buildings,ways},info}=releaseLayout;
 const hull=shadowReceivers(releaseLayout);
 assert(hull.length>2);
 const samples=[];
 for(const [name,x,z,u,v] of pins)samples.push([name,x,z],[name,u,v]);
 for(const [x,z,r,b] of buildings)samples.push(['wall',x,z],['wall',r,b],['wall',r,z],['wall',x,b]);
 for(const {points,width} of ways)for(const [x,z] of points){
  const d=width*.5;
  samples.push(['street',x-d,z-d],['street',x+d,z+d],['street',x+d,z-d],['street',x-d,z+d])
 }
 for(const [x,,z] of info)samples.push(['lamp',x,z]);
 const point=new Vector3(),center=new Vector3(-89,8,-38),sun=new Vector3();
 for(const backend of ['webgpu','webgl']){
  const gpu=backend==='webgpu',span=gpu?976:658;
  const cam=new OrthographicCamera(-span/2,span/2,span/2,-span/2,1,gpu?2200:2049);
  if(gpu){cam.coordinateSystem=WebGPUCoordinateSystem;cam.up.set(0,.642788,-.766044)}
  const directions=gpu?lightSlots.map(slot=>skyRig(...slot).dir):
   [[-1,.063,.195],[-1,.029,.13],[-.96,.483,.123],[-1,.05,.16],[-.49,.525,.87],[.57,.85,.68]];
  for(const direction of directions){
   sun.set(...direction).normalize();
   placeShadow(cam,sun,center,1024,span,2048,hull);
   assert(cam.right-cam.left>=span-.01);
   for(const [name,a,b] of samples){
    for(const h of [-16,56]){
     point.set(a,h,b).project(cam);
     assert(Math.max(Math.abs(point.x),Math.abs(point.y))<.98&&point.z>=(gpu?0:-1)&&point.z<1,backend+' '+name)
    }
   }
  }
 }
},20000);

test('both reflection passes use the surveyed channel, not the raw block',()=>{
 const {channel,ground}=waterReceivers(Box3,Vector3);
 for(const x of [30.4-15.55/2,30.4+15.55/2])for(const z of [23.5-2.32/2,23.5+2.32/2]){
  const [a,b]=metric([x,z]);
  assert(channel.containsPoint(new Vector3(a,channelY,b)))
 }
 assert(!channel.containsPoint(new Vector3(30.4,channelY,23.5)));
 for(const [,x,z] of releaseLayout.layout.pins)
  assert(ground.containsPoint(new Vector3(x,pavingY,z)))
});

test('small changes in the near shadow pivot keep the same world texel',()=>{
 const camera=new OrthographicCamera(-121,121,121,-121,1,524);
 const sun=new Vector3(.57,.85,.68).normalize();
 const center=new Vector3();
 function texel(){
  placeShadow(camera,sun,center,245,242,2048);
  return new Vector3(0,0,0).project(camera).multiplyScalar(1024)
 }
 const a=texel();center.set(.002,0,.001);
 const b=texel();assert(Math.abs(a.x-b.x)+Math.abs(a.y-b.y)<1e-6);
 center.set(-212,0,-665);
 texel();
 const local=center.clone().project(camera);
 assert(Math.max(Math.abs(local.x),Math.abs(local.y))<1/1024)
});
