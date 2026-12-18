import { createHash, randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = fileURLToPath(new URL('../', import.meta.url));
export const manifestPath = join(root, 'assets', 'manifest.json');
// Use a sibling of the checkout so git clean and branch changes leave the cache alone.
export const cache = resolve(process.env.CAU_ASSET_DIR || join(root, '../outputs/CAU-East-Campus-Assets'));
export const targets = {
  grassColor: 'seasons/assets/grass_ground_diff_4k.jpg',
  grassNormal: 'seasons/assets/grass_ground_nor_gl_2k.jpg',
  asphalt: 'seasons/assets/asphalt_02_diff_1k.jpg',
  skyDay: 'seasons/assets/kloofendal_48d_partly_cloudy_puresky_2k.hdr',
  skySunset: 'seasons/assets/qwantani_sunset_puresky_1k.hdr',
  roadMesh: 'grade/generated/roadMesh.mjs',
  insignia: 'grade/generated/insignia.mjs'
};

export const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
export const cacheFile = a => join(cache, 'v' + a.version, a.file);

export function fileId(view) {
  const m = /^https:\/\/drive\.google\.com\/file\/d\/([A-Za-z0-9_-]+)\/view(?:\?[^#\s]*)?$/.exec(view);
  if (!m) throw Error('需要 Google Drive 单个文件的查看链接');
  return m[1];
}

export function downloadURL(view, name) {
  return 'https://www.googleapis.com/drive/v3/files/' + fileId(view) + '?alt=media#' + name;
}

export function validateManifest(doc) {
  const ids = new Set(Object.keys(targets)), files = new Set(), urls = new Set();
  if (doc.schema !== 1 || typeof doc.bundleVersion !== 'string' || !/^\d{1,8}\.\d{1,8}\.\d{1,8}$/.test(doc.bundleVersion) || !Array.isArray(doc.assets)) throw Error('清单格式错误');
  for (const a of doc.assets) {
    const ext = ['roadMesh','insignia'].includes(a.id) ? 'bin' : targets[a.id]?.split('.').pop();
    if (!ids.delete(a.id) || files.has(a.file) || urls.has(fileId(a.view)) ||
        !/^\d+\.\d+\.\d+$/.test(a.version) ||
        !/^[A-Za-z0-9][A-Za-z0-9_-]*-v\d+\.\d+\.\d+\.(bin|jpg|hdr)$/.test(a.file) ||
        !a.file.endsWith('-v' + a.version + '.' + ext) ||
        !Number.isSafeInteger(a.bytes) || a.bytes <= 0 || !/^[0-9a-f]{64}$/.test(a.sha256) ||
        a.url !== downloadURL(a.view, a.file)) {
      throw Error('清单条目无效或重复 ' + a.id);
    }
    files.add(a.file);
    urls.add(fileId(a.view));
  }
  if (ids.size) throw Error('清单缺少 ' + [...ids].join(', '));
  return doc;
}

export const readManifest = () => validateManifest(JSON.parse(readFileSync(manifestPath, 'utf8')));

// Contributors can build a candidate locally without inventing a Drive ID.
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

// The signed-in browser link is never fetched as a binary file. Only send credentials
// to the fixed Drive API origin. The URL fragment carries the human-readable filename.
export async function download(a, token, request = fetch) {
  if (!token) throw Error('缺少 ' + a.file + '。协作者可运行 npm run assets:import -- 素材包.zip。' +
    '维护者可下载 ' + a.view + ' 至 ' + cacheFile(a) + '，或在本地提供临时 GOOGLE_DRIVE_ACCESS_TOKEN');
  const url = downloadURL(a.view, a.file);
  if (url !== a.url) throw Error('下载地址与清单不符');
  const response = await request(url, {
    headers: {Authorization: 'Bearer ' + token},
    redirect: 'error', signal: AbortSignal.timeout(120000)
  });
  if (!response.ok) throw Error(a.file + ' 下载失败，HTTP ' + response.status + '，请核对 Drive 授权和配额');
  return verify(a, Buffer.from(await response.arrayBuffer()));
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
  const data = sections(bytes);
  if (a.id === 'roadMesh') {
    if (!data['连续沥青车道'] || !data['步行小路']) throw Error('路网缺少车道或步行小路');
    const cutouts = JSON.parse(readFileSync(join(root, 'grade/roadCutouts.json'), 'utf8'));
    return Buffer.from('export const omitted=new Set(' + JSON.stringify(cutouts) + ');\n' +
      'export const chunks=' + JSON.stringify(data) + ';\n');
  }
  if (!data.xy || !data.triangles || Object.keys(data).length !== 2) throw Error('盾徽缺少坐标或索引');
  // Inline only in the ignored build input. Preserve the original offline bundle byte for byte.
  const template = readFileSync(join(root, 'grade/insignia.template.mjs'), 'utf8');
  if (!template.includes('{{xy}}') || !template.includes('{{triangles}}')) throw Error('缺少盾徽模板占位符');
  return Buffer.from(template.replace('{{xy}}', data.xy).replace('{{triangles}}', data.triangles));
}
