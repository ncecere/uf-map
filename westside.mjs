// Westside Recreation Center, 1001 NW 31st Drive (approx. x210–490, z-955 to -565).
// Footprints come from OpenStreetMap; finishes, heights and the land cover missing
// from OSM come from Esri World Imagery. Call after OSM import, before style(b).
// Surface patches only: nothing here touches the road or path networks.
const round = (v) => Math.round(v * 10) / 10
function area(p) {
  let s = 0
  for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) s += p[j] * p[i + 1] - p[i] * p[j + 1]
  return Math.abs(s / 2)
}
const centre = (p) => {
  let x = 0,
    z = 0
  for (let i = 0; i < p.length; i += 2) (x += p[i]), (z += p[i + 1])
  return [x / (p.length / 2), z / (p.length / 2)]
}
const within = (a) => {
  const [x, z] = centre(a.p[0])
  return x > 205 && x < 495 && z > -960 && z < -560
}
const tan = '#d6c3a0',
  cream = '#e2d8c4',
  white = '#ecebe6',
  grey = '#8d9194',
  green = '#4f6b52'
// OSM way id → form, levels, height (m), wall, roof.
const finishes = {
  475984908: { lv: 1, h: 6.5, wall: tan, roof: grey }, // recreation centre / gym under the oaks
  475984909: { lv: 1, h: 5, wall: cream, roof: white }, // pool bathhouse, bright white roof
  1023688682: { lv: 1, h: 4, wall: cream, roof: '#c9cbc8' }, // pool office on the north deck
  1023688899: { lv: 1, h: 3.5, wall: cream, roof: grey, form: 'plain' }, // pump room
  1007846521: { lv: 1, h: 4, wall: tan, roof: green, form: 'plain' }, // picnic shelter
}
export function westside(city) {
  for (const b of city.buildings) {
    const s = finishes[b.id]
    if (s) Object.assign(b, { form: 'city', ...s })
  }
  for (const a of city.areas) {
    if (!within(a)) continue
    // Eight blue hard courts in two rows of four, long axis north–south.
    if (a.sport === 'tennis') {
      a.surface = '#3e5f9a'
      // The OSM rings include the ends of the net between the four corners.
      if (a.p[0].length === 12) a.p[0] = [0,1,2,3,6,7,8,9].map(i=>a.p[0][i])
    }
    // Two full basketball courts side by side, long axis north–south.
    else if (a.sport === 'basketball') Object.assign(a, { courts: 2, crosswise:true, surface: '#c4c2b8' })
    else if (a.sport === 'racquet') a.surface = '#b9b7ae'
    else if (a.sport === 'skateboard') a.surface = '#b3b1a8'
    // The pool's sports_centre outline is the concrete deck around the 50 m pool.
    else if (a.sport === 'swimming' && a.k !== 'pool') a.k = 'paving'
    // Tennis Academy grounds: the green acrylic surround between the courts.
    else if (a.n === 'Gainesville Tennis Academy') a.k = 'court'
  }
  for (const [k, p] of [
    // West lot off NW 34th Street, two bays of 90° stalls.
    ['parking', [229, -754, 258, -754, 258, -700, 253, -652, 232, -652, 229, -700]],
    // East lot: one angled strip along NW 31st Drive west of the roundabout.
    ['parking', [438, -789, 453, -789, 488, -709, 476, -702, 452, -748]],
    // Blue shade sails over the south pool deck.
    ['paving', [362, -766, 420, -766, 420, -755, 362, -755]],
    // Open lawn north of the playground and the dry turf west of the basketball courts.
    ['grass', [232, -800, 268, -800, 268, -757, 232, -757]],
    ['grass', [292, -708, 321, -708, 321, -680, 292, -680]],
    // Oak hammock between the tennis complex and the pool.
    ['wood', [303, -862, 362, -862, 362, -812, 340, -808, 303, -812]],
    // Tree belt around the two south diamonds, outside their fences.
    [
      'wood',
      [
        290, -700, 318, -700, 320, -680, 328, -660, 340, -643, 358, -631, 380, -628, 412, -630, 432, -633, 452,
        -643, 465, -657, 474, -680, 476, -700, 486, -700, 486, -567, 290, -567,
      ],
    ],
    // Strip of pines along NW 34th Street.
    ['wood', [213, -860, 227, -860, 227, -760, 222, -620, 214, -620]],
    // Tree belt east of the big diamond's outfield.
    ['wood', [470, -950, 486, -950, 486, -800, 470, -808]],
  ])
    city.areas.push({ k, p: [p.map(round)], a: Math.round(area(p)) })
}
