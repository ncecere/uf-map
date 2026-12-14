// SW 2nd Avenue, from SW 10th to SW 7th. The OSM outlines are the ground
// floors. Setbacks, rooftop equipment and the east wing follow the aerial.
// Heights above grade are estimates from the SW 2nd and SW 8th elevations.
const ayers = 388814458,
  infinity = 363163143,
  second = 1010366326,
  nine31 = 1089341141
const sites = {
  [ayers]: ['Ayers Building', '720 SW 2nd Ave', 5, 19.4, 'Ayers Medical Plaza'],
  [infinity]: ['Infinity Hall', '978 SW 2nd Ave', 5, 18.4],
  [second]: ['800 Second Building', '800 SW 2nd Ave', 4, 16.8],
  [nine31]: ['Nine31 Apartments', '931 W University Ave', 13, 42],
}

export function prepareInnovation(city, area) {
  for (const b of city.buildings) {
    if (b.id === 1010366342)
      Object.assign(b, { form: 'house', rs: 'gabled', wall: '#a55d42', roof: '#b96545' })
    if (b.id === 1107169866) Object.assign(b, { form: 'innovation', lv: 1, h: 2.75 })
    if (b.id === nine31) b.k = 'apartments'
    const site = sites[b.id]
    if (!site) continue
    const [n, address, lv, h, an] = site
    Object.assign(b, { n, address, lv, h, an, form: 'innovation', rs: 'flat' })
    if (b.id === ayers) {
      // Low one-storey addition and projecting entrance on the parking side.
      b.p[0] = [
        4029.8, 338.4, 4057.8, 338.4, 4057.8, 390, 4071, 390, 4071, 399, 4057.8, 399, 4057.8, 408, 4066, 408,
        4066, 451, 4057.8, 451, 4057.8, 452.2, 4029.8, 452.2, 4029.8, 439.4,
      ]
      b.a = Math.round(area(b.p[0]))
    }
  }
  const pad = (k, x, z, X, Z) =>
    city.areas.push({ k, p: [[x, z, X, z, X, Z, x, Z]], a: Math.round((X - x) * (Z - z)) })
  pad('parking', 4029, 285, 4142, 320)
  pad('parking', 3883, 382, 3906, 413)
  pad('paving', 3824, 378, 3880, 459)
  pad('grass', 3846, 399, 3879, 442)
  pad('paving', 4026, 320, 4079, 457)
  pad('grass', 4059, 322, 4078, 355)
  pad('grass', 4070, 368, 4078, 386)
  pad('grass', 4070, 402, 4078, 408)
  pad('grass', 4104, 441, 4142, 458)
  for (const r of city.roads) {
    const [x, z] = r.p
    if (
      (r.k === 'service' || r.k === 'aisle') &&
      ((x >= 4017 && x <= 4143 && z >= 282 && z <= 465) || (x >= 3885 && x <= 3896 && z >= 370 && z <= 405))
    )
      r.lot = true
  }
}

export function innovationGround(tree) {
  for (const [x, z, r] of [
    [3853, 411, 1],
    [3852, 430, 1.14],
    [3871, 413, 1],
    [3880, 448, 0.91],
    [3907, 382, 1],
    [3906, 402, 1.04],
    [3910, 421, 1.03],
    [3905, 441, 0.88],
    [3910, 451, 1.14],
    [3928, 444, 1.16],
    [3947, 381, 1.17],
    [3955, 399, 1.36],
    [3967, 382, 1.05],
    [3988, 382, 1.2],
    [4000, 400, 1.1],
    [3942, 282, 1.09],
    [3960, 301, 1.22],
    [3961, 314, 1.34],
    [3959, 337, 1.35],
    [3967, 352, 1.03],
    [3982, 354, 1.26],
    [4003, 308, 1.26],
    [4001, 285, 1.12],
    [4016, 283, 0.93],
    [4029, 309, 1.08],
    [4051, 282, 0.99],
    [4074, 284, 1.08],
    [4069, 327, 1.2],
    [4076, 348, 1.04],
    [4109, 323, 1.18],
    [4117, 347, 1.2],
    [4135, 316, 1.34],
    [4135, 332, 1.02],
    [4133, 284, 1.15],
    [4108, 363, 1.16],
    [4131, 364, 1.03],
    [4073, 369, 0.85],
    [4074, 406, 0.79],
    [4091, 442, 1.01],
    [4111, 448, 0.71],
    [4128, 448, 0.86],
    [4140, 448, 1.01],
  ])
    tree(x, z, r)
}

