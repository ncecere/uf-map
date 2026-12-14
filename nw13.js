// NW 13th St (US 441) and NW 23rd Ave commercial corner, x3150..3620 z-2440..-1900.
// Footprints are the OSM / Microsoft outlines from nw23.json (converted with n23.py's
// projection). Heights are estimates: big-box parapets from aerial shadow lengths,
// small buildings from storey counts. Tenants only where OSM tags or listings confirm them
// (Plaza Verde = Winn-Dixie-anchored centre at the SW corner; Lowe's occupies the former
// Gainesville Mall site NW of the junction).
import * as T from 'three'
import { butler, butlerFront } from './butler.js'

const WHITE = '#f1f1ec',
  GREY = '#b3b4ad',
  TAR = '#8a7c69',
  STEEL = '#aeb4b8'
// form 'nw13' = rendered fully by nw13(); fr = facings (N S E W) that carry storefronts;
// patch = [x, z, X, Z, colour] roof areas that differ in the aerial.
const SPEC = {
  ...butler,
  756373321: {
    n: 'Winn-Dixie',
    an: 'Plaza Verde',
    form: 'nw13',
    lv: 1,
    h: 7.6,
    wall: '#ece6d8',
    roof: GREY,
    trim: '#c8281f',
    fr: ['N'],
    canopy: 1,
    tower: [3283, 3306, -2054],
  },
  1367726539: {
    n: 'Eastern Market',
    form: 'nw13',
    lv: 1,
    h: 7.2,
    wall: '#e3ddcc',
    roof: '#a9aaa4',
    trim: '#2f6b3f',
    fr: ['N', 'E'],
    canopy: 1,
  },
  756373322: {
    n: 'Plaza Verde',
    form: 'nw13',
    lv: 1,
    h: 5.4,
    wall: '#e8dcc6',
    roof: '#c9c8c0',
    trim: '#7b3a2c',
    fr: ['N'],
    canopy: 1,
    arcade: 1,
  },
  730250842: {
    n: 'Taco Bell',
    address: '2224 NW 13th St',
    form: 'nw13',
    lv: 1,
    h: 4.6,
    wall: '#e4d8c3',
    roof: '#dcdcd6',
    trim: '#6b2c91',
    fr: ['N', 'E', 'S', 'W'],
    units: 3,
  },
  756368981: {
    form: 'nw13',
    lv: 1,
    h: 5.0,
    wall: '#ded3bf',
    roof: WHITE,
    trim: '#8f4a38',
    fr: ['W', 'N'],
    canopy: 1,
    ten: 'Chipotle',
  },
  1017162348: {
    form: 'nw13',
    lv: 1,
    h: 6.3,
    wall: '#e5e0d2',
    roof: WHITE,
    trim: '#1f58a8',
    fr: ['W', 'S'],
    canopy: 1,
    ten: 'Goodwill',
  },
  1017162349: {
    form: 'nw13',
    lv: 1,
    h: 5.2,
    wall: '#e0d5bf',
    roof: WHITE,
    trim: '#7c5a45',
    fr: ['W'],
    canopy: 1,
  },
  1017162350: {
    form: 'nw13',
    lv: 1,
    h: 5.2,
    wall: '#e0d5bf',
    roof: WHITE,
    trim: '#7c5a45',
    fr: ['W'],
    canopy: 1,
  },
  1017162355: { form: 'nw13', lv: 1, h: 4.4, wall: '#d9cfba', roof: '#d6d6d0', trim: '#7a4f3a', fr: ['W'] },
  1017162356: { form: 'nw13', lv: 1, h: 4.4, wall: '#d9cfba', roof: WHITE, trim: '#7a4f3a', fr: ['W'] },
  1017162357: { form: 'nw13', lv: 1, h: 4.4, wall: '#cfc4ae', roof: '#c8c8c2', trim: '#7a4f3a', fr: ['W'] },
  430123291: {
    form: 'nw13',
    lv: 1,
    h: 5.2,
    wall: '#e6e1d4',
    roof: WHITE,
    trim: '#3d5a80',
    fr: ['S', 'E'],
    canopy: 1,
  },
  1012507075: {
    form: 'nw13',
    lv: 1,
    h: 9.0,
    wall: '#e0dac9',
    roof: WHITE,
    trim: '#5a5f66',
    fr: ['S', 'E'],
    canopy: 1,
    units: 14,
    patch: [3205, -2278, 3250, -2220, TAR],
  },
  1012507076: {
    form: 'nw13',
    lv: 1,
    h: 8.4,
    wall: '#e6dfcf',
    roof: WHITE,
    trim: '#8c3a2f',
    fr: ['W'],
    canopy: 1,
    units: 10,
  },
  1017162346: {
    form: 'nw13',
    lv: 1,
    h: 8.0,
    wall: '#e2dccd',
    roof: WHITE,
    trim: '#33506f',
    fr: ['S', 'W'],
    canopy: 1,
    units: 8,
    ten: '2nd & Charles; The UPS Store',
    patch: [3458, -2421, 3501, -2377, '#74766f'],
  },
  458717708: {
    n: 'Pet Supermarket',
    address: '2339 NW 13th St',
    form: 'nw13',
    lv: 1,
    h: 6.0,
    wall: '#e8e2d2',
    roof: WHITE,
    trim: '#d4252b',
    fr: ['W', 'S'],
    canopy: 1,
  },
  1012507074: {
    n: "Lowe's",
    form: 'nw13',
    lv: 1,
    h: 11,
    wall: '#d7d8d4',
    roof: WHITE,
    trim: '#004990',
    fr: ['E', 'S'],
    canopy: 1,
    units: 40,
    ten: "Lowe's Home Improvement",
  },
  1017162347: { form: 'nw13', lv: 1, h: 3.8, wall: '#e6e0d2', roof: WHITE, trim: '#5a6a70', fr: ['W', 'S'] },
  430123293: {
    n: 'Coffee Culture',
    form: 'nw13',
    lv: 1,
    h: 4.4,
    wall: '#d8c9b0',
    roof: '#bfbfb8',
    trim: '#5a3a28',
    fr: ['W', 'N', 'S'],
  },
  1100984038: {
    address: '2035 NW 13th St',
    form: 'nw13',
    lv: 1,
    h: 5.2,
    wall: '#d8cdb8',
    roof: '#a8aaa3',
    trim: '#5f6a6d',
    fr: ['W'],
  },
  1096086821: {
    form: 'nw13',
    lv: 1,
    h: 4.6,
    wall: '#e2d4b8',
    roof: '#c6733b',
    trim: '#9a4a2f',
    fr: ['W', 'S'],
    gable: 1,
  },
  9500130001: {
    form: 'nw13',
    lv: 1,
    h: 4.2,
    wall: '#cfc3ae',
    roof: '#6b4132',
    trim: '#5b4a40',
    fr: ['S'],
    canopy: 1,
  },
  384772672: { form: 'nw13', shelter: 1 },
  384772675: { form: 'nw13', shelter: 1 },
  1017162358: { k: 'apartments', form: 'city', lv: 3, h: 10.5, wall: '#d9c9ae', roof: '#6c6a66' },
  1017162351: { form: 'shop', lv: 1, h: 4.4, wall: '#d8cbb4', roof: '#c7c9c4' },
  435066979: {
    n: 'Ward’s Supermarket',
    address: '515 NW 23rd Ave',
    form: 'nw13',
    lv: 1,
    h: 5.2,
    wall: '#e6dfcf',
    roof: WHITE,
    trim: '#924938',
    fr: ['N'],
    canopy: 1,
    units: 0,
  },
}

