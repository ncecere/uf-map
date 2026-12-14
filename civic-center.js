import { CylinderGeometry, Quaternion, Vector3 } from 'three'

const ivory = '#f4ead5',
  bronze = '#624a39',
  glass = '#344f58',
  teal = '#65aaa2'
const disk = new CylinderGeometry(1, 1, 1, 32)
const upright = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), Math.PI / 2)
const across = new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), Math.PI / 2)
export function civicWall(b, v, u, wall, face, box) {
  const { id, h, lv } = b
  const dx = u.x - v.x,
    dz = u.y - v.y,
    len = Math.hypot(dx, dz),
    angle = -Math.atan2(dz, dx)
  const x = (v.x + u.x) / 2,
    z = (v.y + u.y) / 2
  const part = (s, y, w, H, d, c) => box(v.x + (dx * s) / len, y, v.y + (dz * s) / len, w, H, d, c, angle)
  const band = (y, H, d, c) => part(len / 2, y, len + 0.04, H, d, c)
  const fins = (n, lo, hi, w, d, c) => {
    for (let j = 0; j <= n; j++) part((j * len) / n, (hi + lo) / 2, w, hi - lo, d, c)
  }
  const bays = Math.max(1, Math.round(len / 4))
  if (id === 1022615630) {
    face(0, 0, h, 1)
    return
  }
  if (id === 388813373) {
    // Screen panels shade the two upper floors. The first floor opens to SE 1st.
    face(5, 0, 5.5, bays)
    face(16, 5.5, h, Math.round(len / 3.1), 2)
    fins(Math.round(len / 7), 0, 5.5, 0.54, 0.72, ivory)
    fins(Math.round(len / 3.1), 5.5, h, 0.13, 0.47, ivory)
    band(5.5, 0.32, 0.62, ivory)
    band(h, 0.29, 0.57, ivory)
    return
  }
  if (id === 388814455) {
    if (z > 362) {
      face(0, 0, h, 1)
      for (let i = 3; i < len; i += 4.4) part(i, 6.5, 0.53, 1.45, 0.12, '#976d46')
    } else {
      face(len > 6 ? 12 : 0, 0, h, bays, 2)
      if (len > 8)
        for (let i = 0; i < bays; i++)
          part(((i + 0.5) * len) / bays, 3.47, (len / bays) * 0.73, 0.2, 1.32, '#308676')
    }
    band(h, 0.24, 0.85, teal)
    return
  }
  if (id === 388814456) {
    if (len < 8) face(0, 0, h, 1)
    else {
      face(0, 0, 1, 1)
      const n = Math.round(len / 2.45)
      for (let i = 0; i < 4; i++) {
        const y = 1 + i * 4
        face(5, y, y + 2.48, n)
        face(0, y + 2.48, y + 4, n)
        band(y, 0.24, 0.74, ivory)
      }
      face(0, 17, h, 1)
      fins(n, 1, h, 0.24, 0.91, '#d5c6ad')
    }
    band(h, 0.36, 0.65, ivory)
    return
  }
  if ([388813361, 388813364, 388813363].includes(id)) {
    const county = id === 388813363,
      old = id === 388813364
    const n = Math.max(1, Math.round(len / (old ? 3.3 : 5.7)))
    if (len < 6) face(0, 0, h, 1)
    else {
      face(county ? 1 : 0, 0, county ? 3.3 : 0.65, n)
      face(5, county ? 3.3 : 0.65, h - 1.32, n, county ? 2 : lv)
      face(0, h - 1.32, h, n)
      fins(n, 0, h, old ? 0.39 : 0.68, old ? 1.64 : 1.08, ivory)
      if (!old && !county) for (let i = 1; i < lv; i++) band(i * 4, 0.57, 0.65, ivory)
    }
    band(h, 0.33, 0.7, ivory)
    return
  }
  if (id === 395183335 || id === 388814472) {
    face(14, 0, 4.6, bays)
    face(2, 4.6, h, bays, lv - 1)
    band(4.6, 0.57, 0.91, ivory)
    band(h, 0.52, 1.05, ivory)
    if (len > 9) fins(Math.ceil(len / 12), 4.6, h, 0.6, 0.68, ivory)
    return
  }
  face(len > 5 ? 14 : 0, 0, h, bays)
  band(h - 0.3, 0.54, 0.54, ivory)
  if (id === 388813367 && (z < 396 || z > 456)) band(3.4, 0.26, 2.7, '#567156')
}

