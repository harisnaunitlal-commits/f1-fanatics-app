'use client'

import { useRouter } from 'next/navigation'
import { useI18n, setLangCookie } from '@/components/LangProvider'
import type { Lang } from '@/lib/i18n'

// Two big buttons to choose the platform language (register and edit-profile forms).
// Choosing already switches the whole site (cookie + refresh); the parent keeps the value to save it in the profile.
export default function LanguagePicker({ value, onChange }: { value: Lang; onChange: (l: Lang) => void }) {
  const router = useRouter()
  const { t } = useI18n()
  function pick(l: Lang) {
    onChange(l)
    setLangCookie(l)
    router.refresh()
  }
  return (
    <div>
      <label className="label">🌍 {t('lang.label')} / Language</label>
      <div className="grid grid-cols-2 gap-2">
        {([['pt', '🇲🇿', t('lang.pt')], ['en', '🇬🇧', t('lang.en')]] as [Lang, string, string][]).map(([l, flag, name]) => (
          <button key={l} type="button" onClick={() => pick(l)} aria-pressed={value === l}
            className={`rounded-xl border-2 px-3 py-3 font-bold text-sm transition-colors ${value === l ? 'border-f1red bg-f1red/15 text-white' : 'border-white/10 bg-white/5 text-gray-400 hover:text-white'}`}>
            <span className="mr-2 text-lg">{flag}</span>{name}
          </button>
        ))}
      </div>
      <p className="text-[11px] text-gray-600 mt-1">{t('lang.profileHelp')}</p>
    </div>
  )
}
