import { townCenterIslands } from './butler.js'
import { prepareEastCampus, eastDrive } from './east-campus.js'
import { prepareMainStreet } from './main-street.js'
import { prepareSatchels } from './satchels.js'
import { prepareNW13 } from './nw13.js'
import { prepareSouth } from './innovation-south.js'
import { prepareDuckpond } from './duckpond.js'
import { prepareArcher } from './archer.js'
import { prepareInnovation } from './innovation.js'
import { civicCenter, formerPlazaPaths } from './civic-center.mjs'
import { theatreBlock } from './theatre-block.mjs'
import { prepareGhs } from './ghs.js'
import { bishop, bishopUses } from './bishop.mjs'
import { petty } from './petty.mjs'
import { eastUniversity, revisedRing } from './east-university.mjs'
import { prepareThomas } from './thomas.js'
import { westside } from './westside.mjs'
import { northeastSchool } from './northeast-school.mjs'
import records from './appraisal.json' with { type: 'json' }
import { porters } from './porters.mjs'
import { prepareCorner } from './east-corner.js'
// Import adjoining sections together so ways crossing a boundary stay intact.
import { eastParks } from './east-parks.mjs'
import { readFile, writeFile } from 'node:fs/promises'
import { clipPolygon, clipPolyline } from 'lineclip'
import {
  campusEast,
  campusSouth,
  inCampus,
  mapWest,
  mapEast,
  mapNorth,
  mapSouth,
  margin,
  project,
} from './world.js'
import { ringBBox, pointInRings } from './network/grid.js'
import { streetFronts } from './frontage.mjs'
import { canopy } from './canopy.mjs'
import { buildRoofs } from './pitch.mjs'

const sections = [
  '-82.3369,29.6321,-82.315,29.6549',
  '-82.3158,29.6321,-82.3005,29.6549',
  '-82.3369,29.6540,-82.3005,29.6647',
  '-82.3749,29.6540,-82.3362,29.6647',
  '-82.3014,29.6321,-82.2980,29.6647',
  '-82.3749,29.6640,-82.3362,29.6722',
  '-82.3369,29.6640,-82.2980,29.6722',
  '-82.3749,29.6710,-82.3362,29.6775',
  '-82.3369,29.6710,-82.2980,29.6775',
  '-82.2994,29.6410,-82.2900,29.6775',
  '-82.2994,29.6260,-82.2900,29.6418',
  '-82.3749,29.6260,-82.3362,29.6333',
  '-82.3369,29.6260,-82.2980,29.6333',
  '-82.3917,29.6538,-82.3740,29.6775',
  '-82.3917,29.6345,-82.3740,29.6550',
  '-82.3917,29.6198,-82.3740,29.6355',
  '-82.3750,29.6198,-82.3360,29.6270',
  '-82.3370,29.6198,-82.3080,29.6270',
  '-82.3090,29.6198,-82.2900,29.6270',
].map((bbox) => 'https://api.openstreetmap.org/api/0.6/map.json?bbox=' + bbox)
async function download(url) {
  const res = await fetch(url, { headers: { 'User-Agent': 'UF-map/Gainesville-snapshot' } })
  if (!res.ok) throw Error(res.statusText)
  return res.json()
}
const merged = new Map()
for (const [i, url] of sections.entries()) {
  const file = process.argv[i < 2 ? i + 2 : i + 3]
  const extract = file ? JSON.parse(await readFile(file)) : await download(url)
  for (const el of extract.elements) merged.set(el.type + '/' + el.id, el)
}
const source = { elements: Array.from(merged.values()) }
const campus = JSON.parse(await readFile('public/campus.json'))
const bounds = [mapWest, mapNorth, mapEast, mapSouth]
const city = {
  meta: { source: sections, attribution: campus.meta.attribution, bounds },
  buildings: [],
  areas: [],
  roads: [],
  paths: [],
  streams: [],
  trees: [],
  pois: [],
}
const nodes = new Map(),
  ways = new Map()
