// SE 1st Street galleries, hotel terrace, Sun Center and parking deck.
// Keep the ground footprints for selection and routing. Build the projecting
// upper floors, canopies and dormers relative to each exterior wall.
const cream = '#f5eada',
  iron = '#3d4449',
  slate = '#71777a',
  brick = '#ac644e'
export function theatreWall(b, v, u, wall, face, box, tri) {
  const dx = u.x - v.x,
    dz = u.y - v.y,
    len = Math.hypot(dx, dz)
  const tx = dx / len,
    tz = dz / len,
    angle = -Math.atan2(dz, dx)
  const x = (u.x + v.x) / 2,
    z = (u.y + v.y) / 2
  const { id, h } = b
  const sign = Math.sign((x - b.cx) * tz - (z - b.cy) * tx) || 1
  const at = (s, y, d) => [v.x + tx * s + tz * d * sign, y, v.y + tz * s - tx * d * sign]
  const part = (s, y, d, w, H, D, c) => box(...at(s, y, d), w, H, D, c, angle)
  const band = (y, d, H, D, c) => part(len / 2, y, d, len + 0.025, H, D, c)
  function strip(s, end, lo, hi, d, paint, kind, n, lv = 1) {
    const A = at(s, lo, d),
      B = at(end, lo, d),
      C = at(end, hi, d),
      D = at(s, hi, d)
    tri(A, B, C, paint, kind, [
      [0, lv],
      [n, lv],
      [n, 0],
    ])
    tri(A, C, D, paint, kind, [
      [0, lv],
      [n, 0],
      [0, 0],
    ])
  }
  const bays = Math.max(1, Math.round(len / 4))
  if (id === 395183330) {
    if (len < 39) {
      face(12, 0, h, Math.max(1, bays), 4)
      return
    }
    face(14, 0, 5.1, bays)
    face(2, 5.1, 9, bays)
    face(0, 9, h, 1)
    const out = z < 480 ? 1.25 : 2.05
    for (const y of [5, 8.95, h]) band(y, out / 2, 0.3, out + 0.35, y === h ? cream : brick)
    for (let j = 0; j <= Math.ceil(len / 6); j++) {
      part((j * len) / Math.ceil(len / 6), 4.5, out - 0.1, 0.22, 9, 0.22, iron)
    }
    for (let i = 0; i < bays; i++) {
      const step = len / bays,
        s = (i + 0.5) * step
      const inset = i % 5 === 2 || i === 0 || i === bays - 1
      // Set back paired balconies behind the face of the upper storeys.
      if (inset) {
        strip(i * step, (i + 1) * step, 9, h, 0.07, '#725449', 5, 1, 2)
        part(s, 12.15, out / 2, step, 0.18, out, cream)
        for (const y of [9.65, 12.8]) {
          part(s, y, out, step, 0.095, 0.12, iron)
          for (let j = -3; j <= 3; j++) part(s + (j * step) / 8, y - 0.32, out, 0.07, 0.66, 0.07, iron)
        }
        for (const side of [-1, 1]) part(s + (side * step) / 2, 12.15, out / 2, 0.13, 6.3, out, cream)
      } else {
        part(s, 12.15, out / 2, step, 6.3, out - 0.06, wall)
        strip(i * step, (i + 1) * step, 9, h, out, wall, 2, 1, 2)
      }
    }
    band(6.07, out, 0.095, 0.12, iron)
    for (let j = 0; j < len; j += 0.48) part(j, 5.56, out, 0.067, 0.98, 0.067, iron)
    // The perimeter roof stops before the open central courtyard.
    function roof(a, b, c, d) {
      tri(a, b, c, slate, 10)
      tri(a, c, d, slate, 10)
    }
    roof(at(-out, h, out), at(len + out, h, out), at(len - 4, h + 3.55, -4), at(4, h + 3.55, -4))
    roof(at(4, h + 3.55, -4), at(len - 4, h + 3.55, -4), at(len - 8, h, -8), at(8, h, -8))
    const count = Math.round(len / 7.7)
    for (let i = 0; i < count; i++) {
      const s = ((i + 0.5) * len) / count,
        front = out - 0.38
      part(s, h + 1.05, front - 1.42, 4.1, 2.1, 2.84, cream)
      strip(s - 1.9, s + 1.9, h + 0.03, h + 2.1, front + 0.03, cream, 12, 1)
      tri(at(s - 2.1, h + 2.1, front), at(s, h + 3.35, front), at(s + 2.1, h + 2.1, front), cream)
      for (const side of [-1, 1])
        roof(
          at(s, h + 3.4, front + 0.18),
          at(s + side * 2.3, h + 2.08, front + 0.18),
          at(s + side * 2.3, h + 2.08, -3),
          at(s, h + 3.4, -3),
        )
    }
    return
  }
  if (id === 395183332) {
    face(0, 0, h, 1)
    const dark = '#47525e',
      red = '#b65e47'
    strip(0, len, 0, 4.4, 0.035, dark, len < 3 ? 0 : 14, bays)
    strip(0, len, 4.4, 8, 0.035, dark, len < 3 ? 0 : 5, bays)
    const east = x > 4876 && len > 20
    const blocks = east
      ? [
          [0, 0.54, red],
          [0.54, 0.84, dark],
          [0.84, 1, cream],
        ]
      : [[0, 1, z > 522 || x < 4805 ? red : cream]]
    for (const [start, end, color] of blocks) {
      strip(
        len * start,
        len * end,
        8,
        h,
        0.05,
        color,
        len < 3 ? 0 : 12,
        Math.max(1, Math.round(((end - start) * len) / 3.55)),
        4,
      )
      if (east) part(len * start, 15, 0.21, 0.28, 14.3, 0.48, dark)
    }
    band(4.47, 0.36, 0.23, 1, dark)
    band(h, 0.12, 0.38, 0.58, dark)
    if (east) part(len * 0.68, 3.86, 1.44, 8, 0.28, 3, dark)
    return
  }
  if (id === 388813369) {
    face(0, 0, h, 1)
    for (const y of [0, 3.4, 6.8]) {
      band(y + 1.49, 0.03, 2.06, 0.12, '#2e3940')
      band(y + 2.52, 0.08, 0.17, 0.25, '#d3cebd')
    }
    for (let i = 0; i <= Math.ceil(len / 10); i++)
      part((i * len) / Math.ceil(len / 10), h / 2, 0.15, 0.46, h, 0.4, '#ccc8b6')
    band(h, 0, 0.25, 0.47, cream)
    return
  }
  if (id === 395183328) {
    face(len > 8 ? 12 : 0, 0, h, bays, 2)
    band(h, 0, 0.52, 0.73, '#eddfbe')
    band(5.75, 0, 0.17, 0.32, '#eddfbe')
    for (let j = 0; j <= Math.ceil(len / 8); j++)
      part((j * len) / Math.ceil(len / 8), h / 2, 0, 0.64, h, 0.48, '#dacbad')
    return
  }
  if (id === 395183327) {
    face(0, 0, h, 1)
    band(5.56, 0, 0.23, 0.32, cream)
    if (x > 4922 && len > 8) strip(0, len, 1, 3.6, 0.04, wall, 12, bays)
    return
  }
  if (id === 395183323) {
    face(len > 8 ? 12 : 0, 0, h, bays, 2)
    band(h - 0.36, 0, 0.22, 0.44, '#835f49')
    if (x > 4860 && len > 8) band(3.3, 0.53, 0.21, 1.3, iron)
    return
  }
  face(len > 6 ? 14 : 0, 0, h, bays)
  band(h - 0.3, 0, 0.58, 0.44, id === 395183324 ? '#4d7059' : cream)
  if (x > 4858) band(3, 0.74, 0.18, 1.7, id === 395183324 ? '#3b6153' : '#333b40')
}

