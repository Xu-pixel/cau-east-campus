import grassColor from './assets/grass_ground_diff_4k.jpg';
import grassNormal from './assets/grass_ground_nor_gl_2k.jpg';
import crackedFile from './assets/asphalt_02_diff_1k.jpg';
import dayFile from './assets/kloofendal_48d_partly_cloudy_puresky_2k.hdr';
import duskFile from './assets/qwantani_sunset_puresky_1k.hdr';

const inputs = {grassColor, grassNormal, crackedFile, dayFile, duskFile}
type Resources = Record<keyof typeof inputs, Uint8Array>
let pending: Promise<Resources> | undefined

// Vite supplies URLs. The standalone exporter embeds the same imports as bytes.
export function resources(): Promise<Resources> {
  return pending ??= readInputs()
}

async function readInputs(): Promise<Resources> {
  const names = Object.keys(inputs) as (keyof Resources)[]
  const data = {} as Resources
  let loaded = 0
  const status = document.getElementById('status')
  await Promise.all(names.map(async name => {
    const input: string | Uint8Array = inputs[name]
    if (typeof input !== 'string') {
      data[name] = input
      return
    }
    const response = await fetch(input)
    if (!response.ok) throw Error('素材读取失败 ' + name + ' (' + response.status + ')')
    data[name] = new Uint8Array(await response.arrayBuffer())
    loaded++
    if (status) status.textContent = '正在读取场景素材 · ' + loaded + ' / ' + names.length
  }))
  return data
}
