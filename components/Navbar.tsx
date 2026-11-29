'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useState, useEffect, useCallback, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Member } from '@/lib/supabase/types'
import { useI18n, setLangCookie } from '@/components/LangProvider'
import { normLang, type Lang } from '@/lib/i18n'

const VAPID_PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!

function urlBase64ToUint8Array(base64String: string): ArrayBuffer {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4)
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/')
  const rawData = atob(base64)
  const output = new Uint8Array(rawData.length)
  for (let i = 0; i < rawData.length; i++) output[i] = rawData.charCodeAt(i)
  return output.buffer
}

export default function Navbar() {
  const pathname = usePathname()
  const router = useRouter()
  const { t, lang } = useI18n()
  const [member, setMember] = useState<Member | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [pushSupported, setPushSupported] = useState(false)
  const [pushSubscribed, setPushSubscribed] = useState(false)
  const [pushLoading, setPushLoading] = useState(false)
  const supabase = createClient()
  const langRef = useRef<Lang>(lang)
  langRef.current = lang

  // PT | EN button: cookie for the whole site + saved in the profile when logged in
  async function changeLang(next: Lang) {
    if (next === lang) return
    setLangCookie(next)
    langRef.current = next
    if (member) await (supabase as any).from('members').update({ language: next }).eq('email', member.email)
    router.refresh()
  }

  // Check push support and current subscription state
  useEffect(() => {
    if (typeof window === 'undefined') return
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) return
    setPushSupported(true)
    navigator.serviceWorker.ready.then(reg =>
      reg.pushManager.getSubscription().then(sub => setPushSubscribed(!!sub))
    ).catch(() => {})
  }, [])

  const togglePush = useCallback(async () => {
    if (pushLoading) return
    setPushLoading(true)
    try {
      const reg = await navigator.serviceWorker.ready

      if (pushSubscribed) {
        // Unsubscribe
        const sub = await reg.pushManager.getSubscription()
        if (sub) {
          await fetch('/api/push/unsubscribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ endpoint: sub.endpoint }),
          })
          await sub.unsubscribe()
        }
        setPushSubscribed(false)
      } else {
        // Subscribe
        const permission = await Notification.requestPermission()
        if (permission !== 'granted') return
        const sub = await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
        })
        await fetch('/api/push/subscribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(sub.toJSON()),
        })
        setPushSubscribed(true)
      }
    } catch (e) {
      console.error('Push toggle error:', e)
    } finally {
      setPushLoading(false)
    }
  }, [pushSubscribed, pushLoading])

  useEffect(() => {
    async function loadMember(email: string) {
      const { data } = await (supabase as any)
        .from('members').select('*').eq('email', email).single()
      setMember(data ?? null)
      // the language the member saved in the profile wins on a new device / after logging in
      const saved = normLang((data as any)?.language)
      if (data && saved !== langRef.current) { setLangCookie(saved); router.refresh() }
      // Track last access
      await (supabase as any)
        .from('members')
        .update({ ultimo_acesso: new Date().toISOString() })
        .eq('email', email)
    }

    // Check on first load
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user?.email) loadMember(user.email)
    })

    // Re-check whenever auth state changes (login / logout)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (session?.user?.email) {
          loadMember(session.user.email)
        } else {
          setMember(null)
        }
      }
    )

    return () => subscription.unsubscribe()
  }, [])

  const nav = [
    { href: '/',             label: t('nav.home') },
    { href: '/ranking',      label: t('nav.ranking') },
    { href: '/predict',      label: t('nav.predict') },
    { href: '/instrucoes',   label: t('nav.howto') },
    { href: '/instalar',     label: t('nav.app') },
    ...(member ? [{ href: '/telemetria', label: t('nav.telemetry') }] : []),
  ]

  return (
    <nav className="bg-f1dark border-b border-f1gray sticky top-0 z-50">
      <div className="max-w-5xl mx-auto px-4 flex items-center justify-between h-14">
        <Link href="/" className="flex items-center gap-2 font-bold text-lg">
          <div className="bg-white rounded-lg p-0.5 flex items-center justify-center">
            <img src="/logos/beira-f1.png" alt="BF1F" className="h-8 w-8 object-contain" />
          </div>
          <span className="hidden sm:inline">Beira F1 Fanatics</span>
          <span className="sm:hidden">BF1F</span>
        </Link>

        <div className="hidden md:flex items-center gap-2">
          {nav.map(n => (
            <Link key={n.href} href={n.href}
              className={`text-sm font-medium whitespace-nowrap px-3 lg:px-4 py-1.5 rounded-lg transition-colors ${
                pathname === n.href || (n.href !== '/' && pathname.startsWith(n.href))
                  ? 'bg-f1red text-white'
                  : 'bg-f1gray text-gray-300 hover:bg-f1red/80 hover:text-white'
              }`}>
              {n.label}
            </Link>
          ))}
          {member?.is_admin && (
            <Link href="/admin"
              className={`text-sm font-medium whitespace-nowrap px-3 lg:px-4 py-1.5 rounded-lg transition-colors ${
                pathname.startsWith('/admin')
                  ? 'bg-f1red text-white'
                  : 'bg-f1gray text-gray-300 hover:bg-f1red/80 hover:text-white'
              }`}>
              {t('nav.admin')}
            </Link>
          )}
        </div>

        <div className="flex items-center gap-3">
          {/* Language: PT | EN */}
          <div className="flex items-center rounded-lg bg-f1gray p-0.5 text-xs font-black" role="group" aria-label={t('lang.label')}>
            {(['pt', 'en'] as Lang[]).map(l => (
              <button key={l} type="button" onClick={() => changeLang(l)} aria-pressed={lang === l}
                className={`px-2 py-1 rounded-md uppercase transition-colors ${lang === l ? 'bg-f1red text-white' : 'text-gray-400 hover:text-white'}`}>{l}</button>
            ))}
          </div>

          {/* Bell notification toggle */}
          {member && (
            <button
              onClick={pushSupported ? togglePush : () => alert(t('nav.pushUnsupportedAlert'))}
              disabled={pushLoading}
              title={!pushSupported ? t('nav.pushUnsupportedTitle') : pushSubscribed ? t('nav.pushOnTitle') : t('nav.pushOffTitle')}
              className="relative flex items-center justify-center w-8 h-8 rounded-lg bg-f1gray hover:bg-f1gray/70 transition-colors disabled:opacity-50"
            >
              {pushSubscribed ? (
                <>
                  <svg className="w-4 h-4 text-green-400" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z"/>
                  </svg>
                  <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-green-400 rounded-full border border-f1dark" />
                </>
              ) : (
                <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
              )}
            </button>
          )}

          {member ? (
            <Link href="/profile" className="flex items-center gap-2 text-sm text-gray-300 hover:text-white">
              {member.foto_url
                ? <img src={member.foto_url} alt="" className="w-7 h-7 rounded-full object-cover border border-f1red" />
                : <div className="w-7 h-7 rounded-full bg-f1red flex items-center justify-center text-xs font-bold">
                    {member.nickname.charAt(0).toUpperCase()}
                  </div>
              }
              <span className="hidden sm:inline">{member.nickname}</span>
            </Link>
          ) : (
            <Link href="/auth/login" className="btn-primary text-sm py-2 px-4">{t('nav.login')}</Link>
          )}
          <button className="md:hidden" onClick={() => setMenuOpen(!menuOpen)}>
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d={menuOpen ? 'M6 18L18 6M6 6l12 12' : 'M4 6h16M4 12h16M4 18h16'} />
            </svg>
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="md:hidden border-t border-f1gray bg-f1dark px-4 py-3 flex flex-wrap gap-2">
          {nav.map(n => (
            <Link key={n.href} href={n.href} onClick={() => setMenuOpen(false)}
              className={`text-sm font-medium whitespace-nowrap px-3 lg:px-4 py-1.5 rounded-lg transition-colors ${
                pathname === n.href || (n.href !== '/' && pathname.startsWith(n.href))
                  ? 'bg-f1red text-white'
                  : 'bg-f1gray text-gray-300'
              }`}>{n.label}</Link>
          ))}
          {member?.is_admin && (
            <Link href="/admin" onClick={() => setMenuOpen(false)}
              className={`text-sm font-medium whitespace-nowrap px-3 lg:px-4 py-1.5 rounded-lg transition-colors ${
                pathname.startsWith('/admin') ? 'bg-f1red text-white' : 'bg-f1gray text-gray-300'
              }`}>{t('nav.admin')}</Link>
          )}
          {member && (
            <button
              onClick={() => { setMenuOpen(false); pushSupported ? togglePush() : alert(t('nav.pushUnsupportedAlert')) }}
              disabled={pushLoading}
              className={`text-sm font-medium px-4 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 ${
                pushSubscribed ? 'bg-green-900/40 text-green-400 border border-green-800' : 'bg-f1gray text-gray-300'
              }`}
            >
              🔔 {pushSubscribed ? t('nav.pushOn') : t('nav.pushEnable')}
            </button>
          )}
        </div>
      )}
    </nav>
  )
}
