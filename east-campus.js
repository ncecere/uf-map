// UF East Campus, NE Waldo Road. OSM site boundary 860418648, 2020–30
// UF capital plan fig. 11-1a and Esri World Imagery. The 2014 trustees'
// photo (External Relations, p.101) shows black pickets, capped brick
// piers and the projecting gables on the red-brick office building.
const drives = new Set([
  206614615, 206614627, 429782816, 429782820, 429782822, 429782824, 429782826, 429782829, 429782832,
  429782834, 429782838, 429782839, 840813485, 860418606, 860418611, 860418615, 860418624, 860418625,
  860418626, 860418628, 860418629, 860418630, 860418640,
])
export function eastDrive(id, t) {
  if (!drives.has(id)) return
  // Retain road vertices for the walking network where foot access is allowed.
  return { lot: true, w: Number(t.width), noTraffic: true, restricted: t.foot === 'no' || undefined }
}

// Local tracing grid (4 pixels/m), north up. Endpoints describe runs of
// markings between islands, not a statement of lot capacity or permit class.
const at = (u, v) => [7050 + u / 4, -2150 + v / 4]
export const eastRows = [
  // NE 23rd entrance and visitor lot
  [425.5, 210.2, 540.5, 284.2, 12],
  [676.6, 286.5, 742.2, 328.5, 7],
  [776.6, 351.5, 847.6, 397.5, 8],
  [697.6, 232.5, 742.6, 186.5, 6],
  [792.8, 202.6, 835.7, 269.9, 7],
  [751.0, 269.0, 807.0, 305.0, 6],
  // North and east lot
  [851.5, 345.2, 940.5, 402.2, 10],
  [960.5, 415.2, 1024.5, 456.2, 7],
  [891.0, 421.0, 963.0, 468.0, 8],
  [992.4, 485.2, 1054.4, 525.2, 7],
  [1081.0, 543.0, 1120.0, 568.0, 4],
  [1148.9, 586.7, 1198.9, 619.7, 5],
  [1241.0, 588.0, 1289.0, 619.0, 5],
  [1287.9, 675.7, 1348.9, 714.7, 6],
  // Office aisles
  [873.0, 517.0, 980.0, 586.0, 11],
  [833.0, 563.0, 949.0, 638.0, 12],
  [897.3, 627.3, 934.3, 650.9, 4],
  [1115.6, 626.9, 1072.6, 694.9, 7],
  [761.0, 698.0, 715.0, 772.0, 8],
  [693.0, 807.0, 646.0, 881.0, 8],
  [798.2, 722.9, 760.5, 782.1, 6],
  [734.1, 828.8, 681.7, 913.9, 9],
  // Loading court and south lot
  [514.0, 736.0, 595.0, 788.0, 9],
  [419.9, 863.7, 519.9, 927.7, 11],
  [395.2, 900.9, 495.2, 965.9, 11],
  [381.4, 915.9, 463.2, 968.3, 9],
  [351.0, 967.0, 449.0, 1030.0, 10],
  [587.9, 973.3, 645.6, 1010.8, 6],
  [675.0, 1027.0, 727.0, 1061.0, 5],
  [747.0, 1074.0, 835.0, 1130.0, 9],
  [534.3, 1004.6, 579.3, 1033.6, 5],
  [605.0, 1054.0, 660.0, 1089.0, 6],
  [569.0, 1053.8, 630.0, 1093.8, 7],
  [675.1, 1124.0, 719.4, 1152.6, 5],
  [755.8, 1174.1, 803.3, 1205.0, 5],
  [500.0, 1064.0, 558.0, 1101.0, 6],
  [588.0, 1122.0, 646.0, 1159.0, 6],
  [1035.0, 1055.0, 976.0, 1150.0, 10],
].map(([u, v, U, V, n]) => [...at(u, v), n, (U - u) / 4 / n, (V - v) / 4 / n, -Math.atan2(V - v, U - u)])

