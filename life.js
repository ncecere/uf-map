import { deckHeight } from './overpass.js'
import * as T from 'three'
import { pedestrianGraph } from './walking.js'
import { cumOf } from './network/route'
import { traffic } from './traffic'
import { timeOfDay } from './daylight'
import { dusk } from './materials'

function sample(actor) {
  const { e, dir, s } = actor,
    p = e.p,
    dist = dir === 1 ? s : e.len - s,
    arcs = cumOf(e)
  let k = 1
  while (k < arcs.length - 1 && arcs[k] < dist) k++
  const len = arcs[k] - arcs[k - 1] || 1
  const dx = (p[k * 2] - p[k * 2 - 2]) / len,
    dz = (p[k * 2 + 1] - p[k * 2 - 1]) / len
  const lat = dir * actor.lane * Math.min(1, s / 4, (e.len - s) / 4)
  actor.x = p[k * 2 - 2] + dx * (dist - arcs[k - 1]) - dz * lat
  actor.z = p[k * 2 - 1] + dz * (dist - arcs[k - 1]) + dx * lat
  actor.heading = Math.atan2(dz * dir, dx * dir)
}
function pedestrians(data, random) {
  const graph = pedestrianGraph(data)
  const actors = []
  const colors = ['#ff5717', '#184ac5', '#eead2c', '#fefbee', '#fa623a', '#2058aa', '#44a78c', '#bd4997']
  const place = (o, e, dir, s) => {
    Object.assign(o, { e, dir, s, lane: o.offset })
    sample(o)
  }
  const starts = graph.edges.filter((e) => e.len > 20 && e.k !== 'road')
  for (const e of starts) {
    const spacing = 27
    for (let s = 4 + random() * spacing; s < e.len - 4; s += spacing * (0.65 + random() * 0.7)) {
      const o = {
        offset: random() * 0.75 - 0.14,
        speed: random() < 0.12 ? 3.1 : 1.12 + random() * 0.75,
        color: colors[Math.floor(random() * colors.length)],
        skin: ['#edbb8e', '#a46140', '#75402b', '#d59469'][Math.floor(random() * 4)],
        phase: random() * 6,
        rank: random(),
        speedNow: 0,
      }
      place(o, e, e.oneway || random() < 0.5 ? 1 : -1, s)
      o.angle = o.heading
      actors.push(o)
    }
  }
  function update(dt) {
    for (const o of actors) {
      const { e, dir } = o
      o.speedNow = Math.min(o.speed, o.speedNow + dt * 8)
      o.s += dt * o.speedNow
      if (o.s >= e.len) {
        const node = dir === 1 ? e.b : e.a
        const ways = graph.nodes[node].edges
          .map((i) => graph.edges[i])
          .filter((n) => n !== e && n.k !== 'road' && (!n.oneway || n.a === node))
        const same = ways.find((n) => e.road.n && n.road.n === e.road.n)
        const next = same && random() < 0.8 ? same : ways[Math.floor(random() * ways.length)]
        if (next) place(o, next, next.a === node ? 1 : -1, o.s - e.len)
        else if (!e.oneway) place(o, e, -dir, 0)
        else place(o, starts[Math.floor(random() * starts.length)], 1, 0)
      } else sample(o)
      const diff = o.heading - o.angle
      o.angle += Math.atan2(Math.sin(diff), Math.cos(diff)) * Math.min(1, dt * 8)
    }
  }
  return { actors, update }
}

