import { readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { candidate, unpackScans, readManifest, ensureAsset, targets, root, buildInput, writeAtomic } from './asset-lib.mjs';
import {atlasInputs,checkAtlas,readAtlasPins} from './atlas-files.mjs';

const mode = process.argv[2] || 'check';
const preview = mode === 'preview';
if (!['fetch','prepare','check','preview'].includes(mode)) throw Error('未知的素材命令');
const doc=readManifest();
const {assets}=doc;
const publishing=process.env.CAU_PUBLISH_TATAMI==='1';
const index=JSON.parse(readFileSync(join(root,'assets/runtime.json'),'utf8'));
const pins=publishing?readAtlasPins():process.env.CAU_PBR_DIR?null:index.tatami;
const atlases=pins?atlasInputs(pins):[];
const pending=process.env.CAU_PREVIEW_ASSETS==='1' ?
 await (await import('./intake.mjs')).incoming(doc) : [];
const [id,input] = process.argv.slice(3);
if (preview && (!input || !assets.some(a=>a.id===id)))
  throw Error('用法 bun run assets:preview 素材ID 新版本文件');
const files = await Promise.all(assets.map(async asset => {
  try {
    const submitted=pending.find(r=>r.a.id===asset.id);
    let bytes = submitted?.bytes ?? await ensureAsset(asset, {offline: mode === 'check'});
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
if(!process.exitCode){
 // Publishing reads only from the verified private cache. Local builds
 // can fetch the same packed bytes without credentials or a local encoder.
 let cursor=0;
 async function fetchAtlas(){
  while(cursor<atlases.length){
   const a=atlases[cursor++];
   const bytes=await ensureAsset(a,{offline:publishing||mode==='check'});
   await checkAtlas(a,bytes);
   files.push([join(root,'seasons/assets',a.file),bytes])
  }
 }
 await Promise.all([fetchAtlas(),fetchAtlas(),fetchAtlas()]);
 const pack=files.find(([path])=>path===join(root,targets.surfaces))[1];
 for(const [id,src] of unpackScans(pack)){
  const {width,height}=await new Bun.Image(src).metadata();
  if(width!==1024||height!==1024)throw Error('需要 1024² 材质 '+id);
  files.push([join(root,'seasons/assets',id+'.jpg'),src])
 }
}
// Do not leave a mix of versions in the working tree after a failed download.
if (!process.exitCode && mode !== 'check') {
  for (const [path, bytes] of files) writeAtomic(path, bytes);
  // Geometry and the time table are inputs to the offline light volumes.
  // Keep fetch-only and validation commands independent of Three.
  if (preview || mode === 'prepare') {
    const bake = Bun.spawn([process.execPath, join(root,'scripts/bake-light.mjs')], {cwd:root,stdout:'inherit',stderr:'inherit'});
    if (await bake.exited !== 0) throw Error('预烘焙光照失败');
    const {streamAssets} = await import('./stream-assets.mjs');
    await streamAssets(!!pins);
  }
  if (preview) {
    const {build} = await import('vite');
    await build();
    console.log('运行 bun run preview 查看候选素材，bun run build 恢复清单版本。');
  }
}
if (process.exitCode) console.error('未更新构建输入。参见 docs/assets.md');
else console.log('已核对 ' + (assets.length+atlases.length) + ' 项，共 ' + [...assets,...atlases].reduce((sum,a) => sum + a.bytes, 0) + ' 字节');
