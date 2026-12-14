import * as T from 'three'

const cyl = new T.CylinderGeometry(1, 1, 1, 12)

const CORNER = {
  1089883616: {
    form: 'corner',
    n: 'Wawa',
    h: 4.9,
    address: '1007 E University Ave',
    lv: 1,
    wall: '#f2df9e',
    roof: '#f2f2ee',
  },
  632653590: {
    form: 'corner',
    n: 'Walgreens',
    h: 6.2,
    address: '1120 E University Ave',
    lv: 1,
    wall: '#e5dccb',
    roof: '#8c8276',
  },
  1089883633: {
    form: 'corner',
    n: 'Waffle House',
    h: 4.2,
    address: '915 E University Ave',
    lv: 1,
    wall: '#dfd6c5',
    roof: '#f3f2ee',
  },
}

// Lot surfaces absent from OSM (gainesville.mjs sorts largest first so aprons paint over lots).
const LOTS = [
  ['parking', [5924, 302, 6022, 302, 6022, 359, 5924, 359]], // Wawa asphalt lot
  ['paving', [5974, 301, 6022, 301, 6022, 358, 5974, 358]], // Wawa concrete fuel forecourt
  ['paving', [5944, 308, 5975, 308, 5975, 346, 5944, 346]], // Wawa concrete store apron
  ['paving', [5826, 296, 5851, 296, 5851, 344, 5826, 344]], // Waffle House concrete lot & patio
  ['parking', [6226, 198, 6237, 198, 6237, 260, 6226, 260]], // Walgreens east service drive
]

function polyArea(p) {
  let s = 0
  for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) s += p[j] * p[i + 1] - p[i] * p[j + 1]
  return Math.abs(s) / 2
}

export function prepareCorner(city) {
  for (const b of city.buildings) if (CORNER[b.id]) Object.assign(b, CORNER[b.id])
  for (const [k, flat] of LOTS) city.areas.push({ k, p: [flat], a: Math.round(polyArea(flat)) })
}

