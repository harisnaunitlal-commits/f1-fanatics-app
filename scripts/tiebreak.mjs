// Copy of lib/tiebreak.ts for the flyer scripts (plain Node). Keep both in step.
// Leagues: level on points → best single GP, then 2nd best, 3rd best…; all equal → shared place.
// Triatlo: level on score → ahead in more of the three leagues.

export function bestScores(rows, gpOrder) {
  const idx = new Map(gpOrder.map((id, i) => [id, i]))
  const byMember = new Map()
  for (const r of rows) {
    if (!idx.has(r.gp_id)) continue
    if (!byMember.has(r.member_email)) byMember.set(r.member_email, [])
    byMember.get(r.member_email).push(r)
  }
  const out = new Map()
  for (const [email, list] of byMember) {
    list.sort((a, b) => idx.get(a.gp_id) - idx.get(b.gp_id))
    let prevAcum = 0
    const scores = list.map(r => {
      const gp = r.pontos_gp ?? (r.pontos_acum != null ? r.pontos_acum - prevAcum : 0)
      if (r.pontos_acum != null) prevAcum = r.pontos_acum
      return gp
    })
    out.set(email, scores.sort((a, b) => b - a))
  }
  return out
}

export function countback(a = [], b = []) {
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const d = (b[i] ?? 0) - (a[i] ?? 0)
    if (d !== 0) return d
  }
  return 0
}

function place(sorted, compare) {
  let pos = 0
  return sorted.map((t, i) => {
    if (i === 0 || compare(sorted[i - 1], t) !== 0) pos = i + 1
    return { ...t, pos }
  })
}

export function rankLeague(items, points, scores, name) {
  const compare = (a, b) => points(b) - points(a) || countback(scores(a), scores(b))
  return place([...items].sort((a, b) => compare(a, b) || name(a).localeCompare(name(b))), compare)
}

export function rankTriatlo(items, score, legs, name) {
  const wins = new Map()
  for (const a of items) {
    let n = 0
    for (const b of items) {
      if (a === b || score(a) !== score(b)) continue
      const other = legs(b)
      legs(a).forEach((v, i) => { if (v > (other[i] ?? 0)) n++ })
    }
    wins.set(a, n)
  }
  const compare = (a, b) => score(b) - score(a) || wins.get(b) - wins.get(a)
  return place([...items].sort((a, b) => compare(a, b) || name(a).localeCompare(name(b))), compare)
}
