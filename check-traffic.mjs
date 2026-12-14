import { deckHeight } from './overpass.js'
import assert from 'node:assert/strict'
import campus from './public/campus.json' with { type: 'json' }
import district from './public/gainesville.json' with { type: 'json' }
import { combine, width, depth, margin, mapWest, mapNorth } from './world.js'
import { traffic } from './traffic.js'

const data = combine(campus, district)

let seed = 9453
const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296

// Road splits (even tiny ones) must not pull cars toward the yellow line.
const straight = traffic(
  {
    paths: [],
    roads: [0, 90, 91, 92, 160].map((x, i) => ({
      p: [x, 0, [90, 91, 92, 160, 240][i], 0],
      k: 'primary',
      w: 7,
      n: 'Test Road',
    })),
  },
  random,
)
let crossings = 0
for (const car of straight.actors) car.initial = car.e
for (let i = 0; i < 600; i++) {
  straight.update(1 / 60, i / 60)
  for (const car of straight.actors) {
    if (car.x < 16 || car.x > 224) continue
    if (car.initial !== car.e) crossings++
    assert.ok(Math.abs(car.z - car.dir * 1.75) < 1e-6)
  }
}
assert.ok(crossings > 0)

// Four equal approaches, deterministic through routes. The first green
// serves opposing traffic. The second releases a standing queue in pairs.
const signal = traffic(
  {
    roads: [
      [-150, 0, 0, 0],
      [150, 0, 0, 0],
      [0, -150, 0, 0],
      [0, 150, 0, 0],
    ].map((p, i) => ({ k: 'primary', n: i < 2 ? 'East' : 'North', w: 10, p })),
    paths: [{ sg: 1, s: 'c', p: [9, -7, 9, 7] }],
  },
  () => 0.2,
)
const approaches = signal.graph.edges.map((edge) => signal.actors.filter((car) => car.e === edge))
assert.equal(signal.junctions.length, 1)
let opposing = false,
  following = false
for (let frame = 0; frame < 30 * 33; frame++) {
  signal.update(1 / 30, frame / 30)
  const [west, east, north, south] = approaches
  if (signal.junctions[0].lamps[1] === 'r') {
    assert.ok(north.every((car) => car.z < -8) && south.every((car) => car.z > 8))
  }
  const moving = (car) => Math.hypot(car.x, car.z) < 8 && car.speedNow > 1
  opposing ||= west.some(moving) && east.some(moving)
  following ||= north.filter(moving).length >= 2 && south.some(moving)
}
assert.ok(opposing, 'Opposing through movements must be able to share a green')
assert.ok(following, 'Following traffic should enter before the leader leaves the junction')

// With a median, drivers must share the entire connecting segment.
const divided = traffic(
  {
    roads: [
      [-156, 0, -6, 0],
      [156, 0, 6, 0],
      [-6, -150, -6, 0],
      [6, 150, 6, 0],
      [-6, 0, 6, 0],
    ].map((p, i) => ({ k: 'primary', n: i === 2 || i === 3 ? 'North' : 'East', w: 10, p })),
    paths: [{ sg: 1, s: 'c', p: [15, -7, 15, 7] }],
  },
  () => 0.2,
)
const [median] = divided.junctions[0].internal
let shared = false
for (let frame = 0; frame < 180; frame++) {
  divided.update(1 / 30, frame / 30)
  const crossing = divided.actors.filter((o) => o.e.id === median && o.speedNow > 1)
  shared ||= crossing.some((o) => o.dir === 1) && crossing.some((o) => o.dir === -1)
}
assert.ok(shared, 'Opposing lanes can use the median at the same time')

seed = 9453
const cars = traffic(data, random)
function checkSpacing() {
  const grid = new Map()
  for (const a of cars.actors) {
    const x = Math.floor(a.x / 2.2),
      z = Math.floor(a.z / 2.2)
    for (let i = x - 1; i <= x + 1; i++)
      for (let j = z - 1; j <= z + 1; j++)
        for (const b of grid.get(i * 10000 + j) || []) {
          const distance = Math.hypot(
            a.x - b.x,
            a.z - b.z,
            deckHeight(a.x, a.z, a.e.road) - deckHeight(b.x, b.z, b.e.road),
          )
          assert.ok(distance >= 2.2, 'Overlapping vehicles on ' + a.e.id + ' and ' + b.e.id)
        }
    const id = x * 10000 + z
    if (!grid.has(id)) grid.set(id, [])
    grid.get(id).push(a)
  }
}
const prev = cars.actors.map(({ x, z, angle, e }) => ({ x, z, angle, e, dx: 0, dz: 0 }))
let transitions = 0,
  peak = 0
for (let frame = 0; frame < 3600; frame++) {
  cars.update(1 / 30, frame / 30)
  checkSpacing()
  cars.actors.forEach(({ x, z, angle, e, dir, bus }, i) => {
    const r = bus ? 5.6 : 2.75
    assert.ok(
      x - r >= mapWest - margin &&
        z - r >= mapNorth - margin &&
        x + r <= mapWest + width - margin &&
        z + r <= mapNorth + depth - margin,
    )

    const last = prev[i],
      dx = x - last.x,
      dz = z - last.z
    if (last.e !== e) transitions++
    assert.ok(!e.oneway || dir === 1)
    assert.ok(Math.abs(angle - last.angle) <= 1.61 / 30)
    const step = Math.hypot(dx, dz)
    assert.ok(step < 0.5)
    if (step > 1 / 30) assert.ok((Math.cos(angle) * dx + Math.sin(angle) * dz) / step > Math.cos(Math.PI / 4))
    peak = Math.max(peak, step)
    assert.ok(Math.hypot(dx - last.dx, dz - last.dz) < 0.05)
    Object.assign(last, { x, z, angle, e, dx, dz })
  })
}
assert.ok(transitions > 5000)
console.log(
  cars.actors.length,
  'vehicles,',
  transitions,
  'road transitions, peak frame movement',
  peak.toFixed(3),
  'm at 30 fps',
)

function simulate(hz) {
  seed = 9453
  const fleet = traffic(data, random)
  for (let i = 1; i <= hz * 3; i++) fleet.update(1 / hz, i / hz)
  return fleet.actors.map((a) => [a.x, a.z])
}
assert.deepEqual(simulate(24), simulate(90))
