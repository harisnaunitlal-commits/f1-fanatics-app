'use client'

import { useState, useEffect, useCallback } from 'react'
import { useI18n } from '@/components/LangProvider'
import type { Key, Vars } from '@/lib/i18n'

type TFn = (key: Key, vars?: Vars) => string

type SessionDef = {
  key: string
  label: string
  startUtc: string | null
  durationMin: number
  type: 'fp1' | 'fp2' | 'fp3' | 'qual' | 'race' | 'sprint_qual' | 'sprint_race'
}

type ResultRow = {
  position: number
  acronym: string
  driver_name: string
  team: string
  team_colour: string
  time: string
  gap: string
}

const MZ_OFFSET_MIN = -120 // Africa/Maputo = UTC+2, sem hora de verão

// Times render in the viewer's own timezone; the header says which one it is.
function viewerTzLabel(t: TFn): string {
  if (new Date().getTimezoneOffset() === MZ_OFFSET_MIN) return t('gw.tzMz')
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone ?? ''
  const city = tz.split('/').pop()?.replace(/_/g, ' ')
  return city ? t('gw.tzLocalCity', { city }) : t('gw.tzLocal')
}

function fmt24(utcStr: string, locale: string): string {
  return new Date(utcStr).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit', hour12: false })
}

function localDateStr(utcStr: string): string {
  return new Date(utcStr).toLocaleDateString('en-CA')
}

function fmtDayHeader(utcStr: string, locale: string): string {
  const d = new Date(utcStr)
  const weekday = d.toLocaleDateString(locale, { weekday: 'long' })
  const day   = d.toLocaleDateString(locale, { day: 'numeric' })
  const month = d.toLocaleDateString(locale, { month: 'short' }).replace('.', '')
  return `${weekday.charAt(0).toUpperCase() + weekday.slice(1)}, ${day} ${month.charAt(0).toUpperCase() + month.slice(1)}`
}

function getStatus(startUtc: string, durationMin: number, now: Date): 'done' | 'live' | 'upcoming' {
  const start = new Date(startUtc).getTime()
  const end   = start + durationMin * 60000
  const t     = now.getTime()
  if (t > end)    return 'done'
  if (t >= start) return 'live'
  return 'upcoming'
}

function countdownTo(utcStr: string, now: Date) {
  const diff = new Date(utcStr).getTime() - now.getTime()
  if (diff <= 0) return null
  const s = Math.floor(diff / 1000)
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60, totalSec: s }
}

function buildSessions(
  fp1: string | null, fp2: string | null, fp3: string | null,
  qual: string | null, race: string | null, isSprint: boolean, gpLabel: string
): SessionDef[] {
  if (isSprint) return [
    { key: 'fp1',         label: 'Practice 1',        startUtc: fp1,  durationMin: 60,  type: 'fp1' },
    { key: 'sprint_qual', label: 'Sprint Qualifying', startUtc: fp2,  durationMin: 60,  type: 'sprint_qual' },
    { key: 'sprint_race', label: 'Sprint',            startUtc: fp3,  durationMin: 45,  type: 'sprint_race' },
    { key: 'qual',        label: 'Qualifying',        startUtc: qual, durationMin: 60,  type: 'qual' },
    { key: 'race',        label: gpLabel,     startUtc: race, durationMin: 120, type: 'race' },
  ]
  return [
    { key: 'fp1',  label: 'FP1',          startUtc: fp1,  durationMin: 60,  type: 'fp1' },
    { key: 'fp2',  label: 'FP2',          startUtc: fp2,  durationMin: 60,  type: 'fp2' },
    { key: 'fp3',  label: 'FP3',          startUtc: fp3,  durationMin: 60,  type: 'fp3' },
    { key: 'qual', label: 'Qualifying',   startUtc: qual, durationMin: 60,  type: 'qual' },
    { key: 'race', label: gpLabel, startUtc: race, durationMin: 120, type: 'race' },
  ]
}

const SESSION_ICON: Record<string, string> = {
  fp1: '🔵', fp2: '🔵', fp3: '🔵',
  qual: '⚡', race: '🏁',
  sprint_qual: '⚡', sprint_race: '🏃',
}

