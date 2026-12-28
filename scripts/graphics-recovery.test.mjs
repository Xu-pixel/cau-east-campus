import {test,expect} from 'bun:test';
import {frameQueue,waitForGraphics} from '../seasons/renderResources.mjs';
import {restartScene,takeRecovery} from '../seasons/recovery.mjs';
import {browserHint} from '../seasons/qualityPlan.mjs';
import {plantTexels} from '../grade/plantTextures.mjs';

test('denied RAM or touch hints keep vegetation usable with a smaller texture',()=>{
 const deny=()=>{throw new DOMException('blocked','SecurityError')};
 for(const key of ['deviceMemory','userAgentData','maxTouchPoints']){
  expect(plantTexels({navigator:Object.defineProperty({},key,{get:deny})})).toBe(1024)
 }
 const touch={deviceMemory:8,maxTouchPoints:2};
 expect(plantTexels({navigator:touch,matchMedia:deny})).toBe(1024);
 expect(plantTexels({navigator:touch,matchMedia:()=>({matches:true})})).toBe(1024);
 expect(plantTexels({navigator:{deviceMemory:4}})).toBe(1024);
 expect(plantTexels({navigator:{deviceMemory:8}})).toBe(2048)
});

test('private browser capability getters are optional',()=>{
 const hints={
  get gpu(){throw new DOMException('disabled','SecurityError')},
  hardwareConcurrency:8
 };
 expect(browserHint('gpu',hints)).toBeUndefined();
 expect(browserHint('deviceMemory',hints)).toBeUndefined();
 expect(browserHint('hardwareConcurrency',hints)).toBe(8)
});

function pageMonitor(){
 const page=new EventTarget();
 let count=0;
 const attach=page.addEventListener.bind(page),detach=page.removeEventListener.bind(page);
 page.addEventListener=(...args)=>{count++;attach(...args)};
 page.removeEventListener=(...args)=>{count--;detach(...args)};
 function hide(value){page.hidden=value;page.dispatchEvent(new Event('visibilitychange'))}
 return {page,hide,count:()=>count}
}

test('driver deadlines pause in hidden tabs and always remove their listener',async()=>{
 const {page,hide,count}=pageMonitor();
 expect(await waitForGraphics(Promise.resolve(5),100,'stalled',page)).toBe(5);
 expect(count()).toBe(0);
 await expect(waitForGraphics(Promise.reject(Error('device')),100,'stalled',page)).rejects.toThrow('device');
 expect(count()).toBe(0);
 hide(true);
 const pending=waitForGraphics(new Promise(()=>{}),8,'stalled',page);
 await Bun.sleep(25);
 expect(count()).toBe(1);
 hide(false);
 await expect(pending).rejects.toThrow('stalled');
 expect(count()).toBe(0);
 const next=Promise.withResolvers();
 const resumed=waitForGraphics(next.promise,1000,'stalled',page);
 hide(true);next.resolve('presented');
 expect(await resumed).toBe('presented');
 expect(count()).toBe(0)
});

test('a stalled full queue stops the frame loop once and individual completions reset the grace period',async()=>{
 const items=[];
 const jobs=frameQueue({onSubmittedWorkDone(){
  const item=Promise.withResolvers();items.push(item);return item.promise
 }},2);
 const tick=n=>{for(let i=0;i<n;i++)jobs.checkProgress(.1)};
 jobs.submitted();tick(300);
 jobs.submitted();tick(150);
 items[0].resolve();await Promise.resolve();
 jobs.submitted();tick(150);
 expect(()=>tick(60)).toThrow('stopped responding');
 items[1].resolve();items[2].resolve();await Promise.resolve();
 expect(jobs.backpressured).toBeFalse();
 tick(400)
});

test('an entry survives a same-tab backend switch exactly once without publishing the selected role',()=>{
 const save=new Map(['history','location'].map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
 const href='https://campus.test/?lang=en&device=mobile';
 const dst=href+'&renderer=webgl';
 const nav=[],location={origin:new URL(href).origin,href,reload(){nav.push(this.href)},replace(to){nav.push(to)}};
 const history={state:{other:true},replaceState(state,_unused,url){this.state=state;if(url)location.href=url}};
 const profile={device:'mobile',webgl:true};
 const snapshot={entrance:{pending:{role:'fresh',spawn:'东南门',dorm:'一号公寓'}}};
 try{
  for(const [key,value] of Object.entries({location,history}))Object.defineProperty(globalThis,key,{value,configurable:true});
  expect(restartScene('https://elsewhere.test/',profile,snapshot)).toBeFalse();
  expect(nav).toEqual([]);
  expect(restartScene(dst,profile,snapshot)).toBeTrue();
  expect(nav).toEqual([dst]);
  const record=takeRecovery();
  expect(record).toMatchObject({webgl:true,device:'mobile',href:dst,snapshot});
  expect(history.state).toEqual({other:true});
  expect(takeRecovery()).toBeUndefined();
  restartScene(dst,{...profile,recovery:record},snapshot);
  expect(takeRecovery().repeat).toBeTrue();
  const auto={...profile,automatic:true};
  const prior=nav.length;
  // Both silent no-ops and exceptions would erase the next page's guard.
  history.replaceState=()=>{};
  expect(restartScene(dst,auto,snapshot)).toBeFalse();
  expect(nav.length).toBe(prior);
  restartScene(href,profile,snapshot);
  expect(nav.at(-1)).toBe(href);
  history.replaceState=()=>{throw Error('disabled')};
  expect(restartScene(dst,auto,snapshot)).toBeFalse();
  expect(nav.length).toBe(prior+1);
  restartScene(href,profile,snapshot);
  expect(nav.at(-1)).toBe(href);
  expect(takeRecovery()).toBeUndefined()
  Object.defineProperty(history,'state',{get(){throw Error('denied')}});
  expect(restartScene(dst,auto,snapshot)).toBeFalse();
  expect(nav.length).toBe(prior+2);
  expect(takeRecovery()).toBeUndefined()
 }finally{
  for(const [k,property] of save)if(property)Object.defineProperty(globalThis,k,property);else delete globalThis[k]
 }
});
