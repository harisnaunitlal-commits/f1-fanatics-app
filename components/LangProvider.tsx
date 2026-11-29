'use client'

import { createContext, useContext, useMemo } from 'react'
import { LANG_COOKIE, makeT, gpName as gpNameFor, optionLabel as optLabel, serverMessage as srvMsg, LOCALE, type Lang, type Key, type Vars } from '@/lib/i18n'

type Ctx = { lang: Lang }
const LangCtx = createContext<Ctx>({ lang: 'pt' })

// The root layout reads the "lang" cookie on the server and hands it down, so the first paint is already in the right language.
export function LangProvider({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  const value = useMemo(() => ({ lang }), [lang])
  return <LangCtx.Provider value={value}>{children}</LangCtx.Provider>
}

export function useLang(): Lang {
  return useContext(LangCtx).lang
}

// const { t, lang, gp, opt, srv, locale } = useI18n()
export function useI18n() {
  const lang = useLang()
  return useMemo(() => ({
    lang,
    locale: LOCALE[lang],
    t: (key: Key, vars?: Vars) => makeT(lang)(key, vars),
    gp: (nome: string | null | undefined) => gpNameFor(lang, nome),
    opt: (label: string) => optLabel(lang, label),
    srv: (msg: string) => srvMsg(lang, msg),
  }), [lang])
}

// Writes the cookie the server reads (one year, whole site).
export function setLangCookie(lang: Lang) {
  try { document.cookie = `${LANG_COOKIE}=${lang}; path=/; max-age=31536000; samesite=lax` } catch { /* cookies blocked */ }
}
