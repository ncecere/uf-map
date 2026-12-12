import * as T from 'three'

// Additional structures in local building coordinates. Positive yaw turns
// the long axis towards geographic north.
export function campus(box, quad, instance, claim) {
  const stone = '#f4dfbd',
    timber = '#925b36'
  const cylinder = new T.CylinderGeometry(1, 1, 1, 8)
  function building(id, x, z, a = 0) {
    claim(id)
    const c = Math.cos(a),
      s = Math.sin(a)
    const point = (u, y, v) => [x + c * u + s * v, y, z - s * u + c * v]
    function block(u, y, v, w, h, d, col) {
      box(...point(u, y, v), w, h, d, col, a)
    }
    function rod(A, B, r, col) {
      const u = new T.Vector3(...A),
        v = new T.Vector3(...B),
        center = u.clone().lerp(v, 0.5)
      const orientation = new T.Quaternion().setFromUnitVectors(
        new T.Vector3(0, 1, 0),
        v.clone().sub(u).normalize(),
      )
      instance(cylinder, ...center.toArray(), r, u.distanceTo(v), r, col, orientation)
    }
    return { point, block, rod }
  }
  for (const [id, x, z] of [
    [337, 1121.6, 1135.9],
    [754, 1108.5, 1127.2],
  ]) {
    const { point, block } = building(id, x, z, 0.065)
    block(0, 5.5, 0, 6, 1.5, 6.2, '#dfd2ae')
    block(0, 4.82, 0, 6.1, 0.33, 6.4, '#35291d')
    for (const s of [-1, 1]) {
      for (const t of [-1, 1]) block(s * 2.8, 2.7, t * 2.89, 0.23, 5.4, 0.23, '#463a2d')
      block(0, 5.63, s * 3.14, 0.68, 0.74, 0.1, '#301e1a')
      const roof =
        id === 337
          ? [
              [3.35, 6],
              [1.63, 8.65],
              [0, 9.32],
            ]
          : [
              [3.4, 6],
              [0, 9.65],
            ]
      for (let j = 1; j < roof.length; j++) {
        const [u, y] = roof[j - 1],
          [v, h] = roof[j]
        quad(
          point(u * s, y, -3.55),
          point(v * s, h, -3.55),
          point(v * s, h, 3.55),
          point(u * s, y, 3.55),
          '#98b5c6',
        )
        for (const t of [-1, 1])
          quad(
            point(u * s, 6, t * 3.1),
            point(u * s, y, t * 3.1),
            point(v * s, h, t * 3.1),
            point(v * s, 6, t * 3.1),
            '#dccfa7',
          )
      }
    }
  }
  {
    const { point, block, rod } = building(343, 1058.1, 1356.6, 0.344)
    for (const side of [-1, 1]) {
      quad(
        point(-12, 8, side * 6),
        point(12, 8, side * 6),
        point(12, 16, 0),
        point(-12, 16, 0),
        '#568b80',
      )
      quad(
        point(11 * side, 8, 5),
        point(11 * side, 16, 0),
        point(11 * side, 8, -5),
        point(11 * side, 8, 5),
        '#437988',
      )
      block(0, 4.4, side * 4.96, 21, 7.8, 0.2, '#345c63')
      block(0, 0.45, side * 5, 21, 0.9, 0.4, '#b8a994')
      for (let i = -10; i <= 10; i += 2) {
        block(i, 4.1, side * 5.2, 0.25, 8, 0.25, timber)
        for (const sign of [-1, 1]) {
          rod(point(i, 6.2, side * 5.32), point(i + sign, 8, side * 5.32), 0.082, stone)
          rod(point(i, 2, side * 5.32), point(i + sign, 1, side * 5.32), 0.055, stone)
        }
        rod(point(i, 8.04, side * 6), point(i, 16.04, 0), 0.064, '#355952')
      }
    }
  }
  for (const [id, x, z, h] of [
    [104, 3263.5, 1150.4, 45.8],
    [742, 3314.2, 1138.5, 42.6],
  ]) {
    const { block } = building(id, x, z)
    block(0, h + 1.6, 0, 13, 3.2, 8, '#b26043')
    for (const sign of [-1, 1]) {
      block(0, h / 2, sign * 10, 30.5, h, 0.5, '#b46c53')
      for (let i = -15; i <= 15; i += 6) block(i, h / 2, sign * 10.3, 0.4, h, 0.42, stone)
      for (let j = 1; j <= 12; j++) block(0, (j * h) / 12, sign * 10.3, 30.6, 0.39, 0.43, stone)
      block(sign * 15.35, h / 2, 0, 0.7, h, 5.6, '#d8c8ae')
      for (let j = 1; j <= 12; j++)
        block(sign * 15.8, ((j - 0.45) * h) / 12, 0, 0.17, 0.68, 3, '#3b4a5b')
    }
  }
  const { point, rod, block } = building(110, 3055.5, 623)
  for (const side of [-1, 1]) {
    for (const t of [-1, 1]) {
      const u = side * 15.25,
        v = t * 7
      block(u, 8, v, 1.25, 16, 1.4, '#b2654d')
      block(u, 16, v, 1.35, 0.6, 1.55, stone)
      block(u, 17.15, v, 0.72, 2.2, 0.82, stone)
      rod(point(side * 15.8, 13, t * 9), point(side * 15.8, 23, 0), 0.24, stone)
    }
    for (let i = -2; i <= 2; i++) {
      block(side * 15.91, 12, i * 1.41, 1, 10 - Math.abs(i), 1.54, stone)
      block(side * 16.49, 12, i * 1.41, 0.19, 9.2 - Math.abs(i), 1.04, '#52667b')
      for (let j = 9; j < 16; j += 2) block(side * 16.62, j, i * 1.41, 0.17, 0.11, 1.12, stone)
    }
    for (const v of [-32, -25, -18, -11, 11, 17]) {
      const U = side * 8.26
      block(U, 11, v, 1.35, 6, 4.4, '#ac5946')
      quad(
        point(U * 1.09, 14, v - 2.2),
        point(U * 1.09, 17.4, v),
        point(U * 1.09, 14, v + 2.2),
        point(U * 1.09, 14, v + 2.2),
        '#bb6647',
      )
      for (const t of [-1, 1]) {
        rod(point(U * 1.1, 14, v + t * 2.2), point(U * 1.1, 17.4, v), 0.16, stone)
        quad(
          point(U * 1.09, 14, v + t * 2.2),
          point(U * 1.09, 17.4, v),
          point(U * 0.45, 17.4, v),
          point(U * 0.45, 14, v + t * 2.2),
          '#b64e37',
        )
      }
      block(U * 1.1, 11.4, v, 0.42, 4.3, 3.6, stone)
      for (let i = -1; i <= 1; i++) block(U * 1.14, 11.4, v + i, 0.25, 3.6, 0.72, '#495a70')
    }
    for (let i = -1; i <= 1; i++) block(side * 1.65, 24.4, i * 1.6, 0.27, 4, 0.3, stone)
  }
  block(0, 23, 0, 4.7, 0.7, 4.7, stone)
}
