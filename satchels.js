// Satchel's Pizza & Lightnin' Salvage Enterprises, 1800 NE 23rd Ave.
// OSM outlines define the four attached compound volumes (south-to-north):
// 970236147 front stained-glass pavilion, 970236148 kitchen/dining core,
// 912630842 rebuilt 2-story Lightnin' Salvage, 970236149 north mosaic wing.
// Roofs, awnings, mosaics, balconies and the vintage dining van follow the
// ArcGIS aerial and public street-level photos (Wikimedia Commons, LSE).
const pizza = 970236147,
  kitchen = 970236148,
  salvage = 912630842,
  northWing = 970236149

const sites = {
  [pizza]: ["Satchel's Pizza", '1800 NE 23rd Ave', 1, 4.1],
  [kitchen]: [undefined, '1800 NE 23rd Ave', 1, 4.3],
  [salvage]: ["Lightnin' Salvage Enterprises", '1800 NE 23rd Ave', 2, 7.5],
  [northWing]: [undefined, '1800 NE 23rd Ave', 1, 4.95],
}

export function prepareSatchels(city, area) {
  for (const b of city.buildings) {
    const site = sites[b.id]
    if (!site) continue
    const [n, address, lv, h] = site
    Object.assign(b, { address, lv, h, form: 'satchels', rs: 'flat' })
    if (n) b.n = n
  }
  const pad = (k, x, z, X, Z) => {
    const p = [x, z, X, z, X, Z, x, Z]
    city.areas.push({ k, p: [p], a: Math.round(area ? area(p) : (X - x) * (Z - z)) })
  }
  // East asphalt lot, driveway apron, front brick patio around the van, west garden.
  pad('parking', 7026.8, -2214.2, 7044.5, -2143.4)
  pad('parking', 7033.6, -2143.4, 7038.8, -2137.8)
  pad('paving', 7023.8, -2197.1, 7028.4, -2151.4)
  pad('brickPlaza', 7014.4, -2151.6, 7029.6, -2143.6)
  pad('garden', 7010.8, -2197.2, 7016.5, -2144.2)
  for (const r of city.roads) {
    const [x, z] = r.p
    if ((r.k === 'service' || r.k === 'aisle') && x >= 7025 && x <= 7042 && z >= -2216 && z <= -2133)
      r.lot = true
  }
}

const roof = '#e6e8e3',
  metal = '#d4d8d5',
  stucco = '#939aa1',
  silver = '#b9c1c6',
  steel = '#4a555e',
  dark = '#2b2d30',
  timber = '#4e3524',
  white = '#f1f2ee',
  ochre = '#d8b345',
  orange = '#df5f24',
  terra = '#c8562a',
  crimson = '#be332c',
  yellow = '#e6ba2e',
  cobalt = '#2b5ca2',
  teal = '#2e9094',
  green = '#43843c'

const mosaicPalette = [crimson, orange, yellow, teal, cobalt, green, '#d47e2c', '#3c6e8c']

// Stroke font on a 3x3 cell (0..8 row-major), same convention as innovation.js.
const glyphs = {
  S: '20 03 35 58 86',
  A: '61 18 35',
  T: '02 17',
  C: '20 06 68',
  H: '06 28 35',
  E: '20 06 68 34',
  L: '06 68',
  "'": '14',
  P: '60 02 25 53',
  I: '17',
  Z: '02 26 68',
}

