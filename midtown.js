// Midtown, west of NW 13th St: The Standard (1360 W University Ave), a ten-storey
// mixed-use block of student apartments, the AC Hotel (151 NW 14th St) and ground
// retail, with its parking structure north of it. Footprints are the OSM outlines
// from campus.json. Massing follows the Esri overhead: two courtyard wings joined
// by thin arms on the 13th St and 14th St sides, and a garage north of them topped
// by an amenity pool deck.
// prepareMidtown takes the combined campus + city data (world.js combine()).
const standard = 1873,
  garage = 958
const sites = {
  [standard]: ['The Standard', '1360 W University Ave', 10, 33, 'AC Hotel Gainesville', 'apartments'],
  [garage]: [
    'The Standard Parking Garage',
    '1360 W University Ave',
    8,
    24.5,
    'The Standard garage',
    'parking',
  ],
}

export function prepareMidtown(data, area) {
  for (const b of data.buildings) {
    const site = sites[b.id]
    if (!site) continue
    const [n, address, lv, h, an, k] = site
    Object.assign(b, { n, address, lv, h, an, k, form: 'midtown', rs: 'flat' })
    if (b.id === garage) b.am = 'parking'
    if (b.a == null && area) b.a = Math.round(area(b.p[0]))
  }
}

const cream = '#e6dcc8',
  sand = '#cdbb9c',
  brick = '#a5573f',
  grey = '#8f969a',
  glass = '#4f6470',
  concrete = '#c9c6be',
  dark = '#3c4246',
  roof = '#e4e5df',
  silver = '#b9c3c8',
  steel = '#526371',
  deck = '#c8b48f',
  pool = '#3fa7c9'

