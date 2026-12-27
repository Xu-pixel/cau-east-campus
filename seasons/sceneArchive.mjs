// Worker-only OPFS archive. Each record is independently compressed and
// bounded. No user content or camera/route history enters this file.
const encoder=new TextEncoder(),decoder=new TextDecoder('utf-8',{fatal:true});
const MB=1024*1024,limit=224*MB,maxRecord=80*MB,maxTotal=584*MB;
const types=[Uint8Array,Int8Array,Uint16Array,Int16Array,Uint32Array,Int32Array,Float32Array,Float64Array,Uint8ClampedArray];
function requireValue(ok){if(!ok)throw Error('校园预存不完整')}
export function archiveKey(worker,{gpu,wood,mobile}){
 // A production worker's content URL includes the hashed geometry-builder
 // import. A material change can affect vertex displacement as well.
 let fingerprint=0;
 if(gpu&&wood)for(const b of wood.data)fingerprint=(Math.imul(fingerprint,31)+b)>>>0;
 return ['CAU2',worker,gpu?'gpu':'gl',mobile?'mobile':'full',wood?.width||0,fingerprint].join('|')
}
// Separate byte planes and store differences along each vertex lane. Runs
// of identical normals and adjacent indices compress much better than raw
// interleaved vertices. This is reversible even for floating point bit patterns.
function strideFor(name,v){
 if(v.byteLength<1024)return 1;
 if(name==='position'&&v.byteLength%12===0)return 12;
 if((name==='normal'||name==='color'||name==='uv')&&v.byteLength%4===0)return 4;
 return v.BYTES_PER_ELEMENT
}
function encodePlanes(dst,at,part,stride){
 if(stride===1){dst.set(part,at);return}
 for(let j=0;j<stride;j++){
  let previous=0;
  for(let k=j;k<part.length;k+=stride){
   const v=part[k];dst[at++]=v-previous;previous=v
  }
 }
}
function decodePlanes(src,at,size,stride){
 const out=new Uint8Array(size);
 if(stride===1){out.set(src.subarray(at,at+size));return out.buffer}
 for(let j=0;j<stride;j++){
  let previous=0;
  for(let k=j;k<size;k+=stride){
   previous+=src[at++];out[k]=previous
  }
 }
 return out.buffer
}
export function packRecord(object){
 const parts=[];
 let total=0;
 const meta=encoder.encode(JSON.stringify(object,(name,v)=>{
  if(ArrayBuffer.isView(v)){
   const id=types.indexOf(v.constructor);requireValue(id>=0);
   const stride=strideFor(name,v);
   parts.push([new Uint8Array(v.buffer,v.byteOffset,v.byteLength),stride]);
   total+=v.byteLength;
   return {$typed:[id,v.byteLength,stride]}
  }
  if(v instanceof Map)return {$entries:[...v]};
  if(typeof v==='number'&&!Number.isFinite(v))return {$number:String(v)};
  return v
 }));
 const size=4+meta.length+total;
 requireValue(size<=maxRecord);
 const raw=new Uint8Array(size);
 new DataView(raw.buffer).setUint32(0,meta.length,true);
 raw.set(meta,4);
 let start=meta.length+4;
 for(const [part,stride] of parts){encodePlanes(raw,start,part,stride);start+=part.length}
 return raw
}
export function unpackRecord(raw){
 const len=new DataView(raw.buffer,raw.byteOffset,raw.byteLength).getUint32(0,true);
 let at=4+len;
 requireValue(len>0&&at<=raw.length&&raw.length<=maxRecord);
 const value=JSON.parse(decoder.decode(raw.subarray(4,at)),(k,v)=>{
  requireValue(k!=='__proto__');
  if(!v||typeof v!=='object')return v;
  if(Object.hasOwn(v,'$typed')){
   const [type,n,stride]=v.$typed,Type=types[type];
   requireValue(Number.isInteger(type)&&Type&&Number.isInteger(n)&&n>=0&&n%Type.BYTES_PER_ELEMENT===0&&at+n<=raw.length);
   requireValue([1,2,4,8,12].includes(stride)&&n%stride===0);
   const out=new Type(decodePlanes(raw,at,n,stride));
   at+=n;return out
  }
  if(Object.hasOwn(v,'$entries'))return new Map(v.$entries);
  if(Object.hasOwn(v,'$number'))return Number(v.$number);
  return v
 });
 requireValue(at===raw.length);
 return value
}
async function compress(object){
 const raw=packRecord(object);
 const stream=new Blob([raw]).stream().pipeThrough(new CompressionStream('gzip'));
 return {zip:new Uint8Array(await new Response(stream).arrayBuffer()),length:raw.length}
}
async function expand(file,[start,bytes,expected]){
 const stream=file.slice(start,start+bytes).stream().pipeThrough(new DecompressionStream('gzip'));
 const raw=new Uint8Array(expected);
 let at=0;
 const reader=stream.getReader();
 try{
  while(true){
   const {done,value}=await reader.read();
   if(done)break;
   if(at+value.length>expected){await reader.cancel();throw Error('预存数据过长')}
   raw.set(value,at);at+=value.length
  }
 }finally{reader.releaseLock()}
 requireValue(at===expected);
 return unpackRecord(raw)
}
export async function writeArchive(output,key,produce,progress=()=>{}){
 // The OPFS writer publishes the temporary file only on close. Cancelling
 // this separate worker cannot replace a previous complete archive.
 let batch=[],weight=0,queued=[],size=0,expanded=0;
 const table=[];
 function flush(){
  if(batch.length)queued.push(batch);
  batch=[];weight=0
 }
 function emit(m){
  batch.push(m);
  weight+=m.position.byteLength+m.normal.byteLength+m.color.byteLength+m.uv.byteLength;
  for(const cell of m.cells)weight+=cell.index.byteLength;
  if(weight>=4*MB||batch.length>=32)flush()
 }
 async function drain(){
  while(queued.length){
   const chunks=await Promise.all(queued.splice(0,2).map(compress));
   for(const {zip,length} of chunks){
    expanded+=length;
    if(size+zip.length>limit||expanded>maxTotal)throw Error('场景超过预存上限');
    table.push([size,zip.length,length]);
    await output.write(zip);size+=zip.length
   }
   progress(size)
  }
 }
 try{
  const {planting,shoots,...result}=await produce(emit,drain);
  // Canopy branches and the two planting grids are tens of MiB each.
  // Compress them separately instead of a single large allocation.
  flush();queued.push({planting},{shoots},result);await drain();
  const meta=encoder.encode(JSON.stringify({key,table}));
  const footer=new Uint8Array(8),view=new DataView(footer.buffer);
  view.setUint32(0,meta.length,true);view.setUint32(4,0x31554143,true);
  size+=meta.length+8;
  requireValue(size<=limit&&meta.length<65536&&table.length>3&&table.length<=512);
  await output.write(meta);await output.write(footer);await output.close();
  return {bytes:size,records:table.length}
 }catch(error){
  try{await output.abort()}catch{}
  throw error
 }
}
export async function readArchive(file,key,advance=()=>{}){
 requireValue(file.size>8&&file.size<=limit);
 const footer=new DataView(await file.slice(-8).arrayBuffer()),len=footer.getUint32(0,true);
 requireValue(footer.getUint32(4,true)===0x31554143&&len>0&&len<=65536&&len+8<file.size);
 const {key:stored,table}=JSON.parse(await file.slice(-8-len,-8).text());
 requireValue(stored===key&&Array.isArray(table)&&table.length>3&&table.length<=512);
 let size=0,raw=0;
 for(const [start,bytes,expected] of table){
  requireValue(size===start&&Number.isInteger(bytes)&&bytes>0&&Number.isInteger(expected)&&expected>4&&expected<=maxRecord);
  size+=bytes;raw+=expected;
  requireValue(raw<=maxTotal&&size<=limit)
 }
 requireValue(size+len+8===file.size);
 // Validate the complete snapshot before publishing the first mesh. A bad
 // tail record must never force two copies of an avenue into the live scene.
 const all=new Array(table.length);
 let next=0,loaded=0;
 async function reader(){
  while(next<table.length){
   const i=next++;
   try{all[i]=await expand(file,table[i])}
   catch(error){next=table.length;throw error}
   loaded+=table[i][2];advance(loaded/raw)
  }
 }
 await Promise.all([reader(),reader(),reader()]);
 const result=Object.assign(all.pop(),all.pop(),all.pop());
 // The worker transfers these buffers after it has streamed the meshes.
 // Reject incomplete grids here, while a clean rebuild is still possible.
 const view=ArrayBuffer.isView;
 const grid=g=>g?.offsets instanceof Map&&view(g.indices)&&view(g.planes);
 requireValue(result?.shoots instanceof Map&&grid(result.data?.surface)&&view(result.wear)&&view(result.surface?.data));
 if(result.planting)requireValue(grid(result.planting.cells)&&grid(result.planting.backdrop));
 for(const row of result.shoots.values())requireValue(view(row));
 for(const batch of all){
  requireValue(Array.isArray(batch)&&batch.length&&batch.length<=32);
  for(const m of batch)requireValue(m?.position?.length&&view(m.position)&&view(m.normal)&&view(m.color)&&
   view(m.uv)&&Array.isArray(m.cells)&&m.cells.every(c=>view(c?.index)))
 }
 return {batches:all,result,bytes:file.size}
}
