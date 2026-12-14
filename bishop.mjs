import { oval } from './east-parks.mjs'
// Howard W. Bishop Middle (1901 NE 9th St, approx. x5800–6190, z-1700..-1515) and
// W. A. Metcalfe Elementary (1250 NE 18th Ave, approx. x6230–6630, z-1705..-1545).
// Footprints start from OpenStreetMap. Esri World Imagery (2–5 px/m) shows that the OSM
// layout is partly stale. Metcalfe's old wings and portables are now lawn, and the
// newer blocks east of the courtyard are missing. Bishop is also missing its white-roofed
// block and south wing, and its court pad holds four tennis and two basketball courts.
// Heights and finishes are approximate. Call after OSM import, before style() and land classification.
const round = (v) => Math.round(v * 10) / 10
function area(p) {
  let s = 0
  for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) s += p[j] * p[i + 1] - p[i] * p[j + 1]
  return Math.abs(s / 2)
}
const rect = (x, z, X, Z) => [x, Z, X, Z, X, z, x, z]
const brick = '#c4a07f',
  cream = '#ddd3bf',
  brown = '#7a5a4a',
  white = '#dcdad3',
  grey = '#a4a7a8',
  dark = '#6d7173',
  blue = '#3b5ea8'

// OSM way id → form, levels, height (m), wall, roof.
const schools = {
  // The T-shaped OSM outline includes both south wings.
  1102383967: { lv: 1, h: 7, wall: brick, roof: white },
  // Bishop Middle (OSM 429167843)
  691499074: { p: rect(5842, -1678, 5875, -1648), lv: 1, h: 8, wall: brick, roof: brown, rs: 'hipped' },
  691499071: { p: rect(5875, -1683, 5940, -1641), lv: 1, h: 10, wall: brick, roof: brown, rs: 'hipped' },
  691499072: { lv: 1, h: 7, wall: brick, roof: brown, rs: 'hipped' },
  691499073: { lv: 1, h: 2.5, form: 'plain', roof: grey }, // chiller yard north of the brown block
  691499068: { lv: 2, h: 8, wall: brick, roof: dark }, // flat roof, solar array on the east half
  691499067: { lv: 1, h: 7, wall: brick, roof: grey },
  691499084: { lv: 1, h: 5, wall: brick, roof: dark },
  691499075: { lv: 1, h: 6, wall: brick, roof: grey },
  691499083: { lv: 1, h: 4, wall: cream, roof: white },
  // Metcalfe Elementary (OSM 429167844)
  691294937: { lv: 1, h: 6, wall: cream, roof: dark }, // octagonal media centre
  691294914: { lv: 1, h: 5, wall: cream, roof: white },
  691294913: { lv: 1, h: 6, wall: cream, roof: grey },
  691294918: { lv: 1, h: 6, wall: cream, roof: grey },
  691294919: { lv: 1, h: 5, wall: cream, roof: grey },
  691294921: { lv: 1, h: 5, wall: cream, roof: '#a9b4bd' },
}
// Imagery shows lawn or field where these OSM footprints sit.
const gone = new Set([
  691499070, // merged into the large brown-roofed block (691499071)
  691294915,
  691294916,
  691294917,
  691294920,
  691294922,
  691294925,
  691294926,
  691294927,
  691294928,
  691294929,
  691294930,
  691294931,
  691294932,
  691294933,
  691294934,
  691294935,
])
// Roofs visible in the imagery with no OSM footprint. Ids are local to this module.
const added = [
  // Bishop: blue shade canopy in the courtyard.
  [9500000003, rect(5913, -1630, 5930, -1615), { lv: 1, h: 4, form: 'plain', roof: blue }],
  // Metcalfe: rotated white-roofed classroom block.
  [
    9500000004,
    [6422.5, -1648.8, 6454.5, -1667.5, 6470.5, -1652.5, 6431.3, -1630.5],
    { lv: 1, h: 7, wall: cream, roof: white },
  ],
  // Metcalfe: white-roofed block south of it (cafeteria / multipurpose).
  [
    9500000005,
    [6429.5, -1630.4, 6431.3, -1630.5, 6437.6, -1634, 6489.5, -1634, 6489.5, -1611.5, 6429.5, -1611.5],
    { lv: 1, h: 7, wall: cream, roof: white },
  ],
  // Metcalfe: small storage building at the service lot.
  [9500000006, rect(6425, -1690, 6432, -1684), { lv: 1, h: 3, form: 'plain', wall: cream, roof: grey }],
  // Metcalfe: blue shade canopy in the courtyard.
  [9500000007, rect(6340, -1645, 6352.5, -1627.5), { lv: 1, h: 4, form: 'plain', roof: blue }],
]
// Tags for added buildings. Register these in gainesville.mjs's `uses` map before style() runs.
export const bishopUses = new Map(added.map(([id]) => [id, { building: 'school' }]))

