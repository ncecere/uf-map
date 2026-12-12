import { createElement, Bus, Bike, PhoneCall, DoorOpen, BookOpen, Utensils, SquareParking } from 'lucide'
import * as T from 'three'
import { Line2 } from 'three/addons/lines/Line2.js'
import { LineMaterial } from 'three/addons/lines/LineMaterial.js'
import { LineGeometry } from 'three/addons/lines/LineGeometry.js'
import { walking } from './walking'
const $ = (s) => document.querySelector(s)
export function explorer(scene, data, layers, places, choose, title, refresh) {
  const defs = [
    ['dining', 'Dining', Utensils, 'cafe restaurant fast_food'],
    ['bus', 'Bus stops', Bus, 'bus_stop'],
    ['racks', 'Bike parking', Bike, 'bicycle_parking'],
    ['phones', 'Blue lights', PhoneCall, 'blue_light'],
    ['libraries', 'Libraries', BookOpen, 'library'],
    ['entrances', 'Entrances', DoorOpen, ''],
    ['parking', 'Parking permits', SquareParking, ''],
  ]
  const groups = []
  const hosts = new Map()
  for (const b of places) if (b.uf && !hosts.has(b.uf)) hosts.set(b.uf, title(b))
  const buildings = places.filter((b) => b.uf && b.cx != null)
  const ids = new Set()
  function nearby(x, y) {
    let closest,
      dist = 130
    for (const b of buildings) {
      const d = Math.hypot(x - b.cx, y - b.cy)
      if (d < dist) {
        closest = b
        dist = d
      }
    }
    return closest ? 'Near ' + title(closest) : ''
  }
  const filter = document.createElement('select')
  filter.ariaLabel = 'Parking permit'
  filter.add(new Option('All permit zones', ''))
  layers.parking.zones.forEach((z, i) => filter.add(new Option(z.label, i)))
  const lots = new T.Group()
  lots.visible = false
  scene.add(lots)
  for (const [id, label, glyph, kinds] of defs) {
    const row = document.createElement('label')
    row.textContent = label
    const toggle = document.createElement('input')
    toggle.type = 'checkbox'
    toggle.id = id
    row.append(toggle)
    $('#options').append(row)
    const items = []
    function add(cx, cy, n, detail, zone, host) {
      const base = id + '-' + cx + '-' + cy
      const uid = ids.has(base) ? base + '-' + n : base
      if (ids.has(uid)) return
      ids.add(uid)
      const context = host || (id === 'dining' && detail !== label && detail) || nearby(cx, cy)

      const b = {
        id: uid,
        category: label,
        host: context,
        caption: [label, context || detail].filter(Boolean).join(' · '),
        cx,
        cy,
        n: n || label,
        address: detail === label ? context : detail || context,
        zone,
        glyph,
        layer: id,
      }
      items.push(b)
      places.push(b)
    }
    if (id === 'parking') {
      for (const a of layers.parking.lots) {
        const zone = layers.parking.zones[a.z]
        add(...a.c, a.n, a.d || zone.label, a.z)
        const rings = a.p.map((r) => {
          const points = []
          for (let i = 0; i < r.length; i += 2) points.push(new T.Vector2(r[i], -r[i + 1]))
          return points
        })
        const shape = new T.Shape(rings[0])
        shape.holes = rings.slice(1).map((r) => new T.Path(r))
        const overlay = new T.Mesh(
          new T.ShapeGeometry(shape),
          new T.MeshBasicMaterial({
            color: zone.color,
            transparent: true,
            opacity: 0.56,
            side: T.DoubleSide,
            depthWrite: false,
          }),
        )
        overlay.rotation.x = -Math.PI / 2
        overlay.position.y = 0.16
        overlay.userData.zone = a.z
        lots.add(overlay)
      }
    } else {
      const counts = new Map(),
        seen = new Set()
      for (const [x, z, n, d] of layers[id]) {
        if (id === 'entrances') {
          const at = [x, z, d, n].join('/')
          if (seen.has(at)) continue
          seen.add(at)
          const host = hosts.get(d) || 'Building ' + d
          const index = (counts.get(d) || 0) + 1
          counts.set(d, index)
          add(x, z, n || 'Entrance ' + index, host + ' · ' + d, undefined, host)
        } else
          add(x, z, id === 'dining' ? d : n, id === 'dining' ? n : typeof d === 'string' ? d : label)
      }
      for (const p of data.pois)
        if (
          kinds.split(' ').includes(p.k) &&
          !items.some((b) => Math.hypot(b.cx - p.x, b.cy - p.y) < 10)
        )
          add(p.x, p.y, p.n, label)
    }
    groups.push({ toggle, items, label, id, glyph })
    toggle.onchange = () => {
      if (id === 'parking') {
        lots.visible = toggle.checked
        filter.hidden = !toggle.checked
      }
      refresh()
    }
  }
  filter.hidden = true
  $('#options').append(filter)
  filter.onchange = () => {
    for (const lot of lots.children) lot.visible = !filter.value || lot.userData.zone === +filter.value
    refresh()
  }
  const note = document.createElement('small')
  note.textContent = 'Check UF for current permit rules and accessible entrances.'
  $('#options').append(note)
  const codes = places.filter((b) => b.ab && b.ufn && !b.symbol)
  let endpoints = []
  const active = new Map(),
    point = new T.Vector3()
  function render(cam, span, used, obstacles, names, selected) {
    const visible = new Set()
    function show(b) {
      if (b === selected || visible.size >= 95) return
      point.set(b.cx, b.h || 1, b.cy).project(cam)
      if (Math.abs(point.x) > 1 || Math.abs(point.y) > 1) return
      const x = ((point.x + 1) * innerWidth) / 2,
        y = ((1 - point.y) * innerHeight) / 2
      const hw = b.layer ? 15 : 9 + b.ab.length * 4
      if (
        obstacles.some(
          (r) => x + hw > r.left && x - hw < r.right && y + 15 > r.top && y - 15 < r.bottom,
        ) ||
        used.some(([X, Y, W]) => Math.abs(x - X) < hw + W + 4 && Math.abs(y - Y) < 32)
      )
        return
      used.push([x, y, hw])
      visible.add(b)
      let el = active.get(b)
      if (!el) {
        el = document.createElement('button')
        el.className = 'spot ' + (b.layer || 'code')
        if (Array.isArray(b.glyph)) el.append(createElement(b.glyph))
        else el.textContent = b.glyph || b.ab
        el.ariaLabel = el.title = title(b)
        if (b.layer === 'endpoint') {
          el.disabled = true
          el.tabIndex = -1
        } else el.onclick = () => choose(b)
        $('#extras').append(el)
        active.set(b, el)
      }
      el.style.transform = 'translate(' + x + 'px,' + y + 'px) translate(-50%,-50%)'
      el.inert = false
      el.classList.add('visible')
    }
    for (const b of endpoints) show(b)
    for (const { toggle, items } of groups)
      if (toggle.checked)
        for (const b of items)
          if (b.zone === undefined || !filter.value || b.zone === +filter.value) show(b)
    if (names && span < 315) for (const b of codes) show(b)
    for (const [b, el] of active)
      if (!visible.has(b) && !el.inert) {
        el.inert = true
        el.classList.remove('visible')
        setTimeout(() => {
          if (el.inert) {
            el.remove()
            active.delete(b)
          }
        }, 260)
      }
  }
  const rim = new Line2(
    new LineGeometry(),
    new LineMaterial({
      color: 0xfa4616,
      linewidth: 4,
      transparent: true,
      opacity: 0.94,
      depthWrite: false,
    }),
  )
  rim.visible = false
  rim.renderOrder = 5
  scene.add(rim)
  function outline(b) {
    rim.visible = !!b?.p
    if (!rim.visible) return
    const points = [],
      p = b.p[0]
    for (let i = 0; i < p.length; i += 2) points.push(p[i], 0.36, p[i + 1])
    points.push(p[0], 0.36, p[1])
    rim.geometry.dispose()
    rim.geometry = new LineGeometry().setPositions(points)
  }
  let path, walk
  function drawPath(pts = [], dashed = false) {
    endpoints = []
    if (path) {
      scene.remove(path)
      path.geometry.dispose()
      path.material.dispose()
      path = null
    }
    if (pts.length >= 4) {
      const vertices = []
      for (let i = 0; i < pts.length; i += 2) vertices.push(pts[i], 0.6, pts[i + 1])
      path = new Line2(
        new LineGeometry().setPositions(vertices),
        new LineMaterial({
          color: dashed ? 0xfa4616 : 0x0021a5,
          linewidth: dashed ? 3 : 5,
          transparent: true,
          opacity: 0.88,
          depthTest: false,
          depthWrite: false,
          dashed,
          dashSize: 6,
          gapSize: 4,
        }),
      )
      path.computeLineDistances()
      path.renderOrder = 4
      scene.add(path)
    }
    refresh()
  }
  function directions(a, b, avoid) {
    walk ??= walking(data)
    const result = walk(a, b, avoid)
    drawPath(result?.pts)
    if (result?.pts.length >= 4)
      endpoints = [
        { cx: result.pts[0], cy: result.pts[1], n: 'Start', glyph: 'A', layer: 'endpoint' },
        {
          cx: result.pts.at(-2),
          cy: result.pts.at(-1),
          n: 'Destination',
          glyph: 'B',
          layer: 'endpoint',
        },
      ]
    return result
  }
  return { render, drawPath, directions, outline, groups }
}
