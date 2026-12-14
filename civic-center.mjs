// E University civic blocks. Dimensions are estimated from the OSM rings,
// Esri overhead image and February/March 2026 street photographs.
// Footways around the former reflecting pools and the west garden.
export const formerPlazaPaths = new Set([
  435590261, 1003518450, 1053097695, 1113376284, 1113376289, 1113376290, 1113376293,
])
const sites = {
  388814455: ['Headquarters Library', 2, 8.1, '#f6d89f', '#76b4ad', '401 E University Ave'],
  388813373: ['United States Federal Building & Courthouse', 3, 15.4, '#ebe6d7', '#aaa8a2', '401 SE 1st Ave'],
  388814456: [
    'Alachua County Family & Civil Justice Center',
    4,
    18.4,
    '#a6836c',
    '#f1eee7',
    '201 E University Ave',
  ],
  388813361: ['Gainesville City Hall', 4, 17.5, '#eeeae1', '#efede7', '200 E University Ave'],
  388813364: ['Old Library Building', 2, 10.5, '#e8e5d9', '#f8f8f1'],
  1022615630: ['Downtown Clock Tower', 1, 12, '#ac664b', '#886343'],
  388814472: ['Commerce Building', 4, 15.8, '#be8067', '#918b83', '300 E University Ave'],
  388813363: [null, 4, 15.8, '#a65f48', '#d6d2c4'],
  395183335: [null, 6, 22, '#a6543d', '#f3f0e7'],
  388813367: [null, 1, 5.2, '#e6d8be', '#e5dfc9'],
  518339078: [null, 1, 4.7, '#ab5636', '#c2a581'],
  518394027: [null, 1, 4.3, '#ac543a', '#efede2'],
}
export function civicCenter(city, area) {
  for (const b of city.buildings) {
    const s = sites[b.id]
    if (s) {
      const [n, lv, h, wall, roof, address] = s
      Object.assign(b, { form: 'civic', lv, h, wall, roof, rs: 'flat' })
      if (n) b.n = n
      if (address) b.address = address
    }
    if ([388814482, 388814477].includes(b.id))
      Object.assign(b, { form: 'apartments', rs: 'hipped', wall: '#d2a27d', roof: '#948b7e', lv: 3, h: 10.2 })
    if (b.id === 388814454) Object.assign(b, { form: 'shop', wall: '#f6e8cf', lv: 2, h: 8.7 })
  }
  const patch = (k, p) => city.areas.push({ k, p: [p], a: Math.round(area(p)) })
  const rect = (k, x, z, X, Z) => patch(k, [x, z, X, z, X, Z, x, Z])
  // City Hall Plaza LS0.1 (Sept 2025), opened May 2026. One connected
  // water polygon represented both former basins. Preserve sidewalk links.
  city.areas = city.areas.filter((a) => !(a.k === 'water' && a.p[0][0] === 4943.7 && a.p[0][1] === 257.5))
  const walk = (w, ...p) => city.paths.push({ k: 'foot', w, p })
  walk(3, 4942.1, 215, 4969, 215, 4969, 234.2, 4969, 244, 4966.5, 268.2)
  walk(2.8, 4942, 234.2, 4969, 234.2, 4984, 234.2, 4998.6, 234.3)
  walk(2.3, 4941.7, 268, 4969, 244)
  walk(2.3, 4984, 234.2, 4984, 247, 4990.3, 247, 4990.3, 268.1)
  rect('paving', 4942, 203, 4999, 241)
  rect('plaza', 4961, 212, 4977, 242)
  rect('plaza', 4984, 239, 4999, 255)
  for (const [x, z, X, Z] of [
    [4943, 221, 4953, 229],
    [4978, 220, 4991, 229],
    [4992, 211, 4998, 231],
    [4944, 238, 4979, 241],
    [4986, 256, 4997, 265],
    [4942, 244, 4964, 265],
    [4924, 247, 4941, 266],
  ])
    rect('grass', x, z, X, Z)
  walk(2.3, 4941.9, 244, 4930, 244, 4930, 253.1, 4918, 258, 4902.3, 257.6)
  for (const [x, z, r] of [
    [4930, 253.1, 5.1],
    [4954.3, 253.2, 7.9],
  ]) {
    patch(
      'paving',
      Array.from({ length: 32 }, (_, i) => [
        x + r * Math.cos((i * Math.PI) / 16),
        z + r * Math.sin((i * Math.PI) / 16),
      ]).flat(),
    )
  }
  rect('parking', 4905, 200, 4940, 244)
  rect('parking', 4979, 142, 5028, 173)
  rect('parking', 4990, 174, 5028, 207)
  rect('parking', 4904, 139, 4956, 190)
  rect('parking', 5049, 207, 5111, 229)
  // Bo Diddley Plaza. Preserve the stage-facing lawn and brick forecourt.
  rect('brickPlaza', 4901, 294, 4966, 355)
  rect('grass', 4921, 324, 4939, 341)
  rect('grass', 4910, 324, 4918, 340)
  rect('grass', 4942, 324, 4954, 340)
  rect('grass', 4922, 343, 4949, 353)
  rect('brickPlaza', 4903, 354, 4965, 373)
  for (const p of city.paths)
    if (!p.s && p.p[0] > 4900 && p.p[0] < 4967 && p.p[1] > 292 && p.p[1] < 372) p.surface = 'brick'
  // Parking courts and shade around the library, courthouses and creek.
  rect('parking', 5008, 298, 5022, 359)
  rect('paving', 5050, 296, 5099, 372)
  rect('parking', 5052, 312, 5089, 368)
  rect('brickPlaza', 5092, 300, 5098, 365)
  rect('parking', 5053, 395, 5098, 453)
  rect('parking', 5167, 397, 5188, 451)
  rect('paving', 5101, 391, 5168, 397)
  patch('wood', [5169, 292, 5228, 292, 5228, 388, 5184, 387, 5179, 339, 5145, 341, 5146, 321, 5170, 319])
  patch('wood', [5189, 391, 5236, 391, 5248, 450, 5188, 453])
  // Covered pavement stays part of the traffic graph. Do not draw raised
  // sidewalks down the middle of these lots or auto-stripe them twice.
  for (const r of city.roads) {
    const [x, z] = r.p
    if (
      (r.k === 'aisle' || r.k === 'service') &&
      ((x >= 4904 && x < 5030 && z >= 141 && z < 246) ||
        (x >= 5043 && x <= 5113 && z >= 210 && z < 220) ||
        (x >= 5079 && x <= 5085 && z >= 370 && z < 381 && r.k === 'aisle') ||
        (x >= 5041 && x <= 5188 && z >= 397 && z <= 462))
    )
      r.lot = true
  }
}
