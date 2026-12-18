import {resources} from './resources'

const status = document.querySelector<HTMLElement>('#status')!
function fail(message: string) {
  status.textContent = message
  document.getElementById('progress')!.hidden = true
  document.getElementById('fallback')!.hidden = false
}

async function launch() {
  if (!('gpu' in navigator) || !Reflect.get(navigator, 'gpu')) {
    fail('当前浏览器未启用 WebGPU，可打开下方流畅版。')
    return
  }
  status.textContent = '正在读取场景素材'
  const [app] = await Promise.all([import('./app.mjs'), resources()])
  status.textContent = '正在初始化 WebGPU'
  app.boot()
}
launch().catch(error => {
  console.error(error)
  fail('场景加载失败，请刷新页面重试。')
})
