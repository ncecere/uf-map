import { writeFile } from 'node:fs/promises'
const get = async (url) => {
  const r = await fetch(url)
  if (!r.ok) throw Error(r.status)
  return r.json()
}
const data = await get('https://gnv.bitop.dev/data/campus.json')
const api = 'https://campusmap.ufl.edu/library/api/'
const rows = await get(api + 'searchBldg?srch=')
const directory = new Map(rows.map((r) => [r.BLDG, r]))
let matched = 0
for (const b of data.buildings) {
  const r = directory.get(b.uf)
  if (!r) continue
  const distance = Math.hypot(
    ((r.LON + 82.3745) * 3676.5) / 0.038 - b.cx,
    ((29.6545 - r.LAT) * 2432.6) / 0.022 - b.cy,
  )
  if (distance > 100) {
    delete b.uf
    delete b.ab
    delete b.ufn
    continue
  }
  b.ufn = r.BLDG_NAME
  b.ab = r.ABBREV
  matched++
}
for (const uf of [
  '0157',
  '0094',
  '0686',
  '0689',
  '1121',
  '0562',
  '0125',
  '1160',
  '0959',
  '0043',
  '0448',
]) {
  const r = await get(api + 'bldg?bldg=' + uf)
  const b =
    data.stadiums[['0157', '1121', '0562', '0125', '1160', '0959'].indexOf(uf)] ??
    data.buildings.find((b) => b.uf === uf)
  Object.assign(b, { uf, ab: r.ABBREV, ufn: r.NAME, address: r.ADDRESS1 })
}
console.log(matched, 'UF directory matches within 100 m')
await writeFile('public/campus.json', JSON.stringify(data))
