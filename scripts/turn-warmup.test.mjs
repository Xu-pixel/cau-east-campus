import {test,expect} from 'bun:test';
import * as T from 'three/webgpu';
import {viewFilter} from '../grade/visibility.mjs';
import {CampusCamera} from '../seasons/depth.mjs';
import {turnWarmup} from '../seasons/turnWarmup.mjs';

function fixture(count=1){
 const scene=new T.Scene(),cam=new CampusCamera(55,1.8,.064,500),mirror=cam.clone();
 const original=new T.MeshBasicMaterial(),reflected=new T.MeshBasicMaterial();
 for(let i=0;i<count;i++){
  const mesh=new T.Mesh(new T.BoxGeometry(),original);
  mesh.visible=false;
  mesh.geometry.setDrawRange(3,12);
  scene.add(mesh)
 }
 const children=scene.children,draws=[],disposed=[],surfaces={value:{}};
 const screen={},previous=()=>{};
 let target=screen,draw=previous;
 const renderer={
  getRenderTarget:()=>target,setRenderTarget:t=>{target=t},
  getRenderObjectFunction:()=>draw,setRenderObjectFunction:fn=>{draw=fn},
  render(s,camera){
   expect(s).toBe(scene);
   expect(target).not.toBe(screen);
   expect(s.children.length).toBeLessThanOrEqual(48);
   for(const mesh of s.children)draw(mesh,s,camera)
  },
  renderObject(mesh,s,camera){
   expect(mesh.geometry.drawRange).toEqual({start:3,count:12});
   expect(mesh.geometry.isInstancedBufferGeometry?mesh.geometry.instanceCount:mesh.count).toBe(0);
   expect(mesh.material).toBe(camera===cam?original:reflected);
   expect(target.samples).toBe(camera===cam?4:0);
   draws.push([mesh,camera])
  }
 };
 const state={T,renderer,scene,cam,mirror,reflected,samples:4,surfaces,
  makeTarget:samples=>({samples,dispose:()=>disposed.push(samples)}),
  surfacesInView:()=>({wet:true,planeY:.035,wallHit:{axis:'z',at:-45,side:1}}),
  reflectCamera:()=>{},
  visibility:{select:(view,eye,fast,pass,clip,visit)=>children.forEach(visit)}
 };
 const task=turnWarmup(state);
 function restored(){
  expect(scene.children).toBe(children);
  expect(target).toBe(screen);
  expect(draw).toBe(previous);
  for(const mesh of children){
   expect(mesh.material).toBe(original);
   expect(mesh.visible).toBe(false);
   expect(mesh.frustumCulled).toBe(true);
   expect(mesh.count).toBe(1);
   expect(mesh.geometry.drawRange).toEqual({start:3,count:12})
  }
 }
 return {task,draws,restored,disposed,state}
}

test('turn warm-up yields to input and busy frames, then visits each mesh once per camera',()=>{
 const {task,draws,restored,disposed,state}=fixture(65);
 const t=performance.now()+100;
 expect(task(t,true)).toBe(true);
 expect(task(t+110,false)).toBe(true);
 expect(draws.length).toBe(0);
 let n=0;
 while(task(t+200+n*16,false)){
  restored();
  expect(++n).toBeLessThan(160)
 }
 expect(draws.length).toBe(130);
 for(const camera of [state.cam,state.mirror]){
  expect(new Set(draws.filter(([,c])=>camera===c).map(([mesh])=>mesh)).size).toBe(65)
 }
 expect(disposed.sort()).toEqual([0,4]);
 restored()
});

test('an instanced geometry skips encoding and retains its own live count',()=>{
 const {task,draws,state,restored}=fixture();
 const mesh=state.scene.children[0],g=new T.InstancedBufferGeometry();
 g.instanceCount=79;g.setDrawRange(3,12);mesh.geometry=g;
 const t=performance.now()+100;
 let n=0;
 while(task(t+16*n,false)){
  expect(g.instanceCount).toBe(79);expect(++n).toBeLessThan(30)
 }
 expect(draws).toHaveLength(2);expect(g.instanceCount).toBe(79);
 restored()
});

test('refreshes the starter bindings after the HD atlas arrives, then stops',()=>{
 const {task,draws,state,restored}=fixture();
 for(let i=0;i<5;i++)expect(task(performance.now()-15,false,true)).toBe(true);
 expect(draws).toHaveLength(0);
 const t=performance.now()+100;
 for(let i=0;i<30;i++)expect(task(t+i*16,false,true)).toBe(true);
 expect(draws.length).toBe(2);
 state.surfaces.value={};
 let n=0;
 while(task(t+500+n*16,false))expect(++n).toBeLessThan(25);
 expect(draws.length).toBe(4);
 restored()
});

test('a failed background draw releases temporary targets and restores the live scene',()=>{
 const {task,restored,disposed,state}=fixture();
 const failure=new Error('simulated draw failure');
 state.renderer.renderObject=()=>{throw failure};
 const warn=console.warn;
 const messages=[];
 try{
  console.warn=(label,error)=>messages.push(error);
  const t=performance.now()+10;
  let n=0;
  while(task(t+16*n,false,true))expect(++n).toBeLessThan(8)
 }finally{console.warn=warn}
 expect(messages).toEqual([failure]);
 expect(disposed).toEqual([4]);
 restored()
});

test('scouting an alternate direction preserves live visibility and draw ranges',()=>{
 const {state:{scene,cam},restored}=fixture();
 const mesh=scene.children[0];
 mesh.userData={active:true,box:new T.Box3(new T.Vector3(-1,-1,-10),new T.Vector3(1,1,-8)),lod:6,far:3};
 const hits=[];
 viewFilter([mesh]).select(cam,cam.position,true,0,null,m=>hits.push(m));
 expect(hits[0]).toBe(mesh);
 restored()
});