export function life(scene, data) {
  let seed = 9453
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const cars = traffic(data, random),
    people = pedestrians(data, random)
  const matrix = new T.Matrix4(),
    scale = new T.Vector3(),
    paint = new T.Color()
  function batch(size, material, geometry = new T.BoxGeometry()) {
    const m = new T.InstancedMesh(geometry, material, size)
    m.instanceMatrix.setUsage(T.DynamicDrawUsage)
    m.frustumCulled = false
    m.count = 0
    scene.add(m)
    return m
  }
  const body = batch(36000, new T.MeshLambertMaterial()),
    lights = batch(6000, new T.MeshBasicMaterial())
  const shade = batch(
    5000,
    new T.MeshBasicMaterial({ transparent: true, opacity: 0.28, depthWrite: false }),
    new T.CircleGeometry(1, 10).rotateX(-Math.PI / 2),
  )
  const batches = [body, lights, shade]
  function draw(m, x, y, z, w, h, d, c, angle = 0) {
    if (m.count >= m.instanceMatrix.count) return
    matrix
      .makeRotationY(-angle)
      .scale(scale.set(w, h, d))
      .setPosition(x, y, z)
    m.setMatrixAt(m.count, matrix)
    m.setColorAt(m.count++, paint.set(c))
  }
  let time = 0
  function update(dt, cam, view, enabled) {
    for (const m of batches) m.count = 0
    if (!enabled) return
    dt = Math.min(dt, 0.08)
    time += dt
    const alpha = cars.update(dt, time)
    people.update(dt, time)
    const point = new T.Vector3()
    const visible = (x, z) => {
      point.set(x, 1, z).project(cam)
      return Math.abs(point.x) < 1.08 && Math.abs(point.y) < 1.08
    }
    const near = view.span < 300
    const distant = view.span / innerHeight > 1.25
    for (const j of cars.junctions)
      for (const a of j.approaches) {
        const x = a.x - a.hy * (a.w / 2 + 0.65),
          z = a.y + a.hx * (a.w / 2 + 0.65)
        if (!visible(x, z)) continue
        draw(body, x, 2.4, z, 0.17, 4.8, 0.17, '#33404b')
        draw(body, x, 4.6, z, 0.64, 1.74, 0.65, '#243242')
        const state = j.lamps[a.group]
        draw(
          lights,
          x,
          state === 'g' ? 4.08 : state === 'r' ? 5.12 : 4.6,
          z,
          0.69,
          0.41,
          0.69,
          state === 'g' ? '#42ffae' : state === 'r' ? '#ff4339' : '#ffbc36',
        )
      }
    for (const walk of [false, true]) {
      const group = walk ? people : cars
      for (const o of group.actors) {
        const { color, bus } = o
        const x = walk ? o.x : T.MathUtils.lerp(o.lastX, o.x, alpha)
        const z = walk ? o.z : T.MathUtils.lerp(o.lastZ, o.z, alpha)
        const a = walk ? o.angle : T.MathUtils.lerp(o.lastAngle, o.angle, alpha)
        if ((walk && o.rank > 1 - dusk.value * 0.76) || !visible(x, z)) continue
        const c = Math.cos(a),
          s = Math.sin(a)
        const k = walk ? T.MathUtils.clamp(view.span / 245, 1, 1.82) : 1
        const grade = walk && Math.abs(Math.cos(a)) > 0.7 ? 0 : deckHeight(x, z, walk ? null : o.e.road)
        function part(u, y, v, w, h, d, col, m = body) {
          draw(m, x + k * (u * c - v * s), grade + k * y, z + k * (v * c + u * s), k * w, k * h, k * d, col, a)
        }
        if (distant) {
          if (walk) part(0, 0.95, 0, 0.55, 1.8, 0.58, color)
          else part(0, 0.85, 0, bus ? 10.8 : 4.6, 1.6, bus ? 2.65 : 2, bus ? '#18529b' : color)
          continue
        }
        if (walk) {
          const phase = Math.sin(time * (o.speed > 2 ? 13 : 8.6) + o.phase)
          part(0, 0.055, 0, 0.46, 0.01, 0.31, '#253534', shade)
          part(0, 1, 0, 0.41, 0.7, 0.56, color)
          part(0.015, 1.54, 0, 0.41, 0.43, 0.43, o.skin)
          part(-0.035, 1.77, 0, 0.48, 0.15, 0.45, '#422c22')
          if (near) {
            if (o.speed < 2) part(-0.25, 1, 0, 0.2, 0.51, 0.45, '#253652')
            for (const side of [-1, 1]) {
              part(side * phase * 0.17, 0.38, side * 0.14, 0.22, 0.7, 0.2, '#243550')
              part(-side * phase * 0.19, 1, side * 0.34, 0.2, 0.47, 0.14, o.skin)
              part(side * phase * 0.17 + 0.05, 0.09, side * 0.14, 0.34, 0.16, 0.22, '#f4eee9')
            }
          } else part(0, 0.36, 0, 0.3, 0.67, 0.4, '#182d47')
        } else {
          const van = !bus && o.rank < 0.16,
            len = bus ? 10.8 : van ? 5 : 4.6,
            w = bus ? 2.65 : 2
          part(0, 0.045, 0, len * 0.63, 0.01, w * 0.72, '#151d2c', shade)
          part(0, 0.77, 0, len, 1, w, bus ? '#18529b' : color)
          part(
            0,
            bus ? 1.94 : van ? 1.7 : 1.56,
            0,
            bus ? len - 0.1 : van ? 4 : 2.86,
            bus ? 1.32 : van ? 1 : 0.7,
            w - 0.12,
            '#284154',
          )
          part(
            -0.08,
            bus ? 2.68 : van ? 2.24 : 1.95,
            0,
            bus ? len : van ? 3.9 : 2.42,
            0.17,
            w - 0.13,
            bus ? '#fff3df' : color,
          )
          if (bus) {
            part(0, 1.24, 0, len, 0.23, w + 0.03, '#ff7025')
            for (let i = -4; i <= 4; i++) part(i, 1.96, 0, 0.13, 1.35, w, '#fff3df')
            part(-2, 2.89, 0, 3, 0.34, 1.68, '#bbc2c3')
          }
          for (const side of [-1, 1]) {
            if (near)
              for (const end of [-1, 1])
                part(end * len * 0.32, 0.42, side * w * 0.49, 0.72, 0.75, 0.23, '#202933')
            part(len / 2, 0.87, side * 0.64, 0.19, 0.28, 0.51, '#fff5be', lights)
            part(-len / 2, 0.85, side * 0.64, 0.18, 0.28, 0.5, '#ff3326', lights)
          }
        }
      }
    }
    if (document.querySelector('#game').checked && visible(2503, 505)) {
      const play = time % 13,
        run = Math.min(1, Math.max(0, (play - 3) / 4))
      for (const side of [-1, 1])
        for (let i = 0; i < 11; i++) {
          const x =
            2503 +
            (i < 5 ? (i - 2) * 1.65 : (i % 2 ? 1 : -1) * (i - 4) * 3) +
            Math.sin(i + side) * run * 4
          const z = 505 + side * (i < 5 ? 1 : 3 + (i % 3)) - run * (i < 5 ? 2 : 15 + i)
          draw(body, x, 1.64, z, 0.77, 1.27, 0.55, side === 1 ? '#0021a5' : '#fff4df')
          draw(body, x, 2.48, z, 0.54, 0.52, 0.57, side === 1 ? '#fa4616' : '#812233')
        }
    }
    if (visible(1243, 1291)) {
      for (let i = 0; i < 12; i++) {
        const t = time * 0.14 + i,
          x = 1243 + 56 * Math.sin(t),
          z = 1291 + 25 * Math.cos(t)
        draw(body, x, 21 + i * 0.8, z, 0.31, 0.29, 1.3, '#f6f5ed', t)
        for (const side of [-1, 1])
          draw(
            body,
            x + side * 0.69,
            21 + i * 0.8 + 0.34 * Math.sin(t * 18),
            z,
            1.22,
            0.15,
            0.5,
            '#eeeade',
          )
      }
    }
    // The two roosts by Lake Alice empty at dusk. Each bat spirals up
    // from its roost, then heads south across the lake.
    const hour = timeOfDay.hour
    if (
      hour > 18 &&
      hour < 20.5 &&
      Math.abs(view.x - 1115) < view.span + 170 &&
      Math.abs(view.z - 1170) < view.span + 170
    ) {
      const density = Math.min(1, (hour - 18) * 3, (20.5 - hour) * 2)
      for (let i = 0; i < 130 * density; i++) {
        const t = (time * 0.071 + i * 0.618) % 1,
          turn = t * 10 + i * 5.23
        const x = (i % 2 ? 1108 : 1122) + Math.sin(turn) * t * 44
        const z = (i % 2 ? 1127 : 1136) + t * t * 120 + Math.cos(turn) * t * 9
        const y = 5 + Math.sqrt(t) * 17 + Math.sin(turn * 2) * 2
        const flap = Math.sin(time * 21 + i) * 0.19
        draw(body, x, y, z, 0.15, 0.16, 0.37, '#271b31')
        for (const k of [-1, 1])
          draw(body, x + k * 0.33, y + flap, z, 0.58, 0.12, 0.31, '#644865', k * 0.45)
      }
    }
    for (const m of batches)
      if (m.count) {
        m.instanceMatrix.clearUpdateRanges()
        m.instanceMatrix.addUpdateRange(0, m.count * 16)
        m.instanceMatrix.needsUpdate = true
        m.instanceColor.clearUpdateRanges()
        m.instanceColor.addUpdateRange(0, m.count * 3)
        m.instanceColor.needsUpdate = true
      }
  }
  return update
}
