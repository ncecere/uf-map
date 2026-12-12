import { GridIndex, ringBBox, pointInRings } from './network/grid.js'
import { buildPathGraph, route } from './network/route.js'
const networks = new WeakMap()
export function pedestrianGraph(data) {
  if (networks.has(data)) return networks.get(data)
  const grid = new GridIndex(64)
  for (const b of [...data.buildings, ...data.stadiums]) {
    if (b.k === 'no' || b.id === 1852) continue
    const bb = ringBBox(b.p[0])
    grid.insert(bb, { ...b, type: 'building', bb })
  }
  const queryRect = grid.query.bind(grid)
  const at = (x, y) => queryRect(x, y, x, y).find((b) => pointInRings(x, y, b.p))
  const pathGraph = buildPathGraph({ ...data, at, queryRect })
  networks.set(data, pathGraph)
  return pathGraph
}
export function walking(data) {
  const pathGraph = pedestrianGraph(data)
  const end = (b) => b.access || (b.p ? b : [b.cx, b.cy])
  return (from, to, avoidSteps = false) =>
    route({ pathGraph }, end(from), end(to), { avoidSteps, maxSnap: 65, legs: true })
}