// Parking and paving seen in the aerial and absent from OSM.
const PADS = [
  ['parking', 3160, -2140, 3402, -2058], // Plaza Verde lot, SW corner
  ['paving', 3150, -2034, 3234, -1996], // service yard behind the shops
  ['parking', 3322, -2282, 3399, -2166], // lot east of the old-mall building
  ['paving', 3150, -2278, 3199, -2228],
  ['parking', 3278, -2440, 3403, -2294], // Lowe's lot
  ['parking', 3437, -2308, 3520, -2210],
  ['parking', 3480, -2353, 3517, -2318],
  ['parking', 3435, -2166, 3520, -2138],
  ['parking', 3437, -2138, 3483, -2072],
  ['parking', 3460, -2366, 3600, -2347],
]
const ring = (b) => b.p[0]
export function prepareNW13(city) {
  // Narrow strip between the two shopping lots in the imagery, absent from OSM.
  city.buildings.push({
    id: 9500130001,
    k: 'retail',
    cx: 3502.5,
    cy: -2182,
    a: 588,
    p: [[3478, -2188, 3527, -2188, 3527, -2176, 3478, -2176]],
  })
  for (const b of city.buildings) {
    const spec = SPEC[b.id]
    if (!spec) continue
    const { form, lv = 1, h = 2.9, n, address, an, k, wall, roof } = spec
    Object.assign(b, { form, lv, h, rs: 'flat', wall, roof })
    if (n) b.n = n
    if (address) b.address = address
    if (an) b.an = an
    if (k) b.k = k
  }
  for (const [k, x, z, X, Z] of PADS)
    city.areas.push({ k, p: [[x, z, X, z, X, Z, x, Z]], a: Math.round((X - x) * (Z - z)) })
}

