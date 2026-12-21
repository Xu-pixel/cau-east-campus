import { createHash, randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = fileURLToPath(new URL('../', import.meta.url));
export const manifestPath = join(root, 'assets', 'manifest.json');
// Use a sibling of the checkout so git clean and branch changes leave the cache alone.
export const cache = resolve(process.env.CAU_ASSET_DIR || join(root, '../outputs/CAU-East-Campus-Assets'));
export const targets = {
  asphalt: 'seasons/assets/asphalt_02_diff_1k.jpg',
  surfaces: 'seasons/assets/surfaces.bin',
  skyDay: 'seasons/assets/kloofendal_48d_partly_cloudy_puresky_2k.hdr',
  skySunset: 'seasons/assets/qwantani_sunset_puresky_1k.hdr',
  roadMesh: 'grade/generated/roadMesh.mjs',
  insignia: 'grade/generated/insignia.mjs'
};

export const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
export const cacheFile = a => join(cache, 'v' + a.version, a.file);

export const scans=['asphalt_04','rough_concrete','grey_plaster_02','fine_grained_wood','grass_ground']
 .flatMap(name=>['color','normal','roughness'].map(channel=>name+'_'+channel));

export function unpackScans(bytes){
 if(bytes.toString('ascii',0,4)!=='CAUM'||bytes.length<64)throw Error('无效的材质包');
 let start=64;
 const files=scans.map((id,i)=>{
  const n=bytes.readUInt32LE(4+i*4),src=bytes.subarray(start,start+n);
  if(n<4||src.length!==n||src.readUInt16BE()!==0xffd8||src.readUInt16BE(n-2)!==0xffd9)throw Error('材质包损坏 '+id);
  start+=n;
  return [id,src]
 });
 if(start!==bytes.length)throw Error('材质包长度错误');
 return files
}

export const runtimePath = a => 'runtime/v'+a.version+'/'+a.file;

export function downloadURL({version,file}){
 return 'https://github.com/Xu-pixel/cau-east-campus/releases/download/campus-assets-v'+version+'/'+file
}

export function validateManifest(doc) {
  const ids = new Set(Object.keys(targets)), files = new Set();
  if (doc.schema !== 4 || !Array.isArray(doc.assets)) throw Error('清单格式错误');
  for (const a of doc.assets) {
    const ext = ['roadMesh','insignia'].includes(a.id) ? 'bin' : targets[a.id]?.split('.').pop();
    if (a.blobPath !== runtimePath(a) || !ids.delete(a.id) || files.has(a.file) ||
        typeof a.version !== 'string' || !/^\d+\.\d+\.\d+$/.test(a.version) ||
        !/^[A-Za-z0-9][A-Za-z0-9_-]*-v\d+\.\d+\.\d+\.(bin|jpg|hdr)$/.test(a.file) ||
        !a.file.endsWith('-v' + a.version + '.' + ext) ||
        !Number.isSafeInteger(a.bytes) || a.bytes <= 0 || !/^[0-9a-f]{64}$/.test(a.sha256) ||
        a.url !== downloadURL(a)) {
      throw Error('清单条目无效或重复 ' + a.id);
    }
    files.add(a.file);
  }
  if (ids.size) throw Error('清单缺少 ' + [...ids].join(', '));
  return doc;
}

export const readManifest = () => validateManifest(JSON.parse(readFileSync(manifestPath, 'utf8')));

// Preview unpublished files without changing the pinned inputs.
export function candidate(old, file, bytes) {
  const match = /^([a-zA-Z0-9][a-zA-Z0-9_-]*)-v(\d+\.\d+\.\d+)\.(bin|jpg|hdr)$/.exec(file);
  const version = match?.[2];
  const next = version?.split('.').map(Number);
  const before = old.version.split('.').map(Number);
  const k = next?.findIndex((n,j) => n !== before[j]);
  if (!version || k < 0 || next[k] <= before[k] || !next.every(Number.isSafeInteger) ||
      !old.file.endsWith('.'+match[3]) || !bytes.length) {
    throw Error('请使用高于 ' + old.version + ' 的同类型素材，格式为 名称-vX.Y.Z.扩展名');
  }
  return {id:old.id,version,file,bytes:bytes.length,sha256:sha256(bytes)};
}

export function verify(a, bytes) {
  if (bytes.length !== a.bytes || sha256(bytes) !== a.sha256) {
    throw Error(a.file + ' 大小或 SHA-256 不匹配，请检查缓存文件和清单');
  }
  return bytes;
}

export function writeAtomic(path, bytes) {
  mkdirSync(dirname(path), {recursive: true});
  if (existsSync(path) && readFileSync(path).equals(bytes)) return;
  const tmp = path + '.' + randomUUID() + '.part';
  try {
    writeFileSync(tmp, bytes, {flag: 'wx'});
    renameSync(tmp, path);
  } finally {
    rmSync(tmp, {force: true});
  }
}

export async function download(a, request = fetch) {
  if (a.url !== downloadURL(a)) throw Error('下载地址与清单不符');
  for (let attempt = 0; ; attempt++) {
    try {
      const res = await request(a.url, {redirect:'follow', signal:AbortSignal.timeout(120000)});
      if (!res.ok) {
        await res.body?.cancel();
        if (res.status !== 429 && res.status < 500) throw Error('HTTP ' + res.status);
        throw new TypeError('HTTP ' + res.status);
      }
      return verify(a, Buffer.from(await res.arrayBuffer()));
    } catch (err) {
      const transient = err instanceof TypeError || err.name === 'TimeoutError';
      if (!transient || attempt >= 2) throw Error(a.url + ' ' + (err.cause?.message || err.message));
      await new Promise(done => setTimeout(done, 500 * 2 ** attempt));
    }
  }
}

export async function ensureAsset(asset, {offline=false, path=cacheFile(asset), request=fetch}={}) {
  if (existsSync(path)) {
    const bytes = readFileSync(path);
    try { return verify(asset, bytes); }
    catch (err) {
      if (offline) throw err;
      console.warn('缓存校验失败，重新下载', asset.file);
    }
  } else if (offline) throw Error('未找到 ' + path);
  console.log('↓', asset.file);
  const bytes = await download(asset, request);
  writeAtomic(path, bytes);
  return bytes;
}

// CAU1 stores an ordered JSON table and the raw binary sections, without base64.
export function sections(bytes) {
  const end = 8 + bytes.readUInt32LE(4);
  if (bytes.toString('ascii', 0, 4) !== 'CAU1' || end > bytes.length) throw Error('无效的 CAU1 文件头');
  const table = JSON.parse(bytes.toString('utf8', 8, end));
  const data = Object.create(null);
  let pos = end;
  for (const [name, size] of table) {
    if (!name || typeof name !== 'string' || name === '__proto__' || Object.hasOwn(data,name) ||
        !Number.isSafeInteger(size) || size <= 0 || pos + size > bytes.length) throw Error('无效的几何分段');
    data[name] = bytes.toString('base64', pos, pos + size);
    pos += size;
  }
  if (pos !== bytes.length || !table.length) throw Error('几何分段长度不符');
  return data;
}

export function buildInput(a, bytes) {
  if (!a.file.endsWith('.bin')) return bytes;
  if(a.id==='surfaces'){unpackScans(bytes);return bytes}
  const data = sections(bytes);
  if (a.id === 'roadMesh') {
    if (!data['连续沥青车道'] || !data['步行小路']) throw Error('路网缺少车道或步行小路');
    const cutouts = JSON.parse(readFileSync(join(root, 'grade/roadCutouts.json'), 'utf8'));
    return Buffer.from('export const omitted=new Set(' + JSON.stringify(cutouts) + ');\n' +
      'export const chunks=' + JSON.stringify(data) + ';\n');
  }
  if (!data.xy || !data.triangles || Object.keys(data).length !== 2) throw Error('盾徽缺少坐标或索引');
  // Inline only in the ignored build input.
  const template = readFileSync(join(root, 'grade/insignia.template.mjs'), 'utf8');
  if (!template.includes('{{xy}}') || !template.includes('{{triangles}}')) throw Error('缺少盾徽模板占位符');
  return Buffer.from(template.replace('{{xy}}', data.xy).replace('{{triangles}}', data.triangles));
}
