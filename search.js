const words = (s) =>
  String(s)
    .toLowerCase()
    .match(/[a-z0-9]+/g) || []
const compact = (s) => words(s).join('')
const aliases = {
  1: ['odome', 'oconnell'],
  1869: ['lib west', 'club west'],
  66: ['century'],
  677: ['reitz'],
  84: ['rec', 'student rec'],
  1733: ['dsit'],
}
function oneEdit(a, b) {
  if (a.length < 4 || Math.abs(a.length - b.length) > 1) return false
  let i = 0
  while (i < a.length && a[i] === b[i]) i++
  return a.slice(i + Number(a.length >= b.length)) === b.slice(i + Number(b.length >= a.length))
}
export function placeSearch(places, title, key) {
  const index = places
    .filter((b) => b.n || b.title || b.ufn)
    .map((b) => {
      const fields = [
        title(b),
        b.n,
        b.ufn,
        b.guideName,
        b.an,
        b.old,
        ...(aliases[b.id] || []),
        ...(b.uf === '0157' ? ['swamp', 'the swamp', 'florida field'] : []),
      ].filter(Boolean)
      const details = [b.ab, b.uf, b.st, b.address, b.category, b.host].filter(Boolean)
      const names = fields.map(compact),
        extra = details.map(compact)
      return {
        b,
        names,
        extra,
        tokens: [...new Set([...fields, ...details].flatMap(words))],
        priority: b.symbol ? 0 : b.layer ? 4 : b.guideName ? 1 : b.ab ? 2 : 3,
      }
    })
  return (input) => {
    const parts = words(input),
      query = parts.join('')
    if (!query) return []
    const best = new Map()
    function collect(fuzzy) {
      for (const { b, names, extra, tokens, priority } of index) {
        let rank
        if ([b.ab, b.uf].some((v) => v && compact(v) === query)) rank = 0
        else if (names.includes(query)) rank = 1
        else if (names.some((v) => v.startsWith(query))) rank = 2
        else if (names.some((v) => v.includes(query))) rank = 3
        else if (parts.every((w) => tokens.some((t) => t.startsWith(w) || (fuzzy && oneEdit(w, t)))))
          rank = 4
        else if (extra.some((v) => v.includes(query))) rank = 5
        else continue
        const id = b.uf ? 'uf' + b.uf : key(b),
          score = rank * 10 + priority
        if (score < (best.get(id)?.score ?? Infinity)) best.set(id, { b, score })
      }
    }
    collect(false)
    if (!best.size) collect(true)
    return [...best.values()].sort((a, b) => a.score - b.score).map((r) => r.b)
  }
}
