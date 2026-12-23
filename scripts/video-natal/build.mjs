// One command to rebuild the Christmas video (map → frames → sound → MP4 + cover):
//   node scripts/video-natal/build.mjs
// Needs puppeteer-core and ffmpeg-static in %TEMP%\promo_tools (installed on first run), like scripts/guia/build.mjs.
// The champions' photos are not in the repository: put haris.jpg, amarildo.jpg and remane.jpg in docs/video-natal/assets/.
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const repo = path.resolve(here, '..', '..')
const tools = path.join(os.tmpdir(), 'promo_tools')
const run = (cmd, args, cwd = tools) => execFileSync(cmd, args, { cwd, stdio: 'inherit', shell: process.platform === 'win32' && cmd === 'npm' })

fs.mkdirSync(tools, { recursive: true })
if (!fs.existsSync(path.join(tools, 'package.json'))) fs.writeFileSync(path.join(tools, 'package.json'), '{"name":"promo_tools","private":true}')
if (!fs.existsSync(path.join(tools, 'node_modules', 'puppeteer-core', 'package.json')) || !fs.existsSync(path.join(tools, 'node_modules', 'ffmpeg-static', 'ffmpeg.exe'))) run('npm', ['install', 'puppeteer-core@23', 'ffmpeg-static@5.2.0', '--no-audit', '--no-fund'])
fs.copyFileSync(path.join(here, 'render.mjs'), path.join(tools, 'natal_render.mjs'))

const out = path.join(tools, 'out', 'natal')
fs.mkdirSync(out, { recursive: true })
run('node', [path.join(here, 'build-map.mjs')], repo)
run('node', ['natal_render.mjs', 'video', '30'])
run('node', [path.join(here, 'audio.mjs'), path.join(out, 'natal.wav')], repo)
const ffmpeg = path.join(tools, 'node_modules', 'ffmpeg-static', 'ffmpeg.exe')
const mp4 = path.join(repo, 'docs', 'entregas', 'feliz-natal-2026.mp4')
run(ffmpeg, ['-y', '-loglevel', 'error', '-framerate', '30', '-i', path.join(out, 'frames', 'f%05d.jpg'), '-i', path.join(out, 'natal.wav'),
  '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-pix_fmt', 'yuv420p', '-r', '30', '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart', mp4])
run('node', ['natal_render.mjs', 'shots', '11.75'])
fs.copyFileSync(path.join(out, 'shot_11.75.png'), path.join(repo, 'docs', 'entregas', 'feliz-natal-2026-capa.png'))
console.log('Pronto:', mp4, (fs.statSync(mp4).size / 1048576).toFixed(1) + ' MB')
