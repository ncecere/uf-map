// Movement networks: robust graph building for roads and paths, the connected walk network, A* routing and the
// junction model (signals / stop control) shared by the traffic sim and the road art. Pure functions over
// campus.json: safe on the main thread, in bake workers and in Node. See docs/ARCHITECTURE.md "Movement API".
import { GridIndex, pointInRings } from './grid.js';

const key = (x, y) => Math.round(x * 10) * 100003 + Math.round(y * 10);
const r1 = v => Math.round(v * 10) / 10;

function bboxOf(p, pad = 0) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (let i = 0; i < p.length; i += 2) { const x = p[i], y = p[i + 1]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return [x0 - pad, y0 - pad, x1 + pad, y1 + pad];
}
export function cumOf(e) {
  if (e.cum) return e.cum;
  const p = e.p, n = p.length >> 1, c = new Float32Array(n);
  for (let i = 1; i < n; i++) c[i] = c[i - 1] + Math.hypot(p[i * 2] - p[i * 2 - 2], p[i * 2 + 1] - p[i * 2 - 1]);
  return (e.cum = c);
}

// ---- graph ---------------------------------------------------------------------------------------
// ways: [{ p: flat polyline, k, w?, ow? }].  Returns
//   nodes: [{ id, x, y, edges: [edge id…] }]
//   edges: [{ id, a, b (node ids), road (the way), k, w, oneway, p (flat pts a→b), len }]
//   nearest(x, y, maxR) -> node            locate(x, y, maxR, ok?) -> { e, s, x, y, d } nearest point on an edge
// Ways are split wherever two of them share a vertex. Because hand-drawn and simplified data is never perfect,
// an END of a way that lies within `snap` metres of another way (but shares no vertex with it) is joined to it:
// onto that way's nearest vertex, or by splitting the segment it touches. `stats.snapped` counts those repairs.
export function buildGraph(ways, opts = {}) {
  const snap = opts.snap ?? 0.5;
  const count = new Map(), junc = new Set();
  const P = ways.map(w => w.p);
  for (const p of P) for (let i = 0; i < p.length; i += 2) { const k = key(p[i], p[i + 1]); count.set(k, (count.get(k) || 0) + 1); }
  let snapped = 0;
  if (snap > 0) {
    const segs = new GridIndex(48);
    ways.forEach((w, wi) => {
      const p = w.p;
      for (let i = 0; i + 3 < p.length; i += 2) segs.insert([Math.min(p[i], p[i + 2]), Math.min(p[i + 1], p[i + 3]), Math.max(p[i], p[i + 2]), Math.max(p[i + 1], p[i + 3])], { w: wi, i });
    });
    const ins = new Map();
    for (let wi = 0; wi < ways.length; wi++) {
      const src = ways[wi].p;
      if (src.length < 4) continue;
      for (let end = 0; end < 2; end++) {
        const i = end ? src.length - 2 : 0, x = src[i], y = src[i + 1];
        if (count.get(key(x, y)) >= 2) continue;
        let best = null, bd = snap + 1e-9, bt = 0, bx = 0, by = 0;
        for (const s of segs.query(x - snap, y - snap, x + snap, y + snap)) {
          if (s.w === wi) continue;
          const q = ways[s.w].p, x0 = q[s.i], y0 = q[s.i + 1], dx = q[s.i + 2] - x0, dy = q[s.i + 3] - y0, l2 = dx * dx + dy * dy;
          const t = l2 > 0 ? Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l2)) : 0;
          const qx = x0 + dx * t, qy = y0 + dy * t, d = Math.hypot(x - qx, y - qy);
          if (d < bd) { bd = d; best = s; bt = t; bx = qx; by = qy; }
        }
        if (!best) continue;
        const q = ways[best.w].p, j = best.i, L = Math.hypot(q[j + 2] - q[j], q[j + 3] - q[j + 1]);
        let nx, ny;
        if (bt * L < snap) { nx = q[j]; ny = q[j + 1]; }
        else if ((1 - bt) * L < snap) { nx = q[j + 2]; ny = q[j + 3]; }
        else {
          nx = r1(bx); ny = r1(by);
          let a = ins.get(best.w); if (!a) ins.set(best.w, a = []);
          a.push({ i: j, t: bt, x: nx, y: ny });
        }
        if (P[wi] === src) P[wi] = src.slice();
        P[wi][i] = nx; P[wi][i + 1] = ny;
        junc.add(key(nx, ny)); snapped++;
      }
    }
    for (const [wi, list] of ins) {
      // inserts refer to segment indices of the ORIGINAL polyline: apply from the far end backwards
      list.sort((a, b) => b.i - a.i || b.t - a.t);
      const p = P[wi] === ways[wi].p ? ways[wi].p.slice() : P[wi];
      for (const it of list) p.splice(it.i + 2, 0, it.x, it.y);
      P[wi] = p;
    }
  }
  const isJ = k => count.get(k) >= 2 || junc.has(k);
  const nodes = [], edges = [], nodeAt = new Map();
  const node = (x, y) => {
    const k = key(x, y); let n = nodeAt.get(k);
    if (!n) { n = { id: nodes.length, x, y, edges: [] }; nodes.push(n); nodeAt.set(k, n); }
    return n;
  };
  for (let wi = 0; wi < ways.length; wi++) {
    const r = ways[wi], p = P[wi], n = p.length;
    let start = 0;
    for (let i = 2; i < n; i += 2) {
      const last = i === n - 2;
      if (!last && !isJ(key(p[i], p[i + 1]))) continue;
      const pts = p.slice(start, i + 2);
      let len = 0;
      for (let k = 2; k < pts.length; k += 2) len += Math.hypot(pts[k] - pts[k - 2], pts[k + 1] - pts[k - 1]);
      if (len > 0.05) {
        const a = node(pts[0], pts[1]), b = node(pts[pts.length - 2], pts[pts.length - 1]);
        const e = { id: edges.length, a: a.id, b: b.id, road: r, k: r.k, w: r.w, oneway: !!r.ow, p: pts, len };
        edges.push(e); a.edges.push(e.id); if (b !== a) b.edges.push(e.id);
      }
      start = i;
    }
  }
  return finish({ nodes, edges, stats: { snapped } });
}

