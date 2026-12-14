import { ringBBox } from './network/grid.js'
import { walking } from './walking.js'
import campus from './public/campus.json' with { type: 'json' }
import district from './public/gainesville.json' with { type: 'json' }
import { combine } from './world.js'
import assert from 'node:assert/strict'

const data = combine(campus, district)

const walk = walking(data)
const places = [
  data.stadiums[0],
  ...district.buildings.filter((b) => b.model && b.n),
  ...[66, 1, 677, 1869, 17, 319, 104, 343, 70, 4, 85, 1733].map((id) =>
    data.buildings.find((b) => b.id === id),
  ),
]
let count = 0
for (const from of places)
  for (const to of places) {
    if (from === to) continue
    for (const avoid of [false, true]) {
      const result = walk(from, to, avoid)
      assert.ok(result, from.n + ' → ' + to.n)
      assert.ok(result.pts.every(Number.isFinite) && result.length > 0 && result.seconds > 0)
      if (avoid) assert.ok(result.legs.every((leg) => leg.e.k !== 'steps'))
      count++
    }
  }
const theater = district.buildings.find((b) => b.id === 388814161)
for (const name of [
  'Lot F – UF Innovate',
  'Lot G – UF Innovate',
  'Springhill Park',
  'T.B. McPherson Recreation Complex',
  'Andrew R. Mickle, Sr. Pool',
  'Abraham Lincoln Middle School',
  'Wawa',
  'East Campus Office Building',
  'Regal Butler Town Center',
  'Shoppes at Thornebrook',
  'Whole Foods Market',
  "Satchel's Pizza",
]) {
  const place = [...district.areas, ...district.buildings].find((p) => p.n === name)
  assert.ok(place, name)
  const [x, z, X, Z] = ringBBox(place.p[0])
  for (const avoid of [false, true]) {
    const result = walk(theater, { cx: (x + X) / 2, cy: (z + Z) / 2, ...place }, avoid)
    assert.ok(result?.length > 0, name)
    if (avoid) assert.ok(result.legs.every((leg) => leg.e.k !== 'steps'))
    count++
  }
}
console.log(count, 'walking routes passed')
