// Renders the Christmas / New Year email to HTML + PNG for review (nothing is sent).
//   npx tsx scripts/preview-greetings.mts [Nome]
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { pathToFileURL } from 'node:url'
import { buildSeasonGreetings } from '../lib/email.ts'

const name = process.argv[2] ?? 'Haris'
const chrome = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(p => fs.existsSync(p))!
for (const lang of ['pt', 'en'] as const) {
  const { html } = buildSeasonGreetings(lang, name)
  const file = path.resolve(`docs/promo/email-natal-${lang}.html`)
  fs.writeFileSync(file, html)
  const png = path.resolve(`docs/entregas/email-natal-${lang}.png`)
  execFileSync(chrome, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--window-size=700,2300', '--virtual-time-budget=8000', `--screenshot=${png}`, pathToFileURL(file).href], { stdio: 'ignore' })
  console.log(lang, png)
}
