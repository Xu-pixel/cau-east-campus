import {expect,test} from 'bun:test';
import {BoxGeometry,Mesh,MeshBasicMaterial,PerspectiveCamera,PlaneGeometry,Scene} from 'three/webgpu';
import {compileCampus} from '../seasons/compileCampus.mjs';

function setup(){
 const scene=new Scene(),cam=new PerspectiveCamera(),mirror=cam.clone();
 const material=new MeshBasicMaterial(),reflected=new MeshBasicMaterial();
 const large=new Mesh(new BoxGeometry(1,1,1,8,8,8),material);
 const small=new Mesh(new BoxGeometry(),material);
 const leaves=new Mesh(new BoxGeometry(),new MeshBasicMaterial());
 const signs=new Mesh(new PlaneGeometry(),new MeshBasicMaterial());
 const dome=new Mesh(new BoxGeometry(),new MeshBasicMaterial());
 const parts=[large,small,leaves];
 for(const part of parts){
  part.visible=false;
  part.geometry.setDrawRange(3,6)
 }
 scene.add(...parts,signs,dome);
 const targets={target:{samples:4},liquid:{samples:0}};
 const previous={screen:true},requests=[];
 let current=previous;
 const renderer={
  getRenderTarget:()=>current,setRenderTarget:t=>{current=t},
  compileAsync(object,camera,world){
   return new Promise((resolve,reject)=>requests.push({object,camera,world,target:current,resolve,reject}))
  }
 };
 function restored(){
  expect(current).toBe(previous);
  expect(scene.children).toEqual([...parts,signs,dome]);
  for(const m of parts){
   expect(m.parent).toBe(scene);
   expect(m.visible).toBe(false);
   expect(m.frustumCulled).toBe(true);
   expect(m.geometry.drawRange).toEqual({start:3,count:6})
  }
  expect(large.material).toBe(material);
  expect(small.material).toBe(material)
 }
 return {state:{scene,cam,mirror,parts,signs,dome,renderer,reflected,...targets},requests,restored}
}

test('compile one example per material and submit both targets before awaiting either',async()=>{
 const {state,requests,restored}=setup();
 let done=false;
 const pending=compileCampus(state).then(()=>{done=true});
 expect(requests.length).toBe(2);
 const [main,bounce]=requests;
 expect(main.target).toBe(state.target);
 expect(main.camera).toBe(state.cam);
 expect(main.world).toBe(state.scene);
 expect(main.object.children.length).toBe(4);
 const sources=[state.parts[1],state.parts[2],state.signs,state.dome];
 main.object.children.forEach((obj,i)=>{
  expect(obj).not.toBe(sources[i]);
  expect(obj.geometry).toBe(sources[i].geometry);
  expect(obj.material).toBe(sources[i].material);
  expect(obj.frustumCulled).toBe(false)
 });
 expect(bounce.camera).toBe(state.mirror);
 expect(bounce.target).toBe(state.liquid);
 expect(bounce.object.material).toBe(state.reflected);
 expect(bounce.object.geometry).toBe(state.parts[1].geometry);
 restored();
 main.resolve();
 await Bun.sleep(1);
 expect(done).toBe(false);
 bounce.resolve();
 await pending;
 expect(done).toBe(true);
 restored()
});

test('early material pass omits signs and restores the same live target',async()=>{
 const {state,requests,restored}=setup();
 const pending=compileCampus({...state,signs:null});
 expect(requests.length).toBe(2);
 const children=requests[0].object.children;
 expect(children.length).toBe(3);
 expect(children.at(-1).material).toBe(state.dome.material);
 for(const request of requests)request.resolve();
 await pending;restored()
});

test('restore the live target even if compilation fails before returning a promise',async()=>{
 const {state,restored}=setup();
 state.renderer.compileAsync=()=>{throw Error('bad pipeline')};
 await expect(compileCampus(state)).rejects.toThrow('bad pipeline');
 restored()
});

test('a rejected pipeline fails startup without drawing or changing campus objects',async()=>{
 const {state,requests,restored}=setup();
 const pending=compileCampus(state);
 requests[0].resolve();
 requests[1].reject(Error('device lost'));
 await expect(pending).rejects.toThrow('device lost');
 restored()
});

test('a stalled driver returns control to the retry and WebGL UI',async()=>{
 const {state,requests,restored}=setup();
 const pending=compileCampus(state,5);
 requests[0].resolve();
 await expect(pending).rejects.toThrow('WebGL');
 requests[1].resolve();
 restored()
});
