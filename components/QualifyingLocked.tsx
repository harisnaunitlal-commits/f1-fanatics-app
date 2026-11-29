'use client'

import { useState, useEffect } from 'react'
import { useI18n } from '@/components/LangProvider'

function fmt(utc: string) {
  return new Date(utc).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })
}

function fmtDay(utc: string, locale: string) {
  return new Date(utc).toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long' })
}

function countdown(openUtc: string): string {
  const diff = new Date(openUtc).getTime() - Date.now()
  if (diff <= 0) return ''
  const s = Math.floor(diff / 1000)
  const d = Math.floor(s / 86400)
  const h = Math.floor((s % 86400) / 3600)
  const m = Math.floor((s % 3600) / 60)
  if (d > 0) return `${d}d ${h}h`
  if (h > 0) return `${h}h ${m}m`
  return `${m}m`
}

function flagToCC(emoji: string): string {
  if (!emoji) return ''
  const pts = Array.from(emoji).map(c => (c.codePointAt(0) ?? 0) - 0x1F1E6)
  if (pts.length < 2 || pts[0] < 0 || pts[0] > 25) return ''
  return String.fromCharCode(65 + pts[0], 65 + pts[1])
}

export default function QualifyingLocked({
  gpEmoji, gpNome, qualifyingStart,
}: {
  gpEmoji: string | null
  gpNome: string
  qualifyingStart: string
}) {
  const { t, lang, locale, gp } = useI18n()
  // Qualifying: start → start+60min | Submissions open: start+120min (1h after quali ends)
  const qualEnd  = new Date(new Date(qualifyingStart).getTime() + 60 * 60 * 1000).toISOString()
  const openAt   = new Date(new Date(qualifyingStart).getTime() + 2 * 60 * 60 * 1000).toISOString()

  const [cd, setCd] = useState(countdown(openAt))

  useEffect(() => {
    const t = setInterval(() => setCd(countdown(openAt)), 1000)
    return () => clearInterval(t)
  }, [openAt])

  const gpCC = flagToCC(gpEmoji ?? '')
  const flagUrl = gpCC ? `/flags/${gpCC}.png` : null

  return (
    <div className="max-w-lg mx-auto mt-12 px-4">
      {/* Header */}
      <div className="text-center mb-6">
        <div className="text-5xl mb-3">🔒</div>
        <h1 className="text-2xl font-bold">{t('ql.title')}</h1>
        <div className="flex items-center justify-center gap-2 mt-1">
          {flagUrl
            ? <img src={flagUrl} alt={gpCC} className="h-4 w-auto rounded-sm" />
            : <span>{gpEmoji}</span>
          }
          <p className="text-gray-400 text-sm">{t('ql.gp', { gp: gp(gpNome) })}</p>
        </div>
      </div>

      {/* Qualifying card */}
      <div className="rounded-2xl border-2 border-f1red/40 overflow-hidden mb-4"
        style={{ background: 'rgba(225,6,0,0.06)', boxShadow: '0 0 24px rgba(225,6,0,0.15)' }}>
        <div className="flex items-center gap-2 px-4 py-2.5 border-b border-f1red/20"
          style={{ background: 'rgba(225,6,0,0.10)' }}>
          <span className="text-sm">⚡</span>
          <span className="text-xs font-black text-f1red uppercase tracking-widest">{t('ql.quali')}</span>
        </div>
        <div className="px-4 py-4 text-center">
          <p className="text-red-300 font-bold text-base capitalize">{fmtDay(qualifyingStart, locale)}</p>
          <p className="text-white font-black text-3xl mt-1 tabular-nums">
            {fmt(qualifyingStart)} <span className="text-gray-500 text-xl">–</span> {fmt(qualEnd)}
          </p>
        </div>
      </div>

      {/* Open time card */}
      <div className="rounded-2xl border-2 border-green-500/40 overflow-hidden mb-4"
        style={{ background: 'rgba(34,197,94,0.06)', boxShadow: '0 0 20px rgba(34,197,94,0.12)' }}>
        <div className="flex items-center gap-2 px-4 py-2.5 border-b border-green-500/20"
          style={{ background: 'rgba(34,197,94,0.10)' }}>
          <span className="text-sm">🏎️</span>
          <span className="text-xs font-black text-green-400 uppercase tracking-widest">{t('ql.opens')}</span>
        </div>
        <div className="px-4 py-4 text-center">
          <p className="text-gray-300 font-bold text-base capitalize">{fmtDay(openAt, locale)}</p>
          <p className="text-white font-black text-3xl mt-1 tabular-nums">{fmt(openAt)}</p>
          <p className="text-gray-500 text-xs mt-1">{t('ql.note')}</p>
        </div>
      </div>

      <a href="/predict" className="btn-primary w-full text-center block">{t('common.seeOtherGps')}</a>
    </div>
  )
}
