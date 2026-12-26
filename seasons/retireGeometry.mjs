// A geometry worker transfers each packed view exactly once. The campus
// uses one shared BufferAttribute for its cells. Do not detach subarrays,
// CPU builder data, replacement indices or anything owned by the renderer.
const transferred=new WeakSet();
export function ownMobileMesh(mesh){
 function track(array){
  if(array.byteOffset===0&&array.byteLength===array.buffer.byteLength&&typeof array.buffer.transfer==='function')
   transferred.add(array)
 }
 track(mesh.position);track(mesh.normal);track(mesh.color);track(mesh.uv);
 for(const cell of mesh.cells)track(cell.index)
}

// One copy of an immutable campus buffer is enough after its first upload.
// CPU queries (roof clearance, soil, lamps and visibility boxes) MUST be built
// first. A lost device is restored by rebuilding the scene from its source.
// Keep BufferAttribute, count, version, numeric type and stride: Three uses
// them when binding the same buffer for a new material or a shadow pass.
export function retireGeometry(engine,view){
 const {scene,renderer,T}=engine,backend=renderer?.backend,gl=!!engine.gl;
 const sizes=new WeakMap(),waiting=[],empty=new Map();
 let bytes=0,total=0,remaining=0,cursor=0,last=-1;
 function release(a){
  const array=a.array;
  if(!array.byteLength)return;
  const Type=array.constructor;
  if(!empty.has(Type))empty.set(Type,new Type(0));
  // Count the original allocation. WebGPU may widen Uint16 indices during upload.
  bytes+=sizes.get(a);remaining--;
  a.array=empty.get(Type);
  if(transferred.delete(array)){
   try{array.buffer.transfer(0)}catch{/* The empty attribute still lets the GC release its former storage. */}
  }
 }
 function track(a){
  if(!a||!a.isBufferAttribute||a.isInterleavedBufferAttribute||a.isInstancedBufferAttribute||
    a.usage!==T.StaticDrawUsage||!a.array?.byteLength||sizes.has(a))return;
  sizes.set(a,a.array.byteLength);total+=a.array.byteLength;remaining++;
  if(gl){
   // WebGLAttributes calls this after bufferData, before the first draw.
   const previous=a.onUploadCallback;
   a.onUpload(function(){
    this.onUploadCallback=previous;
    previous.call(this);
    release(this)
   })
  }else if(backend?.has&&backend.get)waiting.push(a)
 }
 for(const mesh of scene.children){
  const g=mesh.userData?.full;
  if(!g||mesh.userData.zone==null||!g.boundingBox||!g.boundingSphere)continue;
  track(g.index);
  for(const attr of Object.values(g.attributes))track(attr)
 }
 function sweep(limit=192){
  // r180 WebGPUAttributeUtils uploads on demand, without onUploadCallback.
  // Retain all cold cells and any buffer whose residency cannot be verified.
  let budget=Math.min(limit,waiting.length);
  while(budget-->0&&waiting.length){
   if(cursor>=waiting.length)cursor=0;
   const a=waiting[cursor];
   if(backend.has(a)&&backend.get(a)?.buffer?.size>=a.array.byteLength){
    release(a);
    waiting[cursor]=waiting[waiting.length-1];waiting.pop()
   }else cursor++
  }
  const mib=Math.floor(bytes/1048576);
  if(view&&mib!==last){last=mib;view.dataset.geometryReleased=String(mib)}
 }
 return {sweep,get released(){return bytes},get total(){return total},get pending(){return remaining}}
}
