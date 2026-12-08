// End-of-season flyers: the Triatlo champion + top 10, and one flyer per league (F1 Play, Fantasy, Predict) with
// that league's champion (profile photo) and top 10. Data = what is published in the platform.
// Run from the project root:  node scripts/season-flyers.mjs <last_gp_id>      (21 = Abu Dhabi 2026)
// Reads .env.local, writes docs/promo/final-*.html and docs/entregas/final-2026-*.png
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { pathToFileURL } from 'node:url'
import { bestScores, rankLeague, rankTriatlo } from './tiebreak.mjs'

const gpId = Number(process.argv[2])
if (!gpId) { console.error('Uso: node scripts/season-flyers.mjs <id do último GP>'); process.exit(1) }

const env = fs.readFileSync('.env.local', 'utf8')
const get = k => (env.match(new RegExp('^' + k + '=(.*)$', 'm')) || [])[1]?.trim()
const SB = get('NEXT_PUBLIC_SUPABASE_URL'), KEY = get('SUPABASE_SERVICE_ROLE_KEY')
const q = p => fetch(`${SB}/rest/v1/${p}`, { headers: { apikey: KEY, Authorization: 'Bearer ' + KEY } }).then(r => r.json())

const [members, scoredGps, global, fantasy, predict] = await Promise.all([
  q('members?select=email,nickname,foto_url'),
  q('gp_calendar?select=id&status=eq.scored&order=round'),
  q(`global_ranking?select=*&gp_id=eq.${gpId}`),
  q(`scores_fantasy?select=member_email,equipa_nome,pontos_acum&gp_id=eq.${gpId}`),
  q(`scores_predict?select=member_email,nick_predict,pontos_acum&gp_id=eq.${gpId}`),
])
const gpOrder = scoredGps.map(g => g.id)
const inGps = `gp_id=in.(${gpOrder.join(',')})&limit=5000`
const [play, fanAll, preAll] = await Promise.all([
  q(`scores_play?select=member_email,gp_id,total&${inGps}`),
  q(`scores_fantasy?select=member_email,gp_id,pontos_gp,pontos_acum&${inGps}`),
  q(`scores_predict?select=member_email,gp_id,pontos_gp,pontos_acum&${inGps}`),
])
if (!global.length || !fantasy.length || !predict.length) { console.error('Falta publicar o último GP.'); process.exit(1) }
if (play.length >= 1000) { console.error('Mais de 1000 linhas de F1 Play: paginar a consulta antes de confiar no total.'); process.exit(1) }

const M = Object.fromEntries(members.map(m => [m.email, m]))
const nick = e => M[e]?.nickname ?? e.split('@')[0]
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
const fmt = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')

// same ordering and tie-break as the ranking pages of the site
const triatlo = rankTriatlo(global, r => Number(r.global_score), r => [r.play_pts, r.fantasy_pts, r.predict_pts], r => nick(r.member_email))
const playTot = new Map()
for (const s of play) playTot.set(s.member_email, (playTot.get(s.member_email) ?? 0) + (s.total ?? 0))
const playBest = bestScores(play.map(s => ({ member_email: s.member_email, gp_id: s.gp_id, pontos_gp: s.total ?? 0 })), gpOrder)
const fanBest = bestScores(fanAll, gpOrder), preBest = bestScores(preAll, gpOrder)
const rank = (rows, best) => rankLeague(rows, r => r.pts, r => best.get(r.email), r => nick(r.email))
const playRank = rank([...playTot].map(([e, pts]) => ({ email: e, pts, sub: '' })), playBest)
const fanRank = rank(fantasy.map(s => ({ email: s.member_email, pts: s.pontos_acum, sub: s.equipa_nome })), fanBest)
const preRank = rank(predict.map(s => ({ email: s.member_email, pts: s.pontos_acum, sub: s.nick_predict })), preBest)

const av = (e, cls) => M[e]?.foto_url
  ? `<img class="${cls}" src="${esc(M[e].foto_url)}" alt="">`
  : `<span class="${cls} ini">${esc(nick(e).charAt(0).toUpperCase())}</span>`

