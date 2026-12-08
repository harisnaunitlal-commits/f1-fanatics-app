// Official tie-break rule of the leagues (approved December 2026). Used by the rankings, the emails and — in a copy
// at scripts/tiebreak.mjs — by the flyers. Keep both in step.
//
//  F1 Play, Fantasy and Predict, members level on points:
//    1. the best single-GP score in that league;
//    2. then the 2nd best, the 3rd best, and so on;
//    3. if every score is equal, they share the place.
//  Triatlo (level on score): whoever is ahead in more of the three leagues; if still level, they share the place.

export type GpScoreRow = { member_email: string; gp_id: number; pontos_gp?: number | null; pontos_acum?: number | null }

// Every member's GP scores in one league, best first. `gpOrder` = GP ids in calendar order.
// Old imports only stored the accumulated total: the GP score is then the difference to the previous one.
export function bestScores(rows: GpScoreRow[], gpOrder: number[]): Map<string, number[]> {
  const idx = new Map(gpOrder.map((id, i) => [id, i]))
  const byMember = new Map<string, GpScoreRow[]>()
  for (const r of rows) {
    if (!idx.has(r.gp_id)) continue
    const list = byMember.get(r.member_email)
    if (list) list.push(r)
    else byMember.set(r.member_email, [r])
  }
  const out = new Map<string, number[]>()
  byMember.forEach((list, email) => {
    list.sort((a, b) => idx.get(a.gp_id)! - idx.get(b.gp_id)!)
    let prevAcum = 0
    const scores = list.map(r => {
      const gp = r.pontos_gp ?? (r.pontos_acum != null ? r.pontos_acum - prevAcum : 0)
      if (r.pontos_acum != null) prevAcum = r.pontos_acum
      return gp
    })
    out.set(email, scores.sort((a, b) => b - a))
  })
  return out
}

// < 0 when a is ahead of b
export function countback(a: number[] = [], b: number[] = []): number {
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const d = (b[i] ?? 0) - (a[i] ?? 0)
    if (d !== 0) return d
  }
  return 0
}

// Sorts a league and gives each row its place (1, 2, 2, 4 when two share the 2nd). The name only orders the display of a full tie.
export function rankLeague<T>(items: T[], points: (t: T) => number, scores: (t: T) => number[] | undefined, name: (t: T) => string): (T & { pos: number })[] {
  const compare = (a: T, b: T) => points(b) - points(a) || countback(scores(a), scores(b))
  const sorted = [...items].sort((a, b) => compare(a, b) || name(a).localeCompare(name(b)))
  let pos = 0
  return sorted.map((t, i) => {
    if (i === 0 || compare(sorted[i - 1], t) !== 0) pos = i + 1
    return { ...t, pos }
  })
}

// Triatlo: level on score → who is ahead of the others (with the same score) in more leagues.
export function rankTriatlo<T>(items: T[], score: (t: T) => number, legs: (t: T) => number[], name: (t: T) => string): (T & { pos: number })[] {
  const wins = new Map<T, number>()
  for (const a of items) {
    let n = 0
    for (const b of items) {
      if (a === b || score(a) !== score(b)) continue
      const other = legs(b)
      legs(a).forEach((v, i) => { if (v > (other[i] ?? 0)) n++ })
    }
    wins.set(a, n)
  }
  const compare = (a: T, b: T) => score(b) - score(a) || wins.get(b)! - wins.get(a)!
  const sorted = [...items].sort((a, b) => compare(a, b) || name(a).localeCompare(name(b)))
  let pos = 0
  return sorted.map((t, i) => {
    if (i === 0 || compare(sorted[i - 1], t) !== 0) pos = i + 1
    return { ...t, pos }
  })
}

// The three leagues' GP-by-GP scores, for server code that only has season totals at hand (emails).
export async function loadBestScores(db: any): Promise<{ play: Map<string, number[]>; fantasy: Map<string, number[]>; predict: Map<string, number[]> }> {
  const { data: gps } = await db.from('gp_calendar').select('id, round').eq('status', 'scored').order('round')
  const order: number[] = (gps ?? []).map((g: any) => g.id)
  const [{ data: play }, { data: fantasy }, { data: predict }] = await Promise.all([
    db.from('scores_play').select('member_email, gp_id, total').in('gp_id', order),
    db.from('scores_fantasy').select('member_email, gp_id, pontos_gp, pontos_acum').in('gp_id', order),
    db.from('scores_predict').select('member_email, gp_id, pontos_gp, pontos_acum').in('gp_id', order),
  ])
  return {
    play: bestScores((play ?? []).map((r: any) => ({ member_email: r.member_email, gp_id: r.gp_id, pontos_gp: r.total ?? 0 })), order),
    fantasy: bestScores(fantasy ?? [], order),
    predict: bestScores(predict ?? [], order),
  }
}
