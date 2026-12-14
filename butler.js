// Archer Road, Butler Plaza and Butler North. Footprints / tenant positions
// from OSM. Long shopfronts face the parking aisles, not the nearest highway.
// Heights and finishes are estimates. See README for exterior and leasing photos.
const light = '#eeeae0',
  white = '#f0efeb',
  cream = '#e7d8bc',
  tile = '#a75c3e'
function store(h, wall, trim, front, n, roof = white) {
  return { form: 'nw13', h, wall, roof, trim, front, n, canopy: true, arcade: true }
}
export const butler = {
  433529010: store(9.4, '#c4b5a2', '#255787', []),
  531814913: store(9.6, '#c9c3b6', '#237095', []),
  531814903: store(10.5, '#b3b3ac', '#244b86', []),
  531814908: store(6.2, cream, '#36567c', [[-0.81, 0.58]]),
  531814892: store(9.4, cream, '#224f40', [[-0.82, 0.57]], 'Dick’s Sporting Goods'),
  531814902: store(7.8, cream, '#5a5148', [[-0.81, 0.59]], 'Butler North'),
  531814897: store(10.2, light, '#364760', []),
  822368012: store(
    7.5,
    light,
    '#685849',
    [
      [-0.65, 0.76],
      [-1, 0],
    ],
    'Butler Town Center',
  ),
  668923565: store(6.1, cream, '#534637', [[0.65, -0.76]]),
  1351002445: store(7.6, light, '#534637', [
    [0.76, 0.65],
    [-0.76, -0.65],
  ]),
  962125930: store(7.5, light, '#524e45', [
    [0.76, 0.65],
    [-0.65, 0.76],
  ]),
  962125931: store(
    8.2,
    light,
    '#403e37',
    [
      [-0.76, -0.65],
      [-0.65, 0.76],
    ],
    'Whole Foods Market',
  ),
  112286336: store(8.1, cream, '#446a49', [[0.86, 0.51]]),
  112286337: store(6.5, cream, '#93483a', [[0.51, -0.86]]),
  112286333: store(
    8.5,
    cream,
    '#68504a',
    [
      [0.53, 0.85],
      [-0.5, 0.866],
    ],
    'Butler Plaza',
    '#686969',
  ),
  112286330: store(
    8.6,
    light,
    '#a38e72',
    [
      [0.51, 0.86],
      [0, 1],
      [0.86, -0.51],
    ],
    'Butler Plaza West',
    '#74716e',
  ),
  1307560003: store(8.5, '#c7b9a1', '#154499', [], undefined, '#5c5e5e'),
}

