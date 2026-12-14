import * as T from 'three'
import { ringBBox } from './network/grid.js'

const cylinder = new T.CylinderGeometry(1, 1, 1, 24)
const steel = '#b9c4ca',
  cream = '#f1efe5',
  trim = '#556878',
  brick = '#b5583e'

// Silhouettes for industrial and open-sided structures, separate from the
// repeated window and doorway treatment used on occupied buildings.
export function districtStructure(b, box, instance, tri, stack) {
  const { cx: x, cy: z } = b
  const disk = (x, y, z, r, h, c) => instance(cylinder, x, y, z, r, h, r, c)
  if (b.model === 'tank') {
    const [left, , right] = ringBBox(b.p[0])
    const r = (right - left) / 2
    const paint = r < 5 ? '#ad6547' : '#e0e1d9'
    for (const Z of b.id === 1014631701 ? [z - 6.6, z + 6.6] : [z]) {
      disk(x, 6, Z, r, 12, paint)
      for (const h of [0.25, 4, 8, 11.95]) disk(x, h, Z, r + 0.1, 0.17, steel)
      disk(x, 12.12, Z, r * 0.97, 0.19, cream)
      disk(x, 12.3, Z, 0.7, 0.25, trim)
    }
  }
  if (b.model === 'cooling') {
    box(x, 6, z, 20.8, 12, 37.8, steel)
    for (let j = -1.5; j <= 1.5; j++) {
      disk(x, 12.5, z + j * 9, 4.25, 1, cream)
      disk(x, 13.04, z + j * 9, 3.82, 0.13, trim)
      for (let i = 0; i < 3; i++) box(x, 13.15, z + j * 9, 7.3, 0.1, 0.62, steel, (i * Math.PI) / 3)
    }
    for (let j = 0; j < 9; j++) box(x, 2 + j, z, 21.2, 0.42, 37.9, trim)
  }
  if (b.model === 'kelly') {
    // The brick stack in older photos came down in 2014. The silver pair
    // and the pale, banded tower dominate the view from the park today.
    for (const [X, Z, h] of [
      [5103.4, 937.9, 47],
      [5103.6, 966.5, 43],
    ]) {
      box(X, 9.5, Z, 13, 19, 14, '#9ea6a7')
      box(X, 15, Z, 14, 9, 15, trim)
      for (let j = 0; j < 8; j++) box(X, 11 + j * 1.15, Z, 14.2, 0.2, 15.2, steel)
      for (const dx of [-7, -3.5, 0, 3.5, 7]) box(X + dx, 10, Z, 0.18, 20, 15.35, cream)
      instance(stack, X, 19, Z, 1, (h - 19) / 28, 1, '#c8d0d0')
      disk(X, h - 1, Z, 3.74, 0.12, '#374553')
      disk(X, h - 5, Z, 5.1, 0.28, trim)
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6
        box(X + 4.9 * Math.cos(a), h - 4.45, Z + 4.9 * Math.sin(a), 0.1, 1.1, 0.1, trim)
        box(X + 4.9 * Math.cos(a), h - 3.94, Z + 4.9 * Math.sin(a), 0.1, 0.1, 2.67, steel, -a)
      }
    }
    box(5089, 26, 844, 18, 24, 18, cream)
    for (const y of [20, 27, 34]) {
      box(5089, y, 844, 18.15, 2.7, 18.15, '#90b6b6')
      for (let j = -8; j <= 8; j += 2) box(5089 + j, y, 853.12, 0.11, 2.7, 0.1, steel)
    }
    box(5096, 27, 851, 4, 26, 4, '#daddd5')
    for (let j = 0; j < 9; j++) box(5107, 14.8, 836 + j * 5.7, 4, 1.55, 2.8, steel)
    box(5143, 17, 919, 21, 6, 42, '#889094')
    for (let i = -2; i <= 2; i++) box(5143, 20.2, 919 + i * 8.6, 20, 0.4, 0.24, cream)
    for (const [X, Z] of [
      [5091, 975],
      [5113, 982],
      [5126, 986],
      [5103, 921],
    ]) {
      box(X, 4, Z, 11, 8, 9, steel)
      box(X, 8.1, Z, 11.5, 0.3, 9.5, cream)
      for (const dx of [-4, 0, 4]) box(X + dx, 4, Z, 0.25, 8, 9.4, trim)
    }
    for (let j = 0; j < 14; j++) {
      box(5061 + j * 7, 1.6, 1008, 0.75, 3.2, 0.75, brick)
      if (j < 13) box(5064.5 + j * 7, 1.1, 1008, 6.3, 2.2, 0.16, trim)
    }
  }
  if (b.model === 'platform') {
    // Rosa Parks Station: two OSM shelter footprints share the central island.
    // Centre-line columns carry a flat canopy with a dark fascia (station photo).
    box(x, 0.1, z, 6.5, 0.2, 64, '#cdc8bd')
    for (let i = -3; i <= 3; i++) {
      box(x, 2.1, z + i * 10.4, 0.6, 3.8, 0.6, cream)
      box(x, 2.7, z + i * 10.4, 0.64, 0.5, 0.64, '#3f6aa8')
    }
    box(x, 4.05, z, 6.2, 0.08, 63.4, '#8e9fae')
    box(x, 4.2, z, 6.6, 0.32, 64, '#4b4741')
    for (const i of [-2.5, 2.5]) box(x, 1.7, z + i * 10.4, 0.3, 2.2, 1.1, '#2d3440')
    if (b.id === 1106844481) {
      // One RTS bus parked at an east-bay OSM stop position.
      const X = 5023.2,
        Z = 931
      box(X, 1.75, Z, 2.6, 2.8, 12.2, '#26338f')
      box(X, 2.35, Z, 2.64, 1, 11.6, '#1c2233')
      box(X, 3.25, Z + 1, 1.9, 0.3, 5, '#d4d7dc')
      for (const w of [-3.9, 3.6])
        for (const side of [-1, 1])
          instance(
            cylinder,
            X + side * 1.2,
            0.5,
            Z + w,
            0.5,
            0.32,
            0.5,
            '#1e1e1e',
            new T.Quaternion().setFromEuler(new T.Euler(0, 0, Math.PI / 2)),
          )
    }
  }
  if (b.model === 'pavilion') {
    // The two detached structures east of the lawn have hipped metal roofs.
    const a = b.id === 556036275 ? 1.31 : -0.28
    const point = (u, y, v) => [
      x + u * Math.cos(a) + v * Math.sin(a),
      y,
      z - u * Math.sin(a) + v * Math.cos(a),
    ]
    for (const side of [-1, 1]) {
      for (const j of [-10, 0, 10]) box(...point(j, 2, side * 4), 0.36, 4, 0.36, trim, a)
      const A = point(-12, 4, side * 5.2),
        B = point(12, 4, side * 5.2)
      tri(A, B, point(8, 6, 0), cream)
      tri(A, point(8, 6, 0), point(-8, 6, 0), cream)
      tri(point(12 * side, 4, -5.2), point(12 * side, 4, 5.2), point(8 * side, 6, 0), steel)
    }
  }
}

