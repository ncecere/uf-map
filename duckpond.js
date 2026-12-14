// East bank of NE Boulevard. OSM outlines, ACPA stories and materials, Esri
// World Imagery, and the following exterior photographs reviewed 2026-12-14.
// 421 https://ssl.cdn-redfin.com/photo/118/bigphoto/179/GC544179_0.jpg
// 425 https://ssl.cdn-redfin.com/photo/118/bigphoto/297/GC545297_0.jpg
// 531 https://www.compass.com/homedetails/531-NE-Blvd-Gainesville-FL-32601/CKNQD_pid/ (photo 1)
// 515 https://www.apartments.com/515-ne-blvd-gainesville-fl/sn09ld5/
// The last listing describes a screened Craftsman porch. Its framing, paint
// and pitch are estimates. Dimensions elsewhere are scaled from the photos.
const homes = {
  // Street number, west edge index, walls, roof, eaves
  1015310763: [421, 6, '#f3e8d1', '#65676a', 3.6],
  1015310762: [425, 0, '#f2ebdd', '#45454a', 6.6],
  1015310764: [515, 1, '#b7c7bd', '#85888b', 3.9],
  1015310767: [531, 3, '#c3c6c6', '#776956', 3.65],
}

// Apply after the county and frontage passes. Each door below replaces the
// standard entrance and its canopy. The shared wall and roof passes still run.
export function prepareDuckpond(city, area) {
  for (const b of city.buildings) {
    const home = homes[b.id]
    if (!home) continue
    const [duck, edge, wall, roof, h] = home
    const p = b.p[0]
    if (duck === 421) {
      // The mapped front includes the covered porch. Pull the enclosure
      // back under the clipped gable to keep the veranda off the sidewalk.
      p[12] = 5325.4
      p[14] = 5325.2
      b.a = Math.round(area(p))
      b.cx = 5333.5
      b.footprint = 'aerial'
    }
    const i = 2 * edge,
      j = (i + 2) % p.length
    const facing = Math.atan2(p[i + 1] - p[j + 1], p[j] - p[i])
    Object.assign(b, { duck, wall, roof, h, facing })
    delete b.porch
    delete b.front
  }
}

