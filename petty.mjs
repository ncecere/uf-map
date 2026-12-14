// Tom Petty Park, 1101 NE 16th Avenue (approx. x5040–5440, z-1410 to -1000).
// Footprints come from OpenStreetMap; diamond plates, finishes and the land cover
// missing from OSM come from Esri World Imagery. Call after OSM import, before style(b).
// Update the walk around the new pickleball enclosure along with its surface.
const round = (v) => Math.round(v * 10) / 10
function area(p) {
  let s = 0
  for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) s += p[j] * p[i + 1] - p[i] * p[j + 1]
  return Math.abs(s / 2)
}
const centre = (p) => {
  let x = 0,
    z = 0
  for (let i = 0; i < p.length; i += 2) ((x += p[i]), (z += p[i + 1]))
  return [x / (p.length / 2), z / (p.length / 2)]
}
const within = (a) => {
  const [x, z] = centre(a.p[0])
  return x > 5035 && x < 5445 && z > -1410 && z < -1000
}
const q = Math.PI / 4
// OSM way → [home x, home z, rotation, z sign, base path, clay radius, foul line].
// Home plates sit at the corner of each fence next to the blue dugouts.
const diamonds = {
  // North-west field: home in the NW corner, lines run east along the 16th Ave
  // walk and south past the tennis courts; outfield to the south-east.
  475984941: [5231, -1300, 0, 1, 18.3, 18, 65],
  // North-east field: home at the north tip, outfield opens south.
  475984942: [5350, -1300.5, q, 1, 18.3, 18, 57],
  // South (largest) field: home at the north tip under the two dugouts, outfield to the south.
  475984940: [5307.5, -1239.5, q, 1, 21.3, 21, 85],
}
const finishes = {
  475984958: { lv: 1, h: 3.5, wall: '#cfc6b4', roof: '#2f4f8a', form: 'plain' }, // restroom, blue metal roof
}
export function petty(city) {
  for (const b of city.buildings) {
    const s = finishes[b.id]
    if (s) Object.assign(b, { form: 'city', ...s })
  }
  // The 2026 reopening supersedes the tennis wall and racquet courts in OSM.
  // City plan C4.1, registered against the four existing tennis rectangles.
  city.areas = city.areas.filter((a) => ![475984944, 475984945].includes(a.way))
  // Reroute the superseded diagonal walk around the court enclosures (C4.1).
  // Two branches start at the same fork. Only move the one reaching the north entrance.
  const trail = city.paths.find(
    (a) => a.p[0] === 5232.9 && a.p[1] === -1142.1 && a.p.at(-2) === 5106.7 && a.p.at(-1) === -1321.6,
  )
  const spur = city.paths.find((a) => a.p[0] === 5142.8 && a.p[1] === -1228.7)
  if (trail && spur) {
    trail.p = [
      ...trail.p.slice(0, 12),
      5164,
      -1199,
      5143,
      -1201,
      5131,
      -1214,
      5115,
      -1221,
      5095,
      -1223,
      5091,
      -1229,
      5091,
      -1250,
      5098,
      -1272,
      5106.6,
      -1298.8,
      5107,
      -1313.6,
      5106.7,
      -1321.6,
    ]
    spur.p = [5115, -1221, 5131, -1228, 5144, -1228, 5216.5, -1227.1]
  }
  for (const [x, z] of pickleball) {
    city.areas.push({
      k: 'pitch',
      sport: 'pickleball',
      a: 83,
      surface: '#405f9e',
      p: [[x - 3.1, z - 6.8, x + 3.1, z - 6.8, x + 3.1, z + 6.8, x - 3.1, z + 6.8]],
    })
  }
  for (const a of city.areas) {
    if (!within(a)) continue
    if (diamonds[a.way]) a.diamond = diamonds[a.way]
    // Four lit blue hard courts in a row, long axis north–south, on a green surround.
    else if (a.sport === 'tennis' && a.n !== 'Tennis wall') a.surface = '#3f63a4'
    else if (a.way === 475984943 && a.k === 'park') a.k = 'court'
  }
  for (const [k, p] of [
    // Main lot off NE 16th Avenue: two bays of 90° stalls between the drives, tree islands at the north end.
    ['parking', [5122, -1319, 5204, -1319, 5204, -1274, 5122, -1274]],
    ['court', [5123, -1268, 5147, -1268, 5147, -1226, 5095, -1226, 5095, -1246, 5123, -1246]],
    ['court', [5142, -1225, 5166, -1225, 5166, -1205, 5142, -1205]],
    [
      'water',
      [
        5046, -1216, 5050, -1225, 5080, -1225, 5088, -1220, 5089, -1214, 5082, -1208, 5070, -1207, 5054,
        -1199, 5046, -1202,
      ],
    ],
    ['paving', [5206, -1278, 5214, -1278, 5214, -1246, 5206, -1246]],
    ['paving', [5210, -1246, 5214, -1246, 5236, -1165, 5232, -1164]],
    // Concrete walk along the backstops of the two north fields.
    ['paving', [5210, -1312, 5342, -1312, 5342, -1305, 5210, -1305]],
    // Oak hammock south of the tennis courts and the west of the diamonds.
    [
      'wood',
      [
        5040, -1194, 5140, -1200, 5170, -1203, 5200, -1220, 5218, -1200, 5226, -1170, 5226, -1116, 5098,
        -1116, 5098, -1173, 5040, -1174,
      ],
    ],
    // Tree belt along the east fence line.
    ['wood', [5377, -1300, 5397, -1300, 5397, -1150, 5362, -1150, 5376, -1184, 5394, -1262]],
    ['wood', [5228, -1163, 5319, -1151, 5350, -1162, 5383, -1150, 5352, -1140, 5293, -1142, 5228, -1148]],
    ['wood', [5230, -1146, 5272, -1138, 5306, -1138, 5296, -1088, 5279, -1048, 5230, -1032]],
    ['wood', [5335, -1054, 5386, -1100, 5393, -1014, 5311, -1010]],
    // Shaded grass around the playgrounds and trail loop.
    ['grass', [5228, -1160, 5396, -1160, 5396, -1004, 5228, -1004]],
  ])
    city.areas.push({ k, p: [p.map(round)], a: Math.round(area(p)) })
}

// A pair beside tennis, four in a row to the southwest and a pair to the south.
const pickleball = [
  [5128.5, -1257.5],
  [5139.6, -1257.5],
  [5100, -1236],
  [5111, -1236],
  [5128.5, -1236],
  [5139.6, -1236],
  [5148, -1215],
  [5159, -1215],
]
