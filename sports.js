// Local axes run from home plate along the two foul lines. The park fields
// face different directions even where OSM uses the same sport tag.
// [x, z, rotation, z sign, base path, radius of clay, length of foul line]
export const diamonds = {
  1013538317: [5631.4, 2481.4, Math.PI - 0.3, -1, 18.3, 15.7, 49],
  265892928: [387.5, -698.5, Math.PI, -1, 18.3, 20, 68],
  265892929: [407.5, -698, 0, 1, 18.3, 20, 66],
  265892930: [374, -839.5, 0, -1, 27.4, 26, 95],
  1005404756: [3947, 1766, 0.074, -1, 27, 0, 41],
  1005404757: [4059, 1784, -0.061, -1, 18.3, 17.7, 36],
  1527714810: [6579, 1167, Math.PI + 0.13, -1, 20, 21.8, 79],
  1008096989: [6812, 2340, -0.01, -1, 18.3, 18.4, 75],
  1008096988: [6812, 2372, 0, 1, 18.3, 18.4, 75],
}
// The original campus export has no OSM way keys. Locate the four
// adjacent diamonds by the quadrant they occupy around the scorer's hut.
export function fieldPlan(a) {
  if (a.n === 'Percy Beard Track')
    return { ...a, track: [1929.9, 576.6, 96.2, 43.7, 9, 1.2, Math.PI / 2 - 0.003] }
  if (a.sport === 'baseball;softball' || (a.sport === 'softball' && a.a > 7000)) {
    const p = a.p[0]
    if (p[0] < 540 || p[0] > 780 || p[1] < 1490 || p[1] > 1720) return a
    const left = p[0] < 663,
      south = p[1] > 1606
    return {
      ...a,
      diamond: [
        left ? 649 : 678,
        south ? 1621 : 1592,
        left ? Math.PI : 0,
        left === south ? -1 : 1,
        left && !south ? 27 : 18.3,
        left && !south ? 0 : 18.6,
        85,
      ],
    }
  }
  return a
}
export function sportLines(g, a, scale) {
  const line = scale > 2 ? 0.31 : 0.74
  g.save()
  g.clip('evenodd')
  g.lineWidth = line
  g.strokeStyle = '#fffde9'
  function circle(x, y, r, fill) {
    g.beginPath()
    g.arc(x, y, r, 0, 2 * Math.PI)
    if (fill) {
      g.fillStyle = fill
      g.fill()
    } else g.stroke()
  }
  if (a.track) {
    const [x, z, straight, r, lanes, w, theta = 0] = a.track
    g.translate(x, z)
    g.rotate(theta)
    for (let i = 0; i <= lanes; i++) {
      const radius = r - i * w
      g.lineWidth = scale > 2 ? 0.24 : i === 0 || i === lanes ? 1.04 : 0.25
      g.beginPath()
      g.arc(straight / 2, 0, radius, -Math.PI / 2, Math.PI / 2)
      g.arc(-straight / 2, 0, radius, Math.PI / 2, Math.PI * 1.5)
      g.closePath()
      g.stroke()
    }
    g.fillStyle = '#fffde9'
    g.fillRect(-straight / 2, r - lanes * w, line, lanes * w)
  } else if (a.diamond || diamonds[a.way]) {
    const [x, z, angle, dir, base, r, reach] = a.diamond || diamonds[a.way]
    g.translate(x, z)
    g.rotate(angle)
    g.scale(1, dir)
    const clay = '#e1b786'
    g.fillStyle = clay
    if (r) {
      circle(base * 0.54, base * 0.54, r, clay)
      g.fillRect(-7, -7, base + 7, base + 7)
    } else {
      // P.K. Yonge's west field shares the grass with soccer.
      for (const i of [0, base]) for (const j of [0, base]) g.fillRect(i - 3.5, j - 3.5, 7, 7)
    }
    circle(base * 0.48, base * 0.48, r ? 2.5 : 2.8, r ? '#d6a577' : '#d4b48d')
    g.beginPath()
    g.moveTo(reach, 0)
    g.lineTo(0, 0)
    g.lineTo(0, reach)
    g.stroke()
    g.lineWidth = line * 0.75
    g.strokeRect(0, 0, base, base)
    g.fillStyle = '#fffef2'
    for (const i of [0, base]) for (const j of [0, base]) g.fillRect(i - 0.69, j - 0.69, 1.38, 1.38)
    g.fillRect(base * 0.48 - 0.5, base * 0.48 - 0.21, 1, 0.42)
    if (scale > 2)
      for (const side of [-1, 1]) {
        g.save()
        g.rotate(Math.PI / 4)
        g.strokeRect(-1, side * 1.2 - 0.56, 2, 1.12)
        g.restore()
      }
  } else {
    const p = a.p[0]
    // Use the long side of the actual rectangle, including rotated courts.
    const dx = p[2] - p[0],
      dz = p[3] - p[1],
      ex = p[6] - p[0],
      ez = p[7] - p[1]
    const u = Math.hypot(dx, dz),
      v = Math.hypot(ex, ez)
    g.translate((p[0] + p[4]) / 2, (p[1] + p[5]) / 2)
    const alongU = u > v !== !!a.crosswise
    g.rotate(alongU ? Math.atan2(dz, dx) : Math.atan2(ez, ex))
    const half = (alongU ? u : v) / 2,
      w = (alongU ? v : u) / 2
    const soccer = a.sport === 'soccer',
      tennis = a.sport === 'tennis'
    const pickle = a.sport === 'pickleball'
    const count = a.courts || 1
    for (let i = 0; i < count; i++) {
      g.save()
      const h = w / count
      g.translate(0, -w + h * (1 + 2 * i))
      const l = half - (soccer ? 0.55 : tennis ? 0.12 : 1)
      const b = h - (soccer ? 0.55 : tennis ? 0.12 : 0.6)
      if (pickle) {
        const length = Math.min(6.7, half - 0.1),
          width = Math.min(3.05, h - 0.1)
        g.fillStyle = '#7bb6e1'
        g.fillRect(-2.13, -width, 4.26, 2 * width)
        g.strokeRect(-length, -width, 2 * length, 2 * width)
        g.strokeRect(-2.13, -width, 4.26, 2 * width)
        g.fillStyle = '#fffde9'
        g.fillRect(-length, -line / 2, length - 2.13, line)
        g.fillRect(2.13, -line / 2, length - 2.13, line)
        g.restore()
        continue
      }
      if (a.compact) {
        g.strokeRect(-half + 0.15, -h + 0.15, 2 * half - 0.3, 2 * h - 0.3)
        for (const side of [-1, 1]) g.strokeRect(side * (half - 0.15), -1.75, -side * 3.8, 3.5)
        g.restore()
        continue
      }
      g.strokeRect(-l, -b, 2 * l, 2 * b)
      g.beginPath()
      g.moveTo(0, -b)
      g.lineTo(0, b)
      g.stroke()
      if (tennis) {
        g.strokeRect(-l, 1.36 - b, 2 * l, 2 * b - 2.72)
        g.strokeRect(-6.4, 1.36 - b, 12.8, 2 * b - 2.72)
        g.fillStyle = '#fffde9'
        g.fillRect(-6.4, -line / 2, 12.8, line)
      } else {
        circle(0, 0, soccer ? Math.min(9.15, l * 0.2) : 1.65)
        for (const side of [-1, 1]) {
          g.save()
          g.scale(side, 1)
          if (soccer) {
            const unit = Math.min(1, b / 30, l / 45)
            g.strokeRect(-l, -20.16 * unit, 16.5 * unit, 40.32 * unit)
            g.strokeRect(-l, -9.16 * unit, 5.5 * unit, 18.32 * unit)
            circle(-l + 11 * unit, 0, 0.44, '#fffde9')
            g.beginPath()
            g.arc(-l + 11 * unit, 0, 9.15 * unit, -0.924, 0.924)
            g.stroke()
          } else {
            g.strokeRect(-l, -2.2, 5.6, 4.4)
            circle(-l + 5.6, 0, 1.7)
            g.beginPath()
            g.arc(-l + 1.3, 0, Math.min(b - 0.35, 6.25), -Math.PI / 2, Math.PI / 2)
            g.stroke()
          }
          g.restore()
        }
      }
      g.restore()
    }
  }
  g.restore()
}
