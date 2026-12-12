// IDs refer to the Gatorville geometry snapshot. Preserve original OSM names for search.
export function correct(data) {
  for (const b of data.buildings) {
    if (b.uf === '1024') Object.assign(b, { yr: '2023', address: '1889 Museum Rd' })
    if (b.uf === '0359') b.address = '2021 Stadium Rd'
    if (b.id === 319) b.opened = 'Powell Hall opened in 1998'
    if (b.ufn) b.ufn = b.ufn.replace(/^\(\d+\)\s*/, '')
    if (!/^\d{4}$/.test(b.yr) || b.id === 319) delete b.yr
  }
  for (const [i, uf, ab] of [
    [1, '1121', ''],
    [2, '0562', 'PRE'],
    [3, '0125', ''],
    [4, '1160', ''],
    [5, '0959', ''],
  ])
    Object.assign(data.stadiums[i], { uf, ab })
}
// Main roof profiles based on the aerial plan. Mixed roofs use separate wings.
export const pitched = new Set([
  44, 45, 46, 49, 82, 83, 86, 108, 109, 111, 113, 114, 115, 116, 117, 118, 119, 122, 143, 202, 203, 209,
  240, 241, 242, 243, 457, 1853, 1868,
])
