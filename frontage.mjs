// Resolve frontage once when importing the map. Each edge is scored against
// nearby street centre lines, with preference for its mapped address street.
import { GridIndex, pointInRings, ringBBox } from './network/grid.js'
export function streetFronts(roads) {
  const streets = new GridIndex(80)
  for (const { n, p, k } of roads) {
    if (!n || ['drive', 'aisle', 'service'].includes(k)) continue
    for (let i = 2; i < p.length; i += 2) {
      const [x, z, X, Z] = p.slice(i - 2, i + 2),
        dx = X - x,
        dz = Z - z
      const length = Math.hypot(dx, dz)
      if (length > 0)
        streets.insert(ringBBox([x, z, X, Z]), { n, x, z, dx: dx / length, dz: dz / length, length })
    }
  }
  return (b) => {
    const p = b.p[0],
      [l, t, r, d] = ringBBox(p)
    let best = 70
    const nearby = streets.query(l - 70, t - 70, r + 70, d + 70)
    for (let i = 0; i < p.length; i += 2) {
      const j = (i + 2) % p.length,
        dx = p[j] - p[i],
        dz = p[j + 1] - p[i + 1],
        len = Math.hypot(dx, dz)
      if (len < 4) continue
      const x = p[i] + dx / 2,
        z = p[i + 1] + dz / 2
      for (const road of nearby) {
        const align = Math.abs(road.dx * dx + road.dz * dz) / len
        if (align < 0.7) continue
        const u = x - road.x,
          v = z - road.z
        const along = Math.max(0, Math.min(road.length, road.dx * u + road.dz * v))
        const X = road.dx * along - u,
          Z = road.dz * along - v
        const score =
          Math.hypot(X, Z) + 24 * (1 - align) - Math.min(12, len) * 0.45 + (b.st && b.st !== road.n ? 28 : 0)
        if (score >= best || pointInRings(x + X * 0.03, z + Z * 0.03, b.p)) continue
        best = score
        b.front = i / 2
        b.facing = +Math.atan2(X, Z).toFixed(2)
      }
    }
  }
}
