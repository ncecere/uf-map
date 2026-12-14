import * as T from 'three'

const cylinder = new T.CylinderGeometry(1, 1, 1, 16)
const X_AXIS = new T.Vector3(1, 0, 0)

export function southMain(b, box, instance, tri) {
  const quad = (a, c, d, e, paint, kind = 0, uv = null) => {
    tri(a, c, d, paint, kind, uv ? [uv[0], uv[1], uv[2]] : null)
    tri(a, d, e, paint, kind, uv ? [uv[0], uv[2], uv[3]] : null)
  }

  const ring = b.p?.[0]
  if (!ring || ring.length < 6) return
  const pts = []
  for (let i = 0; i < ring.length; i += 2) pts.push([ring[i], ring[i + 1]])
  const edge = (i) => {
    const [x0, z0] = pts[i % pts.length]
    const [x1, z1] = pts[(i + 1) % pts.length]
    const dx = x1 - x0,
      dz = z1 - z0,
      len = Math.hypot(dx, dz)
    return {
      x0,
      z0,
      x1,
      z1,
      dx,
      dz,
      len,
      tx: dx / len,
      tz: dz / len,
      // OSM rings here have negative signed area in (x,z), so (-dz/L, dx/L) points outward.
      nx: -dz / len,
      nz: dx / len,
      a: -Math.atan2(dz, dx),
    }
  }

  // Place a box aligned to edge e, spanning meters [s0, s1] along it, [y0, y1] vertically,
  // centered outDist outward from the wall face with thickness thick.
  const wallBox = (e, s0, s1, y0, y1, outDist, thick, paint) => {
    const sm = (s0 + s1) / 2
    box(
      e.x0 + e.tx * sm + e.nx * outDist,
      (y0 + y1) / 2,
      e.z0 + e.tz * sm + e.nz * outDist,
      Math.max(0.04, s1 - s0),
      Math.max(0.04, y1 - y0),
      thick,
      paint,
      e.a,
    )
  }

  // Place a textured/dusk-lit quad flush outside edge e.
  const wallQuad = (e, s0, s1, y0, y1, outDist, paint, kind = 0, cols = 1, rows = 1) => {
    const ox = e.nx * outDist,
      oz = e.nz * outDist
    const p0x = e.x0 + e.tx * s0 + ox,
      p0z = e.z0 + e.tz * s0 + oz
    const p1x = e.x0 + e.tx * s1 + ox,
      p1z = e.z0 + e.tz * s1 + oz
    quad([p0x, y0, p0z], [p1x, y0, p1z], [p1x, y1, p1z], [p0x, y1, p0z], paint, kind, [
      [0, rows],
      [cols, rows],
      [cols, 0],
      [0, 0],
    ])
  }

  // Framed glass window with optional transom/sill and warm dusk glow via atlas kind 5.
  const windowUnit = (e, s0, s1, y0, y1, frame, cols = 1, rows = 1, sill = null, out = 0.08) => {
    wallBox(e, s0 - 0.08, s1 + 0.08, y0 - 0.08, y1 + 0.08, out, 0.14, frame)
    wallQuad(e, s0, s1, y0, y1, out + 0.085, '#dceaf2', 5, cols, rows)
    if (sill) wallBox(e, s0 - 0.14, s1 + 0.14, y0 - 0.14, y0 - 0.02, out + 0.06, 0.24, sill)
  }

  const pole = (x, y0, y1, z, r, paint) => instance(cylinder, x, (y0 + y1) / 2, z, r, y1 - y0, r, paint)

  const roofUnit = (x, y, z, w, h, d, a = 0) => {
    box(x, y + h / 2, z, w, h, d, '#aab2b6', a)
    box(x, y + h + 0.08, z, w + 0.16, 0.16, d + 0.16, '#dfe3e4', a)
    box(x, y + h + 0.18, z, w * 0.62, 0.06, d * 0.62, '#62707a', a)
  }

  // =========================================================================
  // 1. GAINESVILLE FIRE STATION NO. 1 (1010362423) — 525 S Main St
  //    Base h = 7.0 (1-story high-bay apparatus wings);
  //    2-story south quarters wing rises to 9.4; vertical sign tower to 11.1.
  // =========================================================================
  if (b.id === 1010362423) {
    const h = 7.0
    const brick = '#8c4a39',
      cmu = '#ded8cb',
      cmuCap = '#ece7dc',
      stucco = '#eae6dc',
      fascia = '#f3f5f1',
      roofWhite = '#eceee9',
      red = '#c62424',
      darkMetal = '#323c45',
      louver = '#959fa6',
      bollard = '#e5b722'

    const e = Array.from({ length: pts.length }, (_, i) => edge(i))

    // Helper for a red bi-fold apparatus bay door + clerestory transom/louvers + bollards.
    const apparatusBay = (ed, sc, bayW = 4.6) => {
      const s0 = sc - bayW / 2,
        s1 = sc + bayW / 2
      // Dark interior reveal + bright red bi-fold frame and 4 glazed door leaves.
      wallBox(ed, s0 - 0.14, s1 + 0.14, 0, 4.45, 0.06, 0.16, '#6e201e')
      wallBox(ed, s0, s1, 0, 4.35, 0.09, 0.14, red)
      wallBox(ed, s0 - 0.06, s1 + 0.06, 4.24, 4.46, 0.13, 0.2, red)
      // Horizontal mid-rail and 4 glazed leaf vision strips.
      wallBox(ed, s0, s1, 1.85, 2.08, 0.14, 0.1, red)
      const leafW = (bayW - 0.72) / 4
      for (let j = 0; j < 4; j++) {
        const lx0 = s0 + 0.16 + j * (leafW + 0.13),
          lx1 = lx0 + leafW
        wallQuad(ed, lx0, lx1, 2.12, 4.14, 0.175, '#d2e4ef', 5, 1, 1)
        wallQuad(ed, lx0, lx1, 0.38, 1.8, 0.175, '#b8ccd8', 5, 1, 1)
      }
      // Stone lintel band above bay + clerestory window flanked by silver louvers.
      wallBox(ed, s0 - 0.35, s1 + 0.35, 4.62, 4.86, 0.1, 0.22, cmuCap)
      const transW = bayW * 0.5
      windowUnit(ed, sc - transW / 2, sc + transW / 2, 5.25, 6.22, darkMetal, 2, 1, null, 0.1)
      for (const side of [-1, 1]) {
        const ls0 = side < 0 ? s0 : sc + transW / 2 + 0.12
        const ls1 = side < 0 ? sc - transW / 2 - 0.12 : s1
        wallBox(ed, ls0, ls1, 5.22, 6.24, 0.11, 0.16, louver)
        for (let k = 0; k < 5; k++) {
          const ly = 5.34 + k * 0.2
          wallBox(ed, ls0 + 0.04, ls1 - 0.04, ly, ly + 0.05, 0.19, 0.04, '#5a646b')
        }
      }
      // Yellow safety bollards just outside each bay jamb.
      for (const sB of [s0 - 0.28, s1 + 0.28]) {
        pole(ed.x0 + ed.tx * sB + ed.nx * 0.72, 0, 1.05, ed.z0 + ed.tz * sB + ed.nz * 0.72, 0.09, bollard)
      }
    }

    // Perimeter 1-story stone base, upper stucco clerestory band, and projecting white roof fascia.
    // Skip edges belonging to the taller 2-story west/south wing and tower where handled separately.
    const oneStoryEdges = [1, 2, 3, 4, 5, 6, 7]
    for (const idx of oneStoryEdges) {
      const ed = e[idx]
      // Upper stucco frieze + belt course + crisp overhanging white fascia.
      wallBox(ed, -0.05, ed.len + 0.05, 4.78, 4.94, 0.08, 0.2, cmuCap)
      wallBox(ed, -0.04, ed.len + 0.04, 4.94, h - 0.12, 0.06, 0.16, stucco)
      wallBox(ed, -0.7, ed.len + 0.7, h - 0.14, h + 0.22, 0.42, 1.05, fascia)
      wallBox(ed, -0.75, ed.len + 0.75, h + 0.18, h + 0.28, 0.48, 1.15, '#cfd5d8')
    }

    // Limestone CMU base on non-bay edges (plus piers between bays).
    for (const idx of [0, 1, 4, 5, 6, 10, 11]) {
      const ed = e[idx]
      wallBox(ed, -0.06, ed.len + 0.06, 0, 1.32, 0.08, 0.2, cmu)
      wallBox(ed, -0.08, ed.len + 0.08, 1.32, 1.42, 0.1, 0.26, cmuCap)
    }

    // West apparatus bay wall (e[7]: len 25.9m): NW split-face CMU block (s=0..6.5) + 3 drive-through bays (s=7.2..24.8).
    // NW limestone CMU projection with recessed flame art relief panel (visible in Salas O'Brien photo 1).
    wallBox(e[7], -0.1, 6.4, 0, 4.65, 0.28, 0.6, cmu)
    wallBox(e[7], -0.16, 6.48, 4.65, 4.82, 0.32, 0.72, cmuCap)
    windowUnit(e[7], 1.2, 5.1, 1.45, 3.15, darkMetal, 2, 1, cmuCap, 0.54)
    // North face of NW CMU volume (e[6] west end s=28.5..35.3) with backlit flame relief frame.
    wallBox(e[6], 28.6, 35.4, 0, 4.65, 0.24, 0.54, cmu)
    wallBox(e[6], 28.5, 35.5, 4.65, 4.82, 0.28, 0.66, cmuCap)
    wallBox(e[6], 29.8, 34.0, 1.5, 3.85, 0.56, 0.34, '#3e332c')
    wallBox(e[6], 30.2, 32.0, 1.8, 3.55, 0.68, 0.14, '#d97828')
    wallBox(e[6], 32.0, 33.6, 1.8, 3.55, 0.68, 0.14, '#ece5d8')
    // North brick wing strip windows along e[6] (s=2..26).
    for (let s = 3.5; s <= 24.5; s += 5.2)
      windowUnit(e[6], s, s + 3.4, 2.35, 3.45, darkMetal, 2, 1, cmuCap, 0.08)

    // 3 drive-through bays facing S Main St (e[7]).
    for (const sc of [9.6, 15.6, 21.6]) apparatusBay(e[7], sc, 4.6)
    for (const [a0, a1] of [
      [6.4, 7.25],
      [11.95, 13.25],
      [17.95, 19.25],
      [23.95, 25.9],
    ]) {
      wallBox(e[7], a0, a1, 0, 1.35, 0.08, 0.2, cmu)
      wallBox(e[7], a0, a1, 1.35, 1.45, 0.1, 0.26, cmuCap)
    }

    // 3 rear drive-through bays facing east into rear courtyard (e[3]: len 19.5m).
    for (const sc of [3.5, 9.5, 15.5]) apparatusBay(e[3], sc, 4.6)
    for (const [a0, a1] of [
      [0, 1.15],
      [5.85, 7.15],
      [11.85, 13.15],
      [17.85, 19.5],
    ]) {
      wallBox(e[3], a0, a1, 0, 1.35, 0.08, 0.2, cmu)
      wallBox(e[3], a0, a1, 1.35, 1.45, 0.1, 0.26, cmuCap)
    }

    // 2 perpendicular apparatus bays facing north into rear courtyard (e[2]: len 12.8m).
    for (const sc of [3.4, 9.2]) apparatusBay(e[2], sc, 4.5)
    for (const [a0, a1] of [
      [0, 1.1],
      [5.7, 6.9],
      [11.5, 12.8],
    ]) {
      wallBox(e[2], a0, a1, 0, 1.35, 0.08, 0.2, cmu)
      wallBox(e[2], a0, a1, 1.35, 1.45, 0.1, 0.26, cmuCap)
    }

    // Utility door on NE bump-out (e[4]) and simple windows on east wall (e[1]).
    wallBox(e[4], 2.2, 3.4, 0, 2.3, 0.09, 0.16, '#e3e6e8')
    for (let s = 3.2; s <= 15.8; s += 4.2)
      windowUnit(e[1], s, s + 2.3, 1.85, 3.65, darkMetal, 2, 1, cmuCap, 0.08)

    // Flagpole near the NW bay apron (visible in Salas O'Brien photo 1).
    pole(4811.2, 0, 11.4, 839.2, 0.08, '#d5dce0')
    box(4811.2, 11.5, 839.2, 0.22, 0.22, 0.22, '#e3c46b')

    // -----------------------------------------------------------------------
    // 2-Story South Administrative / Quarters Wing (x: 4806.7..4842.6, z: 860.8..876.8)
    // Rises from base h = 7.0 to y = 9.4m with tall 2-story glazing, cream frieze,
    // overhanging crisp white fascia, and SW corner cantilevered balcony.
    // -----------------------------------------------------------------------
    const h2 = 9.4
    const wx0 = 4806.75,
      wx1 = 4842.55,
      wz0 = 860.85,
      wz1 = 876.65
    const wcx = (wx0 + wx1) / 2,
      wcz = (wz0 + wz1) / 2,
      ww = wx1 - wx0,
      wd = wz1 - wz0
    // Upper brick + cream stucco 2nd-story mass sitting cleanly above base h=7.0.
    box(wcx, 7.35, wcz, ww, 0.72, wd, brick, e[0].a)
    box(wcx, 7.76, wcz, ww + 0.18, 0.16, wd + 0.18, cmuCap, e[0].a)
    box(wcx, 8.5, wcz, ww, 1.38, wd, stucco, e[0].a)
    box(wcx, h2 - 0.12, wcz, ww + 2.0, 0.36, wd + 2.0, fascia, e[0].a)
    box(wcx, h2 + 0.06, wcz, ww + 2.1, 0.1, wd + 2.1, '#cfd5d8', e[0].a)
    box(wcx, h2 + 0.02, wcz, ww + 0.1, 0.06, wd + 0.1, roofWhite, e[0].a)

    // West facade of 2-story wing (e[11]: len 15.9m) — main entrance + tall 2-story glazed bays.
    // Ground-floor glazed lobby entrance + ADA ramp railing along the SW corner.
    windowUnit(e[11], 5.6, 8.8, 0.1, 3.15, '#c4ccd1', 2, 1, null, 0.1)
    wallBox(e[11], 5.3, 9.1, 3.22, 3.44, 0.55, 1.15, '#c8cfd4') // entry canopy
    windowUnit(e[11], 1.6, 4.4, 1.5, 3.1, '#c4ccd1', 2, 1, cmuCap, 0.1)
    windowUnit(e[11], 9.8, 13.8, 1.5, 3.1, '#c4ccd1', 3, 1, cmuCap, 0.1)
    // Tall 2nd-story glass bays on e[11] (visible in Salas O'Brien photos 1 & 5).
    for (const [s0, s1] of [
      [1.8, 4.9],
      [5.7, 8.8],
      [9.6, 13.4],
    ]) {
      windowUnit(e[11], s0, s1, 4.4, 8.35, '#c4ccd1', 2, 2, cmuCap, 0.1)
    }
    // North return window of 2-story wing (e[10]: len 4.7m) — gym window visible in photo 5.
    windowUnit(e[10], 0.9, 3.8, 4.35, 8.15, '#c4ccd1', 2, 2, cmuCap, 0.1)
    windowUnit(e[10], 1.3, 3.4, 0.2, 3.05, darkMetal, 1, 1, null, 0.1)

    // South facade along SE 6th Ave (e[0]: len 48.8m): 2-story quarters windows (s=1..35) + 1-story east wing (s=36..47).
    for (const s of [2.5, 8.5, 14.5, 20.5, 26.5, 31.8]) {
      windowUnit(e[0], s, s + 3.2, 1.6, 3.45, '#c4ccd1', 2, 1, cmuCap, 0.1)
      windowUnit(e[0], s, s + 3.2, 4.7, 7.65, '#c4ccd1', 2, 2, cmuCap, 0.1)
    }
    // East 1-story portion of south facade (s=36..48.8).
    wallBox(e[0], 35.8, 48.85, 4.78, 4.94, 0.08, 0.2, cmuCap)
    wallBox(e[0], 35.8, 48.85, 4.94, h - 0.12, 0.06, 0.16, stucco)
    wallBox(e[0], 35.8, 49.5, h - 0.14, h + 0.22, 0.42, 1.05, fascia)
    for (const s of [38.2, 43.4]) windowUnit(e[0], s, s + 3.0, 1.75, 3.6, darkMetal, 2, 1, cmuCap, 0.08)

    // Cantilevered 2nd-floor balcony at the SW corner (visible in photos 1 & 5).
    wallBox(e[0], 0.1, 5.8, 4.42, 4.7, 1.05, 2.15, '#e8e5dc')
    wallBox(e[0], 0.05, 5.85, 5.64, 5.74, 2.04, 0.1, '#d8dfe4')
    for (let r = 0; r < 3; r++)
      wallBox(e[0], 0.08, 5.82, 4.9 + r * 0.26, 4.96 + r * 0.26, 2.04, 0.05, '#c3ccd2')
    for (const s of [0.12, 1.5, 2.9, 4.3, 5.75])
      wallBox(e[0], s - 0.04, s + 0.04, 4.7, 5.7, 2.04, 0.08, '#d8dfe4')
    for (const s of [0.12, 5.75]) {
      wallBox(e[0], s - 0.04, s + 0.04, 5.64, 5.74, 1.05, 2.05, '#d8dfe4')
      for (let r = 0; r < 3; r++)
        wallBox(e[0], s - 0.03, s + 0.03, 4.9 + r * 0.26, 4.96 + r * 0.26, 1.05, 2.02, '#c3ccd2')
    }

    // -----------------------------------------------------------------------
    // Iconic Vertical "FIRE STATION 1" Sign Tower at e[9] (x=4811.4, z=857.2..860.8)
    // Rises to y = 11.1m with cream CMU cheeks, fluted metallic vertical fin panel,
    // glowing white vertical lettering bar, and overhanging white cap.
    // -----------------------------------------------------------------------
    const tx = 4813.2,
      tz = 859.0,
      th = 11.1
    box(tx, th / 2, tz, 3.8, th, 3.8, cmu)
    // Recessed dark steel vertical fin backing + fluted silver vertical ribs on west face.
    wallBox(e[9], 0.45, 3.15, 0.2, th - 0.35, 0.12, 0.2, '#43515c')
    for (let k = 0; k < 9; k++) {
      const s = 0.58 + k * 0.3
      wallBox(e[9], s - 0.04, s + 0.04, 0.25, th - 0.4, 0.26, 0.14, '#cfd6db')
    }
    // Bright vertical "FIRE STATION 1" illuminated lettering strip along the right side of the fin panel.
    wallBox(e[9], 2.18, 2.52, 1.2, th - 1.1, 0.33, 0.08, '#f7f9fb')
    // Flanking narrow vertical slot windows (visible in photo 5).
    wallQuad(e[8], 0.4, 1.15, 0.4, 8.9, 0.09, '#d6e7f2', 5, 1, 3)
    // Projecting crisp white tower roof cap.
    box(tx - 0.2, th + 0.16, tz, 4.9, 0.36, 4.9, fascia)
    box(tx - 0.2, th + 0.36, tz, 5.0, 0.1, 5.0, '#cfd5d8')

    // Rooftop mechanical units matching mainst.jpg.
    roofUnit(4826, h, 845, 3.6, 1.1, 2.6)
    roofUnit(4834, h, 845, 2.8, 1.0, 2.2)
    roofUnit(4827, h2, 869, 3.4, 1.0, 2.4)
  }

  // =========================================================================
  // 2. THE LYNX BOOKS BLOCK (1013079576) — 601 S Main St
  //    Base h = 3.8 (1-story mid-century storefront block);
  //    Sloped charcoal NW roof fascia, corner entry, rust-brown Lynx mural,
  //    glass-block band, and rust-brown pitched roof on the east-north wing.
  // =========================================================================
  if (b.id === 1013079576) {
    const h = 3.8
    const charcoal = '#2e363d',
      roofDark = '#43494e',
      frame = '#1d2328',
      white = '#f0efe9',
      plinth = '#d5d2c8',
      brownRoof = '#6d4539',
      brownTrim = '#493028'

    const e = Array.from({ length: pts.length }, (_, i) => edge(i))

    // Continuous subtle ground plinth + charcoal parapet coping on the main flat-roofed volumes.
    for (const idx of [0, 1, 2, 3, 4, 5, 6, 7, 12, 13]) {
      wallBox(e[idx], -0.04, e[idx].len + 0.04, 0, 0.32, 0.05, 0.12, plinth)
    }
    for (const idx of [0, 1, 2, 3, 4, 5, 6, 7]) {
      wallBox(e[idx], -0.06, e[idx].len + 0.06, h - 0.12, h + 0.16, 0.08, 0.22, charcoal)
    }
    // South portion of west facade coping (south of the sloped NW fascia).
    wallBox(e[13], 22.0, e[13].len + 0.06, h - 0.12, h + 0.16, 0.08, 0.22, charcoal)

    // -----------------------------------------------------------------------
    // Iconic Angled Charcoal Roof Fascia / Canopy at NW Corner (601 S Main St)
    // Highest at NW corner (y = 4.65m at z=896.6), sloping gently down southward
    // to y = 3.96m at z=919.0, projecting 0.78m west over the Lynx storefront.
    // -----------------------------------------------------------------------
    const xL = 4804.62,
      xW = 4805.4,
      xR = 4817.15,
      zN = 896.55,
      zS = 919.05
    const yTopN = 4.65,
      yTopS = 3.96,
      yBotN = 3.86,
      yBotS = 3.45
    // Top sloped roof surface (dark charcoal)
    quad([xL, yTopN, zN], [xL, yTopS, zS], [xR, yTopS, zS], [xR, yTopN, zN], roofDark)
    // West sloped charcoal fascia face (the signature angled dark band in lynx.jpg)
    quad([xL, yBotN, zN], [xL, yBotS, zS], [xL, yTopS, zS], [xL, yTopN, zN], charcoal)
    // North sloped charcoal fascia return above the corner entrance
    quad([xR, yBotN, zN], [xL, yBotN, zN], [xL, yTopN, zN], [xR, yTopN, zN], charcoal)
    // South vertical end cap of the sloped fascia
    quad([xL, yBotS, zS], [xR, yBotS, zS], [xR, yTopS, zS], [xL, yTopS, zS], charcoal)
    // Crisp white cantilevered underside soffit above the corner storefront
    quad([xL, yBotN, zN], [xW, yBotN, zN], [xW, yBotS, zS], [xL, yBotS, zS], '#ebeae2')
    // Sharp upper coping lip along the west & north fascia edge
    const slopeAng = Math.atan2(yTopN - yTopS, zS - zN)
    const qFascia = new T.Quaternion().setFromAxisAngle(X_AXIS, slopeAng)
    box(
      xL - 0.04,
      (yTopN + yTopS) / 2 + 0.04,
      (zN + zS) / 2,
      0.16,
      0.1,
      (zS - zN) / Math.cos(slopeAng),
      '#1f262c',
      qFascia,
    )
    box((xL + xR) / 2, yTopN + 0.04, zN - 0.04, xR - xL + 0.18, 0.1, 0.16, '#1f262c')

    // -----------------------------------------------------------------------
    // NW Corner Sign Wall ("SOUTH MAIN STATION"), Recessed Storefront Door,
    // 3-Bay Bookstore Window, Lounging Lynx Mural, and Glass-Block Clerestory
    // -----------------------------------------------------------------------
    // North-facing white sign monument wall (e[12]: len 9.5m) with crisp graphic bars.
    wallBox(e[12], 4.2, 9.55, 0, 3.45, 0.14, 0.3, white)
    // Dark bold typography bars representing "SOUTH MAIN STATION" & twin palm emblem.
    wallBox(e[12], 5.3, 8.5, 1.58, 1.84, 0.31, 0.04, '#242a2e')
    wallBox(e[12], 5.6, 8.2, 1.15, 1.36, 0.31, 0.04, '#5a6368')
    wallBox(e[12], 6.45, 7.35, 2.25, 2.95, 0.31, 0.04, '#8b9b94')
    // East portion of north wall (e[12] s=0.6..3.8): storefront side window.
    windowUnit(e[12], 0.8, 3.4, 1.05, 3.0, frame, 2, 1, frame, 0.08)

    // West facade (e[13]: len 46.6m, running south from NW corner z=896.9 to z=943.5):
    // 1) Recessed corner entrance ("601 / THE LYNX") at s = 1.6..4.4.
    wallBox(e[13], 1.4, 4.5, 0, 3.35, 0.06, 0.16, frame)
    wallQuad(e[13], 1.6, 4.3, 0.06, 3.22, 0.15, '#cde0eb', 5, 2, 1)
    wallBox(e[13], 2.45, 2.55, 0.06, 3.22, 0.16, 0.08, frame)
    wallBox(e[13], 3.45, 3.55, 0.06, 3.22, 0.16, 0.08, frame)
    wallBox(e[13], 1.6, 4.3, 2.38, 2.46, 0.16, 0.08, frame)
    // 2) 3-bay black-framed bookstore display window at s = 4.9..9.9.
    windowUnit(e[13], 5.0, 9.8, 1.05, 3.18, frame, 3, 1, frame, 0.08)
    wallBox(e[13], 5.1, 9.7, 0.62, 0.78, 0.08, 0.04, '#272d32') // "BOOKSTORE" signage band
    // 3) Stylized rust-brown reclining Lynx mural panel at s = 10.6..17.6 (directly from lynx.jpg).
    wallBox(e[13], 10.7, 17.5, 0.28, 0.72, 0.06, 0.05, '#7c472b') // outstretched front paws & ledge
    wallBox(e[13], 11.2, 14.3, 0.7, 1.08, 0.07, 0.05, '#b6764c') // forepaws
    wallBox(e[13], 13.8, 17.5, 0.72, 2.15, 0.065, 0.05, '#9d5e39') // lounging body
    wallBox(e[13], 13.9, 15.6, 1.45, 2.85, 0.075, 0.05, '#b87a50') // upright lynx head & ruff
    wallBox(e[13], 14.0, 14.4, 2.85, 3.18, 0.075, 0.05, '#6e3d24') // left tufted ear
    wallBox(e[13], 15.1, 15.5, 2.85, 3.18, 0.075, 0.05, '#6e3d24') // right tufted ear
    wallBox(e[13], 14.3, 15.1, 1.28, 1.65, 0.08, 0.05, '#d5b18c') // chin & beard ruff
    // 4) Horizontal glass-block clerestory band just south of the lynx head (s = 16.4..21.2).
    wallBox(e[13], 16.3, 21.3, 2.15, 3.08, 0.08, 0.14, '#92a2a8')
    wallBox(e[13], 16.42, 21.18, 2.25, 2.98, 0.12, 0.08, '#c8dde2')
    for (let s = 17.0; s <= 20.6; s += 0.6)
      wallBox(e[13], s - 0.02, s + 0.02, 2.25, 2.98, 0.16, 0.03, '#8f9fa6')
    wallBox(e[13], 16.42, 21.18, 2.59, 2.63, 0.16, 0.03, '#8f9fa6')

    // 5) South storefront continuation along S Main St (e[13], s = 23.0..45.2).
    for (const [s0, s1] of [
      [23.8, 28.4],
      [30.2, 34.8],
      [36.8, 41.4],
    ]) {
      windowUnit(e[13], s0, s1, 0.85, 2.95, frame, 2, 1, frame, 0.08)
      // Shallow flat charcoal metal brow canopy projecting 0.6m (well clear of sidewalk).
      wallBox(e[13], s0 - 0.35, s1 + 0.35, 3.08, 3.24, 0.32, 0.64, charcoal)
    }
    // Courtyard-facing windows/doors on south tail east wall (e[1]) & mid-east wing (e[4], e[5]).
    for (const s of [3.5, 10.5, 17.5]) windowUnit(e[1], s, s + 3.2, 0.95, 2.75, frame, 2, 1, frame, 0.08)
    for (const s of [2.0, 6.6]) windowUnit(e[4], s, s + 2.6, 1.0, 2.8, frame, 2, 1, frame, 0.08)
    windowUnit(e[5], 2.2, 6.8, 1.0, 2.8, frame, 2, 1, frame, 0.08)

    // -----------------------------------------------------------------------
    // East-Extending North Wing (x: 4814.9..4848.9, z: 898.2..905.1)
    // Distinct warm dark rust-brown low hipped roof matching mainst.jpg!
    // -----------------------------------------------------------------------
    const bx0 = 4814.7,
      bx1 = 4849.35,
      bz0 = 897.8,
      bz1 = 905.5,
      bzR = (bz0 + bz1) / 2
    const rx0 = 4817.6,
      rx1 = 4846.4,
      yEave = h - 0.08,
      yPeak = h + 1.08
    // North & south roof slopes
    quad([bx0, yEave, bz0], [bx1, yEave, bz0], [rx1, yPeak, bzR], [rx0, yPeak, bzR], brownRoof, 10, [
      [0, 1],
      [9, 1],
      [8.2, 0],
      [0.8, 0],
    ])
    quad([bx1, yEave, bz1], [bx0, yEave, bz1], [rx0, yPeak, bzR], [rx1, yPeak, bzR], brownRoof, 10, [
      [0, 1],
      [9, 1],
      [8.2, 0],
      [0.8, 0],
    ])
    // West & east hip ends
    tri([bx0, yEave, bz1], [bx0, yEave, bz0], [rx0, yPeak, bzR], brownRoof, 10, [
      [0, 1],
      [2, 1],
      [1, 0],
    ])
    tri([bx1, yEave, bz0], [bx1, yEave, bz1], [rx1, yPeak, bzR], brownRoof, 10, [
      [0, 1],
      [2, 1],
      [1, 0],
    ])
    // Fascia & ridge cap
    box((bx0 + bx1) / 2, yEave + 0.04, bz0, bx1 - bx0 + 0.12, 0.2, 0.16, brownTrim)
    box((bx0 + bx1) / 2, yEave + 0.04, bz1, bx1 - bx0 + 0.12, 0.2, 0.16, brownTrim)
    box(bx1, yEave + 0.04, bzR, 0.16, 0.2, bz1 - bz0 + 0.12, brownTrim)
    box((rx0 + rx1) / 2, yPeak + 0.04, bzR, rx1 - rx0 + 0.2, 0.1, 0.22, brownTrim)
    // Rhythm of dark-framed doors/windows along north parking edge (e[10]) & south courtyard edge (e[8]).
    for (let s = 3.0; s <= 29.0; s += 5.2) windowUnit(e[10], s, s + 2.4, 0.9, 2.7, frame, 2, 1, frame, 0.08)
    for (let s = 3.0; s <= 27.0; s += 5.4) windowUnit(e[8], s, s + 2.4, 0.9, 2.7, frame, 2, 1, frame, 0.08)

    // Small rooftop HVAC units on the dark charcoal roof matching mainst.jpg.
    roofUnit(4822.5, h, 912.5, 2.0, 0.75, 1.6)
    roofUnit(4812.0, h, 907.5, 1.8, 0.7, 1.5)
  }

  // =========================================================================
  // 3. SOUTH MAIN STATION (1006233622) — 619 S Main St (Baird Hardware Warehouse)
  //    Base h = 4.6 (1 tall historic brick warehouse story);
  //    Galvanized standing-seam hipped L-roof (ridge 7.9m) + SE annex hipped roof
  //    (ridge 6.95m), massive south-slope solar panel arrays, raised timber west
  //    promenade deck with black railings, eave corbel brackets, & arched openings.
  // =========================================================================
  if (b.id === 1006233622) {
    const h = 4.6
    const metal = '#b8c2c6',
      metalShade = '#a6b1b6',
      ridgeCap = '#cfd6d9',
      fascia = '#3a4146',
      brickArch = '#a1503b',
      plinth = '#c9beaa',
      timber = '#4a3629',
      deckWood = '#8d6c50',
      doorWood = '#b3713b',
      barnWood = '#5b4436',
      railBlack = '#22262a',
      solarCell = '#273544',
      solarFrame = '#9da8af'

    const e = Array.from({ length: pts.length }, (_, i) => edge(i))

    // Helper: standing-seam roof quad/tri with ribs running perpendicular to ridge.
    const roofQuad = (a, c, d, f, paint, uSpan) =>
      quad(a, c, d, f, paint, 10, [
        [0, 1],
        [uSpan, 1],
        [uSpan, 0],
        [0, 0],
      ])
    const roofTri = (a, c, apex, paint, uSpan) =>
      tri(a, c, apex, paint, 10, [
        [0, 1],
        [uSpan, 1],
        [uSpan / 2, 0],
      ])

    // -----------------------------------------------------------------------
    // Standing-Seam Galvanized Metal Hipped L-Roof (Main N-S & E-W Wings)
    // Eaves sit at y = 4.42m (~1m overhang outside walls, intersecting wall at ~4.75m).
    // Ridge sits at y = 7.90m along x=4824.2 (N-S) and z=1005.0 (E-W).
    // -----------------------------------------------------------------------
    const yE = 4.42,
      yR = 7.9
    const xW = 4814.15,
      xE1 = 4833.85,
      xE2 = 4835.95,
      xEast = 4889.95
    const zN = 953.5,
      zStep = 969.5,
      zIn = 995.0,
      zS = 1015.4
    const xR = 4824.2,
      zR = 1005.0,
      zRN = 963.0,
      xRE = 4880.5

    const E_NW = [xW, yE, zN],
      E_NNE = [xE1, yE, zN],
      E_SW = [xW, yE, zS]
    const E_M1 = [xE1, yE, zStep],
      E_M2 = [xE2, yE, zStep],
      E_IN = [xE2, yE, zIn]
    const E_ENE = [xEast, yE, zIn],
      E_ESE = [xEast, yE, zS]
    const R_N = [xR, yR, zRN],
      R_M = [xR, yR, zStep],
      R_L = [xR, yR, zR],
      R_E = [xRE, yR, zR]

    // West slope of N-S wing (full 61.9m along S Main St)
    roofQuad(E_SW, E_NW, R_N, R_L, metal, 16)
    // North hip end of N-S wing
    roofTri(E_NW, E_NNE, R_N, metalShade, 5.5)
    // East courtyard slope of N-S wing (upper + slightly wider lower section matching OSM step at z=970)
    roofQuad(E_NNE, E_M1, R_M, R_N, metalShade, 4.5)
    roofQuad(E_M2, E_IN, R_L, R_M, metalShade, 8)
    tri(E_M1, E_M2, R_M, fascia) // small closed jog gable at the 2m step
    // North courtyard slope of E-W wing
    roofQuad(E_IN, E_ENE, R_E, R_L, metalShade, 14)
    // East hip end of E-W wing
    roofTri(E_ENE, E_ESE, R_E, metal, 5.5)
    // South slope of E-W wing (carries the main solar array)
    roofQuad(E_ESE, E_SW, R_L, R_E, metal, 19)

    // Crisp dark steel eave fascia / gutters & silver ridge caps on the main L-roof.
    box(xW, yE + 0.04, (zN + zS) / 2, 0.16, 0.22, zS - zN + 0.16, fascia)
    box((xW + xE1) / 2, yE + 0.04, zN, xE1 - xW + 0.16, 0.22, 0.16, fascia)
    box(xE1, yE + 0.04, (zN + zStep) / 2, 0.16, 0.22, zStep - zN + 0.16, fascia)
    box(xE2, yE + 0.04, (zStep + zIn) / 2, 0.16, 0.22, zIn - zStep + 0.16, fascia)
    box((xE2 + xEast) / 2, yE + 0.04, zIn, xEast - xE2 + 0.16, 0.22, 0.16, fascia)
    box(xEast, yE + 0.04, (zIn + zS) / 2, 0.16, 0.22, zS - zIn + 0.16, fascia)
    box((xW + xEast) / 2, yE + 0.04, zS, xEast - xW + 0.16, 0.22, 0.16, fascia)
    // Ridge caps
    box(xR, yR + 0.04, (zRN + zR) / 2, 0.26, 0.12, zR - zRN + 0.26, ridgeCap)
    box((xR + xRE) / 2, yR + 0.04, zR, xRE - xR + 0.26, 0.12, 0.26, ridgeCap)

    // -----------------------------------------------------------------------
    // Southeast Annex Hipped Metal Roof (x: 4858.7..4886.5, z: 1014.5..1029.1)
    // Lower hipped pavilion roof (eave 4.46m, ridge 6.95m) matching mainst.jpg.
    // -----------------------------------------------------------------------
    const ax0 = 4858.7,
      ax1 = 4886.5,
      az0 = 1014.5,
      az1 = 1029.1,
      azR = 1021.8
    const arx0 = 4865.8,
      arx1 = 4879.4,
      ayE = 4.46,
      ayR = 6.95
    roofQuad([ax0, ayE, az0], [ax1, ayE, az0], [arx1, ayR, azR], [arx0, ayR, azR], metalShade, 7.5)
    roofQuad([ax1, ayE, az1], [ax0, ayE, az1], [arx0, ayR, azR], [arx1, ayR, azR], metal, 7.5)
    roofTri([ax0, ayE, az1], [ax0, ayE, az0], [arx0, ayR, azR], metal, 4)
    roofTri([ax1, ayE, az0], [ax1, ayE, az1], [arx1, ayR, azR], metalShade, 4)
    box((ax0 + ax1) / 2, ayE + 0.04, az1, ax1 - ax0 + 0.16, 0.2, 0.16, fascia)
    box(ax0, ayE + 0.04, (az0 + az1) / 2, 0.16, 0.2, az1 - az0 + 0.16, fascia)
    box(ax1, ayE + 0.04, (az0 + az1) / 2, 0.16, 0.2, az1 - az0 + 0.16, fascia)
    box((arx0 + arx1) / 2, ayR + 0.04, azR, arx1 - arx0 + 0.22, 0.1, 0.22, ridgeCap)

    // -----------------------------------------------------------------------
    // Rooftop Photovoltaic Solar Panel Arrays (directly matching mainst.jpg)
    // -----------------------------------------------------------------------
    const solarArray = (sx0, sx1, zTop, zBot, yTop, yBot, cols) => {
      const dz = zBot - zTop,
        dy = yTop - yBot,
        slopeLen = Math.hypot(dz, dy)
      const pitch = Math.atan2(dy, dz)
      const q = new T.Quaternion().setFromAxisAngle(X_AXIS, pitch)
      const zMid = (zTop + zBot) / 2,
        yMid = (yTop + yBot) / 2 + 0.12
      const totalW = sx1 - sx0
      // Aluminum rack backing + individual dark photovoltaic panel columns with crisp seams.
      box((sx0 + sx1) / 2, yMid - 0.04, zMid, totalW + 0.24, 0.06, slopeLen + 0.2, solarFrame, q)
      const colW = (totalW - (cols - 1) * 0.14) / cols
      for (let i = 0; i < cols; i++) {
        const cx = sx0 + colW / 2 + i * (colW + 0.14)
        box(cx, yMid + 0.02, zMid, colW, 0.05, slopeLen, solarCell, q)
      }
      // Horizontal aluminum seam rails across the array (3 rows of panels).
      for (const f of [0.33, 0.67]) {
        const zf = zTop + dz * f,
          yf = yTop - dy * f + 0.15
        box((sx0 + sx1) / 2, yf, zf, totalW + 0.1, 0.04, 0.08, solarFrame, q)
      }
    }
    // Main E-W south-slope solar array (x = 4828.2..4882.8, sitting on slope z = 1005.0..1015.4).
    const mainSlopeY = (z) => yR - ((z - zR) / (zS - zR)) * (yR - yE)
    solarArray(4828.2, 4882.8, 1005.8, 1014.1, mainSlopeY(1005.8), mainSlopeY(1014.1), 16)
    // SE Annex south-slope solar array (x = 4863.8..4881.4, sitting on slope z = 1021.8..1029.1).
    const annexSlopeY = (z) => ayR - ((z - azR) / (az1 - azR)) * (ayR - ayE)
    solarArray(4863.8, 4881.4, 1022.4, 1027.8, annexSlopeY(1022.4), annexSlopeY(1027.8), 6)

    // -----------------------------------------------------------------------
    // Helper for Historic Brick Warehouse Openings & Diagonal Eave Brackets
    // -----------------------------------------------------------------------
    // Segmentally-arched upper clerestory window (visible in sms_deck.png & sms2.jpg).
    const archWindow = (ed, sc, w = 1.45, y0 = 2.85, y1 = 3.88) => {
      const s0 = sc - w / 2,
        s1 = sc + w / 2
      // Red-brick segmental arch header + concrete sill.
      wallBox(ed, s0 - 0.16, s1 + 0.16, y1 + 0.04, y1 + 0.24, 0.08, 0.16, brickArch)
      wallBox(ed, s0 - 0.06, s1 + 0.06, y1 + 0.22, y1 + 0.32, 0.08, 0.16, brickArch)
      windowUnit(ed, s0, s1, y0, y1, '#262f37', 1, 1, '#c4baa8', 0.07)
    }

    // Diagonal dark-timber corbel bracket under overhanging eaves (visible in sms2.jpg & sms4.jpg).
    const corbel = (ed, s) => {
      const q = new T.Quaternion().setFromEuler(new T.Euler(0.76, ed.a, 0, 'YXZ'))
      box(
        ed.x0 + ed.tx * s + ed.nx * 0.48,
        4.02,
        ed.z0 + ed.tz * s + ed.nz * 0.48,
        0.16,
        1.25,
        0.18,
        timber,
        q,
      )
    }

    // Storefront double timber-and-glass door under a brick segmental arch (Grand Scheme / Bingo style).
    const timberEntry = (ed, sc, yBase = 0.68) => {
      const s0 = sc - 1.35,
        s1 = sc + 1.35,
        yTop = yBase + 2.45
      wallBox(ed, s0 - 0.2, s1 + 0.2, yTop + 0.02, yTop + 0.26, 0.09, 0.18, brickArch)
      wallBox(ed, s0 - 0.08, s1 + 0.08, yTop + 0.24, yTop + 0.36, 0.09, 0.18, brickArch)
      wallBox(ed, s0 - 0.08, s1 + 0.08, yBase, yTop + 0.04, 0.08, 0.18, '#382a20')
      wallBox(ed, s0, s1, yBase, yBase + 0.82, 0.12, 0.14, doorWood)
      wallBox(ed, s0, s1, yBase + 0.82, yTop, 0.1, 0.12, doorWood)
      wallQuad(ed, s0 + 0.16, sc - 0.1, yBase + 0.9, yTop - 0.14, 0.175, '#f2d9b4', 5, 1, 1)
      wallQuad(ed, sc + 0.1, s1 - 0.16, yBase + 0.9, yTop - 0.14, 0.175, '#f2d9b4', 5, 1, 1)
      wallBox(ed, sc - 0.05, sc + 0.05, yBase, yTop, 0.16, 0.08, doorWood)
    }

    // Large historic arched warehouse double timber doors (courtyard wall in sms_deck.png).
    const warehouseDoor = (ed, sc) => {
      const s0 = sc - 1.55,
        s1 = sc + 1.55,
        yTop = 3.0
      wallBox(ed, s0 - 0.24, s1 + 0.24, yTop + 0.04, yTop + 0.32, 0.09, 0.18, brickArch)
      wallBox(ed, s0 - 0.1, s1 + 0.1, yTop + 0.3, yTop + 0.44, 0.09, 0.18, brickArch)
      wallBox(ed, s0, s1, 0, yTop + 0.04, 0.09, 0.16, barnWood)
      wallBox(ed, sc - 0.05, sc + 0.05, 0, yTop, 0.15, 0.08, '#34261e')
      wallBox(ed, s0, s1, 1.45, 1.56, 0.15, 0.06, '#34261e')
    }

    // Subtle historic brick base plinth around all walls.
    for (let i = 0; i < e.length; i++) {
      if (e[i].len < 2) continue
      wallBox(e[i], -0.04, e[i].len + 0.04, 0, 0.68, 0.05, 0.12, plinth)
    }

    // -----------------------------------------------------------------------
    // West Promenade Facade along S Main St (e[14]: len 59.9m, z = 954.5..1014.4)
    // Raised timber deck (2.1m projection, leaving 1.3m clearance to kiosk 1013079577),
    // black horizontal steel guardrails, 3 entry staircases, warm timber double doors,
    // upper clerestory windows, and diagonal eave corbel brackets.
    // -----------------------------------------------------------------------
    const west = e[14]
    const deckS0 = 4.5,
      deckS1 = 58.6,
      deckD = 2.1
    wallBox(west, deckS0, deckS1, 0, 0.54, deckD / 2, deckD - 0.16, '#3d3630')
    wallBox(west, deckS0 - 0.06, deckS1 + 0.06, 0.54, 0.68, deckD / 2, deckD, deckWood)
    // 3 storefront doors + wide wooden stairs breaking the black railing.
    const westDoors = [16.5, 33.5, 49.5]
    for (const sc of westDoors) {
      timberEntry(west, sc, 0.68)
      // 3 wooden entry steps descending west from deck.
      for (let st = 0; st < 3; st++) {
        wallBox(
          west,
          sc - 1.6,
          sc + 1.6,
          0.44 - st * 0.16,
          0.56 - st * 0.16,
          deckD + 0.18 + st * 0.34,
          0.36,
          deckWood,
        )
      }
      // Stair side handrails.
      for (const side of [-1.62, 1.62])
        wallBox(west, sc + side - 0.03, sc + side + 0.03, 0.35, 1.25, deckD + 0.45, 0.95, railBlack)
    }
    // Black steel horizontal-rail guardrail segments between the stair openings.
    const railRuns = [
      [deckS0 + 0.1, westDoors[0] - 1.75],
      [westDoors[0] + 1.75, westDoors[1] - 1.75],
      [westDoors[1] + 1.75, westDoors[2] - 1.75],
      [westDoors[2] + 1.75, deckS1 - 0.1],
    ]
    for (const [r0, r1] of railRuns) {
      for (const ry of [0.94, 1.22, 1.5, 1.64])
        wallBox(west, r0, r1, ry, ry + (ry > 1.6 ? 0.06 : 0.035), deckD - 0.08, 0.05, railBlack)
      const posts = Math.max(2, Math.round((r1 - r0) / 2.6) + 1)
      for (let k = 0; k < posts; k++) {
        const sp = r0 + ((r1 - r0) * k) / (posts - 1)
        wallBox(west, sp - 0.035, sp + 0.035, 0.68, 1.68, deckD - 0.08, 0.07, railBlack)
      }
    }
    // Upper windows + diagonal eave corbel brackets along west facade.
    for (let s = 3.2; s <= 57.2; s += 4.5) {
      if (westDoors.every((d) => Math.abs(s - d) > 2.4)) archWindow(west, s, 1.35, 2.95, 3.85)
    }
    for (let s = 2.5; s <= 57.5; s += 4.2) corbel(west, s)

    // -----------------------------------------------------------------------
    // Courtyard Facades (e[8] north wall of E-W wing, e[10] & e[12] east walls of N-S wing)
    // Directly matching sms_deck.png: arched high warehouse windows & large brick-arched doors!
    // -----------------------------------------------------------------------
    const courtN = e[8] // len 44.1m
    const courtNDoors = [12.0, 29.5]
    for (const sc of courtNDoors) warehouseDoor(courtN, sc)
    for (let s = 4.2; s <= 40.5; s += 5.1) {
      if (courtNDoors.every((d) => Math.abs(s - d) > 2.8)) archWindow(courtN, s, 1.55, 2.85, 3.88)
    }
    for (let s = 3.0; s <= 41.5; s += 4.5) corbel(courtN, s)

    // East wall of N-S wing (e[10] len 20.6m + e[12] len 15.5m)
    warehouseDoor(e[10], 10.2)
    for (const s of [3.5, 16.5]) archWindow(e[10], s, 1.5, 2.85, 3.88)
    for (let s = 2.4; s <= 18.4; s += 4.0) corbel(e[10], s)
    for (const s of [3.2, 8.0, 12.6]) archWindow(e[12], s, 1.45, 2.85, 3.88)
    for (let s = 2.0; s <= 13.8; s += 3.8) corbel(e[12], s)

    // Diagonal inner courtyard chamfer (e[9] len 8.1m): timber entry door.
    timberEntry(e[9], 4.05, 0.05)

    // -----------------------------------------------------------------------
    // South Freight-Side Facade (e[15] len 44.3m) + North End (e[13]) + East/SE Annex
    // Raised loading dock deck along e[15] where the historic rail spur ran, plus
    // consistent arched warehouse windows and corbel brackets.
    // -----------------------------------------------------------------------
    const south = e[15]
    wallBox(south, 1.5, 42.5, 0, 0.54, 0.85, 1.6, '#3d3630')
    wallBox(south, 1.4, 42.6, 0.54, 0.68, 0.9, 1.8, deckWood)
    for (const sc of [11.5, 29.5]) timberEntry(south, sc, 0.68)
    for (let s = 4.2; s <= 40.5; s += 5.2) {
      if (Math.abs(s - 11.5) > 2.5 && Math.abs(s - 29.5) > 2.5) archWindow(south, s, 1.5, 2.85, 3.88)
    }
    for (let s = 2.8; s <= 42.0; s += 4.5) corbel(south, s)

    // North wall (e[13] len 17.6m) & East wall (e[6] len 13.8m)
    for (const s of [3.6, 8.8, 14.0]) archWindow(e[13], s, 1.5, 2.85, 3.88)
    for (let s = 2.6; s <= 15.2; s += 4.2) corbel(e[13], s)
    for (const s of [3.6, 9.8]) archWindow(e[6], s, 1.5, 2.85, 3.88)
    for (let s = 2.4; s <= 11.6; s += 4.4) corbel(e[6], s)

    // SE Annex walls (e[0] west, e[2] south, e[4] east): arched windows + south entry.
    for (const s of [2.8, 7.0]) archWindow(e[0], s, 1.4, 2.75, 3.75)
    timberEntry(e[2], 9.2, 0.05)
    for (const s of [3.6, 14.8]) archWindow(e[2], s, 1.45, 2.75, 3.75)
    for (const s of [3.0, 8.2]) archWindow(e[4], s, 1.4, 2.75, 3.75)
  }
}