function finish(G) {
  let ngrid = null, egrid = null;
  G.nearest = (x, y, maxR = 400) => {
    if (!ngrid) { ngrid = new GridIndex(100); for (const n of G.nodes) ngrid.insert([n.x, n.y, n.x, n.y], n); }
    let best = null, bd = Infinity;
    for (let r = 100; r <= maxR && !best; r += 100) {
      for (const n of ngrid.query(x - r, y - r, x + r, y + r)) { const d = (n.x - x) ** 2 + (n.y - y) ** 2; if (d < bd) { bd = d; best = n; } }
    }
    return best;
  };
  G.locate = (x, y, maxR = 80, ok) => {
    if (!egrid) { egrid = new GridIndex(64); for (const e of G.edges) egrid.insert(bboxOf(e.p), e); }
    let be = null, bd = Infinity, bs = 0, bx = 0, by = 0;
    for (let r = Math.min(maxR, 12); ; r = Math.min(maxR, r * 3)) {
      for (const e of egrid.query(x - r, y - r, x + r, y + r)) {
        if (ok && !ok(e)) continue;
        const p = e.p, cum = cumOf(e);
        for (let i = 0; i + 3 < p.length; i += 2) {
          const x0 = p[i], y0 = p[i + 1], dx = p[i + 2] - x0, dy = p[i + 3] - y0, l2 = dx * dx + dy * dy;
          const t = l2 > 0 ? Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l2)) : 0;
          const qx = x0 + dx * t, qy = y0 + dy * t, d = (x - qx) * (x - qx) + (y - qy) * (y - qy);
          if (d < bd) { bd = d; be = e; bs = cum[i >> 1] + Math.sqrt(l2) * t; bx = qx; by = qy; }
        }
      }
      if ((be && bd <= r * r) || r >= maxR) break;
    }
    return be && bd <= maxR * maxR ? { e: be, s: bs, x: bx, y: by, d: Math.sqrt(bd) } : null;
  };
  return G;
}

// connected components over edges; returns { comp: Int32Array per node (root id), size: Map root -> length (m) }
export function components(G, alive) {
  const par = new Int32Array(G.nodes.length).map((_, i) => i);
  const find = i => { while (par[i] !== i) { par[i] = par[par[i]]; i = par[i]; } return i; };
  for (const e of G.edges) if (!alive || alive(e)) { const a = find(e.a), b = find(e.b); if (a !== b) par[a] = b; }
  const size = new Map();
  for (const e of G.edges) if (!alive || alive(e)) { const r = find(e.a); size.set(r, (size.get(r) || 0) + e.len); }
  return { find, size };
}

// ---- the walk network ----------------------------------------------------------------------------
// Everything a person on foot can use, as ONE connected graph: footpaths, sidewalks, crossings, steps, cycle
// paths, pedestrian streets, the outlines of plazas, and the quiet roads (residential streets, service roads,
// parking aisles, driveways) that people really do walk along where there is no path. Pieces of path that run
// through a building or across open water are left out (covered walks under canopies and bridges stay), small
// islands are tied to the rest with short straight links where nothing is in the way, and whatever still cannot
// be reached is dropped. Edge kinds: foot | steps | cycle | plaza | road (e.rk = road class) | link.
//   e.s = 's' sidewalk, 'c' crossing;  e.sg = 1 signalised crossing;  e.br = 1 bridge / boardwalk
const WALK_ROADS = { residential: 1, service: 1, aisle: 1, drive: 1 };
const OPEN_ROOF = { roof: 1, bridge: 1, no: 1, carport: 1, canopy: 1 };
export function ringDepth(x, y, rings) {            // distance from a point to the nearest edge of a polygon
  let best = Infinity;
  for (const r of rings) for (let i = 0, n = r.length, j = n - 2; i < n; j = i, i += 2) {
    const x0 = r[j], y0 = r[j + 1], dx = r[i] - x0, dy = r[i + 1] - y0, l2 = dx * dx + dy * dy;
    const t = l2 > 0 ? Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l2)) : 0;
    const d = Math.hypot(x - x0 - dx * t, y - y0 - dy * t);
    if (d < best) best = d;
  }
  return best;
}
// obstacle test shared by the walk network, the people sim and tools/simcheck.mjs
export function makeBlocked(data) {
  const wet = [];
  for (const a of data.areas) if (a.k === 'water' || a.k === 'pool' || a.k === 'fountain') wet.push({ bb: bboxOf(a.p[0]), p: a.p });
  const wgrid = new GridIndex(96);
  for (const w of wet) wgrid.insert(w.bb, w);
  // building footprint a point is inside by more than `depth` metres (open canopies and skybridges do not count)
  const building = (x, y, depth = 0.6) => {
    const b = data.at(x, y);
    if (!b || b.type !== 'building' || OPEN_ROOF[b.k]) return null;
    return depth > 0 && ringDepth(x, y, b.p) <= depth ? null : b;
  };
  const water = (x, y, depth = 0.6) => {
    for (const w of wgrid.query(x, y, x, y)) {
      if (x < w.bb[0] || x > w.bb[2] || y < w.bb[1] || y > w.bb[3] || !pointInRings(x, y, w.p)) continue;
      if (depth > 0 && ringDepth(x, y, w.p) <= depth) continue;
      return w;
    }
    return null;
  };
  // is the straight segment clear of buildings and water?
  const clear = (x0, y0, x1, y1, step = 1.2) => {
    const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(L / step));
    for (let i = 0; i <= n; i++) { const t = i / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t; if (building(x, y, 0.3) || water(x, y, 0.3)) return false; }
    return true;
  };
  const waterIn = bb => wgrid.query(bb[0], bb[1], bb[2], bb[3]).filter(w => w.bb[0] <= bb[2] && w.bb[2] >= bb[0] && w.bb[1] <= bb[3] && w.bb[3] >= bb[1]);
  return { building, water, clear, waterIn };
}

