import {declarations} from './intake.mjs'
import {tatamiIds,barkIds} from './tatami.mjs'
import {scans} from './asset-lib.mjs'
import assert from 'node:assert/strict'
import {readFileSync, readdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {extname} from 'node:path'
const read = path => readFileSync(new URL('../'+path,import.meta.url))
const files = readdirSync(new URL('../dist/assets/', import.meta.url))
const scripts = files.filter(f=>f.endsWith('.js')).map(f=>read('dist/assets/'+f).toString()).join('\n')
const manifest = JSON.parse(read('assets/manifest.json'))
const pending = process.env.CAU_PREVIEW_ASSETS==='1' ? declarations(manifest) : []
const inputs = manifest.assets.map(a=>pending.find(r=>r.a.id===a.id)?.a??a).filter(a=>/\.(jpg|hdr)$/i.test(a.file))
assert(inputs.length > 0)
for (const {id,file,sha256} of inputs) {
  const name = id.toLowerCase()+'-'+sha256.slice(0,12)+extname(file)
  assert.equal(createHash('sha256').update(read('dist/assets/'+name)).digest('hex'),sha256)
  assert(scripts.includes('/assets/'+name),name)
}
const packed=files.some(f=>f.startsWith('tatami-'))
const bank=packed?[...tatamiIds,...scans.slice(9)]:scans
const bark=files.some(f=>f.startsWith('bark-start-'));
for(const id of bark?[...bank,...barkIds]:bank){
  const matches=files.filter(f=>f.startsWith(id+'-')&&/^[\w-]{8}\.jpg$/.test(f.slice(id.length+1)))
  assert.equal(matches.length,1,id)
  const content=read('dist/assets/'+matches[0])
  assert(content.equals(read('seasons/assets/'+id+'.jpg')),id)
  const {width,height}=await new Bun.Image(content).metadata()
  const size=tatamiIds.includes(id)||barkIds.includes(id)?2048:1024
  assert.deepEqual([width,height],[size,size],id)
  assert(scripts.includes('/assets/'+matches[0]),id)
}
console.log('Verified',packed?'six Tatami and two original':'five original','1024² surface sets and the separate road fissure map.')
const {outputDirectory} = JSON.parse(read('vercel.json'))
assert.equal(outputDirectory, 'dist', 'Vercel must publish the Vite output directory')
const root = readdirSync(new URL('../dist/', import.meta.url)).sort()
assert.deepEqual(root, ['assets','index.html'])
assert(files.every(f => /-[a-zA-Z0-9_-]+\.(js|css|jpg|hdr|bin)$/.test(f)))
const binaries=files.filter(f=>f.endsWith('.bin'))
assert(!binaries.some(f=>f.startsWith('irradiance-')),'The aggregate light pack is for offline validation only')
const startup=binaries.filter(f=>f.startsWith('starter-'))
assert.equal(startup.length,1)
const entry=read('dist/assets/'+startup[0])
assert(entry.length<2_000_000&&entry.toString('ascii',0,4)==='CAU1')
const hash=bytes=>createHash('sha256').update(bytes).digest('hex')
const volumes=new Set()
for(const file of binaries.filter(f=>!f.startsWith('starter-'))){
 const chunk=read('dist/assets/'+file)
 assert(scripts.includes('/assets/'+file),file)
 assert(chunk.length<1_000_000,file)
 volumes.add(hash(chunk))
}
const field=read('seasons/assets/irradiance.bin')
const offset=i=>field.readUInt32LE(40+4*i)
for(let i=0;i<field.readUInt16LE(6)+1;i++){
 assert(volumes.has(hash(field.subarray(offset(i),offset(i+1)))),'Missing or changed lighting data '+i)
}
console.log('Verified every baked volume and the shadow atlas against the local bake.')
const html = read('dist/index.html').toString()
const src = html.match(/src="\/assets\/([^"]+\.js)"/)?.[1]
assert(files.includes(src),src)
assert(!html.includes('data-start=') && !html.includes('data:image/'))
assert(files.some(f=>f.startsWith('three-webgpu-')))
assert(files.some(f=>f.startsWith('three-webgl-')))
console.log('One Vite entry, two rendering backends. Verified', inputs.length, 'textures and HDR files.')
