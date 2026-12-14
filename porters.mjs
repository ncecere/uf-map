// Porters neighborhood: the small park block with the outdoor basketball court
// (OSM pitch 1006233619, x4578–4596 z825–851) east of SW 2nd Terrace, between
// SW 5th and SW 6th Avenues. Patches were traced from Esri World Imagery
// (bbox x4480–4680 z740–940, 4 px/m). The court itself, its lines and the OSM
// park outline are left alone. Call after OSM import, before areas are sorted.
function area(p) {
  let s = 0
  for (let i = 0, j = p.length - 2; i < p.length; i += 2) {
    s += p[j] * p[i + 1] - p[i] * p[j + 1]
    j = i
  }
  return Math.abs(s / 2)
}
const patches = [
  // Live-oak canopy over the park's east edge, between the court and the house lots.
  ['wood', [4597, 821, 4609, 821, 4609, 880, 4598, 880, 4597, 866]],
  // Single oak southwest of the court, kept clear of the court and the road edge.
  ['wood', [4574, 852, 4585, 852, 4585, 865, 4574, 865]],
  // Pale concrete strip west of SW 2nd Terrace, in front of Porters Community Center.
  ['paving', [4560, 822, 4566, 822, 4566, 857, 4560, 857]],
]
export function porters(city) {
  for (const [k, p] of patches) city.areas.push({ k, p: [p], a: Math.round(area(p)) })
}
