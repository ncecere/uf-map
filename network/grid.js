// Uniform-grid spatial index over axis-aligned boxes. Works for world metres or art px.
export class GridIndex {
  constructor(cell = 256) { this.cell = cell; this.cells = new Map(); this.items = []; this._stamp = 0; this._seen = []; }
  _key(cx, cy) { return (cx + 32768) * 65536 + (cy + 32768); }
  // bbox = [x0, y0, x1, y1]
  insert(bbox, item) {
    const id = this.items.length; this.items.push(item); this._seen.push(0);
    const c = this.cell;
    const x0 = Math.floor(bbox[0] / c), y0 = Math.floor(bbox[1] / c), x1 = Math.floor(bbox[2] / c), y1 = Math.floor(bbox[3] / c);
    for (let cy = y0; cy <= y1; cy++) for (let cx = x0; cx <= x1; cx++) {
      const k = this._key(cx, cy); let a = this.cells.get(k);
      if (!a) this.cells.set(k, a = []);
      a.push(id);
    }
    return id;
  }
  // unique items whose cells touch the rect, in insertion order
  query(x0, y0, x1, y1) {
    const c = this.cell, stamp = ++this._stamp, seen = this._seen, ids = [];
    const cx0 = Math.floor(x0 / c), cy0 = Math.floor(y0 / c), cx1 = Math.floor(x1 / c), cy1 = Math.floor(y1 / c);
    for (let cy = cy0; cy <= cy1; cy++) for (let cx = cx0; cx <= cx1; cx++) {
      const a = this.cells.get(this._key(cx, cy));
      if (!a) continue;
      for (let i = 0; i < a.length; i++) { const id = a[i]; if (seen[id] !== stamp) { seen[id] = stamp; ids.push(id); } }
    }
    ids.sort((a, b) => a - b);
    const out = new Array(ids.length);
    for (let i = 0; i < ids.length; i++) out[i] = this.items[ids[i]];
    return out;
  }
}
export function ringBBox(flat, out = [Infinity, Infinity, -Infinity, -Infinity]) {
  for (let i = 0; i < flat.length; i += 2) {
    const x = flat[i], y = flat[i + 1];
    if (x < out[0]) out[0] = x; if (y < out[1]) out[1] = y; if (x > out[2]) out[2] = x; if (y > out[3]) out[3] = y;
  }
  return out;
}
export function pointInRing(x, y, r) {
  let inside = false;
  for (let i = 0, n = r.length, j = n - 2; i < n; j = i, i += 2) {
    const xi = r[i], yi = r[i + 1], xj = r[j], yj = r[j + 1];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
// rings = [outer, hole, hole…]
export function pointInRings(x, y, rings) {
  if (!pointInRing(x, y, rings[0])) return false;
  for (let i = 1; i < rings.length; i++) if (pointInRing(x, y, rings[i])) return false;
  return true;
}
