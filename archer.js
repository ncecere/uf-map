// SW Archer at SW 34th. Footprints are OSM ways. Paving, parking rows
// and roof lines follow the aerial. Heights are estimates from street views.
const shell = 962667835,
  mart = 962667834,
  wash = 962667836,
  tires = 1014636227,
  bank = 962125945,
  driveUp = 962125946

const sites = {
  [shell]: ['Shell', '3330 SW Archer Rd', 5.55],
  [mart]: ['Food Mart', '3330 SW Archer Rd', 3.35],
  [wash]: ['Car Wash', '3330 SW Archer Rd', 4.1],
  [tires]: ['Tires Plus', '2605 SW 34th St', 5.55],
  [bank]: ['PNC Bank', '2814 SW 34th St', 8.45],
  [driveUp]: [undefined, '2814 SW 34th St', 4.25],
}
export function prepareArcher(city, area) {
  for (const b of city.buildings) {
    const site = sites[b.id]
    if (site) {
      const [n, address, h] = site
      Object.assign(b, { form: 'archer', n, address, h, lv: b.id === bank ? 2 : 1, rs: 'flat' })
      if (b.id === mart) {
        // The booth projects west of the canopy toward SW 34th.
        b.p[0] = [215.5, 2964.1, 229.3, 2964.1, 229.3, 2969, 215.5, 2969]
        Object.assign(b, { cx: 222.4, cy: 2966.55, a: Math.round(area(b.p[0])) })
      }
    }
    if (b.id === 962667833)
      Object.assign(b, { n: 'Discount Tire', address: '3003 SW 34th St', form: 'works', h: 5.8, lv: 1 })
    if (b.id === 503478005)
      Object.assign(b, { n: 'Mattress Firm', address: '3333 SW Archer Rd', form: 'shop', h: 5.2 })
    if (b.id === 439402625) Object.assign(b, { lv: 1, h: 6.2, wall: '#e6c5a5', roof: '#c0bcb4' })
    // Two-storey residential courts north of the corner.
    if (
      (b.id >= 1014636233 && b.id <= 1014636235) ||
      (b.id >= 1051936618 && b.id <= 1051936620) ||
      [1014636223, 1014636224, 1014636225, 1014636228, 1020008404, 1023675264].includes(b.id)
    )
      Object.assign(b, {
        form: 'apartments',
        lv: 2,
        h: 6.25,
        rs: 'hipped',
        wall: '#f0e6ce',
        roof: b.id === 1051936619 ? '#e0d6c0' : '#827d6e',
      })
    if (b.id >= 1058307455 && b.id <= 1058307463)
      Object.assign(b, { form: 'apartments', lv: 2, h: 6.4, rs: 'hipped', wall: '#e6d6c3', roof: '#866a59' })
  }
  const pad = (k, p) => city.areas.push({ k, p: [p], a: Math.round(area(p)) })
  pad('parking', [206, 2947, 263, 2947, 270, 2963, 236, 2988, 206, 2987])
  pad('paving', [216, 2963, 249, 2956, 263, 2956, 260, 2969, 239, 2984, 216, 2980])
  pad('grass', [207, 2988, 232, 2988, 234, 2990, 221, 2999, 214, 2998, 208, 2994])
  pad('parking', [216, 2880, 254, 2880, 254, 2929, 245, 2935, 218, 2932])
  pad('paving', [228, 2882, 247, 2882, 247, 2930, 228, 2930])
  pad('parking', [264, 2897, 316, 2875, 340, 2909, 274, 2952, 265, 2926])
  pad(
    'parking',
    [73, 2910, 128, 2905, 130, 2923, 116, 2937, 118, 2942, 153, 2976, 132, 2979, 105, 2958, 75, 2928],
  )
  pad('garden', [79, 2929, 106, 2928, 112, 2931, 95, 2938, 84, 2937])
  pad('grass', [140, 2902, 166, 2902, 168, 2969, 150, 2971, 143, 2963, 163, 2943, 133, 2915])
  pad(
    'parking',
    [45, 3053, 72, 3031, 86, 3019, 118, 2993, 153, 2993, 169, 3009, 167, 3037, 97, 3099, 86, 3099],
  )
  pad('paving', [86, 3021, 111, 3000, 145, 3040, 119, 3062])
  pad('parking', [212, 3098, 212, 3070, 220, 3052, 266, 3018, 271, 3034, 230, 3099])
  pad('parking', [276, 3074, 323, 3024, 353, 3047, 368, 3074, 330, 3099, 306, 3099])
  pad('parking', [377, 2778, 411, 2778, 420, 2849, 383, 2872])
  pad('parking', [433, 2782, 462, 2763, 501, 2825, 451, 2850])
  pad('parking', [494, 2791, 557, 2760, 567, 2795, 510, 2823])
  pad('paving', [239, 2750, 251, 2755, 247, 2765, 235, 2759])
  pad('pool', [241, 2753, 246, 2755, 243, 2761.3, 238, 2759.3])
  pad('pool', [538, 2728, 544, 2725, 549, 2737, 543, 2740])
  pad(
    'wood',
    [
      205, 2470, 589, 2470, 588, 2635, 620, 2649, 619, 2671, 461, 2675, 401, 2688, 391, 2748, 367, 2735, 341,
      2698, 289, 2681, 205, 2676,
    ],
  )
  for (const r of city.roads) {
    const [x, z] = r.p
    if (x >= 0 && x < 340 && z >= 2880 && z <= 3100 && (r.k === 'aisle' || r.k === 'service')) r.lot = true
  }
}

