import * as T from 'three'

// Historic Thomas Center (302 NE 6th Ave, OSM multipolygon outer way 1011570140 /
// inner Turtle Court way 1011570141) and immediate gardens (way 469125575).
// Ground cover, plazas, canopy and wing massing derive from local OSM extract
// (~/.cache/gnv-map/duck.json), Esri World Imagery (x4920–5150, z-460..-200),
// and Wikimedia Commons street-level photography (Thomas-center-gville01..11,
// colonnade_west01, fntn01, corner01).

const THOMAS_ID = 1011570140

const cyl = new T.CylinderGeometry(1, 1, 1, 16)
const orb = new T.SphereGeometry(1, 10, 8)
const torus = new T.TorusGeometry(1, 0.09, 8, 20)

const THOMAS = {
  form: 'custom',
  n: 'Historic Thomas Center',
  an: 'William Reuben Thomas Center',
  old: 'Hotel Thomas · Sunkist Villa',
  address: '302 NE 6th Ave',
  lv: 2,
  // Ordinary base walls/roof on the full 48-vert footprint form the 1-story
  // veranda, south pergola, connecting gallery and Turtle Court west arcade;
  // 2-story wing massing and clay tile hipped roofs sit cleanly above in thomas().
  h: 4.2,
  wall: '#e6dab5',
  roof: '#d7cab0',
  // Explicit flat base roof avoids straight-skeleton WASM OOM on the 48-vert hole ring.
  rs: 'flat',
}

function polyArea(p) {
  let s = 0
  for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) s += p[j] * p[i + 1] - p[i] * p[j + 1]
  return Math.abs(s) / 2
}

function circlePoly(cx, cz, r, n = 16) {
  const p = []
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2
    p.push(Math.round((cx + r * Math.cos(a)) * 10) / 10, Math.round((cz + r * Math.sin(a)) * 10) / 10)
  }
  return p
}

function rotRect(cx, cz, len, wid, ang) {
  const c = Math.cos(ang),
    s = Math.sin(ang),
    hl = len / 2,
    hw = wid / 2
  const out = []
  for (const [u, v] of [
    [-hl, -hw],
    [hl, -hw],
    [hl, hw],
    [-hl, hw],
  ])
    out.push(Math.round((cx + u * c - v * s) * 10) / 10, Math.round((cz + u * s + v * c) * 10) / 10)
  return out
}

// Garden path/plaza paving surfaces (paving only, never routing paths) and mature
// live-oak canopy belts traced from Esri World Imagery over the Thomas Center block.
const PATCHES = [
  // Circular concrete plaza around the 1920s west fountain (OSM node 4635239406).
  ['paving', circlePoly(5019.1, -310.6, 5.9, 16)],
  // Circular plaza around the armillary sphere astrolabe (OSM node 4334937883).
  ['paving', circlePoly(5064.4, -355.2, 4.1, 14)],
  // Brick-and-concrete pad beneath the NW corner columned pergola.
  ['paving', rotRect(4989.5, -374.8, 12.2, 4.4, -Math.PI / 4)],
  // West entrance terrace & stepped approach apron facing the fountain axis.
  ['paving', [5059.5, -323.5, 5067.6, -323.5, 5067.6, -299.5, 5059.5, -299.5]],
  // South pergola entrance apron & brick steps along the entry drive.
  ['paving', [5066.5, -299.2, 5111.2, -299.2, 5111.2, -291.6, 5066.5, -291.6]],
  // East Building B terrace & entry apron facing the east parking lot.
  ['paving', [5109.4, -377.0, 5119.5, -377.0, 5119.5, -299.0, 5109.4, -299.0]],
  // Courtyard walks between South Wing and North U-Wing.
  ['paving', [5078.8, -333.8, 5109.6, -333.8, 5109.6, -330.6, 5078.8, -330.6]],
  ['paving', [5079.2, -324.4, 5104.2, -324.4, 5104.2, -321.2, 5079.2, -321.2]],
  ['paving', [5079.2, -331.2, 5083.8, -331.2, 5083.8, -323.6, 5079.2, -323.6]],
  // Turtle Court perimeter brick-edged walkways (leaves central lawn green).
  ['paving', [5079.8, -363.8, 5100.6, -363.8, 5100.6, -361.4, 5079.8, -361.4]],
  ['paving', [5079.8, -348.6, 5100.6, -348.6, 5100.6, -346.2, 5079.8, -346.2]],
  ['paving', [5079.8, -361.4, 5082.6, -361.4, 5082.6, -348.6, 5079.8, -348.6]],
  ['paving', [5097.6, -361.4, 5100.6, -361.4, 5100.6, -348.6, 5097.6, -348.6]],

  // Mature live-oak and magnolia canopy belts visible in Esri aerial.
  // NW quadrant oak grove (west & south of the NW corner pergola).
  ['wood', [4976, -370, 5000, -370, 5024, -362, 5022, -334, 5002, -322, 4976, -324]],
  // North edge oak overhang along NE 7th Ave east of the pergola.
  ['wood', [4998, -386, 5032, -386, 5030, -374, 5006, -374]],
  // SW corner live-oak grove between NE 2nd St, NE 6th Ave and the fountain.
  ['wood', [4976, -314, 5006, -312, 5016, -298, 5032, -294, 5033, -262, 4976, -262]],
  // Central spreading live oak between the fountain plaza and the west entrance.
  ['wood', [5028, -344, 5053, -344, 5055, -314, 5030, -314]],
  ['wood', [5029, -308, 5054, -308, 5053, -293, 5031, -294]],
  // Dense south live-oak screen along NE 6th Ave fronting the curved drive.
  ['wood', [5051, -282, 5138, -282, 5138, -262, 5051, -262]],
  // North border oaks along NE 7th Ave fronting the North U-Wing.
  ['wood', [5057, -388, 5126, -388, 5126, -377, 5057, -377]],
  // SE corner magnolia/oak cluster east of the South Wing.
  ['wood', [5111, -301, 5132, -301, 5132, -281, 5111, -281]],
]

