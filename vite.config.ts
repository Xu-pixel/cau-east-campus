import { defineConfig, type Plugin } from 'vite'
import { createHash } from 'node:crypto'
import { copyFileSync, createReadStream, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { extname, resolve } from 'node:path'
import { entries, entryHtml } from './seasons/entries.mjs'
import manifest from './assets/manifest.json'

const repo = import.meta.dirname
const root = resolve(repo, 'seasons')
const outDir = resolve(repo, 'dist/site')
const fallback = resolve(repo, '../outputs/东校区漫游·男生楼与道路.html')
const hasFallback = existsSync(fallback)
const routes = new Map([['', 'snow'], ['cinema', ''], ...entries
  .filter(([, key]) => key !== 'snow').map(([, key]): [string,string] => [key,key])])

function campus(): Plugin {
  return {
    name: 'campus',
    enforce: 'pre',
    load(id) {
      if (id.endsWith('.wgsl')) return 'export default ' + JSON.stringify(readFileSync(id,'utf8'))
    },
    configureServer(server) {
      if (hasFallback) server.middlewares.use('/webgl.html', (_, res) => {
        res.setHeader('Content-Type','text/html; charset=utf-8')
        createReadStream(fallback).pipe(res)
      })
    },
    transformIndexHtml(html, ctx) {
      const path = (ctx.originalUrl || ctx.path).split('?')[0].replace(/index\.html$/, '').replaceAll('/', '')
      html = html.replace('东校区漫游·男生楼与道路.html','/webgl.html')
        .replace('打开同目录的 WebGL','打开 WebGL')
        .replace('</head>', '<link rel="icon" href="data:,"></head>')
      if (!hasFallback) html = html.replace('<a id="fallback"', '<a style="display:none" id="fallback"')
      return ctx.server ? entryHtml(html,routes.get(path)) : html
    },
    writeBundle() {
      const base = readFileSync(resolve(outDir,'index.html'), 'utf8')
      for (const [path,key] of routes) {
        const dir = resolve(outDir,path)
        mkdirSync(dir,{recursive:true})
        writeFileSync(resolve(dir,'index.html'),entryHtml(base,key))
      }
      if (hasFallback) copyFileSync(fallback,resolve(outDir,'webgl.html'))
    }
  }
}

export default defineConfig({
  root, publicDir:false, assetsInclude:['**/*.hdr'], plugins:[campus()],
  server:{fs:{allow:[repo]}},
  resolve:{dedupe:['three']},
  esbuild:{keepNames:true},
  build:{
    target:'es2022', outDir, emptyOutDir:true, assetsInlineLimit:0,
    rollupOptions:{output:{
      banner:'/*!\n' + readFileSync(resolve(repo,'grade/vendor/THREE-LICENSE.txt'),'utf8') + '\n*/',
      manualChunks(id) {
        if (id.includes('/node_modules/three/')) return 'three'
        if (id.endsWith('/generated/roadMesh.mjs')) return 'roads'
        if (id.endsWith('/generated/insignia.mjs')) return 'shield'
      },
      assetFileNames(info) {
        // Keep previously deployed URLs when the bytes are unchanged.
        const sha = createHash('sha256').update(info.source).digest('hex')
        const asset = manifest.assets.find(a => a.sha256 === sha)
        return asset ? 'assets/' + asset.id.toLowerCase() + '-' + sha.slice(0,12) + extname(asset.file)
          : 'assets/[name]-[hash][extname]'
      }
    }}
  }
})
