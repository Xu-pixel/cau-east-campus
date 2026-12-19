import assert from 'node:assert/strict'
import {readFileSync, readdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {extname} from 'node:path'
const read = path => readFileSync(new URL('../'+path,import.meta.url))
const files = readdirSync(new URL('../dist/assets/', import.meta.url))
const scripts = files.filter(f=>f.endsWith('.js')).map(f=>read('dist/assets/'+f).toString()).join('\n')
const inputs = JSON.parse(read('assets/manifest.json')).assets.filter(a=>/\.(jpg|hdr)$/i.test(a.file))
assert(inputs.length > 0)
for (const {id,file,sha256} of inputs) {
  const name = id.toLowerCase()+'-'+sha256.slice(0,12)+extname(file)
  assert.equal(createHash('sha256').update(read('dist/assets/'+name)).digest('hex'),sha256)
  assert(scripts.includes('/assets/'+name),name)
}
const {outputDirectory} = JSON.parse(read('vercel.json'))
assert.equal(outputDirectory, 'dist', 'Vercel must publish the Vite output directory')
const root = readdirSync(new URL('../dist/', import.meta.url)).sort()
assert.deepEqual(root, ['assets','index.html'])
assert(files.every(f => /-[a-zA-Z0-9_-]+\.(js|css|jpg|hdr)$/.test(f)))
const html = read('dist/index.html').toString()
const src = html.match(/src="\/assets\/([^"]+\.js)"/)?.[1]
assert(files.includes(src),src)
assert(!html.includes('data-start=') && !html.includes('data:image/'))
assert(files.some(f=>f.startsWith('three-webgpu-')))
assert(files.some(f=>f.startsWith('three-webgl-')))
console.log('One Vite entry, two rendering backends. Verified', inputs.length, 'textures and HDR files.')