const round = (n) => Math.round(n * 10) / 10
const inside = (x, y) => !inCampus(x, y) && x >= mapWest && x <= mapEast && y >= mapNorth && y <= mapSouth
for (const el of source.elements) {
  const t = el.tags || {}
  if (el.type === 'way') ways.set(el.id, el)
  if (el.type !== 'node') continue
  const [x, y] = project(el.lon, el.lat).map(round)
  nodes.set(el.id, [x, y])
  if (!inside(x, y)) continue
  if (t.natural === 'tree') city.trees.push(x, y)
  const k = t.highway === 'bus_stop' ? 'bus_stop' : t.amenity
  if (['bus_stop', 'cafe', 'restaurant', 'fast_food', 'bicycle_parking', 'library'].includes(k))
    city.pois.push({ x, y, k, n: t.name })
}

// Gatorville cut lines at the last available OSM vertex, sometimes beyond the
// nominal boundary. Reuse its rounded coordinates and omit edges already there.
const border = [],
  existing = new Set()
for (const { p } of [...campus.roads, ...campus.paths, ...campus.streams]) {
  for (let i = 0; i < p.length; i += 2) {
    if (
      p[i] > 200 &&
      p[i] < campusEast - 200 &&
      p[i + 1] > 100 &&
      p[i + 3] > 100 &&
      Math.max(p[i + 1], p[i + 3]) < campusSouth - 150
    )
      continue
    const a = p.slice(i, i + 2),
      b = p.slice(i + 2, i + 4)
    border.push(a, b)
    existing.add(a + '/' + b)
    existing.add(b + '/' + a)
  }
}
function snap(p) {
  if (p[0] < -margin || p[0] > campusEast + margin || p[1] < -margin || p[1] > campusSouth + margin) return p
  return border.find(([x, y]) => Math.hypot(x - p[0], y - p[1]) < 0.2) || p
}
function extend(layer, props, points) {
  const line = points.map(snap)
  let part = []
  function flush() {
    if (part.length > 1) {
      for (const section of clipPolyline(part, bounds)) {
        const rounded = section.map((pt) => pt.map(round))
        const p = rounded
          .filter(([x, y], i) => !i || x !== rounded[i - 1][0] || y !== rounded[i - 1][1])
          .flat()
        if (p.length >= 4 && section.some(([x, z]) => !inCampus(x, z))) layer.push({ ...props, p })
      }
    }
    part = []
  }
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1],
      b = line[i]
    if (
      existing.has(a + '/' + b) ||
      (Math.min(a[0], b[0]) > 24 &&
        Math.max(a[0], b[0]) < campusEast - 24 &&
        Math.min(a[1], b[1]) >= 0 &&
        Math.max(a[1], b[1]) <= campusSouth)
    ) {
      flush()
      continue
    }
    if (!part.length) part.push(a)
    part.push(b)
  }
  flush()
}

