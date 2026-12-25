import {inject} from '@vercel/analytics'
import {needWelcome,openEntrance} from './arrival.mjs'
import {takeRecovery} from './recovery.mjs'
import {detectDevice} from './qualityPlan.mjs'
import {startLoader,previewLoader,advance,fail} from './loader.mjs'
import starterURL from './assets/starter.bin'
import {download} from './download.mjs'
import {shield,shieldOutline,wordmark} from './cauMarks.mjs'

document.getElementById('die')!.setAttribute('d',shieldOutline)
document.getElementById('crest')!.setAttribute('d',shield)
document.getElementById('university')!.setAttribute('d',wordmark)

const status = document.querySelector<HTMLElement>('#status')!
const url = new URL(location.href)
if (import.meta.env.MODE === 'blob' && url.protocol === 'https:' && url.searchParams.get('preview') !== 'loader') {
  inject()
}

const renderer = url.searchParams.get('renderer')
type Device = 'mobile' | 'laptop' | 'desktop'
type Graphics = {quality:string, ground:string}
const profile = url.searchParams.get('device')
const chosen = profile === 'mobile' || profile === 'laptop' || profile === 'desktop' ? profile : undefined
const compat = renderer === 'webgl' || url.pathname === '/webgl.html'
const preset = chosen ?? (compat ? 'mobile' : renderer === 'webgpu' ? 'auto' : undefined)
const recovery = takeRecovery()

async function starter(){
  const bytes = await download(starterURL,'high',35000,(received:number,total:number)=>{
    if(total>0)advance(5+Math.round(15*Math.min(1,received/total)))
    status.textContent = '正在加载基础材质 · '+(received/1e6).toFixed(1)+' MB'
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
  advance(21)
  status.textContent = '正在加载三维引擎'
  return parts
}

// Keep Vite's preload lists scoped to the active renderer.
async function preloadRenderer(webgl:boolean){
  if(webgl) await import('./webgl/engine.mjs')
  else await import('./engine.mjs')
}

async function launch(webgl:boolean, requested?:Device, options?:Graphics) {
  const [app,preview,device] = await Promise.all([
    import('./app.mjs'), starter(),
    requested ?? detectDevice(webgl ? null : Reflect.get(navigator,'gpu'),{
      touch:matchMedia('(pointer:coarse)').matches,
      memory:Reflect.get(navigator,'deviceMemory'),threads:navigator.hardwareConcurrency
    }),
    preloadRenderer(webgl)
  ])
  advance(26)
  status.textContent = '正在初始化渲染器'
  app.boot(webgl,preview,()=>{
    // Three may have claimed a canvas context before failing. Start with
    // a fresh canvas once, keeping the scene, query and photo bookmark.
    status.textContent='正在切换到 WebGL 流畅版'
    const next=new URL(location.href)
    next.searchParams.set('renderer','webgl')
    next.searchParams.set('device',device)
    location.replace(next.href)
  },{device,options,recovery})
}
function beginScene(requested?:Device, options?:Graphics) {
  // Device presets set resource budgets independently of the renderer.
  const webgl = compat || !Reflect.get(navigator,'gpu')
  const fallback = document.querySelector<HTMLAnchorElement>('#fallback')!
  const glURL = new URL(location.href)
  glURL.searchParams.set('renderer','webgl')
  if (requested) glURL.searchParams.set('device',requested)
  fallback.href = glURL.href
  document.querySelector<HTMLAnchorElement>('#retry')!.href = location.href
  if (webgl) fallback.remove()
  else if (url.searchParams.get('preview') !== 'loader') {
    setTimeout(()=>{
      const loader=document.getElementById('loader')!
      if (!loader.hidden && !loader.classList.contains('opening')) fallback.hidden=false
    },12000)
  }
  startLoader()
  if (url.searchParams.get('preview') === 'loader') {
    previewLoader()
  } else launch(webgl,requested,options).catch(error => {
    fail(error, '校园资源加载失败，请重新加载。')
  })
}
if (recovery) beginScene(recovery.device)
else if (needWelcome(url)) openEntrance(beginScene, preset, url.searchParams.get('map') === '1')
else beginScene(chosen)
