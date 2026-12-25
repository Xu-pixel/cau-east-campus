import {test} from 'bun:test';
import assert from 'node:assert/strict';
import {graphicsOptions,qualityPlan,qualityChoices,detectDevice,recommendDevice,suggestMap} from '../seasons/qualityPlan.mjs';
import {resolutionPlan} from '../seasons/resolution.mjs';

test('a direct lightweight map stays available in memory-limited and in-app browsers',()=>{
 assert(suggestMap(4));assert(!suggestMap(8));assert(!suggestMap(undefined));
 assert(suggestMap(8,'Mobile MicroMessenger/8.0'));
 assert(suggestMap(undefined,'Mobile QQ/9.1'));
 assert(!suggestMap(8,'Chrome/157 Edg/157'))
});

test('a clean launch and invalid saved fields keep conservative defaults',()=>{
 assert.deepEqual(graphicsOptions(),{quality:'auto',ground:'auto'});
 assert.deepEqual(graphicsOptions({quality:'oops',ground:'__proto__',role:'fresh'}),graphicsOptions());
 assert.deepEqual(graphicsOptions({quality:'eco',ground:'dense',role:'fresh'}),{quality:'eco',ground:'dense'});
 assert.deepEqual(qualityChoices.map(x=>x.id),['auto','eco','smooth','high','fine']);
 const desktop=qualityPlan({device:'desktop'}),mobile=qualityPlan({touch:true}),gl=qualityPlan({webgl:true});
 assert.equal(desktop.level.id,'high');
 assert.equal(desktop.level.preset,'auto');
 assert.equal(desktop.ground,2);
 for(const plan of [mobile,gl,qualityPlan({device:'mobile'}),qualityPlan({device:'laptop'})]){
  assert.equal(plan.level.preset,'smooth');assert.equal(plan.ground,1);
  for(let i=0;i<90;i++)assert.equal(plan.sample(120,i*1000),false)
 }
});

test('recommendations stay optional and do not treat the 8 GB reporting cap as low memory',()=>{
 assert.equal(recommendDevice(), 'desktop');
 assert.equal(recommendDevice({memory:8,threads:12}),'desktop');
 assert.equal(recommendDevice({memory:8,threads:4}),'laptop');
 assert.equal(recommendDevice({memory:4,threads:12}),'laptop');
 assert.equal(recommendDevice({memory:8,threads:12,touch:true}),'mobile');
 const overridden=qualityPlan({device:'laptop',webgl:true,options:{quality:'fine'}});
 assert.equal(overridden.level.id,'fine');
 overridden.select(null,true);
 assert.equal(overridden.level.id,'smooth')
});

test('two slow windows lower quality, a pause or stray missed frame does not',()=>{
 const plan=qualityPlan();
 assert.equal(plan.sample(20,1000),false);
 plan.reset();
 for(const [i,v] of [20,48,35,NaN,22,52,33].entries())assert.equal(plan.sample(v,2000+i*1000),false);
 assert.equal(plan.sample(30,9000),true);
 assert.equal(plan.level.id,'smooth');
 assert.equal(plan.ground,1);
 for(let i=0;i<4;i++)assert.equal(plan.sample(30,10000+i*1000),false);
 assert.equal(plan.sample(20,14000),false);
 assert.equal(plan.sample(18,15000),true);
 assert.equal(plan.level.id,'eco');
 for(let i=0;i<10;i++)assert.equal(plan.sample(12,16000+i*1000),false);
 assert.deepEqual(plan.settings,graphicsOptions());
 assert.deepEqual(resolutionPlan(1920,1080,2,plan.level.preset,8192).output,{width:1131,height:636});
});

test('restore only with sustained headroom, hold a lower ceiling on phones and WebGL',()=>{
 const p=qualityPlan();
 p.sample(28,1000);p.sample(30,2000);
 for(let i=3;i<19;i++)assert.equal(p.sample(88,i*1000),false);
 assert.equal(p.sample(60,19000),true);
 assert.equal(p.level.id,'high');
 for(let i=20;i<90;i++)assert.equal(p.sample(85,i*1000),false);
 const mobile=qualityPlan({touch:true});
 mobile.sample(24,1000);mobile.sample(24,2000);
 for(let i=3;i<60;i++)mobile.sample(60,i*1000);
 assert.equal(mobile.level.id,'smooth')
});

test('manual tiers stay fixed, density overrides never reset the scene budget',()=>{
 const plan=qualityPlan();
 plan.sample(28,1000);plan.sample(30,2000);
 for(const [id,count] of [['off',0],['light',1],['natural',2],['dense',3],['auto',1]]){
  plan.select({quality:'auto',ground:id});
  assert.equal(plan.ground,count);assert.equal(plan.level.id,'smooth')
 }
 plan.select(undefined,true);assert.equal(plan.ground,2);
 for(const [level,density] of [['eco',1],['smooth',1],['high',2],['fine',3]]){
  plan.select({quality:level,ground:'auto'});
  assert.equal(plan.ground,density);
  for(let i=0;i<25;i++)assert.equal(plan.sample(i<7?12:60,5000+i*1000),false);
  assert.equal(plan.level.id,level)
 }
 plan.select({quality:'high',ground:'off'});
 assert.equal(plan.level.preset,'auto');assert.equal(plan.ground,0)
})

test('automatic budgets respect device limits without changing renderer selection',async()=>{
 let probes=0;
 const gpu={requestAdapter:async()=>{probes++;return {info:{vendor:'intel'}}}};
 assert.equal(await detectDevice(gpu,{touch:true}),'mobile');
 assert.equal(await detectDevice(gpu,{memory:4}),'laptop');
 assert.equal(probes,0);
 assert.equal(await detectDevice(gpu,{threads:12}),'laptop');
 assert.equal(probes,1);
 assert.equal(await detectDevice({requestAdapter:async()=>({info:{vendor:'apple'}})},{}),'desktop');
 assert.equal(await detectDevice({requestAdapter:async()=>null},{}),'laptop');
 assert.equal(await detectDevice({requestAdapter:async()=>{throw Error()}},{}),'laptop');
 assert.equal(await detectDevice(null,{}),'laptop')
});
