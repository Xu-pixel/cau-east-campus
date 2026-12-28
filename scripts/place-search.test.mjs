import {test} from 'bun:test';
import assert from 'node:assert/strict';
import {directory,mapPins,matches} from '../seasons/placeSearch.mjs';
import {releaseLayout} from './release-layout.mjs';
import {navigation} from '../grade/nav.mjs';

test('campus search prioritises student destinations and does not invent facilities',()=>{
 const gates=[['北门'],['西门']];
 const layout={gates,pins:[['29号楼'],['公主楼东侧'],...gates,['一号公寓'],['人发学院'],['主楼'],['体育馆'],['国际学院'],['月迹']]};
 const pins=mapPins(layout),rows=directory(pins,gates);
 assert.equal(rows[0].name,'北门');assert.equal(rows.at(-1).name,'29号楼');
 const first=term=>matches(rows,term)[0]?.name;
 for(const [q,target] of [['公主楼','一号公寓'],['民主楼','人发学院'],['马锦明大楼','主楼'],
  ['公三食堂','公寓三食堂'],['奥运馆','体育馆'],[' ＩＣＢ ','国际学院'],['老水塔','月迹']])
  assert.equal(first(q),target,q);
 assert.deepEqual(matches(rows,'食堂').map(x=>x.name),['公寓一食堂','公寓二食堂','公寓三食堂']);
 assert(!first('校医院'));assert(!first('风味餐厅'));
 assert.equal(mapPins({pins}).length,pins.length);
 assert.equal(layout.pins.length,10);
});

test('pasting a guide or route label finds the same entrance in either language',()=>{
 const {layout}=releaseLayout,rows=directory(mapPins(layout),layout.gates);
 for(const [label,name] of [
  ['东区图书馆','图书馆'],['东校区图书馆','图书馆'],['中国农业大学东区图书馆','图书馆'],
  ['奥运体育馆','体育馆'],['中国农业大学体育馆','体育馆'],['月迹 · 老水塔','月迹'],
  ['风味餐厅 2F · 公寓四食堂 1F','风味餐厅'],['Fengwei 2F · Dining Hall 4 1F','风味餐厅']
 ])assert.equal(matches(rows,label)[0]?.name,name,label);
 assert.equal(matches(rows,'老图书馆')[0]?.name,'老图书馆')
});

test('the three modelled dining approaches are connected to student housing',()=>{
 const data=releaseLayout,nav=navigation(data);
 const pins=mapPins(data.layout);
 const byName=name=>pins.find(row=>row[0]===name).slice(3,5);
 for(const n of ['一','二','三']){
  const meal=byName('公寓'+n+'食堂');
  assert(nav.open(...meal,.366),n);
  const from=byName(n==='三'?'三号公寓':'一号公寓');
  const route=nav.route(from,meal);
  assert(route.length&&Math.hypot(...route.at(-1).map((x,i)=>x-meal[i]))<.01,n)
 }
});