export function buildPathGraph(data, opts = {}) {
  const linkMax = opts.linkMax ?? 28;
  const blocked = makeBlocked(data);
  const ways = [];
  for (const p of data.paths) if (!p.restricted && p.p.length >= 4) ways.push(p);
  for (const r of data.roads) if (!r.restricted && WALK_ROADS[r.k] && r.p.length >= 4) ways.push({ k: 'road', rk: r.k, w: r.w, p: r.p, n: r.n, br: r.br, src: r });
  for (const a of data.areas) {
    if (a.k !== 'plaza') continue;
    for (const ring of a.p) if (ring.length >= 6) ways.push({ k: 'plaza', p: ring.concat(ring[0], ring[1]), n: a.n, area: a });
  }
  // people cut straight across a plaza from one path that reaches it to another
  for (const a of data.areas) {
    if (a.k !== 'plaza' || a.p[0].length < 6) continue;
    const bb = bboxOf(a.p[0], 1), gates = [];
    for (const p of data.paths) {
      const q = p.p, n = q.length;
      for (const i of [0, n - 2]) {
        const x = q[i], y = q[i + 1];
        if (x < bb[0] || x > bb[2] || y < bb[1] || y > bb[3] || ringDepth(x, y, a.p) > 0.8) continue;
        if (!gates.some(g => Math.hypot(g[0] - x, g[1] - y) < 4)) gates.push([x, y]);
      }
    }
    if (gates.length > 16) gates.length = 16;
    for (let i = 0; i < gates.length; i++) for (let j = i + 1; j < gates.length; j++) {
      const [x0, y0] = gates[i], [x1, y1] = gates[j], L = Math.hypot(x1 - x0, y1 - y0);
      if (L < 8 || L > 160) continue;
      let ok = true;
      for (let t = 2; t < L - 1 && ok; t += 2) { const x = x0 + (x1 - x0) * t / L, y = y0 + (y1 - y0) * t / L; if (!pointInRings(x, y, a.p) || blocked.building(x, y, 0) || blocked.water(x, y, 0)) ok = false; }
      if (ok) ways.push({ k: 'plaza', p: [x0, y0, x1, y1], n: a.n, across: 1 });
    }
  }
  const G1 = buildGraph(ways, { snap: 0.6 });
  // 1. drop what runs through buildings or water
  let nBlocked = 0;
  for (const e of G1.edges) {
    e.dead = false;
    if (e.road.br) continue;
    const p = e.p, cum = cumOf(e), L = e.len, bb = bboxOf(p);
    // candidates once per edge: most edges are near no building and no water at all
    const bs = data.queryRect(bb[0], bb[1], bb[2], bb[3]).filter(b => b.type === 'building' && !OPEN_ROOF[b.k] && b.bb[0] <= bb[2] && b.bb[2] >= bb[0] && b.bb[1] <= bb[3] && b.bb[3] >= bb[1]);
    const ws = e.k === 'road' ? [] : blocked.waterIn(bb);
    if (!bs.length && !ws.length) continue;
    const n = Math.max(1, Math.ceil(L / 1.5));
    let x = 0, y = 0, seg = 1;
    for (let i = 1; i < n && !e.dead; i++) {
      const s = L * i / n;
      while (seg < cum.length - 1 && cum[seg] < s) seg++;
      const t = (s - cum[seg - 1]) / (cum[seg] - cum[seg - 1] || 1e-6);
      x = p[seg * 2 - 2] + (p[seg * 2] - p[seg * 2 - 2]) * t; y = p[seg * 2 - 1] + (p[seg * 2 + 1] - p[seg * 2 - 1]) * t;
      for (const b of bs) if (x > b.bb[0] && x < b.bb[2] && y > b.bb[1] && y < b.bb[3] && pointInRings(x, y, b.p) && ringDepth(x, y, b.p) > 0.45) { e.dead = true; break; }
      if (!e.dead) for (const w of ws) if (x > w.bb[0] && x < w.bb[2] && y > w.bb[1] && y < w.bb[3] && pointInRings(x, y, w.p) && ringDepth(x, y, w.p) > 0.45) { e.dead = true; break; }
    }
    if (e.dead) nBlocked++;
  }
  // 2. tie islands to the rest with short clear links
  const C = components(G1, e => !e.dead), par = C.find;
  const live = G1.edges.filter(e => !e.dead);
  const before = { components: C.size.size, length: 0, largest: 0 };
  for (const v of C.size.values()) { before.length += v; if (v > before.largest) before.largest = v; }
  const merged = new Map();      // root -> root after linking (union by hand; `par` is read-only here)
  const root = n => { let r = par(n); while (merged.has(r)) r = merged.get(r); return r; };
  const nodesOf = new Map();
  for (const e of live) for (const n of [e.a, e.b]) { const r = par(n); let l = nodesOf.get(r); if (!l) nodesOf.set(r, l = new Set()); l.add(n); }
  const order = [...C.size.entries()].sort((a, b) => b[1] - a[1]);
  const mainRoot = order.length ? order[0][0] : -1;
  const links = [];
  for (let pass = 0; pass < 2; pass++) {
    for (const [r, len] of order) {
      if (root(r) === root(mainRoot) || len < 6) continue;
      const mine = root(r);
      let best = null;
      const ns = [...(nodesOf.get(r) || [])], stepN = Math.max(1, Math.floor(ns.length / 80));
      for (let i = 0; i < ns.length; i += stepN) {
        const n = G1.nodes[ns[i]];
        const hit = G1.locate(n.x, n.y, linkMax, e => !e.dead && root(e.a) !== mine);
        if (!hit || hit.d < 0.05 || (best && hit.d >= best.d)) continue;
        if (!blocked.clear(n.x, n.y, hit.x, hit.y)) continue;
        best = { d: hit.d, n, hit };
      }
      if (!best) continue;
      // cut the edge the link lands on, so the second build needs no snapping
      const he = best.hit.e, head = slicePts(he, 0, best.hit.s), qx = head[head.length - 2], qy = head[head.length - 1];
      if (best.hit.s > 0.2 && best.hit.s < he.len - 0.2) (he.cuts || (he.cuts = [])).push(best.hit.s);
      links.push({ k: 'link', p: [best.n.x, best.n.y, qx, qy] });
      const other = root(he.a);
      // keep the main root as the representative
      if (other === root(mainRoot)) merged.set(mine, other); else merged.set(other, mine);
    }
  }
  // 3. rebuild from the edges of the main component plus the links
  const main = root(mainRoot);
  const ways2 = [];
  for (const e of live) {
    if (root(e.a) !== main) continue;
    if (!e.cuts) { ways2.push({ k: e.k, w: e.w, p: e.p, src: e.road }); continue; }
    const cuts = [0, ...e.cuts.sort((a, b) => a - b), e.len];
    for (let i = 1; i < cuts.length; i++) if (cuts[i] - cuts[i - 1] > 0.05) ways2.push({ k: e.k, w: e.w, p: slicePts(e, cuts[i - 1], cuts[i]), src: e.road });
  }
  for (const l of links) ways2.push(l);
  const G = buildGraph(ways2, { snap: 0 });
  let length = 0;
  for (const e of G.edges) {
    const w = e.road.src || e.road;
    e.road = w; e.k = w.k; e.w = w.w; e.oneway = false;
    if (w.s) e.s = w.s; if (w.sg) e.sg = 1; if (w.br) e.br = 1; if (w.rk) e.rk = w.rk;
    length += e.len;
  }
  // links can leave a second component behind when their far end fell on a dropped edge: keep the largest only
  const C2 = components(G);
  let top = -1, topLen = -1;
  for (const [r, v] of C2.size) if (v > topLen) { topLen = v; top = r; }
  G.main = n => C2.find(n) === top;
  G.stats = { ...G.stats, blocked: nBlocked, links: links.length, before, components: C2.size.size, length, largest: topLen, dropped: before.length - (topLen - links.reduce((s, l) => s + Math.hypot(l.p[2] - l.p[0], l.p[3] - l.p[1]), 0)) };
  if (C2.size.size > 1) {
    const keep = G.edges.filter(e => C2.find(e.a) === top);
    return Object.assign(reindex(G, keep), { stats: G.stats });
  }
  return G;
}
function reindex(G, keep) {
  const map = new Map(), nodes = [], edges = [];
  const node = id => { let n = map.get(id); if (!n) { const o = G.nodes[id]; n = { id: nodes.length, x: o.x, y: o.y, edges: [] }; nodes.push(n); map.set(id, n); } return n; };
  for (const e of keep) {
    const a = node(e.a), b = node(e.b), ne = { ...e, id: edges.length, a: a.id, b: b.id };
    edges.push(ne); a.edges.push(ne.id); if (b !== a) b.edges.push(ne.id);
  }
  return finish({ nodes, edges });
}

