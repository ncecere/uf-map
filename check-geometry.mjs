import assert from 'node:assert/strict'
import { ShapeUtils, Vector2 } from 'three'
import data from './public/campus.json' with { type: 'json' }
import { roofUnits } from './equipment.js'
import { width, depth, margin } from './world.js'
import { pointInRings } from './network/grid.js'
import { ringDepth } from './network/route.js'

let total = 0
for (const b of data.buildings) {
  const rings = b.p.map((p) => {
    const ring = []
    for (let i = 0; i < p.length; i += 2) {
      assert.ok(
        p[i] >= -margin && p[i] <= width - margin && p[i + 1] >= -margin && p[i + 1] <= depth - margin,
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
