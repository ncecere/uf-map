// Downtown Gainesville Main Street at University Avenue, prioritizing the
// historic restaurant and storefront blocks west of S Main (x4641..4776, z294..457).
// Footprints and roof divisions follow local OSM, public/gainesville.json, the
// Esri overhead reference, and street-level photographs; heights are estimated
// from story counts, facade proportions, and aerial shadow ratios.
const endelBlock = 388814462,
  solarBlock = 388813378,
  theBull = 912283194,
  southBlock = 388813375,
  countyAnnex = 694531317,
  looseys = 912632890,
  looseysWing = 388813377,
  sw2Cottage = 1059088908

const sites = {
  [endelBlock]: [null, null, 2, 9.2],
  [solarBlock]: [null, '16–20 S Main St', 2, 8.8],
  [theBull]: ['The Bull', '18 SW 1st Ave', 1, 4.8],
  [southBlock]: [null, null, 1, 6.4],
  [countyAnnex]: ['Alachua County Annex Building', '10 SW 2nd Ave', 3, 12.6],
  [looseys]: ["Loosey's Downtown Gainesville", '120 SW 1st Ave', 1, 5],
  [looseysWing]: [null, null, 1, 5.8],
}

export function prepareMainStreet(city, area) {
  for (const b of city.buildings) {
    if (b.model || (b.form && !['city', 'shop', 'house'].includes(b.form))) continue
    if (b.id === sw2Cottage) {
      Object.assign(b, { form: 'house', rs: 'hipped', lv: 1, h: 3.6, wall: '#eae4d6', roof: '#444a4d' })
      continue
    }
    const site = sites[b.id]
    if (!site) continue
    const [n, address, lv, h] = site
    Object.assign(b, { lv, h, form: 'mainStreet', rs: 'flat' })
    if (n) b.n = n
    if (address && !b.address) b.address = address
  }
  const pad = (k, x, z, X, Z) =>
    city.areas.push({ k, p: [[x, z, X, z, X, Z, x, Z]], a: Math.round(area([x, z, X, z, X, Z, x, Z])) })
  // Shaded courtyard between The Bull and 20 S Main, plus the service apron west of the County Annex.
  pad('paving', 4739, 350, 4754, 367.5)
  pad('parking', 4732.5, 442.5, 4747, 456.8)
}

const whiteRoof = '#efefe9',
  greyRoof = '#d5d7d2',
  darkRoof = '#6e6a63',
  cream = '#efe8d6',
  charcoal = '#353a3f',
  silver = '#bfc7cb',
  steel = '#505e6a',
  glassDark = '#213646'

