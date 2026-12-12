import { banks } from './monuments'
import * as T from 'three'
import { dusk } from './materials'

const $ = (s) => document.querySelector(s)
const phases = [
  [0, 0x799fff, 0.34, 0x829bed, 0.64, 0x1b2945, 1],
  [5, 0x799fff, 0.34, 0x829bed, 0.64, 0x1b2945, 1],
  [6, 0xfc968b, 0.64, 0xa2a9f2, 0.82, 0xaa8eac, 0.72],
  [7.5, 0xffc281, 1.88, 0xc6dcff, 1.29, 0xf9d3a7, 0.12],
  [10, 0xfff2e5, 2.02, 0xe4f1ff, 1.64, 0xc1dbdb, 0],
  [14, 0xfff3df, 2.06, 0xe2efff, 1.69, 0xb4d9cd, 0],
  [17, 0xffdfaa, 2.02, 0xdadfff, 1.48, 0xfad6af, 0.03],
  [18.4, 0xff9b5b, 1.7, 0xc1aeda, 1.19, 0xffb789, 0.35],
  [19.3, 0xff7d5a, 0.65, 0x909bea, 0.83, 0x9b809f, 0.78],
  [20.5, 0x799fff, 0.34, 0x829bed, 0.64, 0x1b2945, 1],
  [24, 0x799fff, 0.34, 0x829bed, 0.64, 0x1b2945, 1],
]
export const timeOfDay = { hour: 14.5 }
export function daylight(scene, sun, sky, renderer, onHour) {
  const clock = $('#clock'),
    panel = $('#timePanel'),
    slider = $('#hour'),
    play = $('#play'),
    speed = $('#speed')
  let hour = 14.5,
    running = !matchMedia('(prefers-reduced-motion: reduce)').matches,
    last = -1,
    lastSun = -1
  const real = $('#realtime')
  const eastern = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'America/New_York',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  })
  real.onchange = () => {
    running = false
    last = -1
    status()
  }
  const tint = new T.Color()
  function status() {
    play.textContent = running ? 'Pause' : 'Play'
    play.setAttribute('aria-label', running ? 'Pause day cycle' : 'Play day cycle')
    clock.classList.toggle('running', running)
  }
  status()
  clock.onclick = () => {
    panel.hidden = !panel.hidden
    clock.setAttribute('aria-expanded', String(!panel.hidden))
  }
  document.addEventListener('pointerdown', (e) => {
    if (!e.target.closest('#timePanel,#clock')) {
      panel.hidden = true
      clock.setAttribute('aria-expanded', 'false')
    }
  })
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') panel.hidden = true
  })
  const set = (value) => {
    real.checked = false
    hour = value
    last = -1
    running = false
    status()
    update(0, sun.target.position.x, sun.target.position.z, true)
    renderer.shadowMap.needsUpdate = true
  }
  slider.oninput = () => set(+slider.value / 60)
  play.onclick = () => {
    real.checked = false
    running = !running
    status()
  }
  for (const el of panel.querySelectorAll('[data-time]')) el.onclick = () => set(+el.dataset.time)
  function update(dt, x, z, force) {
    if (real.checked) {
      const [h, m] = eastern.format(new Date()).split(':').map(Number)
      hour = h + m / 60
    }
    if (running) {
      const previousHour = Math.floor(hour)
      hour = (hour + (dt * Number(speed.value)) / 60) % 24
      if (previousHour !== Math.floor(hour)) onHour(Math.floor(hour), Number(speed.value) > 7)
    }
    timeOfDay.hour = hour
    const minute = Math.floor(hour * 60)
    if (last === minute && !force) return false
    last = minute
    const label =
      (Math.floor(hour) % 12 || 12) +
      ':' +
      String(minute % 60).padStart(2, '0') +
      (hour < 12 ? ' AM' : ' PM')
    $('#clock time').textContent = label
    $('#timePanel output').textContent = label
    slider.value = minute
    clock.classList.toggle('afterdark', hour < 6.5 || hour > 19)
    const idx = phases.findIndex((p) => p[0] > hour),
      a = phases[idx - 1],
      b = phases[idx],
      t = (hour - a[0]) / (b[0] - a[0])
    const blend = (i) => T.MathUtils.lerp(a[i], b[i], t)
    sun.color.set(a[1]).lerp(tint.set(b[1]), t)
    sun.intensity = blend(2)
    sky.color.set(a[3]).lerp(tint.set(b[3]), t)
    sky.intensity = blend(4)
    sky.groundColor.set(0xc6d5fb).lerp(tint.set(0x334989), blend(6))
    scene.background.set(a[5]).lerp(tint.set(b[5]), t)
    dusk.value = blend(6)
    if (Math.abs(lastSun - minute) >= 2 || force) {
      lastSun = minute
      const angle = ((hour - 6) * Math.PI) / 13
      sun.position.set(x + 1200 * Math.cos(angle), 450 + 1050 * Math.max(0, Math.sin(angle)), z + 490)
      sun.target.position.set(x, 0, z)
      renderer.shadowMap.needsUpdate = true
    }
    return true
  }
  return update
}

// A luminous globe and a soft pool of light share one instance per lamp.
export function lamps(scene, data, box, random) {
  const locations = []
  for (const road of data.roads) {
    if (road.w < 6 || road.k === 'aisle') continue
    let dist = 8 + random() * 29
    for (let i = 2; i < road.p.length; i += 2) {
      const [x, z, X, Z] = road.p.slice(i - 2, i + 2),
        len = Math.hypot(X - x, Z - z)
      if (!len) continue
      const dx = (X - x) / len,
        dz = (Z - z) / len
      for (; dist < len; dist += 34) {
        const side = locations.length % 2 ? -1 : 1,
          d = side * (road.w / 2 + 0.8)
        const u = x + dist * dx - dz * d,
          v = z + dist * dz + dx * d
        box(u, 3, v, 0.18, 6, 0.18, '#384454')
        box(u, 0.47, v, 0.39, 0.94, 0.39, '#384454')
        box(u, 5.98, v, 0.69, 0.27, 0.69, '#253541')
        locations.push([u, 6.36, v, 1])
      }
      dist -= len
    }
  }
  for (const [X, base, Z] of banks) locations.push([X, base + 7, Z, 3])
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const g = canvas.getContext('2d'),
    grad = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  grad.addColorStop(0, '#fff5b8')
  grad.addColorStop(0.36, '#ffbb6475')
  grad.addColorStop(1, '#ff932000')
  g.fillStyle = grad
  g.fillRect(0, 0, 128, 128)
  const halo = new T.CanvasTexture(canvas)
  halo.colorSpace = T.SRGBColorSpace
  const mat = new T.MeshBasicMaterial({
    map: halo,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
  })
  const globe = new T.MeshBasicMaterial({ color: 0xfff1c6 })
  const n = locations.length,
    bulbs = new T.InstancedMesh(new T.SphereGeometry(0.43, 6, 4), globe, n)
  const pools = new T.InstancedMesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), mat, n)
  const m = new T.Matrix4()
  locations.forEach(([x, y, z, k], i) => {
    bulbs.setMatrixAt(i, m.makeScale(k, k, k).setPosition(x, y, z))
    pools.setMatrixAt(i, m.makeScale(24 * k, 1, 24 * k).setPosition(x, 0.12, z))
  })
  pools.onBeforeRender = () => {
    mat.opacity = dusk.value * 0.62
  }
  bulbs.onBeforeRender = () => globe.color.setScalar(0.72 + 0.65 * dusk.value)
  scene.add(pools, bulbs)
}
