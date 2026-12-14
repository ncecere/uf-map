// SW 4th Avenue at the SW 6th Street circle. OSM ground floors, Esri
// aerial roof outlines, approximate heights from Trimark's exterior photos.
const ingenuity = 756768281,
  corner = 1012839649,
  panels = 1012839650,
  screens = 1012839651
const offices = {
  [ingenuity]: ['Ingenuity', '643', 4, 17.2],
  [corner]: ['606 & 612 Office Building', '606', 1, 4.8],
  [panels]: ['618 & 620 Office Building', '618', 1, 4.55],
  [screens]: ['706 Office Building', '706', 1, 4.2],
}

export function prepareSouth(city, area) {
  for (const b of city.buildings) {
    const site = offices[b.id]
    if (!site) continue
    const [n, no, lv, h] = site
    Object.assign(b, { n, address: no + ' SW 4th Ave', lv, h, k: 'office', form: 'innovationSouth', rs: 'flat' })
  }
  const pad = (k, x, z, X, Z) => {
    const p = [x, z, X, z, X, Z, x, Z]
    city.areas.push({ k, p: [p], a: Math.round(area(p)) })
  }
  // Preserve the OSM parking aisles and their procedural striping. Narrow
  // service drives through the rear lot should have no raised sidewalks.
  pad('paving', 4121, 654, 4189, 676)
  pad('parking', 4123, 647, 4136, 655)
  pad('paving', 4126, 692, 4171, 743)
  pad('grass', 4126, 720, 4141, 744)
  pad('grass', 4168, 703, 4170, 735)
  pad('grass', 4129.5, 702, 4132, 715)
  pad('paving', 4147, 742, 4168, 745)
  pad('grass', 4108, 707, 4113, 711)
  pad('grass', 4119, 728, 4125, 734)
  for (const r of city.roads) {
    const [x, z] = r.p
    if (r.k === 'service' && x > 4110 && x < 4160 && z > 610 && z < 684) r.lot = true
  }
  city.trees.push(
    4137, 627, 4137, 635, 4165, 626, 4174, 633, 4186, 639,
    4095, 698, 4096, 709, 4094, 724, 4091, 739, 4110, 709,
    4122, 731, 4130, 708, 4138, 747, 4171, 753, 4169, 761,
    4094, 759, 4105, 750, 4111, 761, 4117, 770, 4125, 786,
    4133, 784, 4140, 790, 4142, 776, 4150, 779, 4158, 798,
  )
}

const white = '#f2f1e9',
  metal = '#b6bec2',
  blue = '#41556c',
  brick = '#b35f48',
  red = '#d82e29',
  green = '#729147'

