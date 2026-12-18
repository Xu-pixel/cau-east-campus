import { readFileSync, existsSync } from 'node:fs';
import { basename } from 'node:path';
import {
  readManifest, validateManifest, manifestPath, downloadURL, fileId, verify, sha256,
  buildInput, cacheFile, writeAtomic
} from './asset-lib.mjs';

// Register an already-uploaded *new* file. Never mutates Drive permissions or prior versions.
const [id, path, view] = process.argv.slice(2);
const doc = readManifest();
const i = doc.assets.findIndex(a => a.id === id);
if (!path || !view || i < 0) throw Error('用法 npm run assets:register -- 素材ID 本地文件 Drive查看链接');
const old = doc.assets[i], file = basename(path);
const version = file.match(/-v(\d+\.\d+\.\d+)\.[a-z]+$/)?.[1];
const next = version?.split('.').map(Number);
const before = old.version.split('.').map(Number);
const k = next?.findIndex((n,j) => n !== before[j]);
if (!version || k < 0 || next[k] <= before[k] || !next.every(Number.isSafeInteger)) {
  throw Error('请使用高于 ' + old.version + ' 的文件版本，格式为 名称-vX.Y.Z.扩展名');
}
if (doc.assets.some(a => fileId(a.view) === fileId(view))) throw Error('请上传为独立新文件，禁止覆盖旧 Drive ID');
const bytes = readFileSync(path);
const entry = {id,version,file,bytes:bytes.length,sha256:sha256(bytes),view,url:downloadURL(view,file)};
doc.assets[i] = entry;
validateManifest(doc);
buildInput(entry, bytes);
const token = process.env.GOOGLE_DRIVE_ACCESS_TOKEN;
if (token) {
  const url = 'https://www.googleapis.com/drive/v3/files/' + fileId(view) + '?fields=name,size,sha256Checksum,trashed';
  const res = await fetch(url, {headers:{Authorization:'Bearer ' + token}, redirect:'error', signal:AbortSignal.timeout(30000)});
  if (!res.ok) throw Error('无法核对 Drive 文件，HTTP ' + res.status);
  const meta = await res.json();
  if (meta.trashed || meta.name !== file || Number(meta.size) !== bytes.length || meta.sha256Checksum !== entry.sha256)
    throw Error('Drive 文件与本地文件不符，未修改清单');
} else {
  console.warn('仅校验了本地内容，请在提交前通过 Drive 核对文件名、字节数和 SHA-256');
}
if (existsSync(cacheFile(entry))) verify(entry, readFileSync(cacheFile(entry)));
else writeAtomic(cacheFile(entry), bytes);
writeAtomic(manifestPath, Buffer.from(JSON.stringify(doc,null,2) + '\n'));
console.log(id, old.version, '→', version, entry.sha256);
