import { cookies } from 'next/headers'
import { LANG_COOKIE, makeT, normLang, type Lang } from './index'

// Language of the current request (server components): the "lang" cookie, Portuguese by default.
export async function getLang(): Promise<Lang> {
  try {
    const store = await cookies()
    return normLang(store.get(LANG_COOKIE)?.value)
  } catch {
    return 'pt'
  }
}

export async function getT() {
  const lang = await getLang()
  return { lang, t: makeT(lang) }
}
