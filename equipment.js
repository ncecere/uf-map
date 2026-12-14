import { ringDepth } from './network/route.js'
import { pointInRings } from './network/grid.js'
export function roofUnits(b, faces, points) {
  const units = []
  if (
    !b.model &&
    ![
      'eastCampus',
      'theatreBlock',
      'civic',
      'innovation',
      'ghs',
      'corner',
      'hub',
      'custom',
      'works',
      'plain',
      'garage',
    ].includes(b.form) &&
    (!b.slope || b.id === 4 || b.id === 85) &&
    b.a > 550 &&
    ![1, 2, 66, 110, 139, 677, 1733].includes(b.id)
  ) {
    const candidates = faces
      .map((face) => {
        const [p, q, r] = face.map((j) => points[j])
        const x = (p[0] + q[0] + r[0]) / 3,
          z = (p[2] + q[2] + r[2]) / 3
        return { x, z, clearance: ringDepth(x, z, b.p) }
      })
      .sort((a, b) => b.clearance - a.clearance)
    for (const { x, z, clearance } of candidates) {
      if (units.length >= Math.min(6, b.a / 850) || clearance < 3.1) break
      if (!pointInRings(x, z, b.p) || units.some(([u, v]) => Math.hypot(u - x, v - z) < 6)) continue
      units.push([x, z])
    }
  }
  return units
}
