import assert from 'node:assert/strict'
import {readFileSync, readdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {extname} from 'node:path'
const read = path => readFileSync(new URL('../'+path,import.meta.url))
const files = readdirSync(new URL('../dist/site/assets/', import.meta.url))
const scripts = files.filter(f=>f.endsWith('.js')).map(f=>read('dist/site/assets/'+f).toString()).join('\n')
const inputs = JSON.parse(read('assets/manifest.json')).assets.filter(a=>/\.(jpg|hdr)$/i.test(a.file))
assert(inputs.length > 0)
for (const {id,file,sha256} of inputs) {
  const name = id.toLowerCase()+'-'+sha256.slice(0,12)+extname(file)
  assert.equal(createHash('sha256').update(read('dist/site/assets/'+name)).digest('hex'),sha256)
  assert(scripts.includes('/assets/'+name),name)
}
const sources = new Set()
for (const route of ['', 'wind','autumn','light','climb','cinema']) {
  const html = read('dist/site/'+(route ? route+'/' : '')+'index.html').toString()
  assert.equal(html.match(/data-start="([^"]+)"/)?.[1],route==='cinema'?undefined:route||'snow')
  const src = html.match(/src="\/assets\/([^"]+\.js)"/)?.[1]
  assert(files.includes(src),route)
  sources.add(src)
}
assert.equal(sources.size,1)
console.log('6 entries share one loader. Verified', inputs.length, 'textures and HDR files.')
