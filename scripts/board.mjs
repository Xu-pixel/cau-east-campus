// The Markdown checklist is authoritative. The map uses the walkthrough's metric layout.
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';
import {build} from '../grade/site.mjs';
import {SX,SZ} from '../grade/survey.mjs';
const read=f=>readFileSync(f,'utf8').replaceAll('\r\n','\n');
const version=process.argv[2] || read('TODO.md').match(/docs\/todo\/(v\d+)\.md/)[1];
if(!/^v\d+$/.test(version)) throw Error('请指定 v1、v2 等任务版本');
const doc=read('docs/todo/'+version+'.md'), tasks=[];
let group;
for(const chunk of doc.split(/\n\n+/)){
  if(chunk.startsWith('## ')){ group=chunk.slice(3);continue }
  if(!chunk.startsWith('- ['))continue;
  const [header,work,files,loc,check]=chunk.trim().split('\n');
  const parsed=header.match(/^- \[([ xX])\] \*\*([A-Z]+-\d+) · (.+?)\*\* .(P[0-2]). · (.+)$/);
  if(!parsed||!group||!check?.includes('**验收**')) throw Error('检查任务格式 '+header);
  const [,box,id,name,p,owner]=parsed;
  const [pin,camera,dep]=loc.replace('  - 定位 ','').split(' · ');
  const source=files.replace('  - 源码 ','').replaceAll(String.fromCharCode(96),'').split('、');
  for(const f of source) if(!existsSync(f)) throw Error(id+' 引用了不存在的文件 '+f);
  if(tasks.some(t=>t.id===id))throw Error('任务号重复 '+id);
  tasks.push({group,done:box!==' ',id,name,p,owner,pin,camera,dep,source,
    work:work.replace('  - ',''),check:check.replace('  - **验收** ','')});
}
const {layout:l}=build({webLOD:true,undraped:true});
const pins=l.pins.filter(([s])=>tasks.some(t=>t.pin===s)).map(([s,x,z])=>[s,x,z]);
for(const t of tasks) {
  if(t.pin!=='全局'&&!pins.some(p=>p[0]===t.pin))throw Error('未匹配模型定位 '+t.pin);
  for(const dep of t.dep?.match(/[A-Z]+-\d+/g)||[])if(!tasks.some(x=>x.id===dep))throw Error('未匹配依赖 '+dep);
}
if(!tasks.length||tasks.length!==doc.match(/^- \[[ xX]\]/gm)?.length)throw Error('任务数不一致');
const {center,upper,river,ways,parks,buildings,pads,courts}=l;
const track=[[105.24,50.54,197.76,227.46],[115,60.3,188,217.7]].map(([x,y,r,b])=>[SX(x),SZ(y),SX(r),SZ(b)]);
const model={version,tasks,pins,center,upper,river,ways,parks,buildings,pads,courts,track};
const embed=JSON.stringify(model,(_,v)=>typeof v==='number'?+v.toFixed(2):v).replaceAll('<','\\u003c');
const html=read('scripts/board.template.html').replace('/*MODEL*/',()=>embed);
mkdirSync('dist',{recursive:true});
writeFileSync('dist/board-'+version+'.html',html);
console.log(version,tasks.length+' 项任务',pins.length+' 个定位',ways.length+' 条路线',buildings.length+' 个建筑轮廓分块');