// ---- A* ------------------------------------------------------------------------------------------
export const WALK_SPEED = 1.4;                                   // m/s, an unhurried campus walk
export const ROAD_SPEED = { primary: 13, secondary: 11.5, tertiary: 10, residential: 8, service: 5, aisle: 3, drive: 3.5 };   // m/s
const WALK_COST = { foot: 1, plaza: 1, cycle: 1.05, steps: 1.7, link: 1.6, road: 1.9 };
const BIKE_COST = { foot: 1.35, plaza: 1.2, cycle: 0.7, steps: 30, link: 2.5, road: 0.95 };
// cost functions return cost per metre for traversing edge e (dir = +1 a→b, −1 b→a); Infinity = not allowed
export const COST = {
  walk: e => (WALK_COST[e.k] || 1) * (e.s === 'c' ? 1.15 : 1),
  bike: e => BIKE_COST[e.k] || 1,
  drive: (e, dir) => (dir < 0 && e.oneway) ? Infinity : 1 / (ROAD_SPEED[e.k] || 5),
};
const MIN_COST = { walk: 1, bike: 0.7, drive: 1 / 13 };

class Heap {
  constructor() { this.id = []; this.f = []; }
  get size() { return this.id.length; }
  clear() { this.id.length = 0; this.f.length = 0; }
  push(id, f) {
    const I = this.id, F = this.f; let i = I.length; I.push(id); F.push(f);
    while (i > 0) { const p = (i - 1) >> 1; if (F[p] <= f) break; I[i] = I[p]; F[i] = F[p]; i = p; }
    I[i] = id; F[i] = f;
  }
  pop() {
    const I = this.id, F = this.f, top = I[0], n = I.length - 1, id = I.pop(), f = F.pop();
    if (n > 0) {
      let i = 0;
      for (;;) { let c = i * 2 + 1; if (c >= n) break; if (c + 1 < n && F[c + 1] < F[c]) c++; if (F[c] >= f) break; I[i] = I[c]; F[i] = F[c]; i = c; }
      I[i] = id; F[i] = f;
    }
    return top;
  }
}
function scratch(G) {
  if (G._sc && G._sc.g.length === G.nodes.length) return G._sc;
  const n = G.nodes.length;
  return (G._sc = { g: new Float64Array(n), stamp: new Uint32Array(n), prev: new Int32Array(n), done: new Uint8Array(n), tick: 0, heap: new Heap() });
}
// Shortest path between two located points ({ e, s } from G.locate). Returns legs [{ e, s0, s1 }] (s along the
// edge, s0 > s1 = travelled against the edge direction) or null. `cost` is one of COST.*, `minCost` its floor.
export function findPath(G, A, B, cost = COST.walk, minCost = 1, maxCost = Infinity) {
  if (!A || !B) return null;
  const sc = scratch(G), { g, stamp, prev, done, heap } = sc, tick = ++sc.tick, nodes = G.nodes, edges = G.edges;
  heap.clear();
  const ea = A.e, eb = B.e, tx = B.x ?? 0, ty = B.y ?? 0;
  const h = n => Math.hypot(n.x - tx, n.y - ty) * minCost;
  let best = Infinity, bestNode = -1, direct = false;
  if (ea === eb) {
    const c = cost(ea, B.s >= A.s ? 1 : -1) * Math.abs(B.s - A.s);
    if (c < best) { best = c; direct = true; }
  }
  const seed = (id, c, eid) => {
    if (!(c < Infinity)) return;
    if (stamp[id] === tick && g[id] <= c) return;
    stamp[id] = tick; g[id] = c; prev[id] = eid; done[id] = 0; heap.push(id, c + h(nodes[id]));
  };
  seed(ea.b, cost(ea, 1) * (ea.len - A.s), -1);
  seed(ea.a, cost(ea, -1) * A.s, -1);
  const goalA = cost(eb, 1) * B.s, goalB = cost(eb, -1) * (eb.len - B.s);       // from node a forwards / node b backwards
  while (heap.size) {
    const u = heap.pop();
    if (done[u]) continue;
    done[u] = 1;
    const gu = g[u];
    if (gu + h(nodes[u]) >= best || gu > maxCost) break;
    if (u === eb.a && gu + goalA < best) { best = gu + goalA; bestNode = u; direct = false; }
    if (u === eb.b && gu + goalB < best) { best = gu + goalB; bestNode = u; direct = false; }
    const es = nodes[u].edges;
    for (let i = 0; i < es.length; i++) {
      const e = edges[es[i]], fwd = e.a === u, v = fwd ? e.b : e.a;
      if (v === u) continue;
      const c = cost(e, fwd ? 1 : -1);
      if (!(c < Infinity)) continue;
      const gv = gu + c * e.len;
      if (stamp[v] === tick && (done[v] || g[v] <= gv)) continue;
      stamp[v] = tick; g[v] = gv; prev[v] = e.id; done[v] = 0;
      heap.push(v, gv + h(nodes[v]));
    }
  }
  if (!(best < Infinity)) return null;
  if (direct) return [{ e: ea, s0: A.s, s1: B.s }];
  const legs = [];
  legs.push(bestNode === eb.a ? { e: eb, s0: 0, s1: B.s } : { e: eb, s0: eb.len, s1: B.s });
  let u = bestNode;
  for (;;) {
    const eid = prev[u];
    if (eid < 0) break;
    const e = edges[eid], fwd = e.b === u && e.a !== u;
    legs.push(fwd ? { e, s0: 0, s1: e.len } : { e, s0: e.len, s1: 0 });
    u = fwd ? e.a : e.b;
  }
  legs.push(u === ea.b ? { e: ea, s0: A.s, s1: ea.len } : { e: ea, s0: A.s, s1: 0 });
  legs.reverse();
  return legs.filter(l => Math.abs(l.s1 - l.s0) > 1e-6 || legs.length === 1);
}
// flat points of an edge between two arc lengths (reversed when s0 > s1)
export function slicePts(e, s0, s1, out = []) {
  const p = e.p, cum = cumOf(e), rev = s0 > s1, lo = rev ? s1 : s0, hi = rev ? s0 : s1, tmp = [];
  const at = s => {
    let i = 1; while (i < cum.length - 1 && cum[i] < s) i++;
    const t = Math.max(0, Math.min(1, (s - cum[i - 1]) / (cum[i] - cum[i - 1] || 1e-6)));
    return [p[i * 2 - 2] + (p[i * 2] - p[i * 2 - 2]) * t, p[i * 2 - 1] + (p[i * 2 + 1] - p[i * 2 - 1]) * t];
  };
  tmp.push(at(lo));
  for (let i = 1; i < cum.length - 1; i++) if (cum[i] > lo + 1e-6 && cum[i] < hi - 1e-6) tmp.push([p[i * 2], p[i * 2 + 1]]);
  tmp.push(at(hi));
  if (rev) tmp.reverse();
  for (const q of tmp) {
    const n = out.length;
    if (n >= 2 && Math.abs(out[n - 2] - q[0]) < 0.05 && Math.abs(out[n - 1] - q[1]) < 0.05) continue;
    out.push(r1(q[0]), r1(q[1]));
  }
  return out;
}

