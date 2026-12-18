export const entries = [
  ['攀岩墙','climb','公三攀岩墙 · 四季光影'],
  ['金秋','autumn','东校区 · 金秋清晨'],
  ['光影优化','light','东校区 · 晨昏光影'],
  ['风与雪','wind','东校区 · 风与雪'],
  ['厚雪','snow','东校区 · 厚雪']
]
export function entryHtml(html, start) {
  const page = entries.find(([, key]) => key === start)
  if (!page) return html
  return html.replace('<html lang="zh-CN">','<html lang="zh-CN" data-start="'+start+'">')
    .replace('<title>东校区 · 四季光影','<title>'+page[2])
}
