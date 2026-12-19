export {}
const status = document.querySelector<HTMLElement>('#status')!
const url = new URL(location.href)
const webgl = url.searchParams.get('renderer') === 'webgl' || url.pathname === '/webgl.html' || !Reflect.get(navigator, 'gpu')
const fallback = document.querySelector<HTMLAnchorElement>('#fallback')!
url.searchParams.set('renderer','webgl')
fallback.href = url.href
if (webgl) fallback.remove()

async function launch() {
  status.textContent = webgl ? '正在初始化 WebGL' : '正在读取场景素材'
  const [app] = await Promise.all([
    import('./app.mjs'),
    webgl ? undefined : import('./resources').then(m => m.resources())
  ])
  status.textContent = webgl ? '正在初始化 WebGL' : '正在初始化 WebGPU'
  app.boot(webgl)
}
launch().catch(error => {
  console.error(error)
  status.textContent = '场景加载失败，请刷新页面重试。'
  document.getElementById('progress')!.hidden = true
  fallback.hidden = false
})
