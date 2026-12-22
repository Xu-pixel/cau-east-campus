import { defineConfig, type Connect, type Plugin } from 'vite'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { extname, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { publicRuntime } from './scripts/public-vite.mjs'
import manifest from './assets/manifest.json'

const repo = import.meta.dirname
const root = resolve(repo, 'seasons')
const outDir = resolve(repo, 'dist')

// Keep existing bookmarks on the single entry without shipping a second HTML file.
const legacyWebGL: Connect.NextHandleFunction = (req, _res, next) => {
  req.url = req.url?.replace(/^\/webgl\.html(?=\?|$)/, '/index.html')
  next()
}

function campus(): Plugin {
  return {
    name: 'campus',
    enforce: 'pre',
    // HDRLoader only uses core types. Resolve it against the active WebGPU graph
    // so its re-exports don't pull WebGLRenderer into the WebGPU startup path.
    resolveId(source, importer) {
      if (source === 'three' && importer?.endsWith('/loaders/HDRLoader.js'))
        return this.resolve('three/webgpu', importer)
    },
    load(id) {
      if (id.endsWith('.wgsl')) return 'export default ' + JSON.stringify(readFileSync(id,'utf8'))
    },
    configurePreviewServer(server) {
      server.middlewares.use(legacyWebGL)
    },
    configureServer(server) {
      server.middlewares.use(legacyWebGL)
      // Development utility only. No board page or task data in the public build.
      server.middlewares.use('/__board', async (_, res, next) => {
        try {
          const {board} = await import(pathToFileURL(resolve(repo,'scripts/board.mjs')).href)
          res.setHeader('Content-Type','text/html; charset=utf-8')
          res.end(board())
        } catch (error) { next(error) }
      })
    }
  }
}

export default defineConfig(({mode})=>({
  root, publicDir:false, assetsInclude:['**/*.hdr','**/*.bin'], plugins:[mode==='blob' && publicRuntime(),campus()],
  // Workers have a separate plugin graph. Resolve the same pinned road and
  // shield meshes there, including their top-level async loads in Blob mode.
  worker:{format:'es',plugins:()=>mode==='blob'?[publicRuntime()]:[]},
  server:{fs:{allow:[repo]}},
  resolve:{dedupe:['three']},
  esbuild:{keepNames:true},
  build:{
    target:'es2022', outDir, emptyOutDir:true, assetsInlineLimit:0,
    rollupOptions:{output:{
      hoistTransitiveImports:false,
      banner:'/*!\n' + readFileSync(resolve(repo,'grade/vendor/THREE-LICENSE.txt'),'utf8') + '\n*/',
      manualChunks(id) {
        if (id.endsWith('/three/build/three.core.js')) return 'three-core'
        if (id.endsWith('/three/build/three.webgpu.js')) return 'three-webgpu'
        if (id.endsWith('/three/build/three.module.js')) return 'three-webgl'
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
}))