const white = '#f5f4ed',
  red = '#d32b29',
  yellow = '#ffbf12',
  gray = '#536373',
  glass = '#33516a'
export function archer(b, box, tri) {
  // A common origin keeps the drive-up canopy aligned with the bank.
  function frame(x, z, angle) {
    const c = Math.cos(angle),
      s = Math.sin(angle)
    const point = (u, y, v) => [x + u * c + v * s, y, z - u * s + v * c]
    const block = (u, y, v, w, h, d, color) => box(...point(u, y, v), w, h, d, color, angle)
    return { point, block }
  }
  function row(x, z, n, dx, dz) {
    const a = -Math.atan2(dz, dx)
    for (let i = 0; i <= n; i++) {
      const X = x + dx * i,
        Z = z + dz * i
      box(X, 0.055, Z, 0.13, 0.07, 4.9, white, a)
      if (i === n || (i * 7 + n) % 5 > 1) continue
      const paint = [white, '#aa493a', '#4a617d', '#859093', '#353f47'][(i + n) % 5]
      box(X + dx / 2, 0.57, Z + dz / 2, 1.87, 0.98, 4.42, paint, a)
      box(X + dx / 2, 1.13, Z + dz / 2, 1.72, 0.58, 2.83, glass, a)
      box(X + dx / 2, 1.47, Z + dz / 2, 1.6, 0.14, 2.07, paint, a)
    }
  }
  if (b.id === shell) {
    // Raised ribs and exposed red framing on the metal canopy.
    const { block } = frame(226.8, 2966.7, 0.015)
    block(0, 5.15, 0, 12.6, 0.78, 27.7, white)
    block(0, 5.11, 0, 12.65, 0.44, 27.75, yellow)
    block(0, 4.89, 0, 12.7, 0.14, 27.8, red)
    block(0, 5.55, 0, 12.17, 0.06, 27.2, '#bfc6c4')
    for (const u of [-5.85, -3, 0, 3, 5.85]) block(u, 5.69, 0, 0.15, 0.22, 27.1, '#894234')
    for (const v of [-13, -9, 0, 9, 13]) block(0, 5.82, v, 12.2, 0.22, 0.23, '#913c31')
    for (const u of [-3.1, 3.1])
      for (const v of [-9.7, 9.7]) {
        block(u, 0.14, v, 2.5, 0.28, 4.6, yellow)
        block(u, 2.45, v - Math.sign(v), 0.35, 4.9, 0.37, white)
        block(u, 1.27, v, 1.47, 2.03, 0.64, white)
        block(u, 0.61, v, 1.51, 0.72, 0.71, yellow)
        block(u, 1.67, v, 1.14, 0.71, 0.69, gray)
        block(u, 2.44, v, 1.61, 0.37, 0.77, red)
        block(u, 2.67, v, 1.65, 0.14, 0.8, yellow)
      }
    // The freestanding sign sits inside the grass triangle.
    const sign = frame(218, 2994, 0.48)
    for (const u of [-1.35, 1.35]) sign.block(u, 2.83, 0, 0.19, 5.66, 0.19, gray)
    sign.block(0, 5.87, 0, 3.3, 4.9, 0.45, white)
    for (const y of [3.8, 4.5, 5.2]) sign.block(0, y, 0, 2.82, 0.32, 0.5, red)
    for (const side of [-1, 1])
      for (let i = 0; i < 8; i++) {
        const fan = (t) => sign.point(Math.sin(t) * 1.22, 6.37 + Math.cos(t) * 1.52, side * 0.24)
        tri(
          sign.point(0, 5.98, side * 0.24),
          fan((i - 4) * 0.39),
          fan((i - 3) * 0.39),
          i % 2 ? yellow : '#ff9911',
        )
      }
  }
  if (b.id === mart || b.id === wash) {
    const booth = b.id === mart,
      w = booth ? 13.8 : 9.6,
      d = booth ? 4.9 : 5.4
    const { block } = frame(b.cx, b.cy, 0)
    block(0, b.h / 2, 0, w, b.h, d, white)
    block(0, 0.39, 0, w + 0.06, 0.78, d + 0.06, gray)
    block(0, 3.12, 0, w + 0.7, 0.51, d + 0.7, yellow)
    block(0, 2.81, 0, w + 0.72, 0.15, d + 0.72, red)
    block(0, b.h + 0.07, 0, w + 0.08, 0.16, d + 0.08, gray)
    if (booth) {
      for (let i = 0; i < 6; i++) block(0.44 + 1.1 * i, 1.78, 0, 1.01, 1.43, d + 0.12, glass)
      block(6.94, 1.69, 0, 0.1, 1.58, 4.5, glass)
      block(-4.57, 3.84, 0, 2.52, 0.61, 2.1, '#b2bbc0')
    } else {
      for (const u of [-3, 0, 3]) block(u, 1.21, 2.73, 1.1, 2.42, 0.09, gray)
      block(0, 1.75, 0, w + 0.17, 3.5, 3.6, glass)
    }
  }
  if (b.id === tires) {
    // West service bays run north from the brick showroom. A red metal
    // fascia conceals the shallow hip except from above.
    const { block, point } = frame(239.5, 2905.95, 0.015)
    block(0, 2.3, 0, 15.1, 4.6, 46.9, '#e6e1d2')
    block(0, 2.31, 18.6, 15.2, 4.62, 9.8, '#b49a7d')
    for (let i = 0; i < 9; i++) {
      const v = -21.1 + 4 * i
      block(-7.58, 1.82, v, 0.12, 3.64, 3.3, '#243339')
      block(-7.66, 3.24, v, 0.12, 0.77, 3.26, '#708593')
      block(-7.68, 0.55, v + 1.83, 0.18, 1.1, 0.23, '#bbaa8d')
    }
    for (let i = 0; i < 4; i++) {
      block(-5.47 + i * 3.65, 1.91, 23.54, 3.08, 2.95, 0.12, glass)
      block(-5.47 + i * 3.65, 1.91, 23.63, 0.1, 3, 0.08, '#953933')
    }
    for (const v of [15.7, 18.6, 21.5]) block(-7.64, 1.81, v, 0.13, 3.05, 2.48, glass)
    block(0, 4.99, 0, 16.02, 1.12, 47.4, '#bb3f2d')
    block(0, 4.68, 18.6, 16.14, 0.61, 10.25, '#bf4534')
    block(-8.13, 4.94, 18.6, 0.27, 1.66, 8.8, '#30343a')
    block(-8.28, 4.94, 18.6, 0.08, 1.44, 6.3, yellow)
    for (let i = 0; i < 38; i++) block(-8.03, 4.99, -23.1 + i * 1.25, 0.08, 1.15, 0.08, '#92332a')
    for (const side of [-1, 1]) {
      const a = point(8 * side, 5.55, -23.7),
        c = point(8 * side, 5.55, 23.7)
      const p = point(0, 7.08, -15.7),
        q = point(0, 7.08, 15.7)
      tri(a, c, p, '#d56447', 10)
      tri(c, p, q, '#d56447', 10)
      tri(point(-8, 5.55, 23.7 * side), point(8, 5.55, 23.7 * side), side < 0 ? p : q, '#c95239', 10)
    }
    row(220.3, 2890, 5, 0, 2.86)
    row(250.3, 2887, 4, 0, 2.81)
  }
  if (b.id === bank || b.id === driveUp) {
    const { block, point } = frame(139, 2940.6, -0.761)
    const cream = '#f2e5ce'
    if (b.id === driveUp) {
      block(7.35, 3.86, 23.95, 12.56, 0.78, 15.6, cream)
      block(7.35, 4.29, 23.95, 12.7, 0.09, 15.75, white)
      for (const v of [19.85, 23.58, 27.31, 31.04]) {
        block(7.35, 0.13, v, 11.9, 0.26, 0.82, '#c3bcab')
        block(7.35, 0.93, v, 1.07, 1.46, 0.63, gray)
        for (const u of [2, 12.65]) block(u, 1.89, v, 0.38, 3.78, 0.38, cream)
      }
      return
    }
    // Recessed curtain walls inside the two-storey colonnade.
    const face = (u, v, U, V, n) => {
      const a = point(u, 0, v),
        c = point(U, 0, V),
        p = point(U, 6.6, V),
        q = point(u, 6.6, v)
      tri(a, c, p, gray, 5, [
        [0, 2],
        [n, 2],
        [n, 0],
      ])
      tri(a, p, q, gray, 5, [
        [0, 2],
        [n, 0],
        [0, 0],
      ])
    }
    for (const side of [-1, 1]) {
      face(-15, 12.7 * side, 15, 12.7 * side, 8)
      face(15 * side, -12.7, 15 * side, 12.7, 7)
      for (let i = -3; i <= 3; i++) {
        for (const [u, v] of [
          [i * 4.7, 15.37 * side],
          [17.48 * side, i * 4.1],
        ]) {
          block(u, 3.37, v, 0.44, 6.74, 0.44, cream)
          block(u, 6.35, v, 0.82, 0.68, 0.82, cream)
          block(u, 6.6, v, 1.26, 0.32, 1.26, cream)
        }
      }
    }
    // Stepped corners of the parapet, and inset asphalt roof.
    for (const [w, d, y] of [
      [37.45, 27, 7.5],
      [31.85, 32.2, 7.52],
    ]) {
      block(0, y, 0, w, 1.9, d, cream)
      block(0, y - 0.71, 0, w + 0.1, 0.36, d + 0.1, white)
      block(0, y + 0.98, 0, w - 0.88, 0.12, d - 0.88, '#999286')
    }
    for (const u of [-8, 6]) {
      block(u, 9.02, 1, 2.9, 1.04, 2.6, '#cccac0')
      block(u, 9.58, 1, 2.1, 0.12, 1.76, gray)
    }
    block(18.85, 7.5, 0, 0.26, 1.23, 6.21, '#234571')
    block(19, 7.5, 2.41, 0.12, 0.95, 0.95, '#ef8a2b')
    row(81, 2912.1, 6, 2.81, -0.16)
    row(101.5, 2911, 5, 2.81, -0.16)
    row(83.2, 2925.3, 6, 2.83, -0.16)
    row(102, 2924.3, 5, 2.83, -0.16)
  }
}
