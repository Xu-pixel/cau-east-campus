import {test,expect} from 'bun:test';
import {planes,barkPlanes} from './tatami.mjs';
import {unpackAtlas,packChannel,barkParts} from '../seasons/material-codec.mjs';

const width=4,count=width**2;
function maps(){
 return {
  basecolor:Buffer.from(Array(count).fill([150,60,42]).flat()),
  normal:Buffer.from(Array(count).fill([128,122,255]).flat()),
  height:Buffer.alloc(2*count),
  roughness:Buffer.alloc(count,187),
  ao:Buffer.alloc(count,236)
 }
}
// The canvas returns RGBA data even for a monochrome JPEG.
function decode(src){
 const rgb=new Uint8Array(src.length*4),out=new Uint8Array(src.length);
 src.forEach((value,index)=>rgb[4*index]=value);
 unpackAtlas(out,rgb,width);
 return out
}

test('packed normals, pigments, roughness and all six AO maps round-trip',()=>{
 const occ=Buffer.alloc(4*count);
 for(let slot=0;slot<6;slot++){
  const input=maps();
  for(let i=0;i<count;i++)input.ao[i]=slot*30+i;
  const {out,color}=planes(input,slot,occ,width);
  const pixels=decode(out);
  expect([...pixels.slice(-4)]).toEqual([78,128,133,187]);
  if(slot<4)expect(color).toBeNull();
  else expect([...decode(color).slice(-4)]).toEqual([150,60,42,slot*30+15])
 }
 const packed=decode(occ);
 expect([...packed.slice(0,4)]).toEqual([0,30,60,90]);
 expect([...packed.slice(-4)]).toEqual([15,45,75,105])
});

test('height slope wraps at tile edges and does not alter roughness',()=>{
 const input=maps();
 input.height.writeUInt16LE(65535,2*(width-1));
 const data=decode(planes(input,2,Buffer.alloc(4*count),width).out);
 expect(data[1]).toBeGreaterThan(128);
 expect(data[4*(width-2)+1]).toBeLessThan(128);
 expect(data[3]).toBe(187)
});

test('a half-sized atlas is rejected before the texture can turn black',()=>{
 expect(()=>unpackAtlas(new Uint8Array(4*count),new Uint8Array(4*count),width)).toThrow('尺寸')
});

test('original three-JPEG channel order remains supported',()=>{
 const out=new Uint8Array(4);
 packChannel(out,[150,60,42,255],0);
 packChannel(out,[128,122,255,255],1);
 packChannel(out,[187,187,187,255],2);
 expect([...out]).toEqual([78,128,133,187])
});

test('bark preserves height, AO and base RGB separately and wraps both normal axes',()=>{
 const input=maps();
 input.height.writeUInt16LE(65535,2*(width-1));
 input.height.writeUInt16LE(65535,2*(count-width));
 const [relief,pigment]=barkPlanes(input,width).map(decode);
 expect([...pigment.slice(0,4)]).toEqual([150,60,42,236]);
 expect(relief[0]).toBe(0);
 expect(relief[1]).toBeGreaterThan(128);
 expect(relief[2]).toBeGreaterThan(133);
 expect(relief[3]).toBe(187);
 expect(relief[4*(width-1)]).toBe(255)
});

test('bark preview requires all eight layers and honours byte offsets',()=>{
 const data=Buffer.alloc(8*4+8);
 for(let i=0;i<8;i++){data.writeUInt32LE(1,4*i);data[32+i]=i}
 const view=Buffer.concat([Buffer.alloc(3),data]).subarray(3);
 expect(barkParts(view).map(a=>a[0])).toEqual([0,1,2,3,4,5,6,7]);
 expect(()=>barkParts(view.subarray(0,39))).toThrow('不完整');
 expect(()=>barkParts(Buffer.concat([view,Buffer.alloc(1)]))).toThrow('长度')
});
