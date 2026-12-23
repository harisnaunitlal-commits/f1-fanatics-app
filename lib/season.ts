// Season data for the home page: the final 2026 championship tables (from OpenF1) and the dates of the next
// season's first events (edit NEXT_SEASON when the FIA / F1 confirm or change them).

export const STANDINGS_SEASON = 2026

export type DriverStanding = { pos: number; code: string; name: string; team: string; colour: string; points: number }
export type TeamStanding = { pos: number; name: string; colour: string; points: number }
export type Standings = { year: number; drivers: DriverStanding[]; teams: TeamStanding[] }

import { of1 } from '@/lib/telemetry/openf1'

// The shared OpenF1 client: token, spacing between calls, retries and a copy kept in memory (the final standings never change)
const get = <T,>(endpoint: string, ...filters: [string, string | number][]): Promise<T[]> =>
  of1<T>(endpoint, filters.map(([k, v]) => [k, '', v] as [string, '', string | number]), 3600)

// Standings after the last race of the season (null if OpenF1 does not answer: the home page then hides the tables).
export async function getSeasonStandings(year = STANDINGS_SEASON): Promise<Standings | null> {
  try {
    const sessions = await get<{ session_key: number; date_start: string }>('sessions', ['year', year], ['session_name', 'Race'])
    const last = sessions.filter(s => Date.parse(s.date_start) <= Date.now()).sort((a, b) => Date.parse(a.date_start) - Date.parse(b.date_start)).pop()
    if (!last) return null
    const [cd, ct, drvLast] = await Promise.all([
      get<{ driver_number: number; position_current: number; points_current: number }>('championship_drivers', ['session_key', last.session_key]),
      get<{ team_name: string; position_current: number; points_current: number }>('championship_teams', ['session_key', last.session_key]),
      get<{ driver_number: number; name_acronym: string; first_name: string; last_name: string; team_name: string; team_colour: string | null }>('drivers', ['session_key', last.session_key]),
    ])
    if (!cd.length || !ct.length) return null
    // drivers who left during the season (e.g. replaced) are not in the last race: look for them in the earlier ones
    type Drv = (typeof drvLast)[number]
    const drv: Drv[] = [...drvLast]
    const have = new Set(drv.map(d => d.driver_number))
    const earlier = sessions.filter(s => s.session_key !== last.session_key && Date.parse(s.date_start) <= Date.parse(last.date_start)).sort((a, b) => Date.parse(b.date_start) - Date.parse(a.date_start))
    for (const s of earlier) {
      if (cd.every(r => have.has(r.driver_number))) break
      const list = await get<Drv>('drivers', ['session_key', s.session_key])
      for (const d of list) if (!have.has(d.driver_number)) { have.add(d.driver_number); drv.push(d) }
    }
    const byNum = new Map(drv.map(d => [d.driver_number, d]))
    const teamColour = new Map<string, string>()
    drv.forEach(d => { if (d.team_name && d.team_colour) teamColour.set(d.team_name, '#' + d.team_colour) })
    const hex = (c?: string | null) => (c ? '#' + c : '#6b7280')
    return {
      year,
      drivers: cd.map(r => {
        const d = byNum.get(r.driver_number)
        return { pos: r.position_current, code: d?.name_acronym ?? String(r.driver_number), name: d ? `${d.first_name} ${d.last_name}` : `#${r.driver_number}`, team: d?.team_name ?? '', colour: hex(d?.team_colour), points: r.points_current }
      }).sort((a, b) => a.pos - b.pos),
      teams: ct.map(r => ({ pos: r.position_current, name: r.team_name, colour: teamColour.get(r.team_name) ?? '#6b7280', points: r.points_current })).sort((a, b) => a.pos - b.pos),
    }
  } catch (e) {
    console.error('getSeasonStandings', e)
    return null
  }
}

// Dates of the next season's first events (UTC). Sources: formula1.com 2027 calendar, FIA start times, Autosport.
//  - Pre-season testing: Bahrain International Circuit, 24–27 Feb 2027. The daily start time is not published yet: 10:00
//    Bahrain time (07:00 UTC) is the usual one — adjust when it is confirmed.
//  - First Grand Prix: Bahrain, 12–14 Mar 2027 (Sprint weekend). Race lights-out Sunday 14 Mar, 18:00 Bahrain time = 15:00 UTC.
//  The calendar was still provisional in the Middle East in Dec 2026: re-check before the dates.
export const NEXT_SEASON = {
  year: 2027,
  testingStartIso: '2027-02-24T07:00:00Z',
  firstGpStartIso: '2027-03-14T15:00:00Z',
}