// Architecture that cannot be represented with a flat extrusion.
export function civicRoof(b, box, instance, tri, quad) {
  const { id, cx: x, cy: z, h } = b
  function hip(X, Z, w, d, y, rise, color) {
    const W = w / 2,
      D = d / 2,
      R = Math.max(0, W - D),
      S = Math.max(0, D - W)
    for (const s of [-1, 1]) {
      const a = [X - W, y, Z + s * D],
        c = [X + W, y, Z + s * D],
        p = [X + R, y + rise, Z + s * S],
        q = [X - R, y + rise, Z + s * S]
      if (R) quad(a, c, p, q, color)
      else tri(a, c, p, color)
      const l = [X + s * W, y, Z - D],
        m = [X + s * W, y, Z + D],
        n = [X + s * R, y + rise, Z + S],
        o = [X + s * R, y + rise, Z - S]
      if (S) quad(l, m, n, o, color)
      else tri(l, m, n, color)
    }
  }
  function solar(X, Z, w, d, y, tilt = 0) {
    const rotation = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), tilt)
    box(X, y, Z, w, 0.16, d, '#394b5e', rotation)
    for (let i = -w / 2; i <= w / 2; i += 2) box(X + i, y + 0.1, Z, 0.06, 0.045, d, '#869397', rotation)
    for (let i = -d / 2; i <= d / 2; i += 2)
      box(X, y + 0.1 - i * Math.sin(tilt), Z + i * Math.cos(tilt), w, 0.04, 0.06, '#869397')
  }
  function arch(X, Z, y, r, c) {
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 16,
        t = ((i + 1) * Math.PI) / 16
      tri(
        [X, y, Z],
        [X + r * Math.cos(a), y + r * Math.sin(a), Z],
        [X + r * Math.cos(t), y + r * Math.sin(t), Z],
        c,
      )
    }
  }
  if (id === 388814455) {
    // Three metal roof masses and a stepped octagonal lantern over the lobby.
    hip(5137, 354.5, 74.5, 18.3, h, 2.95, teal)
    hip(5142.5, 308, 49, 19, h, 3.25, teal)
    hip(5122.1, 326.3, 36.6, 48, h, 5.7, '#7dbcb3')
    const oct = (r, Y, i) => [
      5109.1 + r * Math.cos(((i + 0.5) * Math.PI) / 4),
      Y,
      305.1 + r * Math.sin(((i + 0.5) * Math.PI) / 4),
    ]
    for (let i = 0; i < 8; i++) {
      const ring = (r, y, R, Y, c) => quad(oct(r, y, i), oct(r, y, i + 1), oct(R, Y, i + 1), oct(R, Y, i), c)
      ring(11.6, 7.9, 11.6, 12.8, '#efd09f')
      ring(11.6, 12.8, 8.4, 14.6, '#399285')
      ring(8.4, 14.6, 8.4, 16.55, ivory)
      ring(8.1, 16.55, 8.1, 18.05, glass)
      ring(8.5, 18.05, 0.2, 20.9, '#82c5b6')
      box(...oct(8.1, 17.35, i), 0.44, 1.65, 0.44, ivory)
    }
    box(5109.1, 21.85, 305.1, 0.12, 2.4, 0.12, bronze)
    box(5098, 2.28, 305.3, 0.33, 4.55, 7.36, glass)
    box(5096.9, 4.63, 305.3, 2.53, 0.22, 7.9, teal)
    for (const Z of [301.7, 305.3, 308.9]) box(5095.8, 2.24, Z, 0.42, 4.52, 0.42, ivory)
    solar(5134.7, 358.3, 42, 6, 10.07, 0.312)
    solar(5121.4, 351.4, 27, 4, 10.35, -0.312)
    for (let i = 0; i < 5; i++)
      box(
        5139 + i * 1.22,
        0.65,
        363.56,
        0.95,
        1.3,
        0.82,
        ['#345877', '#8d989c', '#4c7774', '#ce9d38', '#a6514d'][i],
      )
  }
  if (id === 388813373) {
    box(x, h + 1, z, 45, 2, 44, '#e0dcca')
    box(x, h + 2.8, z, 17.5, 1.7, 30, '#b2b0a4')
    box(x, 4.13, 395.6, 17, 0.57, 4.7, '#d3cebe')
    box(x, 4.98, 396.47, 11, 1.06, 0.3, glass)
    for (const s of [-1, 1]) {
      box(x + s * 8, 2.1, 394.3, 0.46, 4.2, 0.46, ivory)
      box(x + s * 22, 2.5, 396.6, 19, 5, 1.25, '#cdcbbf')
    }
    for (let i = 0; i < 5; i++) box(x, 0.1 + i * 0.18, 391.8 + 0.45 * i, 14, 0.21, 0.5, ivory)
  }
  if (id === 388814456) {
    for (const [X, Z, w, d] of [
      [4990, 313, 16, 8],
      [4990, 341, 16, 7],
      [4973, 324, 8, 12],
      [4977, 336, 8, 9],
      [4980, 319, 6, 11],
    ])
      solar(X, Z, w, d, h + 0.39)
    box(4988.6, 9.6, 298.5, 2.4, 19.2, 2.5, '#e3d3ba')
    box(4988.6, 9.7, 297.2, 0.48, 18.4, 0.2, glass)
    box(5008.8, 9.2, 331.6, 0.43, 16.2, 6.3, glass)
    for (const Z of [328.45, 331.6, 334.75]) box(5009.1, 9.2, Z, 0.57, 18.4, 0.34, ivory)
    box(4985, 4.4, 365.5, 12, 0.43, 3.8, ivory)
  }
  if (id === 388813361) {
    box(x, h + 1.35, z - 1, 19, 2.7, 11, '#e6e6de')
    box(x, 4.35, 207.9, 16, 0.52, 3.4, ivory)
    for (let i = 0; i < 5; i++) box(x, 0.085 + 0.17 * i, 211.2 - 0.4 * i, 18, 0.18, 0.43, '#b7ab96')
  }
  if (id === 388814472) {
    hip(5080, 247.4, 15.5, 33.4, h, 2.7, '#808878')
    box(5080, 5.1, 264.2, 12.8, 10.2, 2.12, ivory)
    box(5080, 3.2, 265.31, 7.3, 5.38, 0.12, glass)
    arch(5080, 265.4, 5.88, 3.65, glass)
    for (let i = -3; i <= 3; i++) box(5080 + i, 4.79, 265.5, 0.086, 7.72 - Math.abs(i) * 0.45, 0.14, bronze)
    for (let i = 1; i <= 5; i++) box(5080, i * 1.33, 265.52, 7.22, 0.1, 0.12, bronze)
    for (let i = 0; i < 4; i++) box(5080, i * 0.16 + 0.08, 266.74 - 0.35 * i, 8.3, 0.17, 0.39, ivory)
    for (const s of [-1, 1]) box(5080 + 6.2 * s, 8.4, 264, 0.85, 16.8, 0.84, '#ad7654')
  }
  if (id === 1022615630) {
    box(x, 8.9, z, 4.04, 0.26, 4.04, bronze)
    for (const s of [-1, 1]) {
      for (const dx of [-0.77, 0.77]) {
        box(x + dx, 7.3, z + s * 1.82, 1.09, 2.07, 0.14, bronze)
        box(x + s * 1.86, 7.3, z + dx, 0.14, 2.07, 1.09, bronze)
      }
      box(x, 2.34, z + s * 1.82, 2.22, 4.68, 0.14, bronze)
      box(x + s * 1.86, 2.34, z, 0.14, 4.68, 2.22, bronze)
      instance(disk, x, 10.51, z + s * 1.84, 1.37, 0.23, 1.37, ivory, upright)
      instance(disk, x + s * 1.87, 10.51, z, 1.37, 0.23, 1.37, ivory, across)
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6,
          X = 1.13 * Math.cos(a),
          Y = 10.51 + 1.13 * Math.sin(a)
        box(x + X, Y, z + s * 1.98, 0.11, 0.14, 0.06, bronze)
        box(x + s * 2, Y, z + X, 0.06, 0.14, 0.11, bronze)
      }
      box(x, 10.97, z + s * 2, 0.09, 1, 0.08, bronze)
      box(x + 0.32, 10.51, z + s * 2, 0.7, 0.1, 0.08, bronze)
      box(x + s * 2, 10.97, z, 0.08, 1, 0.09, bronze)
      box(x + s * 2, 10.51, z + 0.32, 0.08, 0.1, 0.7, bronze)
    }
    hip(x, z, 4.25, 4.25, h, 2.2, '#59493d')
  }
}

