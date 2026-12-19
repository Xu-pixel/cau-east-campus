import { readFileSync } from 'node:fs';
import { basename } from 'node:path';
import {
  readManifest, validateManifest, manifestPath, downloadURL, download, candidate,
  buildInput, cacheFile, writeAtomic
} from './asset-lib.mjs';

// A new pin is usable by a clean clone only after the public copy is available.
const [id, path] = process.argv.slice(2);
const doc = readManifest();
const i = doc.assets.findIndex(a => a.id === id);
if (!path || i < 0) throw Error('用法 npm run assets:register -- 素材ID 本地文件');
const old = doc.assets[i];
const bytes = readFileSync(path);
const entry = candidate(old, basename(path), bytes);
entry.url = downloadURL(entry);
doc.assets[i] = entry;
validateManifest(doc);
buildInput(entry, bytes);
await download(entry);
writeAtomic(cacheFile(entry), bytes);
writeAtomic(manifestPath, Buffer.from(JSON.stringify(doc,null,2) + '\n'));
console.log(id, old.version, '→', entry.version, entry.sha256, entry.url);