// Small structures visible from the promenade on the north side of the lake.
export function depotPark(box, instance, tri) {
  // White shade sails visible in the overhead view along the splash pad.
  for (const [x, z, r] of [
    [5054, 1080, 11],
    [5063, 1089, 9],
    [5043, 1092, 7],
    [5033, 1087, 6],
    [5010, 1086, 5],
  ]) {
    const corner = (i) => [
      x + r * Math.cos((i * Math.PI) / 2),
      i % 2 ? 4.6 : 7,
      z + r * Math.sin((i * Math.PI) / 2),
    ]
    for (let j = 0; j < 4; j++) {
      const a = corner(j),
        b = corner(j + 1)
      box(a[0], a[1] / 2, a[2], 0.18, a[1], 0.18, trim)
      const mid = [x + 0.39 * (a[0] + b[0] - 2 * x), 5, z + 0.39 * (a[2] + b[2] - 2 * z)]
      tri(a, mid, [x, 5.3, z], cream)
      tri(mid, b, [x, 5.3, z], '#edf1ea')
    }
  }
  instance(cylinder, 5073, 2.6, 1095, 0.75, 5.2, 0.75, brick)
  for (let j = 0; j < 6; j++) box(5072 - j * 0.55, 1.65 - j * 0.24, 1095, 0.6, 3.3 - j * 0.48, 0.6, brick)
  // Dark-green steel play towers at the OSM playground:structure nodes.
  const green = '#3d5a3f'
  for (const [x, z] of [
    [5070.4, 1092.5],
    [5052.8, 1089],
  ]) {
    for (const [u, v] of [
      [-2, -2],
      [2, -2],
      [-2, 2],
      [2, 2],
      [5, 0],
    ])
      box(x + u, 1.8, z + v, 0.18, 3.6, 0.18, green)
    box(x, 1.6, z, 4.2, 0.16, 4.2, '#6d7466')
    box(x + 3.5, 1.6, z, 3, 0.12, 1.2, '#9aa0a2')
    box(x, 3.55, z, 4.4, 0.12, 4.4, '#7fa0b8')
    box(x - 2.6, 0.9, z, 1.1, 0.08, 3.6, '#d9b33f', 0.45)
  }
  // Train-themed structure (playground:theme=train).
  const [tx, tz] = [5026.9, 1078.8]
  box(tx, 1.3, tz, 6, 1.8, 2.2, '#2f4f8a')
  box(tx - 2.2, 2.6, tz, 1.8, 1.2, 2.3, '#b5423a')
  instance(cylinder, tx + 1.8, 2.8, tz, 0.4, 1.4, 0.4, '#2b2b2b')
  for (const d of [-1, 1]) box(tx + d * 1.8, 0.4, tz + 1.15, 0.9, 0.9, 0.12, '#2b2b2b')
  box(tx + 6.5, 1, tz, 5, 1.2, 2.1, '#c9852f')
  instance(cylinder, 5081, 0.09, 1075, 7.1, 0.16, 7.1, '#7dd2dd')
  for (let j = 0; j < 10; j++) {
    const a = (j * Math.PI) / 5
    box(5081 + 5 * Math.sin(a), 1, 1075 + 5 * Math.cos(a), 0.31, 2, 0.31, j % 2 ? '#e3ab46' : '#568b8a')
  }
  // Lake fountain (OSM amenity=fountain node 4670352647) and concentric surface ripples.
  for (let j = 0; j < 16; j++) {
    const a = (j * Math.PI) / 8,
      r = 2.7
    const q = new T.Quaternion().setFromEuler(new T.Euler(0, a, 0.56, 'YXZ'))
    box(4982.8 + r * Math.cos(a), 3, 1222.6 - r * Math.sin(a), 0.36, 6.8, 0.36, '#e0ffff', q)
  }
  for (const radius of [4.9, 7.5])
    for (let i = 0; i < 28; i++) {
      const a = (i * Math.PI) / 14
      box(
        4982.8 + radius * Math.sin(a),
        0.1,
        1222.6 + radius * Math.cos(a),
        radius * 0.18,
        0.08,
        0.25,
        '#b8edf0',
        a,
      )
    }
}

