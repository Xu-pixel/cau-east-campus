import { readFileSync, existsSync } from 'node:fs';
import { basename } from 'node:path';
import {
  readManifest, validateManifest, manifestPath, downloadURL, fileId, verify, candidate,
  buildInput, cacheFile, writeAtomic
} from './asset-lib.mjs';

// Register an already-uploaded *new* file. Never mutates Drive permissions or prior versions.
const [id, path, view] = process.argv.slice(2);
const doc = readManifest();
const i = doc.assets.findIndex(a => a.id === id);
if (!path || !view || i < 0) throw Error('用法 npm run assets:register -- 素材ID 本地文件 Drive查看链接');
const old = doc.assets[i], file = basename(path);
if (doc.assets.some(a => fileId(a.view) === fileId(view))) throw Error('请上传为独立新文件，禁止覆盖旧 Drive ID');
const bytes = readFileSync(path);
const entry = {...candidate(old,file,bytes),view,url:downloadURL(view,file)};
doc.assets[i] = entry;
// A new manifest publishes a separate read-only snapshot, even for one changed file.
const [major,minor,patch] = doc.bundleVersion.split('.').map(Number);
doc.bundleVersion = [major,minor,patch+1].join('.');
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
console.log(id, old.version, '→', entry.version, entry.sha256, '素材包 v'+doc.bundleVersion);
