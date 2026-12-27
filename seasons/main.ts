import {inject} from '@vercel/analytics'
import {installChrome} from './chromeLocale.mjs'
import {needWelcome,openEntrance,pendingEntrance} from './arrival.mjs'
import {restartScene,takeRecovery} from './recovery.mjs'
import {browserHint,detectDevice} from './qualityPlan.mjs'
import {startLoader,previewLoader,advance,fail} from './loader.mjs'
import starterURL from './assets/starter.bin'
import {download} from './download.mjs'
import {shield,shieldOutline,wordmark} from './cauMarks.mjs'

document.getElementById('die')!.setAttribute('d',shieldOutline)
document.getElementById('crest')!.setAttribute('d',shield)
document.getElementById('university')!.setAttribute('d',wordmark)
installChrome()

const status = document.querySelector<HTMLElement>('#status')!
const progress = document.querySelector<HTMLElement>('#progress')!
// Fullscreen must start during a real click. A direct exhibition link can
// still fill the viewport without asking for permission or losing playback.
let ownScreen = false
let requestingScreen = false
document.addEventListener('campus:showcase', async () => {
  if (document.fullscreenElement || !document.fullscreenEnabled || !navigator.userActivation?.isActive) return
  ownScreen = true
  if (requestingScreen) return
  requestingScreen = true
  try {
    await document.documentElement.requestFullscreen()
    // The visitor can leave the film before fullscreen is granted.
    if (!ownScreen && document.fullscreenElement === document.documentElement) await document.exitFullscreen()
  } catch { ownScreen = false }
  finally { requestingScreen = false }
})
document.addEventListener('campus:showcase-cancel', () => {
  if (ownScreen && document.fullscreenElement) void document.exitFullscreen().catch(() => {})
  ownScreen = false
})
document.addEventListener('fullscreenchange', () => {
  if (ownScreen && !document.fullscreenElement) {
    ownScreen = false
    document.dispatchEvent(new Event('campus:exit-showcase'))
  }
})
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

function retryEntry(target:URL,device:Device|undefined,options?:Graphics) {
  const entrance=pendingEntrance()
  const snapshot=entrance ? {entrance,graphics:options} : recovery?.snapshot
  return restartScene(target.href,{device,webgl:target.searchParams.get('renderer')==='webgl',recovery},snapshot)
}

async function starter(){
  const bytes = await download(starterURL,'high',35000,(received:number,total:number)=>{
    if(progress.hidden)return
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
  // A failed parallel module import owns the error text until a retry.
  if(!progress.hidden) {
    advance(21)
    status.textContent = '正在加载三维引擎'
  }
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
    requested ?? detectDevice(webgl ? null : browserHint('gpu'),{
      touch:matchMedia('(pointer:coarse)').matches,
      memory:browserHint('deviceMemory'),threads:browserHint('hardwareConcurrency')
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
    retryEntry(next,device,options)
  },{device,options,recovery})
}
function beginScene(requested?:Device, options?:Graphics) {
  // Keep new tabs as plain, stateless links. A retry in the current tab
  // resumes the selected entrance, role or route just like a device restore.
  document.addEventListener('click', event=>{
    if (event.defaultPrevented || event.button!==0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return
    // A same-URL anchor with a camera fragment does not retry the request.
    const link=event.target instanceof Element && event.target.closest<HTMLAnchorElement>('#aRetry,#aLite,#retry,#fallback')
    if (link && retryEntry(new URL(link.href),requested,options)) event.preventDefault()
  })
  // Device presets set resource budgets independently of the renderer.
  const webgl = compat || !browserHint('gpu')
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
  startLoader(requested==='mobile'||!!recovery)
  if (url.searchParams.get('preview') === 'loader') {
    previewLoader()
  } else launch(webgl,requested,options).catch(error => {
    fail(error, '校园资源加载失败，请重新加载。')
  })
}
if (recovery) beginScene(recovery.device)
else if (needWelcome(url)) openEntrance(beginScene, preset, url.searchParams.get('map') === '1')
else beginScene(chosen)
