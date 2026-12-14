import {
  buildCrossings,
  buildGraph,
  buildJunctions,
  cumOf,
  driveCore,
  laneOffsets,
  phaseOf,
  ROAD_SPEED,
} from './network/route.js'

// Keep the same through lane across map splits. On divided streets prioritize
// the middle lane, and on two-way streets stay to the right of the median.
function lanePoint(e, dir, s, lateral = e.lateral) {
  const d = dir === 1 ? s : e.len - s
  const arcs = cumOf(e),
    p = e.p
  let i = 1
  while (i < arcs.length - 1 && (arcs[i] <= d || arcs[i] === arcs[i - 1])) i++
  const len = arcs[i] - arcs[i - 1] || 1
  const dx = (p[2 * i] - p[2 * i - 2]) / len,
    dz = (p[2 * i + 1] - p[2 * i - 1]) / len
  const offset = dir * lateral
  return {
    e,
    dir,
    s,
    x: p[2 * i - 2] + dx * (d - arcs[i - 1]) - dz * offset,
    z: p[2 * i - 1] + dz * (d - arcs[i - 1]) + dx * offset,
  }
}

// Sample the planned lane in metres, independent of the frame rate or the
// spacing of road vertices. The filter spans both sides of a junction.
const radius = 10
const weights = Array.from({ length: radius * 2 + 1 }, (_, i) => Math.exp(-0.5 * ((i - radius) / 3.4) ** 2))
const total = weights.reduce((a, b) => a + b)
function trajectory(e, dir, s, random) {
  const raw = [],
    knots = []
  let cursor = s - radius - 1
  function advance() {
    while (cursor >= e.len) {
      cursor -= e.len
      const choices = e.exits[dir]
      const next =
        choices.length === 1 || random() < 0.84 ? choices[0] : choices[Math.floor(random() * choices.length)]
      e = next.e
      dir = next.dir
    }
    raw.push(lanePoint(e, dir, cursor))
    cursor++
  }
  function extend() {
    while (raw.length < weights.length) advance()
    let x = 0,
      z = 0
    for (let i = 0; i < weights.length; i++) {
      x += weights[i] * raw[i].x
      z += weights[i] * raw[i].z
    }
    knots.push({ ...raw[radius], x: x / total, z: z / total })
    raw.shift()
  }
  while (knots.length < 34) extend()
  return { knots, extend, progress: 0 }
}

function move(o, distance, dt) {
  const { knots: k, extend } = o.path
  o.path.progress += distance
  while (o.path.progress >= 1) {
    o.path.progress--
    k.shift()
    extend()
  }
  const t = o.path.progress,
    a = k[1],
    b = k[2]
  o.e = a.e
  o.dir = a.dir
  o.s = a.s + t
  if (o.s >= a.e.len) {
    o.e = b.e
    o.dir = b.dir
    o.s = Math.max(0, b.s + t - 1)
  }
  // Cubic interpolation keeps velocity continuous as each metre rolls past.
  const u = 1 - t
  const w0 = -0.5 * t * u * u,
    w3 = -0.5 * t * t * u
  const w1 = u * u * (1 + 2 * t) - w3,
    w2 = t * t * (1 + 2 * u) - w0
  o.x = k[0].x * w0 + a.x * w1 + b.x * w2 + k[3].x * w3
  o.z = k[0].z * w0 + a.z * w1 + b.z * w2 + k[3].z * w3
  const dx = (k[2].x - k[0].x) * (1 - t) + (k[3].x - k[1].x) * t
  const dz = (k[2].z - k[0].z) * (1 - t) + (k[3].z - k[1].z) * t
  const heading = Math.atan2(dz, dx)
  if (o.angle === undefined) o.angle = heading
  const diff = heading - o.angle
  const turn = Math.atan2(Math.sin(diff), Math.cos(diff))
  o.angle += Math.max(-1.6 * dt, Math.min(1.6 * dt, turn))
  // Slow before the bend, including a turnaround at a two-way dead end.
  const ahead = Math.atan2(k[10].z - k[6].z, k[10].x - k[6].x)
  const bend = Math.max(
    Math.abs(turn) * 2,
    Math.abs(Math.atan2(Math.sin(ahead - heading), Math.cos(ahead - heading))),
  )
  // Limit speed from upcoming curvature, so steering can keep pace even at a cul-de-sac.
  if (a.curveLimit === undefined) {
    let curveLimit = 15
    let prior = Math.atan2(k[2].z - k[0].z, k[2].x - k[0].x)
    for (let i = 2; i <= 18; i++) {
      const h = Math.atan2(k[i + 1].z - k[i - 1].z, k[i + 1].x - k[i - 1].x)
      const change = Math.abs(Math.atan2(Math.sin(h - prior), Math.cos(h - prior)))
      curveLimit = Math.min(curveLimit, Math.sqrt((0.88 / (change + 0.001)) ** 2 + 7 * Math.max(0, i - 4)))
      prior = h
    }
    a.curveLimit = curveLimit
  }
  o.limit = Math.min(a.curveLimit, 4.5 / (bend + 0.08), 12 / Math.max(1, Math.hypot(dx, dz) / 2))
}