export function eastCorner(b, box, instance, tri) {
  const ring = b.p?.[0]
  if (!ring || ring.length < 6) return
  const pts = []
  let signed = 0
  for (let i = 0; i < ring.length; i += 2) pts.push([ring[i], ring[i + 1]])
  for (let i = 0; i < pts.length; i++) {
    const [x0, z0] = pts[i],
      [x1, z1] = pts[(i + 1) % pts.length]
    signed += x0 * z1 - x1 * z0
  }
  const sgn = signed < 0 ? -1 : 1
  const e = pts.map(([x0, z0], i) => {
    const [x1, z1] = pts[(i + 1) % pts.length]
    const dx = x1 - x0,
      dz = z1 - z0,
      len = Math.hypot(dx, dz) || 1
    return {
      x0,
      z0,
      len,
      tx: dx / len,
      tz: dz / len,
      nx: (sgn * dz) / len,
      nz: (-sgn * dx) / len,
      a: -Math.atan2(dz, dx),
    }
  })

  const quad = (a, c, d, f, paint, kind = 0, uv = null) => {
    tri(a, c, d, paint, kind, uv ? [uv[0], uv[1], uv[2]] : null)
    tri(a, d, f, paint, kind, uv ? [uv[0], uv[2], uv[3]] : null)
  }
  const wBox = (ed, s0, s1, y0, y1, out, thick, paint) => {
    const sm = (s0 + s1) / 2
    box(
      ed.x0 + ed.tx * sm + ed.nx * out,
      (y0 + y1) / 2,
      ed.z0 + ed.tz * sm + ed.nz * out,
      Math.max(0.05, s1 - s0),
      Math.max(0.05, y1 - y0),
      thick,
      paint,
      ed.a,
    )
  }
  const wQuad = (ed, s0, s1, y0, y1, out, paint, kind = 0, cols = 1, rows = 1) => {
    const ox = ed.nx * out,
      oz = ed.nz * out
    const p0x = ed.x0 + ed.tx * s0 + ox,
      p0z = ed.z0 + ed.tz * s0 + oz
    const p1x = ed.x0 + ed.tx * s1 + ox,
      p1z = ed.z0 + ed.tz * s1 + oz
    quad([p0x, y0, p0z], [p1x, y0, p1z], [p1x, y1, p1z], [p0x, y1, p0z], paint, kind, [
      [0, rows],
      [cols, rows],
      [cols, 0],
      [0, 0],
    ])
  }
  const win = (ed, s0, s1, y0, y1, frame, cols = 2, out = 0.08) => {
    wBox(ed, s0 - 0.08, s1 + 0.08, y0 - 0.08, y1 + 0.08, out, 0.14, frame)
    wQuad(ed, s0, s1, y0, y1, out + 0.085, '#dceaf2', 5, cols, 1)
  }
  const pyramid = (x0, x1, z0, z1, y0, y1, paint, kind = 10) => {
    const apex = [(x0 + x1) / 2, y1, (z0 + z1) / 2]
    const uv = [
      [0, 1],
      [3, 1],
      [1.5, 0],
    ]
    tri([x0, y0, z0], [x1, y0, z0], apex, paint, kind, uv)
    tri([x1, y0, z0], [x1, y0, z1], apex, paint, kind, uv)
    tri([x1, y0, z1], [x0, y0, z1], apex, paint, kind, uv)
    tri([x0, y0, z1], [x0, y0, z0], apex, paint, kind, uv)
  }
  const hvac = (x, y, z, w, h, d) => {
    box(x, y + h / 2, z, w, h, d, '#aeb4b8')
    box(x, y + h + 0.06, z, w + 0.14, 0.12, d + 0.14, '#e3e6e7')
  }
  const pole = (x, y0, y1, z, r, paint) => instance(cyl, x, (y0 + y1) / 2, z, r, y1 - y0, r, paint)

  // 1. WAWA #5313 (1007 E University Ave) — convenience store, cupola, walkway & fuel canopy
  if (b.id === 1089883616) {
    const h = 4.9,
      red = '#b8232a',
      stone = '#a88a72',
      bronze = '#804933',
      trim = '#f5f4f0',
      frame = '#2d2b2a'
    for (const ed of e) {
      wBox(ed, -0.05, ed.len + 0.05, 0, 1.15, 0.07, 0.16, stone)
      wBox(ed, -0.06, ed.len + 0.06, 1.15, 1.27, 0.09, 0.22, '#dfd7c8')
      wBox(ed, -0.06, ed.len + 0.06, h - 0.56, h - 0.24, 0.08, 0.14, red)
      wBox(ed, -0.08, ed.len + 0.08, h - 0.12, h + 0.24, 0.1, 0.28, trim)
    }
    // Storefront glazing & awnings (east vestibule e[7], flanking e[4]/e[9], north e[3], west e[0])
    win(e[7], 1.1, 6.8, 0.1, 3.05, frame, 4)
    wBox(e[7], 0.5, 7.4, 3.22, 3.46, 0.55, 1.1, bronze)
    win(e[4], 2.2, 8.8, 1.25, 3.05, frame, 3)
    win(e[9], 2.0, 9.5, 1.25, 3.05, frame, 3)
    win(e[3], 2.0, 13.8, 1.25, 3.05, frame, 5)
    for (const [ed, s0, s1] of [
      [e[4], 1.8, 9.2],
      [e[9], 1.6, 9.9],
      [e[3], 1.6, 14.2],
      [e[0], 3.5, 10.5],
    ])
      wBox(ed, s0, s1, 3.15, 3.35, 0.45, 0.9, red)
    // Pyramidal bronze entrance cupola over east vestibule
    box(5969.6, h + 0.35, 325.1, 10.8, 0.7, 8.4, '#f2df9e')
    box(5969.6, h + 0.72, 325.1, 11.2, 0.14, 8.8, trim)
    pyramid(5963.9, 5975.3, 320.6, 329.5, h + 0.76, h + 2.75, bronze, 10)
    wBox(e[7], 2.0, 5.9, h - 0.05, h + 0.62, 0.22, 0.14, red) // Wawa fascia sign
    // Covered walkway trellis bridging drive aisle (x=5983.5) to fuel canopy
    box(5981.9, 4.02, 324.9, 14.4, 0.18, 3.4, trim)
    for (let x = 5976; x <= 5988; x += 2) box(x, 4.14, 324.9, 0.16, 0.12, 3.5, '#c7b8a3')
    // Fuel canopy (x 5989..6004.5, z 318.2..347.2) + 6 pump islands
    box(5996.75, 5.55, 332.7, 15.5, 0.72, 29.0, trim)
    box(5996.75, 5.52, 332.7, 15.62, 0.26, 29.12, red)
    box(5996.75, 5.96, 332.7, 15.2, 0.14, 28.6, bronze)
    for (const px of [5993.8, 5999.8]) {
      for (const pz of [323.2, 332.7, 342.2]) {
        box(px, 0.12, pz, 1.3, 0.24, 5.4, '#cfcbc2')
        box(px, 0.68, pz, 0.72, 1.36, 0.72, stone)
        box(px, 3.28, pz, 0.42, 3.9, 0.42, '#f0eee8')
        for (const dz of [-1.45, 1.45]) {
          box(px, 0.95, pz + dz, 0.64, 1.65, 0.95, '#d6dadf')
          box(px, 1.66, pz + dz, 0.68, 0.34, 0.98, red)
          box(px, 1.18, pz + dz, 0.68, 0.38, 0.46, '#2b333a')
        }
        for (const dz of [-2.45, 2.45]) pole(px, 0, 1.0, pz + dz, 0.08, '#e5b822')
      }
    }
    // Roadside fuel price monument sign & rooftop HVAC
    box(5976.8, 0.55, 300.6, 2.2, 1.1, 0.65, stone)
    box(5976.8, 2.1, 300.6, 2.0, 2.0, 0.42, '#24292e')
    box(5976.8, 3.35, 300.6, 2.2, 0.75, 0.5, red)
    for (const [x, z] of [
      [5957, 319],
      [5957, 326],
      [5959, 334],
      [5965, 315],
    ])
      hvac(x, h, z, 2.0, 0.85, 1.5)
  }

  // 2. WALGREENS (1120 E University Ave) — corner tower, red band & SE drive-thru canopy
  if (b.id === 632653590) {
    const h = 6.2,
      red = '#c62229',
      brick = '#9c503e',
      trim = '#f2efe8',
      stucco = '#e5dccb',
      frame = '#2c3136'
    for (const ed of e) {
      wBox(ed, -0.05, ed.len + 0.05, 0, 1.15, 0.07, 0.16, brick)
      wBox(ed, -0.06, ed.len + 0.06, 1.15, 1.28, 0.09, 0.22, trim)
      wBox(ed, -0.08, ed.len + 0.08, h - 0.14, h + 0.34, 0.12, 0.34, trim)
    }
    for (const idx of [0, 1, 3, 5, 6, 8, 9])
      wBox(e[idx], -0.04, e[idx].len + 0.04, h - 0.8, h - 0.48, 0.09, 0.14, red)
    // Raised NW corner entrance tower (x 6184.5..6198.8, z 207.5..222.0)
    box(6191.65, h + 0.72, 214.75, 14.3, 1.44, 14.5, stucco)
    box(6191.65, h + 1.52, 214.75, 14.8, 0.24, 15.0, trim)
    wBox(e[9], 0.8, 7.6, h + 0.3, h + 1.05, 0.18, 0.16, red)
    wBox(e[1], 0.8, 7.6, h + 0.3, h + 1.05, 0.18, 0.16, red)
    // NW entrance glazing, canopies & perimeter retail bays
    win(e[8], 0.6, 5.4, 0.1, 3.2, frame, 3)
    win(e[9], 0.8, 7.2, 0.9, 3.2, frame, 3)
    win(e[0], 0.6, 5.2, 0.9, 3.2, frame, 2)
    wBox(e[8], 0.2, 5.8, 3.32, 3.56, 0.65, 1.3, '#393d40')
    for (const s of [2.5, 9.2]) win(e[6], s, s + 4.8, 1.3, 3.4, frame, 3)
    for (const s of [22.0, 29.5, 35.5]) win(e[5], s, s + 4.6, 1.3, 3.4, frame, 2)
    wBox(e[5], 17.5, 29.5, h - 1.55, h - 0.95, 0.16, 0.14, red) // E University Ave wall sign
    for (const [ed, step] of [
      [e[5], 8],
      [e[4], 7.5],
      [e[3], 7.2],
      [e[6], 6.4],
    ])
      for (let s = step; s < ed.len - 2; s += step)
        wBox(ed, s - 0.26, s + 0.26, 1.25, h - 0.15, 0.11, 0.22, '#d8ceb9')
    // SE pyramidal drive-thru pharmacy canopy over lane z=246.0 (clear height 3.95m)
    box(6219.7, 4.15, 245.45, 9.0, 0.42, 8.3, stucco)
    box(6219.7, 4.38, 245.45, 9.3, 0.12, 8.6, trim)
    pyramid(6215.0, 6224.4, 241.1, 249.8, 4.42, 6.45, '#a8927c', 7)
    for (const px of [6215.8, 6223.6]) {
      box(px, 0.6, 249.1, 0.72, 1.2, 0.72, brick)
      box(px, 2.58, 249.1, 0.56, 2.76, 0.56, stucco)
    }
    win(e[5], 6.2, 11.2, 1.3, 2.9, frame, 2) // Drive-thru pharmacy window
    // Rooftop central duct & HVAC units matching aerial
    box(6209.5, h + 0.32, 226.0, 19.0, 0.55, 2.4, '#c7cacb')
    for (const [x, z] of [
      [6196, 224],
      [6212, 224],
      [6224, 232],
      [6199, 236],
      [6205, 236],
      [6214, 237],
    ])
      hvac(x, h, z, 2.2, 0.95, 1.8)
  }

  // 3. WAFFLE HOUSE #2387 (915 E University Ave) — yellow tile fascia, red awnings & pergola
  if (b.id === 1089883633) {
    const h = 4.2,
      yellow = '#f2c529',
      black = '#1c1d20',
      red = '#c84232',
      brick = '#8c4e3b',
      frame = '#26292c'
    for (const ed of e) {
      wBox(ed, -0.05, ed.len + 0.05, 0, 0.95, 0.06, 0.14, brick)
      wBox(ed, -0.08, ed.len + 0.08, 3.25, h + 0.16, 0.1, 0.24, yellow)
      wBox(ed, -0.1, ed.len + 0.1, h + 0.16, h + 0.28, 0.12, 0.28, '#2b2d30')
    }
    // Iconic black letter-tile blocks on the yellow fascia (north e[1] & east e[2])
    for (let s = 1.0; s <= 6.4; s += 0.85) wBox(e[1], s, s + 0.56, 3.46, 4.02, 0.23, 0.05, black)
    for (let s = 2.4; s <= 15.6; s += 1.05) wBox(e[2], s, s + 0.68, 3.46, 4.02, 0.23, 0.05, black)
    // Wrap-around 24/7 diner windows + signature red awnings
    win(e[1], 0.8, 6.9, 1.0, 2.8, frame, 4)
    win(e[2], 1.2, 16.2, 1.0, 2.8, frame, 7)
    wBox(e[2], 9.8, 12.1, 0.05, 2.82, 0.12, 0.12, frame) // Entry door frame
    wQuad(e[2], 10.0, 11.9, 0.1, 2.72, 0.19, '#e7f2f7', 5, 2, 1)
    wBox(e[2], 1.0, 16.6, 2.86, 3.24, 0.52, 1.02, red) // East red storefront awning
    wBox(e[0], 17.6, 21.4, 2.86, 3.24, 0.44, 0.85, red) // West accent awning
    // NE corner steel patio pergola (x 5835.1..5842.8, z 296.4..302.4, clear of drive & sidewalk)
    for (const px of [5835.4, 5842.5])
      for (const pz of [296.6, 302.2]) box(px, 1.55, pz, 0.16, 3.1, 0.16, '#2b2c2e')
    for (const pz of [296.6, 302.2]) box(5838.95, 3.12, pz, 7.4, 0.18, 0.18, '#2b2c2e')
    for (let x = 5835.5; x <= 5842.5; x += 1.15) box(x, 3.22, 299.4, 0.12, 0.14, 5.9, '#393b3e')
    // Classic roadside yellow-and-black pylon sign & 4 centerline rooftop units
    pole(5825.8, 0, 7.2, 296.8, 0.16, '#c5c9cc')
    box(5825.8, 7.7, 296.8, 3.2, 1.2, 0.42, yellow)
    for (let dx = -1.2; dx <= 1.21; dx += 0.48) box(5825.8 + dx, 7.7, 296.8, 0.34, 0.68, 0.46, black)
    for (const z of [301.0, 305.5, 310.0, 316.2]) hvac(5830.8, h, z, 1.4, 0.7, 1.2)
  }
}
