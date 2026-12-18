import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { readManifest, verify, cacheFile, targets, root, buildInput, writeAtomic, download } from './asset-lib.mjs';

const mode = process.argv[2] || 'check';
if (!['fetch','prepare','check'].includes(mode)) throw Error('请使用 fetch、prepare 或 check');
const {assets} = readManifest();
const files = [];
for (const asset of assets) {
  const path = cacheFile(asset);
  try {
    let bytes;
    if (existsSync(path)) {
      bytes = verify(asset, readFileSync(path));
    } else {
      if (mode === 'check') throw Error('未找到 ' + path);
      bytes = await download(asset, process.env.GOOGLE_DRIVE_ACCESS_TOKEN);
      writeAtomic(path, bytes);
    }
    files.push([join(root, targets[asset.id]), buildInput(asset, bytes)]);
    console.log('✓', asset.file, bytes.length);
  } catch (err) {
    console.error('✗', asset.id, err.message);
    process.exitCode = 1;
  }
}
// Do not leave a mix of versions in the working tree after a failed download.
if (!process.exitCode && mode === 'prepare') {
  for (const [path, bytes] of files) writeAtomic(path, bytes);
}
if (process.exitCode) console.error('未更新构建输入。参见 docs/assets.md');
else console.log('已核对 ' + files.length + ' 项，共 ' + assets.reduce((sum,a) => sum + a.bytes, 0) + ' 字节');
