import { correct, pitched } from './corrections.mjs'
import { readFile, writeFile } from 'node:fs/promises'
import { ShapeUtils, Vector2 } from 'three'
// The skeleton package bundles a browser-targeted WASM module.
globalThis.self = globalThis.window = globalThis
const { SkeletonBuilder } = (await import('straight-skeleton')).default
await SkeletonBuilder.init()
const campus = JSON.parse(await readFile('public/campus.json'))
correct(campus)
let count = 0
for (const b of campus.buildings) {
  delete b.slope
  if (!pitched.has(b.id) && !['gabled', 'hipped'].includes(b.rs) && !['house', 'detached'].includes(b.k))
    continue
  const rings = b.p.map((p, i) => {
    const v = []
    for (let j = 0; j < p.length; j += 2) v.push(new Vector2(p[j], p[j + 1]))
    if (ShapeUtils.isClockWise(v) === (i === 0)) v.reverse()
    if (!v[0].equals(v.at(-1))) v.push(v[0])
    return v.map((a) => a.toArray())
  })
  const result = SkeletonBuilder.buildFromPolygon(rings)
  if (!result) continue
  const { vertices, polygons } = result
  const triangles = polygons.flatMap((poly) =>
    ShapeUtils.triangulateShape(
      poly.map((i) => new Vector2(...vertices[i])),
      [],
    ).map((face) => face.map((i) => poly[i])),
  )
  b.slope = { vertices: vertices.map((v) => v.map((n) => +n.toFixed(2))), triangles }
  count++
}
console.log(count, 'pitched roofs')
await writeFile('public/campus.json', JSON.stringify(campus))