const paths = { footway: 'foot', path: 'foot', cycleway: 'cycle', steps: 'steps', pedestrian: 'plaza' }
const widths = { primary: 14, secondary: 11, tertiary: 9, residential: 7, service: 5, aisle: 5, drive: 3.5 }
function street(id, t, pts) {
  const h = t.highway?.replace(/_link$/, '')
  const restricted = ['private', 'no'].includes(t.access) && t.foot !== 'yes'
  const lot = [
    906582226, 906582227, 1000661160, 1000586698, 1089883620, 1089883621, 1089883622, 1089883631, 1086825449,
    942746904, 942746905, 831683315, 87872260, 942747748, 1020610252, 1020610253, 751509591, 962430039,
    752167705, 752167706, 752167704, 752167703,
  ].includes(id)
  const base = {
    lot: lot || undefined,
    n: t.name,
    restricted: restricted || undefined,
    br: t.bridge && t.bridge !== 'no' ? 1 : undefined,
  }
  if (paths[h]) {
    if (formerPlazaPaths.has(id)) return
    const s = { sidewalk: 's', crossing: 'c' }[t.footway || t.cycleway]
    const sg = t.crossing === 'traffic_signals' || t['crossing:signals'] === 'yes' ? 1 : undefined
    // The broad Depot Park promenade connects two circular overlooks.
    const w = [556038243, 556038265, 556038260, 556038261, 556038264, 1000690980].includes(id)
      ? 6
      : h === 'cycleway'
        ? 3
        : undefined
    extend(
      city.paths,
      {
        ...base,
        k: paths[h],
        s,
        sg,
        w,
        surface: t.surface === 'bricks' ? 'brick' : t.surface === 'dirt' ? 'trail' : undefined,
      },
      pts,
    )
  } else if (t.waterway && !t.tunnel) extend(city.streams, { w: 3 }, pts)
  else {
    const k =
      { trunk: 'primary', unclassified: 'residential', track: 'drive' }[h] ||
      (h === 'service' && { parking_aisle: 'aisle', driveway: 'drive' }[t.service]) ||
      h
    if (!widths[k]) return
    const ow = ['yes', '1', '-1'].includes(t.oneway) || t.junction === 'roundabout' ? 1 : undefined
    const ln = parseInt(t.lanes) || undefined
    const w = ln ? Math.max(4, ln * 3 + 2) : widths[k]
    extend(
      city.roads,
      { ...base, k, w, ln, ow, ...eastDrive(id, t), surface: t.surface === 'bricks' ? 'brick' : undefined },
      t.oneway === '-1' ? pts.reverse() : pts,
    )
  }
}