export function prepareThomas(city) {
  for (const b of city.buildings) {
    if (b.id === THOMAS_ID) Object.assign(b, THOMAS)
  }
  for (const a of city.areas) {
    if (a.n === 'The Thomas Center Gardens') a.address = '302 NE 6th Ave'
  }
  for (const [k, flat] of PATCHES) city.areas.push({ k, p: [flat], a: Math.round(polyArea(flat)) })
}

export function thomas(b, box, instance, tri) {
  if (b.id !== THOMAS_ID) return
  const ring = b.p?.[0]
  if (!ring || ring.length < 6) return

  const stucco = '#e6dab5',
    shade = '#d5c69c',
    trim = '#f2ead2',
    plaster = '#f6f4ee',
    tile = '#b5523b',
    tileDark = '#8e3e2d',
    frame = '#2e3436',
    glass = '#cde0e8',
    skylight = '#7da0b2',
    iron = '#25282b',
    brick = '#a3513e',
    stone = '#cfc8b8',
    water = '#59b5be',
    bronze = '#567a6c'

  const quad = (a, c, d, f, paint, kind = 0, uv = null) => {
    tri(a, c, d, paint, kind, uv ? [uv[0], uv[1], uv[2]] : null)
    tri(a, d, f, paint, kind, uv ? [uv[0], uv[2], uv[3]] : null)
  }

  const pole = (x, y0, y1, z, r, paint) => instance(cyl, x, (y0 + y1) / 2, z, r, y1 - y0, r, paint)

  // Axis-aligned wall window helper (facing: 'N'|-z, 'S'|+z, 'W'|-x, 'E'|+x).
  const winAxis = (facing, x, z, span, y0, y1, cols = 2, rows = 2, arched = false) => {
    const ym = (y0 + y1) / 2,
      h = y1 - y0,
      hs = span / 2
    const ns = facing === 'N' || facing === 'S'
    const dir = facing === 'S' || facing === 'E' ? 1 : -1
    const ox = ns ? 0 : dir * 0.08,
      oz = ns ? dir * 0.08 : 0
    const gx = ns ? 0 : dir * 0.16,
      gz = ns ? dir * 0.16 : 0
    // Outer frame + sill + lintel
    box(x + ox, ym, z + oz, ns ? span + 0.16 : 0.14, h + 0.14, ns ? 0.14 : span + 0.16, frame)
    box(x + ox * 1.4, y0 - 0.08, z + oz * 1.4, ns ? span + 0.28 : 0.22, 0.12, ns ? 0.22 : span + 0.28, trim)
    box(x + ox * 1.3, y1 + 0.08, z + oz * 1.3, ns ? span + 0.26 : 0.2, 0.12, ns ? 0.2 : span + 0.26, trim)
    const p0 = ns ? [x - hs, y0, z + gz] : [x + gx, y0, z - hs]
    const p1 = ns ? [x + hs, y0, z + gz] : [x + gx, y0, z + hs]
    const p2 = ns ? [x + hs, y1, z + gz] : [x + gx, y1, z + hs]
    const p3 = ns ? [x - hs, y1, z + gz] : [x + gx, y1, z - hs]
    const flip = facing === 'N' || facing === 'E'
    if (flip) quad(p1, p0, p3, p2, glass, 5, [[0, rows], [cols, rows], [cols, 0], [0, 0]])
    else quad(p0, p1, p2, p3, glass, 5, [[0, rows], [cols, rows], [cols, 0], [0, 0]])
    if (arched) {
      const r = span * 0.48
      box(x + ox * 1.1, y1 + r * 0.42, z + oz * 1.1, ns ? span * 0.96 : 0.14, r * 0.85, ns ? 0.14 : span * 0.96, frame)
      const q0 = ns ? [x - r * 0.86, y1 + 0.02, z + gz] : [x + gx, y1 + 0.02, z - r * 0.86]
      const q1 = ns ? [x + r * 0.86, y1 + 0.02, z + gz] : [x + gx, y1 + 0.02, z + r * 0.86]
      const q2 = ns ? [x + r * 0.52, y1 + r * 0.82, z + gz] : [x + gx, y1 + r * 0.82, z + r * 0.52]
      const q3 = ns ? [x - r * 0.52, y1 + r * 0.82, z + gz] : [x + gx, y1 + r * 0.82, z - r * 0.52]
      if (flip) quad(q1, q0, q3, q2, glass, 5, [[0, 1], [2, 1], [2, 0], [0, 0]])
      else quad(q0, q1, q2, q3, glass, 5, [[0, 1], [2, 1], [2, 0], [0, 0]])
    }
  }

  // Hipped roof block with outward-pointing normals and clay tile atlas (kind 7).
  // Inset ridge automatically along the longer horizontal axis.
  const hipRoof = (x0, x1, z0, z1, y0, y1, paint = tile, kind = 7) => {
    const w = x1 - x0,
      d = z1 - z0
    const inset = Math.min(w, d) * 0.46
    let rx0, rx1, rz0, rz1
    if (w >= d) {
      rx0 = x0 + inset
      rx1 = x1 - inset
      rz0 = rz1 = (z0 + z1) / 2
    } else {
      rx0 = rx1 = (x0 + x1) / 2
      rz0 = z0 + inset
      rz1 = z1 - inset
    }
    const uW = Math.max(1, w / 3.2),
      uD = Math.max(1, d / 3.2),
      vS = Math.max(1, Math.hypot(inset, y1 - y0) / 2.6)
    const SW = [x0, y0, z1],
      SE = [x1, y0, z1],
      NE = [x1, y0, z0],
      NW = [x0, y0, z0]
    const R0 = [rx0, y1, rz0],
      R1 = [rx1, y1, rz1]
    if (w >= d) {
      // Ridge runs W->E (R0 west, R1 east)
      quad(SW, SE, R1, R0, paint, kind, [[0, vS], [uW, vS], [uW - 1, 0], [1, 0]])
      quad(NE, NW, R0, R1, paint, kind, [[0, vS], [uW, vS], [uW - 1, 0], [1, 0]])
      tri(NW, SW, R0, paint, kind, [[0, vS], [uD, vS], [uD / 2, 0]])
      tri(SE, NE, R1, paint, kind, [[0, vS], [uD, vS], [uD / 2, 0]])
      box((rx0 + rx1) / 2, y1 + 0.05, rz0, rx1 - rx0 + 0.25, 0.16, 0.24, tileDark)
    } else {
      // Ridge runs N->S (R0 north, R1 south)
      quad(NW, SW, R1, R0, paint, kind, [[0, vS], [uD, vS], [uD - 1, 0], [1, 0]])
      quad(SE, NE, R0, R1, paint, kind, [[0, vS], [uD, vS], [uD - 1, 0], [1, 0]])
      tri(NE, NW, R0, paint, kind, [[0, vS], [uW, vS], [uW / 2, 0]])
      tri(SW, SE, R1, paint, kind, [[0, vS], [uW, vS], [uW / 2, 0]])
      box(rx0, y1 + 0.05, (rz0 + rz1) / 2, 0.24, 0.16, rz1 - rz0 + 0.25, tileDark)
    }
  }

  // Hipped terracotta roof dormer (facing: 'N' | 'S' | 'E' | 'W').
  const dormer = (facing, x, z, y0, w = 2.0, h = 1.5, d = 2.2) => {
    const ns = facing === 'N' || facing === 'S'
    const bw = ns ? w : d,
      bd = ns ? d : w
    box(x, y0 + h / 2, z, bw, h, bd, stucco)
    box(x, y0 + h + 0.06, z, bw + 0.24, 0.12, bd + 0.24, trim)
    hipRoof(x - bw / 2 - 0.14, x + bw / 2 + 0.14, z - bd / 2 - 0.14, z + bd / 2 + 0.14, y0 + h + 0.12, y0 + h + 0.85, tile, 7)
    const ox = facing === 'E' ? d / 2 : facing === 'W' ? -d / 2 : 0
    const oz = facing === 'S' ? d / 2 : facing === 'N' ? -d / 2 : 0
    winAxis(facing, x + ox, z + oz, w * 0.62, y0 + 0.22, y0 + h - 0.18, w > 2.8 ? 3 : 2, 1)
  }

  // Classical triangular pediment with white Della Robbia plaster swag/medallion.
  const pediment = (facing, x, z, span, yBase, yPeak, depth = 1.1) => {
    const ns = facing === 'N' || facing === 'S'
    const dir = facing === 'S' || facing === 'E' ? 1 : -1
    const hs = span / 2
    // Cornice ledge
    box(x, yBase, z, ns ? span + 0.6 : depth + 0.3, 0.24, ns ? depth + 0.3 : span + 0.6, trim)
    // Gable front & back triangles + roof slopes
    const fOff = dir * (depth / 2),
      bOff = -dir * (depth / 2)
    if (ns) {
      const A = [x - hs, yBase, z + fOff],
        B = [x + hs, yBase, z + fOff],
        P = [x, yPeak, z + fOff]
      const Ab = [x - hs, yBase, z + bOff],
        Bb = [x + hs, yBase, z + bOff],
        Pb = [x, yPeak, z + bOff]
      if (dir > 0) tri(A, B, P, stucco, 0)
      else tri(B, A, P, stucco, 0)
      quad(A, Ab, Pb, P, tile, 7)
      quad(Bb, B, P, Pb, tile, 7)
      // White Della Robbia swag & central medallion on tympanum
      const sy = yBase + (yPeak - yBase) * 0.44
      box(x, sy + 0.18, z + fOff + dir * 0.08, 0.72, 0.82, 0.14, plaster)
      for (const side of [-1, 1]) {
        box(x + side * span * 0.18, sy, z + fOff + dir * 0.08, span * 0.24, 0.26, 0.12, plaster)
        box(x + side * span * 0.31, sy - 0.18, z + fOff + dir * 0.08, 0.22, 0.42, 0.12, plaster)
      }
    } else {
      const A = [x + fOff, yBase, z - hs],
        B = [x + fOff, yBase, z + hs],
        P = [x + fOff, yPeak, z]
      const Ab = [x + bOff, yBase, z - hs],
        Bb = [x + bOff, yBase, z + hs],
        Pb = [x + bOff, yPeak, z]
      if (dir > 0) tri(B, A, P, stucco, 0)
      else tri(A, B, P, stucco, 0)
      quad(Ab, A, P, Pb, tile, 7)
      quad(B, Bb, Pb, P, tile, 7)
      const sy = yBase + (yPeak - yBase) * 0.44
      box(x + fOff + dir * 0.08, sy + 0.18, z, 0.14, 0.82, 0.72, plaster)
      for (const side of [-1, 1]) {
        box(x + fOff + dir * 0.08, sy, z + side * span * 0.18, 0.12, 0.26, span * 0.24, plaster)
        box(x + fOff + dir * 0.08, sy - 0.18, z + side * span * 0.31, 0.12, 0.42, 0.22, plaster)
      }
    }
  }

  // Rooftop balustrade segment along X or Z.
  const balustrade = (x0, z0, x1, z1, y0, h = 0.82) => {
    const dx = x1 - x0,
      dz = z1 - z0,
      len = Math.hypot(dx, dz)
    if (len < 0.3) return
    const a = -Math.atan2(dz, dx)
    box((x0 + x1) / 2, y0 + 0.12, (z0 + z1) / 2, len, 0.24, 0.22, trim, a)
    box((x0 + x1) / 2, y0 + h, (z0 + z1) / 2, len, 0.14, 0.26, trim, a)
    const n = Math.max(2, Math.round(len / 0.55))
    for (let i = 1; i < n; i++) {
      const t = i / n
      box(x0 + dx * t, y0 + h * 0.52, z0 + dz * t, 0.12, h - 0.22, 0.12, trim, a)
    }
    for (const [px, pz] of [
      [x0, z0],
      [x1, z1],
    ])
      box(px, y0 + h * 0.55, pz, 0.38, h + 0.16, 0.38, trim)
  }

  // Perimeter water table & 1st-story cornice along the outer & inner OSM rings.
  const pts = []
  let signed = 0
  for (let i = 0; i < ring.length; i += 2) pts.push([ring[i], ring[i + 1]])
  for (let i = 0; i < pts.length; i++) {
    const [x0, z0] = pts[i],
      [x1, z1] = pts[(i + 1) % pts.length]
    signed += x0 * z1 - x1 * z0
  }
  const sgn = signed < 0 ? -1 : 1
  for (let i = 0; i < pts.length; i++) {
    const [x0, z0] = pts[i],
      [x1, z1] = pts[(i + 1) % pts.length]
    const dx = x1 - x0,
      dz = z1 - z0,
      len = Math.hypot(dx, dz)
    if (len < 0.4) continue
    const nx = (sgn * dz) / len,
      nz = (-sgn * dx) / len,
      a = -Math.atan2(dz, dx)
    const mx = (x0 + x1) / 2,
      mz = (z0 + z1) / 2
    box(mx + nx * 0.06, 0.38, mz + nz * 0.06, len + 0.1, 0.76, 0.16, trim, a)
    box(mx + nx * 0.09, 4.12, mz + nz * 0.09, len + 0.14, 0.24, 0.24, trim, a)
  }

  // =========================================================================
  // 1. SOUTH WING (Sunkist Villa, 1910 — x 5066..5109.7, z -321.5..-297.3)
  // =========================================================================

  // 1a. West entrance veranda, pedimented portico, stairs & bronze whippets (thomas-wiki.jpg)
  // Portico projection centered at z = -310.5 on west wall (x = 5065.9)
  box(5065.4, 2.25, -310.5, 1.8, 4.5, 5.2, stucco)
  box(5064.6, 2.1, -310.5, 0.35, 3.6, 3.3, shade) // recessed arched entry bay
  winAxis('W', 5064.5, -310.5, 1.9, 0.75, 3.15, 2, 2, true)
  for (const dz of [-2.25, 2.25]) {
    box(5064.7, 2.35, -310.5 + dz, 0.85, 4.7, 0.85, stucco)
    box(5064.65, 4.55, -310.5 + dz, 0.96, 0.22, 0.96, trim)
  }
  pediment('W', 5065.2, -310.5, 5.4, 4.72, 6.25, 2.1)
  // Stepped west entry stairs & flanking whippet dog pedestals
  for (let i = 0; i < 4; i++)
    box(5064.2 - i * 0.55, 0.12 + (3 - i) * 0.14, -310.5, 0.6, 0.24, 3.6, stone)
  for (const dz of [-2.45, 2.45]) {
    box(5063.8, 0.42, -310.5 + dz, 1.05, 0.84, 0.72, trim)
    box(5063.8, 1.02, -310.5 + dz, 0.56, 0.42, 0.26, iron) // whippet sculpture silhouette
  }
  // Flanking west veranda recessed arches, piers, railings & 2nd-floor terrace balustrade
  for (const zBay of [-315.4, -305.6]) {
    box(5065.95, 2.1, zBay, 0.24, 3.1, 3.4, shade)
    winAxis('W', 5066.0, zBay, 1.5, 1.0, 3.1, 2, 2)
    box(5065.8, 1.05, zBay, 0.1, 0.78, 3.4, iron)
  }
  balustrade(5066.1, -317.2, 5066.1, -313.3, 4.2, 0.82)
  balustrade(5066.1, -307.7, 5066.1, -303.7, 4.2, 0.82)
  balustrade(5066.1, -317.2, 5071.5, -317.2, 4.2, 0.82)
  balustrade(5066.1, -303.7, 5071.5, -303.7, 4.2, 0.82)

  // 1b. South pergola colonnade (tc06.jpg & colonnade_west01.jpg, z = -298.3)
  for (const px of [5075.3, 5079.9, 5084.7, 5089.5, 5094.3, 5098.6])
    box(px, 2.1, -298.15, 0.72, 4.2, 0.72, stucco)
  for (const bx of [5077.6, 5082.3, 5087.1, 5091.9, 5096.4]) {
    box(bx, 2.1, -298.35, 3.6, 3.1, 0.3, shade)
    winAxis('S', bx, -298.3, 1.35, 1.05, 3.1, 2, 2)
    box(bx, 1.05, -297.95, 3.6, 0.76, 0.08, iron)
  }
  // Open pergola rafters casting striped shadow over the south colonnade
  for (let rx = 5075.2; rx <= 5098.8; rx += 0.8) box(rx, 4.24, -300.4, 0.14, 0.22, 4.5, trim)
  balustrade(5075.0, -298.2, 5098.8, -298.2, 4.25, 0.72)
  // Brick entry steps & low stucco planters along south apron
  for (const sx of [5082.2, 5092.2]) {
    for (let i = 0; i < 3; i++) box(sx, 0.14 + (2 - i) * 0.16, -297.6 + i * 0.42, 2.8, 0.24, 0.45, brick)
  }
  for (const [px, w] of [
    [5077.2, 2.8],
    [5087.2, 4.2],
    [5096.8, 2.8],
  ]) {
    box(px, 0.34, -296.4, w, 0.68, 1.45, stucco)
    box(px, 0.7, -296.4, w + 0.14, 0.1, 1.58, trim)
  }

  // 1c. East veranda of South Wing (x = 5101.7..5109.6, z = -316.7..-303.4)
  for (const zBay of [-314.2, -310.0, -305.8]) {
    box(5109.55, 2.1, zBay, 0.26, 3.1, 3.0, shade)
    winAxis('E', 5109.5, zBay, 1.45, 1.0, 3.1, 2, 2)
  }
  balustrade(5109.4, -316.6, 5109.4, -303.6, 4.2, 0.82)
  balustrade(5104.5, -316.6, 5109.4, -316.6, 4.2, 0.82)
  balustrade(5104.5, -303.6, 5109.4, -303.6, 4.2, 0.82)

  // 1d. South Wing 2nd-story core (y = 4.2..7.6) + hipped clay tile roofs + Spanish Court skylight
  // Four wing bars framing the central Spanish Court skylight (x 5080.5..5094.8, z -314.5..-306.5)
  box(5088.0, 5.9, -310.8, 33.0, 3.4, 15.8, stucco) // 2nd-story core block (x 5071.5..5104.5, z -318.7..-302.9)
  box(5088.0, 5.9, -318.8, 22.8, 3.4, 4.4, stucco) // North projection to z = -321.0
  // Molded 2nd-story cornice
  box(5088.0, 7.62, -310.8, 33.6, 0.28, 16.4, trim)
  box(5088.0, 7.62, -318.8, 23.4, 0.28, 4.8, trim)
  // 2nd-floor windows on South Wing (W, E, S, N)
  for (const zw of [-315.4, -312.2, -308.8, -305.6]) {
    winAxis('W', 5071.5, zw, 1.45, 4.85, 6.9, 2, 2)
    winAxis('E', 5104.5, zw, 1.45, 4.85, 6.9, 2, 2)
  }
  for (const xw of [5076.8, 5081.4, 5086.2, 5089.8, 5094.6, 5099.2])
    winAxis('S', xw, -302.9, 1.45, 4.85, 6.9, 2, 2)
  for (const xw of [5081.0, 5085.5, 5090.5, 5095.0]) {
    winAxis('N', xw, -321.0, 1.45, 4.85, 6.9, 2, 2)
    winAxis('N', xw, -321.2, 1.45, 1.05, 3.15, 2, 2)
  }
  // Four terracotta tile hipped roof ranges framing the Spanish Court glass skylight
  hipRoof(5071.1, 5081.2, -319.1, -302.5, 7.72, 10.65) // West range
  hipRoof(5094.4, 5104.9, -319.1, -302.5, 7.72, 10.65) // East range
  hipRoof(5075.8, 5100.2, -307.2, -302.3, 7.72, 10.45) // South range
  hipRoof(5076.0, 5099.8, -321.4, -314.0, 7.72, 10.55) // North range
  // Iconic Spanish Court hipped blue-grey glass atrium skylight (aerial thomas.jpg)
  box(5087.8, 8.2, -310.5, 14.8, 1.0, 8.2, trim)
  hipRoof(5080.5, 5095.1, -314.5, -306.5, 8.7, 10.75, skylight, 10)
  for (let mx = 5082.3; mx <= 5093.3; mx += 2.2) box(mx, 9.75, -310.5, 0.12, 0.14, 7.8, plaster)
  // South Wing hipped roof dormers (west 3-pane dormer in thomas-wiki.jpg, south dormer in tc06.jpg, east dormer)
  dormer('W', 5073.8, -310.5, 7.85, 3.6, 1.35, 2.4)
  dormer('S', 5088.0, -303.6, 7.85, 2.4, 1.25, 2.2)
  dormer('E', 5102.2, -310.5, 7.85, 3.2, 1.35, 2.4)
  // Stuccoed chimneys on South Wing
  for (const [cx, cz] of [
    [5078.5, -318.2],
    [5096.8, -318.2],
  ]) {
    box(cx, 10.2, cz, 1.1, 3.6, 1.1, stucco)
    box(cx, 12.05, cz, 1.32, 0.24, 1.32, trim)
  }

  // =========================================================================
  // 2. CONNECTING GLAZED GALLERY (x 5075.1..5079.5, z -333.2..-317.4)
  // =========================================================================
  for (const zg of [-329.8, -325.4, -321.0]) {
    winAxis('W', 5075.1, zg, 2.0, 0.9, 3.2, 2, 2)
    winAxis('E', 5079.4, zg, 2.0, 0.9, 3.2, 2, 2)
  }
  balustrade(5075.2, -333.0, 5075.2, -318.6, 4.2, 0.68)
  balustrade(5079.3, -333.0, 5079.3, -321.2, 4.2, 0.68)

  // =========================================================================
  // 3. NORTH U-WING (1928 Hotel Thomas / Building B — x 5070.3..5110.6, z -376.7..-333.2)
  // =========================================================================

  // 3a. Turtle Court West 5-Bay Arched Screen Arcade & Gateway (tc05.jpg, x 5075.6..5079.8, z -363.9..-346.3)
  // Central projecting pedimented arched gateway aligned with Astrolabe (z = -355.1)
  box(5077.5, 2.5, -355.1, 4.8, 5.0, 5.2, stucco)
  box(5075.05, 2.2, -355.1, 0.4, 3.8, 3.0, shade) // deep arched passage portal
  box(5079.95, 2.2, -355.1, 0.4, 3.8, 3.0, shade)
  pediment('W', 5076.6, -355.1, 5.4, 4.95, 6.45, 3.2)
  pediment('E', 5078.6, -355.1, 5.0, 4.95, 6.3, 2.0)
  // White classical urn finials crowning gateway and arcade piers (tc05.jpg)
  for (const zu of [-363.2, -357.8, -352.4, -347.0]) {
    const yu = Math.abs(zu + 355.1) < 3.5 ? 5.25 : 4.72
    box(5075.4, yu, zu, 0.68, 0.36, 0.68, trim)
    instance(orb, 5075.4, yu + 0.42, zu, 0.28, 0.4, 0.28, plaster)
  }
  // Stepped entry up through the gateway from Astrolabe plaza
  for (let i = 0; i < 4; i++)
    box(5074.9 - i * 0.42, 0.1 + (3 - i) * 0.14, -355.1, 0.46, 0.22, 3.4, stone)
  // Flanking 2+2 arched pergola arcade bays with pierced parapet frieze
  for (const zBay of [-361.9, -359.0, -351.2, -348.3]) {
    box(5075.55, 2.1, zBay, 0.3, 3.0, 2.2, shade)
    box(5079.85, 2.1, zBay, 0.3, 3.0, 2.2, shade)
  }
  for (const zPar of [-360.6, -349.6]) {
    box(5075.5, 4.5, zPar, 0.45, 0.68, 5.6, stucco)
    box(5075.5, 4.9, zPar, 0.62, 0.14, 5.8, trim)
  }

  // 3b. Second-story massing of the three U-wing bars (y = 4.2..7.9)
  box(5090.0, 6.05, -339.95, 39.2, 3.7, 13.1, stucco) // South bar (x 5070.4..5109.6, z -346.5..-333.4)
  box(5090.35, 6.05, -370.15, 39.1, 3.7, 12.7, stucco) // North bar (x 5070.8..5109.9, z -376.5..-363.8)
  box(5105.2, 6.05, -355.0, 9.4, 3.7, 42.8, stucco) // East bar (x 5100.5..5109.9, z -376.4..-333.6)
  // Molded dentil eaves cornice wrapping all three bars at y = 7.88
  box(5090.0, 7.88, -339.95, 39.8, 0.3, 13.7, trim)
  box(5090.35, 7.88, -370.15, 39.7, 0.3, 13.3, trim)
  box(5105.2, 7.88, -355.0, 10.0, 0.3, 43.4, trim)

  // 3c. Regular 1st- and 2nd-floor multi-pane fenestration on North U-Wing
  // Exterior North facade (z = -376.5) & Exterior South facade (z = -333.4)
  for (let xw = 5074.5; xw <= 5106.5; xw += 4.5) {
    winAxis('N', xw, -376.5, 1.8, 1.05, 3.25, 2, 2)
    winAxis('N', xw, -376.5, 1.8, 4.75, 6.95, 2, 2)
    if (xw > 5079.5) {
      winAxis('S', xw, -333.4, 1.8, 1.05, 3.25, 2, 2)
      winAxis('S', xw, -333.4, 1.8, 4.75, 6.95, 2, 2)
    }
  }
  // West ends of North & South U-bars (x = 5070.6)
  for (const zw of [-372.8, -367.4, -342.6, -337.2]) {
    winAxis('W', 5070.5, zw, 1.75, 1.05, 3.25, 2, 2)
    winAxis('W', 5070.5, zw, 1.75, 4.75, 6.95, 2, 2)
  }
  // Inner Turtle Court North wall (z = -363.8) & South wall (z = -346.5)
  for (const xw of [5083.5, 5088.0, 5092.5, 5097.0]) {
    winAxis('S', xw, -363.8, 1.8, 1.05, 3.25, 2, 2)
    winAxis('S', xw, -363.8, 1.8, 4.75, 6.95, 2, 2)
    winAxis('N', xw, -346.5, 1.8, 1.05, 3.25, 2, 2)
    winAxis('N', xw, -346.5, 1.8, 4.75, 6.95, 2, 2)
  }
  // Exterior East facade flanking central pavilion (x = 5109.9, tc11.jpg)
  for (const zw of [-372.5, -367.5, -362.5, -347.5, -342.5, -337.5]) {
    winAxis('E', 5109.9, zw, 2.0, 1.05, 3.25, 2, 2)
    winAxis('E', 5109.9, zw, 2.0, 4.75, 6.95, 2, 2)
  }

  // 3d. East Center Pavilion ("Thomas Center B", tc11.jpg, x = 5109.9..5110.7, z = -359.2..-350.7)
  box(5110.2, 4.0, -355.0, 1.2, 8.0, 8.6, stucco)
  for (const dz of [-4.05, 4.05]) box(5110.45, 4.0, -355.0 + dz, 0.8, 8.0, 0.72, trim)
  pediment('E', 5109.5, -355.0, 8.8, 8.0, 10.85, 2.8)
  // Grand arched 2nd-floor window + flanking windows + double dark doors & stoop
  winAxis('E', 5110.75, -355.0, 2.3, 4.9, 6.9, 3, 2, true)
  for (const dz of [-2.55, 2.55]) {
    winAxis('E', 5110.75, -355.0 + dz, 1.65, 4.9, 6.9, 2, 2)
    winAxis('E', 5110.75, -355.0 + dz, 1.65, 1.15, 3.2, 2, 2)
  }
  winAxis('E', 5110.75, -355.0, 2.2, 0.85, 3.3, 2, 2) // double entry doors
  box(5111.7, 0.45, -355.0, 1.9, 0.9, 5.2, stone)
  box(5112.55, 1.15, -355.0, 0.1, 0.85, 4.6, iron)

  // 3e. Turtle Court Inner East Pavilion (tc08.jpg, x = 5099.9..5100.6, z = -359.2..-350.7)
  box(5100.2, 4.0, -355.0, 1.2, 8.0, 8.6, stucco)
  for (const dz of [-4.05, 4.05]) box(5099.95, 4.0, -355.0 + dz, 0.8, 8.0, 0.72, trim)
  pediment('W', 5100.9, -355.0, 8.8, 8.0, 10.85, 2.8)
  winAxis('W', 5099.65, -355.0, 2.25, 4.9, 6.9, 3, 2, true)
  for (const dz of [-2.55, 2.55]) {
    winAxis('W', 5099.65, -355.0 + dz, 1.45, 4.9, 6.9, 2, 2)
    winAxis('W', 5099.65, -355.0 + dz, 1.45, 1.15, 3.2, 2, 2)
  }
  winAxis('W', 5099.65, -355.0, 2.2, 0.95, 3.35, 2, 2) // French doors
  // Wrought-iron Romeo & Juliet balcony
  box(5099.2, 4.45, -355.0, 0.88, 0.16, 2.8, trim)
  box(5098.8, 4.98, -355.0, 0.08, 0.9, 2.75, iron)
  for (const dz of [-1.36, 1.36]) box(5099.2, 4.98, -355.0 + dz, 0.85, 0.9, 0.08, iron)
  // Brick terrace & shell-niche turtle fountain at base of courtyard pavilion (tc08.jpg)
  box(5098.8, 0.42, -355.0, 2.2, 0.84, 5.4, brick)
  box(5097.75, 1.05, -355.0, 0.08, 0.76, 5.2, iron)
  instance(cyl, 5097.45, 0.35, -355.0, 0.95, 0.45, 0.95, trim)
  instance(cyl, 5097.45, 0.56, -355.0, 0.75, 0.1, 0.75, water)

  // 3f. U-shaped terracotta clay tile hipped roofs (kind = 7, y = 7.98..11.45)
  hipRoof(5070.0, 5110.2, -346.8, -333.1, 7.98, 11.45) // South bar
  hipRoof(5070.4, 5110.3, -376.8, -363.5, 7.98, 11.45) // North bar
  hipRoof(5100.1, 5110.3, -376.7, -333.2, 7.98, 11.45) // East bar

  // 3g. Rows of hipped roof dormers counted directly from aerial thomas.jpg & photos
  for (const dx of [5076.8, 5085.2, 5093.6, 5102.0]) {
    dormer('N', dx, -374.2, 8.15, 2.1, 1.45, 2.2)
    dormer('S', dx, -335.6, 8.15, 2.1, 1.45, 2.2)
  }
  for (const dx of [5081.0, 5089.2, 5097.2]) {
    dormer('S', dx, -365.8, 8.15, 1.9, 1.4, 2.0)
    dormer('N', dx, -344.2, 8.15, 1.9, 1.4, 2.0)
  }
  for (const dz of [-367.2, -342.8]) dormer('E', 5107.8, dz, 8.15, 2.1, 1.45, 2.2)
  for (const dz of [-361.4, -348.6]) dormer('W', 5102.4, dz, 8.15, 1.85, 1.4, 2.0)

  // =========================================================================
  // 4. IMMEDIATE HISTORIC GARDENS FIXTURES (verified from aerial & photos)
  // =========================================================================

  // 4a. Historic 1920s West Fountain (OSM node 4635239406, x = 5019.1, z = -310.6, tc_fntn01.jpg)
  const fx = 5019.1,
    fz = -310.6
  instance(cyl, fx, 0.08, fz, 2.85, 0.16, 2.85, brick) // outer brick apron ring
  instance(cyl, fx, 0.24, fz, 2.48, 0.48, 2.48, stone) // molded stone basin rim
  instance(cyl, fx, 0.42, fz, 2.18, 0.14, 2.18, water) // fountain pool surface
  instance(cyl, fx, 0.62, fz, 0.56, 0.52, 0.56, stone) // central plinth
  instance(cyl, fx, 1.25, fz, 0.24, 1.1, 0.24, stone) // pedestal stem
  instance(cyl, fx, 1.82, fz, 1.05, 0.26, 1.05, stone) // upper bowl
  instance(orb, fx, 2.04, fz, 0.22, 0.22, 0.22, stone) // finial
  // Low stone benches ringing the circular fountain plaza (in the 4 clear quadrants)
  for (const ang of [0.35, 1.15, 2.05, 2.75, 3.65, 4.35, 5.25, 5.95]) {
    const bx = fx + 5.35 * Math.cos(ang),
      bz = fz + 5.35 * Math.sin(ang)
    box(bx, 0.44, bz, 0.52, 0.12, 1.65, stone, -ang)
    for (const d of [-0.55, 0.55])
      box(bx - Math.sin(ang) * d, 0.2, bz + Math.cos(ang) * d, 0.42, 0.4, 0.2, stone, -ang)
  }

  // 4b. Armillary Sphere Astrolabe Monument (OSM node 4334937883, x = 5064.4, z = -355.2, tc05.jpg)
  const ax = 5064.4,
    az = -355.2
  box(ax, 0.12, az, 2.25, 0.24, 2.25, stone)
  box(ax, 0.26, az, 1.8, 0.08, 1.8, brick)
  box(ax, 0.82, az, 0.78, 1.06, 0.78, trim)
  box(ax, 1.38, az, 0.92, 0.12, 0.92, trim)
  instance(torus, ax, 1.92, az, 0.52, 0.52, 0.52, bronze, 0)
  instance(torus, ax, 1.92, az, 0.48, 0.48, 0.48, bronze, Math.PI / 2)
  instance(cyl, ax, 1.92, az, 0.035, 1.35, 0.035, bronze, new T.Quaternion().setFromEuler(new T.Euler(0, 0, 0.72)))
  // Flanking dark iron garden benches around Astrolabe plaza
  for (const bz of [az - 3.65, az + 3.65]) {
    box(ax, 0.45, bz, 1.8, 0.1, 0.52, iron)
    box(ax, 0.72, bz + (bz < az ? -0.22 : 0.22), 1.8, 0.48, 0.08, iron)
  }

  // 4c. NW Corner Classical Columned Pergola (tc_corner01.jpg, aerial x ≈ 4989.5, z ≈ -374.8)
  const px0 = 4989.5,
    pz0 = -374.8,
    pang = -Math.PI / 4,
    pc = Math.cos(pang),
    ps = Math.sin(pang)
  const pAt = (u, v) => [px0 + u * pc - v * ps, pz0 + u * ps + v * pc]
  for (const u of [-4.8, -2.4, 0, 2.4, 4.8]) {
    for (const v of [-1.55, 1.55]) {
      const [cx, cz] = pAt(u, v)
      box(cx, 0.46, cz, 0.72, 0.92, 0.72, stone, -pang)
      box(cx, 0.96, cz, 0.82, 0.12, 0.82, trim, -pang)
      pole(cx, 1.0, 3.35, cz, 0.16, trim)
      box(cx, 3.4, cz, 0.44, 0.14, 0.44, trim, -pang)
    }
  }
  for (const v of [-1.55, 1.55]) {
    const [bx, bz] = pAt(0, v)
    box(bx, 3.55, bz, 11.4, 0.24, 0.24, plaster, -pang)
  }
  for (let u = -5.4; u <= 5.41; u += 0.72) {
    const [rx, rz] = pAt(u, 0)
    box(rx, 3.76, rz, 0.12, 0.24, 4.1, plaster, -pang)
  }

  // 4d. William Reuben Thomas Center Monument Sign (NE 6th Ave entrance, tc01.jpg)
  box(5052.5, 0.18, -264.2, 4.1, 0.36, 0.7, trim)
  box(5052.5, 0.88, -264.2, 3.8, 1.15, 0.48, stucco)
  box(5052.5, 1.5, -264.2, 3.96, 0.14, 0.58, trim)
  box(5052.5, 0.88, -263.92, 2.75, 0.76, 0.08, iron) // wrought-iron name grille

  // 4e. Period Globe Lamps along primary garden plazas & entrance walks
  for (const [lx, lz] of [
    [5014.0, -315.5],
    [5024.2, -305.8],
    [5060.8, -359.0],
    [5060.8, -351.4],
    [5061.6, -313.8],
    [5061.6, -307.2],
  ]) {
    pole(lx, 0, 3.05, lz, 0.065, iron)
    instance(orb, lx, 3.22, lz, 0.2, 0.22, 0.2, '#fff7de')
  }
}
