import {test} from 'bun:test';
import assert from 'node:assert/strict';
import {readRoute,routeURL} from '../seasons/shareLink.mjs';
import {readView,viewURL,printURL} from '../seasons/viewLink.mjs';
import {makeNightField,nightGrid} from '../seasons/nightField.mjs';
import {soundMix,clockStrike} from '../grade/soundscape.mjs';
import {releaseLayout} from './release-layout.mjs';

const origin='http://127.0.0.1:4235',pins=[['东南门'],['国际学院'],['一号公寓']];
const stations=[['甲',null,[0,1.7,0]],['乙',true,[150,4,300]]];
const shot={place:0,p:[1.123,-4.321],walk:true,deck:false,height:0,yaw:.4,pitch:-.7,mode:8,calendar:[3,1245,0],fov:51,eye:1.67,ev:.4};
const link=patch=>new URL(viewURL(origin,stations,{...shot,...patch}));
const parse=url=>readView(url,stations,[-570,380,-777,482],120);
test('Two public pins round-trip without carrying device, role or URL fragments',()=>{
 const u=new URL(routeURL(origin+'/home?device=mobile&private=42#9','东南门','国际学院'));
 assert.deepEqual([...u.searchParams.keys()],['map','from','to','lang']);
 assert.ok(['zh','en'].includes(u.searchParams.get('lang')));
 assert.equal(u.hash,'');
 assert.deepEqual(readRoute(u,pins),{from:'东南门',to:'国际学院'});
 u.searchParams.set('from','一号公寓abc');assert.equal(readRoute(u,pins),null);
 u.searchParams.set('from','东南门');u.searchParams.delete('map');assert.equal(readRoute(u,pins),null)
});
test('Camera codes restore foot, flight, upper deck, orbit and custom sky; no personal note is transmitted',()=>{
 const a=link({note:'NOT_IN_URL'});
 assert.deepEqual(parse(a).p,[1.12,-4.32]);
 assert.equal(parse(a).place,0);
 assert(!a.href.includes('NOT_IN_URL'));
 const b=link({place:-1,p:[152,302],height:63.25,mode:-1,calendar:[1,720,2]});
 assert.equal(b.hash,'#2');assert.equal(parse(b).place,-1);
 assert.equal(parse(b).height,63.25);assert.deepEqual(parse(b).calendar,[1,720,2]);
 assert.equal(parse(link({deck:true})).deck,true);
 assert.deepEqual(parse(link({place:1,walk:false,orbit:[95,48,9]})).orbit,[95,48,9]);
 const printed=new URL(printURL(b.href));
 assert.equal(printed.origin,'https://cau.touchfish.space');assert.equal(printed.hash,b.hash);
 assert.equal(printed.search,b.search);
 const published='https://campus.example/?light=8#12';assert.equal(printURL(published),published)
});
test('Reject damaged, hostile, off-map or nonphysical camera codes',()=>{
 for(const patch of [{height:190},{pitch:9},{ev:-4},{eye:8},{calendar:[1,870,3]},{p:[11533,36]},{p:[0,-915]},{mode:134}]){
  assert.equal(parse(link(patch)),null)
 }
 const u=link();u.hash='#2';assert.equal(parse(u),null);
 for(const raw of ['!','1.'.repeat(60),'1.$','./','<script>','1.1.2.4']){
  const v=link();v.searchParams.set('shot',raw);assert.equal(parse(v),null)
 }
});
test('Night field packs exactly into the unused rows and extends outside the baked square',()=>{
 const pixels=makeNightField(releaseLayout);
 assert.equal(pixels.length+144*152*12*4,144*2048*4);
 const {x,z,width,height,spanX,spanZ}=nightGrid;
 const at=(u,v)=>4*(Math.floor((v-z)/spanZ*height)*width+Math.floor((u-x)/spanX*width));
 for(const [a,b] of [[-186,-498],[214,363],[-164,302],[-296,302],[-254,193]]){
  const start=at(a,b);assert(pixels[start+1]>20,[a,b,pixels[start+1]].join(','))
 }
 assert(pixels[at(-186,-498)+3]<pixels[at(-186,-498)+1]);
 assert.equal(makeNightField().some(Boolean),false)
});
test('Warm fill is attenuated behind solid walls and stays bounded under repeated lamps',()=>{
 const info=[[0,3.8,0,.98]];
 const raw=makeNightField({info}),walls=makeNightField({info,layout:{buildings:[[4,-16,11,16,3]]}});
 assert(walls.some((v,i)=>v>0&&v<raw[i]*.4));assert(!walls.some((v,i)=>v>raw[i]));
 const peak=makeNightField({info:Array(60).fill(info[0])});
 assert(peak.every(v=>v<255))
});
test('The dry night does not trigger wet ground. Distance and weather change the soundscape.',()=>{
 const day={x:153,y:2,z:154,season:1,minutes:721,weather:0};
 const a=soundMix(day),night=soundMix({...day,minutes:1245}),after=soundMix({...day,weather:2});
 assert(a.cicada>0&&a.court>.9&&a.street===0);
 assert(night.wet===0&&night.cicada===0&&night.court<a.court);
 assert(after.wet>.9&&after.cicada===0);
 const shop=soundMix({...day,x:213,z:366,weather:3,season:3});
 assert(shop.snow&&shop.street>.92&&shop.court===0);
 assert.equal(soundMix({...day,y:100}).cicada,0);
 assert(soundMix({...day,x:107.77,z:368.7}).bell>.99);
 assert(clockStrike(659,660)&&clockStrike(659,661)&&clockStrike(1439,0));
 assert(!clockStrike(660,660)&&!clockStrike(300,689)&&!clockStrike(null,660))
});