const white = '#f4f3ec',
  silver = '#b9c3c8',
  steel = '#526371',
  roof = '#e4e5df'
export function innovation(b, box, tri) {
  // Rectangular volumes use the same UV grid and lit glass as cityWall.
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
  function block(x, z, X, Z, lo, hi, c, kind, levels, step, cap = roof) {
    const w = X - x,
      d = Z - z,
      n = Math.max(1, Math.round(w / step)),
      m = Math.max(1, Math.round(d / step))
    for (const u of [x, X]) wall(u, z, u, Z, lo, hi, c, kind, m, levels)
    for (const v of [z, Z]) wall(x, v, X, v, lo, hi, c, kind, n, levels)
    box((x + X) / 2, hi, (z + Z) / 2, w + 0.22, 0.26, d + 0.22, cap)
  }
  function condenser(x, z, y, w = 1.55) {
    box(x, y + 0.51, z, w, 0.85, w, silver)
    box(x, y + 0.95, z, w * 0.74, 0.06, w * 0.74, steel)
  }
  if (b.id === 1107169866) {
    // Open RTS shelter immediately east of the hall.
    box(3862.5, 2.75, 456.3, 7.25, 0.17, 2.52, '#525d62')
    for (const x of [3859.35, 3862.5, 3865.65]) box(x, 1.35, 455.45, 0.12, 2.7, 0.12, steel)
    box(3862.5, 0.53, 455.9, 5.55, 0.21, 0.52, silver)
  }
  if (b.id === ayers) {
    // The two brick wings have broad blank panels between concrete ribs.
    block(4029.8, 338.4, 4057.8, 452.2, 0, 4.4, white, 5, 1, 4)
    block(4057.8, 408, 4066, 451, 0, 4.25, white, 3, 1, 5)
    block(4057.8, 390, 4071, 399, 0, 4.3, white, 5, 1, 3)
    box(4043.8, 4.36, 395.3, 30, 0.69, 115.4, white)
    for (const z of [338.4, 405.8]) {
      const end = z + 46.4
      block(4029.8, z, 4057.8, end, 4.58, b.h, '#cd7659', 6, 4, 4, '#bcbab4')
      for (const x of [4029.8, 4057.8]) {
        for (let i = 0; i <= 5; i++) {
          const Z = z + i * 9.28
          box(x, b.h / 2, Z, 1.24, b.h, 0.76, white)
          if (i < 5) box(x, 11.83, Z + 0.79, 0.18, 14.25, 0.63, '#5d493f')
        }
        box(x, b.h, end - 23.2, 1.26, 0.84, 47.5, '#e6ddcf')
      }
      for (const Z of [z, end]) {
        for (let i = 0; i <= 3; i++) {
          const x = 4029.8 + (i * 28) / 3
          box(x, b.h / 2, Z, 0.72, b.h, 1.2, white)
          if (i < 3) box(x + 0.72, 11.83, Z, 0.53, 14.25, 0.17, '#57433d')
        }
        box(4043.8, b.h, Z, 29.28, 0.84, 1.23, '#e6ddcf')
      }
      box(4040.9, 20.74, z + 24, 9.2, 2.6, 13.5, '#c9c7bc')
      box(4040.9, 22.1, z + 24, 9.6, 0.28, 13.9, roof)
      for (const dx of [-1.7, 1.7]) condenser(4040.9 + dx, z + 21, 22.2, 2.63)
      for (let i = 0; i < 5; i++) condenser(4051, z + 10 + i * 4.1, b.h)
    }
    block(4032, 384.8, 4055.6, 405.8, 4.5, 15.9, white, 5, 3, 4)
    for (const x of [4032, 4055.6]) {
      for (let i = 0; i <= 5; i++) box(x, 10.2, 384.8 + i * 4.2, 1.65, 11.5, 0.51, white)
      for (let i = 1; i <= 3; i++) box(x, 4.5 + i * 3.8, 395.3, 1.72, 0.6, 21.1, white)
    }
    for (let i = 0; i < 4; i++) condenser(4038 + i * 3.4, 395, 16, 2.45)
    for (const x of [4031, 4037.5, 4046.5, 4053, 4061]) {
      box(x, 3.35, 456.2, 0.34, 6.7, 0.34, '#886244')
      for (let i = 0; i < 11; i++) {
        const a = i * 2.4,
          dx = Math.cos(a),
          dz = Math.sin(a),
          y = 7.64 - i * 0.17
        tri(
          [x, 6.71, 456.2],
          [x + 1.51 * dx - 0.57 * dz, y + 0.68, 456.2 + 1.51 * dz + 0.57 * dx],
          [x + 2.85 * dx, y - 0.66, 456.2 + 2.85 * dz],
          i % 2 ? '#6d9943' : '#40844c',
        )
      }
    }
  }
  if (b.id === infinity) {
    // The L-shaped upper floors stop short of the low terrace on SW 2nd.
    for (const [x, z, X, Z] of [
      [3828.4, 381, 3845.7, 456],
      [3845.7, 381.1, 3878.8, 398.4],
    ]) {
      block(x, z, X, Z, 0, 4.5, white, 5, 1, 3.4)
      block(x, z, X, Z, 4.5, b.h, '#f4f5f1', 0, 4, 3.6, white)
      // Recessed narrow windows in alternating white and cool gray panels.
      const inset = (x1, z1, x2, z2) => {
        const count = Math.round(Math.hypot(x2 - x1, z2 - z1) / 3.6)
        const dx = (x2 - x1) / count,
          dz = (z2 - z1) / count
        for (let j = 0; j < count; j++) {
          const u = x1 + j * dx,
            v = z1 + j * dz
          if (j % 3 === 1) wall(u, v, u + dx, v + dz, 4.5, b.h, '#ced7da', 0, 1, 1)
          const X = u + Math.sign(dz) * 0.04,
            Z = v - Math.sign(dx) * 0.04
          wall(X + dx * 0.32, Z + dz * 0.32, X + dx * 0.68, Z + dz * 0.68, 4.75, b.h - 0.32, steel, 5, 1, 4)
        }
      }
      inset(x, z - 0.04, X, z - 0.04)
      inset(X, Z + 0.04, x, Z + 0.04)
      inset(x - 0.04, Z, x - 0.04, z)
      inset(X + 0.04, z, X + 0.04, Z)
      for (let i = 0; i < 4; i++)
        box((X + x) / 2, 4.5 + i * 3.475, (Z + z) / 2, X - x + 0.34, 0.17, Z - z + 0.34, silver)
    }
    for (const x of [3828.4, 3845.7]) {
      for (let i = 0; i <= 21; i++) {
        const z = 381 + (i * 75) / 21
        if (x > 3840 && (z < 399 || z > 448)) continue
        box(x, 11.45, z, 0.19, 13.8, i % 3 ? 0.31 : 0.87, i % 3 ? '#c5ced1' : '#a3b3ba')
        if (i % 2 === 0) box(x, 2.2, z, 0.6, 4.4, 0.42, white)
      }
    }
    for (let i = 0; i <= 14; i++) box(3828.4 + i * 3.6, 11.45, 381, 0.36, 13.8, 0.26, silver)
    block(3845.7, 442.9, 3853.5, 456.1, 0, 4.5, white, 5, 1, 3.6)
    for (const y of [5.1, 5.7]) {
      box(3853.4, y, 449.5, 0.11, 0.1, 13.2, steel)
      box(3849.55, y, 456, 7.8, 0.1, 0.11, steel)
    }
    for (let i = 0; i <= 6; i++) box(3853.4, 5.14, 443 + i * 2.17, 0.1, 1.2, 0.1, steel)
    for (let i = 0; i < 4; i++) box(3845.8 + i * 1.9, 5.14, 456, 0.1, 1.2, 0.1, steel)
    block(3837, 448, 3846.3, 456.5, 0, 20.7, white, 5, 5, 3, white)
    for (const x of [3836.9, 3846.4]) box(x, 10.47, 456.7, 0.54, 20.94, 1.34, white)
    box(3841.65, 20.72, 456.7, 10, 0.63, 1.43, white)
    box(3841.65, 4.5, 457.6, 10.2, 0.32, 3.4, white)
    box(3844.88, 10.38, 456.6, 2.92, 20.74, 0.52, white)
    for (let i = 1; i <= 4; i++) box(3840.29, 4.45 + i * 3.6, 456.6, 6.45, 0.12, 0.4, silver)
    // South entrance lettering. Stroke coordinates run from top left to bottom right.
    const letters = {
      I: '17',
      N: '0628 08',
      F: '0602 34',
      T: '0217',
      Y: '0424 47',
      H: '0628 35',
      A: '61 18 35',
      L: '0668',
    }
    for (const [i, c] of [...'INFINITY HALL'].entries()) {
      const strokes = letters[c]
      if (!strokes) continue
      for (const pair of strokes.replaceAll(' ', '').match(/../g)) {
        const [a, d] = [...pair].map(Number)
        const x = 3837.59 + i * 0.65
        const X = x + (a % 3) * 0.21,
          Y = 5.28 - Math.floor(a / 3) * 0.3
        const U = x + (d % 3) * 0.21,
          V = 5.28 - Math.floor(d / 3) * 0.3
        const length = Math.hypot(U - X, V - Y)
        const dx = ((V - Y) * 0.04) / length,
          dy = ((X - U) * 0.04) / length
        const p = [X - dx, Y - dy, 459.24],
          q = [X + dx, Y + dy, 459.24],
          r = [U + dx, V + dy, 459.24],
          s = [U - dx, V - dy, 459.24]
        tri(p, q, r, white)
        tri(p, r, s, white)
      }
    }
    for (let i = 0; i < 11; i++) condenser(3835, 399 + i * 4.05, b.h, 1.31)
    for (let i = 0; i < 13; i++) condenser(3836 + i * 3.1, 387.3, b.h, 1.31)
  }
  if (b.id === second) {
    // 800 Second. West return of the louvered glass corner.
    block(3946.6, 430.6, 4003.2, 455, 0, b.h, white, 5, 4, 4, white)
    for (const x of [3946.6, 4003.2]) {
      box(x, 10.5, 439, 0.5, 12.7, 16.8, white)
      box(x, 9.9, 438, 0.6, 10.4, 0.65, steel)
    }
    for (const z of [430.6, 455]) {
      for (let i = 0; i < 4; i++) box(3974.9, 4.2 * (i + 1), z, 57, 0.67, 0.76, white)
      for (let i = 0; i <= 6; i++) box(3957.7 + i * 7.5, 10.5, z, 0.46, 12.6, 0.74, white)
    }
    for (let i = 0; i < 14; i++) {
      box(3952, 4.4 + i * 0.88, 455.6, 11.9, 0.15, 0.86, silver)
      box(3946, 4.4 + i * 0.88, 451, 0.86, 0.15, 9.6, silver)
    }
    for (let i = 0; i < 5; i++) box(3953 + i * 10, 17.86, 437, 8, 2, 8.95, roof)
  }
  if (b.id === nine31) {
    // Nine31's three-level concrete podium, west pool and two light wells.
    block(3824.9, 286.6, 3878.9, 359.6, 0, 10, '#b1876b', 4, 3, 5, '#ded5c4')
    box(3828.7, 10.22, 344.5, 5.7, 0.16, 19.8, '#5bbdcb')
    for (const [x, z, X, Z, floors] of [
      [3826.5, 286.6, 3878.9, 305, 10],
      [3826.5, 305, 3840, 315, 10],
      [3858, 305, 3878.9, 315, 10],
      [3833.6, 315, 3878.9, 335, 10],
      [3833.6, 335, 3843, 342, 5],
      [3858, 335, 3878.9, 342, 5],
      [3833.6, 342, 3878.9, 359.6, 5],
    ]) {
      const y = 10 + 3.2 * floors
      block(x, z, X, Z, 10, y, '#eeeae0', 12, floors, 3.3, white)
      for (let i = 0; i < floors; i += 3)
        box((x + X) / 2, 10.2 + i * 3.2, (z + Z) / 2, X - x + 0.3, 0.44, Z - z + 0.3, steel)
    }
    for (const z of [292, 324, 352])
      for (let i = 0; i < 10; i++) condenser(3838 + i * 3.5, z, z > 340 ? 26 : 42)
  }
}
