// Deterministic render of docs/video-natal/video.html (window.render(t)). Runs from %TEMP%\promo_tools (puppeteer-core lives there).
//   node natal_render.mjs shots 2,4.5,9      -> PNG stills in out/natal/shot_<t>.png
//   node natal_render.mjs video [fps]        -> JPEG frames in out/natal/frames
import puppeteer from 'puppeteer-core'
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const DOCS = 'C:/Users/haris/OneDrive/Documents/Projecto F1 Play 2026/Code Project F1 Play 2026/docs/video-natal'
const OUT = 'C:/Users/haris/AppData/Local/Temp/promo_tools/out/natal'
fs.mkdirSync(OUT, { recursive: true })
const chrome = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(p => fs.existsSync(p))
const mode = process.argv[2]
const browser = await puppeteer.launch({ executablePath: chrome, headless: true, args: ['--no-sandbox', '--force-device-scale-factor=1', '--allow-file-access-from-files'] })
const page = await browser.newPage()
await page.setViewport({ width: 1080, height: 1920 })
await page.goto(pathToFileURL(path.join(DOCS, 'video.html')).href, { waitUntil: 'networkidle0' })
await page.evaluateHandle('document.fonts.ready')
const total = await page.evaluate('window.TOTAL')
if (mode === 'shots') {
  for (const t of process.argv[3].split(',').map(Number)) {
    await page.evaluate(t => window.render(t), t)
    await page.screenshot({ path: path.join(OUT, `shot_${t}.png`) })
  }
  console.log('total', total)
} else {
  const fps = Number(process.argv[3] || 30)
  const dir = path.join(OUT, 'frames'); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true })
  const n = Math.round(total * fps)
  for (let i = 0; i < n; i++) {
    await page.evaluate(t => window.render(t), i / fps)
    await page.screenshot({ path: path.join(dir, `f${String(i).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 93 })
    if (i % 150 === 0) console.log('frame', i, '/', n)
  }
  console.log('frames', n, 'fps', fps)
}
await browser.close()
