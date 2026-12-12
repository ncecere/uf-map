import * as T from 'three'
export const banks = [-37, 0, 37].flatMap((t) => [
  [2399, 45, 505 + t],
  [2591, 33, 505 + t],
])
export function monuments(box, instance, claim) {
  const bronze = '#5c4c39',
    stone = '#d1b89a',
    sphere = new T.SphereGeometry(1, 10, 7)
  const ball = (x, y, z, w, h, d, c = bronze) => instance(sphere, x, y, z, w, h, d, c)
  const rod = new T.CylinderGeometry(1, 1, 1, 8)
  function beam(a, b, r, c = bronze) {
    const p = new T.Vector3(...a),
      q = new T.Vector3(...b)
    instance(
      rod,
      ...p.clone().lerp(q, 0.5).toArray(),
      r,
      p.distanceTo(q),
      r,
      c,
      new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), q.sub(p).normalize()),
    )
  }
  for (const i of [-1, 0, 1]) {
    claim('heisman-statues')
    const x = 2371 + Math.abs(i),
      z = 487 + i * 5
    box(x, 0.43, z, 2.2, 0.86, 2.2, stone)
    box(x - 1.12, 0.48, z, 0.06, 0.42, 0.8, bronze)
    ball(x, 2.38, z, 0.4, 0.63, 0.54)
    ball(x - 0.25, 3.15, z, 0.33, 0.37, 0.34)
    for (const s of [-1, 1]) {
      beam([x, 2, z + s * 0.25], [x + s * 0.53, 1.46, z + s * 0.32], 0.19)
      beam([x + s * 0.53, 1.46, z + s * 0.32], [x + s * 0.81, 0.91, z + s * 0.34], 0.13)
      beam([x, 2.65, z + s * 0.41], [x - 0.67, 2.5 + s * 0.35, z + s * 0.6], 0.135)
    }
    ball(x - 0.65, 2.2, z - 0.56, 0.24, 0.21, 0.32)
  }
  claim('bull-gator')
  box(2409.3, 0.42, 630.7, 6.9, 0.84, 2.8, stone)
  ball(2409, 1.44, 630.7, 1.52, 0.63, 0.78)
  ball(2410.78, 1.58, 630.7, 1, 0.34, 0.6)
  for (let i = 0; i < 12; i++)
    ball(
      2408 - i * 0.17,
      1.29,
      630.7 + Math.sin(i * 0.24) * 0.6,
      0.48 - i * 0.026,
      0.41 - i * 0.028,
      0.51 - i * 0.035,
    )
  for (const s of [-1, 1])
    for (const k of [-1, 1]) beam([2409 + k, 1.51, 630.7], [2409 + k, 1, 630.7 + s * 1.03], 0.2)
  claim('albert-and-alberta')
  for (const s of [-1, 1]) {
    const x = 2432.4 + s * 0.72,
      z = 243.9
    ball(x, 0.99, z, 0.47, 0.72, 0.46)
    ball(x, 1.88, z, 0.48, 0.42, 0.47)
    ball(x, 1.77, z + 0.42, 0.46, 0.21, 0.52)
    for (const k of [-1, 1]) {
      ball(x + 0.24 * k, 0.29, z + 0.13, 0.23, 0.3, 0.36)
      beam([x + k * 0.32, 1.35, z], [x + k * 0.68, 1.02, z + 0.21], 0.14)
    }
  }
  claim('murphree-statue')
  box(3138.3, 0.48, 452.4, 1.6, 0.96, 1.5, stone)
  ball(3138.3, 1.61, 452.4, 0.47, 0.7, 0.36)
  ball(3138.3, 2.44, 452.4, 0.23, 0.32, 0.23)
  claim('thirty-fourth-street-wall')
  for (let i = -32; i < 32; i++) {
    box(
      216.3,
      0.99,
      953.6 + i * 3,
      0.35,
      2,
      3,
      ['#e85e35', '#7a51a4', '#289b9f', '#f3b536', '#3560a1'][Math.abs(i) % 5],
    )
    for (let j = 0; j < 3; j++)
      box(
        216.09,
        1 + Math.sin(i + j) * 0.43,
        952.6 + i * 3 + j,
        0.08,
        0.47,
        0.72,
        ['#ffda71', '#f2ead6', '#303e6b'][j],
      )
  }
  claim(81)
  instance(new T.CylinderGeometry(3.6, 3.6, 1.6, 20), 2775, 17.8, 603, 1, 1, 1, '#bbc3cd')
  instance(
    new T.SphereGeometry(3.6, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2),
    2775,
    18.6,
    603,
    1,
    1,
    1,
    '#eaecef',
  )
  box(2775, 21, 603, 0.72, 2.45, 3.4, '#526373')
  for (const [id, x, z, w, d, h] of [
    [352, 2518, 669, 93, 8, 3],
    [1856, 2362, 1183, 11, 64, 4],
    [1856, 2426, 1183, 11, 64, 4],
    [453, 2910, 321, 38, 7, 3],
    [453, 2910, 357, 36, 7, 3],
  ]) {
    const b = claim(id)
    for (const side of [-1, 1]) {
      const q = new T.Quaternion().setFromAxisAngle(
        new T.Vector3(w > d ? 1 : 0, 0, w > d ? 0 : 1),
        side * (w > d ? 1 : -1) * Math.atan2(2 * h, Math.min(w, d)),
      )
      const run = Math.hypot(Math.min(w, d) / 2, h)
      instance(
        new T.BoxGeometry(),
        x + (w > d ? 0 : (side * w) / 4),
        b.h + h / 2,
        z + (w > d ? (side * d) / 4 : 0),
        w > d ? w : run,
        0.36,
        w > d ? run : d,
        '#b76042',
        q,
      )
    }
  }
}
