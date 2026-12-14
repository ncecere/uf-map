// SE 1st St and SE 2nd Place. Compare the OSM rings with the county use and
// story records, downtown aerial and February 2026 street-level views.
// Heights in metres are estimates. The fifth floor at Union is under the roof.
const fronts = {
  395183330: ['Union Street Station', 5, 15.3, '#b97a5b', '#8d8c84'],
  395183332: ['Hyatt Place Gainesville Downtown', 6, 22, '#e4ddce', '#efefeb'],
  395183328: ['Sun Center East', 2, 8.8, '#a85b42', '#deded7'],
  395183327: [null, 1, 6, '#a75940', '#efede7'],
  395183323: ['Sun Center West', 2, 8.6, '#b28660', '#dfdcd3'],
  395183325: ['The Egyptian Cafe', 1, 4.5, '#eee7d9', '#e8e9e3'],
  395183324: ['Boca Fiesta', 1, 4.3, '#bb885f', '#777269'],
  388813369: ['SE 2nd Avenue Parking Garage', 4, 10.6, '#ae664b', '#969694'],
}
export function theatreBlock(city, area) {
  for (const b of city.buildings) {
    const spec = fronts[b.id]
    if (spec) {
      const [name, lv, h, wall, roof] = spec
      Object.assign(b, { form: 'theatreBlock', lv, h, wall, roof, rs: 'flat' })
      if (name) b.n = name
    }
    if (b.id === 395183326)
      Object.assign(b, { form: 'shop', rs: 'gabled', h: 4.2, wall: '#ebdfcc', roof: '#959997' })
    if (b.id === 388814457) Object.assign(b, { form: 'city', lv: 1, h: 5.4, roof: '#f3f3eb' })
    if (b.id === 388814478 || [1010362432, 1010362433, 1010362436, 1010362437].includes(b.id)) {
      const lv = b.id === 388814478 ? 2 : 3
      Object.assign(b, {
        form: 'apartments',
        lv,
        h: lv * 3.1 + 0.6,
        rs: 'hipped',
        roof: lv === 2 ? '#615b56' : '#926e59',
        wall: '#d6bc9e',
      })
    }
    if ([395183336, 395183337, 395183339, 395183340, 395183341, 395183343, 395183345].includes(b.id))
      Object.assign(b, { form: 'shop', lv: 2, h: 8.4, rs: 'flat', wall: '#b57957', roof: '#dfded2' })
    if (b.id === 395183344) Object.assign(b, { form: 'shop', lv: 1, h: 4.8, rs: 'flat' })
    if (b.id === 575281207) Object.assign(b, { lv: 3, h: 10.7, rs: 'hipped', roof: '#7f8885' })
  }
  for (const [k, p] of [
    ['brickPlaza', [4862, 540, 4914, 540, 4915, 594, 4890, 594, 4889, 607, 4880, 607, 4880, 597, 4862, 594]],
    ['brickPlaza', [4895, 474, 4904, 474, 4903, 531, 4895, 531]],
    ['brickPlaza', [4876, 476, 4886, 476, 4886, 531, 4876, 531]],
    ['paving', [4801, 541, 4860, 541, 4860, 565, 4801, 566]],
    ['parking', [4801, 569, 4835, 569, 4836, 610, 4879, 619, 4880, 656, 4841, 659, 4801, 628]],
    ['parking', [4947, 540, 4969, 541, 4969, 666, 4926, 666, 4926, 590, 4946, 587]],
    ['parking', [4979, 513, 5024, 513, 5024, 530, 4980, 530]],
    ['parking', [4978, 540, 5033, 541, 5032, 575, 4979, 574]],
    ['paving', [4920, 494, 4952, 494, 4952, 512, 4920, 512]],
    ['wood', [4960, 556, 4971, 556, 4971, 663, 4959, 663]],
    ['wood', [4907, 460, 4909, 455, 4967, 455, 4967, 463]],
    ['wood', [4837, 642, 4879, 641, 4879, 661, 4854, 658]],
    ['wood', [5248, -516, 5285, -504, 5299, -434, 5318, -396, 5304, -373, 5274, -412]],
    ['wood', [5265, -379, 5307, -366, 5325, -269, 5281, -265]],
    ['wood', [5155, -419, 5174, -407, 5183, -266, 5158, -258]],
    ['wood', [5240, -274, 5339, -277, 5347, -233, 5242, -226]],
    ['wood', [5232, -211, 5281, -201, 5285, -181, 5234, -166]],
    ['wood', [5324, -235, 5353, -220, 5358, -149, 5322, -147]],
    ['wood', [5197, -158, 5322, -170, 5345, -92, 5299, -85, 5288, -124, 5215, -106]],
  ])
    city.areas.push({ k, p: [p], a: Math.round(area(p)) })
}
