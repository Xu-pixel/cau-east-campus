import dayFile from './assets/kloofendal_48d_partly_cloudy_puresky_2k.hdr'
import duskFile from './assets/qwantani_sunset_puresky_1k.hdr'
import {download} from './download.mjs'

export async function resources(){
  const [day, dusk] = await Promise.all([download(dayFile), download(duskFile)])
  return {dayFile:day, duskFile:dusk}
}
