// Project ground rings through the same orthographic camera as the roofs.
// Redraw only when the camera or viewport changes, even with traffic running.
export function footprintLayer(data, canvas) {
  const g = canvas.getContext('2d')
  let last
  return function draw(cam) {
    if (canvas.hidden) return
    const w = innerWidth,
      h = innerHeight,
      d = Math.min(devicePixelRatio, 2)
    const m = cam.matrixWorldInverse.elements
    const key = [w, h, d, cam.top, ...m].join()
    if (key === last) return
    last = key
    canvas.width = w * d
    canvas.height = h * d
    const scale = h / (2 * cam.top)
    g.setTransform(
      d * scale * m[0],
      -d * scale * m[1],
      d * scale * m[8],
      -d * scale * m[9],
      d * (w / 2 + scale * m[12]),
      d * (h / 2 - scale * m[13]),
    )
    g.lineJoin = 'round'
    for (const b of data.buildings) {
      if (b.k === 'no' || !b.p) continue
      const x = b.cx * m[0] + b.cy * m[8] + m[12],
        y = b.cx * m[1] + b.cy * m[9] + m[13]
      if (Math.abs(x) > cam.right + 180 || Math.abs(y) > cam.top + 180) continue
      g.beginPath()
      for (const p of b.p) {
        g.moveTo(p[0], p[1])
        for (let j = 2; j < p.length; j += 2) g.lineTo(p[j], p[j + 1])
        g.closePath()
      }
      const ink = b.footprint === 'county' ? '#ff9519' : b.footprint === 'aerial' ? '#d43090' : '#126085'
      g.fillStyle = ink + '55'
      g.fill('evenodd')
      g.lineWidth = (b.footprint ? 3.5 : 2.5) / scale
      g.strokeStyle = '#fffef2da'
      g.stroke()
      g.lineWidth = (b.footprint ? 2.3 : 1.25) / scale
      g.strokeStyle = ink
      g.stroke()
    }
  }
}
