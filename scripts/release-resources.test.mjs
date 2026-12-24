import {test} from 'bun:test';
import assert from 'node:assert/strict';
import {bakeLamps,streetFixtures} from '../seasons/lampField.mjs';
import {lampLayout,meta,records} from '../seasons/lampLayout.mjs';
import {plazaSound} from '../grade/sound.mjs';

test('all eligible lamp shadows fit past 144, preserve survey order and reset cleanly',()=>{
 const map={image:{width:1024,height:1024,data:new Uint8Array(2*1024**2)}};
 const info=Array.from({length:145},(_,i)=>[i-50,5,10,.6+i/180]);
 const get=i=>map.image.data[2*i+1];
 const readX=()=>((get(records)*256+get(records+1))*256+get(records+2)-8388608)/lampLayout.coord;
 assert.equal(bakeLamps(map,{info:info.slice(0,144)},[]),144);
 assert.equal(readX(),-50);
 assert.equal(bakeLamps(map,{info},[]),145);
 assert.equal(readX(),-50);
 assert.equal(info[0][0],-50);
 assert.equal(streetFixtures({info}).length,145);
 assert.equal(bakeLamps(map,{info:[]},[]),0);
 assert.equal(get(meta+5)*256+get(meta+6),0);
 for(let i=0;i<meta;i++)if(get(i))throw Error('stale lamp index');
 assert.throws(()=>bakeLamps({image:{width:256}},{info},[]),/too small/)
});

test('one-shot nodes are released after the last component ends, persistent loops remain',async()=>{
 const old=Object.fromEntries(['document','AudioContext'].map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
 const hits=[],pans=[],param={setTargetAtTime(){},setValueAtTime(){},linearRampToValueAtTime(){},
  exponentialRampToValueAtTime(){},cancelScheduledValues(){}};
 function node(){
  return {gain:param,Q:{},frequency:{},pan:{},stops:0,connect(dest){this.dest=dest;return dest},
   disconnect(){this.stops++},start(){}}
 }
 try{
  globalThis.document={addEventListener(){}};
  globalThis.AudioContext=class {
   state='running';currentTime=0;sampleRate=1;
   createBuffer(){return {getChannelData:()=>[]}}
   createOscillator=node;createGain=node;createBiquadFilter=node;
   createBufferSource(){const v=node();hits.push(v);return v}
   createStereoPanner(){const pan=node();pans.push(pan);return pan}
   async resume(){}
  };
  const sound=plazaSound();
  await sound.toggle(false);
  const continuous=hits.splice(0);
  assert.equal(continuous.length,3);
  sound.step(1,1,false);sound.step(2,1,true);
  assert.equal(hits.length,6);
  for(const i of [1,5,0,3])hits[i].onended();
  assert.deepEqual(pans.map(v=>v.stops),[0,0]);
  hits[2].onended();
  assert.deepEqual(pans.map(v=>v.stops),[1,0]);
  hits[4].onended();
  assert.deepEqual(pans.map(v=>v.stops),[1,1]);
  for(const s of hits){
   assert.equal(s.onended,null);
   assert.deepEqual([s,s.dest,s.dest.dest].map(v=>v.stops),[1,1,1])
  }
  assert(continuous.every(v=>v.loop&&v.stops===0&&v.dest.stops===0))
 }finally{
  for(const [k,d] of Object.entries(old)){
   if(d)Object.defineProperty(globalThis,k,d);
   else delete globalThis[k]
  }
 }
});
