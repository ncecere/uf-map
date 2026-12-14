// Alachua County Schools Administration Building (Kirby-Smith Center, 620 E University Ave)
// and adjoining park block (approx. x5240–5495, z148–272). Footprints come from OpenStreetMap;
// finishes, roof shape and ground cover follow Esri World Imagery and Wikimedia Commons street photography.
// Call after OSM import, before land classification and roof building.
function area(p) {
  let s = 0
  for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) s += p[j] * p[i + 1] - p[i] * p[j + 1]
  return Math.abs(s / 2)
}

const buildings = {
  // Alachua County Schools Administration Building / historic Kirby-Smith School (1900, 2-story painted cream brick, dark charcoal hipped roof)
  1007441621: {
    lv: 2,
    h: 9,
    wall: '#e3d8be',
    roof: '#5c6063',
    rs: 'hipped',
    an: 'Kirby-Smith Center',
    address: '620 E University Ave',
  },
}

// Two compact elementary-school basketball courts west of the front lot have weathered grey-green asphalt.
const courts = new Set([1051932208, 1051932209])

export function northeastSchool(city) {
  for (const b of city.buildings) {
    const s = buildings[b.id]
    if (!s) continue
    Object.assign(b, { form: 'city', ...s })
  }
  for (const a of city.areas) {
    if (courts.has(a.way)) Object.assign(a, { surface: '#79817a', compact: true })
    // OSM way 1064854139 east of the east lot carries both amenity=parking and landuse=grass;
    // Esri imagery confirms it is an open grass field (overflow turf), not asphalt.
    if (a.way === 1064854139) a.k = 'grass'
  }
  for (const [k, p] of [
    // Front entry courtyard plaza between the center and southeast wings.
    ['paving', [5364, 213, 5387, 213, 5387, 232, 5364, 232]],
    // Full paved south parking lot (OSM maps only the central stalls).
    ['parking', [5327, 238, 5334, 232, 5387, 232, 5387, 237, 5416, 237, 5416, 256, 5342, 257, 5327, 257]],
    // North and south extensions of the east parking strip along NE 2nd Ave and the cross drive.
    ['parking', [5428, 152, 5446, 152, 5446, 170, 5428, 170]],
    ['parking', [5428, 246, 5446, 246, 5446, 256, 5428, 256]],
    // Paved mechanical/service yard north of the northeast wing.
    ['paving', [5397, 153, 5426, 153, 5426, 167, 5397, 167]],
    // Open sunlit grass clearing in the adjoining west park (OSM way 1050340764).
    ['grass', [5272, 205, 5296, 204, 5298, 256, 5274, 258]],
    // Mature oak canopy belts inside the west park and along the E University Ave frontage.
    ['wood', [5247, 165, 5274, 172, 5276, 204, 5266, 225, 5268, 262, 5245, 263]],
    ['wood', [5280, 185, 5324, 184, 5325, 235, 5300, 236, 5295, 212, 5280, 204]],
    ['wood', [5269, 246, 5300, 244, 5300, 267, 5268, 267]],
    ['wood', [5356, 257, 5414, 256, 5416, 268, 5356, 268]],
    ['wood', [5408, 218, 5424, 218, 5424, 248, 5408, 248]],
  ])
    city.areas.push({ k, p: [p], a: Math.round(area(p)) })
}
