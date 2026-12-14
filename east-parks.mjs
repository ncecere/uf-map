// Joseph Williams Elementary, Abraham Lincoln Middle and Springhill Park
// (approx. x5750–6650, z700–1500). Footprints come from OpenStreetMap; finishes and
// heights are approximate. Esri World Imagery informed the land cover. Call after OSM import, before land classification.
const round = (v) => Math.round(v * 10) / 10
function area(p) {
  let s = 0
  for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) s += p[j] * p[i + 1] - p[i] * p[j + 1]
  return Math.abs(s / 2)
}
// Running-track oval: two straights joined by semicircles.
export function oval(cx, cz, len, wid, n = 36) {
  const r = wid / 2,
    s = len / 2 - r,
    p = []
  for (const side of [1, -1])
    for (let i = 0; i <= n; i++) {
      const t = -Math.PI / 2 + (Math.PI * i) / n
      p.push(round(cx + side * (s + r * Math.cos(t))), round(cz + side * r * Math.sin(t)))
    }
  return p
}
const brick = '#c9a27e',
  cream = '#ddcfb4',
  tan = '#d2bc98'
const grey = '#8d9194',
  light = '#c9cbc8',
  panel = '#5d6c7c'
// OSM way id → form, levels, height (m), wall, roof.
const schools = {
  // Joseph Williams Elementary (OSM 490204727)
  691556812: { lv: 1, h: 5, wall: brick, roof: panel }, // west wing, solar-panelled roof
  691556810: { lv: 1, h: 5, wall: brick, roof: grey },
  691556813: { lv: 1, h: 3.5, wall: brick, roof: grey, form: 'plain' },
  691556815: { lv: 1, h: 5, wall: cream, roof: light },
  691556817: { lv: 1, h: 5, wall: cream, roof: light },
  691556819: { lv: 1, h: 4.5, wall: cream, roof: light },
  691556821: { lv: 1, h: 5, wall: brick, roof: grey },
  691556822: { lv: 1, h: 6.5, wall: brick, roof: grey }, // multipurpose / cafeteria
  691556824: { lv: 1, h: 5, wall: cream, roof: light }, // east wing, white roof
  691556826: { lv: 1, h: 3.5, wall: cream, roof: grey, form: 'plain' }, // portables
  691556828: { lv: 1, h: 3.5, wall: cream, roof: grey, form: 'plain' },
  691556830: { lv: 1, h: 3.5, wall: cream, roof: grey, form: 'plain' },
  1017345210: { lv: 1, h: 3.5, wall: cream, roof: grey, form: 'plain' },
  1017345211: { lv: 1, h: 3.5, wall: cream, roof: grey, form: 'plain' },
  // Abraham Lincoln Middle (OSM 490204728)
  691556794: { lv: 1, h: 8, wall: tan, roof: light }, // north block, pale roof (auditorium/cafeteria)
  691556796: { lv: 1, h: 5, wall: tan, roof: light },
  691556789: { lv: 2, h: 8, wall: tan, roof: grey }, // main classroom block
  691556752: { lv: 1, h: 9, wall: tan, roof: '#6f7477' }, // round gymnasium
  691556755: { lv: 1, h: 3.6, form: 'plain', roof: grey }, // covered walkway
  691556790: { lv: 1, h: 4.5, wall: tan, roof: grey },
  691556792: { lv: 1, h: 4.5, wall: tan, roof: grey },
}
export function eastParks(city) {
  for (const b of city.buildings) {
    const s = schools[b.id]
    if (!s) continue
    Object.assign(b, { form: 'city', ...s })
  }
  // Black oval and unstriped grass in the aerial, west of the diamond.
  const track = [6416.5, 1230, 100, 37.5, 5, 1.2]
  const [x, z, straight, r, lanes, w] = track
  const ovalAt = (radius) => oval(x, z, straight + 2 * radius, 2 * radius)
  const outer = ovalAt(r),
    inner = ovalAt(r - lanes * w)
  city.areas.push({ k: 'running', p: [outer, inner], a: Math.round(area(outer) - area(inner)), track })
  for (const [k, p, extra] of [
    ['grass', inner],
    // The trees form a belt around the baseball field. Leave turf clear.
    ['wood', [6469, 1129, 6500, 1111, 6590, 1136, 6607, 1165, 6583, 1160, 6496, 1148, 6477, 1179]],
    [
      'wood',
      [
        6496, 1174, 6510, 1211, 6546, 1241, 6581, 1252, 6583, 1183, 6603, 1192, 6592, 1277, 6512, 1280, 6504,
        1249,
      ],
    ],
    ['wood', [6328, 1271, 6495, 1271, 6490, 1286, 6451, 1285, 6422, 1278, 6331, 1282]],
    ['wood', [6214, 974, 6246, 979, 6235, 1046, 6226, 1053]],
    ['parking', [6600, 1193, 6623, 1193, 6623, 1278, 6598, 1278]],
    // P.K. Yonge — two multi-use grass enclosures and the pick-up loop.
    ['grounds', [3951, 1635, 4016, 1632, 4036, 1693, 4036, 1783, 3937, 1780, 3930, 1766]],
    ['grounds', [4039, 1650, 4106, 1641, 4125, 1791, 4052, 1794]],
    ['parking', [3944, 1611, 4009, 1608, 4011, 1626, 3944, 1629]],
    ['parking', [4065, 1623, 4105, 1620, 4106, 1640, 4062, 1640]],
    ['wood', [3931, 1779, 4051, 1786, 4125, 1791, 4132, 1810, 4030, 1812, 3933, 1807]],
    ['wood', [3891, 1643, 3945, 1634, 3937, 1682, 3905, 1678]],
    ['wood', [4109, 1648, 4165, 1627, 4173, 1739, 4123, 1776]],
    // Open turf between Williams Elementary and the track, and Williams' east playfield.
    ['grass', [6250, 1104, 6478, 1104, 6478, 1188, 6328, 1190, 6250, 1190]],
    ['grass', [6478, 982, 6620, 982, 6620, 1146, 6478, 1146]],
    // Williams Elementary front parking along the west side.
    ['parking', [6214, 986, 6250, 986, 6250, 1058, 6214, 1058]],
  ])
    city.areas.push({ k, p: [p], a: Math.round(area(p)), ...extra })
}
