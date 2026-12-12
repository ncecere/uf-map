import { roofUnits } from './equipment.js'
import { monuments } from './monuments'
import { fixtures, plaza } from './fixtures'
import { campus } from './campus'
import * as T from 'three'
import { lamps } from './daylight'
import { architecture } from './materials'
import { ground } from './ground'
import { landmarks } from './landmarks'

export function city(scene, data, gators) {
  let seed = 927
  const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  const batches = new Map(),
    cube = new T.BoxGeometry(),
    trunk = new T.CylinderGeometry(0.45, 0.7, 1, 5),
    leaf = new T.DodecahedronGeometry(1)
  let owner
  function instance(geo, x, y, z, w, h, d, c, a = 0) {
    const key = geo.id + ':' + Math.floor(x / 256) + ':' + Math.floor(z / 256)
    if (!batches.has(key)) batches.set(key, { shape: geo, items: [] })
    batches.get(key).items.push([x, y, z, w, h, d, c, a, owner])
  }
  const box = (...args) => instance(cube, ...args)
  function tree(x, z) {
    const r = 3.25 + random() * 4.25
    const hue = ['#529d52', '#72a84e', '#37895c', '#83ad47', '#45894b', '#388d6a', '#79ae50'][
      Math.floor(random() * 7)
    ]
    if (x > 2100 && z < 1000 && r < 3.81 && (x + z) % 3 < 1.6) {
      const h = 10 + r
      instance(trunk, x, h / 2, z, 0.44, h, 0.44, '#98745a')
      for (let i = 0; i < 10; i++) {
        const a = i * 2.4,
          pitch = 0.54 - (i % 4) * 0.36
        const q = new T.Quaternion().setFromEuler(new T.Euler(0, a, pitch, 'YXZ'))
        instance(
          leaf,
          x + 1.62 * Math.cos(a),
          h + Math.sin(pitch) * 1.8,
          z - 1.62 * Math.sin(a),
          2.24,
          0.23,
          0.72,
          i % 2 ? '#559447' : '#77ac49',
          q,
        )
      }
      return
    }
    const tall = random() < 0.19
    const height = r * (tall ? 1.96 : r > 5.5 ? 1.26 : 1.53)
    instance(trunk, x, height * 0.48, z, 1, height, 1, '#77543d')
    instance(leaf, x, height, z, r * 0.89, r * (tall ? 1.43 : 0.86), r * 0.93, hue, random() * 6)
    if (!tall && r > 4.5) {
      for (let j = 0; j < 3; j++) {
        const a = 2.094 * j + r
        instance(
          leaf,
          x + 0.85 * r * Math.cos(a),
          height + r * (random() * 0.4 - 0.25),
          z + 0.85 * r * Math.sin(a),
          r * 0.84,
          r * 0.56,
          r * 0.63,
          hue,
          a,
        )
      }
    }
  }
  ground(scene, data, tree, box, random)
  lamps(scene, data, box, random)
  const bays = [],
    pos = [],
    colors = [],
    owners = [],
    color = new T.Color()
  function tri(a, b, c, paint, kind = 0, uv = null) {
    for (let j = 0; j < 3; j++) {
      const p = [a, b, c][j]
      bays.push(uv ? uv[j][0] : p[0] / 5, uv ? uv[j][1] : p[2] / 5, kind, owner.id || 0)
    }
    pos.push(...a, ...b, ...c)
    color.set(paint)
    for (let i = 0; i < 3; i++) colors.push(color.r, color.g, color.b)
    owners.push(owner)
  }
  function quad(a, b, c, d, paint) {
    const kind = owner.id === 110 && ['#c65136', '#d46040', '#b64e37'].includes(paint) ? 7 : 0
    tri(a, b, c, paint, kind)
    tri(a, c, d, paint, kind)
  }
  for (const b of data.buildings) {
    if ([1852, 337, 754].includes(b.id) || b.k === 'no') continue
    owner = b
    const h = { 1: 10, 2: 10, 66: 35, 110: 13, 139: 13, 677: 15 }[b.id] || b.h || 6
    const rings = b.p.map((p) => {
      const ring = []
      for (let i = 0; i < p.length; i += 2) ring.push(new T.Vector2(p[i], p[i + 1]))
      return ring
    })
    const faces = T.ShapeUtils.triangulateShape(rings[0], rings.slice(1))
    const points = rings.flat().map((v) => [v.x, h, v.y])
    const tile = !!b.slope
    const wall = [2, 66, 110, 677].includes(b.id)
      ? '#bd674e'
      : b.id === 1
        ? '#eddfcb'
        : b.m === 'brick' || b.hist || b.k === 'dormitory'
          ? ['#c26a4e', '#cb7458', '#b75c43'][b.id % 3]
          : ['#f3d9b7', '#e9b48a', '#e8c6a1', '#d98c66'][b.id % 4]
    const roof =
      b.id === 85
        ? '#656b70'
        : b.id === 4
          ? '#797b77'
          : tile
            ? '#e27043'
            : b.rc === 'blue'
              ? '#7494a8'
              : ['#efe8d6', '#d5d6cd', '#f4f0e5', '#bbbcb9', '#ddd3bf', '#b5bdc0'][b.id % 6]
    if (b.slope && ![4, 85, 343, 110].includes(b.id)) {
      const pitch = Math.min(0.68, 8 / Math.max(...b.slope.vertices.map((v) => v[2])))
      const ridge = b.slope.vertices.map(([x, z, r]) => [x, h + pitch * r, z])
      for (const [i, j, k] of b.slope.triangles) tri(ridge[i], ridge[k], ridge[j], roof, 7)
    } else
      for (const [i, j, k] of faces) tri(points[i], points[k], points[j], roof, b.rc === 'blue' ? 10 : 9)
    for (const ring of rings)
      for (let i = 0; i < ring.length; i++) {
        const v = ring[i],
          u = ring[(i + 1) % ring.length],
          dx = u.x - v.x,
          dz = u.y - v.y,
          len = Math.hypot(dx, dz)
        if (len < 0.05) continue
        const a = -Math.atan2(dz, dx),
          x = (u.x + v.x) / 2,
          z = (u.y + v.y) / 2
        if (!tile && b.a > 620 && ![1, 2, 66, 110, 139, 677, 1733].includes(b.id)) {
          box(x, h + 0.22, z, len + 0.1, 0.48, 0.33, '#b1aaa0', a)
          box(x, h + 0.51, z, len + 0.15, 0.13, 0.44, '#ece4d6', a)
        }
        const historic = b.hist || b.slope || [2, 110].includes(b.id)
        const glass = b.id === 343 || b.id === 1733 || b.id === 1 || (b.id === 677 && x > 2604)
        const blank =
          len < 2.8 ||
          b.a < 80 ||
          [66, 139].includes(b.id) ||
          ['shed', 'roof', 'greenhouse'].includes(b.k)
        const kind = blank
          ? 6
          : glass
            ? 5
            : b.k === 'parking'
              ? 4
              : historic
                ? 2
                : [67, 70, 85, 4, 677, 133, 104, 742].includes(b.id)
                  ? 3
                  : b.id % 3 === 0
                    ? 11
                    : 1
        const floors = Math.max(1, Number(b.lv) || Math.round(h / (b.k === 'dormitory' ? 3.4 : 4))),
          count = Math.max(1, Math.round(len / (historic ? 3.55 : 4.15)))
        const A = [v.x, 0, v.y],
          B = [u.x, 0, u.y],
          C = [u.x, h, u.y],
          D = [v.x, h, v.y]
        const surface = glass ? '#ebf7ff' : wall
        tri(A, B, C, surface, kind, [
          [0, floors],
          [count, floors],
          [count, 0],
        ])
        tri(A, C, D, surface, kind, [
          [0, floors],
          [count, 0],
          [0, 0],
        ])
        if (len < 1.8) continue
        const trim = historic ? '#ffdfaf' : '#f4e9d9'
        const band = (y, height, depth, c) => box(x, y, z, len + 0.14, height, depth, c, a)
        band(h, 0.42, 0.78, trim)
        if ([66, 343].includes(b.id) || b.a < 120) continue
        band(0.47, 0.94, 0.42, historic ? '#cfb596' : '#b9ada0')
        if (len < 4) continue
        band(h - 0.52, 0.23, 0.5, historic ? '#904739' : '#ac9583')
        if (historic || glass || b.k === 'parking') {
          for (let j = 1; j < floors; j++) band((j * h) / floors, 0.22, 0.38, trim)
        }
        const spacing = glass ? 1 : historic ? 3 : 4
        for (let j = 0; j < count; j += spacing) {
          const t = j / count
          box(
            v.x + dx * t,
            h * 0.5,
            v.y + dz * t,
            glass ? 0.22 : 0.54,
            h,
            0.65,
            glass ? '#b7cad1' : historic ? '#ac5944' : trim,
            a,
          )
        }
        if (!blank && len > 12 && b.k !== 'parking' && b.id !== 110 && b.id !== 1733) {
          const t = (Math.floor(count / 2) + 0.5) / count
          const X = v.x + dx * t,
            Z = v.y + dz * t
          box(X, 1.56, Z, 2.75, 3.12, 0.6, trim, a)
          box(X, 1.48, Z, 2.32, 2.96, 0.68, '#204358', a)
          box(X, 1.48, Z, 0.12, 2.96, 0.75, trim, a)
          box(X, 3.24, Z, 3.7, 0.27, 2.7, historic ? '#eac79a' : '#477584', a)
          box(X, 0.14, Z, 3.95, 0.28, 2.4, '#d7c6b1', a)
        }
      }
    for (const [x, z] of roofUnits(b, faces, points)) {
      box(x, h + 0.8, z, 4, 1.6, 3, '#a6adb1')
      box(x, h + 1.7, z, 4.2, 0.28, 3.2, '#e3e6e6')
      for (const side of [-1, 1]) box(x + side, h + 1.86, z, 1.5, 0.11, 1.8, '#687782')
    }
  }
  const claim = (id) => {
    owner =
      id === 'field'
        ? data.stadiums[0]
        : typeof id === 'string'
          ? { id }
          : data.buildings.find((b) => b.id === id)
    return owner
  }
  owner = null
  fixtures(scene, box)
  plaza(instance, box, claim)
  monuments(box, instance, claim)
  campus(box, quad, instance, claim)
  landmarks(scene, box, quad, instance, claim, gators)
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geo.setAttribute('bay', new T.Float32BufferAttribute(bays, 4))
  geo.computeVertexNormals()
  const mesh = new T.Mesh(geo, architecture())
  mesh.castShadow = mesh.receiveShadow = true
  scene.add(mesh)
  const treeFocus = { value: new T.Vector4() }
  const foliage = new T.MeshLambertMaterial()
  // Clear the line of sight to the selected facade in close-up mode.
  foliage.onBeforeCompile = (shader) => {
    shader.uniforms.treeFocus = treeFocus
    shader.vertexShader =
      'uniform vec4 treeFocus;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      vec2 delta=instanceMatrix[3].xz-treeFocus.xy;
      vec2 facing=vec2(sin(treeFocus.z),cos(treeFocus.z));
      float across=abs(dot(delta,vec2(facing.y,-facing.x)));
      if(treeFocus.w>0. && across<treeFocus.w && dot(delta,facing)>-2. && length(delta)<treeFocus.w+50.) transformed*=0.;
    `,
      )
  }
  const depth = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking })
  depth.onBeforeCompile = foliage.onBeforeCompile
  for (const { shape, items } of batches.values()) {
    const group = new T.InstancedMesh(
        shape,
        shape === leaf || shape === trunk ? foliage : new T.MeshLambertMaterial(),
        items.length,
      ),
      matrix = new T.Matrix4(),
      scale = new T.Vector3()
    items.forEach(([x, y, z, w, h, d, c, a], i) => {
      ;(a.isQuaternion ? matrix.makeRotationFromQuaternion(a) : matrix.makeRotationY(a))
        .scale(scale.set(w, h, d))
        .setPosition(x, y, z)
      group.setMatrixAt(i, matrix)
      group.setColorAt(i, color.set(c))
    })
    if (items.some((item) => item[8])) group.userData.owners = items.map((item) => item[8])
    group.name = shape === leaf || shape === trunk ? 'trees' : 'details'
    if (group.name === 'trees') group.customDepthMaterial = depth
    group.castShadow = true
    group.receiveShadow = true
    scene.add(group)
  }
  return { mesh, owners, treeFocus }
}
