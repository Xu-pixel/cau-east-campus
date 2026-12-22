import starterURL from './assets/starter.bin'
import {download} from './download.mjs'
import {shield,shieldOutline,wordmark} from './cauMarks.mjs'

document.getElementById('die')!.setAttribute('d',shieldOutline)
document.getElementById('crest')!.setAttribute('d',shield)
document.getElementById('university')!.setAttribute('d',wordmark)

const status = document.querySelector<HTMLElement>('#status')!
const url = new URL(location.href)
const webgl = url.searchParams.get('renderer') === 'webgl' || url.pathname === '/webgl.html' || !Reflect.get(navigator, 'gpu')
const fallback = document.querySelector<HTMLAnchorElement>('#fallback')!
const retry = document.querySelector<HTMLAnchorElement>('#retry')!
retry.href = location.href
url.searchParams.set('renderer','webgl')
fallback.href = url.href
if (webgl) fallback.remove()

async function starter(){
  const bytes = await download(starterURL,'high',35000,(received:number)=>{
    status.textContent = '正在读取基础材质 · '+(received/1e6).toFixed(1)+' MB'
  })
  const header = new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength)
  if (header.getUint32(0)!==0x43415531) throw Error('首屏包无效')
  const parts:Uint8Array[] = []
  let offset = 80
  for(let i=0;i<19;i++){
    const size = header.getUint32(4+i*4,true)
    parts.push(bytes.subarray(offset,offset+size))
    offset+=size
  }
  if (offset!==bytes.length) throw Error('首屏包不完整')
  status.textContent = '正在加载三维引擎'
  return parts
}

// Keep Vite's preload lists scoped to the active renderer.
async function preloadRenderer(){
  if(webgl) await import('./webgl/engine.mjs')
  else await import('./engine.mjs')
}

async function launch() {
  const [app,preview] = await Promise.all([
    import('./app.mjs'), starter(),
    preloadRenderer()
  ])
  status.textContent = webgl ? '正在初始化 WebGL' : '正在初始化 WebGPU'
  app.boot(webgl,preview)
}
launch().catch(error => {
  console.error(error)
  status.textContent = navigator.onLine ? '校园资源加载失败，请重新加载。' : '网络已断开，请恢复连接后重试。'
  document.getElementById('progress')!.hidden = true
  fallback.hidden = false
  retry.hidden = false
})