export function midtown(b, box, tri) {
  function wall(x, z, X, Z, lo, hi, c, kind, n, levels) {
    const a = [x, lo, z],
      d = [x, hi, z],
      p = [X, lo, Z],
      q = [X, hi, Z]
    tri(a, p, q, c, kind, [
      [0, levels],
      [n, levels],
      [n, 0],
    ])
    tri(a, q, d, c, kind, [
      [0, levels],
      [n, 0],
      [0, 0],
    ])
  }
  // Rectangle walls; `skip` lists sides (x, X, z, Z) shared with a neighbouring bar.
  function block(x, z, X, Z, lo, hi, c, kind, levels, step, cap = roof, skip = '') {
    const w = X - x,
      d = Z - z,
      n = Math.max(1, Math.round(w / step)),
      m = Math.max(1, Math.round(d / step))
    if (!skip.includes('x')) wall(x, z, x, Z, lo, hi, c, kind, m, levels)
    if (!skip.includes('X')) wall(X, z, X, Z, lo, hi, c, kind, m, levels)
    if (!skip.includes('z')) wall(x, z, X, z, lo, hi, c, kind, n, levels)
    if (!skip.includes('Z')) wall(x, Z, X, Z, lo, hi, c, kind, n, levels)
    if (cap) box((x + X) / 2, hi, (z + Z) / 2, w + 0.22, 0.26, d + 0.22, cap)
  }
  function condenser(x, z, y, w = 1.4) {
    box(x, y + 0.46, z, w, 0.78, w, silver)
    box(x, y + 0.88, z, w * 0.74, 0.06, w * 0.74, steel)
  }
  function parapet(x, z, X, Z, y) {
    box((x + X) / 2, y + 0.55, z, X - x, 1.1, 0.3, sand)
    box((x + X) / 2, y + 0.55, Z, X - x, 1.1, 0.3, sand)
    box(x, y + 0.55, (z + Z) / 2, 0.3, 1.1, Z - z, sand)
    box(X, y + 0.55, (z + Z) / 2, 0.3, 1.1, Z - z, sand)
  }

  if (b.id === standard) {
    const h = b.h,
      base = 4.6
    // Bars: [x, z, X, Z, skipped sides]
    const bars = [
      // North wing around the north courtyard (3319-3376 x 140.5-157).
      [3301.9, 123.2, 3393.9, 140.5, ''],
      [3301.9, 157, 3393.9, 177.1, ''],
      [3301.9, 140.5, 3319.3, 157, 'zZ'],
      [3376.4, 140.5, 3393.9, 157, 'zZ'],
      // South wing around the south courtyard (3331.5-3373.4 x 212.5-233.7),
      // its arms running up to the north wing along 14th and 13th.
      [3322.9, 177.1, 3331.5, 244.8, 'z'],
      [3373.4, 177.1, 3392.3, 240.5, 'z'],
      [3331.5, 195.7, 3373.4, 212.5, 'xX'],
      [3327.9, 233.7, 3386.8, 250.4, ''],
    ]
    for (const [x, z, X, Z, skip] of bars) {
      // Retail and lobby glazing at street level, stucco above.
      block(x, z, X, Z, 0, base, glass, 5, 1, 4, null, skip)
      box((x + X) / 2, base, (z + Z) / 2, X - x + 0.5, 0.45, Z - z + 0.5, grey)
      block(x, z, X, Z, base, h, cream, 12, 9, 3.6, roof, skip)
      parapet(x, z, X, Z, h)
    }
    // Landmark's retail flyer shows stacked balconies along University,
    // glazed southeast corner and the AC Hotel on the NW 14th St side.
    for (const x of [3336, 3353, 3369]) wall(x - 3, 250.52, x + 3, 250.52, base, h, '#dbb596', 1, 2, 9)
    for (const x of [3343, 3359, 3377])
      for (let i = 0; i < 9; i++) {
        const y = base + ((h - base) * i) / 9
        box(x, y, 251.15, 5.9, 0.23, 1.55, roof)
        box(x, y + 0.62, 251.9, 5.8, 1, 0.11, '#819da8')
        box(x, y + 1.14, 251.9, 5.94, 0.09, 0.15, cream)
        for (const side of [-1, 1]) box(x + side * 2.88, y + 0.56, 251.15, 0.14, 1.12, 1.55, cream)
      }
    for (const z of [132, 166, 205, 228]) {
      const x = z < 177 ? 3394.02 : 3392.42
      wall(x, z - 3.5, x, z + 3.5, base, h, brick, 1, 2, 9)
    }
    wall(3380.3, 250.58, 3386.9, 250.58, base, h, '#8098a4', 5, 3, 9)
    wall(3386.94, 250.4, 3386.94, 240.7, base, h, '#8098a4', 5, 4, 9)
    wall(3301.76, 133, 3301.76, 163, base, h, '#a3a39e', 12, 9, 9)
    box(3300.2, 4, 149, 3.5, 0.38, 14, steel)
    // Storefront canopy along University Ave.
    box(3357.3, 4.1, 251.6, 58, 0.22, 2.2, dark)
    // South courtyard podium: amenity deck with pool over the ground floor.
    box(3352.4, 3.6, 223.1, 41.9, 7.2, 21.2, concrete)
    box(3352.4, 7.25, 223.1, 41.9, 0.2, 21.2, deck)
    box(3352.4, 7.4, 226, 14, 0.12, 6, pool)
    // North courtyard: landscaped deck at the second floor, hotel pool on the west roof.
    box(3347.9, 3.6, 148.8, 57.1, 7.2, 16.5, concrete)
    box(3347.9, 7.25, 148.8, 57.1, 0.2, 16.5, deck)
    box(3310, h + 0.25, 148.8, 12, 0.18, 14, deck)
    box(3310, h + 0.39, 148.8, 5, 0.14, 11, pool)
    // Rows of rooftop condensers and stair / elevator overruns.
    for (const [x, z, X, Z] of bars) {
      if (x === 3301.9 && z === 140.5) continue
      const along = X - x > Z - z
      const len = along ? X - x : Z - z
      const k = Math.floor((len - 4) / 3.2)
      for (let i = 0; i < k; i++) {
        const t = 2 + i * 3.2 + 1.6
        if (along) condenser(x + t, (z + Z) / 2, h + 0.13)
        else condenser((x + X) / 2, z + t, h + 0.13)
      }
    }
    for (const [x, z] of [
      [3310, 131],
      [3386, 131],
      [3310, 168],
      [3386, 168],
      [3327, 240],
      [3383, 236],
      [3352, 204],
    ]) {
      box(x, h + 1.8, z, 5, 3.6, 5.5, concrete)
      box(x, h + 3.65, z, 5.3, 0.2, 5.8, roof)
    }
  }

  if (b.id === garage) {
    const x = 3300.2,
      z = 70.7,
      X = 3398.9,
      Z = 109.4,
      levels = 8,
      fh = 3.05,
      top = levels * fh
    // Dark open-deck interior behind precast spandrels, one band per level.
    box((x + X) / 2, top / 2, (z + Z) / 2, X - x - 1.2, top, Z - z - 1.2, dark)
    for (let i = 0; i <= levels; i++) {
      const y = i * fh + 0.55
      box((x + X) / 2, y, z, X - x, 1.1, 0.35, concrete)
      box((x + X) / 2, y, Z, X - x, 1.1, 0.35, concrete)
      box(x, y, (z + Z) / 2, 0.35, 1.1, Z - z, concrete)
      box(X, y, (z + Z) / 2, 0.35, 1.1, Z - z, concrete)
    }
    for (let u = x; u <= X + 0.01; u += (X - x) / 12) {
      box(u, top / 2, z, 0.7, top, 0.5, concrete)
      box(u, top / 2, Z, 0.7, top, 0.5, concrete)
    }
    for (let v = z; v <= Z + 0.01; v += (Z - z) / 4) {
      box(x, top / 2, v, 0.5, top, 0.7, concrete)
      box(X, top / 2, v, 0.5, top, 0.7, concrete)
    }
    box((x + X) / 2, top + 0.13, (z + Z) / 2, X - x + 0.3, 0.26, Z - z + 0.3, roof)
    // Rooftop amenity: pool deck on the west half, enclosed clubhouse on the east.
    box(3324, top + 0.33, 90, 44, 0.14, 34, deck)
    for (const cx of [3313, 3332]) {
      box(cx, top + 0.45, 84, 15, 0.1, 8, '#4977a3')
      for (const v of [-1, 1]) {
        box(cx, top + 0.52, 84 + 3 * v, 13, 0.04, 0.12, roof)
        for (const line of [2.1, 6.5]) box(cx + line * v, top + 0.52, 84, 0.12, 0.04, 6, roof)
      }
      box(cx, top + 0.95, 84, 0.09, 0.9, 6.4, steel)
    }
    box(3322, top + 0.45, 99, 26, 0.12, 8, pool)
    for (let j = 0; j < 16; j++) box(X + 0.4, top * 0.55, z + 2 + j * 2.3, 0.6, top * 0.9, 0.37, silver)
    block(3350, 71.5, 3398, 108.6, top, top + 4.2, cream, 12, 1, 3.6, roof)
    parapet(3300.4, 70.9, 3350, 109.2, top)
    for (let i = 0; i < 6; i++) condenser(3357 + i * 6.5, 90, top + 4.35)
    // Stair towers at the corners.
    for (const [sx, sz] of [
      [3302.5, 73],
      [3302.5, 107],
    ])
      box(sx, (top + 3.2) / 2, sz, 4.4, top + 3.2, 4.4, cream)
  }
}