// Courts, nets and the blue shade canopy between them, on SE 15th Street.
export function mcPherson(box, tri) {
  for (const x of [6681, 6695.6, 6717.6, 6732.2]) {
    box(x, 0.46, 2429, 11.7, 0.92, 0.08, '#46545c')
    box(x, 0.94, 2429, 11.74, 0.08, 0.1, cream)
    for (const side of [-1, 1]) box(x + side * 5.85, 0.54, 2429, 0.13, 1.08, 0.13, trim)
  }
  for (const side of [-1, 1]) {
    for (const end of [-1, 1]) box(6706.7 + side * 1.8, 1.55, 2429 + end * 4, 0.13, 3.1, 0.13, cream)
    const x = 6706.7 + side * 2.1
    const A = [x, 3.1, 2424.6],
      B = [x, 3.1, 2433.4],
      C = [6706.7, 3.86, 2433.4],
      D = [6706.7, 3.86, 2424.6]
    tri(A, B, C, '#2278b4')
    tri(C, D, A, '#2278b4')
  }
  for (const [x, z] of [
    [6800, 2338],
    [6801, 2373],
    [6825, 2349],
    [6826, 2363],
  ]) {
    const angle = x < 6810 ? Math.PI / 2 : 0
    box(x, 2.7, z, 8, 0.3, 3.5, '#72837c', angle)
    for (const n of [-1, 1])
      box(x + n * 3.6 * Math.cos(angle), 1.35, z + n * 3.6 * Math.sin(angle), 0.13, 2.7, 0.13, trim)
  }
}
export function micklePool(box, instance) {
  const shade = new T.CylinderGeometry(0.1, 1.9, 0.7, 8)
  for (const [x, z] of [
    [6710, 2293],
    [6712, 2288],
    [6714, 2283],
    [6736, 2310],
  ]) {
    instance(shade, x, 2.65, z, 1, 1, 1, '#ffdfae')
    box(x, 1.28, z, 0.09, 2.56, 0.09, trim)
    box(x, 0.78, z, 1.6, 0.1, 1, '#415567')
  }
  for (let i = 1; i < 6; i++)
    box(6715.7 + i * 2.51, 0.06, 2292.75 + i * 0.95, 0.12, 0.1, 22.6, '#276aa2', -0.367)
}