const tennisWays = new Set([
  691294943, 691294945, 691294947, 691294949, 691294951, 691294953, 691294955, 691294957,
])
// Stale OSM playgrounds east of Metcalfe (now open field), matched by first vertex.
const stale = ['6538.3,-1647.8', '6510.8,-1636.1']
const court = '#5f6866'

function place(b, p) {
  b.p = [p]
  b.footprint = 'aerial'
  b.a = Math.round(area(p))
  let x = 0,
    z = 0
  for (let i = 0; i < p.length; i += 2) ((x += p[i]), (z += p[i + 1]))
  b.cx = round((2 * x) / p.length)
  b.cy = round((2 * z) / p.length)
}

export function bishop(city) {
  // The aerial shows a north-south track east of the court pad.
  const ovalAt = (r) => oval(-1604, 6152, 102 + 2 * r, 2 * r).map((v, i, p) => p[i ^ 1])
  const outer = ovalAt(38),
    inner = ovalAt(32)
  city.areas.push({
    k: 'running',
    p: [outer, inner],
    a: Math.round(area(outer) - area(inner)),
    track: [6152, -1604, 102, 38, 5, 1.2, Math.PI / 2],
    surface: '#988f82',
  })
  for (let i = city.buildings.length - 1; i >= 0; i--)
    if (gone.has(city.buildings[i].id)) city.buildings.splice(i, 1)
  for (const b of city.buildings) {
    const s = schools[b.id]
    if (!s) continue
    const { p, ...rest } = s
    Object.assign(b, { form: 'city', ...rest })
    if (p) place(b, p)
  }
  for (const [id, p, s] of added) {
    const b = { k: 'school', id, form: 'city', ...s }
    place(b, p)
    city.buildings.push(b)
  }
  city.areas = city.areas.filter(
    (a) => !tennisWays.has(a.way) && !stale.includes(a.p?.[0]?.slice(0, 2).join(',')),
  )
  for (const [k, p, extra] of [
    // Bishop court pad: four tennis courts north, two full basketball courts south.
    ['pitch', rect(6045, -1568.4, 6056, -1544.4), { sport: 'tennis', surface: court }],
    ['pitch', rect(6059.4, -1568.4, 6070.4, -1544.4), { sport: 'tennis', surface: court }],
    ['pitch', rect(6084.4, -1568.4, 6095.4, -1544.4), { sport: 'tennis', surface: court }],
    ['pitch', rect(6099, -1568.4, 6110, -1544.4), { sport: 'tennis', surface: court }],
    ['pitch', rect(6048.4, -1535.6, 6074.4, -1520.4), { sport: 'basketball', surface: court }],
    ['pitch', rect(6080.4, -1535.6, 6107, -1520.4), { sport: 'basketball', surface: court }],
    // Bishop parking: north row on NE 19th Pl, front bus loop, and the south lot.
    ['parking', rect(5850, -1697, 5975, -1687)],
    ['parking', rect(5810, -1592, 5848, -1555)],
    ['parking', rect(5849, -1560, 5887, -1520)],
    ['paving', rect(5940, -1680, 6000, -1663)], // service yard
    // Metcalfe parking: north service lot and the south lot off NE 17th Ave.
    ['parking', rect(6420, -1705, 6458, -1665)],
    ['parking', rect(6345, -1575, 6490, -1553)],
  ])
    city.areas.push({ k, p: [p], a: Math.round(area(p)), ...extra })
}
