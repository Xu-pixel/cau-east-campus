// The name, category, URL and initial light never depend on template order.
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {campus} from '../seasons/campus.mjs';
import sketch from '../seasons/overview.json' with {type:'json'};

export function validateCampus(doc,world){
 assert.equal(doc.schema,1);
 const names=new Set(),keys=new Set();
 const groups=new Set(['base','first','second','garden','faculty','market','dining','academic','gate','river','avenue','night']);
 for(const item of doc.entries){
  const [key,label,group,slot,season,minutes,weather,preset]=item;
  assert(item.length===8&&/^[a-z][a-z0-9-]*$/.test(key)&&!keys.has(key)&&groups.has(group)&&label.length>0,'Invalid scene '+key);
  assert(item.slice(3).every(v=>Number.isInteger(v)&&v>=0)&&slot<512&&season<=3&&minutes<1440&&weather<=4&&preset<=8,key);
  keys.add(key)
 }
 for(const [name,category,spell,extra='',note=''] of doc.places){
  assert(name&&name.trim()===name&&!names.has(name)&&Number.isInteger(category)&&doc.categories[category],name);
  assert(/^[a-z0-9 ]+$/.test(spell)&&typeof extra==='string'&&typeof note==='string',name);
  names.add(name)
 }
 for(const n of [...doc.gates,...doc.dorms.map(d=>d[0]),...doc.meals,...doc.alumni,doc.checkIn])assert(names.has(n),n);
 assert.equal(new Set(doc.gates).size,doc.gates.length);
 assert.deepEqual(new Set(doc.gates),new Set(doc.places.filter(p=>p[1]===0).map(p=>p[0])));
 assert.deepEqual(new Set(doc.meals),new Set(doc.places.filter(p=>p[1]===3).map(p=>p[0])));
 assert.equal(world.pins.length,names.size);
 assert.deepEqual(new Set(world.pins.map(p=>p[0])),names);
 for(const p of [...doc.approaches,...world.pins])assert(p.length===6&&names.has(p[0])&&p.slice(1).every(Number.isFinite),p[0]);
 return [...keys]
}
export function render(doc,world,vercel){
 const ids=validateCampus(doc,world);
 const pattern='/:scene('+ids.join('|')+')';
 const lines=vercel.replace(/\/:scene\([a-z0-9|-]+\)/g,pattern);
 const rules=JSON.parse(lines).rewrites.filter(r=>r.source.startsWith('/:scene('));
 assert.deepEqual(rules.map(r=>r.source),[pattern,pattern+'/',pattern+'/index.html']);
 assert(rules.every(r=>r.destination==='/index.html'));
 const table=['# 东校区漫游索引','','首页可选择身份、起点和路线。旧的场景链接和数字机位可直接打开。','',
 '此页由 '+String.fromCharCode(96)+'bun run campus:sync'+String.fromCharCode(96)+' 从 seasons/campus-manifest.json 生成。','','## 场景入口','','| 链接 | 起始场景 |','| --- | --- |',
 ...doc.entries.map(([id,title])=>'| /'+id+' | '+title+' |'),'','## 地图地点','','| 分区 | 名称 | 拼音 | 俗称与关键词 |','| --- | --- | --- | --- |',
 ...[...doc.places].sort((a,b)=>a[1]-b[1]).map(([n,c,p,a])=>'| '+doc.categories[c]+' | '+n+' | '+p+' | '+(a||'')+' |'),''].join('\n');
 return {'vercel.json':lines,'docs/campus-index.md':table}
}
if(import.meta.main){
 const read=f=>readFileSync(f,'utf8').replace(/\r\n/g,'\n');
 const write=process.argv.includes('--write');
 for(const [file,src] of Object.entries(render(campus,sketch,read('vercel.json')))){
  if(write)writeFileSync(file,src);
  else if(src!==read(file))throw Error(file+' 与地点清单不一致，请执行 bun run campus:sync')
 }
 console.log('Campus manifest:',campus.entries.length,'entrances,',campus.places.length,'searchable places')
}