export function traffic(data, random) {
  const graph = buildGraph(
    data.roads.filter((r) => r.w >= 6 && !r.restricted && !r.noTraffic),
    { snap: 1 },
  )
  // One-way dead ends outside the connected network would require respawning.
  const roads = graph.edges.filter(driveCore(graph))
  const crossings = buildCrossings({
    roadGraph: graph,
    pathGraph: buildGraph(data.paths.filter((p) => p.s === 'c')),
  })
  const junctions = buildJunctions({ paths: data.paths, roadGraph: graph, crossings }).filter((j) => j.signal)
  for (const j of junctions) for (const a of j.approaches) graph.edges[a.edge]['light' + a.dir] = { a, j }
  for (const e of roads) {
    const lanes = laneOffsets(e)
    e.lateral = lanes[e.oneway ? Math.floor(lanes.length / 2) : 0]
    e.exits = {}
    e.queue = { 1: [], '-1': [] }
  }
  for (const e of roads)
    for (const dir of e.oneway ? [1] : [1, -1]) {
      const node = dir === 1 ? e.b : e.a
      const end = graph.nodes[node]
      const approach = lanePoint(e, dir, Math.max(0, e.len - 6), 0)
      const angle = Math.atan2(end.y - approach.z, end.x - approach.x)
      const choices = end.edges
        .map((i) => graph.edges[i])
        .filter((n) => n.queue && n !== e && (!n.oneway || n.a === node))
        .map((n) => {
          const out = n.a === node ? 1 : -1
          const p = lanePoint(n, out, Math.min(n.len, 6), 0)
          const delta = Math.atan2(p.z - end.y, p.x - end.x) - angle
          return {
            e: n,
            dir: out,
            alignment: Math.cos(delta),
            score: Math.cos(delta) + (e.road.n && n.road.n === e.road.n ? 0.55 : 0),
          }
        })
      choices.sort((a, b) => b.score - a.score)
      const allowed = choices.filter((c) => c.alignment > -0.5)
      // A divided road can force a sharp bend. Never pick one as a random shortcut.
      e.exits[dir] = allowed.length
        ? allowed
        : choices.length
          ? [choices[0]]
          : [{ e, dir: e.oneway ? 1 : -dir }]
    }
  const actors = []
  const colors = ['#f74720', '#1c5cbd', '#fff8f0', '#f7b02e', '#314967', '#c7d0d4', '#efefec']
  for (const e of roads) {
    const spacing = e.w >= 9 ? 47 : 76
    for (let s = 12 + random() * spacing; s < e.len - 8; s += spacing * (0.65 + random() * 0.7)) {
      const dir = e.oneway || random() < 0.5 ? 1 : -1
      const o = {
        bus: e.w >= 8 && random() < 0.085,
        rank: random(),
        speed: 0.72 + random() * 0.32,
        speedNow: 0,
        color: colors[Math.floor(random() * colors.length)],
        path: trajectory(e, dir, s, random),
      }
      move(o, 0, 0)
      actors.push(o)
    }
  }
  // Hold a movement until the rear bumper clears the junction. Multiple
  // straight movements can share a green. Conflicting turns remain exclusive.
  for (const node of graph.nodes) {
    // A shallow fork can share pavement several metres beyond the graph node.
    const bearings = node.edges.map((i) => {
      const e = graph.edges[i],
        p = lanePoint(e, e.a === node.id ? 1 : -1, Math.min(10, e.len), 0)
      return Math.atan2(p.z - node.y, p.x - node.x)
    })
    node.tight = bearings.length === 2 && Math.cos(bearings[1] - bearings[0]) > -0.25
    node.clearance = bearings.some((v, i) => bearings.slice(i + 1).some((u) => Math.cos(u - v) > 0.93))
      ? 21
      : bearings.some((v, i) => bearings.slice(i + 1).some((u) => Math.cos(u - v) > 0.72))
        ? 15
        : 8
  }
  // Nearby approaches with overlapping stop zones must share one reservation.
  // Otherwise opposing vehicles can each own half of a short connecting road.
  for (const node of graph.nodes) node.gate = { nodes: [node] }
  for (const e of roads) {
    const a = graph.nodes[e.a],
      b = graph.nodes[e.b]
    if (a.gate === b.gate || e.len > a.clearance + b.clearance + 6) continue
    const group = b.gate.nodes
    for (const n of group) {
      n.gate = a.gate
      a.gate.nodes.push(n)
    }
  }
  const grants = new Map()
  function admitted(car) {
    return grants.get(car.node)?.some((move) => move.car === car)
  }
  // A divided street may have several crossings within one signal. Follow
  // the actual planned route to its exit, including turns after a median.
  function throughRoute(car, i, light) {
    if (!light) return null
    const { knots, extend } = car.path
    let last = knots[i - 1]
    const route = [last.e]
    const limit = i + 80
    for (; i < limit; i++) {
      if (i >= knots.length) extend()
      const k = knots[i]
      if (k.e === last.e && k.dir === last.dir) continue
      const exit = last.e.exits[last.dir].find((o) => o.e === k.e && o.dir === k.dir)
      if (!(exit?.alignment > 0.97) || route.includes(k.e)) return null
      route.push(k.e)
      if (!light.j.internal.includes(k.e.id)) return route
      last = k
    }
    return null
  }
  function compatible(a, b) {
    if (!a.route || !b.route || a.light.j !== b.light.j || a.light.a.group !== b.light.a.group) return false
    // Following and opposing traffic on the same alignment.
    const n = a.route.length
    if (
      n === b.route.length &&
      (a.route.every((e, i) => e === b.route[i]) || a.route.every((e, i) => e === b.route[n - 1 - i]))
    )
      return true
    // Separate carriageways on a divided road: parallel and no shared
    // junction node. Merges and crossings still need exclusive access.
    const u = a.light.a,
      v = b.light.a
    if (u.hx * v.hx + u.hy * v.hy > -0.97) return false
    return a.route
      .slice(1)
      .every((e) => b.route.slice(1).every((f) => e.a !== f.a && e.a !== f.b && e.b !== f.a && e.b !== f.b))
  }
  const stopLine = (light, car) => light.a.setback + (car.bus ? 5 : 2.5)
  function yieldAtNodes() {
    for (const [gate, active] of grants) {
      for (let i = active.length - 1; i >= 0; i--) {
        const { car, light } = active[i]
        // A follower can be granted green and still be queued upstream
        // when the light changes. Release it so cross traffic can start.
        const waiting =
          light &&
          light.j.lamps[light.a.group] !== 'g' &&
          car.e['light' + car.dir] === light &&
          car.e.len - car.s >= stopLine(light, car) - 0.2 &&
          car.speedNow < 0.5
        if (
          waiting ||
          (car.node !== gate &&
            gate.nodes.every((n) => Math.hypot(car.x - n.x, car.z - n.y) > n.clearance + (car.bus ? 3 : 0)))
        )
          active.splice(i, 1)
      }
      if (!active.length) grants.delete(gate)
    }
    const arrivals = []
    for (const car of actors) {
      car.node = null
      for (let i = 2; i < car.path.knots.length; i++) {
        const k = car.path.knots[i],
          last = car.path.knots[i - 1]
        if (k.e === last.e && k.dir === last.dir) continue
        const node = graph.nodes[last.dir === 1 ? last.e.b : last.e.a]
        const light = last.e['light' + last.dir]
        if (!light && node.edges.length === 2 && !node.tight && last.e !== k.e) continue
        const dist = i - 1 - car.path.progress - k.s
        if (dist < 0) continue
        car.node = node.gate
        const line = light ? dist - stopLine(light, car) : Infinity
        car.stop = Math.min(line, dist - node.clearance - (car.bus ? 3 : 0))
        // Do not enter a blocked exit. Let another approach clear the junction.
        const inside = admitted(car)
        const hasRoom =
          inside ||
          car.stop < 0 ||
          !k.e.queue[k.dir].some(
            (other) =>
              other !== car &&
              !other.source &&
              other.s < node.clearance + (car.bus ? 9 : 6) &&
              other.speedNow < 1,
          )
        if (
          !inside &&
          hasRoom &&
          car.stop < 14 &&
          (!light || light.j.lamps[light.a.group] === 'g' || line < -0.2)
        ) {
          arrivals.push({ car, light, route: throughRoute(car, i, light) })
        }
        break
      }
    }
    arrivals.sort((a, b) => a.car.stop - b.car.stop)
    for (const move of arrivals) {
      const gate = move.car.node
      const active = grants.get(gate)
      if (!active) grants.set(gate, [move])
      else if (active.every((other) => compatible(move, other))) active.push(move)
    }
  }
  function step(dt) {
    yieldAtNodes()
    for (const e of roads) {
      e.queue[1].length = 0
      e.queue[-1].length = 0
    }
    // Reserve the entry to the next lane before merging. Give priority to
    // vehicles already approaching that entry so neither has to snap to a stop.
    for (const o of actors) {
      o.e.queue[o.dir].push(o)
      if (o.e.len - o.s < 24 && (!o.node || admitted(o))) {
        const next = o.path.knots.find((k, i) => i >= 2 && (k.e !== o.e || k.dir !== o.dir))
        if (next) next.e.queue[next.dir].push({ s: o.s - o.e.len, bus: o.bus, source: o })
      }
    }
    for (const o of actors) {
      let gap = o.node && !admitted(o) ? o.stop : Infinity
      const check = (e, dir, s) => {
        const signal = e['light' + dir]
        if (signal && signal.j.lamps[signal.a.group] !== 'g') {
          const stop = e.len - s - stopLine(signal, o)
          if (stop >= -0.2) gap = Math.min(gap, stop)
        }
        for (const other of e.queue[dir]) {
          if (other === o || other.source === o || other.s <= s) continue
          if (other.source && other.source.speedNow < 0.5) continue
          gap = Math.min(gap, other.s - s - 6 - (o.bus ? 3 : 0) - (other.bus ? 3 : 0))
        }
      }
      check(o.e, o.dir, o.s)
      if (o.e.len - o.s < 32) {
        let prev = o
        for (let i = 2; i < o.path.knots.length; i++) {
          const k = o.path.knots[i]
          if (k.e !== prev.e || k.dir !== prev.dir) check(k.e, k.dir, k.s - (i - 1 - o.path.progress))
          prev = k
        }
      }
      const desired = Math.min(o.speed * (ROAD_SPEED[o.e.k] || 6), o.limit, Math.sqrt(9 * Math.max(0, gap)))
      o.speedNow = Math.max(0, Math.min(o.speedNow + dt * 2.8, Math.max(desired, o.speedNow - dt * 6)))
    }
    for (const o of actors) move(o, o.speedNow * dt, dt)
  }
  // Run identical physics ticks on phones and high refresh displays. Render
  // between the last two poses instead of quantizing motion to the tick rate.
  const tick = 1 / 30
  let remainder = 0
  function update(dt, time) {
    remainder += dt
    while (remainder + 1e-9 >= tick) {
      remainder -= tick
      for (const j of junctions) j.lamps = phaseOf(j, time - remainder).state
      for (const o of actors) {
        o.lastX = o.x
        o.lastZ = o.z
        o.lastAngle = o.angle
      }
      step(tick)
    }
    return Math.max(0, remainder / tick)
  }
  for (const j of junctions) j.lamps = phaseOf(j, 0).state
  for (const o of actors) {
    o.lastX = o.x
    o.lastZ = o.z
    o.lastAngle = o.angle
  }
  return { actors, junctions, update, graph }
}