const buildings = {
  429782813: [12.4, '#994d3d', '#a2a5a2'],
  429782814: [6.2, '#974f40', '#e4e6e5'],
  860418642: [8, '#995142', '#c8c5bd'],
  860418646: [4.9, '#9a5543', '#aaaead'],
  860275510: [6.6, '#c7c9c4', '#f4f4f1'],
  864505916: [4.5, '#d7d7d3', '#edf0ee'],
  1105070699: [4.2, '#bebbb3', '#8b9395'],
}
export function prepareEastCampus(city, ways, nodes, area) {
  const grounds = city.areas.find((a) => a.n === 'University of Florida East Campus')
  // OSM's grass multipolygon describes the entire property, including
  // a wooded north edge. Allow the height raster to place trees there.
  grounds.k = 'grounds'
  const fence = ways.get(860418648)
  const runs = []
  let line = []
  for (const id of fence.nodes) {
    // Leave the two open vehicle gates and the Waldo footpath open. The
    // Enterprise Systems wall itself forms part of this boundary.
    const [x, z] = nodes.get(id)
    if ([5926883260, 5926883261].includes(id)) {
      runs.push(line)
      line = []
      continue
    }
    if (id === 8019018697) {
      // A short return leaves a gap at the pedestrian connection to Waldo.
      runs.push([...line, x - 0.7, z + 1.1])
      line = [x + 0.7, z - 1.1]
      continue
    }
    if ([4289658099, 8019018655, 8019018654, 8019018653].includes(id)) continue
    if (id === 8018993144) {
      runs.push(line)
      line = []
    }
    line.push(x, z)
  }
  runs.push(line)
  grounds.fence = runs
  const patch = (k, pts) => {
    const p = pts.flatMap(([u, v]) => at(u, v))
    city.areas.push({ k, p: [p], a: Math.round(area(p)) })
  }
  // Recessed service entrance on NE 23rd Ave. The mapped centerline
  // stops before the lot. Complete the pavement without opening a route.
  patch('parking', [
    [814, 198],
    [832, 187],
    [869, 271],
    [846, 293],
    [825, 243],
  ])
  // The aerial shows a roof parallel to the west side of the computing
  // center, beyond the end of the Qualification Lab.
  const p = [
    [468, 469],
    [522, 503],
    [466, 590],
    [412, 556],
  ].flatMap(([u, v]) => at(u, v))
  city.buildings.push({
    id: 9500130002,
    k: 'shed',
    form: 'plain',
    p: [p],
    cx: 7166.75,
    cy: -2017.625,
    a: Math.round(area(p)),
    h: 4,
    lv: 1,
    wall: '#d6d9d6',
    roof: '#f4f5f1',
    rs: 'flat',
  })
  // Retention swale was dry in the reference, northwest maintenance sheds,
  // loading court, utility pads, and islands inside the large southern lot.
  for (const a of city.areas)
    if (a.k === 'water' && Math.abs(a.p[0][0] - 7203.2) < 1 && Math.abs(a.p[0][1] + 2092.5) < 1) a.k = 'grass'
  patch('paving', [
    [338, 510],
    [407, 550],
    [526, 575],
    [468, 660],
    [324, 572],
  ])
  patch('yard', [
    [492, 699],
    [641, 787],
    [604, 839],
    [451, 753],
  ])
  patch('yard', [
    [965, 507],
    [1022, 545],
    [997, 581],
    [941, 548],
  ])
  patch('yard', [
    [1024, 558],
    [1087, 599],
    [1045, 657],
    [984, 621],
  ])
  for (const [u, v] of [
    [465, 982],
    [583, 960],
    [548, 1036],
    [658, 1006],
    [671, 1109],
    [783, 1120],
    [749, 1170],
    [983, 484],
    [1138, 560],
    [1214, 605],
    [1278, 650],
    [854, 327],
    [749, 337],
  ]) {
    patch('grass', [
      [u - 11, v + 3],
      [u - 4, v - 10],
      [u + 12, v - 3],
      [u + 4, v + 10],
    ])
    city.trees.push(...at(u, v))
  }
  // Keep newly modeled trees on the front lawn, outside walks and drives.
  for (const [u, v] of [
    [816, 1036],
    [869, 1061],
    [997, 971],
    [1065, 1016],
    [1111, 956],
    [1211, 980],
    [1128, 1115],
    [1075, 1178],
    [885, 1003],
  ]) {
    city.trees.push(...at(u, v))
  }
  for (const b of city.buildings) {
    const spec = buildings[b.id]
    if (!spec) continue
    const [h, wall, roof] = spec
    Object.assign(b, { h, wall, roof, rs: 'flat', form: 'eastCampus' })
    if (b.id === 429782813) Object.assign(b, { an: 'UF East Campus', address: '2046 NE Waldo Road', lv: 3 })
  }
}

