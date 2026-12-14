import * as T from 'three'

// Gainesville High School (1900 NW 13th St) and adjacent grounds (x2950–3430, z-1900..-1300).
// Footprints come from OSM nw16.json; facades, heights, roof colors, parking, track and canopy
// derive from Esri World Imagery (spartans/ghs_campus/ghs_fields) and Wikimedia Commons street
// photography (File:Gainesville_High_School_(Florida).jpg).

const cyl = new T.CylinderGeometry(1, 1, 1, 10)
const round = (v) => Math.round(v * 10) / 10

function polyArea(p) {
  let s = 0
  for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) s += p[j] * p[i + 1] - p[i] * p[j + 1]
  return Math.abs(s) / 2
}

function centre(p) {
  let x = 0,
    z = 0
  for (let i = 0; i < p.length; i += 2) (x += p[i]), (z += p[i + 1])
  return [x / (p.length / 2), z / (p.length / 2)]
}

function rotOval(cx, cz, straight, r, theta, n = 32) {
  const s = straight / 2,
    c = Math.cos(theta),
    sn = Math.sin(theta),
    p = []
  for (const side of [1, -1])
    for (let i = 0; i <= n; i++) {
      const t = -Math.PI / 2 + (Math.PI * i) / n
      const u = side * (s + r * Math.cos(t)),
        v = side * r * Math.sin(t)
      p.push(round(cx + u * c - v * sn), round(cz + u * sn + v * c))
    }
  return p
}

function rotArcD(cx, cz, u0, r, theta, n = 14) {
  const c = Math.cos(theta),
    sn = Math.sin(theta),
    p = []
  for (let i = 0; i <= n; i++) {
    const t = -Math.PI / 2 + (Math.PI * i) / n
    const u = u0 + r * Math.cos(t),
      v = r * Math.sin(t)
    p.push(round(cx + u * c - v * sn), round(cz + u * sn + v * c))
  }
  return p
}

// Custom form:'ghs' structures decorated in ghs().
// Note: OSM way 384772680 is actually the small RTS bus shelter on NW 13th St (1.5x4.2m)
// tagged name="Gainesville High School"; way 441826027 is the actual main east school facade.
const CUSTOM = {
  441826027: {
    form: 'ghs',
    n: 'Gainesville High School',
    address: '1900 NW 13th St',
    lv: 1,
    h: 4.4,
    wall: '#9e4f38',
    roof: '#c6cac7',
    rs: 'flat',
  },
  384772680: {
    form: 'ghs',
    n: 'Gainesville High School RTS Stop',
    lv: 1,
    h: 2.5,
    wall: '#5a666e',
    roof: '#cfd3d0',
    rs: 'flat',
  },
  1017162378: {
    form: 'ghs',
    lv: 2,
    h: 6.8,
    wall: '#9e4f38',
    roof: '#676b6d',
    rs: 'flat',
  },
  441826026: {
    form: 'ghs',
    lv: 2,
    h: 5.0,
    wall: '#a3563e',
    roof: '#b8bdbb',
    rs: 'flat',
  },
  441826029: {
    form: 'ghs',
    lv: 2,
    h: 8.2,
    wall: '#a2563e',
    roof: '#8f7761',
    rs: 'flat',
  },
  1017162369: {
    form: 'ghs',
    lv: 2,
    h: 7.0,
    wall: '#9e4f38',
    roof: '#c2c7c4',
    rs: 'flat',
  },
}

