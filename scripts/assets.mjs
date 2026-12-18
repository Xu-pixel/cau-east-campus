import { existsSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { candidate, readManifest, verify, cacheFile, targets, root, buildInput, writeAtomic, download } from './asset-lib.mjs';

const mode = process.argv[2] || 'check';
const preview = mode === 'preview';
if (!['fetch','prepare','check','preview'].includes(mode)) throw Error('未知的素材命令');
const {assets} = readManifest();
const [id,input] = process.argv.slice(3);
if (preview && (!input || !assets.some(a=>a.id===id)))
  throw Error('用法 npm run assets:preview -- 素材ID 新版本文件');
const files = [];
for (const asset of assets) {
  const path = cacheFile(asset);
  try {
    let bytes;
    if (existsSync(path)) {
      bytes = verify(asset, readFileSync(path));
    } else {
      if (mode === 'check' || preview) throw Error('未找到 ' + path);
      bytes = await download(asset, process.env.GOOGLE_DRIVE_ACCESS_TOKEN);
      writeAtomic(path, bytes);
    }
    if (preview && asset.id===id) {
      bytes = readFileSync(input);
      const details = candidate(asset,basename(input),bytes);
      Object.assign(asset,details);
      console.log('候选素材',JSON.stringify(details));
    }
    files.push([join(root, targets[asset.id]), buildInput(asset, bytes)]);
    console.log('✓', asset.file, bytes.length);
  } catch (err) {
    console.error('✗', asset.id, err.message);
    process.exitCode = 1;
  }
}
// Do not leave a mix of versions in the working tree after a failed download.
if (!process.exitCode && (mode === 'prepare' || preview)) {
  for (const [path, bytes] of files) writeAtomic(path, bytes);
  if (preview) {
    await import('../seasons/build.mjs');
    console.log('候选版仅更新本地生成物。运行 npm run build 恢复清单版本。');
  }
}
if (process.exitCode) console.error('未更新构建输入。参见 docs/assets.md');
else console.log('已核对 ' + files.length + ' 项，共 ' + assets.reduce((sum,a) => sum + a.bytes, 0) + ' 字节');