// ---- data.route ----------------------------------------------------------------------------------
// Where a building meets a network: the points of its outline closest to an edge of G. Returns up to `max` doors
// [{ x, y (on the outline), hit: { e, s, x, y, d } }], nearest first. Path ends that touch the building (its real
// entrances in the map data) win naturally because their distance is zero.
export function doorsOf(G, b, maxR = 120, max = 3, ok) {
  // A stair-free search may need a different approach to the same building.
  const cache = ok ? new Map() : (G._doors ||= new Map());
  if (cache.has(b)) return cache.get(b);
  const cands = [];
  for (const ring of b.p.slice(0, 1)) {
    for (let i = 0, n = ring.length; i < n; i += 2) {
      const x0 = ring[i], y0 = ring[i + 1], x1 = ring[(i + 2) % n], y1 = ring[(i + 3) % n];
      const L = Math.hypot(x1 - x0, y1 - y0), m = Math.max(1, Math.ceil(L / 6));
      for (let k = 0; k < m; k++) cands.push(x0 + (x1 - x0) * k / m, y0 + (y1 - y0) * k / m);
    }
  }
  const hits = [];
  // coarse radius first: most buildings have a path within a few metres
  for (const R of [10, 40, maxR]) {
    for (let i = 0; i < cands.length; i += 2) {
      const hit = G.locate(cands[i], cands[i + 1], R, ok);
      if (hit) hits.push({ x: r1(cands[i]), y: r1(cands[i + 1]), hit });
    }
    if (hits.length) break;
  }
  hits.sort((a, c) => a.hit.d - c.hit.d);
  const out = [];
  for (const h of hits) {
    if (out.some(o => Math.hypot(o.hit.x - h.hit.x, o.hit.y - h.hit.y) < 25)) continue;
    out.push(h);
    if (out.length >= max) break;
  }
  cache.set(b, out);
  return out;
}
// Edges of the road graph from which every other such edge can be reached and which can be reached from them
// (the big strongly connected core): route ends are snapped to these, so one-way stubs never strand a trip.
export function driveCore(G) {
  if (G._core) return G._core;
  const n = G.nodes.length;
  const reach = fwd => {
    const seen = new Uint8Array(n);
    let best = null; for (const e of G.edges) if (e.k === 'primary' && !e.oneway && (!best || e.len > best.len)) best = e;
    const stack = [best ? best.a : 0]; seen[stack[0]] = 1;
    while (stack.length) {
      const u = stack.pop();
      for (const ei of G.nodes[u].edges) {
        const e = G.edges[ei], out = e.a === u;
        if (e.oneway && out !== fwd) continue;
        const v = out ? e.b : e.a;
        if (!seen[v]) { seen[v] = 1; stack.push(v); }
      }
    }
    return seen;
  };
  const f = reach(true), b = reach(false);
  const core = new Uint8Array(G.edges.length);
  for (const e of G.edges) if (f[e.a] && f[e.b] && b[e.a] && b[e.b]) core[e.id] = 1;
  return (G._core = e => core[e.id] === 1);
}
const isShape = o => o && Array.isArray(o.p) && Array.isArray(o.p[0]);
// Resolve a route end: { x, y } | [x, y] | building / stadium / area (anything with rings in .p). Returns
// candidates [{ hit, door: [x, y] | null }].
function endsFor(G, o, toward, maxR, ok) {
  if (Array.isArray(o)) o = { x: o[0], y: o[1] };
  if (!o) return [];
  if (isShape(o)) {
    const doors = doorsOf(G, o, maxR, 3, ok);
    if (doors.length) {
      let list = doors;
      if (toward && doors.length > 1) {
        // the door on the side we are heading for, unless it is much further from the network
        list = doors.slice().sort((a, b) => (Math.hypot(a.x - toward[0], a.y - toward[1]) + a.hit.d * 4) - (Math.hypot(b.x - toward[0], b.y - toward[1]) + b.hit.d * 4));
      }
      return list.map(({hit,x,y}) => ({hit,door:[x,y]}));
    }
    o = { x: o.cx ?? (o.bb ? (o.bb[0] + o.bb[2]) / 2 : o.p[0][0]), y: o.cy ?? (o.bb ? (o.bb[1] + o.bb[3]) / 2 : o.p[0][1]) };
  }
  if (typeof o.x !== 'number' || typeof o.y !== 'number') return [];
  const hit = G.locate(o.x, o.y, maxR, ok);
  return hit ? [{ hit, door: hit.d > 1.5 ? [r1(o.x), r1(o.y)] : null }] : [];
}
const centreOf = o => Array.isArray(o) ? o : o && typeof o.x === 'number' && !isShape(o) ? [o.x, o.y] : o && o.cx != null ? [o.cx, o.cy] : o && o.bb ? [(o.bb[0] + o.bb[2]) / 2, (o.bb[1] + o.bb[3]) / 2] : null;

