'use client'

import { useEffect, useState } from 'react'
import { useI18n } from '@/components/LangProvider'

type Props = { targetIso: string; icon: string; title: string; place: string; note?: string; tone: 'red' | 'gold' }

function parts(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000))
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 }
}

// Big headline countdown for the home page (pre-season testing, first Grand Prix of the next season).
export default function SeasonCountdown({ targetIso, icon, title, place, note, tone }: Props) {
  const { t, locale } = useI18n()
  const target = Date.parse(targetIso)
  const [now, setNow] = useState<number | null>(null)
  useEffect(() => {
    setNow(Date.now())
    const iv = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(iv)
  }, [])

  const left = now === null ? null : target - now
  const started = left !== null && left <= 0
  const p = left === null ? null : parts(left)
  const when = new Date(target).toLocaleString(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Maputo' })
  const accent = tone === 'red' ? 'border-f1red/50 from-f1red/25 via-f1dark to-f1dark' : 'border-yellow-400/50 from-yellow-500/20 via-f1dark to-f1dark'
  const digit = tone === 'red' ? 'text-white' : 'text-yellow-300'
  const label = tone === 'red' ? 'text-f1red' : 'text-yellow-400'

  return (
    <div className={`relative overflow-hidden rounded-2xl border bg-gradient-to-br ${accent} p-5 sm:p-6`}>
      <p className={`${label} font-bold text-xs uppercase tracking-widest mb-1`}>{icon} {title}</p>
      <h2 className="text-2xl sm:text-3xl font-black leading-tight">{place}</h2>
      <p className="text-sm text-gray-300 mt-1 first-letter:uppercase">{when} <span className="text-gray-500">· {t('sc.mzTime')}</span></p>
      {note && <p className="text-xs text-gray-500 mt-0.5">{note}</p>}

      <div className="mt-5 flex items-center justify-center gap-1.5 sm:gap-2">
        {started ? (
          <div className="text-xl font-black text-green-400 py-4">{t('sc.started')}</div>
        ) : (
          [
            { v: p?.d, l: t('pf.days') },
            { v: p?.h, l: t('pf.hours') },
            { v: p?.m, l: t('pf.minutes') },
            { v: p?.s, l: t('pf.seconds') },
          ].map((u, i) => (
            <div key={u.l} className="flex items-center gap-1.5 sm:gap-2">
              {i > 0 && <span className="text-xl font-black text-gray-600 mb-4">:</span>}
              <div className="flex flex-col items-center">
                <div className="bg-black/50 border border-white/10 rounded-xl px-2 sm:px-3 py-2 min-w-[54px] sm:min-w-[64px] text-center">
                  <span className={`text-3xl sm:text-4xl font-black tabular-nums leading-none ${digit}`}>{u.v === undefined ? '--' : String(u.v).padStart(2, '0')}</span>
                </div>
                <span className="text-[10px] text-gray-500 font-bold tracking-widest mt-1.5">{u.l}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
