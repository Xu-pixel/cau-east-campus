import { readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { candidate, readManifest, ensureAsset, targets, root, buildInput, writeAtomic } from './asset-lib.mjs';

const mode = process.argv[2] || 'check';
const preview = mode === 'preview';
if (!['fetch','prepare','check','preview'].includes(mode)) throw Error('未知的素材命令');
const {assets} = readManifest();
const [id,input] = process.argv.slice(3);
if (preview && (!input || !assets.some(a=>a.id===id)))
  throw Error('用法 npm run assets:preview -- 素材ID 新版本文件');
const files = await Promise.all(assets.map(async asset => {
  try {
    let bytes = await ensureAsset(asset, {offline: mode === 'check'});
    if (preview && asset.id===id) {
      bytes = readFileSync(input);
      const details = candidate(asset,basename(input),bytes);
      Object.assign(asset,details);
      console.log('候选素材',JSON.stringify(details));
    }
    const file = [join(root, targets[asset.id]), buildInput(asset, bytes)];
    console.log('✓', asset.file, bytes.length);
    return file;
  } catch (err) {
    console.error('✗', asset.id, err.message);
    process.exitCode = 1;
  }
}));
// Do not leave a mix of versions in the working tree after a failed download.
if (!process.exitCode && mode !== 'check') {
  for (const [path, bytes] of files) writeAtomic(path, bytes);
  if (preview) {
    const {build} = await import('vite');
    await build();
    console.log('运行 npm run preview 查看候选素材，npm run build 恢复清单版本。');
  }
}
if (process.exitCode) console.error('未更新构建输入。参见 docs/assets.md');
else console.log('已核对 ' + files.length + ' 项，共 ' + assets.reduce((sum,a) => sum + a.bytes, 0) + ' 字节');