// Remaining GHS campus wings use standard city streetscape styling (never form:'ghs').
const WINGS = {
  441826024: { lv: 1, h: 4.2, wall: '#a2553d', roof: '#b8bcb9', rs: 'flat' }, // Wing A
  441826025: { lv: 1, h: 4.2, wall: '#a2553d', roof: '#b8bcb9', rs: 'flat' }, // Wing B
  441826028: { lv: 1, h: 4.2, wall: '#a2553d', roof: '#b8bcb9', rs: 'flat' }, // Wing C
  441826030: { lv: 1, h: 4.2, wall: '#a2553d', roof: '#c4c7c4', rs: 'flat' }, // South wing
  441826032: { lv: 1, h: 5.5, wall: '#a2553d', roof: '#bfc3c0', rs: 'flat' }, // Central media/cafeteria
  441826031: { lv: 1, h: 4.5, wall: '#a65a42', roof: '#b8bcb9', rs: 'flat' }, // West annex
  441826023: { lv: 1, h: 4.6, wall: '#c7b8a3', roof: '#d2d5d1', rs: 'flat' }, // Courtyard building
  1017162370: { lv: 1, h: 5.2, wall: '#a2553d', roof: '#8c745f', rs: 'flat' }, // North-central complex
  1017162371: { lv: 1, h: 4.2, wall: '#a2553d', roof: '#b8bcb9', rs: 'flat' }, // North block
  1017162372: { lv: 1, h: 4.2, wall: '#a2553d', roof: '#8c745f', rs: 'flat' }, // North block
  // Phantom MS BuildingFootprints polygon over open SE lawn east of hexagonal pavilion.
  1017162377: { k: 'no', form: 'plain', lv: 1, h: 3.5 },
}

// Baseball diamond specs [homeX, homeZ, angle, zSign, basePath, clayRadius, foulReach] per sports.js.
const DIAMONDS = {
  // North softball diamond (home NW, facing SE; 60ft bases, ~200ft lines)
  1152816711: [3050.5, -1773.5, 0.03, 1, 18.3, 16.5, 58],
  // South varsity baseball diamond (home SE, facing NW; 90ft bases, ~300ft lines)
  1152816712: [3136.5, -1643.5, Math.PI + 0.02, 1, 27.4, 25, 92],
}

const TENNIS = new Set([1262290384, 1262290387, 1262290389])

// GHS 8-lane red running track (OSM rel 8123176 is dropped by gainesville.mjs).
const TRACK = [3132.5, -1560.5, 99.1, 40.4, 8, 1.1, 0.6114]

// Surface patches absent from OSM (parking lots, courtyards, and oak canopy belts).
const SURFACES = [
  // Main front student/visitor parking lot along NW 13th St (under OSM aisles 413038286-8).
  ['parking', [3356, -1741, 3405, -1741, 3405, -1525, 3394, -1518, 3366, -1518, 3356, -1528]],
  // Grassy oak medians dividing the front parking lot bays.
  ['grass', [3366, -1712, 3371, -1712, 3371, -1546, 3366, -1546]],
  ['grass', [3385, -1712, 3390, -1712, 3390, -1542, 3385, -1542]],
  // North bus drop-off & service drive apron north of the auditorium.
  ['parking', [3268, -1758, 3362, -1743, 3362, -1714, 3294, -1714, 3268, -1742]],
  // NW 19th Ln angled parking strip along the north edge of the softball field.
  ['parking', [3088, -1793, 3192, -1788, 3192, -1778, 3088, -1782]],
  // SE staff parking strip south of the open lawn along the south drive.
  ['parking', [3358, -1488, 3405, -1488, 3405, -1471, 3358, -1471]],
  // Open grassy lawn east of the hexagonal rotunda.
  ['grass', [3357, -1522, 3405, -1522, 3405, -1489, 3357, -1489]],
  // Campus interior paved courtyards & breezeways around gym, central wings and front office.
  ['paving', [3210, -1696, 3352, -1696, 3352, -1661, 3210, -1661]],
  ['paving', [3210, -1636, 3249, -1636, 3249, -1536, 3210, -1536]],
  ['paving', [3240, -1604, 3324, -1604, 3324, -1587, 3240, -1587]],
  ['paving', [3240, -1576, 3324, -1576, 3324, -1559, 3240, -1559]],
  ['paving', [3240, -1548, 3324, -1548, 3324, -1532, 3240, -1532]],
  // Bleacher apron along NE straightaway of the running track.
  ['paving', [3131, -1588, 3182, -1553, 3188, -1561, 3137, -1596]],
  // South apartment & NW 13th St retail parking lots absent from OSM.
  ['parking', [3099, -1434, 3192, -1434, 3192, -1366, 3099, -1366]],
  ['parking', [3224, -1376, 3336, -1376, 3336, -1363, 3224, -1363]],
  ['parking', [3353, -1420, 3405, -1420, 3405, -1364, 3353, -1364]],
  // Creekside oak forest south of the track & campus (clear of track & tennis courts).
  ['wood', [3033, -1548, 3052, -1542, 3064, -1512, 3118, -1482, 3218, -1488, 3332, -1488, 3332, -1462, 3150, -1458, 3094, -1485, 3088, -1404, 3033, -1404]],
  ['wood', [3033, -1640, 3052, -1636, 3050, -1548, 3033, -1548]],
  // Mature oaks in the campus frontage & finger-wing courtyards.
  ['wood', [3346, -1732, 3362, -1732, 3362, -1658, 3346, -1658]],
  ['wood', [3322, -1590, 3354, -1590, 3354, -1538, 3322, -1538]],
  ['wood', [3250, -1603, 3314, -1603, 3314, -1588, 3250, -1588]],
  ['wood', [3250, -1575, 3314, -1575, 3314, -1560, 3250, -1560]],
]

