import { eastFence } from './east-campus.js'
import { innovationGround } from './innovation.js'
import { civicGround } from './civic-center.js'
import { civicDetails } from './civic.js'
import { overpass } from './overpass.js'
import { diamonds, sportLines, fieldPlan } from './sports.js'
import { hubParking, markedParking } from './parking.js'
import { GridIndex, ringBBox, pointInRings } from './network/grid.js'
import {
  inCampus,
  mapWest,
  mapEast,
  mapNorth,
  mapSouth,
  margin,
  mapWidth,
  mapDepth,
  width as worldWidth,
  depth as worldDepth,
} from './world.js'
import { lanesOf } from './network/route.js'
import { diorama } from './diorama'
import * as T from 'three'
export function ground(scene, data, tree, box, random) {
  const canvas = document.createElement('canvas')
  // Keep the overview texture within the original memory budget on mobile.
  const density = Math.min(2, 7900 / worldWidth)
  canvas.width = Math.round(density * worldWidth)
  canvas.height = Math.round(density * worldDepth)
  const g = canvas.getContext('2d', { willReadFrequently: true })
  // Preserve source paint order while only looking up nearby inset features.
  const indexes = new Map()
  for (const items of [data.areas, data.buildings, data.roads, data.paths, data.streams]) {
    const grid = new GridIndex(128)
    for (const item of items) grid.insert(ringBBox(typeof item.p[0] === 'number' ? item.p : item.p[0]), item)
    indexes.set(items, grid)
  }
  const insetSize = 384
  function paint(g, scale, x0, z0) {
    const nearby = (items) =>
      scale <= 2
        ? items
        : indexes.get(items).query(x0 - 24, z0 - 24, x0 + insetSize + 24, z0 + insetSize + 24)
    const sy = scale <= 2 ? canvas.height / worldDepth : scale
    g.setTransform(scale, 0, 0, sy, -scale * x0, -sy * z0)
    g.setLineDash([])
    g.lineJoin = g.lineCap = 'round'
    const paths = nearby(data.paths),
      allRoads = nearby(data.roads),
      roads = allRoads.filter((r) => !r.lot && !(r.k === 'aisle' && !inCampus(r.p[0], r.p[1])))

    g.fillStyle = '#a5ce78'
    g.fillRect(mapWest - margin, mapNorth - margin, worldWidth, worldDepth)
    function path(p, close = false) {
      g.moveTo(p[0], p[1])
      for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1])
      if (close) g.closePath()
    }
    function fill(a, c) {
      g.beginPath()
      a.p.forEach((p) => path(p, true))
      g.fillStyle = c
      g.fill('evenodd')
    }
    const colors = {
      industrial: '#c1bdb0',
      play: '#95af59',
      paving: '#d5cdba',
      brickPlaza: '#c28a75',
      court: '#829587',
      school: '#a4c676',
      grounds: '#a6c878',
      cemetery: '#97bf70',
      yard: '#b6b5af',
      golf: '#88b961',
      fairway: '#a7d374',
      green: '#b6df88',
      tee: '#a5d586',
      farm: '#c7ae73',
      construction: '#ceb28b',
      bleachers: '#aaa9a1',
      wood: '#79b565',
      scrub: '#87bf6b',
      water: '#55bfc7',
      pool: '#4ac8e7',
      plaza: '#e4d4b9',
      parking: '#adb3b3',
      pitch: '#72be6a',
      wetland: '#70ad76',
      grass: '#b3d87d',
      track: '#de8060',
      running: '#676e72',
      sand: '#f2deb7',
      park: '#99cd70',
      fountain: '#58cdd9',
      garden: '#8bc663',
    }
    const markings = []
    for (const area of nearby(data.areas)) {
      const a = fieldPlan(area)
      fill(
        a,
        a.k === 'parking' && !inCampus(a.p[0][0], a.p[0][1])
          ? '#777e83'
          : a.parkWater
            ? '#488f86'
            : colors[a.k] || '#a6ce79',
      )
      if (a.n === 'Duckpond') {
        fill(a, '#4c897b')
        g.strokeStyle = '#b2a78b'
        g.lineWidth = 1.35
        g.stroke()
      }
      if (a.k === 'running' && a.surface) fill(a, a.surface)
      if (a.k === 'pool' && (a.n === 'Northeast Pool' || (a.p[0][0] === 366.6 && a.p[0][1] === -789.5))) {
        g.save()
        g.clip()
        const ne = a.n === 'Northeast Pool'
        g.fillStyle = '#267891'
        for (let i = 0; i < 8; i++)
          g.fillRect(ne ? 6404 : 367, (ne ? -830 : -784) + i * (ne ? 2.9 : 2.5), 49, 0.31)
        g.restore()
      }
      if (a.way === 474067248 || a.way === 1424248178) {
        g.save()
        g.clip()
        const stadium = a.way === 474067248
        g.translate(stadium ? 6584 : 3134, stadium ? -815.8 : -1561.4)
        if (!stadium) g.rotate(-0.96)
        g.strokeStyle = '#f9f5df'
        g.lineWidth = scale > 2 ? 0.19 : 0.51
        g.strokeRect(-24.4, -54.86, 48.8, 109.72)
        g.fillStyle = '#fffce4'
        for (let i = -10; i <= 10; i++) g.fillRect(-24.4, i * 4.572, 48.8, g.lineWidth)
        for (let i = -49; i < 50; i++)
          for (const side of [-1, 1]) g.fillRect(side * 8.1, i * 0.9144, 0.56, 0.17)
        g.restore()
        continue
      }
      if (a.n === 'Percy Beard Track') fill(a, '#765f59')
      if (a.k === 'water' || a.k === 'pool') {
        g.save()
        g.clip('evenodd')
        for (const w of [5, 2, 0.6]) {
          g.lineWidth = w
          g.strokeStyle = '#cdf6da55'
          g.stroke()
        }
        g.restore()
      }
      if (a.k === 'farm' || a.sport === 'soccer' || a.sport === 'lacrosse') {
        g.save()
        g.clip()
        const [x, z, X, Z] = a.p[0]
        g.translate(x, z)
        g.rotate(Math.atan2(Z - z, X - x))
        const w = a.k === 'farm' ? 2 : 6
        g.fillStyle = a.k === 'farm' ? '#8a994f' : '#ffffff19'
        for (let j = -300; j < 300; j += 2 * w) g.fillRect(j, -300, w, 600)
        g.restore()
      }
      if (
        a.track ||
        a.diamond ||
        diamonds[a.way] ||
        (a.k === 'pitch' &&
          a.p[0].length === 8 &&
          ['soccer', 'tennis', 'pickleball', 'basketball'].includes(a.sport))
      ) {
        if (a.sport === 'tennis' || a.sport === 'basketball' || a.sport === 'pickleball') {
          g.fillStyle =
            a.surface || (a.sport === 'pickleball' ? '#578783' : a.sport === 'tennis' ? '#528da9' : '#c8896b')
          g.fill()
        }
        markings.push(a)
        continue
      }
      if (a.k === 'pitch') {
        g.strokeStyle = '#fffde4'
        g.lineWidth = 0.55
        g.stroke()
        if (a.sport === 'softball' || a.n === 'Alfred A. McKethan Field') {
          const [x, z, side, base] =
            a.sport === 'baseball'
              ? [1032, 2008, 1, 27.4]
              : a.p[0][0] < 700
                ? [644, 1587, -1, 18.3]
                : [917, 1782, 1, 18.3]
          g.save()
          g.clip()
          g.translate(x, z)
          g.scale(side, -1)
          g.fillStyle = '#ce9265'
          g.beginPath()
          g.moveTo(-3, -3)
          g.arc(0, 0, base * 1.64, -0.08, 1.65)
          g.fill()
          g.fillStyle = '#79ba63'
          g.fillRect(2, 2, base - 4, base - 4)
          g.fillStyle = '#ce9265'
          g.beginPath()
          g.arc(base * 0.47, base * 0.47, 2.8, 0, Math.PI * 2)
          g.fill()
          g.fillStyle = '#fff9e5'
          g.fillRect(0, 0, 135, 0.26)
          g.fillRect(0, 0, 0.26, 135)
          for (const u of [0, base]) for (const v of [0, base]) g.fillRect(u - 0.5, v - 0.5, 1, 1)
          g.restore()
        }
      }
    }
    // Multi-use fields overlap. Paint all turf before any chalk or clay.
    for (const a of markings) {
      g.beginPath()
      a.p.forEach((p) => path(p, true))
      sportLines(g, a, scale)
    }
    g.lineCap = g.lineJoin = 'round'
    function lines(items, color, width, dash = []) {
      g.setLineDash(dash)
      g.strokeStyle = color
      for (const a of items) {
        g.beginPath()
        path(a.p)
        g.lineWidth = width(a)
        g.stroke()
      }
    }
    lines(nearby(data.streams), '#55bfc7', () => 3)
    // Turf and the curved rubber strip below the play equipment.
    lines(
      [{ p: [5070, 1103, 5067, 1096, 5061, 1090, 5059, 1081, 5062, 1075, 5069, 1071] }],
      '#226ba1',
      () => 1.9,
    )
    const walks = paths.filter((a) => a.s !== 'c')
    lines(walks, '#8fa16b', (a) => (a.w || 2.18) + 0.59)
    lines(walks, '#fff4da', (a) => (a.w || 2.18) + 0.3)
    lines(walks, '#e1d9c8', (a) => a.w || 2.18)
    lines(
      walks.filter((a) => a.surface === 'brick'),
      '#b9816e',
      (a) => a.w || 2.18,
    )
    lines(
      walks.filter((a) => a.surface === 'trail'),
      '#8d9382',
      (a) => a.w || 2.18,
    )
    for (const [x, z, r] of [
      [4821, 1133, 10],
      [4864, 1160, 5],
      [4900, 1190, 12],
      [5125, 1194, 7],
      [4983, 1096, 6],
    ]) {
      g.beginPath()
      g.arc(x, z, r, 0, 2 * Math.PI)
      g.fillStyle = '#e6d5b9'
      g.fill()
      g.lineWidth = 0.5
      g.strokeStyle = '#cead8d'
      g.stroke()
    }
    // Interior aisles share their lot's paving, without a raised sidewalk
    // cutting off the first metre of every stall.
    lines(
      allRoads.filter((r) => r.lot || (r.k === 'aisle' && !inCampus(r.p[0], r.p[1]))),
      '#777e83',
      (r) => r.w + 1,
    )
    lines(roads, '#a1a78b', (a) => a.w + 3.35)
    lines(roads, '#e6ded1', (a) => a.w + 3)
    g.lineCap = 'butt'
    if (scale > 2) {
      lines(walks, '#aba598', () => 2.28, [0.095, 2.04])
      lines(roads, '#b4afa3', (a) => a.w + 2.98, [0.09, 2.44])
    }
    lines(
      paths.filter((a) => a.k === 'steps'),
      '#928981',
      () => 2.42,
      [0.16, 0.26],
    )
    g.lineCap = 'round'
    lines(roads, '#fff6e5', (a) => a.w + 0.52)
    lines(roads, '#505865', (a) => a.w + 0.12)
    lines(roads, '#707986', (a) => a.w - 0.42)
    lines(roads, '#767e88', (a) => Math.max(0.5, a.w - 1.15))
    g.lineCap = 'butt'
    lines(
      roads.filter((a) => a.surface === 'brick'),
      '#986f60',
      (a) => a.w - 0.42,
    )
    lines(
      roads.filter((a) => !a.ow && a.w >= 7 && a.surface !== 'brick'),
      '#ffda83',
      () => (scale > 2 ? 0.21 : 0.43),
      [3.4, 4.1],
    )
    // Lane dividers share lane counts with the vehicle graph. Accumulate
    // each marking as a path to keep the dash phase continuous through bends.
    g.strokeStyle = '#f1f0dc'
    g.lineWidth = scale > 2 ? 0.15 : 0.28
    g.setLineDash([2.8, 4])
    for (const road of roads) {
      const n = lanesOf({ road, oneway: road.ow, w: road.w })
      if (n < 2) continue
      const count = road.ow ? n : 2 * n,
        p = road.p
      for (let line = 1; line < count; line++) {
        if (!road.ow && line === n) continue
        const offset = road.w * (line / count - 0.5)
        g.beginPath()
        for (let i = 0; i < p.length; i += 2) {
          const a = Math.max(0, i - 2),
            b = Math.min(p.length - 2, i + 2)
          const angle = Math.atan2(p[b + 1] - p[a + 1], p[b] - p[a])
          g.lineTo(p[i] - offset * Math.sin(angle), p[i + 1] + offset * Math.cos(angle))
        }
        g.stroke()
      }
    }
    lines(
      paths.filter((a) => a.s === 'c'),
      '#fff9e8',
      () => 3.15,
      [0.55, 0.58],
    )
    g.setLineDash([])
    // Soft contact darkening where walls meet paving.
    g.save()
    for (const b of nearby(data.buildings)) {
      if (b.id === 1852 || b.k === 'no' || b.k === 'roof') continue
      g.beginPath()
      b.p.forEach((p) => path(p, true))
      for (const w of [7, 4, 2]) {
        g.lineWidth = w
        g.strokeStyle = 'rgba(57,43,34,.085)'
        g.stroke()
      }
    }
    g.restore()
  }
  paint(g, canvas.width / worldWidth, mapWest - margin, mapNorth - margin)
  const texture = new T.CanvasTexture(canvas)
  texture.colorSpace = T.SRGBColorSpace
  texture.anisotropy = 4
  const base = new T.Mesh(
    new T.PlaneGeometry(worldWidth, worldDepth),
    new T.MeshLambertMaterial({ map: texture }),
  )
  base.rotation.x = -Math.PI / 2
  base.position.set(mapWest + mapWidth / 2, 0, mapNorth + mapDepth / 2)
  base.receiveShadow = true
  scene.add(base)
  diorama(scene)
  // Classify in strips. A second full-size RGBA canvas and readback
  // would cost 485 MB at the current extent. Keep one byte per metre.
  const mask = document.createElement('canvas')
  mask.width = mapWidth
  mask.height = 256
  const ctx = mask.getContext('2d', { willReadFrequently: true })
  const turf = 1,
    campusLot = 2,
    cityLot = 3
  const cover = new Uint8Array(mapWidth * mapDepth)
  const fields = data.areas.filter((a) => a.k === 'pitch' || a.k === 'track' || a.track)
  for (let row = 0; row < mapDepth; row += mask.height) {
    const z = mapNorth + row,
      rows = Math.min(mask.height, mapDepth - row)
    ctx.setTransform(1, 0, 0, 1, -mapWest, -z)
    ctx.drawImage(canvas, mapWest - margin, mapNorth - margin, worldWidth, worldDepth)
    for (const a of [
      ...indexes.get(data.buildings).query(mapWest, z - 4, mapEast, z + rows + 4),
      ...data.stadiums,
      ...fields,
    ]) {
      ctx.beginPath()
      for (const p of a.p) {
        ctx.moveTo(p[0], p[1])
        for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1])
        ctx.closePath()
      }
      ctx.lineWidth = a.k === 'pitch' || a.k === 'track' || a.track ? 16 : 6
      ctx.fill()
      ctx.stroke()
    }
    const pixels = ctx.getImageData(0, 0, mapWidth, rows).data
    for (let i = 0, k = row * mapWidth; i < pixels.length; i += 4, k++) {
      const r = pixels[i],
        g = pixels[i + 1]
      if (g > r + 20 && g > pixels[i + 2] + 35) cover[k] = turf
      else if (r === 173 && g === 179) cover[k] = campusLot
      else if (r === 119 && g === 126) cover[k] = cityLot
    }
  }
  mask.width = 0
  // World-space turf and pavement grain, independent of the map scale.
  const grain = document.createElement('canvas')
  grain.width = grain.height = 256
  const ink = grain.getContext('2d')
  for (let i = 0; i < 256; i++)
    for (let j = 0; j < 256; j++) {
      const c = 177 + Math.floor(random() * 78)
      ink.fillStyle = 'rgb(' + c + ',' + c + ',' + c + ')'
      ink.fillRect(i, j, 1, 1)
    }
  const noise = new T.CanvasTexture(grain)
  noise.wrapS = noise.wrapT = T.RepeatWrapping
  // Only rasterize the immediate neighborhood at curb and paving scale.
  const inset = document.createElement('canvas')
  inset.width = inset.height = 2048
  const detail = new T.CanvasTexture(inset)
  detail.colorSpace = T.SRGBColorSpace
  detail.anisotropy = 4
  const center = new T.Vector2(-999, -999),
    blend = { value: 0 },
    time = { value: 0 }
  base.onBeforeRender = (_, scene, cam) => {
    const m = cam.matrixWorld.elements
    const x = m[12] - m[8] * 4100,
      z = m[14] - m[10] * 4100
    blend.value = T.MathUtils.smoothstep(innerHeight / (cam.top - cam.bottom), 1.65, 2.8)
    if (blend.value && Math.max(Math.abs(x - center.x), Math.abs(z - center.y)) > 36) {
      center.set(Math.round(x), Math.round(z))
      paint(
        inset.getContext('2d'),
        inset.width / insetSize,
        center.x - insetSize / 2,
        center.y - insetSize / 2,
      )
      detail.needsUpdate = true
    }
    if (document.getElementById('activity').checked) time.value = performance.now() * 0.001
  }
  base.material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, {
      grain: { value: noise },
      insetMap: { value: detail },
      focusXZ: { value: center },
      insetBlend: blend,
      waterTime: time,
    })
    shader.fragmentShader =
      `
      uniform sampler2D grain,insetMap;
      uniform vec2 focusXZ;
      uniform float insetBlend,waterTime;
      float grainAt(vec2 p){return texture2D(grain,p).r-.847;}
    ` +
      shader.fragmentShader.replace(
        '#include <map_fragment>',
        `
      #include <map_fragment>
      vec2 pos=vec2(vMapUv.x,1.-vMapUv.y)*vec2(${worldWidth}.,${worldDepth}.)+vec2(${mapWest - margin}.,${mapNorth - margin}.);
      vec2 delta=(pos-focusXZ)/${insetSize}.;
      float mixIn=insetBlend*(1.-smoothstep(.36,.495,max(abs(delta.x),abs(delta.y))));
      vec3 surface=mix(diffuseColor.rgb, texture2D(insetMap,.5+delta*vec2(1.,-1.)).rgb,mixIn);
      float fine=grainAt(pos/18.);
      float grit=grainAt(pos/73.);
      float patches=grainAt(pos/1320.);
      float turf=smoothstep(.05,.16,surface.g-max(surface.r,surface.b));
      float asphalt=(1.-smoothstep(.22,.46,surface.r))*step(surface.g,surface.b);
      float water=smoothstep(.1,.22,surface.b-surface.r)*step(surface.r+.16,surface.g);
      float mow=sin(dot(pos,vec2(.46,.14))+.3*patches);
      float shade=1.+fine*.43+grit*.19+patches*.17;
      shade+=turf*(grit*.53+patches*.63+clamp(3.*mow,-1.,1.)*.034+grainAt(pos/340.)*.35);
      shade+=asphalt*(fine*.49+grit*.12+grainAt(pos/540.)*.22);
      surface+=turf*vec3(.28,.07,-.04)*patches;
      float ripples=grainAt(pos/vec2(620.,64.)+waterTime*.012)+grainAt(pos/vec2(340.,90.)-waterTime*.008);
      diffuseColor.rgb=surface*mix(shade,1.+ripples*.61,water)+water*smoothstep(.16,.25,ripples)*.26;
    `,
      )
  }
  // City canopy samples must also clear the painted roads and building margins.
  for (let i = 0; i < data.canopy.length; i += 3) {
    const x = data.canopy[i],
      z = data.canopy[i + 1]
    const offset = (z - mapNorth) * mapWidth + x - mapWest
    if (cover[offset] === turf) tree(x, z, data.canopy[i + 2], true)
  }
  for (let i = 0; i < data.trees.length; i += 2) {
    const x = data.trees[i],
      z = data.trees[i + 1]
    if (
      !inCampus(x, z) &&
      indexes
        .get(data.buildings)
        .query(x, z, x, z)
        .some((b) => pointInRings(x, z, b.p))
    )
      continue
    const h = data.treeHeights[i / 2 - data.campusTreeCount]
    tree(x, z, h == null ? 1 : Math.min(1.28, 0.54 + h * 0.04))
  }
  for (const { island } of data.areas) {
    if (!island) continue
    const [x, z] = island
    if (cover[(z - mapNorth) * mapWidth + x - mapWest] === turf) tree(x, z, 0.47, true)
  }
  eastFence(data.areas, box)
  hubParking(box)
  markedParking(box)
  civicGround(tree, box)
  innovationGround(tree)
  overpass(box)
  civicDetails(box, data.areas)
  for (const [x, z, r] of [
    // Tree pits interrupt the paving around the Hippodrome and Sun Center.
    [4868, 548, 0.83],
    [4875, 574, 0.7],
    [4904, 584, 0.97],
    [4907, 563, 0.66],
    [4908, 546, 0.55],
    [4866, 587, 0.6],
    [4880, 492, 0.62],
    [4880, 514, 0.55],
    [4898, 501, 0.67],
    [4898, 488, 0.71],
    [4898, 519, 0.64],
    [4931, 459, 0.92],
    [4959, 459, 0.75],
    [4980, 459, 0.76],
    [5020, 459, 0.79],
    [4966, 548, 0.73],
    [4965, 574, 0.92],
    [4966, 634, 0.86],
    [4832, 585, 0.81],
    [4802, 600, 0.59],
    [4833, 611, 0.83],
    [5139, -1296.6, 0.94],
    [5157, -1296.6, 0.96],
    [5182, -1296.6, 1.07],
    [5121, -1281, 0.78],
    [5121, -1303, 0.72],
    [5203, -1298, 0.77],
    [4065, 544, 0.95],
    [4105, 493, 0.88],
    [4124, 496, 0.84],
    [4165, 513, 0.85],
    [4195, 489, 1],
    [4196, 535, 1.1],
    [4174, 557, 1.1],
    [4092, 516, 0.83],
    [4115, 536, 0.84],
    [3987, 561, 0.42],
    [3960, 564, 0.51],
    [3972, 565, 0.42],
    [3999, 564, 0.39],
    [4020, 564, 0.43],
    [4052, 564, 0.47],
  ])
    tree(x, z, r)
  for (const r of data.roads) {
    if (r.lot || (r.k === 'aisle' && r.p[0] > 4080 && r.p[0] < 4218 && r.p[1] > 476 && r.p[1] < 582)) continue
    if (r.k === 'aisle' && r.p[0] > 5120 && r.p[0] < 5205 && r.p[1] > -1320 && r.p[1] < -1274) continue
    if (r.w < 6 && r.k !== 'aisle') continue
    for (let i = 2; i < r.p.length; i += 2) {
      const [x, z, X, Z] = r.p.slice(i - 2, i + 2),
        len = Math.hypot(X - x, Z - z),
        a = Math.atan2(Z - z, X - x)
      if (r.k === 'aisle') {
        for (let t = 5; t < len - 5; t += 3.2)
          for (const offset of [-5.6, 5.6]) {
            const cx = x + t * Math.cos(a) - offset * Math.sin(a),
              cz = z + t * Math.sin(a) + offset * Math.cos(a)
            let paved = true
            for (let u = -1; u <= 1 && paved; u++)
              for (let v = -2.25; v <= 2.25; v += 0.75) {
                const px = Math.floor(cx + u * Math.cos(a) - v * Math.sin(a))
                const pz = Math.floor(cz + u * Math.sin(a) + v * Math.cos(a))
                const pixel = (pz - mapNorth) * mapWidth + px - mapWest
                if (
                  px < mapWest ||
                  px >= mapEast ||
                  pz < mapNorth ||
                  pz >= mapSouth ||
                  cover[pixel] !== (inCampus(px, pz) ? campusLot : cityLot)
                ) {
                  paved = false
                  break
                }
              }
            if (!paved) continue
            const angle = Math.PI / 2 - a
            box(cx + 1.5 * Math.cos(a), 0.08, cz + 1.5 * Math.sin(a), 4.9, 0.1, 0.16, '#f9f6df', angle)
            if (random() > 0.54) continue
            const paint = ['#eff1ee', '#fdfdfd', '#7b8b99', '#2b4560', '#a83c27', '#325397'][
              Math.floor(random() * 6)
            ]
            box(cx, 0.7, cz, 4.5, 1.3, 2, paint, angle)
            box(cx, 1.48, cz, 2.8, 0.55, 1.8, '#42576a', angle)
            box(cx, 1.8, cz, 1.9, 0.15, 1.75, paint, angle)
          }
        continue
      }
    }
  }
}