// ── Inline results panel ────────────────────────────────────────────────────
function ResultsPanel({ sessionKey, startUtc, label }: { sessionKey: string; startUtc: string; label: string }) {
  const { t } = useI18n()
  const [loading, setLoading] = useState(true)
  const [results, setResults] = useState<ResultRow[] | null>(null)
  const [error, setError]     = useState<string | null>(null)

  useEffect(() => {
    const date = localDateStr(startUtc)
    fetch(`/api/session-results?type=${sessionKey}&date=${date}`)
      .then(r => r.json())
      .then(data => {
        if (data.error) setError(data.error)
        else setResults(data.results ?? [])
      })
      .catch(() => setError(t('gw.loadErr')))
      .finally(() => setLoading(false))
  }, [sessionKey, startUtc])

  const isPractice = ['fp1', 'fp2', 'fp3'].includes(sessionKey)

  return (
    <div className="mx-3 mb-2 rounded-xl overflow-hidden border border-white/10" style={{ background: 'rgba(0,0,0,0.6)' }}>
      <div className="flex items-center justify-between px-3 py-1.5 border-b border-white/8"
        style={{ background: 'rgba(255,255,255,0.04)' }}>
        <span className="text-[10px] font-black text-yellow-400 uppercase tracking-widest">
          {t('gw.resTitle', { label })}
        </span>
        <span className="text-[9px] text-gray-600">OpenF1</span>
      </div>

      {loading && (
        <div className="py-4 text-center text-xs text-gray-500 animate-pulse">{t('gw.loading')}</div>
      )}
      {error && (
        <div className="py-3 px-3 text-xs text-yellow-600">{error}</div>
      )}
      {results && results.length === 0 && (
        <div className="py-3 px-3 text-xs text-gray-600">{t('gw.noData')}</div>
      )}

      {results && results.length > 0 && (
        <div className="max-h-80 overflow-y-auto">
          {results.map((r, i) => {
            const colour = r.team_colour ? `#${r.team_colour.replace('#', '')}` : '#888'
            const medal  = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : null
            return (
              <div
                key={r.position}
                className={`flex items-center gap-2 px-3 py-1.5 ${i < results.length - 1 ? 'border-b border-white/5' : ''}`}
                style={{ background: i < 3 ? 'rgba(255,255,255,0.03)' : 'transparent' }}
              >
                {/* Position / Medal */}
                <span className="text-xs font-black w-5 text-center shrink-0"
                  style={{ color: i < 3 ? colour : '#6b7280' }}>
                  {medal ?? r.position}
                </span>

                {/* Team colour bar */}
                <div className="w-0.5 h-5 rounded-full shrink-0" style={{ background: colour }} />

                {/* Driver info — acronym + team only */}
                <div className="flex-1 min-w-0">
                  <span className="text-xs font-black text-white">{r.acronym}</span>
                  <div className="text-[9px] text-gray-500 truncate">{r.team}</div>
                </div>

                {/* Gap (yellow) + Time on same line */}
                <div className="flex items-center gap-2 shrink-0">
                  {isPractice && i > 0 && (
                    <span className="text-[9px] text-yellow-400 tabular-nums">{r.gap}</span>
                  )}
                  <span className="text-xs font-black tabular-nums"
                    style={{ color: i === 0 ? colour : '#9ca3af' }}>
                    {isPractice ? r.time : `P${r.position}`}
                  </span>
                </div>
              </div>
            )
          })}
          <div className="px-3 py-1.5 text-[9px] text-gray-700 text-right border-t border-white/5">
            {t('gw.source')}
          </div>
        </div>
      )}
    </div>
  )
}

