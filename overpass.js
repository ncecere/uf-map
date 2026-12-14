import { Quaternion, Vector3 } from 'three'

// NW 13th Street crosses above 8th Avenue. The slab ends are OSM bridge
// endpoints. The rise and approach grades are estimates for our flat terrain.
const center = 3417.6,
  north = -534.4,
  south = -502.1,
  rise = 5.2,
  run = 40
export function deckHeight(x, z, road) {
  if (Math.abs(x - center) > 12 || (road && road.n !== 'Northwest 13th Street')) return 0
  return rise * Math.max(0, 1 - Math.max(north - z, z - south, 0) / run)
}

export function overpass(box) {
  for (const [a, b] of [
    [north - run, north],
    [north, south],
    [south, south + run],
  ]) {
    const z = (a + b) / 2,
      y = deckHeight(center, z)
    const dy = deckHeight(center, b) - deckHeight(center, a)
    const tilt = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), -Math.atan2(dy, b - a))
    const strip = (offset, h, width, depth, color) =>
      box(center + offset, y + h, z, width, depth, Math.hypot(b - a, dy), color, tilt)
    strip(0, -0.41, 20, 0.82, '#a69f91')
    strip(0, -0.07, 14, 0.14, dy ? '#737a7f' : '#b9b6ad')
    for (const side of [-1, 1]) {
      strip(side * 0.18, 0.02, 0.13, 0.04, '#f6cb77')
      strip(side * 6.84, 0.02, 0.13, 0.04, '#f6f4e9')
      strip(side * 8.5, 0.04, 3, 0.09, '#dbd4c6')
      strip(side * 9.9, 0.46, 0.23, 0.92, '#aaa696')
      for (let d = a + 2.5; d < b - 1; d += 6)
        box(center + side * 3.5, deckHeight(center, d) + 0.03, d, 0.16, 0.05, 2.6, '#fffcef', tilt)
    }
    if (dy)
      for (let i = 0; i < 20; i++) {
        const at = a + (i + 0.5) * 2,
          h = deckHeight(center, at)
        box(center, h / 2 - 0.4, at, 19.9, h, 2.02, '#aeaa9f')
      }
  }
  for (const z of [north + 1, south - 1]) box(center, 2.34, z, 19.8, 4.68, 2.1, '#b9b4a8')
}
