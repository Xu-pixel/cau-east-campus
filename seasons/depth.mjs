import {PerspectiveCamera, WebGPUCoordinateSystem, GreaterEqualDepth} from 'three/webgpu';

// A 4.5 mm pane-to-frame gap at 150 m is smaller than one forward-Z step
// with the walking camera. Map near to 1 and far to 0 on float depth targets.
export class CampusCamera extends PerspectiveCamera {
 get reversedDepth(){return true}
 constructor(...args){
  super(...args);
  this.coordinateSystem=WebGPUCoordinateSystem;
  this.updateProjectionMatrix()
 }
}

export function reverseDepth(material){
 material.depthFunc=GreaterEqualDepth;
 if(material.polygonOffset){
  material.polygonOffsetFactor=-material.polygonOffsetFactor;
  material.polygonOffsetUnits=-material.polygonOffsetUnits
 }
}

// In Three r180 the WebGPU automatic clear reads clearDepthValue, whereas
// Background sets depthClearValue. Use the explicit clear path for these
// passes only. The orthographic sun maps keep conventional depth.
export function drawPerspective(renderer,target,scene,camera){
 const clear=renderer.getClearDepth(),auto=renderer.autoClearDepth;
 renderer.setRenderTarget(target);
 try{
  renderer.setClearDepth(0);
  renderer.autoClearDepth=false;
  renderer.clear(false,true,false);
  renderer.render(scene,camera)
 }finally{
  renderer.autoClearDepth=auto;
  renderer.setClearDepth(clear)
 }
}