// data.route(from, to, { mode: 'walk' | 'bike' | 'drive' }) -> { pts: [x, y, …], length, seconds, mode } | null
export function route(data, from, to, opts = {}) {
  const mode = opts.mode === 'drive' || opts.mode === 'bike' ? opts.mode : 'walk';
  const G = mode === 'drive' ? data.roadGraph : data.pathGraph;
  const maxR = opts.maxSnap ?? (mode === 'drive' ? 250 : 160);
  const ok = mode === 'drive' ? driveCore(G) : opts.avoidSteps ? e => e.k !== 'steps' : undefined;
  const starts = endsFor(G, from, centreOf(to), maxR, ok);
  const ends = endsFor(G, to, centreOf(from), maxR, ok);
  const cost = opts.avoidSteps ? (e, dir) => e.k === 'steps' ? Infinity : COST[mode](e, dir) : COST[mode];
  let A, B, legs;
  // Keep the preferred side of the building when possible, then try other doors.
  search: for (A of starts) for (B of ends) {
    legs = findPath(G, A.hit, B.hit, cost, MIN_COST[mode]);
    if (legs) break search;
  }
  if (!legs) return null;
  const pts = [];
  let length = 0, seconds = 0;
  const hop = (x0, y0, x1, y1) => { const d = Math.hypot(x1 - x0, y1 - y0); length += d; seconds += d / WALK_SPEED; };
  if (A.door && !opts.bare) { pts.push(A.door[0], A.door[1]); hop(A.door[0], A.door[1], A.hit.x, A.hit.y); }
  for (const l of legs) {
    slicePts(l.e, l.s0, l.s1, pts);
    const d = Math.abs(l.s1 - l.s0);
    length += d;
    seconds += mode === 'drive' ? d / (ROAD_SPEED[l.e.k] || 5) : mode === 'bike' ? d / (l.e.k === 'steps' ? 0.8 : 4.5) : d / (l.e.k === 'steps' ? WALK_SPEED * 0.6 : WALK_SPEED);
  }
  if (B.door && !opts.bare) { hop(B.hit.x, B.hit.y, B.door[0], B.door[1]); pts.push(B.door[0], B.door[1]); }
  return { pts, length: Math.round(length * 10) / 10, seconds: Math.round(seconds), mode, legs: opts.legs ? legs : undefined };
}

// ---- lanes ---------------------------------------------------------------------------------------
const clampI = (v, a, b) => v < a ? a : v > b ? b : v;
export const STREET = { primary: 5, secondary: 4, tertiary: 3, residential: 2 };      // through streets, by rank
export const RANK = { primary: 5, secondary: 4, tertiary: 3, residential: 2, service: 1, aisle: 0, drive: 0 };
// lanes per direction of travel on a road-graph edge
export function lanesOf(e) {
  const ln = e.road.ln || 0, w = e.w;
  if (e.oneway) return clampI(ln || (w >= 9 ? 2 : 1), 1, Math.max(1, Math.floor(w / 2.9)));
  return clampI(Math.floor((ln || 2) / 2), 1, Math.max(1, Math.floor(w / 5.8)));
}
// lateral offsets (metres to the RIGHT of the centreline, in the direction of travel) of each lane, left to right
export function laneOffsets(e) {
  const n = lanesOf(e), w = e.w, out = [];
  if (e.oneway) for (let i = 0; i < n; i++) out.push(-w / 2 + w * (i + 0.5) / n);
  else for (let i = 0; i < n; i++) out.push(Math.max(1.4, (w / 2) * (i + 0.5) / n));      // 1.4: two cars pass on the narrowest lane
  return out;
}

