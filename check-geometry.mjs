import { eastRows } from './east-campus.js'
import { diamonds } from './sports.js'
import { hubRows, theatreRows, civicRows, innovationRows } from './parking.js'
import assert from 'node:assert/strict'
import { ShapeUtils, Vector2 } from 'three'
import campus from './public/campus.json' with { type: 'json' }
import district from './public/gainesville.json' with { type: 'json' }
import { roofUnits } from './equipment.js'
import { combine, project, unproject, width, depth, margin, mapWest, mapNorth } from './world.js'
import { pointInRings } from './network/grid.js'
import { ringDepth } from './network/route.js'

const data = combine(campus, district)

assert.equal(new Set(data.buildings.map((b) => b.id)).size, data.buildings.length)
for (const name of [
  'cade',
  'depot',
  'hippodrome',
  'seagle',
  'stage',
  'kelly',
  'platform',
  'tank',
  'pavilion',
])
  assert.ok(
    district.buildings.some((b) => b.model === name),
    name,
  )
for (const road of ['East University Avenue', 'Waldo Road', 'Hawthorne Road', 'Southeast 11th Street'])
  assert.ok(
    district.roads.some((r) => r.n === road),
    road,
  )
for (const b of district.buildings) {
  assert.ok(b.form)
  if (b.front != null) assert.ok(b.front >= 0 && b.front < b.p[0].length / 2)
}
for (const [x, z] of [
  [0, 0],
  [mapWest, mapNorth],
  [-700, 3150],
  [6416, 1230],
  [7340, 2470],
  [7340, mapNorth],
]) {
  const [X, Z] = project(...unproject(x, z))
  assert.ok(Math.hypot(x - X, z - Z) < 1e-6)
}
for (const [x, end, z, count] of hubRows) {
  const lot = district.areas.find((a) => a.n?.startsWith(x < 4080 ? 'Lot F –' : 'Lot G –'))
  for (let i = 0; i < count; i++) {
    const cx = x + ((i + 0.5) * (end - x)) / count
    assert.ok(pointInRings(cx, z, lot.p), lot.n + ' ' + cx + ',' + z)
    assert.ok(z < 555 || cx < 4002 || cx > 4015, 'Keep the Hub driveway open')
  }
}
// Check all four corners of every marked stall at East Campus, including
// the angled rows. Private driveways must stay free of through traffic.
const eastLots = district.areas.filter((a) => a.k === 'parking' && a.p[0][0] > 7030 && a.p[0][1] < -1800)
const offices = district.buildings.filter((b) => b.cx > 7060 && b.cy < -1800)
const drives = district.roads.filter((r) => r.noTraffic)
assert.equal(drives.length, 23)
assert.ok(drives.every((r) => r.lot))
assert.equal(district.areas.find((a) => a.n === 'University of Florida East Campus').fence.length, 5)
for (const [x, z, count, dx, dz, a] of eastRows) {
  for (let i = 0; i < count; i++) {
    const u = x + dx * (i + 0.5),
      v = z + dz * (i + 0.5)
    for (const w of [-1, 1])
      for (const l of [-2.25, 2.25]) {
        const X = u + w * Math.cos(a) + l * Math.sin(a),
          Z = v - w * Math.sin(a) + l * Math.cos(a)
        assert.ok(
          eastLots.some((r) => pointInRings(X, Z, r.p)),
          'Stall outside parking at ' + X + ',' + Z,
        )
        assert.ok(!offices.some((r) => pointInRings(X, Z, r.p)), 'Stall inside building')
      }
    for (const { p } of drives)
      for (let j = 2; j < p.length; j += 2) {
        const ax = p[j - 2],
          az = p[j - 1],
          vx = p[j] - ax,
          vz = p[j + 1] - az
        const t = Math.min(1, Math.max(0, ((u - ax) * vx + (v - az) * vz) / (vx * vx + vz * vz || 1)))
        assert.ok(Math.hypot(u - ax - t * vx, v - az - t * vz) >= 4.9, 'Stall obstructs drive')
      }
  }
}
const track = district.areas.find((a) => a.track?.[0] === 6416.5)
assert.equal(track.p.length, 2)
assert.ok(!pointInRings(6416, 1230, track.p))
for (const z of [1195, 1265]) assert.ok(pointInRings(6416, z, track.p))
const tracks = district.areas.filter((a) => a.track)
assert.equal(tracks.length, 3)
for (const a of tracks) {
  const [x, z, s, r, count, w, theta = 0] = a.track
  assert.ok(!pointInRings(x, z, a.p))
  for (const side of [-1, 1]) {
    const v = side * (r - (count * w) / 2)
    assert.ok(pointInRings(x - v * Math.sin(theta), z + v * Math.cos(theta), a.p))
  }
}
const courts = district.areas.filter((a) => a.sport === 'pickleball' && a.p[0][1] < -1200)
assert.equal(courts.length, 8)
for (const { p } of district.paths) {
  for (let i = 2; i < p.length; i += 2) {
    const x = p[i - 2],
      z = p[i - 1],
      X = p[i],
      Z = p[i + 1]
    if (Math.max(x, X) < 5095 || Math.min(x, X) > 5165 || Math.max(z, Z) < -1270 || Math.min(z, Z) > -1200)
      continue
    const steps = Math.ceil(Math.hypot(X - x, Z - z) * 2)
    for (let j = 0; j <= steps; j++)
      assert.ok(
        !courts.some((a) => pointInRings(x + ((X - x) * j) / steps, z + ((Z - z) * j) / steps, a.p)),
        'Path crosses pickleball court',
      )
  }
}
const theatre = district.buildings.filter((b) => b.cx > 4780 && b.cx < 5050 && b.cy > 380 && b.cy < 685)
for (const [id, levels] of [
  [395183330, 5],
  [395183332, 6],
  [395183328, 2],
  [388813369, 4],
]) {
  const b = theatre.find((b) => b.id === id)
  assert.equal(b.form, 'theatreBlock')
  assert.equal(b.lv, levels)
}
assert.ok(!pointInRings(4934, 500, theatre.find((b) => b.id === 395183330).p), 'Union courtyard')
for (const name of ['Southeast 1st Street', 'Southeast 2nd Place'])
  assert.ok(district.roads.some((r) => r.n === name && r.surface === 'brick' && r.p.includes(535.2)))
