'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useI18n } from '@/components/LangProvider'

export default function ForgotPasswordPage() {
  const supabase = createClient()
  const { t } = useI18n()
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const { error } = await supabase.auth.resetPasswordForEmail(
      email.toLowerCase().trim(),
      {
        redirectTo: `https://app.beiraf1fanatics.com/auth/update-password`,
      }
    )

    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }

    setSent(true)
    setLoading(false)
  }

  if (sent) {
    return (
      <div className="max-w-md mx-auto mt-16 text-center">
        <div className="text-6xl mb-6">📧</div>
        <h1 className="text-2xl font-bold mb-3">{t('fg.sentTitle')}</h1>
        <p className="text-gray-400 mb-2">
          {t('fg.sentA')}<strong className="text-white">{email}</strong>.
        </p>
        <p className="text-gray-400 mb-6">
          {t('fg.sentB')}
        </p>
        <p className="text-sm text-gray-500">
          {t('fg.notArrived')}
          <button onClick={() => setSent(false)} className="text-f1red underline">
            {t('fg.tryAgain')}
          </button>.
        </p>
        <a href="/auth/login" className="block mt-6 text-sm text-gray-500 hover:text-white">
          {t('fg.backLogin')}
        </a>
      </div>
    )
  }

  return (
    <div className="max-w-md mx-auto mt-16">
      <div className="text-center mb-8">
        <div className="text-5xl mb-4">🔑</div>
        <h1 className="text-2xl font-bold">{t('fg.title')}</h1>
        <p className="text-gray-400 mt-2">
          {t('fg.sub')}
        </p>
      </div>

      <div className="card">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">{t('login.email')}</label>
            <input
              type="email"
              className="input"
              placeholder={t('login.emailPh')}
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              autoFocus
            />
          </div>

          {error && (
            <p className="text-red-400 text-sm bg-red-900/20 rounded-lg px-3 py-2">{error}</p>
          )}

          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? t('fg.sending') : t('fg.send')}
          </button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-4">
          <a href="/auth/login" className="text-f1red hover:text-red-400">{t('fg.backLogin')}</a>
        </p>
      </div>
    </div>
  )
}
