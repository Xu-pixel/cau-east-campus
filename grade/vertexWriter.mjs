// Pack vertices directly into the formats consumed by fitMesh and lift.
// Only exact-sized slices leave this writer. A worker can transfer those
// buffers without detaching any scratch space used for the following mesh.
export function vertexWriter(capacity=2048){
 let size=0;
 let P=new Float32Array(3*capacity),N=new Int8Array(3*capacity);
 let C=new Uint8Array(4*capacity),UV=new Uint8Array(2*capacity);
 function grow(a){
  const b=new a.constructor(a.length*2);
  b.set(a);return b
 }
 function vertex(p,n,c,k,u=0,v=0,scale=127){
  if(size===capacity){
   P=grow(P);N=grow(N);C=grow(C);UV=grow(UV);capacity*=2
  }
  const i=size++,j=i*3;
  P[j]=p[0];P[j+1]=p[1];P[j+2]=p[2];
  N[j]=Math.round(n[0]*scale);N[j+1]=Math.round(n[1]*scale);N[j+2]=Math.round(n[2]*scale);
  C[4*i]=c>>16;C[4*i+1]=c>>8;C[4*i+2]=c;C[4*i+3]=k;
  UV[2*i]=u;UV[2*i+1]=v;
  return i
 }
 function copyVertex(i,c,k,n){
  const a=i*3;
  const normal=n||[N[a]/127,N[a+1]/127,N[a+2]/127];
  // Sawn end caps no longer follow the sleeve's longitudinal bark UV.
  return vertex([P[a],P[a+1],P[a+2]],normal,c,k,n?0:UV[2*i],n?0:UV[2*i+1])
 }
 // One-shot builders can give up their scratch storage immediately.
 // A reusable writer (the site) must continue to call take().
 function finish(){
  const n=size;size=0;
  const out={position:trim(P,n*3),normal:trim(N,n*3),color:trim(C,n*4),uv:trim(UV,n*2)};
  P=N=C=UV=null;
  return out
 }
 function trim(a,length){
  if(a.length===length)return a;
  if(typeof a.buffer.transfer==='function'){
   try{return new a.constructor(a.buffer.transfer(length*a.BYTES_PER_ELEMENT))}
   catch{/* A host may restrict transfers. Keep the exact-size copy path. */}
  }
  return a.slice(0,length)
 }
 function take(){
  const n=size;size=0;
  return {position:P.slice(0,n*3),normal:N.slice(0,n*3),color:C.slice(0,n*4),uv:UV.slice(0,n*2)}
 }
 return {vertex,copyVertex,take,finish,get size(){return size}}
}
