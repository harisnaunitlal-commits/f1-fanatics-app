// Portuguese / English for the whole app. Every member picks a language (button in the menu, saved in members.language).
// The choice is kept in the "lang" cookie so server components, client components and logged-out visitors all agree.
import { PT } from './pt'
import { EN, OPTION_EN, SERVER_MSG_EN } from './en'

export type Lang = 'pt' | 'en'
export const LANGS: Lang[] = ['pt', 'en']
export const LANG_COOKIE = 'lang'
export const DEFAULT_LANG: Lang = 'pt'

export function normLang(v: string | null | undefined): Lang {
  return v === 'en' ? 'en' : 'pt'
}

export type Key = keyof typeof PT
export type Vars = Record<string, string | number>

// t(lang, 'key', { n: 3 }) — "{n}" placeholders are replaced; a missing English text falls back to Portuguese.
export function translate(lang: Lang, key: Key, vars?: Vars): string {
  const table: Record<string, string> = lang === 'en' ? EN : PT
  let s = table[key] ?? PT[key] ?? String(key)
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.split(`{${k}}`).join(String(v))
  return s
}

export function makeT(lang: Lang) {
  return (key: Key, vars?: Vars) => translate(lang, key, vars)
}

export const LOCALE: Record<Lang, string> = { pt: 'pt-MZ', en: 'en-GB' }

// ── Grand Prix names: the calendar and the saved questions hold the Portuguese name ──
const strip = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()
const GP_EN: Record<string, string> = {
  australia: 'Australia', china: 'China', japao: 'Japan', miami: 'Miami', canada: 'Canada', monaco: 'Monaco',
  barcelona: 'Barcelona', 'barcelona-catalunya': 'Barcelona-Catalunya', espanha: 'Spain', austria: 'Austria',
  'gra-bretanha': 'Great Britain', 'grã-bretanha': 'Great Britain', 'gra bretanha': 'Great Britain',
  belgica: 'Belgium', hungria: 'Hungary', 'paises baixos': 'Netherlands', italia: 'Italy', azerbaijao: 'Azerbaijan',
  bahrein: 'Bahrain', singapura: 'Singapore', eua: 'USA', 'estados unidos': 'United States', mexico: 'Mexico',
  brasil: 'Brazil', 'las vegas': 'Las Vegas', qatar: 'Qatar', 'abu dhabi': 'Abu Dhabi', 'arabia saudita': 'Saudi Arabia',
}
export function gpName(lang: Lang, nome: string | null | undefined): string {
  if (!nome) return ''
  if (lang === 'pt') return nome
  return GP_EN[strip(nome)] ?? GP_EN[strip(nome).replace(/-/g, ' ')] ?? nome
}

// Teams and drivers keep their names. Only a few words around them change.
export function dateLocale(lang: Lang): string { return LOCALE[lang] }

// Texts of answer buttons and server messages that are stored / sent in Portuguese
export function optionLabel(lang: Lang, label: string): string {
  return lang === 'en' ? (OPTION_EN[label] ?? label) : label
}
export function serverMessage(lang: Lang, msg: string): string {
  if (lang !== 'en') return msg
  if (SERVER_MSG_EN[msg]) return SERVER_MSG_EN[msg]
  if (msg.startsWith('As perguntas foram actualizadas')) return 'The questions were updated. Reload the page and answer again: ' + msg.split(': ').slice(1).join(': ')
  return msg
}
