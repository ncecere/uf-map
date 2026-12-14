// Public recreation sites and the school district service lot.
export function civicDetails(box, areas) {
  // Citizens Field at Milton Lewis Stadium, stands face one another.
  for (const side of [-1, 1]) {
    for (let i = 0; i < 10; i++) {
      const x = 6585.5 + side * (31.8 + 1.68 * i),
        h = 0.7 + i * 0.48
      box(x, h / 2, -815.6, 1.72, h, 74, '#c3bcb1')
      for (let j = -2; j <= 2; j++) box(x, h + 0.1, -815.6 + j * 14.8, 0.87, 0.21, 13.4, '#dad6ca')
    }
    for (const z of [-838, -795]) box(6585.5 + side * 45, 5.4, z, 3, 1.4, 8, '#e3e3d8')
  }
  for (const x of [5139, 5157, 5182]) {
    box(x, 0.09, -1296.6, 5.75, 0.18, 4.57, '#dedaca')
    box(x, 0.19, -1296.6, 5.26, 0.06, 4.08, '#849963')
  }
  for (const a of areas) {
    if (a.sport !== 'pickleball' || a.p[0][1] > -1200 || a.p[0][0] < 5090 || a.p[0][0] > 5165) continue
    const [x, z, X, , , Z] = a.p[0]
    box((x + X) / 2, 0.48, (z + Z) / 2, 6.6, 0.91, 0.06, '#2e4246')
    box((x + X) / 2, 0.96, (z + Z) / 2, 6.6, 0.07, 0.08, '#f5f6e8')
  }
  for (const [x, z, a] of [
    [5223, -1279, 0],
    [5250, -1307, 1.57],
    [5339, -1302, -0.78],
    [5359, -1302, 0.78],
    [5296, -1241, -0.78],
    [5318, -1241, 0.78],
    [5213, -1248, 0],
  ]) {
    box(x, 3.2, z, 4.5, 0.36, 9, '#3a618d', a)
    for (const i of [-1, 1])
      for (const j of [-1, 1])
        box(
          x + i * 1.8 * Math.cos(a) + j * 4 * Math.sin(a),
          1.6,
          z + j * 4 * Math.cos(a) - i * 1.8 * Math.sin(a),
          0.19,
          3.2,
          0.19,
          '#b0b4b2',
        )
  }
  // Representative parked school buses. Keep the drive aisles free.
  function bus(x, z, a) {
    box(x, 0.87, z, 10.6, 1.45, 2.6, '#f1ab30', a)
    box(x, 2.03, z, 10.4, 1.03, 2.56, '#374556', a)
    box(x, 2.67, z, 10.5, 0.28, 2.68, '#f4eee0', a)
    for (let i = -4; i <= 4; i++)
      box(x + i * Math.cos(a), 2, z - i * Math.sin(a), 0.13, 1.04, 2.61, '#e99e27', a)
  }
  for (let i = 0; i < 8; i++) bus(7198, 341 + i * 5.6, 0.83)
  for (let i = 0; i < 6; i++) bus(7072 + i * 4.1, 422, 1.57)
  for (let i = 0; i < 6; i++) bus(7070, 510 + i * 5.4, -0.38)
  for (let i = 0; i < 7; i++) bus(7226, 592 + i * 5.3, -0.28)
}