const base = (accent, glow) => `
  * { box-sizing: border-box; margin: 0; }
  html, body { width: 1080px; height: 1920px; background: #08080b; }
  body { color: #f0f0f2; font-family: 'DM Sans', system-ui, sans-serif; position: relative; overflow: hidden;
    background: radial-gradient(1000px 760px at 50% 14%, ${glow}, transparent 70%), radial-gradient(900px 600px at 50% 108%, rgba(225,6,0,.18), transparent 70%), #08080b; }
  .stripe { position: absolute; left: 0; right: 0; top: 0; height: 14px; background: ${accent}; }
  .wrap { padding: 48px 54px 36px; height: 100%; display: flex; flex-direction: column; align-items: stretch; gap: 16px; }
  .head { display: flex; align-items: center; gap: 18px; }
  .logo { width: 80px; height: 80px; border-radius: 50%; background: #fff; border: 4px solid #e10600; display: flex; align-items: center; justify-content: center; overflow: hidden; flex: none; }
  .logo img { width: 70px; height: 70px; object-fit: contain; }
  .brand { font-family: 'Barlow Condensed'; font-weight: 800; font-size: 38px; line-height: 1; }
  .brand small { display: block; font-family: 'DM Sans'; font-weight: 500; font-size: 16px; color: #9a9aa8; margin-top: 5px; letter-spacing: .08em; text-transform: uppercase; }
  .badge { margin-left: auto; font-size: 18px; font-weight: 800; letter-spacing: .14em; background: #16a34a; border-radius: 999px; padding: 9px 20px; text-transform: uppercase; }
  .title { text-align: center; }
  .title h1 { font-family: 'Barlow Condensed'; font-weight: 900; font-size: 96px; line-height: .92; text-transform: uppercase; }
  .title h1 em { font-style: normal; color: ${accent}; }
  .title p { font-size: 22px; color: #9a9aa8; letter-spacing: .18em; text-transform: uppercase; margin-top: 8px; }
  .champ { display: flex; flex-direction: column; align-items: center; margin-top: 30px; }
  .ring { position: relative; width: 358px; height: 358px; border-radius: 50%; padding: 10px; background: conic-gradient(from 200deg, #fde68a, #f59e0b, #fff3c4, #d97706, #fde68a); box-shadow: 0 0 80px rgba(250,204,21,.45); }
  .ring .face { width: 100%; height: 100%; border-radius: 50%; overflow: hidden; border: 6px solid #08080b; background: #17171d; }
  .ring .face img { width: 100%; height: 100%; object-fit: cover; }
  .crown { position: absolute; top: -54px; left: 50%; transform: translateX(-50%); font-size: 72px; line-height: 1; filter: drop-shadow(0 4px 10px rgba(0,0,0,.7)); }
  .tag { margin-top: -26px; position: relative; background: linear-gradient(90deg, #f59e0b, #fde68a, #f59e0b); color: #1a1200; font-family: 'Barlow Condensed'; font-weight: 900; font-size: 34px; letter-spacing: .08em; padding: 6px 34px; border-radius: 999px; text-transform: uppercase; white-space: nowrap; }
  .cname { font-family: 'Barlow Condensed'; font-weight: 900; font-size: 78px; line-height: 1; text-transform: uppercase; margin-top: 10px; }
  .csub { font-size: 25px; color: #c9c9d4; margin-top: 2px; }
  .csub b { color: #fde68a; font-size: 34px; }
  .th { display: flex; align-items: center; gap: 14px; padding: 0 20px; font-size: 15px; font-weight: 700; letter-spacing: .12em; color: #8a8a98; text-transform: uppercase; }
  .rows { display: flex; flex-direction: column; gap: 7px; }
  .row { display: flex; align-items: center; gap: 14px; height: 79px; padding: 0 20px; border-radius: 18px; background: #131318; border: 1px solid rgba(255,255,255,.08); }
  .row.p1 { background: linear-gradient(90deg, rgba(250,204,21,.28), rgba(250,204,21,.04)); border-color: rgba(250,204,21,.75); }
  .row.p2, .row.p3 { background: linear-gradient(90deg, rgba(250,204,21,.11), rgba(250,204,21,0)); border-color: rgba(250,204,21,.3); }
  .pos { width: 46px; height: 46px; border-radius: 50%; background: #23232b; color: #cfcfd8; font-family: 'Barlow Condensed'; font-weight: 900; font-size: 31px; display: flex; align-items: center; justify-content: center; flex: none; }
  .p1 .pos, .p2 .pos, .p3 .pos { background: #f5c518; color: #141000; }
  .av { width: 58px; height: 58px; border-radius: 50%; object-fit: cover; flex: none; border: 2px solid rgba(255,255,255,.18); background: #23232b; }
  .ini { display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 24px; color: #cfcfd8; }
  .nm { flex: 1; min-width: 0; font-weight: 700; font-size: 29px; line-height: 1.1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .nm small { display: block; font-weight: 500; font-size: 16px; color: #8a8a98; overflow: hidden; text-overflow: ellipsis; }
  .col { width: 104px; text-align: center; flex: none; font-size: 23px; font-weight: 700; font-variant-numeric: tabular-nums; }
  .main { width: 150px; text-align: right; flex: none; font-family: 'Barlow Condensed'; font-weight: 900; font-size: 48px; font-variant-numeric: tabular-nums; }
  .th .col { font-size: 15px; } .th .main { font-family: 'DM Sans'; font-size: 15px; font-weight: 700; color: #fff; }
  .foot { margin-top: auto; text-align: center; }
  .foot .cta { display: inline-block; background: #15151b; border: 2px solid ${accent}; border-radius: 999px; padding: 11px 34px; font-size: 27px; font-weight: 700; }
  .foot p { color: #9a9aa8; font-size: 19px; margin-top: 9px; }
`