const hash = (n) => {
  let s = (n * 2654435761) >>> 0
  return () => (s = (Math.imul(s ^ (s >>> 15), 2246822519) + 1013904223) >>> 0) / 4294967296
}
const inside = (p, x, z, pad) => {
  let c = false
  for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2)
    if (p[i + 1] > z !== p[j + 1] > z && x < ((p[j] - p[i]) * (z - p[i + 1])) / (p[j + 1] - p[i + 1]) + p[i])
      c = !c
  if (!c) return false
  for (let i = 0; i < p.length; i += 2) {
    const j = (i + 2) % p.length,
      dx = p[j] - p[i],
      dz = p[j + 1] - p[i + 1],
      l2 = dx * dx + dz * dz || 1,
      t = Math.max(0, Math.min(1, ((x - p[i]) * dx + (z - p[i + 1]) * dz) / l2))
    if (Math.hypot(x - p[i] - t * dx, z - p[i + 1] - t * dz) < pad) return false
  }
  return true
}

export function nw13(b, box, tri) {
  const spec = SPEC[b.id] || b,
    p = ring(b),
    h = b.h || spec.h || 5
  if (b.shelter || spec.shelter) {
    // RTS bus shelter: four posts, flat roof, bench.
    const xs = p.filter((_, i) => i % 2 === 0),
      zs = p.filter((_, i) => i % 2),
      cx = (Math.min(...xs) + Math.max(...xs)) / 2,
      cz = (Math.min(...zs) + Math.max(...zs)) / 2
    for (const [dx, dz] of [
      [-1.9, -0.8],
      [1.9, -0.8],
      [-1.9, 0.8],
      [1.9, 0.8],
    ])
      box(cx + dx, 1.3, cz + dz, 0.1, 2.6, 0.1, '#3d4a54')
    box(cx, 2.65, cz, 4.4, 0.14, 2.2, '#4c5a64')
    box(cx, 0.5, cz - 0.7, 3.2, 0.1, 0.4, '#7b848a')
    return
  }
  const wall = b.wall || spec.wall,
    roof = b.roof || spec.roof,
    trim = spec.trim || '#6b6b68'
  let signed = 0
  const pts = []
  for (let i = 0; i < p.length; i += 2) pts.push([p[i], p[i + 1]])
  for (let i = 0; i < pts.length; i++) {
    const [x0, z0] = pts[i],
      [x1, z1] = pts[(i + 1) % pts.length]
    signed += x0 * z1 - x1 * z0
  }
  const sgn = signed < 0 ? -1 : 1,
    face = { N: [0, -1], S: [0, 1], E: [1, 0], W: [-1, 0] }
  const quad = (A, B, C, D, paint, kind, uv) => {
    tri(A, B, C, paint, kind, uv && [uv[0], uv[1], uv[2]])
    tri(A, C, D, paint, kind, uv && [uv[0], uv[2], uv[3]])
  }
  for (let i = 0; i < pts.length; i++) {
    const [x0, z0] = pts[i],
      [x1, z1] = pts[(i + 1) % pts.length],
      dx = x1 - x0,
      dz = z1 - z0,
      len = Math.hypot(dx, dz)
    if (len < 0.3) continue
    const nx = (sgn * dz) / len,
      nz = (-sgn * dx) / len,
      a = -Math.atan2(dz, dx),
      mx = (x0 + x1) / 2,
      mz = (z0 + z1) / 2
    const front =
      len > 5 && (spec.front || (spec.fr || []).map((f) => face[f])).some(([u, v]) => nx * u + nz * v > 0.85)
    const uv = (cols, rows) => [
      [0, rows],
      [cols, rows],
      [cols, 0],
      [0, 0],
    ]
    // Plain wall to the roofline.
    quad(
      [x0, 0, z0],
      [x1, 0, z1],
      [x1, h, z1],
      [x0, h, z0],
      wall,
      0,
      uv(Math.max(1, Math.round(len / 4)), Math.max(1, Math.round(h / 3.5))),
    )
    if (front) {
      // Storefront glazing band with a darker header and a projecting canopy.
      const o = 0.07,
        g = (y0, y1) => [
          [x0 + nx * o, y0, z0 + nz * o],
          [x1 + nx * o, y0, z1 + nz * o],
          [x1 + nx * o, y1, z1 + nz * o],
          [x0 + nx * o, y1, z0 + nz * o],
        ]
      const gy0 = 0.35,
        gy1 = Math.min(3.5, h - 1.2)
      quad(...g(gy0, gy1), '#cfe1e8', 5, uv(Math.max(1, Math.round(len / 3.2)), 1))
      box(mx + nx * 0.1, gy1 + 0.25, mz + nz * 0.1, len, 0.5, 0.3, trim, a)
      if (spec.canopy) {
        box(mx + nx * 1.5, gy1 + 0.75, mz + nz * 1.5, len, 0.22, 3.0, '#d9d7ce', a)
        box(mx + nx * 3.0, gy1 + 0.6, mz + nz * 3.0, len, 0.5, 0.18, trim, a)
        if (spec.arcade)
          for (let s = 4; s < len - 1; s += 8)
            box(
              x0 + (dx / len) * s + nx * 2.9,
              gy1 / 2 + 0.2,
              z0 + (dz / len) * s + nz * 2.9,
              0.22,
              gy1 - 0.2,
              0.22,
              '#f3f1ea',
            )
      }
    }
    // Parapet cap.
    box(mx, h + 0.3, mz, len + 0.12, 0.6, 0.3, spec.gable ? trim : '#ddd9cf', a)
  }
  // Roof surface.
  const ringV = []
  for (const [x, z] of pts) ringV.push(new T.Vector2(x, z))
  for (const [i, j, k] of T.ShapeUtils.triangulateShape(ringV, []))
    tri(
      [pts[i][0], h + 0.05, pts[i][1]],
      [pts[k][0], h + 0.05, pts[k][1]],
      [pts[j][0], h + 0.05, pts[j][1]],
      roof,
      9,
    )
  // Roof areas that differ in the aerial.
  if (spec.patch) {
    const [x, z, X, Z, c] = spec.patch
    box((x + X) / 2, h + 0.1, (z + Z) / 2, X - x, 0.08, Z - z, c)
  }
  // Rooftop units on a loose grid.
  const area = b.a,
    rnd = hash(b.id),
    want = spec.units ?? Math.min(24, Math.round(area / 380))
  const xs = pts.map((q) => q[0]),
    zs = pts.map((q) => q[1]),
    x0 = Math.min(...xs),
    X = Math.max(...xs),
    z0 = Math.min(...zs),
    Z = Math.max(...zs)
  for (let n = 0, tries = 0; n < want && tries < want * 12; tries++) {
    const x = x0 + rnd() * (X - x0),
      z = z0 + rnd() * (Z - z0)
    if (!inside(p, x, z, 2.5)) continue
    n++
    const w = 1.6 + rnd() * 1.4
    box(x, h + 0.65, z, w, 1.1, w * 0.7, rnd() < 0.5 ? STEEL : '#c9cdcf')
  }
  if (butler[b.id]) butlerFront(b, box, tri)
  // Winn-Dixie entrance tower and Eastern Market style tall sign blade.
  if (spec.tower) {
    const [tx, TX, tz] = spec.tower
    box((tx + TX) / 2, h + 1.6, tz + 1.2, TX - tx, 3.2, 2.4, spec.trim)
    box((tx + TX) / 2, h + 3.4, tz + 1.2, TX - tx + 0.4, 0.4, 2.8, '#f3f1ea')
  }
}
