import type { Standings } from '@/lib/season'
import { makeT, type Lang } from '@/lib/i18n'

// Final championship tables of the season. Only the champion of each table is highlighted.
export default function SeasonStandings({ data, lang }: { data: Standings; lang: Lang }) {
  const t = makeT(lang)
  const card = 'rounded-2xl border border-gray-800 bg-gradient-to-b from-gray-900/80 to-f1dark p-4 sm:p-5'

  const row = (key: string, pos: number, colour: string, main: string, sub: string | null, points: number) => {
    const champ = pos === 1
    return (
      <div key={key} className={champ
        ? 'flex items-center gap-3 rounded-xl border border-yellow-400/70 bg-gradient-to-r from-yellow-400/25 via-yellow-400/10 to-transparent px-3 py-3 mb-1.5 shadow-[0_0_28px_rgba(250,204,21,0.18)]'
        : 'flex items-center gap-3 px-3 py-1.5 border-b border-gray-800/60 last:border-0'}>
        <span className={champ ? 'text-2xl w-7 text-center leading-none' : 'w-7 text-center text-sm tabular-nums text-gray-500'}>{champ ? '👑' : pos}</span>
        <span className="w-1 self-stretch rounded-sm shrink-0" style={{ background: colour }} />
        <div className="flex-1 min-w-0">
          <div className={champ ? 'font-black text-lg sm:text-xl text-yellow-300 truncate' : 'font-semibold text-sm text-gray-100 truncate'}>{main}</div>
          {champ
            ? <div className="text-[10px] font-black tracking-widest text-yellow-500">{t('st.champion', { y: data.year })}{sub ? <span className="text-gray-400 font-medium tracking-normal"> · {sub}</span> : null}</div>
            : sub ? <div className="text-[11px] text-gray-500 truncate">{sub}</div> : null}
        </div>
        <span className={champ ? 'font-black text-2xl sm:text-3xl tabular-nums text-yellow-300' : 'font-bold text-sm tabular-nums text-gray-200'}>{points}</span>
      </div>
    )
  }

  return (
    <div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className={card}>
          <div className="mb-3">
            <h2 className="font-black text-lg">🏎️ {t('st.drivers', { y: data.year })}</h2>
            <span className="text-[10px] uppercase tracking-widest text-gray-500">{t('st.final')}</span>
          </div>
          {data.drivers.map(d => row(d.code, d.pos, d.colour, d.name, d.team || null, d.points))}
        </div>
        <div className={card + ' self-start'}>
          <div className="mb-3">
            <h2 className="font-black text-lg">🛠️ {t('st.teams', { y: data.year })}</h2>
            <span className="text-[10px] uppercase tracking-widest text-gray-500">{t('st.final')}</span>
          </div>
          {data.teams.map(tm => row(tm.name, tm.pos, tm.colour, tm.name, null, tm.points))}
        </div>
      </div>
      <p className="text-[10px] text-gray-600 text-center mt-2">{t('st.source')}</p>
    </div>
  )
}
