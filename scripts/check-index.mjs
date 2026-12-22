// Scan the staged blobs, including forced additions, instead of reading the working tree.
import {execFileSync} from 'node:child_process';
import {isUtf8} from 'node:buffer';

const plan = 'docs/reference/east-campus-plan.png';
const git = (args, input) => execFileSync('git', args, {input, maxBuffer: 64*1024*1024, windowsHide:true});
const paths = git(['ls-files','--stage','-z']).toString().split('\0').filter(Boolean);
const rows = paths.map(entry => {
  const [mode,hash,stage,path] = entry.match(/^(\d+) ([0-9a-f]+) (\d+)\t(.+)$/s).slice(1);
  const ok = path === plan || path === 'seasons/vortex-d1.svg' || /^(?:bun\.lock|\.gitignore|\.gitattributes|\.githooks\/pre-commit|scripts\/compare\.template\.html|seasons\/index\.html|scripts\/board\.template\.html|scripts\/field-review\.template\.html|.+\.(?:md|yml|mjs|ts|json|py|wgsl)|grade\/vendor\/THREE-LICENSE\.txt)$/.test(path);
  if (stage !== '0' || !['100644','100755'].includes(mode) || !ok || /[\r\n\t]/.test(path) ||
      /^(?:grade\/generated|grade-check|seasons\/assets|seasons-check|outputs|dist|artifacts|assets\/cache|node_modules)\//.test(path) ||
      /(?:credentials|secrets?|access[-_]?token).*\.json$/i.test(path)) {
    throw Error('禁止提交该文件 ' + path);
  }
  return {path,hash};
});
if (!rows.length) throw Error('暂存区为空');
const hashes = rows.map(r=>r.hash).join('\n') + '\n';
const sizes = git(['cat-file','--batch-check=%(objectsize)'], hashes).toString().trim().split('\n').map(Number);
for (let i=0; i<rows.length; i++) {
  if (!Number.isSafeInteger(sizes[i]) || sizes[i] > 2*1024*1024) throw Error('文件过大或不完整 ' + rows[i].path);
}
const blobs = git(['cat-file','--batch'],hashes);
let start=0;
for (const {path,hash} of rows) {
  const end=blobs.indexOf(10,start);
  const [oid,type,len]=blobs.toString('ascii',start,end).split(' ');
  if (oid!==hash || type!=='blob') throw Error('Git 对象无法读取 ' + path);
  start=end+1;
  const b=blobs.subarray(start,start+Number(len));
  start+=b.length+1;
  if (path === plan) {
    if (b.length < 33 || !b.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])) ||
        b.toString('ascii',12,16) !== 'IHDR' || b.toString('ascii',b.length-8,b.length-4) !== 'IEND')
      throw Error('平面图必须为 PNG 文件');
    continue;
  }
  if (!isUtf8(b) || b.includes(0) || /[\x01-\x08\x0b\x0c\x0e-\x1f]/.test(b.toString())) throw Error('非 UTF-8 文本 ' + path);
  if (/[a-zA-Z0-9+/_-]{512,}={0,2}/.test(b.toString()) ||
      /^version https:\/\/git-lfs\.github\.com\/spec\//.test(b.toString())) throw Error('疑似内嵌二进制或 LFS 指针 ' + path);
}
console.log('已核验 Git 索引中的 ' + rows.length + ' 个文件，共 ' + sizes.reduce((a,b)=>a+b,0) + ' 字节');
