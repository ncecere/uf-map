import { walking } from './walking.js'
import data from './public/campus.json' with { type: 'json' }
import assert from 'node:assert/strict'

const walk = walking(data)
const places = [
  data.stadiums[0],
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
console.log(count, 'walking routes passed')