export function prepareGhs(city) {
  for (const b of city.buildings) {
    if (CUSTOM[b.id]) Object.assign(b, CUSTOM[b.id])
    else if (WINGS[b.id]) Object.assign(b, { form: 'city', ...WINGS[b.id] })
  }

  for (const a of city.areas) {
    if (DIAMONDS[a.way]) a.diamond = DIAMONDS[a.way]
    if (TENNIS.has(a.way)) {
      // OSM tennis ways include two net-post midpoints; drop them so ground.js draws court lines.
      if (a.p[0].length === 12) a.p[0] = [0, 1, 2, 3, 6, 7, 8, 9].map((i) => a.p[0][i])
      a.surface = '#517056'
    }
    // Fenced hard-court surround (OSM way 406519209, landuse=recreation_ground -> k:'park').
    if (a.k === 'park' && a.p?.[0]?.length === 8) {
      const [cx, cz] = centre(a.p[0])
      if (cx > 3055 && cx < 3076 && cz > -1392 && cz < -1372) a.k = 'court'
    }
  }

  // Add the 8-lane red running track, its grass infield, and the SE high-jump apron.
  const [tx, tz, straight, r, lanes, w, theta] = TRACK
  const outer = rotOval(tx, tz, straight, r, theta)
  const inner = rotOval(tx, tz, straight, r - lanes * w, theta)
  city.areas.push({ k: 'track', p: [outer, inner], a: Math.round(polyArea(outer) - polyArea(inner)), track: TRACK })
  city.areas.push({ k: 'grass', p: [inner], a: Math.round(polyArea(inner)) })
  const apron = rotArcD(tx, tz, 56.5, 22.5, theta)
  city.areas.push({ k: 'track', p: [apron], a: Math.round(polyArea(apron)) })

  for (const [k, flat] of SURFACES) city.areas.push({ k, p: [flat], a: Math.round(polyArea(flat)) })
}