const areas = {
  cemetery: 'cemetery',
  school: 'school',
  religious: 'grounds',
  industrial: 'industrial',
  commercial: 'commercial',
  retail: 'commercial',
  substation: 'yard',
  forest: 'wood',
  grass: 'grass',
  construction: 'construction',
  park: 'park',
  recreation_ground: 'park',
  playground: 'sand',
  pitch: 'pitch',
  swimming_pool: 'pool',
  garden: 'garden',
  wood: 'wood',
  scrub: 'scrub',
  wetland: 'wetland',
  water: 'water',
  parking: 'parking',
  fountain: 'fountain',
  pedestrian: 'plaza',
  outdoor_seating: 'plaza',
}
function area(p) {
  let sum = 0
  for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) sum += p[j] * p[i + 1] - p[i] * p[j + 1]
  return Math.abs(sum) / 2
}
const zones = []
const uses = new Map()
// Low industrial sheds and converted warehouses visible around South Main,
// SE 4th Street and the former bus yard. Several only carry building=yes.
const workshops = new Set([
  1010359958, 1010359959, 1010359960, 1010359963, 1010359965, 1010359966, 1010359967, 1010359970, 1013079587,
  1011246775, 1011246776, 1011246777, 1011246769, 1012641300, 1012641304, 1012641305, 1012641306, 1012641307,
  1012641308, 1012641309, 1012641310, 1012641311, 1013080701, 1013080702, 1013080703, 1013080705, 1013080709,
  1013080711, 1013080712, 1013105129,
])
const models = {
  1014631703: {
    n: 'John R. Kelly Generating Station',
    an: 'Kelly Power Station',
    old: 'GRU Kelly Power Plant',
    h: 14,
    lv: 1,
    form: 'works',
    model: 'kelly',
    access: [5051, 960],
  },
  1111156287: {
    n: 'T.B. McPherson Recreation Center',
    lv: 1,
    h: 5,
    form: 'city',
    wall: '#c49572',
    roof: '#aca79e',
  },
  1012640934: { form: 'city', h: 6, lv: 1, wall: '#e8d8c8', roof: '#8a8282', rs: 'hipped' },
  1012640935: { form: 'city', h: 6, lv: 1, wall: '#e8d8c8', roof: '#76726b', rs: 'hipped' },
  962430038: { form: 'works', lv: 1, h: 6 },
  1010362423: { form: 'custom', h: 7, lv: 2, address: '525 S Main St' },
  1013079576: {
    form: 'custom',
    h: 3.8,
    lv: 1,
    address: '601 S Main St',
    n: 'The Lynx Books',
    an: 'The Lynx',
  },
  1006233622: { form: 'custom', h: 4.6, lv: 1, address: '619 S Main St', n: 'South Main Station' },
  1013530502: { form: 'works', h: 7, lv: 1 },
  1010359964: { form: 'works', h: 10, lv: 1 },
  418780990: { form: 'plain', h: 4, lv: 1 },
  1010362416: { n: 'Gainesville Regional Utilities', an: 'GRU', h: 12, lv: 3 },
  944490481: { model: 'cooling', h: 12 },
  1012210429: { k: 'industrial', h: 8, lv: 1 },
  1106844480: { k: 'canopy', h: 4, model: 'platform' },
  1106844481: { k: 'canopy', h: 4, model: 'platform' },
  556036275: { k: 'pavilion', h: 4, model: 'pavilion' },
  556036276: { k: 'pavilion', h: 4, model: 'pavilion' },
  388814161: { h: 15, address: '25 SE 2nd Place', model: 'hippodrome' },
  388813366: { h: 34, model: 'seagle' },
  475155571: { n: 'Bo Diddley Plaza Stage', h: 9, model: 'stage' },
  556035965: { n: 'Historic Gainesville Depot', h: 4, lv: 1, model: 'depot' },
  918765377: { h: 10, model: 'cade' },
  395183332: { lv: 6, h: 22 },
  395183335: { lv: 6, h: 22 },
  388814455: { lv: 2, h: 10 },
  468900220: { lv: 3, h: 14, form: 'hub' },
  1101603909: { k: 'roof', form: 'awning', h: 3.85, lv: 1 },
}
// Thornebrook's layer -1 mall outline covers multiple individual buildings.
// At SIMED keep the more detailed rear extension. The three smaller retail
// outlines at Butler duplicate the Best Buy and adjoining strip roofs.
const duplicateRoofs = new Set([1463550241, 432272946, 1158970949, 1158970950, 1158970951])
function polygon(id, t, rings) {
  if (duplicateRoofs.has(id)) return
  if (id === 1023690065) t = { ...t, name: 'SIMEDHealth' }
  if (id === 912625110) t = { ...t, name: 'Shoppes at Thornebrook' }
  const building = t.building && t.building !== 'no'
  const k = building
    ? t.building
    : { 474067248: 'pitch', 265892919: 'court', 475984911: 'paving' }[id] ||
      areas[t.natural] ||
      areas[t.leisure] ||
      areas[t.amenity] ||
      areas[t.landuse] ||
      areas[t.power] ||
      areas[t.highway]
  if (!k && !['retail', 'industrial', 'commercial', 'residential'].includes(t.landuse)) return
  // Keep the original campus surface between its north and south edges.
  const box = ringBBox(rings[0].flat())
  const areaBounds =
    box[0] < 0
      ? [mapWest, mapNorth, box[2] > 0 && box[1] < campusSouth && box[3] > 0 ? 0 : mapEast, mapSouth]
      : box[0] < campusEast && box[3] > campusSouth && box[1] > 0
        ? [0, campusSouth, mapEast, mapSouth]
        : box[2] <= campusEast
          ? [0, mapNorth, campusEast, 0]
          : box[1] >= 0
            ? [campusEast, 0, mapEast, mapSouth]
            : bounds
  const p = rings.map((r) => (building ? r : clipPolygon(r, areaBounds)).flat().map(round))
  if (p[0].length < 6) return
  const a = Math.round(area(p[0]) - p.slice(1).reduce((sum, r) => sum + area(r), 0))
  if (a < 2) return
  const base = { k, n: t.power ? undefined : t.name, a, p: p.filter((r) => r.length >= 6) }
  if (!building) {
    if (['industrial', 'commercial', 'residential', 'retail'].includes(t.landuse)) {
      zones.push({ p: base.p, k: t.landuse })
      // District zoning boundaries don't describe the surface of each lot.
      if (t.landuse !== 'industrial' || !pointInRings(5127, 895, p)) return
    }
    // The basin behind 800 Second appears dry and vegetated in the overhead view.
    // Butler detention basins show exposed grass and marsh in the aerial.
    // Water levels are seasonal. Retain their mapped footprints.
    if ([579721582, 1013356821, 1013356823, 1013356824].includes(id)) base.k = 'grass'
    if ([1013356822, 1059941222, 1103844863, 1103844867].includes(id)) base.k = 'wetland'
    if (id === 1059062322) base.k = 'wetland'
    if (id === 1090880490) base.k = 'grass'
    if (id === 474067248) base.n = 'Citizens Field at Milton Lewis Stadium'
    if (id === 413952491) base.n = 'Andrew R. Mickle, Sr. Pool'
    if (id === 413952532)
      Object.assign(base, { n: 'T.B. McPherson Recreation Complex', address: '1717 SE 15th Street' })
    if (id === 1106713997)
      Object.assign(base, {
        n: 'Lot F – UF Innovate',
        address: 'SW 3rd Avenue · Behind the Hub',
        access: [4008.6, 569],
      })
    if (id === 1101604879)
      Object.assign(base, {
        n: 'Lot G – UF Innovate',
        address: 'SW 7th Terrace · East of the Hub',
        access: [4085, 512.9],
      })
    if (k === 'pitch' || id === 1064854139 || id === 475984943) base.way = id
    if (id === 1006233619) base.surface = '#adaca0'
    if (id === 686491143) base.courts = 2
    if (id === 691556800 || id === 691556802) base.surface = '#a49a87'
    city.areas.push({ ...base, sport: t.sport })
    return
  }
  const [x, y, X, Y] = ringBBox(p[0]),
    cx = round((x + X) / 2),
    cy = round((y + Y) / 2)
  if (
    !inside(cx, cy) ||
    X > mapEast + margin ||
    x < mapWest - margin ||
    y < mapNorth - margin ||
    Y > mapSouth + margin
  )
    return
  if (
    x < campusEast &&
    Y > -margin &&
    y < campusSouth + margin &&
    campus.buildings.some((b) => pointInRings(cx, cy, b.p))
  )
    return
  uses.set(id, t)
  city.buildings.push({
    ...base,
    id,
    cx,
    cy,
    st: t['addr:street'],
    no: t['addr:housenumber'],
    m: t['building:material'],
    ...(t.man_made === 'storage_tank' ? { model: 'tank', h: 12 } : {}),
    ...models[id],
  })
}
// Only apply a county match while the source footprint still agrees.
// Explicitly mapped heights, roof shapes and materials take precedence.
function residentialRecord(b, t) {
  const r = records[b.id]
  if (
    !r ||
    r.at[0] !== b.cx ||
    r.at[1] !== b.cy ||
    r.at[2] !== b.a ||
    b.form ||
    t.shop ||
    t.amenity ||
    t.office ||
    t.man_made ||
    b.model ||
    b.n
  )
    return
  b.form = 'house'
  b.lv = parseInt(t['building:levels']) || r.levels
  if (!b.m)
    b.m = {
      15: 'block',
      16: 'stucco',
      17: 'stucco',
      19: 'brick',
      20: 'brick',
      21: 'stone',
      30: 'siding',
      '04': 'siding',
      26: 'siding',
    }[r.wall]
  if (!t['roof:shape'] && r.shape === '01') b.rs = 'flat'
  if (r.cover === '12') {
    b.roof = '#b6bcbc'
    b.metal = true
  }
  if (r.cover === '03') b.roof = ['#737675', '#80786f', '#686e73', '#8d857c'][b.id % 4]
  if (r.porch && r.prewar && b.cx > 4880 && b.cx < 5800 && b.cy < 255) b.porch = true
  city.meta.appraisal.matches++
}
function style(b) {
  const { id, k, cx, cy, a } = b,
    t = uses.get(id) || {}
  residentialRecord(b, t)
  const zone = zones.find((q) => pointInRings(cx, cy, q.p))?.k
  const retail =
    t.shop || ['restaurant', 'fast_food', 'bar', 'cafe', 'pub', 'marketplace'].includes(t.amenity)
  const home =
    ['house', 'detached', 'residential'].includes(k) ||
    (k === 'yes' &&
      !b.n &&
      !t.amenity &&
      !t.man_made &&
      !t.office &&
      a >= 46 &&
      a < 300 &&
      (!zone || zone === 'residential') &&
      !b.model)
  b.form ??=
    k === 'industrial' || workshops.has(id) || zone === 'industrial'
      ? 'works'
      : ['garage', 'parking'].includes(k)
        ? 'garage'
        : k === 'roof' || a < 45
          ? 'plain'
          : retail || k === 'retail' || zone === 'retail'
            ? 'shop'
            : home
              ? 'house'
              : k === 'apartments'
                ? 'apartments'
                : 'city'
  b.lv ??=
    parseInt(t['building:levels']) || (b.form === 'apartments' ? 3 : b.form === 'city' && a > 700 ? 2 : 1)
  b.h ??=
    Number(t.height) ||
    round(b.lv * ({ house: 3.1, works: a < 300 ? 4 : 6, apartments: 3.2 }[b.form] || 3.9) + 0.5)
  b.rs ??= t['roof:shape'] || (b.form === 'house' ? 'hipped' : undefined)
}
const ring = (way) => way.nodes.slice(0, -1).map((id) => nodes.get(id))
for (const rel of source.elements) {
  if (rel.tags?.type !== 'multipolygon') continue
  const outer = rel.members.filter((m) => m.role === 'outer')
  if (outer.length !== 1 || !rel.members.every((m) => ways.has(m.ref))) continue
  const parts = [outer[0], ...rel.members.filter((m) => m.role === 'inner')].map((m) => ways.get(m.ref))
  if (parts.some((w) => w.nodes[0] !== w.nodes.at(-1))) continue
  polygon(outer[0].ref, rel.tags, parts.map(ring))
}
for (const way of ways.values()) {
  const t = way.tags
  if (!t) continue
  if ((t.highway || t.waterway) && t.area !== 'yes')
    street(
      way.id,
      t,
      way.nodes.map((n) => nodes.get(n)),
    )
  if (way.nodes[0] === way.nodes.at(-1)) polygon(way.id, t, [revisedRing(way.id, ring(way))])
}
eastUniversity(city, polygon, area)
westside(city)
petty(city)
prepareGhs(city)
theatreBlock(city, area)
civicCenter(city, area)
prepareInnovation(city, area)
prepareSouth(city, area)
prepareNW13(city)
townCenterIslands(city)
prepareSatchels(city, area)
prepareMainStreet(city, area)
prepareEastCampus(city, ways, nodes, area)
prepareArcher(city, area)
for (const [id, t] of bishopUses) uses.set(id, t)
bishop(city)
prepareThomas(city)
eastParks(city)
porters(city)
northeastSchool(city)
prepareCorner(city)
city.meta.appraisal = { source: 'https://maps.acpafl.org/', matches: 0 }
const face = streetFronts(city.roads)
for (const b of city.buildings) {
  style(b)
  if (!b.model) face(b)
}
prepareDuckpond(city, area)
// Interpret visible land cover absent from the OSM extract. These are surface
// patches only, never shortcuts in the pedestrian or vehicle networks.
for (const [k, p] of [
  ['yard', [4620, 1173, 4694, 1150, 4750, 1159, 4739, 1213, 4628, 1234]],
  ['yard', [4714, 1474, 4760, 1404, 4803, 1434, 4872, 1527, 4846, 1540, 4726, 1511]],
  ['yard', [4710, 803, 4777, 802, 4779, 881, 4710, 879]],
  ['yard', [4805, 819, 4899, 819, 4899, 881, 4807, 881]],
  ['yard', [4806, 905, 4852, 904, 4851, 956, 4806, 957]],
  ['yard', [4810, 955, 4899, 952, 4897, 1044, 4838, 1062, 4810, 1030]],
  ['yard', [4906, 923, 4968, 920, 4966, 1035, 4909, 1051]],
  ['yard', [4713, 957, 4778, 953, 4781, 1065, 4718, 1060]],
  ['yard', [4986, 887, 5039, 869, 5038, 995, 4982, 993]],
  ['yard', [4752, 1254, 4770, 1229, 4818, 1235, 4801, 1296, 4744, 1299]],
  ['grass', [5057, 931, 5082, 930, 5084, 969, 5057, 971]],
  ['grass', [5186, 829, 5215, 830, 5213, 846, 5189, 852]],
  ['grass', [5170, 960, 5184, 942, 5204, 954, 5197, 969, 5163, 986]],
  ['grass', [5245, 950, 5283, 945, 5284, 978, 5244, 978]],
  ['wood', [5055, 997, 5144, 1002, 5221, 990, 5286, 988, 5284, 1000, 5160, 1017, 5056, 1006]],
  ['wood', [4978, 986, 5038, 991, 5039, 1016, 4983, 1012]],
  ['wood', [4626, 913, 4760, 912, 4759, 928, 4662, 944, 4632, 982]],
  ['wood', [4802, 1035, 4879, 1031, 4881, 1057, 4834, 1058, 4803, 1075]],
  ['wood', [4899, 888, 4965, 893, 4962, 907, 4912, 920]],
  ['wood', [5207, 1029, 5319, 1005, 5333, 1086, 5293, 1096, 5256, 1082, 5260, 1048, 5217, 1061]],
  ['wood', [5244, 1122, 5372, 1151, 5460, 1152, 5491, 1191, 5302, 1180, 5279, 1197]],
  ['yard', [5281, 1104, 5434, 1092, 5447, 1147, 5291, 1132]],
  ['wood', [4870, 1248, 4918, 1270, 4958, 1313, 4950, 1348, 4880, 1302]],
  ['grass', [3950, 533, 4064, 532, 4064, 541, 3950, 541]],
  ['grass', [4099, 500, 4181, 499.8, 4181, 504, 4099, 504]],
  ['grass', [4196, 493, 4199, 493, 4199, 550, 4195, 550]],
  ['paving', [3926, 479, 3934, 479, 3933, 669, 3925, 669]],
  // NE 2nd and 3rd avenues, continuous mature canopy interrupted by parking.
  ['wood', [4965, 12, 5178, 0, 5178, 65, 5133, 61, 5100, 95, 5062, 84, 5031, 111, 4974, 117]],
  ['wood', [5188, 0, 5381, 0, 5394, 58, 5304, 87, 5210, 64]],
  ['wood', [5228, 63, 5270, 63, 5281, 123, 5247, 188, 5215, 176, 5236, 126]],
  ['wood', [5390, 26, 5500, 21, 5490, 62, 5451, 114, 5411, 107]],
  ['parking', [5196, 143, 5231, 142, 5229, 173, 5198, 186]],
  // Aerial canopy breaks at Springhill and the McPherson playing fields.
  [
    'wood',
    [
      5753, 744, 5802, 740, 5823, 707, 5897, 707, 5880, 737, 5859, 741, 5847, 758, 5832, 746, 5805, 785, 5750,
      785,
    ],
  ],
  ['wood', [5884, 784, 5932, 759, 5942, 825, 5853, 825, 5854, 810]],
  ['wood', [5761, 797, 5784, 794, 5805, 813, 5772, 820]],
  ['parking', [5811, 813, 5841, 810, 5846, 826, 5809, 826]],
  ['wood', [6661, 2180, 6701, 2172, 6717, 2241, 6678, 2263, 6657, 2319]],
  ['wood', [6755, 2231, 6784, 2255, 6799, 2330, 6796, 2431, 6777, 2411, 6770, 2356, 6750, 2321]],
  ['wood', [6654, 2345, 6691, 2361, 6726, 2383, 6708, 2409, 6657, 2422]],
  ['wood', [6662, 2450, 6743, 2445, 6812, 2450, 6833, 2463, 6680, 2464]],
  ['wood', [6687, 2310, 6699, 2306, 6761, 2334, 6750, 2343]],
  ['wood', [6686, 2335, 6746, 2354, 6746, 2365, 6681, 2345]],
  ['parking', [6663, 2323, 6675, 2313, 6767, 2351, 6761, 2382, 6707, 2367, 6663, 2344]],
  ['court', [6671, 2411, 6740, 2411, 6740, 2447, 6671, 2447]],
  ['parking', [6169, 193, 6236, 194, 6239, 257, 6192, 258, 6169, 243]],
  ['parking', [5949, 230, 6014, 224, 6016, 256, 5986, 265, 5954, 260]],
  ['parking', [5862, 306, 5911, 299, 5915, 404, 5871, 403]],
  ['parking', [6024, 300, 6075, 295, 6073, 345, 6029, 356]],
  ['wood', [5930, 363, 5967, 366, 6037, 360, 6076, 373, 6077, 412, 5934, 422]],
  ['wood', [5783, 213, 5816, 194, 5868, 191, 5880, 236, 5817, 230, 5794, 266]],
  ['wood', [6117, 323, 6135, 294, 6153, 315, 6159, 366, 6131, 372]],
  ['wood', [5767, 1304, 5760, 1277, 5865, 1287, 5994, 1260, 6039, 1290, 5990, 1321, 5889, 1317]],
  ['wood', [6231, 1774, 6619, 1768, 6621, 1907, 6412, 1879, 6301, 1860]],

  ['paving', [6702, 2280, 6722, 2270, 6750, 2286, 6746, 2317, 6699, 2305]],
  ['grass', [6801, 2261, 6881, 2261, 6889, 2451, 6800, 2453]],
  ['yard', [6002, 984, 6068, 980, 6075, 1091, 6026, 1088, 6006, 1057]],
  ['play', [5041, 1083, 5054, 1070, 5068, 1066, 5079, 1079, 5076, 1096, 5068, 1102, 5057, 1098, 5045, 1092]],
  ['grass', [4740, 1302, 4797, 1308, 4820, 1417, 4878, 1516, 4784, 1431, 4730, 1388]],
  ['wood', [4810, 1309, 4828, 1300, 4850, 1327, 4883, 1405, 4861, 1450, 4830, 1422]],
  ['wood', [5070, 1300, 5128, 1199, 5162, 1215, 5141, 1258, 5080, 1320]],
  ['wood', [4873, 1264, 4910, 1251, 4932, 1294, 4871, 1280]],
  ['yard', [5009, 1471, 5036, 1406, 5146, 1278, 5170, 1320, 5084, 1425, 5011, 1510]],
  ['yard', [5370, 833, 5430, 833, 5461, 953, 5395, 977, 5381, 895]],
  ['paving', [4995, 881, 5024, 876, 5029, 992, 4996, 995]],
  ['paving', [4909, 1065, 4998, 1047, 5002, 1074, 4914, 1092]],
  ['paving', [4773, 1185, 4792, 1168, 4810, 1171, 4810, 1213, 4772, 1219]],
  ['paving', [5103, 954, 5128, 949, 5130, 986, 5069, 993, 5068, 975, 5094, 970, 5095, 917, 5102, 917]],
])
  city.areas.push({ k, p: [p], a: Math.round(area(p)) })
// Avoid drawing through a street when adding the mid-block tree lines.
for (const a of city.paths) if (a.p[0] === 5757.2 && a.p[1] === 829.3) a.surface = 'trail'
const depotPark = city.areas.find((a) => a.n === 'Depot Park')
for (const a of city.areas)
  if (a.k === 'water' && pointInRings(a.p[0][0], a.p[0][1], depotPark.p)) a.parkWater = true
city.areas.sort((a, b) => Number(!!a.parkWater) - Number(!!b.parkWater) || b.a - a.a)
city.canopy = await canopy(city, campus, process.argv[4])
buildRoofs(city.buildings)
for (const [key, items] of Object.entries(city)) if (Array.isArray(items)) console.log(key, items.length)
await writeFile('public/gainesville.json', JSON.stringify(city))
