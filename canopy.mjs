import { readFile } from 'node:fs/promises'
import { gunzipSync } from 'node:zlib'
import { mapWest, mapNorth, mapSouth, mapDepth, mapWidth, project } from './world.js'
import { GridIndex, pointInRings, ringBBox } from './network/grid.js'

// The city's Landsat classification describes canopy patches, not individual
// trees. Intersect rows with all rings (including holes) before sampling.
const url =
  'https://services2.arcgis.com/Zzhtlau4ccHkQgTu/ArcGIS/rest/services/COG_TreeCover_AllYears_2/FeatureServer/0/query?where=year%3D2022&geometry=-82.3917,29.6198,-82.2900,29.6775&geometryType=esriGeometryEnvelope&inSR=4326&outSR=4326&geometryPrecision=6&f=geojson'
export async function canopy(city, campus, file) {
  const cover = file ? JSON.parse(await readFile(file)) : await (await fetch(url)).json()
  if (!cover.features?.length || cover.properties?.exceededTransferLimit) throw Error('Incomplete tree cover')
  city.meta.canopy = 'City of Gainesville, 2022 tree cover (ArcGIS b8e311fe79d14f9ba40627ef4b9a798e)'
  const rows = Array.from({ length: Math.ceil(mapDepth / 10) }, () => [])
  for (const { geometry } of cover.features) {
    const polys = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates
    for (const poly of polys)
      for (const ring of poly) {
        const pts = ring.map(([lon, lat]) => {
          const [x, z] = project(lon, lat)
          return [x, z - mapNorth]
        })
        for (let i = 1; i < pts.length; i++) {
          const [x, y] = pts[i - 1],
            [X, Y] = pts[i]
          const start = Math.max(0, Math.ceil((Math.min(y, Y) - 5) / 10))
          for (let j = start; j < rows.length && j * 10 + 5 < Math.max(y, Y); j++)
            rows[j].push(x + ((X - x) * (j * 10 + 5 - y)) / (Y - y))
        }
      }
  }
  // CHMv2 is a height estimate, not a trunk inventory. Sample at most one
  // crown per 10 m cell, preferring shaded ground over pavement and roofs.
  const heights = gunzipSync(await readFile(new URL('./canopy-height.gz', import.meta.url)))
  if (heights.length !== (mapDepth * mapWidth) / 25) throw Error('Rebuild canopy-height.gz for these bounds')
  city.meta.canopyHeight =
    'WRI and Meta CHMv2 (2026), source imagery © 2016 Vantor, CC BY 4.0. Adapted to 5 m cells. https://registry.opendata.aws/dataforgood-fb-forestsv2/'
  function height(x, z) {
    return heights[Math.floor((z - mapNorth) / 5) * (mapWidth / 5) + Math.floor((x - mapWest) / 5)] || 0
  }
  const areas = new GridIndex(48),
    planted = new GridIndex(12)
  const hard = new Set([
    'pool',
    'water',
    'pitch',
    'running',
    'track',
    'paving',
    'court',
    'plaza',
    'brickPlaza',
    'parking',
    'yard',
    'sand',
    'fountain',
    'bleachers',
    'play',
    'construction',
    'fairway',
    'green',
    'tee',
    'farm',
  ])
  for (const layer of [city, campus]) {
    for (const a of layer.areas) areas.insert(ringBBox(a.p[0]), a)
    for (const b of layer.buildings) areas.insert(ringBBox(b.p[0]), { k: 'building', p: b.p })
    for (let i = 0; i < layer.trees.length; i += 2) {
      const x = layer.trees[i],
        z = layer.trees[i + 1]
      planted.insert([x, z, x, z], { x, z })
    }
  }
  city.treeHeights = []
  for (let i = 0; i < city.trees.length; i += 2)
    city.treeHeights.push(height(city.trees[i], city.trees[i + 1]))
  const samples = []
  for (let j = 0; j < rows.length; j++) {
    const row = rows[j].sort((a, b) => a - b)
    let crossing = 0
    for (let i = mapWest / 10; i < (mapWest + mapWidth) / 10; i++) {
      // Stable local seed so changes to one block do not move trees elsewhere.
      let seed = Math.imul(i + 1, 73856093) ^ Math.imul(j + 1, 19349663)
      const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
      while (row[crossing] < i * 10 + 5) crossing++
      const covered = crossing % 2 === 1
      for (let attempt = 0; attempt < 2; attempt++) {
        const x = i * 10 + 1 + Math.floor(rand() * 8),
          z = mapNorth + j * 10 + 1 + Math.floor(rand() * 8)
        if (z >= mapSouth) continue
        const h = height(x, z)
        if (h < 3 && !covered) continue
        const polygons = areas.query(x, z, x, z).filter((a) => pointInRings(x, z, a.p))
        if (polygons.some((a) => hard.has(a.k) || a.k === 'building' || a.track)) continue
        const woods = polygons.some((a) => a.k === 'wood'),
          wet = polygons.some((a) => a.k === 'wetland')
        // The park's open event lawn and newly constructed play areas take
        // precedence over older imagery. Other parks can contain tall forest.
        if (!woods && !wet && polygons.some((a) => a.n === 'Depot Park' || a.k === 'grass')) continue
        if (planted.query(x - 7, z - 7, x + 7, z + 7).some((p) => Math.hypot(p.x - x, p.z - z) < 7)) continue
        if (h < 3 && !(woods && covered)) continue
        if (h < 7 && !woods && !covered && rand() < 0.5) continue
        const scale = wet ? 0.55 : h < 3 ? 0.92 : Math.min(1.45, 0.52 + h * 0.043)
        samples.push(x, z, Math.round(scale * 100) / 100)
        break
      }
    }
  }
  return samples
}