// ---- crossings -----------------------------------------------------------------------------------
// Every place a walk-network edge crosses a road centreline (bridges excepted):
//   { id, x, y, re (road edge), sr (metres along it), we (walk edge), sw (metres along it), hw (road half width),
//     marked (a mapped crossing: drivers yield), sg (signalised), n (people on it now), wait (people waiting) }
// Also sets  roadEdge.xing = [crossing…] (by sr)  and  walkEdge.xing = [{ sw, c: crossing }…] (by sw: metres along
// THAT walk edge; two walk edges that meet on the centreline share one crossing).
export function buildCrossings(data) {
  const R = data.roadGraph, W = data.pathGraph, out = [];
  const grid = new GridIndex(64);
  for (const e of R.edges) if (!e.road.br) grid.insert(bboxOf(e.p), e);
  for (const we of W.edges) {
    if (we.k === 'road' || we.br) continue;
    const bb = bboxOf(we.p), wp = we.p, wc = cumOf(we);
    let mine = null;
    for (const re of grid.query(bb[0], bb[1], bb[2], bb[3])) {
      const rp = re.p, rc = cumOf(re);
      for (let i = 0; i + 3 < wp.length; i += 2) {
        const ax = wp[i], ay = wp[i + 1], bx = wp[i + 2] - ax, by = wp[i + 3] - ay;
        for (let j = 0; j + 3 < rp.length; j += 2) {
          const cx = rp[j], cy = rp[j + 1], dx = rp[j + 2] - cx, dy = rp[j + 3] - cy;
          const den = bx * dy - by * dx;
          if (Math.abs(den) < 1e-9) continue;
          const t = ((cx - ax) * dy - (cy - ay) * dx) / den, u = ((cx - ax) * by - (cy - ay) * bx) / den;
          if (t < -1e-6 || t > 1 + 1e-6 || u < -1e-6 || u > 1 + 1e-6) continue;
          const sw = wc[i >> 1] + Math.hypot(bx, by) * t, sr = rc[j >> 1] + Math.hypot(dx, dy) * u;
          if (mine && mine.some(c => c.re === re && Math.abs(c.sw - sw) < 1.5)) continue;
          // a walk edge that merely ENDS on the centreline of a road it then walks along is not a crossing
          const c = { id: out.length, x: ax + bx * t, y: ay + by * t, re, sr, we, sw, hw: re.w / 2, marked: we.s === 'c', sg: !!we.sg, n: 0, wait: 0, sig: null };
          (mine || (mine = [])).push(c); out.push(c);
        }
      }
    }
    if (mine) we.xing = mine.sort((a, b) => a.sw - b.sw).map(c => ({ sw: c.sw, c }));
  }
  // the same spot reached by two walk edges that meet ON the centreline is one crossing
  const seen = new Map(), final = [];
  for (const c of out) {
    const k = c.re.id + ':' + Math.round(c.sr / 1.5);
    const prev = seen.get(k);
    if (prev) { c.twin = prev.twin || prev; c.twin.marked = c.twin.marked || c.marked; c.twin.sg = c.twin.sg || c.sg; continue; }
    seen.set(k, c); c.id = final.length; final.push(c);
  }
  for (const we of W.edges) if (we.xing) for (const x of we.xing) x.c = x.c.twin || x.c;
  for (const c of final) (c.re.xing || (c.re.xing = [])).push(c);
  for (const e of R.edges) if (e.xing) e.xing.sort((a, b) => a.sr - b.sr);
  return final;
}