export function ghs(b, box, instance, tri) {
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
  const ribbon = (ed, s0, s1, y0, y1, cols, frame = '#ecece7') => {
    wBox(ed, s0 - 0.1, s1 + 0.1, y0 - 0.08, y1 + 0.08, 0.07, 0.14, frame)
    wQuad(ed, s0, s1, y0, y1, 0.15, '#c8dce8', 5, cols, 1)
  }
  const hvac = (x, y, z, w, h, d) => {
    box(x, y + h / 2, z, w, h, d, '#aeb4b8')
    box(x, y + h + 0.06, z, w + 0.14, 0.12, d + 0.14, '#e3e6e7')
  }
  const pole = (x, y0, y1, z, r, paint) => instance(cyl, x, (y0 + y1) / 2, z, r, y1 - y0, r, paint)

  const white = '#eeefe9',
    brick = '#9e4f38',
    purple = '#512b78',
    dark = '#2b3036'

  // 1. MAIN ADMINISTRATION & EAST FACADE (441826027) — 1955 brick front, white portico & ribbon windows
  if (b.id === 441826027) {
    const h = 4.4
    for (const ed of e) {
      wBox(ed, -0.05, ed.len + 0.05, 0, 0.55, 0.05, 0.12, '#8b4633')
      wBox(ed, -0.08, ed.len + 0.08, h - 0.16, h + 0.26, 0.09, 0.28, white)
    }
    // White-clad projecting east entrance portico (e[0] N, e[1] E, e[2] S)
    box(3353.9, h + 0.46, -1611.85, 5.5, 0.92, 4.7, white)
    for (const idx of [0, 1, 2]) {
      wBox(e[idx], -0.08, e[idx].len + 0.08, 0, h + 0.95, 0.09, 0.18, white)
      wBox(e[idx], -0.1, e[idx].len + 0.1, h + 0.88, h + 1.08, 0.12, 0.3, '#dcdcd5')
    }
    // Recessed glass vestibule, white columns & purple GHS header band on portico front e[1]
    wBox(e[1], 0.4, 4.3, 0.05, 3.35, 0.19, 0.12, dark)
    wQuad(e[1], 0.65, 4.05, 0.1, 3.2, 0.26, '#cde0ea', 5, 3, 1)
    for (const s of [0.22, 4.48]) wBox(e[1], s - 0.22, s + 0.22, 0, h + 0.85, 0.24, 0.36, white)
    wBox(e[1], 0.45, 4.25, h + 0.18, h + 0.62, 0.22, 0.08, purple)
    // Mid-century horizontal white-framed classroom window ribbons flanking the portico
    ribbon(e[10], 2.0, 38.0, 1.55, 3.05, 14)
    ribbon(e[3], 1.6, 17.4, 1.55, 3.05, 6)
    ribbon(e[6], 4.0, 62.0, 1.55, 3.05, 18)
    for (const [x, z] of [
      [3341, -1646],
      [3341, -1632],
      [3341, -1616],
      [3341, -1599],
    ])
      hvac(x, h, z, 2.2, 0.85, 1.7)
    // Roadside GHS brick & purple marquee monument sign facing NW 13th St (clear of curb & lot)
    box(3406.0, 0.55, -1612.0, 0.65, 1.1, 3.2, brick)
    box(3406.0, 1.95, -1612.0, 0.48, 1.7, 3.0, '#1f2328')
    box(3406.0, 3.02, -1612.0, 0.56, 0.55, 3.25, purple)
    box(3406.0, 3.36, -1612.0, 0.62, 0.14, 3.35, white)
  }

  // 2. RTS BUS SHELTER (384772680) — small transit canopy on NW 13th St
  if (b.id === 384772680) {
    const h = 2.5
    box(3406.55, h + 0.08, -1766.6, 2.2, 0.18, 4.8, '#cfd4d2')
    box(3406.55, h + 0.2, -1766.6, 2.25, 0.1, 4.85, '#3d5870')
    wQuad(e[2], 0.35, 3.85, 0.35, h - 0.15, 0.08, '#cbe0ea', 5, 2, 1)
    wQuad(e[0], 0.35, 3.75, 0.35, h - 0.15, 0.08, '#cbe0ea', 5, 2, 1)
  }

  // 3. SE HEXAGONAL PAVILION / ROTUNDA (1017162378) — radial 6-faceted standing-seam metal roof
  if (b.id === 1017162378) {
    const h = 6.8,
      apex = [3336.1, 9.5, -1515.2],
      uv = [
        [0, 1],
        [4, 1],
        [2, 0],
      ]
    for (const ed of e) {
      wBox(ed, -0.06, ed.len + 0.06, h - 0.16, h + 0.24, 0.12, 0.32, white)
      wBox(ed, -0.22, 0.22, 0, h, 0.12, 0.34, '#884330')
    }
    for (let i = 0; i < pts.length; i++) {
      const [x0, z0] = pts[i],
        [x1, z1] = pts[(i + 1) % pts.length]
      tri([x0, h + 0.18, z0], [x1, h + 0.18, z1], apex, '#676b6d', 10, uv)
    }
    // Upper clerestory bands & NW lobby glazing facing campus courtyard
    for (const idx of [1, 2, 3]) ribbon(e[idx], 2.5, e[idx].len - 2.5, 4.7, 6.1, 6)
    wBox(e[2], 6.5, 16.0, 0.05, 3.2, 0.14, 0.16, dark)
    wQuad(e[2], 6.8, 15.7, 0.1, 3.05, 0.23, '#cbe0ea', 5, 4, 1)
    hvac(3330.0, 7.6, -1527.5, 2.2, 0.9, 1.8)
  }

  // 4. MAIN GYMNASIUM (441826026) — raised gabled clear-span hall + adjacent athletic fixtures
  if (b.id === 441826026) {
    const h = 5.0,
      gh = 9.2,
      ridge = 10.7
    for (const ed of e) wBox(ed, -0.06, ed.len + 0.06, h - 0.14, h + 0.22, 0.08, 0.24, white)
    // Raised central clear-span gym volume (x 3166..3198, z -1677..-1649)
    const x0 = 3166,
      x1 = 3198,
      z0 = -1677,
      z1 = -1649,
      zm = (z0 + z1) / 2
    box((x0 + x1) / 2, (h + gh) / 2, zm, x1 - x0, gh - h, z1 - z0, '#b9977c')
    // Shallow E-W gabled standing-seam metal roof & gable ends
    const ruv = [
      [0, 1],
      [6, 1],
      [6, 0],
      [0, 0],
    ]
    quad([x0, gh, z0], [x1, gh, z0], [x1, ridge, zm], [x0, ridge, zm], '#b9bebd', 10, ruv)
    quad([x1, gh, z1], [x0, gh, z1], [x0, ridge, zm], [x1, ridge, zm], '#c5cac9', 10, ruv)
    tri([x0, gh, z0], [x0, gh, z1], [x0, ridge, zm], '#c9baa6', 0)
    tri([x1, gh, z1], [x1, gh, z0], [x1, ridge, zm], '#c9baa6', 0)
    // Clerestory strips & east entrance lobby glazing
    box((x0 + x1) / 2, gh - 0.7, z0 - 0.08, 24, 1.1, 0.16, '#87a8bc')
    box((x0 + x1) / 2, gh - 0.7, z1 + 0.08, 24, 1.1, 0.16, '#87a8bc')
    ribbon(e[3], 0.3, 4.1, 0.1, 3.1, 3, dark)
    for (const z of [-1674, -1664, -1654]) hvac(3161.5, h, z, 2.6, 1.1, 2.0)

    // Adjacent track bleachers along NE straightaway (parallel to track angle 0.6114)
    const ba = -TRACK[6],
      c = Math.cos(TRACK[6]),
      sn = Math.sin(TRACK[6])
    for (let row = 0; row < 5; row++) {
      const off = row * 0.95
      box(3156 + sn * off, 0.45 + row * 0.48, -1570 - c * off, 46, 0.48, 0.92, row % 2 ? '#d6d7d2' : '#c4c6c2', ba)
    }
    // Varsity baseball batting cage, press box & dugouts along south/east lines
    box(3087, 3.2, -1632, 32, 0.22, 5.2, '#e6e7e3', 0.1)
    for (const x of [3072, 3087, 3102])
      for (const dz of [-2.3, 2.3]) pole(x, 0, 3.15, -1632 + dz, 0.1, '#585f64')
    box(3113, 1.7, -1630.5, 11.5, 3.4, 4.2, '#5a6066', 0.1)
    box(3146.5, 1.4, -1661, 3.2, 2.8, 12, '#7d4c3c')
    box(3126, 1.4, -1631.5, 12, 2.8, 3.2, '#7d4c3c', 0.06)
    // Stadium light poles around the baseball field & track
    for (const [lx, lz] of [
      [3084, -1646],
      [3123, -1648],
      [3149, -1675],
      [3104, -1732],
      [3081, -1536],
      [3137, -1499],
      [3172, -1576],
    ]) {
      pole(lx, 0, 17, lz, 0.22, '#7c848a')
      box(lx, 17.3, lz, 2.6, 0.9, 0.45, '#e8ecee', ba)
    }
  }

  // 5. NW ACADEMIC / CAFETERIA SOLAR WING (441826029) — 2-story brick, dual solar arrays & purple shade patio
  if (b.id === 441826029) {
    const h = 8.2
    for (const ed of e) wBox(ed, -0.06, ed.len + 0.06, h - 0.18, h + 0.24, 0.09, 0.28, white)
    for (const y0 of [1.4, 5.1]) {
      ribbon(e[9], 3.0, 60.0, y0, y0 + 1.5, 18)
      ribbon(e[0], 2.0, 21.5, y0, y0 + 1.5, 7)
      ribbon(e[2], 2.5, 28.0, y0, y0 + 1.5, 9)
    }
    // Two dark-blue rooftop solar panel arrays matching Esri aerial
    const solar = (x0, x1, z0, z1) => {
      box((x0 + x1) / 2, h + 0.22, (z0 + z1) / 2, x1 - x0, 0.16, z1 - z0, '#30435a')
      for (let z = z0 + 2.2; z < z1 - 1; z += 2.6)
        box((x0 + x1) / 2, h + 0.34, z, x1 - x0 - 0.4, 0.08, 0.18, '#95a5b5')
    }
    solar(3146.5, 3156.5, -1751, -1734)
    solar(3161.5, 3178.0, -1734, -1712)
    // Purple Hurricanes shade-sail canopy courtyard along the south face
    for (const sx of [3169, 3180, 3191]) {
      box(sx, 3.65, -1701.5, 9.6, 0.14, 6.2, purple)
      for (const dx of [-4.4, 4.4]) pole(sx + dx, 0, 3.6, -1698.6, 0.12, '#3a3f45')
    }
  }

  // 6. NE AUDITORIUM / PERFORMING ARTS BLOCK (1017162369) — tall white-parapet east fly box
  if (b.id === 1017162369) {
    const h = 7.0,
      ah = 10.4
    for (const ed of e) wBox(ed, -0.06, ed.len + 0.06, h - 0.16, h + 0.24, 0.09, 0.28, white)
    // Raised east auditorium / fly-tower block with bright white roof (strictly inside footprint)
    box(3328.55, (h + ah) / 2, -1687.1, 24.5, ah - h, 37.6, '#b8a895')
    box(3328.55, ah + 0.14, -1687.1, 24.9, 0.28, 38.0, '#eaede9')
    // Vertical brick piers & lobby glazing facing NW 13th St parking lot
    for (const [ed, step] of [
      [e[1], 4.2],
      [e[3], 4.4],
    ]) {
      for (let s = 2; s < ed.len - 1.5; s += step) wBox(ed, s - 0.28, s + 0.28, 0, h, 0.12, 0.24, '#884330')
      ribbon(ed, 2.2, ed.len - 2.2, 1.2, 3.4, 4, dark)
    }
    for (const [x, z] of [
      [3324, -1694],
      [3334, -1688],
      [3326, -1678],
      [3308, -1694],
    ])
      hvac(x, x > 3316 ? ah + 0.28 : h, z, 2.4, 1.0, 1.9)
  }
}