export function duckpond(b, box, tri) {
  if (!b.duck) return
  const { h, roof, wall, facing } = b
  const p = b.p[0],
    i = 2 * homes[b.id][1],
    j = (i + 2) % p.length
  const x = (p[i] + p[j]) / 2,
    z = (p[i + 1] + p[j + 1]) / 2
  const w = Math.hypot(p[j] - p[i], p[j + 1] - p[i + 1])
  const s = Math.sin(facing),
    c = Math.cos(facing)
  // u increases to the viewer's right, d towards the boulevard.
  const at = (u, y, d) => [x + c * u + s * d, y, z - s * u + c * d]
  const part = (u, y, d, W, H, D, color) => box(...at(u, y, d), W, H, D, color, facing)
  const cream = '#fff7e8',
    iron = '#353639',
    brick = '#955440',
    glass = '#324959'
  const pane = (u, y, width, height, color = cream) => {
    part(u, y, 0.1, width + 0.2, height + 0.2, 0.12, color)
    part(u, y, 0.17, width, height, 0.06, glass)
    part(u, y, 0.21, width, 0.06, 0.05, color)
    const n = Math.round(width / 0.45)
    for (let i = 1; i < n; i++) part(u + width * (i / n - 0.5), y, 0.21, 0.04, height, 0.05, color)
  }
  const door = (u, color) => {
    part(u, 1.54, 0.1, 1.28, 2.32, 0.15, cream)
    part(u, 1.52, 0.19, 1.04, 2.16, 0.08, color)
    part(u, 2.29, 0.24, 0.77, 0.36, 0.05, glass)
  }
  const steps = (u, d, color) => {
    for (let i = 0; i < 3; i++) part(u, 0.08 * (3 - i), d + 0.17 + i * 0.32, 2, 0.16 * (3 - i), 0.36, color)
  }
  function plane(a, b, c, d, color = roof, kind = 7) {
    tri(a, b, c, color, kind)
    tri(a, c, d, color, kind)
  }
  // Replace only the west wall's repeated window pattern.
  part(0, h / 2, 0.02, w, h, 0.07, wall)
  if (b.duck === 531) {
    // Cape Cod. The second floor is inside the steep, side-gabled roof.
    const peak = h + 4.55
    for (const sign of [-1, 1]) {
      const u = (sign * w) / 2
      plane(
        at(-5.34, h, -6.25 + sign * 6.56),
        at(5.34, h, -6.25 + sign * 6.56),
        at(5.34, peak, -6.25),
        at(-5.34, peak, -6.25),
      )
      tri(at(u, h, 0), at(u, peak, -6.25), at(u, h, -12.5), wall)
      part(u, h / 2, -6.25, 0.13, h, 12.5, wall)
      for (const [d, y] of [
        [-2, 1.8],
        [-4, 1.8],
        [-6.25, 5.45],
      ]) {
        part(u, y, d, 0.2, 1.65, 1.15, cream)
        part(u, y, d, 0.25, 1.46, 0.93, glass)
        part(u, y, d, 0.29, 0.07, 0.93, cream)
      }
      pane(sign * 3.02, 1.94, 1.16, 1.68, '#843e34')
      part(u, h / 2, 0.08, 0.16, h, 0.18, cream)
    }
    part(0, 3.26, 0.08, w, 0.52, 0.18, cream)
    part(-0.75, peak, -6.2, 0.74, 1.65, 0.78, brick)
    part(-0.75, peak + 0.84, -6.2, 0.88, 0.14, 0.9, '#674638')
    door(0, '#883526')
    steps(0, 0.22, brick)
  } else if (b.duck === 425) {
    // Painted brick, north chimney, iron gallery over the south half.
    part(-4.65, 4.05, -4, 0.95, 8.1, 1.05, wall)
    part(-4.65, 8.13, -4, 1.02, 0.19, 1.16, iron)
    pane(-2.44, 1.86, 2.87, 2.04)
    for (const [u, y, width] of [
      [-3.42, 5.1, 0.92],
      [-1.56, 5.1, 0.92],
      [2.97, 5.1, 1.34],
      [2.97, 1.83, 1.69],
    ]) {
      pane(u, y, width, 1.58)
      for (const sign of [-1, 1]) part(u + sign * (width / 2 + 0.32), y, 0.16, 0.38, 1.68, 0.13, iron)
    }
    door(0.49, '#733e32')
    part(0.49, 4.71, 0.11, 1.12, 2.28, 0.14, cream)
    part(0.49, 4.7, 0.2, 0.95, 2.18, 0.1, iron)
    steps(0.49, 0.85, brick)
    part(2.25, 0.23, 0.46, 5.12, 0.46, 1.04, brick)
    part(2.25, 3.45, 0.92, 5.16, 0.23, 1.94, cream)
    part(2.25, h, 0.95, 5.35, 0.19, 2.22, iron)
    for (const u of [-0.19, 1.75, 4.68]) part(u, h / 2, 1.76, 0.09, h, 0.09, iron)
    part(2.25, 4.37, 1.76, 4.98, 0.07, 0.09, iron)
    for (let i = 0; i < 24; i++) part(-0.1 + 0.2 * i, 3.95, 1.76, 0.04, 0.84, 0.04, iron)
  } else if (b.duck === 421) {
    // Shallow clipped front gable and continuous porch / porte-cochère.
    door(0.6, '#79553b')
    for (const u of [-3.2, 2.95]) pane(u, 1.93, 1.85, 1.64)
    plane(at(-5.55, h, 0.2), at(-1.88, 5.13, 0.2), at(1.88, 5.13, 0.2), at(5.55, h, 0.2), wall, 0)
    for (const sign of [-1, 1])
      plane(
        at(sign * 5.8, h, 0.65),
        at(sign * 1.9, 5.19, 0.65),
        at(sign * 1.9, 5.19, -4.1),
        at(sign * 5.8, h, -4.1),
      )
    plane(at(-1.9, 5.19, 0.65), at(1.9, 5.19, 0.65), at(1.9, 5.19, -4.1), at(-1.9, 5.19, -4.1))
    plane(at(-5.55, h, -4.1), at(-1.88, 5.18, -4.1), at(1.88, 5.18, -4.1), at(5.55, h, -4.1), wall, 0)
    part(3.92, 4.43, -3.9, 0.64, 1.85, 0.81, wall)
    part(0, 4.59, 0.25, 1.29, 0.7, 0.15, iron)
    for (let i = 0; i < 5; i++) part(0, 4.3 + 0.14 * i, 0.35, 1.29, 0.04, 0.08, '#938b7e')
    part(1.96, 0.23, 1.31, 6.74, 0.46, 2.7, '#baa995')
    for (let i = 0; i < 3; i++)
      part(-1.55 - 0.32 * i, 0.08 * (3 - i), 1.22, 0.35, 0.16 * (3 - i), 1.62, brick)
    part(1.96, 0.58, 2.5, 6.74, 0.5, 0.24, wall)
    part(3.9, 3.46, 1.36, 11.58, 0.28, 3.28, cream)
    part(3.9, 3.66, 1.36, 11.72, 0.14, 3.43, roof)
    for (const u of [-1.4, 5.27, 9.2]) {
      part(u, 1.68, 2.48, 0.54, 3.36, 0.54, wall)
      part(u, 3.19, 2.48, 0.72, 0.17, 0.72, cream)
    }
    part(9.2, 1.68, 0, 0.54, 3.36, 0.54, wall)
  } else {
    // 515, full-width screened bungalow porch.
    door(0, '#604539')
    steps(0, 2.5, '#ad9f8d')
    part(0, 0.24, 1.25, 9.48, 0.48, 2.55, brick)
    for (const sign of [-1, 1]) {
      part(sign * 2.67, 1.91, 2.26, 3.91, 2.67, 0.06, '#506262')
      part(sign * 4.59, 1.91, 1.19, 0.07, 2.67, 2.19, '#506262')
      part(sign * 2.67, 1.25, 2.33, 3.91, 0.12, 0.14, cream)
      for (const u of [0.76, 2.65, 4.59]) part(sign * u, 1.91, 2.3, 0.18, 2.88, 0.21, cream)
    }
    part(0, 3.3, 1.25, 9.75, 0.21, 2.89, cream)
    plane(at(-4.98, 3.42, 2.78), at(4.98, 3.42, 2.78), at(4.98, 4.04, -0.4), at(-4.98, 4.04, -0.4))
  }
}
