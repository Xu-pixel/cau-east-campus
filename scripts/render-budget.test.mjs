import {test,expect} from 'bun:test';
import {driverValid,privatePages,percentile,violations} from './render-budget.mjs';

const from={place:'1',mode:'3',slot:'170',detail:'ready',light:'ready',draw:'full',walking:false};
const to={...from,walking:true},turn={from,to,leftWalk:false,radians:2.64};
const report={turn,profile:'gpu',backend:'WebGPU',adapter:'NVIDIA Blackwell',platform:'win32',width:1920,height:1080,
 quality:'fine',device:'desktop',frames:120,samples:40,first3Dms:9000,frameP95ms:18,privateMiB:1950};

test('private bytes exclude mapped pages shared by Chromium, not just the JS heap',()=>{
 expect(privatePages('Shared_Clean:   412 kB\nPrivate_Clean: 20 kB\nPrivate_Dirty:    4191 kB\nPrivate_Hugetlb: 12 kB\n')).toBe(4223*1024);
 expect(()=>privatePages('Shared_Clean: 10 kB')).toThrow()
});
test('nearest-rank P95 and invalid intervals',()=>{
 expect(percentile(Array.from({length:100},(_,i)=>100-i),.95)).toBe(95);
 for(const data of [[],[1,0],[NaN]])expect(()=>percentile(data,.95)).toThrow()
});
test('absolute and relative budgets fail independently, missing telemetry cannot pass',()=>{
 expect(violations(report,report)).toEqual([]);
 for(const [key,n] of [['first3Dms',16000],['privateMiB',2560],['frameP95ms',33]]){
  const regression={...report,[key]:n};
  expect(violations(regression)).toEqual([]);
  expect(violations(regression,report).join()).toContain(key);
  expect(violations({...report,[key]:n*10}).join()).toContain(key);
  expect(violations({...report,[key]:undefined}).join()).toContain(key)
 }
 for(const q of [{backend:'WebGL 2'},{width:1280},{samples:0},{frames:0},{quality:'smooth'},{device:'mobile'}]){
  expect(violations({...report,...q}).length).toBeGreaterThan(0)
 }
 expect(violations(report,{...report,platform:'linux'}).length).toBeGreaterThan(0)
});
test('software gate compares sustained frame cost and checks absolute stalls separately',()=>{
 const sw={...report,profile:'software',platform:'linux',adapter:'SwiftShader',backend:'WebGL 2',
  frames:9,frameP50ms:10_000,frameMaxms:20_000,windowMs:100_000};
 expect(violations({...sw,frameMaxms:50_000},sw)).toEqual([]);
 const mesa={...sw,adapter:'ANGLE (Mesa, llvmpipe (LLVM 20, 256 bits), OpenGL 4.5)'};
 expect(violations(mesa,mesa)).toEqual([]);
 expect(violations(mesa,sw)).toContain('Different graphics adapters');
 expect(driverValid('software',mesa.adapter,'llvmpipe')).toBe(true);
 expect(driverValid('software',sw.adapter,'llvmpipe')).toBe(false);
 expect(driverValid('software',mesa.adapter,'swiftshader')).toBe(false);
 expect(driverValid('software','Intel Graphics','llvmpipe')).toBe(false);
 expect(driverValid('gl',mesa.adapter)).toBe(false);
 for(const change of [{frameMaxms:146_000},{frameP50ms:18_000},{adapter:'hardware'},
  {frameP50ms:0},{frames:8},{samples:NaN},{windowMs:0},{windowMs:175_000}]){
  expect(violations({...sw,...change},sw).length).toBeGreaterThan(0)
 }
});
test('stationary WebGL accumulation cannot substitute for the plaza turn in either build',()=>{
 const sw={...report,profile:'software',platform:'linux',adapter:'SwiftShader',backend:'WebGL 2',
  frames:9,frameP50ms:11000,frameMaxms:11000,windowMs:99000};
 expect(violations(sw,sw)).toEqual([]);
 for(const badTurn of [undefined,{...turn,from:to},{...turn,to:from},{...turn,leftWalk:true},
   ...[0,-2,NaN,undefined].map(radians=>({...turn,radians})),
   ...[{place:'5'},{mode:'2'},{slot:'169'},{slot:undefined},{detail:'loading'},{light:'failed'},{draw:'lite'}]
    .map(change=>({...turn,to:{...to,...change}}))]){
  const bad={...sw,turn:badTurn};
  expect(violations(bad,sw).join()).toContain('Candidate missing #1 right turn');
  expect(violations(sw,bad).join()).toContain('Baseline missing #1 right turn')
 }
 const other={...sw,turn:{...turn,from:{...from,slot:'12'},to:{...to,slot:'12'}}};
 expect(violations(sw,other).join()).toContain('Different light slots')
});
test('WebGPU has no WebGL draw flag and a full revolution keeps its accumulated heading',()=>{
 const gpuTurn={...turn,from:{...from,draw:undefined},to:{...to,draw:undefined},radians:2*Math.PI};
 expect(violations({...report,turn:gpuTurn})).toEqual([]);
 expect(violations({...report,turn:gpuTurn,profile:'gl',backend:'WebGL 2'}).join()).toContain('missing #1 right turn')
});
test('degrading the four slowest submissions cannot hide behind the median',()=>{
 const baseline={...report,profile:'software',adapter:'SwiftShader',backend:'WebGL 2',frames:9,
  frameP50ms:11535,frameMaxms:56127,windowMs:127113};
 const slower={...baseline,frameMaxms:90200,windowMs:398200};
 expect(violations(slower)).toEqual([]);
 expect(violations(slower,baseline).join()).toContain('windowMs')
});
test('unidentified hardware, software and masked drivers are not evidence of a hardware pass',()=>{
 for(const adapter of [undefined,'','WebGPU · TSL','WebGL 2','Software Rasterizer','NVIDIA (fallback)','llvmpipe','Microsoft Basic Render Driver']){
  expect(violations({...report,adapter}).join()).toContain('adapter')
 }
 for(const adapter of ['Apple M2','Intel Arc','AMD Radeon','NVIDIA GeForce RTX 4060']){
  expect(violations({...report,adapter})).toEqual([])
 }
});
