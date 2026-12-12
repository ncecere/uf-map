import { slicePts } from './network/route.js'

// Group short graph edges into readable turns. Map coordinates increase southward.
export function instructions(result) {
  const steps = []
  for (const { e, s0, s1 } of result.legs) {
    const pts = slicePts(e, s0, s1)
    const kind =
      e.k === 'steps' ? 'stairs' : e.s === 'c' ? 'crosswalk' : (e.k === 'road' && e.road?.n) || 'path'
    for (let i = 2; i < pts.length; i += 2) {
      const dx = pts[i] - pts[i - 2],
        dz = pts[i + 1] - pts[i - 1],
        length = Math.hypot(dx, dz)
      if (!length) continue
      const angle = Math.atan2(dz, dx),
        prev = steps.at(-1)
      const diff = angle - (prev?.angle ?? angle),
        turn = Math.atan2(Math.sin(diff), Math.cos(diff))
      const significant = Math.abs(turn) > 0.65 && (length > 1 || prev?.length > 4)
      if (prev && prev.kind === kind && !significant) {
        prev.length += length
        if (length > 1) prev.angle = angle
        continue
      }
      const compass = [
        'east',
        'southeast',
        'south',
        'southwest',
        'west',
        'northwest',
        'north',
        'northeast',
      ]
      const action = !prev
        ? 'Head ' + compass[(Math.round((angle * 4) / Math.PI) + 8) % 8]
        : Math.abs(turn) > 2.7
          ? 'Turn around'
          : significant
            ? turn > 0
              ? 'Turn right'
              : 'Turn left'
            : 'Continue'
      const text =
        kind === 'stairs'
          ? action + ' via the stairs'
          : kind === 'crosswalk'
            ? action + ' at the crosswalk'
            : action + ' on ' + (kind === 'path' ? 'the path' : kind)
      steps.push({ angle, length, kind, text })
    }
  }
  return steps.map((s) => s.text + ' · ' + Math.max(1, Math.round(s.length)) + ' m')
}
