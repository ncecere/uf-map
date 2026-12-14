import { pitched } from './corrections.mjs'
import { ShapeUtils, Vector2 } from 'three'
// The skeleton package bundles a browser-targeted WASM module.
globalThis.self = globalThis.window = globalThis
const { SkeletonBuilder } = (await import('straight-skeleton')).default
await SkeletonBuilder.init()
export function buildRoofs(buildings) {
  let count = 0
  for (const b of buildings) {
    delete b.slope
    if (b.form && b.rs === 'flat') continue
    if (!pitched.has(b.id) && !['gabled', 'hipped'].includes(b.rs) && !['house', 'detached'].includes(b.k))
      continue
    const rings = b.p.map((p, i) => {
      const v = []
      for (let j = 0; j < p.length; j += 2) v.push(new Vector2(p[j], p[j + 1]))
      if (ShapeUtils.isClockWise(v) === (i === 0)) v.reverse()
      if (!v[0].equals(v.at(-1))) v.push(v[0])
      return v.map((a) => a.toArray())
    })
    let result
    // The WASM solver fails to converge on one Duckpond outline in world
    // coordinates. Integer decimetres preserve all of the original vertices.
    function localRoof() {
      const local = rings.map(r=>r.map(([x,z])=>[Math.round((x-b.cx)*10),Math.round((z-b.cy)*10)]))
      const roof=SkeletonBuilder.buildFromPolygon(local)
      if(roof) roof.vertices=roof.vertices.map(([x,z,r])=>[b.cx+x/10,b.cy+z/10,r/10])
      return roof
    }
    try {
      result = b.id === 1015605241 ? localRoof() : SkeletonBuilder.buildFromPolygon(rings)
    } catch (error) {
      if (!b.form || error.message !== 'vector') throw error
      result = localRoof()
    }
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
}
