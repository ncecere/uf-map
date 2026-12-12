// A small north-up locator, independent of the main camera's bearing.
export function overview(data, move) {
  const inset = document.querySelector('#inset'),
    toggle = document.querySelector('#mini')
  const paper = document.createElement('canvas')
  paper.width = inset.width = 552
  paper.height = inset.height = 365
  const paint = paper.getContext('2d')
  paint.scale(0.15, 0.15)
  paint.fillStyle = '#d1e6b5'
  paint.fillRect(0, 0, 3680, 2434)
  for (const a of [...data.areas, ...data.buildings, ...data.stadiums]) {
    const color =
      { wood: '#93bd83', water: '#73bbd8', parking: '#b7bec4' }[a.k] || (a.h || a.uf ? '#ab7961' : null)
    if (!color) continue
    paint.beginPath()
    for (const r of a.p) {
      paint.moveTo(r[0], r[1])
      for (let i = 2; i < r.length; i += 2) paint.lineTo(r[i], r[i + 1])
      paint.closePath()
    }
    paint.fillStyle = color
    paint.fill('evenodd')
  }
  paint.strokeStyle = 'white'
  paint.lineWidth = 10
  for (const { w, p } of data.roads) {
    if (w < 7) continue
    paint.beginPath()
    paint.moveTo(p[0], p[1])
    for (let i = 2; i < p.length; i += 2) paint.lineTo(p[i], p[i + 1])
    paint.stroke()
  }
  const g = inset.getContext('2d')
  toggle.onchange = () => {
    inset.hidden = !toggle.checked
    move()
  }
  inset.onclick = (e) => {
    const r = inset.getBoundingClientRect()
    move(((e.clientX - r.left) / r.width) * 3677, ((e.clientY - r.top) / r.height) * 2433)
  }
  return ({ x, z, span, angle, tilt }) => {
    if (inset.hidden) return
    g.drawImage(paper, 0, 0)
    g.save()
    g.translate(x * 0.15, z * 0.15)
    g.rotate(-angle)
    const w = (span * 0.15 * innerWidth) / innerHeight,
      h = (span * 0.15) / Math.sin(tilt)
    g.lineWidth = 5
    g.strokeStyle = '#0021a5'
    g.strokeRect(-w / 2, -h / 2, w, h)
    g.fillStyle = '#fa4616'
    g.beginPath()
    g.arc(0, 0, 8, 0, Math.PI * 2)
    g.fill()
    g.restore()
  }
}