export function theatreRoof(b, box) {
  if (b.id === 395183330) {
    // Wrap the galleries around the four street corners.
    const ring = b.p[0]
    for (let i = 0; i < 8; i += 2) {
      const x = ring[i],
        z = ring[i + 1],
        dx = x < b.cx ? -2.05 : 2.05,
        dz = z < b.cy ? -1.25 : 2.05
      for (const y of [5, 8.95, b.h])
        box(x + dx / 2, y, z + dz / 2, 2.11, 0.3, Math.abs(dz) + 0.05, y === b.h ? cream : brick)
      box(x + dx, 4.48, z + dz, 0.23, 8.96, 0.23, iron)
      box(x + dx, 12.1, z + dz, 0.32, 6.4, 0.32, cream)
    }
    // The equipment sits on the flat roof behind the dormers.
    for (const [x, z, count, dx, dz] of [
      [4916, 490, 7, 0, 4.1],
      [4926, 487.7, 8, 4, 0],
      [4956, 493, 5, 0, 4.2],
    ]) {
      for (let i = 0; i < count; i++) {
        box(x + dx * i, b.h + 0.43, z + dz * i, 1.82, 0.86, 1.68, '#d1d1c7')
        box(x + dx * i, b.h + 0.88, z + dz * i, 1.19, 0.07, 1.12, '#677681')
      }
    }
  }
  if (b.id === 395183332) {
    // Raised south terrace and narrow outdoor pool between the guest wings.
    box(4841.7, 2.5, 525.34, 31.83, 5, 10.17, '#494c50')
    // Storefront glazing and concrete piers below the pool deck.
    for (let i = 0; i <= 16; i++) {
      const x = 4825.9 + i * 1.98
      if (i < 16) box(x + 0.99, 2.11, 530.45, 1.94, 3.8, 0.1, '#496879')
      box(x, 2.24, 530.53, i % 4 ? 0.08 : 0.46, 4.47, i % 4 ? 0.14 : 0.45, iron)
      box(x, 5.78, 530.48, 0.063, 1.09, 0.075, iron)
    }
    box(4841.7, 3.25, 530.55, 31.9, 0.1, 0.11, iron)
    box(4841.7, 4.45, 530.74, 31.95, 0.24, 0.92, iron)
    box(4841.7, 6.34, 530.4, 32, 0.09, 0.14, iron)
    box(4841.7, 5.1, 525.3, 32, 0.21, 10.26, '#d9c5ac')
    box(4838.4, 5.23, 525.7, 18.4, 0.14, 4.9, '#fff5df')
    box(4838.4, 5.33, 525.7, 17.6, 0.13, 4.2, '#53bac7')
    box(4841.7, 5.8, 530.4, 32, 1.02, 0.12, '#94b2ba')
    for (let i = 0; i < 7; i++) box(4853, 7.8, 522.3 + i, 7.5, 0.15, 0.15, iron)
    for (const x of [4850, 4856]) for (const z of [522, 529]) box(x, 6.53, z, 0.18, 2.6, 0.18, iron)
    for (let i = 0; i < 5; i++) box(4849.5 + i * 1.5, 5.45, 527.8, 1.08, 0.34, 2.4, cream)
    for (const x of [4810, 4818, 4830, 4842, 4855, 4861, 4868]) box(x, 22.45, 505.6, 3, 0.89, 1.8, '#bcc1bf')
    for (let i = 0; i < 4; i++) box(4868, 22.58, 480 + i * 5, 4.2, 1.15, 2.3, '#adb4b6')
  }
  if (b.id === 388813369) {
    for (const [x, z, count] of [
      [4984, 421, 4],
      [5001, 428, 4],
    ])
      for (let i = 0; i < count; i++) {
        const Z = z + (i - 1.5) * 11
        for (const s of [-1, 1]) box(x, 11.74, Z + s * 3, 0.32, 2.3, 0.32, iron)
        box(x, 13, Z, 12.2, 0.3, 10.4, '#404d5e')
        for (let j = -2; j <= 2; j++) box(x + j * 2.3, 13.17, Z, 0.065, 0.05, 10.3, '#778895')
      }
  }
  if (b.id === 395183328) {
    box(4919.8, 4.5, 540.5, 9, 8.8, 0.26, '#324c5a')
    for (let i = 0; i < 5; i++) box(4915.8 + 2 * i, 4.5, 540.3, 0.1, 8.9, 0.14, iron)
    for (let i = 1; i < 4; i++) box(4919.8, i * 2.2, 540.3, 9, 0.12, 0.14, iron)
    box(4919.8, 3.8, 539.65, 7, 0.36, 1.8, '#d8c8b4')
    for (const x of [4916.5, 4923.1]) box(x, 1.94, 539, 0.36, 3.88, 0.4, '#d8c8b4')
    for (let i = 0; i < 4; i++) box(4925, 9.17, 554 + i * 7, 2.7, 0.82, 3.7, '#afb5b3')
  }
  if (b.id === 395183323 || b.id === 388814457) {
    const x = b.id === 395183323 ? 4851 : 4996,
      z = b.id === 395183323 ? 606 : 501
    for (let i = 0; i < 5; i++) box(x + i * 2.85, b.h + 0.22, z, 2.71, 0.38, 8, '#4d6067')
  }
}