export function south(b, box, tri) {
  function glass(x, z, X, Z, lo, hi, bays = 1, levels = 1) {
    const a = [x, lo, z],
      p = [X, lo, Z],
      q = [X, hi, Z],
      d = [x, hi, z]
    tri(a, p, q, white, 5, [[0, levels], [bays, levels], [bays, 0]])
    tri(a, q, d, white, 5, [[0, levels], [bays, 0], [0, 0]])
  }
  function wing(x, z, X, Z, color, roof) {
    const u = (x + X) / 2,
      v = (z + Z) / 2
    box(u, b.h / 2 - 0.1, v, X - x, b.h - 0.2, Z - z, color)
    box(u, b.h - 0.1, v, X - x, 0.2, Z - z, roof)
  }
  if (b.id === ingenuity) {
    // Recessed stair between the white western core and the north entrance.
    wing(4141.9, 695.3, 4167.4, 739, white, white)
    wing(4132.8, 698.9, 4141.9, 717.4, white, '#e7e6df')
    wing(4138.7, 695.3, 4141.9, 698.9, metal, '#e4e5e5')
    wing(4141.9, 739, 4155.4, 742.5, white, '#e7e6df')
    glass(4138.6, 695.25, 4142, 695.25, 0, 17.05, 1, 4)
    glass(4138.6, 698.9, 4138.6, 695.25, 0, 17.05, 1, 4)
    glass(4142, 695.22, 4167.4, 695.22, 0, 16.85, 7, 4)
    glass(4132.74, 705.2, 4132.74, 707.7, 0.12, 16.5, 1, 4)
    glass(4141.82, 717.4, 4141.82, 739, 0.12, 16.5, 6, 4)
    glass(4155.4, 739.08, 4167.4, 739.08, 0.12, 16.5, 3, 4)
    box(4140.7, 4.29, 694.2, 10, 0.54, 2.5, white)
    box(4142.16, 10.72, 695.12, 0.86, 12.88, 0.72, white)
    // Rust-colored inset, two horizontal slot windows and a deep white frame.
    box(4156.5, 8.66, 695.11, 13, 8.5, 0.32, '#a4604d')
    for (const y of [7, 11.2]) glass(4150.1, 694.89, 4155.5, 694.89, y, y + 1.1, 2)
    box(4149.7, 8.68, 694.45, 1.25, 9.1, 2.24, blue)
    box(4149.7, 8.68, 693.29, 1.2, 9.12, 0.16, white)
    // SW 6th Street curtain wall. Horizontal sunbreaks span the central
    // two floors. Projecting slabs turn the corner to form end balconies.
    glass(4167.49, 695.3, 4167.49, 739, 0.1, 16.88, 11, 4)
    for (const y of [4.28, 8.48, 12.68, 16.9]) {
      const c = y === 8.48 ? blue : y === 12.68 ? '#637687' : metal
      box(4167.96, y, 717.15, 1.32, 0.86, 45.4, c)
      box(4155.04, y, 694.63, 26.65, 0.87, 1.18, c)
      box(4162.5, y, 739.63, 10.1, 0.87, 1.18, c)
    }
    for (let i = 0; i < 6; i++) box(4167.75, 6.33, 695.72 + i * 8.56, 0.66, 12.66, 0.73, blue)
    for (const y of [5.36, 9.56])
      for (let i = 0; i < 5; i++) box(4168.17, y + i * 0.6, 717.2, 0.55, 0.13, 36.8, '#788d97')
    for (const z of [694.1, 740.17]) {
      for (const y of [4.52, 8.72]) {
        for (const dy of [0.49, 1.18]) box(4165.17, y + dy, z, 6.17, 0.1, 0.09, white)
        for (let i = 0; i < 4; i++) box(4162.17 + 2 * i, y + 0.65, z, 0.08, 1.22, 0.09, metal)
      }
    }
    box(4169.04, 0.31, 718.7, 0.85, 0.62, 36.4, green)
    box(4157, 0.31, 691.86, 18, 0.62, 0.86, green)
    // Mechanical well set back from the outer parapet.
    box(4150.66, 17.28, 711.9, 14.1, 0.2, 21.85, '#878984')
    for (const x of [4143.6, 4157.72]) box(x, 18.1, 711.9, 0.32, 1.8, 22, metal)
    for (const z of [701, 722.8]) box(4150.66, 18.1, z, 14.2, 1.8, 0.31, metal)
    for (const x of [4147, 4153.6])
      for (const z of [704.85, 711.65, 718.4]) {
        box(x, 18.32, z, 4.22, 1.9, 5.38, '#cfcec4')
        for (const dz of [-1.16, 1.16]) box(x, 19.3, z + dz, 1.85, 0.11, 1.85, blue)
      }
  }
  if (b.id === corner) {
    wing(4165.7, 656, 4188, 672.3, brick, '#a29f93')
    for (const y of [3.8, 4.71]) box(4176.85, y, 664.15, 22.96, 0.19, 16.94, white)
    for (const z of [656, 672.3]) box(4176.85, 4.22, z, 22.7, 0.79, 0.4, white)
    for (const x of [4165.7, 4188]) {
      box(x, 4.22, 664.15, 0.4, 0.79, 16.3, white)
      for (const z of [658.5, 662.4, 666.3, 670])
        glass(x + Math.sign(x - 4177) * 0.05, z - 0.58, x + Math.sign(x - 4177) * 0.05, z + 0.58, 0.78, 3.18)
    }
    for (const x of [4167.4, 4170.2, 4172.9, 4175.7, 4178, 4180.3, 4183.5, 4186.1]) {
      const door = x === 4170.2 || x === 4183.5
      glass(x - 0.64, 672.36, x + 0.64, 672.36, door ? 0.08 : 0.75, door ? 3.5 : 3)
    }
    for (const x of [4166.9, 4172.4, 4178.5, 4185.9]) {
      box(x, 0.53, 674.54, 3.54, 1.06, 1.21, white)
      box(x, 0.99, 674.54, 3.78, 0.22, 1.46, '#fffdf1')
      box(x, 1.28, 674.54, 3.27, 0.4, 1.03, green)
    }
  }
  if (b.id === panels) {
    wing(4141, 656, 4163.6, 672.4, brick, white)
    for (const [x, X] of [[4141.45, 4148.7], [4149, 4163.13]]) {
      const width = X - x,
        u = (x + X) / 2
      box(u, 1.63, 672.51, width, 3.26, 0.26, '#c6beb4')
      box(u, 0.47, 672.6, width, 0.94, 0.28, '#604e4a')
      glass(x, 672.59, X, 672.59, 3.24, 3.93, Math.round(width / 3.5))
      box(u, 3.99, 672.65, width, 0.23, 0.67, white)
      for (const edge of [x, X]) box(edge, 2, 672.64, 0.22, 4, 0.62, white)
      const door = x < 4145 ? x + 3.55 : X - 3.63
      glass(door - 0.56, 672.82, door + 0.56, 672.82, 0, 3.26)
      box(door + (x < 4145 ? -1.06 : 1.06), 2.08, 672.69, 0.98, 2.29, 0.23, red)
      box(X - 1.41, 0.22, 674, 2.48, 0.44, 1.01, brick)
      box(X - 1.41, 0.57, 674, 2.34, 0.31, 0.91, green)
    }
    glass(4151.87, 672.82, 4153.5, 672.82, 0, 3.26)
    box(4155.65, 0.51, 672.77, 2.9, 0.84, 0.11, red)
    box(4150, 0.36, 674, 14, 0.72, 1, green)
  }
  if (b.id === screens) {
    wing(4122.3, 659.8, 4139, 672.3, '#ccc1ae', '#7a766e')
    wing(4127, 657, 4139, 659.8, '#ccc1ae', '#7f7a72')
    wing(4135.3, 655.4, 4139, 657, '#ccc1ae', '#88847a')
    // Yellow side entry and the three red steel sunshades.
    glass(4122.23, 666.44, 4122.23, 670.35, 0, 3.53)
    box(4121.48, 3.55, 668.36, 1.92, 0.3, 4.4, '#e7a33f')
    for (const z of [666.3, 670.4]) box(4120.74, 1.73, z, 0.22, 3.46, 0.22, '#e7a33f')
    box(4121.43, 2.79, 671.88, 0.32, 5.58, 2.45, metal)
    box(4121.43, 5.58, 671.88, 1.56, 0.18, 2.54, red)
    box(4121.22, 2.85, 673.13, 0.14, 4.45, 0.76, red)
    for (const x of [4126, 4131.2, 4136.4]) {
      box(x, 2.15, 672.35, 1.85, 3.8, 0.18, metal)
      box(x, 4.93, 673.24, 3.48, 0.16, 2.14, red)
      for (const dx of [-1.53, 1.53]) {
        const u = x + dx
        box(u, 2.45, 672.58, 0.12, 4.9, 0.12, red)
        tri([u, 0.33, 672.54], [u, 4.89, 674.1], [u, 4.89, 674.26], red)
        tri([u, 0.33, 672.54], [u, 4.89, 674.26], [u, 0.33, 672.7], red)
      }
    }
    box(4131, 0.33, 673.84, 15.9, 0.66, 1, green)
  }
}