// ---- junctions -----------------------------------------------------------------------------------
// Dual carriageways meet in a knot of two to four graph nodes a few metres apart; a junction is that whole knot.
//   { id, x, y, r, nodes: [node id…], internal: [edge id…] (the short edges inside the knot), signal: bool, cycle, offset, green: [s, s], names,
//     approaches: [{ node, edge, dir (+1 arriving at edge.b, −1 at edge.a), x, y (middle of the stop line), hx, hy
//                    (direction of travel), w (width of the approach's lanes), lanes, setback (m before the node),
//                    k, n (road name), group (0 | 1: which signal phase serves it), minor }] }
// Signals are placed where the map has signalised crossings (path.sg) at a knot of streets, or where two major
// roads cross. Everything is derived from campus.json, so bake workers and the sim agree. `phaseOf(j, t)` gives
// the lights at time t (seconds).
const YELLOW = 3.2, ALLRED = 1.8;
export function buildJunctions(data) {
  const G = data.roadGraph;
  if (G.junctions) return G.junctions;
  const xings = data.crossings;
  const streetDeg = n => { let d = 0; for (const i of n.edges) if (STREET[G.edges[i].k]) d++; return d; };
  const isJ = G.nodes.map(n => streetDeg(n) >= 3);
  const par = G.nodes.map((_, i) => i);
  const find = i => { while (par[i] !== i) { par[i] = par[par[i]]; i = par[i]; } return i; };
  for (const e of G.edges) if (STREET[e.k] && e.len < 34 && isJ[e.a] && isJ[e.b]) par[find(e.a)] = find(e.b);
  // a few metres of street between a junction and the next vertex of the same road are part of the junction too
  // (the stop line belongs on the stretch of road before them)
  const member = isJ.slice();
  for (let pass = 0; pass < 2; pass++) {
    for (const e of G.edges) {
      if (!STREET[e.k] || e.len >= 14 || e.a === e.b || member[e.a] === member[e.b]) continue;
      const far = member[e.a] ? e.b : e.a;
      if (G.nodes[far].edges.length < 2) continue;
      member[far] = true; par[find(far)] = find(member[e.a] && far !== e.a ? e.a : e.b);
    }
  }
  const groups = new Map();
  G.nodes.forEach((n, i) => { if (!member[i]) return; const r = find(i); let g = groups.get(r); if (!g) groups.set(r, g = []); g.push(n); });
  const sgPts = [];
  for (const p of data.paths) if (p.sg) for (let i = 0; i < p.p.length; i += 2) sgPts.push(p.p[i], p.p[i + 1]);
  const out = [];
  for (const nodes of groups.values()) {
    let x = 0, y = 0; for (const n of nodes) { x += n.x; y += n.y; } x /= nodes.length; y /= nodes.length;
    const inSet = new Set(nodes.map(n => n.id));
    let r = 0;
    const internal = [], approaches = [], names = new Set();
    for (const n of nodes) for (const ei of n.edges) {
      const e = G.edges[ei], other = e.a === n.id ? e.b : e.a;
      r = Math.max(r, Math.hypot(n.x - x, n.y - y) + e.w / 2);
      if (inSet.has(other) && e.len < 34 && STREET[e.k] && other !== n.id) { if (!internal.includes(ei)) internal.push(ei); continue; }
      if (e.a === e.b) continue;
      if (STREET[e.k] && e.road.n) names.add(e.road.n);
      const dir = e.b === n.id ? 1 : -1;
      if (e.oneway && dir < 0) continue;                      // leaves the junction only
      approaches.push({ node: n.id, edge: ei, dir, k: e.k, n: e.road.n || '', minor: !STREET[e.k] });
    }
    let sg = 0;
    for (let i = 0; i < sgPts.length; i += 2) if (Math.hypot(sgPts[i] - x, sgPts[i + 1] - y) < r + 16) sg++;
    const major = approaches.filter(a => RANK[a.k] >= 3), majorNames = new Set(major.map(a => a.n));
    const signal = approaches.length >= 3 && (sg >= 2 || (major.length >= 3 && majorNames.size >= 2 && nodes.length >= 2));
    // approach geometry
    let ref = null, refW = -1;
    for (const a of approaches) {
      const e = G.edges[a.edge], p = e.p, n = p.length, cum = cumOf(e);
      const offs = laneOffsets(e), lanes = offs.length;
      // stop before the last crosswalk in front of the junction, else just clear of the cross street
      let cross = 0;
      for (const ei of G.nodes[a.node].edges) { const o = G.edges[ei]; if (ei !== a.edge && !internal.includes(ei)) cross = Math.max(cross, o.w / 2); }
      for (const ei of internal) cross = Math.max(cross, G.edges[ei].w / 2 * 0.6);
      let setback = cross + 1.5;
      for (const c of e.xing || []) { const d = a.dir > 0 ? e.len - c.sr : c.sr; if (d < 26 && d + 2.8 > setback) setback = d + 2.8; }
      setback = Math.max(1, Math.min(setback, e.len - 1));
      const s = a.dir > 0 ? e.len - setback : setback;
      let i = 1; while (i < cum.length - 1 && cum[i] < s) i++;
      const t = (s - cum[i - 1]) / (cum[i] - cum[i - 1] || 1e-6);
      let hx = p[i * 2] - p[i * 2 - 2], hy = p[i * 2 + 1] - p[i * 2 - 1];
      const hl = Math.hypot(hx, hy) || 1; hx = hx / hl * a.dir; hy = hy / hl * a.dir;
      const cx = p[i * 2 - 2] + (p[i * 2] - p[i * 2 - 2]) * t, cy = p[i * 2 - 1] + (p[i * 2 + 1] - p[i * 2 - 1]) * t;
      const w = e.oneway ? e.w : e.w / 2, mid = e.oneway ? 0 : e.w / 4;
      a.x = r1(cx - hy * mid); a.y = r1(cy + hx * mid); a.hx = hx; a.hy = hy; a.w = w; a.lanes = lanes; a.setback = setback;
      const score = RANK[a.k] * 100 + w;
      if (score > refW) { refW = score; ref = a; }
    }
    for (const a of approaches) a.group = ref && Math.abs(a.hx * ref.hx + a.hy * ref.hy) < 0.7071 ? 1 : 0;
    const big = Math.max(...approaches.map(a => a.lanes), 1);
    const j = {
      id: out.length, x: r1(x), y: r1(y), r, nodes: nodes.map(n => n.id), internal, approaches, signal, sg,
      names: [...names], axis: ref ? [ref.hx, ref.hy] : [1, 0],
      green: [14 + big * 3, 0], cycle: 0, offset: 0,
    };
    const w1 = Math.max(0, ...approaches.filter(a => a.group === 1).map(a => a.lanes));
    j.green[1] = w1 ? 11 + w1 * 3 : 9;
    j.cycle = j.green[0] + j.green[1] + 2 * (YELLOW + ALLRED);
    j.offset = ((j.x * 7.3 + j.y * 3.1) % j.cycle + j.cycle) % j.cycle;
    out.push(j);
  }
  // signalised crossings belong to the junction they stand at, and walk with the phase that stops their road
  const sig = out.filter(j => j.signal);
  for (const c of xings) {
    if (!c.sg) continue;
    let best = null, bd = Infinity;
    for (const j of sig) { const d = Math.hypot(j.x - c.x, j.y - c.y) - j.r; if (d < 30 && d < bd) { bd = d; best = j; } }
    if (!best) continue;
    const p = c.re.p, cum = cumOf(c.re);
    let i = 1; while (i < cum.length - 1 && cum[i] < c.sr) i++;
    const hx = p[i * 2] - p[i * 2 - 2], hy = p[i * 2 + 1] - p[i * 2 - 1], hl = Math.hypot(hx, hy) || 1;
    c.sig = { j: best, group: Math.abs((hx * best.axis[0] + hy * best.axis[1]) / hl) < 0.7071 ? 1 : 0 };
  }
  G.junctions = out;
  return out;
}
// Lights of a signalised junction at time t (seconds):  { phase 0..5, group (the one that has or just had green),
//   state: ['g'|'y'|'r', 'g'|'y'|'r'] per group, left (seconds until the phase ends) }
export function phaseOf(j, t, out = { phase: 0, group: 0, state: ['r', 'r'], left: 0 }) {
  let u = ((t + j.offset) % j.cycle + j.cycle) % j.cycle;
  const st = out.state; st[0] = 'r'; st[1] = 'r';
  for (let g = 0; g < 2; g++) {
    const G0 = j.green[g];
    if (u < G0) { st[g] = 'g'; out.phase = g * 3; out.group = g; out.left = G0 - u; return out; }
    u -= G0;
    if (u < YELLOW) { st[g] = 'y'; out.phase = g * 3 + 1; out.group = g; out.left = YELLOW - u; return out; }
    u -= YELLOW;
    if (u < ALLRED) { out.phase = g * 3 + 2; out.group = g; out.left = ALLRED - u; return out; }
    u -= ALLRED;
  }
  return out;
}