export function mainStreet(b, box, tri) {
  function wall(x, z, X, Z, lo, hi, c, kind, n, levels) {
    const a = [x, lo, z],
      d = [x, hi, z],
      p = [X, lo, Z],
      q = [X, hi, Z]
    tri(a, p, q, c, kind, [
      [0, levels],
      [n, levels],
      [n, 0],
    ])
    tri(a, q, d, c, kind, [
      [0, levels],
      [n, 0],
      [0, 0],
    ])
  }

  function roofQuad(x, z, X, Z, y, c, kind = 9) {
    const a = [x, y, z],
      p = [X, y, z],
      q = [X, y, Z],
      d = [x, y, Z]
    tri(a, q, p, c, kind)
    tri(a, d, q, c, kind)
  }

  function block(x, z, X, Z, lo, hi, c, kind, levels, step, cap = greyRoof, coping = null) {
    const w = X - x,
      d = Z - z,
      n = Math.max(1, Math.round(w / step)),
      m = Math.max(1, Math.round(d / step))
    wall(x, z, X, z, lo, hi, c, kind, n, levels)
    wall(X, Z, x, Z, lo, hi, c, kind, n, levels)
    wall(x, Z, x, z, lo, hi, c, kind, m, levels)
    wall(X, z, X, Z, lo, hi, c, kind, m, levels)
    roofQuad(x, z, X, Z, hi, cap, 9)
    if (coping) {
      const [h, col] = coping
      box((x + X) / 2, hi + h / 2, z + 0.14, w + 0.12, h, 0.28, col)
      box((x + X) / 2, hi + h / 2, Z - 0.14, w + 0.12, h, 0.28, col)
      box(x + 0.14, hi + h / 2, (z + Z) / 2, 0.28, h, d + 0.12, col)
      box(X - 0.14, hi + h / 2, (z + Z) / 2, 0.28, h, d + 0.12, col)
    }
  }

  // East-west gabled roof spanning x..X, z..Z with ridge along z = (z + Z) / 2.
  function gableEW(x, z, X, Z, eave, ridge, northColor, southColor, endColor, kind = 7) {
    const zm = (z + Z) / 2
    tri([x, eave, z], [X, eave, z], [X, ridge, zm], northColor, kind)
    tri([x, eave, z], [X, ridge, zm], [x, ridge, zm], northColor, kind)
    tri([x, eave, Z], [X, ridge, zm], [X, eave, Z], southColor, kind)
    tri([x, eave, Z], [x, ridge, zm], [X, ridge, zm], southColor, kind)
    tri([x, eave, z], [x, ridge, zm], [x, eave, Z], endColor, 0)
    tri([X, eave, z], [X, eave, Z], [X, ridge, zm], endColor, 0)
  }

  // Sloped storefront awning projecting outward by (ox, oz) from wall segment (x1, z1)-(x2, z2).
  function awning(x1, z1, x2, z2, topY, botY, ox, oz, c, valance = 0.24) {
    const t1 = [x1, topY, z1],
      t2 = [x2, topY, z2],
      b1 = [x1 + ox, botY, z1 + oz],
      b2 = [x2 + ox, botY, z2 + oz],
      v1 = [x1 + ox, botY - valance, z1 + oz],
      v2 = [x2 + ox, botY - valance, z2 + oz]
    tri(t1, t2, b2, c, 0)
    tri(t1, b2, b1, c, 0)
    tri(b1, b2, v2, c, 0)
    tri(b1, v2, v1, c, 0)
    tri(t1, b1, [x1, botY, z1], c, 0)
    tri(t2, [x2, botY, z2], b2, c, 0)
  }

  function condenser(x, z, y, w = 1.45, h = 0.85) {
    box(x, y + h / 2, z, w, h, w, silver)
    box(x, y + h + 0.03, z, w * 0.72, 0.06, w * 0.72, steel)
  }

  function railing(x1, z1, x2, z2, lo, hi, posts, c = charcoal) {
    const dx = x2 - x1,
      dz = z2 - z1,
      len = Math.hypot(dx, dz),
      a = -Math.atan2(dz, dx)
    box((x1 + x2) / 2, hi, (z1 + z2) / 2, len, 0.07, 0.07, c, a)
    box((x1 + x2) / 2, lo + 0.14, (z1 + z2) / 2, len, 0.06, 0.06, c, a)
    for (let i = 0; i <= posts; i++) {
      const t = i / posts
      box(x1 + dx * t, (lo + hi) / 2, z1 + dz * t, 0.06, hi - lo, 0.06, c)
    }
  }

  if (b.id === endelBlock) {
    // 1) NE corner: Old Endel Brothers / Chesnuts Building (1 W University Ave / 2 S Main St, Cry Baby's).
    const salmon = '#d5866f',
      baseBrick = '#7d4338',
      teal = '#2e5456'
    block(4756.5, 294.8, 4775.2, 314.2, 0, 3.9, baseBrick, 14, 1, 3.4, greyRoof)
    block(4756.5, 294.8, 4775.2, 314.2, 3.9, 9.2, salmon, 6, 1, 3.6, greyRoof, [0.42, salmon])
    // Slightly brighter rear roof bay visible on the aerial over the SE corner of the Endel footprint.
    roofQuad(4760.5, 304.2, 4774.8, 313.8, 9.25, whiteRoof, 9)
    // Stepped central parapet crest on S Main St, corner brick pilasters, dentil cornice and frieze brackets.
    box(4775.2, 9.85, 304.5, 0.42, 0.85, 7.2, salmon)
    box(4775.2, 10.32, 304.5, 0.54, 0.14, 7.5, '#e8b39f')
    box(4775.2, 9.45, 304.5, 0.4, 0.45, 14.2, salmon)
    for (const z of [295.0, 314.0]) box(4775.22, 4.9, z, 0.52, 9.8, 0.62, salmon)
    box(4756.7, 4.9, 294.8, 0.52, 9.8, 0.52, salmon)
    box(4775.28, 7.82, 304.5, 0.34, 0.24, 19.6, '#e7a994')
    box(4765.85, 7.82, 294.74, 18.9, 0.24, 0.34, '#e7a994')
    for (let i = 0; i < 11; i++) box(4775.34, 8.65, 296 + i * 1.7, 0.36, 0.55, 0.48, '#c5725c')
    for (let i = 0; i < 10; i++) box(4758 + i * 1.8, 8.65, 294.68, 0.48, 0.55, 0.36, '#c5725c')
    // 7 tall 2nd-story windows along S Main St and 5 along W University Ave with teal frames and cream lintels.
    for (let i = 0; i < 7; i++) {
      const z = 296.6 + i * 2.63
      box(4775.26, 6.25, z, 0.16, 2.25, 1.18, teal)
      wall(4775.35, z - 0.46, 4775.35, z + 0.46, 5.25, 7.25, glassDark, 5, 1, 1)
      box(4775.34, 7.46, z, 0.28, 0.26, 1.44, '#f2ebda')
      box(4775.34, 5.06, z, 0.26, 0.16, 1.32, '#f2ebda')
    }
    for (let i = 0; i < 5; i++) {
      const x = 4759 + i * 3.55
      box(x, 6.25, 294.76, 1.18, 2.25, 0.16, teal)
      wall(x - 0.46, 294.67, x + 0.46, 294.67, 5.25, 7.25, glassDark, 5, 1, 1)
      box(x, 7.46, 294.68, 1.44, 0.26, 0.28, '#f2ebda')
      box(x, 5.06, 294.68, 1.32, 0.16, 0.26, '#f2ebda')
    }
    // Wraparound white metal fascia and flat canopy over S Main St & W University Ave corner.
    box(4775.55, 4.32, 304.5, 0.85, 0.72, 19.7, '#eef0ec')
    box(4776.1, 3.88, 304.5, 1.85, 0.22, 20.1, '#f4f5f1')
    box(4769.2, 4.32, 294.45, 13.4, 0.72, 0.85, '#eef0ec')
    box(4769.2, 3.88, 293.95, 13.8, 0.22, 1.75, '#f4f5f1')
    railing(4776.15, 295.4, 4776.15, 313.4, 0, 1.05, 10, charcoal)
    for (const x of [4764.5, 4769.2]) condenser(x, 309.5, 9.25, 1.4)

    // 2) North-Center: 11–13 W University Ave (Grand Cafe) — cream stucco with quoins and green/white striped awning.
    block(4741.5, 294.8, 4756.5, 314.2, 0, 4.1, '#e8e0c5', 14, 1, 3.5, greyRoof)
    block(4741.5, 294.8, 4756.5, 314.2, 4.1, 8.9, '#e8e0c5', 12, 1, 3.6, greyRoof, [0.32, '#f0ead8'])
    for (const x of [4741.7, 4756.2]) {
      for (let j = 0; j < 7; j++) box(x, 4.5 + j * 0.62, 294.75, 0.44, 0.34, 0.18, '#f5f2e6')
    }
    for (let i = 0; i < 12; i++) {
      const x1 = 4742.2 + i * 1.12,
        x2 = x1 + 1.12
      awning(x1, 294.78, x2, 294.78, 4.05, 3.15, 0, -1.25, i % 2 ? '#f1f0e8' : '#2f624c', 0.2)
    }

    // 3) NW corner: The Atlantic (15–19 W University Ave) — 2-story Art Deco mauve stucco & fluted coral pilasters.
    const mauve = '#b7a39b',
      coral = '#cc7d6e'
    block(4713.6, 294.8, 4741.5, 314.2, 0, 4.2, mauve, 14, 1, 4.4, greyRoof)
    block(4713.6, 294.8, 4741.5, 314.2, 4.2, 8.8, mauve, 0, 1, 4.4, greyRoof, [0.36, '#a99790'])
    // 4 vertical Art Deco fluted coral-and-charcoal pilasters on W University Ave.
    for (const x of [4714.6, 4723.2, 4731.8, 4740.4]) {
      box(x, 4.55, 294.68, 1.35, 9.1, 0.34, coral)
      for (const dx of [-0.74, 0.74]) box(x + dx, 4.55, 294.72, 0.24, 9.1, 0.26, '#484d52')
      for (let k = 0; k < 10; k++) box(x, 0.8 + k * 0.84, 294.52, 1.12, 0.28, 0.08, '#e8d0c6')
    }
    // 3 wide 2nd-story steel window bays and recessed peach spandrel panels.
    for (const [x1, x2] of [
      [4716.0, 4721.8],
      [4724.6, 4730.4],
      [4733.2, 4739.0],
    ]) {
      wall(x1, 294.74, x2, 294.74, 5.45, 7.65, steel, 5, 2, 1)
      box((x1 + x2) / 2, 4.72, 294.74, x2 - x1 - 0.3, 0.95, 0.14, '#c99c8f')
    }
    // Projecting curved-profile metal marquee over the central double doors and sidewalk railing.
    box(4727.5, 3.85, 293.95, 6.4, 0.38, 1.65, '#d5d2ca')
    box(4727.5, 3.55, 294.15, 5.4, 0.45, 1.15, '#41464a')
    railing(4714.4, 293.8, 4724.2, 293.8, 0, 0.95, 6, charcoal)
    railing(4730.8, 293.8, 4740.6, 293.8, 0, 0.95, 6, charcoal)
    for (const x of [4720, 4731]) condenser(x, 307.5, 8.8, 1.5)

    // 4) SE strip: 6 S Main St (Pho House / Courtyard) & 10 S Main St (Simons Nightclub).
    block(4742.0, 314.2, 4775.2, 323.0, 0, 3.8, '#dfd9cc', 14, 1, 3.6, darkRoof)
    block(4742.0, 314.2, 4775.2, 323.0, 3.8, 8.4, '#dfd9cc', 12, 1, 4.2, darkRoof, [0.28, '#cfcabf'])
    awning(4775.22, 314.4, 4775.22, 322.8, 3.95, 3.05, 1.3, 0, '#2e3338', 0.22)
    for (const x of [4754, 4760, 4766]) condenser(x, 318.2, 8.4, 1.4)

    // 10 S Main St (Simons): 1-story + sign parapet, brown pilasters, projecting curved bay, rooftop railing.
    const brown = '#7b5842'
    block(4742.0, 323.0, 4775.2, 331.8, 0, 3.8, '#e1ded6', 14, 1, 3.6, greyRoof)
    block(4742.0, 323.0, 4775.2, 331.8, 3.8, 6.2, '#e1ded6', 0, 1, 4, greyRoof, [0.24, '#d3d0c7'])
    roofQuad(4756.5, 324.2, 4774.8, 331.5, 6.24, '#dfe0db', 9)
    for (const z of [323.5, 331.2]) box(4775.28, 3.15, z, 0.56, 6.3, 0.85, brown)
    box(4775.26, 3.72, 327.4, 0.42, 0.58, 8.5, brown)
    // Projecting curved-feeling faceted center glass bay between recessed double doors.
    box(4775.48, 1.85, 327.4, 0.72, 3.1, 2.75, glassDark)
    box(4775.5, 0.28, 327.4, 0.78, 0.56, 2.9, brown)
    box(4775.5, 3.45, 327.4, 0.78, 0.24, 2.9, brown)
    railing(4775.1, 324.0, 4775.1, 330.8, 6.25, 7.35, 8, charcoal)

    // 5) SW rear commercial mass facing SW 1st St (dark tar roof on aerial; plain utility wall).
    block(4713.6, 314.2, 4742.0, 331.8, 0, 7.6, '#9c8d80', 6, 2, 4.5, darkRoof, [0.3, '#887c71'])
    for (const [x, z] of [
      [4722, 323],
      [4732, 324],
    ])
      condenser(x, z, 7.6, 1.5)
    return
  }

  if (b.id === solarBlock) {
    // 16–20 S Main St (Bosshardt Realty): long 2-story solar-array bar + restored red-brick SE corner wing.
    block(4713.6, 331.8, 4775.2, 349.7, 0, 4.2, '#d9d3c6', 14, 1, 3.8, whiteRoof)
    block(4713.6, 331.8, 4775.2, 349.7, 4.2, 8.8, '#e3dfd5', 12, 1, 4.2, whiteRoof, [0.46, '#ece9e1'])
    // S Main St storefront piers and terracotta-tan sloped awning (visible at left edge of Simons photo).
    for (let i = 0; i <= 4; i++) box(4775.28, 2.1, 332.4 + i * 4.2, 0.34, 4.2, 0.72, '#c8beb0')
    awning(4775.25, 332.2, 4775.25, 349.3, 4.15, 3.3, 1.45, 0, '#b47f6c', 0.24)
    // Massive rooftop photovoltaic array (4 east-west rows visible on the Esri aerial).
    for (const z of [334.4, 337.6, 340.8, 344.0]) {
      box(4744.4, 9.02, z, 56.4, 0.12, 2.55, silver)
      for (let i = 0; i < 14; i++) {
        const x = 4718.2 + i * 4.02
        box(x, 9.12, z, 3.65, 0.08, 2.32, '#27384d')
      }
    }
    for (let i = 0; i < 6; i++) condenser(4725.5 + i * 3.8, 347.9, 8.8, 1.35)

    // SE corner wing (20 S Main St — Bosshardt restored historic red-brown brick).
    block(4753.9, 349.7, 4775.2, 358.9, 0, 4.1, '#a35542', 14, 1, 3.4, whiteRoof)
    block(4753.9, 349.7, 4775.2, 358.9, 4.1, 8.6, '#a35542', 2, 1, 3.4, whiteRoof, [0.38, '#534d49'])
    box(4775.28, 4.18, 354.3, 0.32, 0.26, 9.3, charcoal)
    box(4764.55, 4.18, 358.96, 21.4, 0.26, 0.32, charcoal)
    return
  }

  if (b.id === theBull) {
    // The Bull (18 SW 1st Ave): 1-story historic brick pub facing the SW 1st Ave Streatery.
    block(4713.7, 351.4, 4739.0, 366.9, 0, 4.8, '#9e523f', 6, 1, 4, whiteRoof, [0.38, '#dfd8c9'])
    // Full-width glazed storefront along SW 1st Ave with dark framing and low brick kickplate.
    wall(4714.8, 366.95, 4737.9, 366.95, 0.65, 3.7, '#d8d0c2', 14, 5, 1)
    box(4726.35, 0.35, 366.98, 23.4, 0.7, 0.22, '#7d3f31')
    box(4726.35, 3.85, 367.45, 23.6, 0.22, 1.1, charcoal)
    for (const [x, z] of [
      [4720.5, 359.5],
      [4733.2, 355.2],
    ])
      condenser(x, z, 4.8, 1.3)
    return
  }

  if (b.id === southBlock) {
    // Historic storefront block between SW 1st Ave and County Annex (104–112 S Main St).
    // 1) NW wing facing SW 1st Ave & SW 1st St (bright white flat roof on aerial, ~6.0m high).
    block(4714.3, 394.9, 4745.0, 412.2, 0, 6.0, '#b77c61', 14, 1, 4.2, whiteRoof, [0.35, '#e8e4da'])
    box(4729.65, 4.1, 394.82, 30.8, 0.28, 0.3, '#dfd7c8')

    // 2) NE corner (104 S Main St): dark weathered red-brown brick storefront (right edge of Billiards photo).
    block(4745.0, 394.9, 4775.5, 412.2, 0, 5.9, '#6f4338', 6, 1, 3.8, greyRoof, [0.32, '#5a352c'])
    wall(4775.55, 395.8, 4775.55, 411.4, 0.55, 3.85, '#c8beb2', 14, 4, 1)
    wall(4746.0, 394.85, 4774.5, 394.85, 0.55, 3.85, '#c8beb2', 14, 6, 1)
    for (const z of [397.8, 403.5, 409.2]) awning(4775.55, z - 1.9, 4775.55, z + 1.9, 3.9, 3.15, 1.15, 0, '#2c2f33', 0.2)
    for (const [x, z] of [
      [4755, 401],
      [4764, 405],
      [4771, 399],
    ])
      condenser(x, z, 5.9, 1.35)

    // 3) Middle bay (108 S Main St — Main Street Bar & Billiards): full-depth gabled roof + white parapet facade.
    const eave = 4.9,
      ridge = 6.7
    wall(4714.3, 412.2, 4775.5, 412.2, 0, eave, '#a89f92', 6, 12, 1)
    wall(4775.5, 427.8, 4714.3, 427.8, 0, eave, '#a89f92', 6, 12, 1)
    wall(4714.3, 427.8, 4714.3, 412.2, 0, eave, '#9c8f82', 6, 4, 1)
    gableEW(4714.3, 412.2, 4775.5, 427.8, eave, ridge, '#6b6c63', '#9b998d', '#a89f92', 10)
    // West clerestory/skylight strip visible along the south roof slope on the aerial.
    box(4732, 6.25, 421.8, 28, 0.24, 1.35, '#c7cdd0')
    // Iconic S Main St parapet front (verified from Main Street Bar & Billiards photo).
    box(4775.38, 3.2, 420.0, 0.42, 6.4, 15.6, '#eae6df')
    box(4775.46, 6.46, 420.0, 0.56, 0.26, 15.8, '#9c4237')
    box(4775.44, 0.45, 420.0, 0.48, 0.9, 15.7, '#7a2b25')
    // Recessed central double entry and two flanking dark-green-framed plate glass storefront windows.
    box(4775.42, 1.95, 420.0, 0.46, 3.1, 3.2, '#202629')
    for (const z of [415.4, 424.6]) {
      box(4775.48, 2.05, z, 0.2, 2.45, 4.4, '#1f4535')
      wall(4775.6, z - 2.0, 4775.6, z + 2.0, 0.95, 3.15, glassDark, 5, 2, 1)
    }
    awning(4775.58, 412.3, 4775.58, 427.7, 4.05, 3.12, 1.55, 0, '#b86352', 0.26)

    // 4) SE bay (110–112 S Main St — "the Cove" tan arched stucco + dark bay next to County Annex).
    block(4747.5, 427.8, 4775.5, 435.0, 0, 5.7, '#b8b09c', 6, 1, 3.6, whiteRoof, [0.3, '#cfcabf'])
    // Recessed arched panel and doorway on 110 S Main St (left edge of Billiards photo).
    box(4775.52, 4.15, 431.4, 0.24, 1.9, 3.6, '#d8d4c8')
    box(4775.54, 1.7, 431.4, 0.26, 3.2, 3.4, '#252a2e')
    for (let i = 0; i < 4; i++) condenser(4749.5 + i * 1.9, 433.6, 5.7, 1.05, 0.72)

    block(4747.5, 435.0, 4775.5, 442.4, 0, 5.4, '#434548', 14, 1, 3.6, '#b4b8b8', [0.24, '#5e6164'])
    awning(4775.52, 435.3, 4775.52, 442.1, 3.85, 3.0, 1.25, 0, '#2c2f33', 0.22)

    // 5) SW dark charcoal gabled roof warehouse bay facing SW 1st St.
    wall(4714.3, 427.8, 4747.5, 427.8, 0, 4.5, '#b8ab9a', 6, 8, 1)
    wall(4747.5, 442.4, 4714.3, 442.4, 0, 4.5, '#b8ab9a', 6, 8, 1)
    wall(4714.3, 442.4, 4714.3, 427.8, 0, 4.5, '#b8ab9a', 12, 4, 1)
    gableEW(4714.3, 427.8, 4747.5, 442.4, 4.5, 6.2, '#3d4245', '#4c5256', '#b8ab9a', 7)
    for (let i = 0; i < 4; i++) box(4722 + i * 5.8, 5.95, 436.6, 0.65, 0.35, 0.65, silver)
    return
  }

  if (b.id === countyAnnex) {
    // Alachua County Annex Building (10 SW 2nd Ave / 120 S Main St) — 3-story historic masonry + red-brick west stair tower.
    const eastStucco = '#d5cfb9',
      southStucco = '#ece5cc',
      whiteTrim = '#f1efe8',
      stairBrick = '#b55d47'
    // Main 3-story volume (x: 4752.0..4775.3, z: 442.3..456.3).
    wall(4752.0, 442.3, 4775.3, 442.3, 0, 12.2, southStucco, 12, 6, 3)
    wall(4775.3, 456.3, 4752.0, 456.3, 0, 12.2, southStucco, 0, 1, 1)
    wall(4752.0, 456.3, 4752.0, 442.3, 11.3, 12.2, southStucco, 0, 1, 1)
    wall(4775.3, 442.3, 4775.3, 456.3, 0, 12.6, eastStucco, 0, 1, 1)
    roofQuad(4752.0, 442.3, 4775.3, 456.3, 12.2, '#c5c7c4', 9)
    // Stepped side parapet along SW 2nd Ave (higher toward S Main St) and classical east cornice + pediment crest.
    box(4769.8, 12.55, 456.18, 11.1, 0.72, 0.32, southStucco)
    box(4758.2, 12.35, 456.18, 12.4, 0.32, 0.32, southStucco)
    box(4775.32, 12.45, 449.3, 0.56, 1.15, 14.3, whiteTrim)
    box(4775.44, 13.08, 449.3, 0.72, 0.24, 14.5, whiteTrim)
    // Central arched pediment crest and 4 vertical pilasters on the S Main St front.
    box(4775.36, 13.5, 449.3, 0.58, 1.05, 2.35, whiteTrim)
    box(4775.42, 14.1, 449.3, 0.54, 0.38, 1.55, whiteTrim)
    for (const z of [442.5, 448.1, 450.5, 456.1]) box(4775.34, 6.5, z, 0.36, 13.0, 0.44, '#e5e0cf')
    // Blind recessed center bay on 2nd and 3rd floors.
    for (const y of [6.6, 10.1]) box(4775.32, y, 449.3, 0.16, 2.15, 1.55, '#c6bfa9')
    // 6 tall arched-head dark windows per upper floor on S Main St (3 north + 3 south of center pier) with white hoods.
    for (const y of [6.7, 10.15]) {
      for (const z of [443.8, 445.35, 446.9, 451.7, 453.25, 454.8]) {
        wall(4775.36, z - 0.48, 4775.36, z + 0.48, y - 1.15, y + 1.15, glassDark, 5, 1, 1)
        box(4775.4, y + 1.24, z, 0.24, 0.22, 1.18, whiteTrim)
        box(4775.4, y - 1.22, z, 0.22, 0.14, 1.12, whiteTrim)
      }
    }
    // 6-bay ground-floor arched arcade and cantilevered dark-brown metal canopy along S Main St.
    for (const z of [443.8, 445.35, 446.9, 451.7, 453.25, 454.8]) {
      wall(4775.36, z - 0.52, 4775.36, z + 0.52, 0.45, 3.65, glassDark, 5, 1, 1)
      box(4775.4, 3.78, z, 0.22, 0.26, 1.22, '#e8e2cf')
    }
    box(4776.1, 4.35, 449.3, 1.75, 0.22, 14.3, '#5c4338')
    railing(4776.0, 449.5, 4776.0, 455.8, 0, 0.95, 5, charcoal)
    // South elevation (SW 2nd Ave): 3 stories of tall narrow dark windows.
    for (const y of [2.1, 6.3, 10.0]) {
      for (const x of [4754.2, 4757.2, 4759.6, 4762.5, 4765.8, 4771.2]) {
        wall(x - 0.42, 456.35, x + 0.42, 456.35, y - 1.05, y + 1.05, glassDark, 5, 1, 1)
        box(x, y - 1.12, 456.38, 0.96, 0.12, 0.16, whiteTrim)
      }
    }
    // West red-brick open-arched exterior stair tower (x: 4747.2..4752.0, left side of Annex photo).
    block(4747.2, 442.3, 4752.0, 456.3, 0, 11.4, stairBrick, 6, 3, 4, '#c4beb2', [0.28, whiteTrim])
    for (const y of [2.1, 6.0, 9.6]) box(4750.2, y, 456.32, 2.2, 2.6, 0.34, '#5f3126')
    // Rooftop skylight hatch and west mechanical cluster visible on aerial.
    box(4767.4, 12.42, 449.3, 1.6, 0.42, 1.6, '#5c666d')
    for (const [x, z] of [
      [4755.5, 446.5],
      [4755.5, 451.5],
      [4759.0, 448.5],
      [4759.0, 453.0],
    ])
      condenser(x, z, 12.2, 1.5, 0.9)
    return
  }

  if (b.id === looseys) {
    // Loosey's Downtown Gainesville (120 SW 1st Ave): 1-story dark red-brown brick pub + steep black canvas awning.
    const darkBrick = '#6e3b31'
    block(4641.2, 349.85, 4659.2, 368.0, 0, 5.0, darkBrick, 6, 1, 3.6, whiteRoof, [0.38, '#5a2f26'])
    // Dark-mullioned storefront glazing above brick piers facing SW 1st Ave.
    wall(4642.2, 368.05, 4658.2, 368.05, 0.9, 3.35, '#8f5a4a', 14, 4, 1)
    box(4650.2, 0.45, 368.08, 17.6, 0.9, 0.24, darkBrick)
    for (const x of [4642.0, 4647.5, 4653.0, 4658.4]) box(x, 2.1, 368.08, 0.65, 3.4, 0.28, darkBrick)
    // Steep full-width black canvas awning and dark red-brown sidewalk patio railing.
    awning(4641.4, 368.04, 4659.0, 368.04, 4.1, 2.85, 0, 1.75, '#262a2e', 0.24)
    railing(4642.0, 369.5, 4658.4, 369.5, 0, 1.0, 8, '#6e2e2a')
    condenser(4649.8, 355.0, 5.0, 1.35)
    return
  }

  if (b.id === looseysWing) {
    // Attached L-shaped commercial wing wrapping Loosey's (120 SW 1st Ave north & east bays).
    // North bay (weathered cream-tan flat roof on aerial, ~5.8m).
    block(4641.1, 330.4, 4659.2, 349.8, 0, 5.8, '#884b3c', 6, 1, 4.2, '#ddd8ca', [0.32, '#c8c0b2'])
    condenser(4649.0, 338.5, 5.8, 1.6)
    // East strip running from z=330.4 to SW 1st Ave (bright white flat roof on aerial, ~5.2m).
    block(4659.25, 330.4, 4671.3, 367.9, 0, 5.2, '#d9d0be', 6, 1, 4.5, whiteRoof, [0.34, '#e8e4da'])
    wall(4660.0, 367.95, 4670.5, 367.95, 0.55, 3.6, '#d9d0be', 14, 3, 1)
    awning(4660.0, 367.94, 4670.5, 367.94, 3.85, 3.05, 0, 1.25, '#3b4248', 0.2)
    for (const z of [343.0, 346.8]) condenser(4665.2, z, 5.2, 1.4)
  }
}
