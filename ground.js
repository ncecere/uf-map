import { GridIndex, ringBBox } from './network/grid.js'
import { margin, width as worldWidth, depth as worldDepth } from './world.js'
import { lanesOf } from './network/route.js'
import { diorama } from './diorama'
import * as T from 'three'
export function ground(scene, data, tree, box, random) {
  const canvas = document.createElement('canvas')
  canvas.width = 2 * worldWidth
  canvas.height = 2 * worldDepth
  const g = canvas.getContext('2d', { willReadFrequently: true })
  // Preserve source paint order while only looking up nearby inset features.
  const indexes = new Map()
  for (const items of [data.areas, data.buildings, data.roads, data.paths, data.streams]) {
    const grid = new GridIndex(128)
    for (const item of items)
      grid.insert(ringBBox(typeof item.p[0] === 'number' ? item.p : item.p[0]), item)
    indexes.set(items, grid)
  }
  function paint(g, scale, x0, z0) {
    const nearby = (items) =>
      scale === 2 ? items : indexes.get(items).query(x0 - 24, z0 - 24, x0 + 280, z0 + 280)
    g.setTransform(scale, 0, 0, scale, -scale * x0, -scale * z0)
    g.setLineDash([])
    g.lineJoin = g.lineCap = 'round'
    const paths = nearby(data.paths),
      roads = nearby(data.roads)

    g.fillStyle = '#a5ce78'
    g.fillRect(-margin, -margin, worldWidth, worldDepth)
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
      sand: '#f2deb7',
      park: '#99cd70',
      fountain: '#58cdd9',
      garden: '#8bc663',
    }
    for (const a of nearby(data.areas)) {
      fill(a, colors[a.k] || '#a6ce79')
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
        if (['tennis', 'pickleball'].includes(a.sport) || a.sport === 'basketball') {
          g.fillStyle = a.sport === 'tennis' ? '#579aba' : '#da9872'
          g.fill()
          g.save()
          g.clip()
          let [x, z, X, Z] = a.p[0],
            angle = Math.atan2(Z - z, X - x)
          g.translate(x, z)
          g.rotate(angle)
          for (let i = -48; i <= 48; i += 12) g.strokeRect(i, -48, 12, 96)
          g.restore()
        }
      }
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
    const walks = paths.filter((a) => a.s !== 'c')
    lines(walks, '#8fa16b', () => 2.77)
    lines(walks, '#fff4da', () => 2.48)
    lines(walks, '#e1d9c8', () => 2.18)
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
      roads.filter((a) => !a.ow && a.w >= 7),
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
  paint(g, 2, -margin, -margin)
  const texture = new T.CanvasTexture(canvas)
  texture.colorSpace = T.SRGBColorSpace
  texture.anisotropy = 4
  const base = new T.Mesh(
    new T.PlaneGeometry(worldWidth, worldDepth),
    new T.MeshLambertMaterial({ map: texture }),
  )
  base.rotation.x = -Math.PI / 2
  base.position.set(1838.5, 0, 1216.5)
  base.receiveShadow = true
  scene.add(base)
  diorama(scene)
  const mask = document.createElement('canvas')
  mask.width = 3677
  mask.height = 2433
  const ctx = mask.getContext('2d')
  ctx.drawImage(canvas, -margin, -margin, worldWidth, worldDepth)
  for (const a of [...data.buildings, ...data.stadiums, ...data.areas.filter((a) => a.k === 'pitch')]) {
    ctx.beginPath()
    for (const p of a.p) {
      ctx.moveTo(p[0], p[1])
      for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1])
      ctx.closePath()
    }
    ctx.lineWidth = 6
    ctx.fill()
    ctx.stroke()
  }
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
    blend.value = T.MathUtils.smoothstep(innerHeight / (cam.top - cam.bottom), 2.5, 5)
    if (blend.value && Math.max(Math.abs(x - center.x), Math.abs(z - center.y)) > 36) {
      center.set(Math.round(x), Math.round(z))
      paint(inset.getContext('2d'), 8, center.x - 128, center.y - 128)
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
      vec2 pos=vec2(vMapUv.x,1.-vMapUv.y)*vec2(${worldWidth}.,${worldDepth}.)-${margin}.;
      vec2 delta=(pos-focusXZ)/256.;
      float mixIn=insetBlend*(1.-smoothstep(.36,.495,max(abs(delta.x),abs(delta.y))));
      vec3 surface=mix(diffuseColor.rgb, texture2D(insetMap,.5+delta*vec2(1.,-1.)).rgb,mixIn);
      float fine=grainAt(pos/18.);
      float grit=grainAt(pos/73.);
      float patches=grainAt(pos/1320.);
      float turf=smoothstep(.05,.16,surface.g-max(surface.r,surface.b));
      float asphalt=(1.-smoothstep(.22,.46,surface.r))*step(surface.g,surface.b);
      float water=smoothstep(.15,.33,surface.b-surface.r)*step(surface.r+.2,surface.g);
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
  const pixels = ctx.getImageData(0, 0, 3677, 2433).data
  for (let z = 5; z < 2433; z += 11)
    for (let x = 5; x < 3677; x += 11) {
      const X = x + Math.floor(random() * 10),
        Z = z + Math.floor(random() * 10)
      const i = (Z * 3677 + X) * 4
      if (
        pixels[i + 1] > pixels[i] + 28 &&
        pixels[i + 1] > pixels[i + 2] + 40 &&
        random() < (pixels[i] < 145 ? 0.9 : 0.43)
      )
        tree(X, Z)
    }
  for (let i = 0; i < data.trees.length; i += 2) tree(data.trees[i], data.trees[i + 1])
  for (const r of data.roads) {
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
                const pixel = 4 * (pz * 3677 + px)
                if (px < 0 || px >= 3677 || pixels[pixel] !== 173 || pixels[pixel + 1] !== 179) {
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
