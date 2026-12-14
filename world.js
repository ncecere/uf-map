import { prepareMidtown } from './midtown.js'
// Keep the original northwest origin for UF models, shared links and location lookup.
export const campusEast = 3676.5
export const campusSouth = 2432.6
export const mapWest = -1600
export const mapEast = 8130
export const mapWidth = mapEast - mapWest
// Signed z keeps existing camera links and campus artwork in place.
export const mapNorth = -2450
export const mapSouth = 3780
export const mapDepth = mapSouth - mapNorth
export const inCampus = (x, z) => x >= 0 && x <= campusEast && z >= 0 && z <= campusSouth
export const margin = 38
export const width = mapWidth + 2 * margin
export const depth = mapDepth + 2 * margin

export function project(lon, lat) {
  return [((lon + 82.3745) * campusEast) / 0.038, ((29.6545 - lat) * campusSouth) / 0.022]
}

export function combine(campus, city) {
  const data = {
    ...campus,
    canopy: city.canopy,
    treeHeights: city.treeHeights,
    campusTreeCount: campus.trees.length / 2,
  }
  for (const layer of ['buildings', 'areas', 'roads', 'paths', 'streams', 'trees', 'pois'])
    data[layer] = campus[layer].concat(city[layer])
  prepareMidtown(data)
  return data
}

export function unproject(x, z) {
  return [-82.3745 + (x * 0.038) / campusEast, 29.6545 - (z * 0.022) / campusSouth]
}