export function satchels(b, box, tri) {
  function quad(a, p, q, d, c, kind = 0, uv = null) {
    tri(a, p, q, c, kind, uv ? [uv[0], uv[1], uv[2]] : null)
    tri(a, q, d, c, kind, uv ? [uv[0], uv[2], uv[3]] : null)
  }
  function wall(x, z, X, Z, lo, hi, c, kind = 0, n = 1, levels = 1) {
    quad(
      [x, lo, z],
      [X, lo, Z],
      [X, hi, Z],
      [x, hi, z],
      c,
      kind,
      [
        [0, levels],
        [n, levels],
        [n, 0],
        [0, 0],
      ],
    )
  }
  function roofCap(x, z, X, Z, ySouth, yNorth, c = roof, kind = 10) {
    const n = Math.max(1, Math.round((X - x) / 1.4))
    const m = Math.max(1, Math.round((Z - z) / 2))
    quad(
      [x, yNorth, z],
      [X, yNorth, z],
      [X, ySouth, Z],
      [x, ySouth, Z],
      c,
      kind,
      [
        [0, 0],
        [n, 0],
        [n, m],
        [0, m],
      ],
    )
  }
  function shedVolume(x, z, X, Z, lo, yNorth, ySouth, c, cap = roof) {
    wall(x, z, X, z, lo, yNorth, c)
    wall(x, Z, X, Z, lo, ySouth, c)
    quad([x, lo, z], [x, lo, Z], [x, ySouth, Z], [x, yNorth, z], c)
    quad([X, lo, z], [X, lo, Z], [X, ySouth, Z], [X, yNorth, z], c)
    roofCap(x - 0.12, z - 0.12, X + 0.12, Z + 0.12, ySouth + 0.06, yNorth + 0.06, cap)
  }
  function condenser(x, z, y, w = 1.15) {
    box(x, y + 0.38, z, w, 0.72, w, silver)
    box(x, y + 0.76, z, w * 0.72, 0.06, w * 0.72, steel)
  }
  // Draw bold hand-painted stroke text on a south-facing (+z) or east-facing (+x) wall.
  function lettering(text, axis, fixed, start, yTop, step, w, h, c) {
    for (const [i, ch] of [...text].entries()) {
      const strokes = glyphs[ch]
      if (!strokes) continue
      for (const pair of strokes.replaceAll(' ', '').match(/../g)) {
        const [a, d] = [...pair].map(Number)
        const s0 = start + i * step + (a % 3) * (w / 2)
        const y0 = yTop - Math.floor(a / 3) * (h / 2)
        const s1 = start + i * step + (d % 3) * (w / 2)
        const y1 = yTop - Math.floor(d / 3) * (h / 2)
        const len = Math.hypot(s1 - s0, y1 - y0) || 1
        const ds = ((y1 - y0) * 0.036) / len
        const dy = ((s0 - s1) * 0.036) / len
        const pt = (s, y) => (axis === 'z' ? [s, y, fixed] : [fixed, y, s])
        quad(pt(s0 - ds, y0 - dy), pt(s0 + ds, y0 + dy), pt(s1 + ds, y1 + dy), pt(s1 - ds, y1 - dy), c)
      }
    }
  }
  // Stained-glass casement bay: orange outer frame, green inner trim, jewel-toned glass.
  function stainedBay(axis, fixed, s0, s1, y0, y1, seed, open = false) {
    const sm = (s0 + s1) / 2,
      ym = (y0 + y1) / 2,
      span = s1 - s0,
      ht = y1 - y0
    const off = axis === 'z' ? [sm, ym, fixed] : [fixed, ym, sm]
    const dims = axis === 'z' ? [span, ht, 0.14] : [0.14, ht, span]
    box(off[0], off[1], off[2], dims[0], dims[1], dims[2], orange)
    // Inner green frame strips
    const gDimsH = axis === 'z' ? [span - 0.12, 0.07, 0.16] : [0.16, 0.07, span - 0.12]
    for (const y of [y0 + 0.07, y1 - 0.07]) box(off[0], y, off[2], gDimsH[0], gDimsH[1], gDimsH[2], green)
    // Backing luminous glass so the stained-glass pavilion glows at dusk
    const fOut = fixed + 0.085
    if (axis === 'z') wall(s0 + 0.09, fOut, s1 - 0.09, fOut, y0 + 0.09, y1 - 0.09, '#f2cf8a', 5, 1, 1)
    else wall(fOut, s0 + 0.09, fOut, s1 - 0.09, y0 + 0.09, y1 - 0.09, '#f2cf8a', 5, 1, 1)
    // Mosaic stained-glass triangles over the pane
    const cols = 3,
      rows = 2
    const ds = (span - 0.2) / cols,
      dy = (ht - 0.2) / rows
    const fArt = fixed + 0.095
    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        const u0 = s0 + 0.1 + i * ds,
          u1 = u0 + ds
        const v0 = y0 + 0.1 + j * dy,
          v1 = v0 + dy
        const p = (u, v) => (axis === 'z' ? [u, v, fArt] : [fArt, v, u])
        const c1 = mosaicPalette[(seed + i * 3 + j * 5) % mosaicPalette.length]
        const c2 = mosaicPalette[(seed + i * 5 + j * 2 + 1) % mosaicPalette.length]
        tri(p(u0, v0), p(u1, v0), p(u1, v1), c1, (i + j) % 2 ? 5 : 0)
        tri(p(u0, v0), p(u1, v1), p(u0, v1), c2, (i + j) % 2 ? 0 : 5)
      }
    }
    // Optional propped-open casement leaf (verified in street photos)
    if (open && axis === 'z') {
      box(s0 + 0.22, ym, fixed + 0.28, 0.56, ht - 0.12, 0.06, orange, 0.55)
      box(s0 + 0.22, ym, fixed + 0.28, 0.44, ht - 0.24, 0.08, mosaicPalette[seed % mosaicPalette.length], 0.55)
    }
  }
  // Multi-colored rectangular tile mosaic grid on an axis-aligned wall face.
  function mosaicGrid(axis, fixed, s0, s1, y0, y1, cols, rows, seed) {
    const ds = (s1 - s0) / cols,
      dy = (y1 - y0) / rows
    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        const c = mosaicPalette[(seed + i * 7 + j * 11 + ((i * j) % 5)) % mosaicPalette.length]
        const sm = s0 + (i + 0.5) * ds,
          ym = y0 + (j + 0.5) * dy
        if (axis === 'x') box(fixed, ym, sm, 0.07, dy * 0.9, ds * 0.9, c)
        else box(sm, ym, fixed, ds * 0.9, dy * 0.9, 0.07, c)
      }
    }
  }
  // Lush bamboo cluster shading the vintage van and garden patio.
  function bamboo(x, z, stalks = 5, h = 4.4) {
    for (let i = 0; i < stalks; i++) {
      const a = i * 1.28 + x * 0.7
      const bx = x + Math.cos(a) * 0.42,
        bz = z + Math.sin(a) * 0.42
      const bh = h * (0.78 + (i % 3) * 0.11)
      box(bx, bh / 2, bz, 0.08, bh, 0.08, i % 2 ? '#6c9c43' : '#58893a')
      for (let j = 0; j < 4; j++) {
        const fa = a + j * 1.55
        const fx = Math.cos(fa),
          fz = Math.sin(fa),
          fy = bh * (0.64 + j * 0.09)
        tri(
          [bx, fy, bz],
          [bx + fx * 0.95 - fz * 0.32, fy + 0.32, bz + fz * 0.95 + fx * 0.32],
          [bx + fx * 1.65, fy - 0.24, bz + fz * 1.65],
          (i + j) % 2 ? '#5d9841' : '#79ab4a',
        )
      }
    }
  }

  if (b.id === pizza) {
    // Front stained-glass dining pavilion: x [7016.4, 7027.9], z [-2160.3, -2151.5]
    const x0 = 7016.4,
      x1 = 7027.9,
      z0 = -2160.3,
      z1 = -2151.5
    // Core shell (north wall abuts kitchen 970236148; west wall is stucco/block).
    wall(x0, z0, x0, z1, 0, 3.25, '#c89b60')
    wall(x0, z0, x1, z0, 0, 4.1, '#c89b60')
    // Concrete-block + painted burnt-orange/ochre knee wall on south & east faces.
    wall(x0, z1, x1, z1, 0, 1.05, '#9d9b92')
    wall(x1, z0, x1, z1, 0, 1.05, '#9d9b92')
    for (let i = 0; i < 6; i++) {
      const sx = x0 + 0.5 + i * 1.85
      box(sx + 0.72, 0.56, z1 + 0.05, 1.45, 0.78, 0.09, i % 3 === 0 ? terra : i % 3 === 1 ? ochre : '#8e8d84')
    }
    for (let i = 0; i < 4; i++) {
      const sz = z0 + 0.5 + i * 2.05
      box(x1 + 0.05, 0.56, sz + 0.85, 0.09, 0.78, 1.6, i % 2 ? terra : ochre)
    }
    // Stained-glass casement + clerestory bands along south (NE 23rd) & east (porch).
    for (let i = 0; i < 6; i++) {
      const sx0 = x0 + 0.2 + i * 1.85,
        sx1 = sx0 + 1.72
      stainedBay('z', z1, sx0, sx1, 1.08, 2.34, i * 3 + 1, i === 1 || i === 3 || i === 4)
      stainedBay('z', z1, sx0, sx1, 2.42, 3.2, i * 5 + 4, false)
      box(sx0 - 0.06, 2.15, z1 + 0.04, 0.14, 2.25, 0.18, timber)
    }
    box(x1 - 0.06, 2.15, z1 + 0.04, 0.16, 2.25, 0.18, timber)
    for (let i = 0; i < 4; i++) {
      const sz0 = z0 + 0.25 + i * 2.08,
        sz1 = sz0 + 1.92
      stainedBay('x', x1, sz0, sz1, 1.08, 2.34, i * 4 + 7, false)
      stainedBay('x', x1, sz0, sz1, 2.42, 3.2, i * 2 + 11, false)
      box(x1 + 0.04, 2.15, sz0 - 0.06, 0.18, 2.25, 0.14, timber)
    }
    // Iconic yellow/ochre upper fascia frieze with terracotta cornice trim & flat roof.
    wall(x0, z1, x1, z1, 3.25, 4.04, ochre)
    wall(x1, z0, x1, z1, 3.25, 4.04, ochre)
    wall(x0, z0, x0, z1, 3.25, 4.04, ochre)
    box((x0 + x1) / 2, 4.08, z1 + 0.06, x1 - x0 + 0.36, 0.2, 0.24, terra)
    box(x1 + 0.06, 4.08, (z0 + z1) / 2, 0.24, 0.2, z1 - z0 + 0.36, terra)
    box(x0 - 0.06, 4.08, (z0 + z1) / 2, 0.24, 0.2, z1 - z0 + 0.36, terra)
    roofCap(x0 - 0.14, z0 - 0.1, x1 + 0.14, z1 + 0.14, 4.14, 4.2, roof)
    condenser(7020.4, -2156.2, 4.18, 1.1)
    condenser(7024.8, -2155.8, 4.18, 0.95)
    // Hand-painted "SATCHEL'S PIZZA" fascia lettering on south & east faces.
    lettering("SATCHEL'S PIZZA", 'z', z1 + 0.08, 7017.15, 3.88, 0.68, 0.44, 0.48, '#4c2918')
    lettering("SATCHEL'S", 'x', x1 + 0.08, -2159.1, 3.88, 0.72, 0.44, 0.46, '#4c2918')

    // South terracotta-underside awning shading the patio & van edge (visible in aerial).
    quad(
      [x0 - 0.2, 3.42, z1],
      [x1 + 0.6, 3.42, z1],
      [x1 + 0.6, 2.94, z1 + 2.95],
      [x0 - 0.2, 2.94, z1 + 2.95],
      terra,
    )
    quad(
      [x0 - 0.2, 3.48, z1],
      [x1 + 0.6, 3.48, z1],
      [x1 + 0.6, 3.0, z1 + 2.95],
      [x0 - 0.2, 3.0, z1 + 2.95],
      metal,
      10,
      [
        [0, 0],
        [8, 0],
        [8, 2],
        [0, 2],
      ],
    )
    box((x0 + x1) / 2 + 0.2, 2.95, z1 + 2.95, x1 - x0 + 0.85, 0.14, 0.12, terra)
    for (const px of [7016.6, 7020.4, 7024.4, 7028.1]) box(px, 1.48, z1 + 2.82, 0.13, 2.96, 0.13, timber)

    // East covered entrance porch + hanging brown gable sign ("WE ARE CLOSED SUNDAYS & MONDAYS").
    quad(
      [x1, 3.45, z0],
      [x1 + 2.25, 3.05, z0],
      [x1 + 2.25, 3.05, z1 + 0.4],
      [x1, 3.45, z1 + 0.4],
      metal,
      10,
      [
        [0, 0],
        [2, 0],
        [2, 6],
        [0, 6],
      ],
    )
    for (const pz of [-2159.8, -2156.2, -2152.2]) box(x1 + 2.1, 1.52, pz, 0.14, 3.05, 0.14, timber)
    // Hanging warm globe lanterns & folk sign at the southeast porch entry
    for (const pz of [-2158.4, -2155.4, -2152.8]) box(x1 + 1.15, 2.75, pz, 0.24, 0.24, 0.24, '#f2c956')
    box(x1 + 1.12, 2.65, z1 + 0.25, 1.85, 0.62, 0.08, '#5c3c27')
    box(x1 + 1.12, 2.78, z1 + 0.3, 1.55, 0.09, 0.03, '#e8dfd0')
    box(x1 + 1.12, 2.53, z1 + 0.3, 1.62, 0.09, 0.03, '#e8dfd0')
    // Host stand counter on the east porch
    box(x1 + 0.85, 0.55, -2154.6, 0.72, 1.1, 1.65, '#8c4b2d')

    // ICONIC 1965 TURQUOISE FORD FALCON ECONOLINE DINING VAN (parked out front along NE 23rd).
    const vx = 7020.2,
      vz = -2147.6
    // Main cab-over body (turquoise upper, sky-blue lower, rust patina near nose/arches).
    box(vx, 0.82, vz, 4.26, 0.74, 1.84, '#2f8bc2')
    box(vx, 1.38, vz, 4.22, 0.52, 1.82, '#39a9b5')
    box(vx + 0.04, 1.84, vz, 4.1, 0.44, 1.76, '#48b7c0')
    box(vx + 0.04, 2.08, vz, 3.92, 0.08, 1.66, '#b8d7d6')
    // Flat cab-over nose, bumper, headlights & steeply raked windshield (-x front).
    box(vx - 2.15, 0.72, vz, 0.14, 0.58, 1.76, '#39a9b5')
    box(vx - 2.22, 0.44, vz, 0.14, 0.14, 1.86, '#8c7e74')
    for (const dz of [-0.62, 0.62]) box(vx - 2.2, 0.76, vz + dz, 0.08, 0.18, 0.18, '#f5ecc4')
    box(vx - 2.19, 0.76, vz, 0.07, 0.14, 0.88, '#c8cfd1')
    wall(vx - 2.12, vz - 0.78, vx - 2.12, vz + 0.78, 1.24, 1.88, '#345870', 5, 2, 1)
    // Four side windows per side + rust patina + colorful hand-painted sticker collage.
    for (const side of [-1, 1]) {
      const sz = vz + side * 0.92
      for (const [dx, w] of [
        [-1.62, 0.62],
        [-0.98, 0.36],
        [-0.22, 0.82],
        [0.72, 0.82],
        [1.62, 0.72],
      ]) {
        box(vx + dx, 1.56, sz, w, 0.46, 0.04, '#2c4a60')
        box(vx + dx, 1.56, sz + side * 0.015, w - 0.08, 0.38, 0.03, '#4f7a92')
      }
      // Rust patina accents & vibrant stickers along the flanks
      box(vx - 1.35, 0.94, sz + side * 0.01, 0.46, 0.58, 0.03, '#7d4a2e')
      for (const [dx, y, w, h, c] of [
        [-1.68, 0.95, 0.42, 0.18, yellow],
        [-0.82, 0.92, 0.45, 0.24, '#f0eee8'],
        [-0.18, 0.88, 0.58, 0.28, orange],
        [0.42, 0.96, 0.54, 0.26, '#f2f3ef'],
        [0.95, 0.82, 0.38, 0.22, crimson],
        [1.45, 0.98, 0.48, 0.2, yellow],
        [1.78, 0.84, 0.32, 0.24, green],
      ])
        box(vx + dx, y, sz + side * 0.018, w, h, 0.02, c)
    }
    // Wheels with silver Ford hubcaps.
    for (const dx of [-1.42, 1.34]) {
      for (const side of [-1, 1]) {
        box(vx + dx, 0.34, vz + side * 0.86, 0.64, 0.64, 0.24, '#222427')
        box(vx + dx, 0.34, vz + side * 0.94, 0.36, 0.36, 0.12, '#d5dadf')
      }
    }
    // Open rear double doors (+x) revealing the interior wooden dining booth & table.
    box(vx + 2.38, 1.18, vz - 0.98, 0.72, 1.46, 0.08, '#269aa6', -0.45)
    box(vx + 2.38, 1.18, vz + 0.98, 0.72, 1.46, 0.08, '#269aa6', 0.45)
    box(vx + 2.12, 0.42, vz, 0.14, 0.14, 1.84, '#7d6b5d')
    box(vx + 2.35, 0.18, vz, 0.46, 0.28, 0.92, '#8b7756')
    box(vx + 0.95, 0.86, vz, 1.25, 0.08, 0.72, '#8a522c')
    box(vx + 0.95, 0.62, vz - 0.56, 1.55, 0.44, 0.46, '#9c6638')
    box(vx + 0.95, 0.62, vz + 0.56, 1.55, 0.44, 0.46, '#9c6638')

    // Blue-and-turquoise tiled mosaic bench right in front of the van (Wikimedia photo).
    box(7020.4, 0.44, -2146.05, 1.85, 0.1, 0.48, '#3876c4')
    mosaicGrid('z', -2145.8, 7019.5, 7021.3, 0.39, 0.49, 10, 1, 3)
    for (const bx of [7019.85, 7020.95]) box(bx, 0.2, -2146.05, 0.24, 0.4, 0.28, '#3e6f98')

    // Front patio table with burnt-orange umbrella & lush bamboo clusters.
    box(7025.2, 0.76, -2147.2, 1.25, 0.08, 1.25, '#3b8c8e')
    box(7025.2, 1.22, -2147.2, 0.08, 2.44, 0.08, dark)
    for (let i = 0; i < 6; i++) {
      const a0 = (i * Math.PI) / 3,
        a1 = ((i + 1) * Math.PI) / 3
      tri(
        [7025.2, 2.52, -2147.2],
        [7025.2 + Math.cos(a0) * 1.45, 2.15, -2147.2 + Math.sin(a0) * 1.45],
        [7025.2 + Math.cos(a1) * 1.45, 2.15, -2147.2 + Math.sin(a1) * 1.45],
        i % 2 ? '#d95526' : '#c64920',
      )
    }
    bamboo(7017.1, -2149.2, 6, 4.8)
    bamboo(7023.4, -2145.8, 5, 4.2)

    // Folk-art roadside sign near the NE 23rd Ave driveway entrance (north of sidewalk).
    for (const sx of [7029.6, 7031.2]) box(sx, 1.45, -2144.8, 0.14, 2.9, 0.14, timber)
    box(7030.4, 2.25, -2144.8, 2.05, 1.1, 0.16, ochre)
    box(7030.4, 2.25, -2144.7, 1.85, 0.88, 0.06, terra)
    box(7030.4, 2.28, -2144.66, 1.52, 0.22, 0.04, yellow)
  }

  if (b.id === kitchen) {
    // Main kitchen & indoor dining core: x [7016.3, 7027.8], z [-2174.0, -2160.2]
    const x0 = 7016.3,
      x1 = 7027.8,
      z0 = -2174.0,
      z1 = -2160.2
    shedVolume(x0, z0, x1, z1, 0, 4.25, 4.35, '#d4a66a', roof)
    // Warm terracotta lower dado & colorful mosaic accent stripe along the east walkway.
    box(x1 + 0.04, 0.65, (z0 + z1) / 2, 0.08, 1.3, z1 - z0, '#b95c34')
    mosaicGrid('x', x1 + 0.07, z0 + 0.6, z1 - 0.6, 1.32, 1.86, 18, 2, 9)
    // Dark-framed dining windows along east & west walls.
    for (const sz of [-2171.6, -2168.4, -2165.2, -2162.4]) {
      box(x1 + 0.05, 2.55, sz, 0.12, 1.35, 1.95, timber)
      wall(x1 + 0.12, sz - 0.86, x1 + 0.12, sz + 0.86, 1.95, 3.15, '#e8cd8e', 5, 2, 1)
      box(x0 - 0.05, 2.45, sz, 0.12, 1.3, 1.8, timber)
      wall(x0 - 0.12, sz - 0.78, x0 - 0.12, sz + 0.78, 1.88, 3.02, '#e8cd8e', 5, 2, 1)
    }
    // Continuous east walkway canopy bridging from front porch to Lightnin' Salvage.
    quad(
      [x1, 3.45, z0 - 1.6],
      [x1 + 2.25, 3.05, z0 - 1.6],
      [x1 + 2.25, 3.05, z1],
      [x1, 3.45, z1],
      metal,
      10,
      [
        [0, 0],
        [2, 0],
        [2, 9],
        [0, 9],
      ],
    )
    for (let i = 0; i <= 4; i++) box(x1 + 2.1, 1.52, z0 - 1.2 + i * 3.65, 0.14, 3.05, 0.14, timber)
    // Kitchen exhaust hood, stainless vent stack & rooftop condensers (visible in aerial).
    box(7021.8, 4.82, -2167.2, 2.4, 0.95, 2.8, silver)
    box(7021.8, 5.45, -2167.2, 0.65, 0.85, 0.65, steel)
    condenser(7020.2, -2163.0, 4.35, 1.25)
    condenser(7024.4, -2170.8, 4.3, 1.2)
    // West shaded garden pergola / greenhouse seating area (x 7012.2..7016.3).
    for (const pz of [-2171.5, -2167.0, -2162.5, -2158.0, -2153.5])
      box(7012.4, 1.48, pz, 0.15, 2.96, 0.15, timber)
    for (let i = 0; i <= 9; i++)
      box(7014.35, 2.96, -2171.5 + i * 2.0, 4.1, 0.1, 0.14, '#7d5336')
    quad(
      [7012.3, 3.02, -2171.6],
      [7016.3, 3.3, -2171.6],
      [7016.3, 3.3, -2153.4],
      [7012.3, 3.02, -2153.4],
      '#9bc1b2',
      5,
      [
        [0, 0],
        [2, 0],
        [2, 8],
        [0, 8],
      ],
    )
    for (const [tz, c] of [
      [-2169.2, teal],
      [-2164.6, orange],
      [-2160.0, cobalt],
      [-2155.6, yellow],
    ]) {
      box(7014.2, 0.74, tz, 1.3, 0.08, 1.3, c)
      box(7014.2, 0.37, tz, 0.22, 0.74, 0.22, timber)
    }
  }

  if (b.id === salvage) {
    // Rebuilt 2-story Lightnin' Salvage Enterprises: x [7016.1, 7023.9], z [-2188.6, -2175.5]
    const x0 = 7016.1,
      x1 = 7023.9,
      z0 = -2188.6,
      z1 = -2175.5
    // Ground floor (y 0..3.6) with vibrant folk-art mosaic east wall (verified in LSE photo).
    shedVolume(x0, z0, x1, z1, 0, 3.6, 3.6, stucco, '#c8ccc8')
    // Rich lower mosaic wall cladding across east elevation
    mosaicGrid('x', x1 + 0.06, z0 + 0.2, z1 - 0.2, 0.18, 3.45, 22, 6, 4)
    // Horizontal colorful mosaic stripes along the lower dado
    box(x1 + 0.08, 0.92, (z0 + z1) / 2, 0.07, 0.22, z1 - z0 - 0.2, orange)
    box(x1 + 0.08, 0.68, (z0 + z1) / 2, 0.07, 0.18, z1 - z0 - 0.2, yellow)
    box(x1 + 0.08, 0.44, (z0 + z1) / 2, 0.07, 0.22, z1 - z0 - 0.2, teal)
    // Centered dark-framed double glass entrance doors + flanking windows & mosaic posts.
    box(x1 + 0.09, 1.32, -2182.0, 0.16, 2.54, 2.08, dark)
    wall(x1 + 0.18, -2182.92, x1 + 0.18, -2181.08, 0.12, 2.48, '#d4e2ea', 5, 2, 1)
    box(x1 + 0.19, 1.32, -2182.0, 0.06, 2.45, 0.08, dark)
    for (const dz of [-1.22, 1.22]) box(x1 + 0.18, 1.75, -2182.0 + dz, 0.22, 3.5, 0.22, '#c86030')
    for (const [wz, ww] of [
      [-2185.2, 1.85],
      [-2187.4, 1.25],
      [-2178.4, 2.1],
    ]) {
      box(x1 + 0.09, 1.98, wz, 0.14, 1.3, ww, dark)
      wall(x1 + 0.17, wz - ww / 2 + 0.1, x1 + 0.17, wz + ww / 2 - 0.1, 1.42, 2.54, '#d8e6ee', 5, 2, 1)
    }
    // Benches & mosaic planters under the canopy.
    for (const bz of [-2179.6, -2177.2, -2185.4]) {
      box(x1 + 0.58, 0.45, bz, 0.52, 0.09, 1.55, '#6d4c36')
      box(x1 + 0.58, 0.22, bz, 0.42, 0.44, 1.32, '#4a3d35')
    }
    // Continuous cantilevered east silver canopy (x 7023.9..7026.5, bridging south to kitchen).
    box(7025.2, 3.56, -2181.3, 2.7, 0.18, 14.7, metal)
    box(7026.55, 3.56, -2181.3, 0.12, 0.22, 14.7, '#d8dcda')
    for (const pz of [-2175.6, -2179.4, -2184.4, -2188.2]) box(7026.25, 1.78, pz, 0.14, 3.55, 0.14, steel)

    // Second-story central concrete/stucco volume: z [-2185.6, -2178.4], gentle shed roof.
    shedVolume(x0, -2185.6, x1, -2178.4, 3.6, 7.22, 7.55, stucco, roof)
    // Iconic Mondrian-style geometric mosaic mural across the 2nd-story east facade!
    mosaicGrid('x', x1 + 0.06, -2185.4, -2178.6, 3.72, 6.38, 14, 5, 2)
    // Two dark-framed 2nd-story windows inset into the mosaic mural
    for (const wz of [-2183.9, -2180.3]) {
      box(x1 + 0.09, 5.42, wz, 0.14, 1.24, 1.75, dark)
      wall(x1 + 0.17, wz - 0.78, x1 + 0.17, wz + 0.78, 4.88, 5.96, '#4c6578', 5, 2, 1)
    }
    // South & north covered 2nd-floor balconies with crisp white horizontal-slat railings!
    for (const [bz0, bz1, roofY] of [
      [-2178.4, z1, 7.12],
      [z0, -2185.6, 6.82],
    ]) {
      const bm = (bz0 + bz1) / 2,
        bd = bz1 - bz0
      // Horizontal white metal slats (5 rails) on east & outer end of each balcony
      for (let i = 0; i < 5; i++) {
        const ry = 3.82 + i * 0.21
        box(x1 - 0.08, ry, bm, 0.08, 0.06, bd, white)
        box((x0 + x1) / 2, ry, bz1 === z1 ? z1 - 0.08 : z0 + 0.08, x1 - x0, 0.06, 0.08, white)
      }
      for (const px of [x0 + 0.1, (x0 + x1) / 2, x1 - 0.08])
        box(px, 4.24, bz1 === z1 ? z1 - 0.08 : z0 + 0.08, 0.09, 1.15, 0.09, white)
      box(x1 - 0.08, 4.24, bm, 0.09, 1.15, 0.09, white)
      // Cantilevered shed balcony roof
      roofCap(x0 - 0.2, bz0 - 0.15, x1 + 0.45, bz1 + 0.15, roofY, roofY - 0.18, '#7a848c', 0)
      box((x0 + x1) / 2 + 0.12, roofY - 0.04, bm, x1 - x0 + 0.65, 0.12, bd + 0.3, '#c8cecc')
    }

    // Iconic roof-edge mosaic spotted jaguar/leopard statue (verified in LSE photo!).
    const jx = 7024.85,
      jz = -2187.75
    box(jx, 4.15, jz - 0.18, 0.26, 0.96, 0.24, '#dedcd4')
    box(jx, 4.15, jz + 0.18, 0.26, 0.96, 0.24, '#dedcd4')
    box(jx, 4.88, jz, 0.44, 0.78, 0.62, '#e2dfd7')
    box(jx + 0.18, 4.85, jz, 0.14, 0.36, 0.3, '#d4982c')
    box(jx, 5.44, jz, 0.4, 0.38, 0.42, '#dedcd4')
    for (const [dy, dz] of [
      [4.2, -0.18],
      [4.65, 0.16],
      [4.95, -0.18],
      [5.15, 0.18],
      [5.48, -0.12],
    ])
      box(jx + 0.23, dy, jz + dz, 0.05, 0.11, 0.11, '#34383d')

    // Concrete apron curb + yellow "PULL FORWARD" parking wheel stops (verified in LSE photo).
    box(7027.3, 0.09, -2182.0, 0.28, 0.18, 14.4, '#c8c4b8')
    for (let i = 0; i < 4; i++) box(7028.25, 0.09, -2186.5 + i * 2.95, 0.24, 0.16, 1.78, '#e6bc2c', 0.26)
  }

  if (b.id === northWing) {
    // North 1-story wing of Lightnin' Salvage: x [7016.0, 7027.1], z [-2197.1, -2188.6]
    const x0 = 7016.0,
      x1 = 7027.1,
      z0 = -2197.1,
      z1 = -2188.6
    shedVolume(x0, z0, x1, z1, 0, 4.42, 4.95, stucco, roof)
    condenser(7020.2, -2192.6, 4.72, 1.25)
    condenser(7023.8, -2192.4, 4.72, 1.1)

    // South projecting return wall (x 7023.9..7027.1, z = -2188.6):
    // Iconic "LIGHTNIN' SALVAGE ENTERPRISES" sign with yellow corner lightning bolts!
    box(7025.5, 3.55, z1 + 0.08, 1.62, 1.18, 0.1, dark, 0)
    box(7025.5, 3.55, z1 + 0.12, 1.44, 1.02, 0.06, white)
    for (const [dx, dy] of [
      [-0.78, 0.56],
      [0.78, 0.56],
      [-0.78, -0.56],
      [0.78, -0.56],
    ])
      box(7025.5 + dx, 3.55 + dy, z1 + 0.13, 0.34, 0.22, 0.06, '#f2c61b')
    for (const dy of [0.24, 0, -0.24]) box(7025.5, 3.55 + dy, z1 + 0.16, 1.12, 0.1, 0.03, dark)
    // Geometric triangular mosaic panel below the sign (red, yellow, cobalt, orange).
    for (let j = 0; j < 2; j++) {
      const yA = 0.2 + j * 1.2,
        yB = yA + 1.2
      const zF = z1 + 0.07
      tri([7024.1, yA, zF], [7025.5, yA, zF], [7025.5, yB, zF], j ? crimson : cobalt)
      tri([7024.1, yA, zF], [7025.5, yB, zF], [7024.1, yB, zF], j ? yellow : orange)
      tri([7025.5, yA, zF], [7026.9, yA, zF], [7025.5, yB, zF], j ? cobalt : yellow)
      tri([7026.9, yA, zF], [7026.9, yB, zF], [7025.5, yB, zF], j ? orange : crimson)
    }

    // East facade (x = 7027.1): mosaic borders + two large dark-framed storefront windows.
    mosaicGrid('x', x1 + 0.06, z1 - 1.35, z1 - 0.15, 0.2, 4.65, 3, 9, 6)
    mosaicGrid('x', x1 + 0.06, z0 + 0.2, z1 - 1.4, 0.12, 0.85, 14, 2, 1)
    // Sloped mosaic cornice trim along the east roofline
    quad(
      [x1 + 0.06, 4.24, z0],
      [x1 + 0.06, 4.78, z1],
      [x1 + 0.06, 4.95, z1],
      [x1 + 0.06, 4.42, z0],
      orange,
    )
    // Storefront windows framed by red/orange/green mosaic surrounds (verified in LSE photo).
    for (const [wz, ww] of [
      [-2192.0, 1.35],
      [-2195.0, 2.65],
    ]) {
      box(x1 + 0.07, 1.92, wz, 0.1, 2.02, ww + 0.44, crimson)
      box(x1 + 0.1, 1.92, wz, 0.14, 1.66, ww, dark)
      wall(x1 + 0.18, wz - ww / 2 + 0.1, x1 + 0.18, wz + ww / 2 - 0.1, 1.18, 2.66, '#d6e4ec', 5, 2, 1)
    }
  }
}
