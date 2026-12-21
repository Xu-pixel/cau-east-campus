// Produce a reviewable receipt, never mutate production pins locally.
import {readFileSync,existsSync} from 'node:fs';
import {basename,join} from 'node:path';
import {readManifest,root,sha256,writeAtomic} from './asset-lib.mjs';
import {checkInput,declarations,isSource} from './intake.mjs';
const [id,path,url,source,license,flag]=process.argv.slice(2);
if(!license||(isSource(id)?flag!==undefined:flag!=='--public'))
 throw Error('用法 bun run assets:register ID 本地文件 GitHub附件URL 来源 授权 [--public]');
const bytes=readFileSync(path);
const a={id,file:basename(path),url,source,license,public:!isSource(id),bytes:bytes.length,sha256:sha256(bytes)};
await checkInput(a,bytes);
const file=join(root,'assets/incoming',a.sha256+'.json');
if(existsSync(file))throw Error('已有同内容的登记');
const {rmSync}=await import('node:fs');
writeAtomic(file,Buffer.from(JSON.stringify(a,null,2)+'\n'));
try{declarations(readManifest())}catch(err){rmSync(file);throw err}
console.log('请随 PR 提交登记文件',file)
