// Runs in the browser. Test the shipped PCF function independently of TAA,
// wind, exposure and the tonemapper, at 256 subpixel positions per texel.
export async function checkSunFilter(source){
 const adapter=await navigator.gpu.requestAdapter();
 const device=await adapter.requestDevice();
 try{
  const shader=source.slice(source.indexOf('fn filterSun('),source.indexOf('fn cineShadow('));
  const module=device.createShaderModule({code:`
   @group(0) @binding(0) var depth:texture_2d<f32>;
   @group(0) @binding(1) var s:sampler;
   @group(0) @binding(2) var<storage,read_write> result:array<f32>;
   ${shader}
   @compute @workgroup_size(64) fn probe(@builtin(global_invocation_id) id:vec3u){
    let lane=id.x/4096u;
    let x=f32(id.x%4096u)/256.+7.5;
    let y=4.5+8.*f32(lane);
    result[id.x]=filterSun(vec2f(x,y)/32.,.5,depth,21.113,s);
   }`});
  const pipeline=await device.createComputePipelineAsync({layout:'auto',compute:{module,entryPoint:'probe'}});
  // Four strips. Diagonal foliage, isolated contact, high blocker, open sky.
  const data=new Uint8Array(32*32*4);
  for(let i=0;i<1024;i++){
   const x=i%32,y=i>>5,strip=y>>3;
   const hit=strip===0?(17*x+11*y+3*x*y)%29<14:strip<3&&x<16;
   const gap=strip===1?.1:16;
   const z=Math.round((.5+(hit?-gap:45)/2400)*65025);
   data[i*4]=Math.floor(z/255);data[i*4+1]=z%255
  }
  const texture=device.createTexture({size:[32,32],format:'rgba8unorm',usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST});
  device.queue.writeTexture({texture},data,{bytesPerRow:128},[32,32]);
  const size=4*4096*4;
  const out=device.createBuffer({size,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_SRC});
  const read=device.createBuffer({size,usage:GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST});
  const group=device.createBindGroup({layout:pipeline.getBindGroupLayout(0),entries:[
   {binding:0,resource:texture.createView()},{binding:1,resource:device.createSampler()},{binding:2,resource:{buffer:out}}
  ]});
  const encoder=device.createCommandEncoder(),pass=encoder.beginComputePass();
  pass.setPipeline(pipeline);pass.setBindGroup(0,group);pass.dispatchWorkgroups(256);pass.end();
  encoder.copyBufferToBuffer(out,0,read,0,size);device.queue.submit([encoder.finish()]);
  await read.mapAsync(GPUMapMode.READ);
  const samples=new Float32Array(read.getMappedRange());
  const widths=[];
  let jump=0;
  for(let lane=0;lane<4;lane++){
   const row=samples.subarray(lane*4096,(lane+1)*4096);
   if(lane===3&&row.some(x=>Math.abs(1-x)>1e-5))throw Error('Unoccluded texels darkened');
   if((lane===1||lane===2)&&(row[0]>.00001||row.at(-1)<.99999))throw Error('Shadow endpoints lost');
   for(let j=1;j<row.length;j++)jump=Math.max(jump,Math.abs(row[j]-row[j-1]));
   widths.push(row.filter(x=>x>.05&&x<.95).length/256)
  }
  if(!(jump<.01&&widths[0]>0&&widths[1]>0&&widths[2]>widths[1]))throw Error('Discontinuous or flat solar filter');
  return {jump,contact:widths[1],canopy:widths[2]}
 }finally{device.destroy()}
}
