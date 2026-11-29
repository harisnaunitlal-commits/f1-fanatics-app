'use client'

import { useI18n } from '@/components/LangProvider'

// Position change since the previous scored GP: green arrow up = climbed, red arrow down = dropped.
export default function RankMove({ prev, now, hasPrev }: { prev: number | null; now: number; hasPrev: boolean }) {
  const { t } = useI18n()
  if (!hasPrev) return null
  if (prev === null) return <span className="text-sky-400 text-[10px] font-black w-8 text-right" title={t('rk.newTitle')}>{t('rk.new')}</span>
  if (now < prev) return <span className="text-green-400 text-xs font-bold w-8 text-right tabular-nums" title={t('rk.upTitle', { n: prev - now, p: prev })}>▲{prev - now}</span>
  if (now > prev) return <span className="text-red-400 text-xs font-bold w-8 text-right tabular-nums" title={t('rk.downTitle', { n: now - prev, p: prev })}>▼{now - prev}</span>
  return <span className="text-gray-600 text-xs w-8 text-right" title={t('rk.sameTitle')}>·</span>
}
