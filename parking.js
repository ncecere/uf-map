import { eastRows } from './east-campus.js'
// Surveyed visually against the Innovation Square aerial view. Coordinates
// describe runs of stripes, not an inventory of current spaces or permits.
// Each row is [left, right, centre z, number of bays, optional hatched bays].
export const hubRows = [
  [3955, 3987.9, 544.3, 12],
  [3990.5, 4015.3, 544.3, 9, [3, 5]],
  [4018.1, 4056.6, 544.3, 14],
  [3955, 4001.8, 556.3, 17],
  [4015.5, 4062.2, 556.5, 17],
  [4096, 4120.8, 482.9, 9],
  [4123.8, 4148.6, 482.7, 9],
  [4151.5, 4173.5, 482.7, 8],
  [4101, 4161.5, 496.9, 22],
  [4164.5, 4181, 496.9, 6],
  [4101, 4142.2, 507.1, 15],
  [4145, 4164.3, 507.1, 7],
  [4167, 4180.8, 507.1, 5],
  [4101, 4142.2, 517.5, 15],
  [4145, 4178, 517.5, 12],
  [4099, 4115.5, 527.1, 6],
]
export function hubParking(box) {
  const paints = ['#e3e6e4', '#3d535f', '#f7f7ed', '#9e4b3f', '#7e888c', '#354157']
  for (const [x, end, z, count, hatched = []] of hubRows) {
    const step = (end - x) / count
    for (let i = 0; i <= count; i++) {
      const X = x + i * step
      box(X, 0.055, z, 0.14, 0.08, 5.04, '#fffff2')
      if (i === count) continue
      const cx = X + step / 2
      if (hatched.includes(i)) {
        for (let j = -2; j <= 2; j++) box(cx, 0.055, z + j * 0.83, 2.71, 0.08, 0.16, '#fcf7e4', -0.32)
        continue
      }
      // Sparse, repeatable occupancy. Keep pedestrian links and islands clear.
      const seed = Math.floor(cx * 97 + z * 153)
      if (seed % 11 > 3 || (z > 553 && Math.abs(cx - 4008.6) < 7.5)) continue
      const color = paints[seed % paints.length]
      box(cx, 0.57, z, 1.87, 0.99, 4.48, color)
      box(cx, 1.17, z, 1.73, 0.56, 2.83, '#415162')
      box(cx, 1.51, z, 1.63, 0.15, 2.02, color)
    }
  }
}

// The short runs on SE 1st Street and at Sun Center have no mapped parking
// aisles. Each row starts at its first stripe. Angles are measured from north.
export const theatreRows = [
  // x, z, bay count, step east, step south, car angle
  [4884, 487, 9, 0.03, 3.72, 0.78],
  [4949.1, 552, 11, 0, 2.85, Math.PI / 2],
  [4948.5, 602, 14, 0, 2.78, Math.PI / 2],
  [4959.2, 602, 16, 0, 2.8, Math.PI / 2],
  [4806.3, 585, 6, 0, 2.85, Math.PI / 2],
  [4818.7, 588, 5, 0, 2.8, Math.PI / 2],
  [4813, 578.8, 6, 2.83, 0, 0],
  [4844, 622.1, 10, 2.85, -0.06, 0],
]
// Tom Petty Park has two access aisles flanking the shaded central island.
const parkRows = [-1314.6, -1302.8, -1290.4, -1278.8].map((z) => [5133, z, 20, 2.83, 0, 0])
// East University public lots. Leave a gap around the central islands.
const eastWest = Math.PI / 2
export const civicRows = [
  [5056.4, 318, 14, 0, 2.8, eastWest],
  [5068, 318, 12, 0, 2.8, eastWest],
  [5078.2, 318, 12, 0, 2.8, eastWest],
  [5019.5, 302, 18, 0, 2.85, eastWest],
  [5057.5, 398, 7, 0, 2.8, eastWest],
  [5070, 398, 7, 0, 2.8, eastWest],
  [5057.5, 426, 8, 0, 2.8, eastWest],
  [5070, 426, 8, 0, 2.8, eastWest],
  [5094.4, 401, 17, 0, 2.8, eastWest],
  [5169.9, 401, 16, 0, 2.85, eastWest],
  [4908.3, 207, 12, 0, 2.84, eastWest],
  [4937.3, 207, 10, 0, 2.8, eastWest],
  [4908, 146.8, 9, 2.8, 0, 0],
  [4908, 160, 9, 2.8, 0, 0],
  [4988, 146, 13, 2.8, 0, 0],
  [4988, 158, 13, 2.8, 0, 0],
  [5054, 211.7, 19, 2.8, 0, 0],
  [5054, 224, 19, 2.8, 0, 0],
  [4922, 376, 11, 3.28, 0, -0.49],
]
// Parking aisles around Ayers and between Infinity Hall and 800 Second.
// The gap between the north rows clears the entrance from SW 8th Street.
export const innovationRows = [
  [4036, 290, 13, 2.83, 0, 0],
  [4076, 290, 13, 2.82, 0, 0],
  [4117, 290, 4, 2.82, 0, 0],
  [4046, 304, 10, 2.81, 0, 0],
  [4076, 304, 14, 2.82, 0, 0],
  [4117, 304, 4, 2.82, 0, 0],
  [4046, 309, 10, 2.81, 0, 0],
  [4076, 309, 14, 2.82, 0, 0],
  [4089, 325, 10, 0, 2.75, eastWest],
  [4095, 325, 10, 0, 2.75, eastWest],
  [4089, 362, 10, 0, 2.75, eastWest],
  [4095, 362, 10, 0, 2.75, eastWest],
  [4089, 395, 5, 0, 2.75, eastWest],
  [4095, 395, 5, 0, 2.75, eastWest],
  [4107, 380, 9, 2.8, 0, 0],
  [4107, 387, 9, 2.8, 0, 0],
  [4107, 400, 9, 2.8, 0, 0],
  [4107, 407, 9, 2.8, 0, 0],
  [4107, 419.5, 9, 2.8, 0, 0],
  [4107, 427, 9, 2.8, 0, 0],
  [4107, 438, 10, 2.8, 0, 0],
  [3890, 385, 6, 0, 2.8, eastWest],
  [3902, 385, 6, 0, 2.8, eastWest],
  [3913, 423, 8, 0, 2.8, eastWest],
  [3925, 423, 7, 0, 2.8, eastWest],
]
export function markedParking(box) {
  const paints = ['#f2f0e9', '#3b4851', '#577185', '#a15340', '#e8eaea']
  for (const [x, z, count, dx, dz, a] of [...theatreRows, ...parkRows, ...civicRows, ...innovationRows, ...eastRows]) {
    for (let i = 0; i <= count; i++) {
      const X = x + dx * i,
        Z = z + dz * i
      box(X, 0.042, Z, 0.13, 0.07, 4.92, '#ede9d8', a)
      const seed = (Math.floor(X * 97 + Z * 153) ^ Math.imul(i, 2137)) >>> 0
      if (i === count || seed % 11 > 4) continue
      const c = paints[seed % paints.length]
      box(X + dx / 2, 0.54, Z + dz / 2, 1.86, 0.99, 4.42, c, a)
      box(X + dx / 2, 1.18, Z + dz / 2, 1.74, 0.55, 2.96, '#435464', a)
      box(X + dx / 2, 1.48, Z + dz / 2, 1.64, 0.13, 1.96, c, a)
    }
  }
}
