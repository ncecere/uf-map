import { gameDay } from './gameday'
import { banks } from './monuments'
import { dusk } from './materials'
import * as T from 'three'
export function landmarks(scene, box, quad, instance, claim, gators) {
  const cream = '#fff1d4',
    blue = '#0021A5',
    orange = '#FA4616'
  // Roof vaults, with raised seams and closed brick end walls.
  function vault(id, cx, cz, w, d, base, rise, paint) {
    claim(id)
    const edge = (t, s) => [cx + w * t, base + rise * (1 - t * t), cz + s * d]
    for (let j = -16; j < 16; j++) {
      const t = j / 16,
        u = t + 1 / 16
      quad(edge(t, -1), edge(t, 1), edge(u, 1), edge(u, -1), j % 2 ? paint : '#e6eced')
      const [X, Y] = edge(t, 1)
      box(X, Y, cz, 0.18, 0.24, 2 * d, '#b1c1c3')
      for (const side of [-1, 1])
        quad(
          [X, base, cz + side * d],
          edge(t, side),
          edge(u, side),
          [cx + w * u, base, cz + side * d],
          '#b46548',
        )
    }
  }
  vault(2, 2634.4, 551, 26, 25, 10, 8, '#ccd7d7')
  vault(139, 2117.3, 432, 29, 64, 13, 5, '#f6f7f1')
  // Folded metal rainscreen panels with a stair-stepped glass cutout.
  claim(1733)
  for (const [start, end, z, side] of [
    [2535, 2600, 1174.65, 1],
    [2601, 2632, 1179.2, 1],
    [2532, 2590, 1135.3, -1],
    [2591, 2612, 1138.45, -1],
    [2612, 2634, 1135.6, -1],
  ]) {
    const n = Math.round((end - start) / 3.75)
    for (let i = 0; i < n; i++)
      for (let j = 0; j < 6; j++) {
        const x = start + ((end - start) * i) / n,
          X = start + ((end - start) * (i + 1)) / n - 0.09,
          y = 4.6 + 4 * j
        if (Math.abs(x - 2598 + j * 5) < 10) continue
        const A = [x, y, z],
          B = [X, y, z],
          C = [X, y + 3.91, z],
          D = [x, y + 3.91, z],
          P = [x + (X - x) * 0.62, y + 1.2, z + side * 0.91]
        quad(A, B, P, P, '#81929e')
        quad(B, C, P, P, '#bac5cf')
        quad(C, D, P, P, '#f3f4f0')
      }
  }
  for (const [x, start, end, side] of [
    [2535.1, 1145, 1174, -1],
    [2632.85, 1147, 1179, 1],
    [2638.8, 1139, 1147, 1],
  ]) {
    for (let z = start; z < end - 3; z += 3.6)
      for (let j = 0; j < 6; j++) {
        const y = 4.6 + j * 4,
          P = [x + side * 0.91, y + 1.2, z + 2]
        if (j < 2 && z < 1154) continue
        quad([x, y, z], [x, y, z + 3.5], P, P, '#81929e')
        quad([x, y, z + 3.5], [x, y + 3.91, z + 3.5], P, P, '#bac5cf')
        quad([x, y + 3.91, z + 3.5], [x, y + 3.91, z], P, P, '#f3f4f0')
      }
  }
  box(2552, 30, 1155, 29, 2, 24, '#ececec')
  for (let j = 0; j < 6; j++)
    for (let i = 0; i < 12; i++) box(2575 + i * 4.3, 29.65, 1143 + j * 4.8, 4, 0.35, 4.35, '#345773')
  claim(1)
  // Stepped polygonal roof and clerestory around the arena.
  for (const [top, bottom, y, h, c] of [
    [52, 73, 13, 10, '#e6eced'],
    [51, 52, 19, 3, '#7893a2'],
    [36, 53, 24, 8, '#dce1df'],
    [20, 36, 29, 2, '#e5e8e3'],
  ]) {
    instance(new T.CylinderGeometry(top, bottom, h, 12), 2263.5, y, 561, 1, 1, 1, c, Math.PI / 12)
  }
  for (let i = 0; i < 12; i++) {
    const a = ((i + 0.5) * Math.PI) / 6
    for (const [radius, height, run, rise] of [
      [44.5, 24, 17, 8],
      [28, 29, 16, 2],
    ]) {
      const q = new T.Quaternion().setFromEuler(new T.Euler(0, -a, -Math.atan2(rise, run), 'YXZ'))
      box(
        2263.5 + radius * Math.cos(a),
        height + 0.1,
        561 + radius * Math.sin(a),
        Math.hypot(run, rise),
        0.32,
        0.45,
        '#a7b5bd',
        q,
      )
    }
    for (let j = 0; j < 14; j++)
      box(
        2263.5 + (52 + j * 1.8) * Math.cos(a),
        18 - j * 0.83,
        561 + (52 + j * 1.8) * Math.sin(a),
        2.3,
        1.5,
        1.5,
        cream,
        -a,
      )
  }
  claim(110)
  // The auditorium nave, transept, gables and central spire.
  function gable(x, z, w, d, y, rise) {
    for (const sign of [-1, 1]) {
      quad(
        [x + sign * w, y, z - d],
        [x, y + rise, z - d],
        [x, y + rise, z + d],
        [x + sign * w, y, z + d],
        '#c65136',
      )
      quad(
        [x - w, y, z + sign * d],
        [x + w, y, z + sign * d],
        [x, y + rise, z + sign * d],
        [x, y + rise, z + sign * d],
        '#a95036',
      )
    }
  }
  gable(3055.5, 607, 8.5, 38, 13, 10)
  for (const dz of [578, 623]) {
    for (const sign of [-1, 1]) {
      quad(
        [3040, 13, dz + sign * 9],
        [3040, 23, dz],
        [3071, 23, dz],
        [3071, 13, dz + sign * 9],
        '#d46040',
      )
      const x = 3055.5 + sign * 15.5
      quad([x, 13, dz - 9], [x, 13, dz + 9], [x, 23, dz], [x, 23, dz], '#ac5038')
      for (let i = -2; i <= 2; i++) box(x, 12, dz + i * 1.4, 1, 9 - Math.abs(i), 1, '#425166')
    }
  }
  instance(new T.ConeGeometry(2.3, 12, 8), 3055.5, 29, 623, 1, 1, 1, '#585b62')
  for (const dx of [-1, 1])
    for (const dz of [-1, 1]) {
      box(3016.6 + dx * 4.4, 23, 628.7 + dz * 4.4, 1.3, 46, 1.3, '#a34f3c')
      box(3016.6 + dx * 4.4, 45, 628.7 + dz * 4.4, 1.6, 5.8, 1.6, cream)
    }
  for (const y of [35, 36, 44.5, 46]) box(3016.6, y, 628.7, 10, 0.7, 10, cream)
  // Paired openings cut through all four walls of the bell chamber.
  claim(66)
  const TX = 3016.6,
    TZ = 628.7
  box(TX, 1, TZ, 10, 2, 10, '#eacfb0')
  box(TX, 45.6, TZ, 9.2, 2.1, 9.2, '#cebba4')
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2
    function local(u, y, v, w, h, d, c) {
      box(
        TX + Math.cos(a) * u + Math.sin(a) * v,
        y,
        TZ - Math.sin(a) * u + Math.cos(a) * v,
        w,
        h,
        d,
        c,
        a,
      )
    }
    for (const k of [-1, 1]) {
      local(k * 3.64, 40, 4, 1.6, 9, 1.3, '#ac5743')
      local(k * 3.64, 44.1, 4, 1.72, 2, 1.45, cream)
      local(k * 3.24, 18, 4.64, 0.31, 34, 0.25, '#903f33')
      local(k * 3.24, 44.2, 4.7, 0.34, 3.8, 0.48, cream)
    }
    local(0, 40, 4, 0.48, 8.7, 1.15, cream)
    for (let j = 0; j < 5; j++) {
      local(0, 44.5 - j * 0.18, 4, 0.5 + (5 - j) * 0.44, 0.22, 1.24, cream)
      for (const k of [-1, 1]) local(k * 2.8, 44.5 - j * 0.18, 4, (5 - j) * 0.41, 0.22, 1.24, cream)
      local(0, 37 + j * 0.27, 4, 5.5, 0.13, 1.1, '#bfa78e')
    }
    for (let j = 0; j < 3; j++) local(0, 10 + j * 8, 4.72, 0.52, 2.5, 0.12, '#542f29')
    local(0, 2.55, 4.8, 2.5, 5.1, 0.43, cream)
    local(0, 2.2, 5, 1.9, 4.4, 0.23, '#473732')
    local(0, 2.2, 5.15, 0.07, 4.4, 0.08, '#c79558')
    for (let j = -2; j <= 2; j++) local(j * 1.6, 46.75, 4.2, 0.83, 1.42, 1.05, cream)
  }
  const bell = new T.CylinderGeometry(0.38, 0.85, 1.35, 12)
  for (const side of [-1, 1])
    for (let j = 0; j < 3; j++) instance(bell, TX + side * 1.55, 39 + j * 1.9, TZ, 1, 1, 1, '#ac8148')
  // Glass addition and recessed hotel tower at Reitz Union.
  claim(677)
  box(2581, 23, 888.5, 44, 16, 31, '#b6634b')
  for (let j = 0; j < 4; j++) {
    box(2581, 17 + j * 4, 888.5, 44.2, 2.3, 31.2, '#48708b')
    box(2581, 18.4 + j * 4, 888.5, 44.6, 0.41, 31.6, cream)
  }
  for (let i = 0; i <= 11; i++) box(2559 + i * 4, 23, 888.5, 0.46, 16, 31.6, cream)
  box(2581, 31, 888.5, 45, 0.62, 32, cream)
  box(2581, 32.6, 888.5, 30, 3, 19, '#b9baba')
  box(2630, 16.2, 892, 42, 2.4, 33, '#e4e6e5')
  box(2643, 9.5, 915, 29, 11, 1.5, '#447995')
  for (let i = 0; i < 12; i++) box(2629 + i * 2.5, 9.5, 916, 0.22, 11, 0.38, '#c1d3db')
  for (const y of [4, 15]) box(2643, y, 915, 30, 0.65, 3, cream)
  for (const x of [2630, 2638, 2646, 2654]) box(x, 2, 915, 0.75, 4, 0.75, cream)
  box(2640, 10, 916, 7, 14, 2, '#635650')
  box(2640, 10, 917, 5.7, 12.6, 0.16, '#2d5776')
  claim(133)
  // Shands' interconnected wings on the diagonal street grid.
  function wing(X, Z, w, d, top, a) {
    box(X, (21 + top) / 2, Z, w, top - 21, d, '#e8d6bd', a)
    for (let h = 23; h < top; h += 4) box(X, h, Z, w + 0.4, 1.9, d + 0.4, '#627c8d', a)
    box(X, top, Z, w + 1, 1, d + 1, '#f9f5ef', a)
  }
  wing(3025, 1578, 149, 20, 42, 0.434)
  wing(3057, 1592, 32, 63, 42, 0.434)
  wing(2950, 1534, 108, 14, 34, 0.434)
  wing(2850, 1507, 86, 46, 37, 0.434)
  wing(2830, 1634, 37, 87, 35, 0.434)
  claim('field')
  // Florida Field runs north-south. The press box is on the west sideline.
  const x = 2503,
    z = 505
  const canvas = document.createElement('canvas')
  canvas.width = 600
  canvas.height = 1200
  const g = canvas.getContext('2d')
  for (let i = 0; i < 24; i++) {
    g.fillStyle = i % 2 ? '#459944' : '#51a94c'
    g.fillRect(0, i * 50, 600, 50)
  }
  g.fillStyle = blue
  g.fillRect(33, 0, 534, 100)
  g.fillRect(33, 1100, 534, 100)
  g.fillStyle = 'white'
  for (let i = 0; i <= 100; i++) {
    for (const j of [34, 232, 350, 546]) g.fillRect(j, 100 + i * 10, 18, 2)
    if (i % 5 === 0) g.fillRect(33, 100 + i * 10, 534, 3)
  }
  g.strokeStyle = 'white'
  g.lineWidth = 6
  g.strokeRect(33, 3, 534, 1194)
  g.textAlign = 'center'
  g.font = '700 26px "IBM Plex Sans"'
  for (let j = 1; j <= 9; j++)
    for (const side of [-1, 1]) {
      g.save()
      g.translate(300 + side * 177, 100 + j * 100)
      g.rotate((-side * Math.PI) / 2)
      g.fillText(String(10 * Math.min(j, 10 - j)), 0, 9)
      g.restore()
    }
  g.font = '900 76px Anybody'
  g.fillStyle = orange
  g.fillText('GATORS', 300, 78)
  g.translate(300, 600)
  g.rotate(Math.PI)
  g.fillText('FLORIDA', 0, -522)
  g.rotate(-Math.PI / 2)
  g.drawImage(gators, -108, -108, 216, 216)
  const texture = new T.CanvasTexture(canvas)
  texture.colorSpace = T.SRGBColorSpace
  texture.anisotropy = 8
  const field = new T.Mesh(new T.PlaneGeometry(54.86, 109.73), new T.MeshBasicMaterial({ map: texture }))
  field.position.set(x, 1, z)
  field.rotation.x = -Math.PI / 2
  field.onBeforeRender = () => field.material.color.setScalar(1 - dusk.value * 0.66)
  scene.add(field)
  for (const side of [-1, 1]) {
    const Z = z + side * 55
    box(x, 1.95, Z + side * 1.4, 0.24, 3.9, 0.24, '#ffb628')
    box(x, 3.9, Z, 5.8, 0.17, 0.2, '#ffcd21')
    box(x, 3.9, Z + side * 0.7, 0.24, 0.24, 1.6, '#ffcd21')
    for (const k of [-1, 1]) box(x + k * 2.82, 7.6, Z, 0.17, 7.5, 0.17, '#ffce28')
  }
  for (const [X, base, Z] of banks) {
    const angle = X < x ? Math.PI / 2 : -Math.PI / 2
    for (const k of [-1, 1]) box(X, base + 3, Z + k * 4, 0.45, 6, 0.45, '#728290')
    box(X, base + 7, Z, 13, 4, 0.65, '#38485f', angle)
    for (let i = -5; i <= 5; i++)
      for (let j = -1; j <= 1; j++)
        box(
          X + i * 1.1 * Math.cos(angle) + 0.49 * Math.sin(angle),
          base + 7 + j * 1.14,
          Z - i * 1.1 * Math.sin(angle) + 0.49 * Math.cos(angle),
          0.91,
          0.93,
          0.35,
          '#fffbea',
          angle,
        )
  }
  // Each bay spans two surveyed plan edges. Offsets in metres from midfield.
  const pt = ([a, b], h) => [x + a, h, z + b]
  const seats = []
  function section(inner, outer, low, high, rows = 24, rightHeight = high) {
    const point = (u, t) =>
      pt(
        [0, 1].map((i) => {
          const a = inner[0][i] * (1 - u) + inner[1][i] * u
          const b = outer[0][i] * (1 - u) + outer[1][i] * u
          return a + (b - a) * t
        }),
        low + t * (high + u * (rightHeight - high) - low),
      )
    const [a, b] = outer
    const width = Math.hypot(b[0] - a[0], b[1] - a[1]),
      bays = Math.max(1, Math.round(width / 13))
    const angle = -Math.atan2(b[1] - a[1], b[0] - a[0])
    for (let j = 0; j < rows; j++) {
      const t = j / rows,
        u = (j + 1) / rows
      quad(
        point(0, t),
        point(1, t),
        [point(1, u)[0], point(1, t)[1], point(1, u)[2]],
        [point(0, u)[0], point(0, t)[1], point(0, u)[2]],
        j === rows - 1 ? orange : j % 2 ? '#c5c5c4' : '#dfdedb',
      )
      for (let i = 0.5; i < width / 0.81; i++) {
        const v = (i * 0.81) / width
        if (v >= 1 || Math.abs(((v * bays) % 1) - 0.5) < 0.06 || Math.sin(i * 77 + j * 45) > 0.95)
          continue
        const seat = point(v, (t + u) / 2)
        seat[1] = point(v, t)[1]
        seats.push(seat)
      }
      const left = point(0, u),
        right = point(1, u)
      quad(
        [left[0], point(0, t)[1], left[2]],
        [right[0], point(1, t)[1], right[2]],
        right,
        left,
        j === rows - 1 ? orange : '#a8a8ac',
      )
    }
    for (let j = 0; j < bays; j++) {
      const u = (j + 0.5) / bays
      const aisle = (v, t) => {
        const p = point(v, t)
        p[1] += 0.22
        return p
      }
      quad(
        aisle(u - 0.045 / bays, 0),
        aisle(u + 0.045 / bays, 0),
        aisle(u + 0.045 / bays, 1),
        aisle(u - 0.045 / bays, 1),
        '#999faa',
      )
      for (const t of [0.34, 0.74]) {
        const [X, Y, Z] = point(u, t)
        box(X, Y + 0.55, Z, 2.4, 1.6, 2, orange, angle)
        box(X, Y + 1.45, Z, 2.25, 0.28, 1.7, '#424255', angle)
      }
    }
    quad(pt(a, 0), pt(b, 0), pt(b, rightHeight), pt(a, high), '#af6047')
    for (const i of [0, 1]) quad(pt(inner[i], 0), point(i, 0), point(i, 1), pt(outer[i], 0), '#d6cbbb')
    for (let i = 0; i <= bays; i++) {
      const [X, H, Z] = point(i / bays, 1)
      box(X, H / 2, Z, 1.5, H, 1.8, cream, angle)
    }
    if (rightHeight === high)
      for (const y of [high - 1, high * 0.6, high * 0.28])
        box(x + (a[0] + b[0]) / 2, y, z + (a[1] + b[1]) / 2, width, 1.4, 1.6, cream, angle)
  }
  function stand(front, back, h, H, rows) {
    for (let i = 1; i < front.length; i++)
      section(front.slice(i - 1, i + 1), back.slice(i - 1, i + 1), h, H, rows)
  }
  // East grandstand bends at both 15-yard lines.
  stand(
    [
      [31, -55],
      [32, -36],
      [32, 36],
      [31, 55],
    ],
    [
      [73, -73],
      [88, -46],
      [88, 44],
      [75, 80],
    ],
    1,
    33,
    36,
  )
  // West stands wrap around the press and club levels.
  stand(
    [
      [-31, -55],
      [-33, -36],
      [-33, 36],
      [-31, 55],
    ],
    [
      [-76, -75],
      [-93, -42],
      [-93, 42],
      [-75, 80],
    ],
    1,
    32,
    36,
  )
  const north = [
    [-31, -55],
    [-26, -60],
    [26, -60],
    [31, -55],
  ]
  stand(
    north,
    [
      [-54, -71],
      [-34, -90],
      [34, -90],
      [54, -71],
    ],
    1,
    15,
    18,
  )
  stand(
    [
      [-54, -71],
      [-34, -90],
      [34, -90],
      [54, -71],
    ],
    [
      [-68, -94],
      [-47, -115],
      [47, -115],
      [68, -94],
    ],
    15,
    39,
    23,
  )
  stand(
    [
      [-31, 55],
      [-26, 60],
      [26, 60],
      [31, 55],
    ],
    [
      [-50.25, 65.9375],
      [-36, 84],
      [36, 84],
      [50.25, 65.9375],
    ],
    1,
    14,
    16,
  )
  stand(
    [
      [-50.25, 65.9375],
      [-36, 84],
      [36, 84],
      [50.25, 65.9375],
    ],
    [
      [-75, 80],
      [-47, 106],
      [47, 106],
      [75, 80],
    ],
    15,
    29,
    19,
  )
  // Fan the north corner rows into the gap between the end-zone deck and sidelines.
  for (const side of [-1, 1]) {
    const a = [31 * side, -55],
      b = [54 * side, -71],
      c = side === 1 ? [49.375, -62.875] : [-31 - (45 * 14) / 31, -55 - (20 * 14) / 31]
    section([a, a], [b, c], 1, 15, 18)
    section(
      [b, c],
      [
        [68 * side, -94],
        [(side === 1 ? 73 : 76) * side, side === 1 ? -73 : -75],
      ],
      15,
      39,
      21,
      side === 1 ? 33 : 32,
    )
  }
  // The west press box has three straight sections, with angled wings.
  for (const side of [-1, 0, 1]) {
    const a = side * 0.385,
      L = side ? 43 : 86
    function block(dx, y, w, h, d, c) {
      box(x + (side ? -95 : -103) + dx * Math.cos(a), y, z + side * 62 - dx * Math.sin(a), w, h, d, c, a)
    }
    block(0, 21, 21, 42, L, '#b75d42')
    for (const y of [6, 13, 20, 27, 33, 38, 43]) {
      block(0, y, 22, 3.8, L, '#405771')
      block(0, y + 2, 23, 1.1, L + 1, cream)
    }
    for (let i = -L / 2; i <= L / 2; i += 10)
      box(
        x + (side ? -95 : -103) - 11 * Math.cos(a) + i * Math.sin(a),
        17,
        z + side * 62 + 11 * Math.sin(a) + i * Math.cos(a),
        2,
        34,
        2,
        cream,
        a,
      )
    for (let i = -L * 0.4; i < L * 0.45; i += 9)
      box(
        x + (side ? -95 : -103) + i * Math.sin(a),
        46,
        z + side * 62 + i * Math.cos(a),
        6,
        1.8,
        5,
        '#9ca4aa',
        a,
      )
  }
  box(x - 120, 22, z - 18, 14, 44, 19, '#a95038')
  box(x - 120, 44, z - 18, 15, 1, 20, cream)
  // South end offices and terrace.
  box(x, 11, z + 115, 106, 22, 23, '#cb8059')
  for (const h of [5, 11, 17, 22]) {
    box(x, h, z + 126, 106, 3, 2, '#4c6574')
    box(x, h + 2, z + 116, 108, 1.4, 24, cream)
  }
  for (let i = -52; i <= 52; i += 8) box(x + i, 12, z + 127, 1, 24, 1, cream)
  for (const side of [-1, 1]) {
    const Z = z + (side < 0 ? -113 : 105),
      H = side < 0 ? 44 : 35
    box(x, H, Z, 42, 13, 3, '#183e79')
    box(x, H, Z + side * 1.8, 43, 14, 1.2, cream)
    box(x, H + 7, Z, 44, 1, 5, orange)
    const sign = document.createElement('canvas')
    sign.width = 512
    sign.height = 160
    const ctx = sign.getContext('2d')
    ctx.fillStyle = blue
    ctx.fillRect(0, 0, 512, 160)
    ctx.drawImage(document.querySelector('.brand img'), 66, 45, 380, 70)
    const map = new T.CanvasTexture(sign)
    map.colorSpace = T.SRGBColorSpace
    const board = new T.Mesh(new T.PlaneGeometry(40, 12), new T.MeshBasicMaterial({ map }))
    board.position.set(x, H, Z + side * 2.5)
    board.rotation.y = side < 0 ? Math.PI : 0
    board.onBeforeRender = () => board.material.color.setScalar(1 - dusk.value * 0.54)
    scene.add(board)
    // North pedestrian spirals, with an open centre.
    const X = x + side * 38
    for (let i = 0; i < 144; i++) {
      const a = (i * Math.PI) / 18,
        b = a + Math.PI / 18,
        y = 2 + i * 0.155
      const v = (r, t, h) => [X + r * Math.cos(t), h, z - 121 + r * Math.sin(t)]
      quad(v(9, a, y), v(15, a, y), v(15, b, y + 0.155), v(9, b, y + 0.155), '#aaa7a0')
      for (const r of [9, 15])
        quad(v(r, a, y - 0.55), v(r, a, y + 1), v(r, b, y + 1.155), v(r, b, y - 0.395), cream)
      if (i < 36 && i % 3 === 0)
        box(X + 13 * Math.cos(a), 11, z - 121 + 13 * Math.sin(a), 1, 22, 1, cream)
    }
    box(x + side * 64, 14, z - 108, 15, 28, 27, '#bd684a', -side * 0.7)
    box(x + side * 64, 28, z - 108, 16, 1, 28, cream, -side * 0.7)
  }
  box(x, 10, z - 125, 23, 20, 37, '#ba6445')
  box(x, 20, z - 125, 24, 1.4, 38, cream)
  box(x, 21, z - 139, 10, 4, 16, '#7cb0be')
  gameDay(scene, seats)
}