export function eastFence(areas, box) {
  const metal = '#293437'
  for (const p of areas.find((a) => a.fence)?.fence ?? []) {
    for (let i = 2; i < p.length; i += 2) {
      const x = p[i - 2],
        z = p[i - 1],
        dx = p[i] - x,
        dz = p[i + 1] - z
      const len = Math.hypot(dx, dz),
        angle = -Math.atan2(dz, dx)
      for (const y of [0.21, 1.65, 1.86]) box(x + dx / 2, y, z + dz / 2, len, 0.105, 0.09, metal, angle)
      const n = Math.ceil(len / 0.34)
      for (let j = 0; j < n; j++) {
        const w = j % 8 === 0 ? 0.115 : 0.053
        box(x + (dx * j) / n, 1.04, z + (dz * j) / n, w, 1.94, w, metal, angle)
      }
      // The Waldo Road frontage has red masonry piers with pale caps.
      if (x > 7290 || z > -1930)
        for (let j = 0; j < len; j += 18) {
          const X = x + (dx * j) / len,
            Z = z + (dz * j) / len
          box(X, 1.13, Z, 0.65, 2.26, 0.65, '#995240', angle)
          box(X, 2.32, Z, 0.78, 0.15, 0.78, '#d2c4ab', angle)
        }
    }
  }
}

// Roof arrays are aligned to the photographed buildings, not the parcel axes.
export function eastRoof(b, box, tri) {
  const { id, h } = b
  function solar(u, v, cols, rows, angle = 0.54, base = h) {
    const [x, z] = at(u, v),
      c = Math.cos(angle),
      s = Math.sin(angle)
    const w = cols * 1.65,
      d = rows * 1.05
    box(x, base + 0.21, z, w, 0.23, d, '#415665', -angle)
    for (let i = 0; i <= cols; i++) {
      const t = i * 1.65 - w / 2
      box(x + c * t, base + 0.35, z + s * t, 0.055, 0.06, d, '#98aab0', -angle)
    }
    for (let i = 0; i <= rows; i++) {
      const t = i * 1.05 - d / 2
      box(x - s * t, base + 0.35, z + c * t, w, 0.06, 0.055, '#9faeb0', -angle)
    }
  }
  if (id === 429782813) {
    solar(903, 786, 16, 26)
    solar(834, 896, 16, 26)
    solar(805, 945, 16, 8)
    // Projecting stair towers on the long walls.
    for (const [u, v, dir] of [
      [913, 889, 1],
      [780, 815, -1],
    ]) {
      const [x, z] = at(u, v),
        c = 0.857,
        s = 0.515
      const pt = (w, y, d) => [x + w * s + d * c * dir, y, z - w * c + d * s * dir]
      for (const k of [-1, 1]) {
        const edge = pt(k * 5.1, h + 0.25, 1.7),
          rear = pt(k * 5.1, h + 0.25, -2)
        tri(edge, rear, pt(0, h + 3, 1.7), '#9da5a3', 10)
        tri(rear, pt(0, h + 3, -2), pt(0, h + 3, 1.7), '#9da5a3', 10)
      }
      for (const d of [1.65, -2]) tri(pt(-5, h, d), pt(5, h, d), pt(0, h + 3, d), '#934b38')
      const [X, , Z] = pt(0, 0, 1.42)
      const angle = Math.atan2(c, s)
      box(X, h / 2, Z, 9.8, h, 0.47, '#964939', angle)
      box(X, h / 2, Z, 6.4, h - 0.8, 0.64, '#c4b59d', angle)
      for (let floor = 0; floor < 3; floor++) {
        for (const offset of [-2.1, -0.7, 0.7, 2.1]) {
          const [px, , pz] = pt(offset, 0, 1.8)
          box(px, 2.2 + floor * 4, pz, 1.22, 2.56, 0.12, '#34495b', angle)
          box(px, 2.79 + floor * 4, pz, 1.25, 0.09, 0.16, '#d3d3cd', angle)
        }
      }
    }
  } else if (id === 860418646) {
    solar(1260, 754, 12, 7)
    solar(1241, 798, 13, 11)
    solar(1211, 872, 13, 14)
  } else if (id === 429782814) {
    const [x, z] = at(734, 493)
    box(x, h + 0.53, z, 34, 1.02, 21, '#636d70', -0.57)
    solar(740, 485, 18, 13, 0.57, h + 1.04)
  }
}