// Entrance centres on the actual street-facing OSM edges. In local space,
// u runs along the storefront, v extends towards the customer parking.
const entries = {
  433529010: [
    [-1286.4, 2955, 1, 0, 18],
    [-1286.9, 3043, 1, 0, 18],
  ],
  531814913: [[-952.6, 3333.7, 0, -1, 20]],
  531814903: [[-669.6, 3226.3, -0.807, 0.591, 24]],
  1307560003: [[-628, 3557, 0.523, 0.852, 14]],
  531814897: [[-256, 3057.2, 0.106, 0.994, 17]],
  962125931: [
    [-161, 3230.6, -0.65, 0.76, 17],
    [-86, 3165.7, 0.76, 0.65, 13],
  ],
  112286330: [
    [-930, 3703, 0.514, 0.858, 26, '#ae302b'],
    [-745, 3638.5, 0.013, 1, 18, '#427154'],
  ],
}
export function butlerFront(b, box, tri) {
  for (const [x, z, nx, nz, w, accent = butler[b.id].trim] of entries[b.id] || []) {
    const a = Math.atan2(nx, nz),
      h = b.h
    const pos = (u, y, v) => [x + nz * u + nx * v, y, z - nx * u + nz * v]
    const part = (u, y, v, W, H, D, c) => box(...pos(u, y, v), W, H, D, c, a)
    function hip(y, W, D, v, rise, c) {
      const corners = [
        [-1, -1],
        [-1, 1],
        [1, 1],
        [1, -1],
      ].map(([i, j]) => pos((i * W) / 2, y, v + (j * D) / 2))
      const left = pos(-(W - D) / 2, y + rise, v),
        right = pos((W - D) / 2, y + rise, v)
      const [A, B, C, F] = corners
      tri(A, B, left, c, 7)
      tri(B, C, right, c, 7)
      tri(B, right, left, c, 7)
      tri(C, F, right, c, 7)
      tri(F, A, left, c, 7)
      tri(F, left, right, c, 7)
    }
    if (b.id === 962125931) {
      // Market corner, arched clerestory, tile roof and shaded terrace.
      part(0, 5.5, -3.7, w, 11, 8.5, light)
      hip(11, w + 1, 9.6, -3.7, 2.7, tile)
      part(0, 10.7, -3.7, w + 0.6, 0.4, 9, '#cbbb9f')
      for (const u of [-0.3 * w, 0, 0.3 * w]) {
        part(u, 4.9, 0.61, w * 0.25, 1.5, 0.16, '#364b53')
        for (let j = 0; j < 10; j++) {
          const at = (k) =>
            pos(u + Math.cos((k * Math.PI) / 10) * w * 0.125, 5.62 + 1.9 * Math.sin((k * Math.PI) / 10), 0.7)
          tri(pos(u, 5.62, 0.7), at(j), at(j + 1), '#364b53')
        }
      }
      part(0, 8.8, 0.66, w * 0.65, 0.67, 0.19, '#286047')
    } else if (b.id === 531814897) {
      // 3101 SW 35th Blvd. Recessed box office and twin tiled blue bands.
      part(0, 6.65, 1.75, w, 3.9, 3.9, light)
      part(0, 6.9, 3.76, 10, 0.58, 0.2, '#c63137')
      part(0, 1.35, 2.05, 6, 2.7, 2, '#f0e3cd')
      part(0, 2.2, 3.1, 5.8, 1.15, 0.16, '#33485b')
      for (const u of [-w / 2 + 0.65, w / 2 - 0.65]) {
        part(u, 2.4, 1.85, 1.3, 4.8, 3.7, light)
        for (const y of [0.46, 2.6]) part(u, y, 1.85, 1.35, 0.36, 3.8, accent)
      }
      part(18, 6.8, -0.6, 14, 3.6, 2.5, '#343b46')
      part(18, 6.8, 0.7, 13.5, 3.1, 0.2, white)
      for (let i = -2; i <= 2; i++) part(18, 6.8 + i * 0.47, 0.82, 13, 0.06, 0.09, '#69717b')
      continue
    } else {
      part(0, h - 1, -1, w, 5.2, 3.6, accent)
      part(0, h + 1.6, -1, w + 0.4, 0.35, 4, light)
      if (b.id === 531814903) {
        const top = pos(0, h + 5, 0.85)
        tri(pos(-w / 2, h + 1.6, 0.85), pos(w / 2, h + 1.6, 0.85), top, accent)
      }
    }
    part(0, 2, 0.68, w - 0.8, 3.8, 0.18, '#455966')
    for (let i = 1; i < 6; i++) part((i / 6 - 0.5) * (w - 0.8), 2, 0.81, 0.13, 3.8, 0.13, '#b5b4aa')
    part(0, 4.1, 2.2, w + 1, 0.34, 4.4, light)
    part(0, 4, 4.4, w + 1, 0.42, 0.18, accent)
    for (const u of [-w / 2, 0, w / 2]) part(u, 2, 4, 0.34, 4, 0.34, light)
  }
}

// Small landscaped islands are usually absorbed by OSM's parking outline.
// Sampled island centres, north-up aerial at 3 px/m, origin (-360,2940).
export function townCenterIslands(city) {
  const points = [
    [855, 268],
    [885, 249],
    [923, 250],
    [951, 254],
    [1006, 251],
    [1036, 259],
    [1070, 260],
    [843, 291],
    [862, 331],
    [878, 345],
    [904, 369],
    [924, 369],
    [949, 315],
    [971, 325],
    [1046, 329],
    [995, 346],
    [1012, 369],
    [947, 400],
    [971, 421],
    [1030, 419],
    [1071, 396],
    [280, 474],
    [258, 516],
    [235, 540],
    [207, 565],
    [183, 595],
    [139, 638],
    [914, 785],
    [958, 833],
    [977, 863],
    [932, 872],
    [904, 904],
    [851, 923],
    [824, 870],
    [791, 825],
    [774, 806],
    [809, 916],
    [767, 878],
    [712, 920],
    [673, 938],
    [607, 969],
    [525, 911],
    [474, 940],
    [440, 908],
    [400, 883],
    [355, 874],
    [340, 916],
    [289, 871],
    [331, 833],
  ]
  for (const [u, v] of points) {
    const x = Math.round(-360 + u / 3),
      z = Math.round(2940 + v / 3)
    const ring = []
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4
      ring.push(x + Math.round(19 * Math.cos(a)) / 10, z + Math.round(19 * Math.sin(a)) / 10)
    }
    city.areas.push({ k: 'garden', a: 10, p: [ring], island: [x, z] })
  }
}
