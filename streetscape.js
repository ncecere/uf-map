import { civicWall } from './civic-center.js'
import { theatreWall } from './theatre.js'
// Gainesville uses a separate set of wall finishes and frontage details. The
// shared mesh builder still handles footprint holes, roofs, picking and shadows.
const colors = {
  house: ['#d6e3dd', '#f3e1c4', '#b5cdd4', '#faf0dc', '#dbbcac', '#c3d2bb'],
  works: ['#d3d3c9', '#bac4c5', '#e2e2d9', '#aebab8'],
  shop: ['#d19067', '#ad624a', '#f4d7a6', '#96b6af', '#e1a078'],
  city: ['#decebb', '#ccd3c9', '#e2dacf', '#cfb9a0', '#eee7d2'],
  apartments: ['#c8ae97', '#f1e7d4', '#d8d5c9'],
}
const roofs = {
  house: ['#73828b', '#986b5e', '#607175', '#b59d85', '#8e9189', '#96614d'],
  works: ['#a2aaad', '#dbdddb', '#b2b0a9', '#e2e2dd'],
  city: ['#95958e', '#c8ccca', '#f1efea', '#adb6bf', '#d9d8d1'],
}
const finishes = {
  468900220: ['#d7dddc', '#f5f6f4'],
  1014631703: ['#d8d9d3', '#62666a'],
  1013530502: ['#8db3a6', '#f3f2e9'],
  1010362423: ['#8c4a39', '#eceee9'],
  1013079576: ['#f0efe9', '#43494e'],
  1006233622: ['#e3dccd', '#aeb8bc'],
  918765377: ['#f1f1ec', '#f0eae2'],
  1012641310: ['#ced2ce', '#babdb9'],
}
export function cityFinish(b) {
  const paint = colors[b.form] || colors.city,
    cover = roofs[b.form] || roofs.city
  const wall = {
    brick: '#ab604c',
    block: ['#dedacd', '#e7d7c0', '#d2ddd8'][b.id % 3],
    stucco: '#f1e4c9',
    stone: '#c6b8a4',
  }[b.m]
  return (
    finishes[b.id] || [b.wall || wall || paint[b.id % paint.length], b.roof || cover[b.id % cover.length]]
  )
}
export function cityWall(b, v, u, front, wall, roof, box, tri) {
  const { h, form } = b
  const dx = u.x - v.x,
    dz = u.y - v.y,
    len = Math.hypot(dx, dz)
  const x = (u.x + v.x) / 2,
    z = (u.y + v.y) / 2,
    a = -Math.atan2(dz, dx)
  const band = (y, height, depth, c) => box(x, y, z, len + 0.06, height, depth, c, a)
  const panel = (t, y, w, height, depth, c) => box(v.x + dx * t, y, v.y + dz * t, w, height, depth, c, a)
  function face(kind, lo, hi, n, floors = 1) {
    const A = [v.x, lo, v.y],
      B = [u.x, lo, u.y],
      C = [u.x, hi, u.y],
      D = [v.x, hi, v.y]
    tri(A, B, C, wall, kind, [
      [0, floors],
      [n, floors],
      [n, 0],
    ])
    tri(A, C, D, wall, kind, [
      [0, floors],
      [n, 0],
      [0, 0],
    ])
  }
  if (form === 'eastCampus') {
    const office=b.id===429782813 || b.id===860418642
    const laboratory=b.id===860275510 || b.id===864505916
    const bays=Math.max(1,Math.round(len/4.7))
    face(office && len>=4 ? 1 : laboratory ? 10 : 6,0,h,bays,b.lv)
    if(b.id===860418646&&len>9) {
      for(let i=0;i<bays;i++) {
        panel((i+.5)/bays,2.4,len/bays*.72,1.84,.17,'#41576a')
        panel((i+.5)/bays,2.4,.08,1.84,.19,'#e4ded3')
      }
    }
    band(h,.35,.38,'#cec9b9')
    if(office){
      for(let f=1;f<b.lv;f++) band(h*f/b.lv,.14,.25,'#d2c5b1')
      for(let i=0;i<=bays;i++)panel(i/bays,h/2,.3,h,.29,'#844337')
    }
    return
  }
  if (form === 'civic') return civicWall(b, v, u, wall, face, box)
  if(form==='theatreBlock')return theatreWall(b,v,u,wall,face,box,tri)
  if (form === 'hub') {
    const n = Math.max(1, Math.round(len / 4))
    face(len > 7 ? 5 : 0, 0, 3.6, n)
    face(0, 3.6, h, 1)
    if (len > 7)
      for (const y of [6.2, 10.46]) {
        panel(0.5, y, len * 0.83, 1.98, 0.23, '#223857')
        panel(0.5, y + 0.43, len * 0.83, 0.08, 0.25, '#97aebc')
        for (let i = 1; i < 2 * n; i++) panel(0.085 + (0.83 * i) / (2 * n), y, 0.066, 2, 0.26, '#79919e')
      }
    if (x < 3956.9 && len > 19) {
      panel(0.44, 8.24, 10.6, 8.42, 0.38, '#203957')
      for (let j = -4; j <= 4; j++) panel(0.44, 8.24 + j * 0.94, 11, 0.12, 0.79, '#d9dede')
    }
    band(3.7, 0.32, 0.48, '#c9d0d2')
    band(h, 0.29, 0.46, '#e5e6e4')
    return
  }
  if (b.model === 'cade') {
    face(len < 6 ? 5 : 0, 0, h, 1, 2)
    for (const y of [0.5, 5, 9.8]) band(y, 0.64, 0.61, '#e6e9e8')
    return
  }
  if (form === 'ghs' || form === 'custom' || form === 'corner' || form === 'plain' || len < 2.8) return face(0, 0, h, 1)
  if (form === 'works') {
    const oldDepot = b.id === 1013530502 && front
    face(oldDepot ? 0 : len > 9 ? 15 : 10, 0, h, Math.ceil(len / 6))
    band(h, 0.22, 0.44, '#889192')
    if (oldDepot) {
      band(2.45, 4.9, 0.2, '#e7ba79')
      band(0.56, 1.12, 0.4, '#536666')
      band(4.8, 0.27, 1.9, '#565f5a')
      for (const t of [0.12, 0.28, 0.45, 0.86]) panel(t, 2.12, 4, 4.2, 0.42, '#425256')
    } else if (front && len > 10 && h > 4) {
      for (const t of len > 25 ? [0.23, 0.4] : [0.5]) {
        panel(t, 1.94, 3.9, 3.88, 0.26, '#54616a')
        panel(t, 1.78, 3.52, 3.56, 0.29, '#99a6aa')
        for (let i = 1; i < 6; i++) panel(t, i * 0.59, 3.53, 0.065, 0.33, '#79888d')
      }
    }
    return
  }
  const home = form === 'house',
    shop = front && form === 'shop'
  const n = Math.max(1, Math.round(len / (home ? 4.6 : 3.8)))
  const kind = form === 'garage' ? 4 : home && !['block', 'stone', 'stucco', 'brick'].includes(b.m) ? 13 : 12
  if (shop) {
    const lintel = h / b.lv
    face(14, 0, lintel, n)
    if (b.lv > 1) face(kind, lintel, h, n, b.lv - 1)
    band(lintel - 0.61, 0.32, 2.4, ['#206d65', '#a04734', '#26557a', '#866642'][b.id % 4])
    band(lintel - 0.77, 0.09, 2.48, '#fff5dc')
  } else face(kind, 0, h, n, b.lv)
  band(h, home ? 0.19 : 0.34, home ? 0.65 : 0.38, home ? '#fbf3e7' : '#e1ded4')
  if (!front || form === 'garage') return
  const t = (Math.floor(n / 2) + 0.5) / n
  const w = home ? 1.23 : 2.26,
    top = home ? 2.36 : 2.92
  panel(t, top / 2, w + 0.26, top, 0.25, '#ebe5d6')
  panel(t, top / 2, w, top - 0.25, 0.33, home ? '#3f625c' : '#214454')
  if (b.porch && len > 5.5) {
    // NE historic area. Broad porch on piers, with a front gable for bungalows.
    // The property record establishes a porch, its elevation is illustrative.
    const span = Math.min(8.8, len - 0.6),
      h = 2.92
    const side = Math.sign(-dz * Math.sin(b.facing) + dx * Math.cos(b.facing))
    const at = (u, y, d) => [x + (dx * u - side * dz * d) / len, y, z + (dz * u + side * dx * d) / len]
    const piece = (u, y, d, w, H, D, color) => box(...at(u, y, d), w, H, D, color, a)
    piece(0, 0.31, 1, span, 0.24, 2.15, '#ae9984')
    for (const u of [-0.46, -0.16, 0.16, 0.46]) {
      piece(u * span, 0.47, 1.85, 0.45, 0.94, 0.45, '#9d5944')
      piece(u * span, 1.86, 1.85, 0.24, 2.14, 0.24, '#fff7e3')
    }
    for (let i = 0; i < 3; i++) piece(0, 0.07 + i * 0.13, 2.7 - 0.25 * i, 1.9, 0.14, 0.32, '#aea697')
    piece(0, h - 0.08, 1, span + 0.25, 0.26, 2.35, '#fff8e9')
    if (b.lv === 1) {
      const top = h + span * 0.19
      tri(at(-span / 2, h, 2.12), at(0, top, 2.12), at(span / 2, h, 2.12), wall, 0)
      for (const sign of [-1, 1]) {
        const u = sign * (span / 2 + 0.29)
        tri(at(u, h, 2.38), at(0, top, 2.38), at(u, h, -0.24), roof, 7)
        tri(at(0, top, 2.38), at(0, top, -0.24), at(u, h, -0.24), roof, 7)
      }
    } else piece(0, h + 0.08, 1, span + 0.3, 0.21, 2.52, roof)
  } else if (home && len > 6) {
    panel(t, 2.54, 3.2, 0.24, 2.9, roof)
    panel(t, 0.14, 3.35, 0.28, 2.9, '#d5c5ac')
  }
}
