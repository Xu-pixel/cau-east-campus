import dayFile from './assets/kloofendal_48d_partly_cloudy_puresky_2k.hdr'
import duskFile from './assets/qwantani_sunset_puresky_1k.hdr'
import {download} from './download.mjs'

export async function resources(){
  const [day, dusk] = await Promise.allSettled([download(dayFile), download(duskFile)])
  if (day.status === 'rejected') throw day.reason
  if (dusk.status === 'rejected') throw dusk.reason
  return {dayFile:day.value, duskFile:dusk.value}
}