for (const [id, levels, form] of [
  [962125945, 2, 'archer'],
  [756768281, 4, 'innovationSouth'],
  [756373321, 1, 'nw13'],
  [531814897, 1, 'nw13'],
  [962125931, 1, 'nw13'],
  [1307560003, 1, 'nw13'],
  [388814458, 5, 'innovation'],
  [363163143, 5, 'innovation'],
  [1010366326, 4, 'innovation'],
  [1089341141, 13, 'innovation'],
  [388814455, 2, 'civic'],
  [388814456, 4, 'civic'],
  [388813361, 4, 'civic'],
]) {
  const b = district.buildings.find((b) => b.id === id)
  assert.equal(b.form, form)
  assert.equal(b.lv, levels)
}
assert.ok(
  !district.areas.some((a) => a.k === 'water' && pointInRings(4950, 249, a.p)),
  'Former City Hall pools',
)
const blocks = district.buildings.filter((b) => b.cx > 3700 && b.cx < 5300 && b.cy > 60 && b.cy < 700)
for (const [x, z, n, dx, dz, a] of [...theatreRows, ...civicRows, ...innovationRows])
  for (let i = 0; i < n; i++)
    for (const w of [-1, 1])
      for (const l of [-2.25, 2.25]) {
        const X = x + (i + 0.5) * dx + w * Math.cos(a) + l * Math.sin(a)
        const Z = z + (i + 0.5) * dz - w * Math.sin(a) + l * Math.cos(a)
        assert.ok(!blocks.some((b) => pointInRings(X, Z, b.p)), 'Parking overlaps building')
      }
const fields = district.areas.filter((a) => a.sport === 'baseball')
assert.equal(fields.length, 14)
for (const a of fields) {
  const [x, z, angle, sign, base] = a.diamond || diamonds[a.way]
  for (const u of [0, base])
    for (const v of [0, base]) {
      const X = x + Math.cos(angle) * u - sign * Math.sin(angle) * v
      const Z = z + Math.sin(angle) * u + sign * Math.cos(angle) * v
      assert.ok(pointInRings(X, Z, a.p), 'Base outside field ' + a.way)
    }
}
const park = district.areas.find((a) => a.n === 'Depot Park')
const wetlands = district.areas.filter((a) => ['wetland', 'wood'].includes(a.k))
for (let i = 0; i < district.canopy.length; i += 3) {
  const x = district.canopy[i],
    y = district.canopy[i + 1]
  assert.ok(!pointInRings(x, y, track.p) && !fields.some((a) => pointInRings(x, y, a.p)), 'Tree on field')
  if (pointInRings(x, y, park.p))
    assert.ok(
      wetlands.some((a) => pointInRings(x, y, a.p)),
      'Generated tree on park lawn',
    )
}
for (const layer of ['roads', 'paths', 'streams']) {
  const vertices = new Set()
  for (const { p } of campus[layer]) for (let i = 0; i < p.length; i += 2) vertices.add(p[i] + ',' + p[i + 1])
  const joined = new Set()
  for (const { p, n } of district[layer]) {
    assert.ok(p.length >= 4 && p.length % 2 === 0 && p.every(Number.isFinite))
    for (let i = 0; i < p.length; i += 2) {
      if (i) assert.ok(p[i] !== p[i - 2] || p[i + 1] !== p[i - 1])
      if (vertices.has(p[i] + ',' + p[i + 1])) joined.add(n)
    }
  }
  if (layer === 'roads')
    for (const name of [
      'West University Avenue',
      'Southwest 2nd Avenue',
      'Southwest 16th Avenue',
      'Southwest 23rd Street',
      'Southwest Archer Road',
    ])
      assert.ok(joined.has(name), name)
  if (layer === 'paths') assert.ok(joined.has('Depot Avenue Rails-to-Trails Bike Path'))
}
let total = 0
for (const b of data.buildings) {
  const rings = b.p.map((p) => {
    const ring = []
    for (let i = 0; i < p.length; i += 2) {
      assert.ok(
        p[i] >= mapWest - margin &&
          p[i] <= mapWest + width - margin &&
          p[i + 1] >= mapNorth - margin &&
          p[i + 1] <= mapNorth + depth - margin,
        b.n,
      )
      ring.push(new Vector2(p[i], p[i + 1]))
    }
    return ring
  })
  const faces = ShapeUtils.triangulateShape(rings[0], rings.slice(1))
  const units = roofUnits(
    b,
    faces,
    rings.flat().map((p) => [p.x, b.h, p.y]),
  )
  if (b.id === 85) assert.ok(units.length > 0)
  for (const [index, [x, z]] of units.entries()) {
    total++
    for (const dx of [-2.1, 2.1])
      for (const dz of [-1.6, 1.6]) {
        assert.ok(pointInRings(x + dx, z + dz, b.p))
        assert.ok(ringDepth(x + dx, z + dz, b.p) > 0.4)
      }
    for (const [u, v] of units.slice(index + 1)) assert.ok(Math.hypot(x - u, z - v) >= 6)
  }
}
console.log(data.buildings.length, 'building bounds and', total, 'rooftop units passed')