// Paved tree pits are outside the grass-based canopy sampler. Keep the lawn,
// main gathering area and the two drive aisles clear.
export function civicGround(tree, box) {
  for (const [x, z, r] of [
    [4904, 322, 1],
    [4912, 314, 1.12],
    [4911, 332, 0.84],
    [4913, 343, 1.11],
    [4949, 313, 0.97],
    [4954, 331, 1.14],
    [4956, 349, 1.34],
    [4936, 350, 0.86],
    [4928, 362, 0.66],
    [4945, 362, 0.68],
    [4905, 299, 0.68],
    [4947, 296, 0.69],
    [4960, 324, 0.85],
    [4964, 369, 0.95],
    [4912, 392, 0.81],
    [4932, 398, 0.68],
    [4931, 430, 0.81],
    [4959, 391, 1.03],
    [4974, 393, 0.97],
    [5025, 307, 1],
    [5026, 329, 1.06],
    [5025, 353, 0.97],
    [5020, 371, 0.95],
    [4851, 296, 1.08],
    [4832, 296, 1.1],
    [4810, 304, 0.9],
    [4879, 347, 1.1],
    [4869, 373, 0.69],
    [4923, 209, 1.19],
    [4923, 222, 1.28],
    [4925, 236, 0.99],
    [4904, 232, 0.88],
    [4916, 265, 0.83],
    [4930, 268, 0.94],
    [4947, 265, 1.13],
    [4963, 265, 0.89],
    [4984, 265, 0.9],
    [5007, 267, 1.24],
    [4955, 219, 0.55],
    [4985, 224, 0.65],
    [4975, 244, 0.65],
    [4991, 216, 0.64],
    [4946, 225, 0.49],
    [4904, 183, 0.83],
    [4924, 184, 1.06],
    [4947, 161, 0.87],
    [4971, 137, 1.1],
    [4998, 190, 0.84],
    [5053, 294, 1.14],
    [5066, 301, 0.83],
    [5086, 303, 1.1],
    [5102, 289, 1.02],
    [5139, 291, 1],
    [5050, 318, 0.86],
    [5050, 336, 0.82],
    [5049, 357, 1],
    [5073, 331, 0.57],
    [5089, 346, 0.94],
    [5151, 332, 1.04],
    [5170, 332, 1.23],
    [5174, 305, 0.9],
    [5051, 404, 0.8],
    [5052, 441, 0.89],
    [5081, 417, 1],
    [5081, 437, 0.97],
    [5184, 402, 0.72],
    [5183, 444, 0.84],
    [5092, 270, 0.97],
    [5062, 271, 0.72],
    [5116, 267, 1.16],
    [5129, 219, 1.03],
  ])
    tree(x, z, r)
  function ring(x, z, r, start, end, n) {
    const step = (end - start) / n
    for (let i = 0; i < n; i++) {
      const a = start + (i + 0.5) * step
      const X = x + r * Math.sin(a),
        Z = z + r * Math.cos(a)
      box(X, 0.29, Z, step * r * 1.02, 0.57, 0.83, '#c09c82', a)
      box(X, 0.61, Z, step * r, 0.09, 0.91, ivory, a)
    }
  }
  ring(4954.3, 253.2, 7.6, -0.8, 0.94, 12)
  ring(4954.3, 253.2, 7.6, 2.4, 3.93, 10)
  ring(4930, 253.1, 4.8, 0.32, 5.89, 22)
  ring(4962, 226.8, 10.1, 4.01, 5.35, 12)
  for (const s of [-1, 1]) ring(4930.4, 325, 20.6, s * 1.18 - 0.33, s * 1.18 + 0.33, 7)
  box(4958, 5.5, 226, 0.17, 11, 0.17, '#aeafb0')
  box(4990, 0.52, 247, 4.3, 1.04, 4.3, '#b5a68c')
  box(4990, 1.64, 247, 1.67, 1.21, 1.67, '#635548')
  for (let i = 0; i < 6; i++)
    box(
      4997,
      0.06,
      242 + i * 0.64,
      1.35,
      0.08,
      0.65,
      ['#c6534b', '#dc8b42', '#efc750', '#68a060', '#4d8eb1', '#865980'][i],
    )
  for (let i = 0; i < 7; i++) box(4943, 0.43, 208 + i * 1.86, 0.33, 0.86, 0.33, '#b4aca1')
  // Brick patio and metal canopy at the south-west corner of Bo Diddley.
  box(4907.6, 3.87, 362, 6.89, 0.39, 14.95, '#b77655')
  for (let i = 0; i < 4; i++) box(4904.4, 1.88, 355 + i * 4.65, 0.37, 3.76, 0.37, '#ab5336')
}