// ── Main component ──────────────────────────────────────────────────────────
export default function GpWeekendSchedule({
  fp1Start, fp2Start, fp3Start, qualifyingStart, raceStart,
  isSprint = false, deadlineFantasy, startingGridImage,
}: {
  fp1Start: string | null
  fp2Start: string | null
  fp3Start: string | null
  qualifyingStart: string | null
  raceStart: string | null
  isSprint?: boolean
  deadlineFantasy?: string | null
  startingGridImage?: string | null
}) {
  const { t, locale } = useI18n()
  const [now, setNow]           = useState(new Date())
  const [expanded, setExpanded] = useState<string | null>(null)
  const [tzLabel, setTzLabel]   = useState(t('gw.tzMz'))

  useEffect(() => {
    setTzLabel(viewerTzLabel(t))
    const iv = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(iv)
  }, [locale])

  const toggle = useCallback((key: string) => {
    setExpanded(prev => prev === key ? null : key)
  }, [])

  const sessions = buildSessions(fp1Start, fp2Start, fp3Start, qualifyingStart, raceStart, isSprint, t('gw.gp'))
    .filter(s => s.startUtc)

  if (sessions.length === 0) return null

  const dayMap = new Map<string, SessionDef[]>()
  for (const s of sessions) {
    const key = new Date(s.startUtc!).toDateString()
    if (!dayMap.has(key)) dayMap.set(key, [])
    dayMap.get(key)!.push(s)
  }

  const qualDeadline = deadlineFantasy ?? qualifyingStart
  const qualCd = qualDeadline ? countdownTo(qualDeadline, now) : null
  const showReminder = qualCd !== null && qualCd.totalSec > 0 && qualCd.totalSec < 48 * 3600

  return (
    <div className="mt-5 space-y-3">

      {/* Schedule card */}
      <div className="rounded-2xl overflow-hidden border-2 border-yellow-400"
        style={{ background: 'rgba(0,0,0,0.55)', boxShadow: '0 0 24px rgba(250,204,21,0.20)' }}>

        {/* Header */}
        <div className="flex items-center gap-2 px-4 py-2.5 border-b border-white/10"
          style={{ background: 'rgba(255,255,255,0.04)' }}>
          <span className="text-sm">📅</span>
          <span className="text-xs font-black text-yellow-400 uppercase tracking-widest">{t('gw.title')}</span>
          <span className="ml-auto text-[10px] text-gray-600 font-medium">{tzLabel}</span>
        </div>

        {/* Day blocks */}
        {Array.from(dayMap.entries()).map(([dayKey, daySessions], dayIdx) => {
          const isLastDay = dayIdx === dayMap.size - 1

          return (
            <div key={dayKey} className={!isLastDay ? 'border-b border-white/8' : ''}>

              {/* Day header — always yellow */}
              <div className="flex items-center gap-2 px-4 py-2 border-l-2 border-yellow-400/50"
                style={{ background: 'rgba(250,204,21,0.06)' }}>
                <span className="text-[11px] font-black uppercase tracking-widest text-yellow-400">
                  {fmtDayHeader(daySessions[0].startUtc!, locale)}
                </span>
              </div>

              {/* Sessions */}
              {daySessions.map((s, i) => {
                const status  = getStatus(s.startUtc!, s.durationMin, now)
                const isQual  = s.type === 'qual' || s.type === 'sprint_qual'
                const isRaceS = s.type === 'race'
                const isFp    = ['fp1', 'fp2', 'fp3'].includes(s.type)
                const isDone  = status === 'done'
                const isOpen  = expanded === s.key

                const rowBg = status === 'live' ? 'rgba(225,6,0,0.12)'
                  : isRaceS && !isDone ? 'rgba(225,6,0,0.05)'
                  : isQual  && !isDone ? 'rgba(234,179,8,0.04)'
                  : 'transparent'

                // Label colour: done = strikethrough gray; FP = white bold; qual/race = special
                const nameCls = isDone
                  ? 'text-gray-600 line-through'
                  : isRaceS ? 'text-white font-black text-base'
                  : isQual  ? 'text-yellow-300 font-bold'
                  : 'text-white font-bold'   // FP1/FP2/FP3 → white bold

                // Time colour: done = gray; all others = yellow-400
                const timeCls = isDone
                  ? 'text-gray-700'
                  : isRaceS ? 'text-white font-black text-base'
                  : 'text-yellow-400 font-black'

                const isRaceRow = s.type === 'race'
                const hasGrid  = isRaceRow && !!startingGridImage
                const gridKey  = 'starting_grid'
                const gridOpen = expanded === gridKey

                return (
                  <div key={s.key} className={i < daySessions.length - 1 || isOpen || gridOpen ? 'border-b border-white/5' : ''}>
                    <div
                      className={`flex items-center justify-between px-4 py-2.5 gap-3 ${isDone ? 'cursor-pointer hover:bg-white/5 transition-colors' : ''}`}
                      style={{ background: rowBg }}
                      onClick={() => isDone && toggle(s.key)}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className={`text-base w-5 text-center shrink-0 ${isDone ? 'opacity-40' : ''}`}>
                          {isDone ? '✓' : SESSION_ICON[s.type]}
                        </span>
                        <span className={`truncate ${nameCls}`}>{s.label}</span>
                        {status === 'live' && (
                          <span className="text-[9px] font-black bg-f1red text-white px-2 py-0.5 rounded-full animate-pulse shrink-0">
                            {t('gw.live')}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 shrink-0" onClick={e => e.stopPropagation()}>
                        <span className={`tabular-nums ${timeCls}`} onClick={() => isDone && toggle(s.key)}>{fmt24(s.startUtc!, locale)}</span>
                        {isDone && (
                          <span
                            className={`text-[10px] font-black px-2 py-0.5 rounded whitespace-nowrap cursor-pointer ${isOpen ? 'bg-gray-700 text-gray-300' : 'bg-f1red text-white'}`}
                            onClick={() => toggle(s.key)}
                          >
                            {isOpen ? t('gw.close') : t('gw.results')}
                          </span>
                        )}
                        {hasGrid && (
                          <span
                            className={`text-[10px] font-black px-2 py-0.5 rounded whitespace-nowrap cursor-pointer ${gridOpen ? 'bg-gray-700 text-gray-300' : 'bg-yellow-500 text-black'}`}
                            onClick={() => toggle(gridKey)}
                          >
                            {gridOpen ? t('gw.close') : t('gw.grid')}
                          </span>
                        )}
                      </div>
                    </div>

                    {isDone && isOpen && (
                      <ResultsPanel sessionKey={s.type} startUtc={s.startUtc!} label={s.label} />
                    )}

                    {hasGrid && gridOpen && (
                      <div className="mx-3 mb-2 rounded-xl overflow-hidden border border-yellow-400/20">
                        <div className="flex items-center justify-between px-3 py-1.5 border-b border-white/8"
                          style={{ background: 'rgba(255,255,255,0.04)' }}>
                          <span className="text-[10px] font-black text-yellow-400 uppercase tracking-widest">{t('gw.gridTitle')}</span>
                        </div>
                        <img src={startingGridImage!} alt={t('gw.gridTitle')} className="w-full" />
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )
        })}
      </div>

      {/* Betting reminder */}
      {showReminder && qualCd && qualDeadline && (
        <div className="rounded-xl border border-yellow-400/40 px-4 py-3 space-y-2"
          style={{ background: 'linear-gradient(135deg, #0b1628 0%, #12082a 100%)', boxShadow: '0 0 20px rgba(250,204,21,0.18)' }}>

          {/* Row 1: logos + label */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm">⚠️</span>
            <img src="/logos/f1-fantasy.jpg" alt="F1 Fantasy" className="h-6 w-auto rounded" />
            <img src="/logos/f1-predict.jpg" alt="F1 Predict" className="h-6 w-auto rounded" />
            <span className="text-sm font-bold text-white">{t('gw.reminder')}</span>
          </div>

          {/* Row 2: Day + Time prominently + countdown */}
          <div className="flex items-center justify-between gap-3 flex-wrap">
            {/* Day + Time highlight */}
            <div className="flex items-center gap-2">
              <div className="rounded-lg px-3 py-1.5 border border-yellow-400/50"
                style={{ background: 'rgba(250,204,21,0.10)' }}>
                <span className="text-xs text-yellow-400 font-black uppercase tracking-widest block leading-none">
                  {new Date(qualDeadline).toLocaleDateString(locale, { weekday: 'long' }).replace(/^\w/, c => c.toUpperCase())}
                </span>
                <span className="text-2xl font-black text-white tabular-nums leading-tight">
                  {new Date(qualDeadline).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })}
                </span>
              </div>
            </div>

            {/* Countdown digits */}
            <div className="flex items-center gap-1 shrink-0">
              {(qualCd.d > 0
                ? [{ v: qualCd.d, l: qualCd.d !== 1 ? t('pf.days') : t('cd.day') }, { v: qualCd.h, l: t('pf.hours') }, { v: qualCd.m, l: t('pf.minutes') }]
                : [{ v: qualCd.h, l: t('pf.hours') }, { v: qualCd.m, l: t('pf.minutes') }, { v: qualCd.s, l: t('pf.seconds') }]
              ).map((u, i) => (
                <div key={u.l} className="flex items-center gap-1">
                  {i > 0 && <span className="text-xs font-black text-gray-500 pb-2.5">:</span>}
                  <div className="flex flex-col items-center">
                    <div className="rounded-md px-2 py-0.5 min-w-[30px] text-center border border-white/20"
                      style={{ background: 'rgba(255,255,255,0.08)' }}>
                      <span className="text-sm font-black tabular-nums text-white">{String(u.v).padStart(2, '0')}</span>
                    </div>
                    <span className="text-[8px] text-gray-500 font-bold tracking-widest mt-0.5">{u.l}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}
    </div>
  )
}
