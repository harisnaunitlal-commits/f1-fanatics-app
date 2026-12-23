export const dynamic = 'force-dynamic'

import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { isDeadlinePassed } from '@/lib/scoring'
import { MiniCountdown } from '@/components/MiniCountdown'
import { FantasyCountdown } from '@/components/FantasyCountdown'
import LocalDateTime from '@/components/LocalDateTime'
import GpWeekendSchedule from '@/components/GpWeekendSchedule'
import { getT } from '@/lib/i18n/server'
import { rankTriatlo } from '@/lib/tiebreak'
import SeasonCountdown from '@/components/SeasonCountdown'
import SeasonStandings from '@/components/SeasonStandings'
import { getSeasonStandings, NEXT_SEASON } from '@/lib/season'
import { gpName, LOCALE } from '@/lib/i18n'

export default async function HomePage() {
  const { t, lang } = await getT()
  const loc = LOCALE[lang]
  const standings = await getSeasonStandings()
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Next upcoming GP
  const { data: nextGp } = await (supabase as any)
    .from('gp_calendar')
    .select('*')
    .in('status', ['upcoming', 'active'])
    .order('round')
    .limit(1)
    .single()

  // the race is on (or just finished) in the 3.5 h after the start: used to flag the live championship
  const raceStartMs = nextGp ? new Date((nextGp as any).data_corrida).getTime() : 0
  const raceLiveNow = !!nextGp && Date.now() >= raceStartMs && Date.now() < raceStartMs + 3.5 * 3600_000

  // Last scored GP + top 3
  const { data: lastGp } = await (supabase as any)
    .from('gp_calendar')
    .select('*')
    .eq('status', 'scored')
    .order('round', { ascending: false })
    .limit(1)
    .single()

  const { data: lastRows } = lastGp
    ? await (supabase as any)
        .from('global_ranking')
        .select('member_email, global_score, play_pts, fantasy_pts, predict_pts, members(nickname, foto_url)')
        .eq('gp_id', (lastGp as any).id)
    : { data: null }
  const top3 = rankTriatlo((lastRows ?? []) as any[], r => Number(r.global_score), r => [r.play_pts, r.fantasy_pts, r.predict_pts], r => r.members?.nickname ?? r.member_email).slice(0, 3)

  // Top 3 per liga no último GP pontuado
  const [{ data: top3Play }, { data: top3Fantasy }, { data: top3Predict }] = lastGp
    ? await Promise.all([
        (supabase as any)
          .from('scores_play')
          .select('member_email, total, members(nickname, foto_url)')
          .eq('gp_id', (lastGp as any).id)
          .gt('total', 0)
          .order('total', { ascending: false })
          .limit(3),
        (supabase as any)
          .from('scores_fantasy')
          .select('member_email, pontos_gp, members(nickname, foto_url)')
          .eq('gp_id', (lastGp as any).id)
          .gt('pontos_gp', 0)
          .order('pontos_gp', { ascending: false })
          .limit(3),
        (supabase as any)
          .from('scores_predict')
          .select('member_email, pontos_gp, members(nickname, foto_url)')
          .eq('gp_id', (lastGp as any).id)
          .gt('pontos_gp', 0)
          .order('pontos_gp', { ascending: false })
          .limit(3),
      ])
    : [{ data: null }, { data: null }, { data: null }]

  // User's prediction status for next GP
  const myPrediction = user && nextGp
    ? await (supabase as any)
        .from('predictions')
        .select('gp_id')
        .eq('member_email', user.email!)
        .eq('gp_id', (nextGp as any).id)
        .single()
    : null

  const hasPredict = !!myPrediction?.data

  // All GPs calendar
  const { data: allGps } = await (supabase as any)
    .from('gp_calendar')
    .select('id, round, nome, emoji_bandeira, data_corrida, status')
    .eq('temporada', 2026)
    .order('round')

  // Convert emoji flag (🇦🇺) or text code (AU) to local flag image path
  const toFlag = (code: string) => {
    const clean = Array.from(code).map(c => {
      const cp = c.codePointAt(0) ?? 0
      // Regional Indicator letters (flag emoji) → convert to A-Z
      if (cp >= 127462 && cp <= 127487) return String.fromCharCode(cp - 127397)
      return c.toUpperCase()
    }).join('')
    return `/flags/${clean}.png`
  }

  return (
    <div className="space-y-10">

      {/* ── Brand Hero ── */}
      <div className="flex flex-col items-center text-center py-6">
        <div className="bg-white rounded-full p-1 shadow-[0_0_50px_rgba(225,6,0,0.5)] mb-4">
          <img
            src="/logos/beira-f1.png"
            alt="Beira F1 Fanatics"
            className="h-44 w-44 object-contain rounded-full"
          />
        </div>
        <h1 className="text-3xl font-black tracking-tight mt-1">Beira F1 Fanatics</h1>
        <p className="text-gray-400 text-sm mt-1">{t('home.league')}</p>
      </div>

      {/* ── Headline: the next two big dates ── */}
      <div className="grid gap-4 lg:grid-cols-2">
        <SeasonCountdown tone="gold" icon="🧪" title={t('sc.testing')} place={t('sc.testPlace')} note={t('sc.testNote')} targetIso={NEXT_SEASON.testingStartIso} />
        <SeasonCountdown tone="red" icon="🏁" title={t('sc.firstGp', { y: NEXT_SEASON.year })} place={t('sc.gpPlace')} note={t('sc.gpNote')} targetIso={NEXT_SEASON.firstGpStartIso} />
      </div>

      {/* ── Final F1 championship tables ── */}
      {standings && <SeasonStandings data={standings} lang={lang} />}

      {nextGp && (
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-f1red/20 to-f1dark border border-f1red/30 p-8">
          <div className="relative z-10">
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div>
                <p className="text-f1red font-bold text-sm uppercase tracking-widest mb-2">
                  {t('home.next')}
                </p>
                <h1 className="text-4xl font-black flex items-center gap-3">
                  <img src={toFlag((nextGp as any).emoji_bandeira)} alt={gpName(lang, (nextGp as any).nome)} className="h-12 rounded-lg shadow" />
                  <span>{t('home.gpTitle', { gp: gpName(lang, (nextGp as any).nome) })}</span>
                </h1>
                <p className="text-white font-bold text-lg mt-2">
                  {(() => {
                    const race = new Date((nextGp as any).data_corrida)
                    const fri = new Date(race)
                    fri.setDate(race.getDate() - 2)
                    const tz = 'Africa/Maputo'
                    const friDay = fri.toLocaleDateString(loc, { day: 'numeric', timeZone: tz })
                    const sunDay = race.toLocaleDateString(loc, { day: 'numeric', timeZone: tz })
                    const month = race.toLocaleDateString(loc, { month: 'long', timeZone: tz })
                    const year = race.getFullYear()
                    return t('home.dateRange', { a: friDay, b: sunDay, m: month, y: year })
                  })()}
                </p>
              </div>

              <div className="text-right shrink-0">
                {user ? (
                  isDeadlinePassed((nextGp as any).deadline_play) ? (
                    hasPredict ? (
                      <Link
                        href={`/predict/${(nextGp as any).id}`}
                        className="btn-primary inline-block text-lg px-8 py-4 opacity-90"
                      >
                        {t('home.viewMine')}
                      </Link>
                    ) : (
                      <div className="text-gray-500">{t('home.closed')}</div>
                    )
                  ) : (
                    <>
                      <Link
                        href={`/predict/${(nextGp as any).id}`}
                        className={`btn-primary inline-block text-lg px-8 py-4 ${hasPredict ? 'opacity-80' : ''}`}
                      >
                        {hasPredict ? t('home.editPlay') : t('pf.submit')}
                      </Link>
                      <MiniCountdown deadline={(nextGp as any).deadline_play} />
                    </>
                  )
                ) : (
                  <Link href="/auth/login" className="btn-primary inline-block text-lg px-8 py-4">
                    {t('home.loginPlay')}
                  </Link>
                )}
              </div>
            </div>

            {/* Fantasy & Predict deadline */}
            {(nextGp as any).deadline_fantasy && (
              <FantasyCountdown
                deadline={(nextGp as any).deadline_fantasy}
                isSprint={!!(nextGp as any).is_sprint}
              />
            )}

            {/* Weekend schedule */}
            <GpWeekendSchedule
              fp1Start={(nextGp as any).fp1_start ?? null}
              fp2Start={(nextGp as any).fp2_start ?? null}
              fp3Start={(nextGp as any).fp3_start ?? null}
              qualifyingStart={(nextGp as any).qualifying_start ?? null}
              raceStart={(nextGp as any).data_corrida ?? null}
              isSprint={!!(nextGp as any).is_sprint}
              deadlineFantasy={(nextGp as any).deadline_fantasy ?? null}
              startingGridImage={(nextGp as any).starting_grid_image ?? null}
            />
          </div>
        </div>
      )}

      <Link href="/campeonato" className="group flex items-center gap-4 rounded-2xl border border-f1red/40 bg-gradient-to-r from-f1red/20 via-gray-900 to-gray-900 px-5 py-4 hover:border-f1red transition-colors">
        <span className="text-3xl">📈</span>
        <span className="flex-1 min-w-0">
          <span className="flex items-center gap-2">
            <span className="font-black text-lg">{t('home.champ')}</span>
            {raceLiveNow && <span className="text-[10px] font-black bg-red-600 text-white rounded-full px-2 py-0.5 animate-pulse">{t('home.liveBadge')}</span>}
          </span>
          <span className="block text-sm text-gray-400">{t('home.champSub')}</span>
        </span>
        <span className="text-f1red font-bold group-hover:translate-x-1 transition-transform">→</span>
      </Link>

      {top3 && top3.length > 0 && lastGp && (
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-b from-gray-900 to-f1dark border border-gray-800 p-6 pb-0">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-widest font-bold">{t('home.globalRanking')}</p>
              <h2 className="text-xl font-black">
                {t('home.podium')}<img src={toFlag((lastGp as any).emoji_bandeira)} alt="" className="inline h-4 rounded align-middle" /> {gpName(lang, (lastGp as any).nome)}
              </h2>
            </div>
            <Link href="/ranking" className="text-f1red text-sm hover:underline font-medium">
              {t('home.seeFull')}
            </Link>
          </div>

          {/* Podium: 2nd | 1st | 3rd */}
          <div className="flex items-end justify-center gap-2">
            {[1, 0, 2].map((i) => {
              const r = (top3 as any[])[i]
              if (!r) return null
              const member = r.members as { nickname: string; foto_url: string | null } | null
              const name = member?.nickname ?? '?'
              const initial = name.charAt(0).toUpperCase()
              const isFirst = i === 0

              const cfg = i === 0 ? {
                pos: 1,
                avatarCls: 'w-28 h-28',
                avatarInitCls: 'text-4xl',
                ring: 'ring-4 ring-yellow-400 shadow-[0_0_30px_rgba(250,204,21,0.5)]',
                nameCls: 'text-white text-lg font-black',
                scoreCls: 'text-yellow-400 text-5xl font-black',
                blockH: 'h-28',
                blockBg: 'bg-gradient-to-t from-yellow-600 to-yellow-400',
                blockLabel: 'text-yellow-900',
                cardMt: 'mb-0',
                width: 'flex-[1.4]',
              } : i === 1 ? {
                pos: 2,
                avatarCls: 'w-20 h-20',
                avatarInitCls: 'text-2xl',
                ring: 'ring-2 ring-gray-400 shadow-[0_0_16px_rgba(156,163,175,0.3)]',
                nameCls: 'text-gray-200 text-sm font-bold',
                scoreCls: 'text-gray-300 text-3xl font-black',
                blockH: 'h-20',
                blockBg: 'bg-gradient-to-t from-gray-500 to-gray-400',
                blockLabel: 'text-gray-800',
                cardMt: 'mb-0',
                width: 'flex-1',
              } : {
                pos: 3,
                avatarCls: 'w-16 h-16',
                avatarInitCls: 'text-xl',
                ring: 'ring-2 ring-amber-600 shadow-[0_0_12px_rgba(180,83,9,0.3)]',
                nameCls: 'text-gray-300 text-sm font-bold',
                scoreCls: 'text-amber-500 text-3xl font-black',
                blockH: 'h-14',
                blockBg: 'bg-gradient-to-t from-amber-800 to-amber-600',
                blockLabel: 'text-amber-200',
                cardMt: 'mb-0',
                width: 'flex-1',
              }

              return (
                <Link
                  key={r.member_email}
                  href={`/players/${encodeURIComponent(name)}`}
                  className={`${cfg.width} flex flex-col items-center hover:scale-105 transition-transform duration-200`}
                >
                  {/* Avatar + info */}
                  <div className="text-center mb-3 px-2">
                    {member?.foto_url ? (
                      <img
                        src={member.foto_url}
                        alt={name}
                        className={`${cfg.avatarCls} rounded-full object-cover mx-auto mb-2 ${cfg.ring}`}
                      />
                    ) : (
                      <div className={`${cfg.avatarCls} rounded-full bg-f1red/20 text-f1red flex items-center justify-center font-black mx-auto mb-2 ${cfg.ring} ${cfg.avatarInitCls}`}>
                        {initial}
                      </div>
                    )}
                    <div className={`${cfg.nameCls} truncate max-w-full`}>{name}</div>
                    <div className={cfg.scoreCls}>{r.global_score?.toFixed(1)}</div>
                  </div>

                  {/* Podium block */}
                  <div className={`w-full ${cfg.blockH} ${cfg.blockBg} rounded-t-xl flex items-center justify-center`}>
                    <span className={`text-2xl font-black ${cfg.blockLabel}`}>{cfg.pos}</span>
                  </div>
                </Link>
              )
            })}
          </div>
        </div>
      )}

      {/* ── Pódio do Último GP por Liga ── */}
      {lastGp && (top3Play?.length > 0 || top3Fantasy?.length > 0 || top3Predict?.length > 0) && (() => {
        const MEDALS = ['🥇', '🥈', '🥉']
        const leagues = [
          {
            key: 'play',
            label: 'F1 Play',
            icon: '🎮',
            labelCls: 'text-blue-300',
            headerBg: 'bg-blue-500/10 border-blue-500/20',
            scoreCls: 'text-blue-300',
            avatarCls: 'bg-blue-900/40 text-blue-300',
            data: top3Play as any[] | null,
            pts: (r: any) => r.total,
            link: '/ranking/play',
          },
          {
            key: 'fantasy',
            label: 'Fantasy',
            icon: '💰',
            labelCls: 'text-green-300',
            headerBg: 'bg-green-500/10 border-green-500/20',
            scoreCls: 'text-green-300',
            avatarCls: 'bg-green-900/40 text-green-300',
            data: top3Fantasy as any[] | null,
            pts: (r: any) => r.pontos_gp,
            link: '/ranking/fantasy',
          },
          {
            key: 'predict',
            label: 'Predict',
            icon: '🎯',
            labelCls: 'text-purple-300',
            headerBg: 'bg-purple-500/10 border-purple-500/20',
            scoreCls: 'text-purple-300',
            avatarCls: 'bg-purple-900/40 text-purple-300',
            data: top3Predict as any[] | null,
            pts: (r: any) => r.pontos_gp,
            link: '/ranking/predict',
          },
        ]
        return (
          <div className="rounded-2xl bg-gradient-to-b from-gray-900/80 to-f1dark border border-gray-800 p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-widest font-bold">{t('home.highlight')}</p>
                <h2 className="text-lg font-black flex items-center gap-2">
                  <img src={toFlag((lastGp as any).emoji_bandeira)} alt="" className="h-5 rounded" />
                  {t('home.podiumByLeague')}{gpName(lang, (lastGp as any).nome)}
                </h2>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {leagues.map(({ key, label, icon, labelCls, headerBg, scoreCls, avatarCls, data, pts, link }) => (
                <div key={key}>
                  <div className={`flex items-center gap-1.5 border rounded-lg px-2.5 py-1.5 mb-2.5 ${headerBg}`}>
                    <span className="text-sm">{icon}</span>
                    <span className={`text-xs font-bold ${labelCls}`}>{label}</span>
                  </div>
                  <div className="space-y-1.5">
                    {data?.map((r, i) => {
                      const member = r.members as { nickname: string; foto_url: string | null } | null
                      const name = member?.nickname ?? '?'
                      return (
                        <Link
                          key={r.member_email}
                          href={`/players/${encodeURIComponent(name)}`}
                          className="flex items-center gap-1.5 bg-black/20 hover:bg-white/5 rounded-lg px-2 py-1.5 transition-colors"
                        >
                          <span className="text-xs w-4 text-center shrink-0">{MEDALS[i]}</span>
                          {member?.foto_url ? (
                            <img src={member.foto_url} alt={name} className="w-6 h-6 rounded-full object-cover shrink-0" />
                          ) : (
                            <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 ${avatarCls}`}>
                              {name.charAt(0).toUpperCase()}
                            </div>
                          )}
                          <span className="text-xs text-gray-200 font-medium flex-1 truncate min-w-0">{name}</span>
                          <span className={`text-xs font-black tabular-nums shrink-0 ${scoreCls}`}>{pts(r)}</span>
                        </Link>
                      )
                    })}
                    {(!data || data.length === 0) && (
                      <p className="text-xs text-gray-600 text-center py-3">—</p>
                    )}
                  </div>
                  <Link href={link} className="block text-center text-[10px] text-gray-600 hover:text-gray-400 mt-2 font-medium transition-colors">
                    {t('home.seeRanking')}
                  </Link>
                </div>
              ))}
            </div>
          </div>
        )
      })()}

      <div>
        <h2 className="text-xl font-bold mb-4">{t('home.calendar')}</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
          {(allGps as any[])?.map(gp => {
            const raceDate = new Date(gp.data_corrida)
            const friDate = new Date(raceDate)
            friDate.setDate(raceDate.getDate() - 2)

            const startDay = friDate.getDate()
            const endDay = raceDate.getDate()
            const startMonth = friDate.toLocaleDateString(loc, { month: 'short', timeZone: 'Africa/Maputo' })
            const endMonth = raceDate.toLocaleDateString(loc, { month: 'short', timeZone: 'Africa/Maputo' })
            const dateRange = friDate.getMonth() === raceDate.getMonth()
              ? `${startDay}–${endDay} ${endMonth.charAt(0).toUpperCase() + endMonth.slice(1, 3)}`
              : `${startDay} ${startMonth.slice(0,3)} – ${endDay} ${endMonth.slice(0,3)}`

            const isScored  = gp.status === 'scored'
            const isActive  = gp.status === 'active'
            const isUpcoming = gp.status === 'upcoming'

            return (
              <Link
                href={`/gp/${gp.id}`}
                key={gp.id}
                className={`relative rounded-xl border overflow-hidden transition-transform hover:scale-105 block ${
                  isScored  ? 'border-green-700/40 bg-gradient-to-b from-green-900/20 to-f1dark' :
                  isActive  ? 'border-f1red/60 bg-gradient-to-b from-f1red/10 to-f1dark shadow-[0_0_16px_rgba(225,6,0,0.2)]' :
                  isUpcoming ? 'border-gray-700 bg-gradient-to-b from-gray-800/40 to-f1dark' :
                               'border-gray-800/50 bg-f1dark opacity-60'
                }`}
              >
                {/* Top colour stripe */}
                <div className={`h-1 w-full ${
                  isScored ? 'bg-green-500' :
                  isActive ? 'bg-f1red' :
                  isUpcoming ? 'bg-gray-500' : 'bg-gray-700'
                }`} />

                <div className="p-3">
                  {/* Round + status badge */}
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-black text-gray-500 tracking-widest uppercase">
                      R{String(gp.round).padStart(2, '0')}
                    </span>
                    {isScored && <span className="text-[10px] font-bold text-green-500 bg-green-900/30 px-1.5 py-0.5 rounded-full">{t('home.scored')}</span>}
                    {isActive && <span className="text-[10px] font-bold text-f1red bg-f1red/10 px-1.5 py-0.5 rounded-full animate-pulse">{t('home.active')}</span>}
                  </div>

                  {/* Flag emoji large */}
                  <img src={toFlag(gp.emoji_bandeira)} alt={gpName(lang, gp.nome)} className="w-full h-14 object-cover rounded-lg shadow mb-2" />

                  {/* GP name */}
                  <div className="font-black text-sm text-white leading-tight truncate">{gpName(lang, gp.nome)}</div>

                  {/* Date range */}
                  <div className="text-xs text-gray-400 font-medium mt-1">{dateRange}</div>
                </div>
              </Link>
            )
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

        {/* F1 Play Fanatics */}
        <div className="card text-center flex flex-col items-center">
          <div className="h-16 w-full flex items-center justify-center mb-3">
            <img src="/logos/f1-play.png" alt="F1 Play" className="h-14 w-auto object-contain rounded-xl" />
          </div>
          <div className="font-bold">F1 Play Fanatics</div>
          <div className="text-xs text-gray-500 mt-1">{t('home.playInfo')}</div>
          <Link href="/ranking/play" className="text-f1red text-sm mt-3 block hover:underline">
            {t('home.viewRanking')}
          </Link>
        </div>

        {/* F1 Fantasy */}
        <div className="card text-center flex flex-col items-center">
          {/* Logo → join link */}
          <a
            href="https://fantasy.formula1.com/en/leagues/join/C57XPPKP703"
            target="_blank"
            rel="noopener noreferrer"
            className="h-16 w-full flex items-center justify-center mb-3 hover:opacity-80 transition-opacity"
            title={t('home.joinFantasy')}
          >
            <img src="/logos/f1-fantasy.jpg" alt="F1 Fantasy" className="h-14 w-auto object-contain rounded-xl" />
          </a>
          <div className="font-bold">F1 Fantasy</div>
          {/* League code highlighted */}
          <a
            href="https://fantasy.formula1.com/en/leagues/join/C57XPPKP703"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 px-3 py-1 rounded-lg bg-f1red/10 border border-f1red/30 hover:bg-f1red/20 transition-colors"
          >
            <span className="text-xs text-gray-400">{t('home.code')}</span>
            <span className="text-sm font-black text-yellow-400 tracking-widest">C57XPPKP703</span>
          </a>
          <div className="text-xs text-gray-600 mt-1">fantasy.formula1.com</div>
          <Link href="/ranking/fantasy" className="text-f1red text-sm mt-2 block hover:underline">
            {t('home.viewRanking')}
          </Link>
        </div>

        {/* F1 Predict */}
        <div className="card text-center flex flex-col items-center">
          {/* Logo → join link */}
          <a
            href="https://f1predict.formula1.com/en/leagues/join/C4MIFTXAH05"
            target="_blank"
            rel="noopener noreferrer"
            className="h-16 w-full flex items-center justify-center mb-3 hover:opacity-80 transition-opacity"
            title={t('home.joinPredict')}
          >
            <img src="/logos/f1-predict.jpg" alt="F1 Predict" className="h-14 w-auto object-contain rounded-xl" />
          </a>
          <div className="font-bold">F1 Predict</div>
          {/* League code highlighted */}
          <a
            href="https://f1predict.formula1.com/en/leagues/join/C4MIFTXAH05"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 px-3 py-1 rounded-lg bg-f1red/10 border border-f1red/30 hover:bg-f1red/20 transition-colors"
          >
            <span className="text-xs text-gray-400">{t('home.code')}</span>
            <span className="text-sm font-black text-yellow-400 tracking-widest">C4MIFTXAH05</span>
          </a>
          <div className="text-xs text-gray-600 mt-1">f1predict.formula1.com</div>
          <Link href="/ranking/predict" className="text-f1red text-sm mt-2 block hover:underline">
            {t('home.viewRanking')}
          </Link>
        </div>

      </div>

      <div className="text-center">
        <Link
          href="/historico"
          className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-white border border-f1gray rounded-xl px-5 py-2.5 transition-colors"
        >
          {t('home.history')}
        </Link>
      </div>
    </div>
  )
}