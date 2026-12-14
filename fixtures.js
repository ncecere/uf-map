import { banks } from './monuments'
import * as T from 'three'
import { dusk } from './materials'

export function fixtures(scene, box) {
  function sign(text, x, y, z, w, h, a, background, ink) {
    const canvas = document.createElement('canvas')
    canvas.width = 1024
    canvas.height = Math.round((1024 * h) / w)
    const g = canvas.getContext('2d')
    g.fillStyle = background
    g.fillRect(0, 0, canvas.width, canvas.height)
    g.fillStyle = ink
    g.font = 'bold ' + Math.floor(canvas.height * 0.68) + 'px "Source Serif 4"'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillText(text, 512, canvas.height * 0.54, 970)
    const map = new T.CanvasTexture(canvas)
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 8
    const board = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map }))
    board.rotation.y = a
    board.position.set(x, y, z)
    board.onBeforeRender = () => board.material.color.setScalar(1 - dusk.value * 0.52)
    scene.add(board)
  }
  sign('J. WAYNE REITZ UNION', 2643, 4.2, 916.61, 25, 1.1, 0, '#f5e6cf', '#34425d')
  sign('FLORIDA GYMNASIUM', 2634, 8.4, 623.85, 18, 1.38, 0, '#f5e6cf', '#59402e')
  sign('STEPHEN C. O’CONNELL CENTER', 2263, 8, 630.15, 42, 2.2, 0, '#eeeae4', '#0021A5')
  sign('BEN HILL GRIFFIN STADIUM', 2503, 22.8, 633.25, 60, 2.55, 0, '#0021A5', '#ffeacb')
  sign('THE SWAMP', 2503, 44, 393.65, 40, 11, 0, '#0021A5', '#FA4616')
  sign('FLORIDA GATORS', 2503, 35, 608.42, 40, 11, Math.PI, '#0021A5', '#fff3d4')
  sign('SOUTH MAIN STATION',4808,1.52,896.48,4.35,0.73,Math.PI,'#f0efe9','#292e32')
  sign('THE LYNX',4805.26,1.82,897.62,1.26,0.48,-Math.PI/2,'#f0efe9','#292e32')
  sign('BOOKSTORE',4805.23,0.69,904.25,4.73,0.48,-Math.PI/2,'#f0efe9','#292e32')
  sign('Wawa',5975.31,5.25,325.1,4.31,0.87,Math.PI/2,'#f2df9e','#bd282c')
  sign('WAFFLE HOUSE',5834.99,3.71,307,12.8,0.79,Math.PI/2,'#ffd241','#1e2026')
  sign('Walgreens',6205.1,4.93,241.54,12,1.21,0,'#e5dccb','#b8152f')
  sign('UF INNOVATE', 3982, 12.71, 487.18, 13.2, 1.36, Math.PI, '#d7dddc', '#1d4172')
  sign('BO DIDDLEY PLAZA', 4930.6, 5.45, 309.5, 14.8, 1.75, 0, '#216773', '#ffe19c')
  sign('SEAGLE BUILDING', 4416, 3.25, 264.92, 2.87, 0.38, 0, '#007d67', '#fff1d6')
  sign('HIPPODROME', 4890.8, 5.8, 545.25, 3.8, 0.58, Math.PI, '#253441', '#fff0cf')
  sign('CADE', 4783.1, 6.45, 1203.35, 6.1, 2.1, -2.94, '#e8e9e7', '#303e49')
  // Waiting areas outside the student union and a row of banners at the arena.
  for (const [x, z] of [
    [2628, 921],
    [2640, 921],
    [2652, 921],
    [2230, 632],
    [2290, 632],
  ]) {
    box(x, 5, z, 0.14, 10, 0.14, '#b8b6b2')
    box(x + 0.87, 8, z, 1.62, 3.68, 0.14, x % 3 ? '#0021A5' : '#FA4616')
    box(x + 0.87, 6.62, z, 1.64, 0.32, 0.16, x % 3 ? '#FA4616' : '#0021A5')
  }
  for (const [x, z] of [
    [2629, 918.5],
    [2652, 918.5],
    [3007, 628],
    [3007, 635],
    [3049, 652],
    [3061, 652],
  ]) {
    for (const dx of [-1, 1]) box(x + dx, 0.31, z, 0.16, 0.62, 0.6, '#34404a')
    for (let i = 0; i < 4; i++) {
      box(x, 0.56, z + i * 0.17, 2.64, 0.11, 0.14, '#99512c')
      box(x, 0.68 + i * 0.16, z - 0.1, 2.64, 0.12, 0.12, '#a46134')
    }
  }
  // Additive sprites keep the fixture glow independent of camera direction.
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const ctx = canvas.getContext('2d'),
    g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  g.addColorStop(0, '#ffffff')
  g.addColorStop(0.13, '#d8f2ffab')
  g.addColorStop(0.5, '#91bbfc26')
  g.addColorStop(1, '#638aff00')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 128, 128)
  const glow = new T.SpriteMaterial({
    map: new T.CanvasTexture(canvas),
    depthWrite: false,
    blending: T.AdditiveBlending,
  })
  for (const [X, base, Z] of banks) {
    const lamp = new T.Sprite(glow)
    lamp.position.set(X, base + 7, Z)
    lamp.scale.set(45, 36, 1)
    lamp.onBeforeRender = () => {
      glow.opacity = dusk.value * 0.88
    }
    scene.add(lamp)
  }
}

export function plaza(instance, box, claim) {
  claim('french-fries')
  const beam = new T.BoxGeometry()
  function yellow(from, to) {
    const a = new T.Vector3(...from),
      b = new T.Vector3(...to)
    const center = a.clone().lerp(b, 0.5)
    const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), b.clone().sub(a).normalize())
    instance(
      beam,
      2919.5 + center.x,
      center.y,
      722.7 + center.z,
      0.28,
      a.distanceTo(b),
      0.28,
      '#ffbd0b',
      q,
    )
  }
  yellow([-5, 0, -0.3], [-3.2, 9.1, -0.2])
  yellow([-3.6, 0, 0.2], [-5.6, 10.1, 0.2])
  yellow([-4.3, 0, -1], [-4.35, 7.5, 0.9])
  yellow([-6.7, 0.1, 0], [1.8, 6.7, 0])
  yellow([-2.4, 0, 1.2], [-7, 4.7, -1])
  yellow([-1.8, 0.1, -1.8], [-6.5, 4.8, 2])
  yellow([-0.4, 5.8, 0], [6.7, 0, -0.3])
  yellow([2.7, 0, 0], [6.8, 5.7, 0])
  yellow([4.4, 0.1, 0.9], [4.6, 5, -0.5])
  yellow([2, 3.4, -1], [7.4, 0, 2])
  claim('the-potato')
  instance(new T.DodecahedronGeometry(1), 2973.2, 0.83, 601.1, 1.84, 1.25, 1.48, '#ad9176', 0.45)
  claim('gatorade-birthplace')
  box(2342.6, 1.2, 497.3, 0.18, 2.4, 0.18, '#384435')
  box(2342.6, 2.18, 497.3, 1.49, 1.04, 0.18, '#be9f4d')
  box(2342.6, 2.18, 497.3, 1.38, 0.93, 0.21, '#254738')
}
