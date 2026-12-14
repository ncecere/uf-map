import * as T from 'three'

const drum = new T.CylinderGeometry(1, 1, 1, 48)
const column = new T.CylinderGeometry(0.91, 1, 1, 16)
const cap = new T.CylinderGeometry(0.08, 1, 1, 12)
const stone = '#f8ead0',
  dark = '#344853',
  copper = '#67a69b'

// These models use the same pick owner, shadow batches and window atlas as UF.
export function downtown(b, box, instance, tri, quad, porticoColumn) {
  const { cx: x, cy: z } = b
  function slab(y, h, w, d, c, dz = 0) {
    box(x, y, z + dz, w, h, d, c)
  }
  function wing(cz, w, d, y, h, bays, floors, paint, kind = 12) {
    const p = [
      [-w / 2, -d / 2],
      [-w / 2, d / 2],
      [w / 2, d / 2],
      [w / 2, -d / 2],
    ]
    for (let i = 0; i < 4; i++) {
      const [a, c] = p[i],
        [u, v] = p[(i + 1) % 4]
      const A = [x + a, y, cz + c],
        B = [x + u, y, cz + v],
        C = [x + u, y + h, cz + v],
        D = [x + a, y + h, cz + c]
      const n = i % 2 ? bays : Math.max(1, Math.round((bays * d) / w))
      tri(A, B, C, paint, kind, [
        [0, floors],
        [n, floors],
        [n, 0],
      ])
      tri(A, C, D, paint, kind, [
        [0, floors],
        [n, 0],
        [0, 0],
      ])
    }
    box(x, y + h, cz, w + 0.45, 0.32, d + 0.45, stone)
  }

  if (b.model === 'hippodrome') {
    wing(z, 18.2, 30.5, 0, 13.6, 5, 2, '#ead6b5', 12)
    slab(0.69, 1.38, 18.6, 33.1, '#c6b7a5', -1.3)
    for (let j = 0; j < 7; j++) slab(0.1 + j * 0.19, 0.2, 17.6, 0.36, '#d8cfc1', -20 + j * 0.34)
    slab(3.3, 4, 2.4, 0.4, dark, -15.32)
    for (let i = -2.5; i <= 2.5; i++) {
      const X = x + i * 3.33,
        Z = z - 17.35
      instance(porticoColumn, X, 1.38, Z, 1, 1, 1, '#fff9e7')
      for (const dx of [-0.48, 0.48]) box(X + dx, 11.65, Z - 0.46, 0.32, 0.39, 0.36, stone)
      box(X, 12, Z, 1.34, 0.24, 1.34, stone)
      box(X, 14.15, Z, 0.88, 1.38, 0.88, stone)
    }
    slab(12.7, 1.32, 18.6, 3.5, '#ebddc6', -16.42)
    slab(13.45, 0.32, 19.15, 4.1, stone, -16.42)
    for (let i = -23; i <= 23; i++) {
      box(x + i * 0.38, 14, z - 17.37, 0.16, 0.94, 0.21, stone)
      box(x + i * 0.38, 13.15, z - 18.23, 0.21, 0.3, 0.34, stone)
    }
    slab(14.53, 0.22, 18.2, 0.62, stone, -17.35)
    // Rear chimney on the east roof slope.
    box(x + 5.9, 16.4, z + 9, 1.42, 4.8, 1.72, '#a65841')
    box(x + 5.9, 18.69, z + 9, 1.68, 0.23, 1.97, stone)
    box(x + 5.9, 18.83, z + 9, 1.17, 0.11, 1.44, '#554643')
    for (const side of [-1, 1]) {
      const X = x + side * 9.15
      quad([X, 13.7, z - 15], [X, 13.7, z + 15], [x, 17.5, z + 8], [x, 17.5, z - 8], '#b7523b')
      tri(
        [x - 9.15, 13.7, z + side * 15],
        [x + 9.15, 13.7, z + side * 15],
        [x, 17.5, z + side * 8],
        '#d57249',
      )
    }
  }
  if (b.model === 'seagle') {
    // Low rear wing, a narrow tower facing University Avenue and a copper lantern.
    wing(z, 28.8, 58, 0, 7.4, 9, 2, '#d9ceba')
    wing(z + 21, 28.8, 16, 7.4, 26.5, 9, 8, '#f6debc')
    slab(34.4, 1, 29, 16.1, '#e8d2b3', 21)
    slab(35, 0.28, 29.5, 16.6, stone, 21)
    slab(36, 2, 15.5, 11, '#efd6b4', 21)
    for (const s of [-1, 1]) {
      quad(
        [x - 8, 37, z + 21 + s * 5.8],
        [x + 8, 37, z + 21 + s * 5.8],
        [x + 6, 38.5, z + 21 + s * 3.5],
        [x - 6, 38.5, z + 21 + s * 3.5],
        copper,
      )
      quad(
        [x + s * 8, 37, z + 15.2],
        [x + s * 8, 37, z + 26.8],
        [x + s * 6, 38.5, z + 24.5],
        [x + s * 6, 38.5, z + 17.5],
        copper,
      )
      box(x + s * 1.25, 1.61, z + 31.5, 0.12, 3.2, 0.12, dark)
    }
    slab(38.5, 0.2, 12, 7, copper, 21)
    slab(39.3, 1.6, 3.4, 3.4, '#46817f', 21)
    instance(cap, x, 41, z + 21, 2.7, 2.4, 2.7, copper)
    slab(43, 2.5, 0.17, 0.17, dark, 21)
    for (const dx of [-3.2, 0, 3.2]) {
      box(x + dx, 3, z + 29.08, 2.35, 5.85, 0.22, dark)
      box(x + dx, 6, z + 29.55, 2.9, 0.42, 1.35, '#009979')
    }
    slab(3.25, 0.42, 2.9, 3.4, '#009979', 30.6)
  }
  if (b.model === 'stage') {
    slab(0.55, 1.1, 22.5, 17.6, '#a24f38')
    slab(1.13, 0.16, 22.7, 17.9, '#e2c5a3')
    slab(4, 6.4, 22, 4.1, '#a6543c', -6.4)
    slab(4.2, 5.4, 16.6, 0.35, '#287984', -4.2)
    for (let i = -7; i <= 7; i++)
      box(x + i, 2.6, z - 3.96, 0.55, 1.4 + Math.sin(i * 3.8), 0.2, i % 2 ? '#f2ab42' : '#f2df91')
    for (const side of [-1, 1])
      for (const dz of [-5, 6.9]) {
        box(x + side * 10.4, 4, z + dz, 1.3, 7, 1.3, '#ae5e46')
        box(x + side * 10.4, 7.4, z + dz, 1.6, 0.45, 1.6, stone)
      }
    for (let i = -12; i < 12; i++) {
      const y = (u) => 10.2 - (u * u) / 48
      const angle = Math.atan(y(i + 1) - y(i))
      const q = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), angle)
      box(x + i + 0.5, (y(i) + y(i + 1)) / 2, z, 1.03 / Math.cos(angle), 0.33, 19, '#729499', q)
      box(x + i + 0.5, (y(i) + y(i + 1)) / 2, z + 9.55, 1.03 / Math.cos(angle), 0.48, 0.22, stone, q)
    }
  }
  if (b.model === 'depot') {
    // Local axes follow the old track. The passenger end has the taller roof.
    const a = 0.2,
      c = Math.cos(a),
      s = Math.sin(a)
    const at = (u, y, v) => [4989 + u * c + v * s, y, 1055 - u * s + v * c]
    const block = (u, y, v, w, h, d, color) => box(...at(u, y, v), w, h, d, color, a)
    for (const [u, v, w, d, h, rise] of [
      [-36, 3.6, 55, 10, 3.9, 1.9],
      [0, 0, 17, 17, 4.4, 4],
    ]) {
      block(u, h / 2, v, w, h, d, '#eeaa7c')
      block(u, 0.42, v, w + 0.3, 0.84, d + 0.3, '#a25b41')
      const W = w / 2 + 1.35,
        D = d / 2 + 1.35,
        R = Math.max(0.1, W - D)
      for (const sign of [-1, 1]) {
        quad(
          at(u - W, h, v + sign * D),
          at(u + W, h, v + sign * D),
          at(u + R, h + rise, v),
          at(u - R, h + rise, v),
          '#6d8195',
        )
        tri(at(u + sign * W, h, v - D), at(u + sign * W, h, v + D), at(u + sign * R, h + rise, v), '#829aab')
        block(u, h, v + sign * D, 2 * W, 0.19, 0.24, dark)
        for (let j = -w / 2 + 2; j < w / 2; j += 4) {
          block(u + j, 2, v + (sign * d) / 2, 1.76, 2.66, 0.28, '#854834')
          block(u + j, 2, v + (sign * d) / 2, 1.49, 2.4, 0.33, dark)
          block(u + j, 2, v + (sign * d) / 2, 0.08, 2.4, 0.36, stone)
          block(u + j + 1.48, h - 0.23, v + sign * (d / 2 + 0.51), 0.18, 0.27, 1.5, '#995037')
        }
      }
    }
    for (let i = 0; i < 4; i++) {
      const point = at(-13 - i * 4, 2.4, -4.3)
      instance(column, point[0], 1.2, point[2], 0.07, 2.4, 0.07, dark)
      instance(cap, ...point, 1.65, 0.68, 1.65, ['#dc453c', '#f7bb45', '#69a853', '#e36641'][i])
    }
  }
  if (b.model === 'cade') {
    const X = 4806.3,
      Z = 1199.6
    for (const [y, h, r, paint] of [
      [7, 14, 10.5, '#e68852'],
      [13.3, 1.6, 10.56, '#2e5970'],
      [15.4, 2.6, 10.7, '#d77948'],
      [16.75, 0.18, 10.75, stone],
      [16.94, 0.28, 7.5, '#588ca5'],
      [17.1, 0.15, 3.9, '#bddeea'],
    ])
      instance(drum, X, y, Z, r, h, r, paint)
    for (let j = 0; j < 48; j++) {
      const a = (j * Math.PI) / 24
      box(X + 10.58 * Math.sin(a), 13.3, Z + 10.58 * Math.cos(a), 0.1, 1.72, 0.12, stone, a)
    }
    for (const y of [14.4, 15.45, 16.48]) instance(drum, X, y, Z, 10.75, 0.065, 10.75, '#f8b381')
  }
}