// Close-up for the big champion photo: [zoom, point to keep centred]. Only affects these flyers.
const ZOOM = { Haris: [1.28, '46% 20%'], Amarildo: [1.45, '55% 36%'], Remane: [1.14, '50% 62%'] }
const big = e => { const z = ZOOM[nick(e)]; return z && M[e]?.foto_url ? `<img src="${esc(M[e].foto_url)}" alt="" style="transform:scale(${z[0]});transform-origin:${z[1]}">` : av(e, 'photo') }

const page = ({ file, title, titleEm, subtitle, accent, glow, champEmail, champTag, champLine, head, rows }) => {
  const html = `<!doctype html><html lang="pt"><head><meta charset="utf-8"><title>${esc(title)} ${esc(titleEm)}</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700;800;900&family=DM+Sans:wght@400;500;600;700&display=swap">
<style>${base(accent, glow)}</style></head><body><div class="stripe"></div><div class="wrap">
  <div class="head"><div class="logo"><img src="../../public/logos/beira-f1.png" alt=""></div>
    <div class="brand">Beira F1 Fanatics<small>Beira, Moçambique · desde 2021</small></div>
    <div class="badge">✓ Final 2026</div></div>
  <div class="title"><h1>${esc(title)} <em>${esc(titleEm)}</em></h1><p>${esc(subtitle)}</p></div>
  <div class="champ"><div class="ring"><div class="face">${big(champEmail)}</div><div class="crown">👑</div></div>
    <div class="tag">🏆 ${esc(champTag)}</div>
    <div class="cname">${esc(nick(champEmail))}</div>
    <div class="csub">${champLine}</div></div>
  ${head}
  <div class="rows">${rows}</div>
  <div class="foot"><div class="cta">app.beiraf1fanatics.com</div><p>Obrigado por uma época fantástica! · Thank you for a fantastic season!</p></div>
</div></body></html>`
  const htmlPath = path.resolve(`docs/promo/final-${file}.html`)
  fs.writeFileSync(htmlPath, html)
  const out = path.resolve(`docs/entregas/final-2026-${file}.png`)
  const chrome = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(p => fs.existsSync(p))
  if (!chrome) { console.error('Chrome/Edge não encontrado'); process.exit(1) }
  execFileSync(chrome, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--window-size=1080,1920', '--virtual-time-budget=15000', `--screenshot=${out}`, pathToFileURL(htmlPath).href], { stdio: 'ignore' })
  console.log('Flyer:', out)
}

// ── 1. Triatlo (overall) ──
const t1 = triatlo[0]
page({
  file: 'triatlo', title: 'Campeão', titleEm: 'Triatlo', subtitle: 'Classificação final 2026 · Final standings',
  accent: '#e10600', glow: 'rgba(225,6,0,.45)', champEmail: t1.member_email, champTag: 'Campeão do Triatlo 2026',
  champLine: `<b>${Number(t1.global_score).toFixed(1)}</b> pontos · F1 Play, Fantasy e Predict`,
  head: `<div class="th"><span style="width:46px">#</span><span style="flex:1;padding-left:72px">Top 10</span><span class="col">Play</span><span class="col">Fantasy</span><span class="col">Predict</span><span class="main">Score</span></div>`,
  rows: triatlo.slice(0, 10).map(r => `<div class="row p${r.pos}"><div class="pos">${r.pos}</div>${av(r.member_email, 'av')}<div class="nm">${esc(nick(r.member_email))}</div>
    <div class="col">${fmt(r.play_pts ?? 0)}</div><div class="col">${fmt(r.fantasy_pts ?? 0)}</div><div class="col">${fmt(r.predict_pts ?? 0)}</div><div class="main">${Number(r.global_score).toFixed(1)}</div></div>`).join(''),
})

// ── 2..4. one per league ──
const league = ({ file, name, accent, glow, rank, unit }) => page({
  file, title: 'Campeão', titleEm: name, subtitle: 'Top 10 · classificação final 2026 · Final standings',
  accent, glow, champEmail: rank[0].email, champTag: `Campeão ${name} 2026`,
  champLine: `<b>${fmt(rank[0].pts)}</b> ${unit}${rank[0].sub ? ' · ' + esc(rank[0].sub) : ''}`,
  head: `<div class="th"><span style="width:46px">#</span><span style="flex:1;padding-left:72px">Membro</span><span class="main">Pontos</span></div>`,
  rows: rank.slice(0, 10).map(r => `<div class="row p${r.pos}"><div class="pos">${r.pos}</div>${av(r.email, 'av')}<div class="nm">${esc(nick(r.email))}${r.sub && r.sub !== nick(r.email) ? `<small>${esc(r.sub)}</small>` : ''}</div>
    <div class="main">${fmt(r.pts)}</div></div>`).join(''),
})
league({ file: 'f1-play', name: 'F1 Play', accent: '#3b82f6', glow: 'rgba(59,130,246,.42)', rank: playRank, unit: 'pontos na época' })
league({ file: 'f1-fantasy', name: 'Fantasy', accent: '#22c55e', glow: 'rgba(34,197,94,.38)', rank: fanRank, unit: 'pontos' })
league({ file: 'f1-predict', name: 'Predict', accent: '#a855f7', glow: 'rgba(168,85,247,.42)', rank: preRank, unit: 'pontos' })
