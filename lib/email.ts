import { Resend } from 'resend'

const getResend = () => new Resend(process.env.RESEND_API_KEY!)

const FROM = 'Beira F1 Fanatics <noreply@beiraf1fanatics.com>'

// ─── Prediction field labels for email ────────────────────────────────────────
const FIELD_LABELS: Record<string, string> = {
  p1_primeiro:  '🥇 1º Lugar',
  p1_segundo:   '🥈 2º Lugar',
  p1_terceiro:  '🥉 3º Lugar',
  p4_quarto:    '4º Lugar',
  p4_quinto:    '5º Lugar',
  p4_sexto:     '6º Lugar',
  p2_equipa:    'P2 · Equipa',
  p3_lap:       'P3 · Volta de Avanço',
  p5_duelo:     'P5 · Duelo 1',
  p6_duelo:     'P6 · Duelo 2',
  p7_duelo:     'P7 · Duelo 3',
  p8_margem:    'P8 · Margem de Vitória',
  p9_retire:    'P9 · First to Retire',
  p10_dotd:     'P10 · Driver of the Day',
  p11_fl:       'P11 · Volta Mais Rápida',
  p12_classif:  'P12 · Nº Classificados',
  p13_especial: 'P13 · Melhor do pelotão do meio',
  p14_sc:       'P14 · Safety Car',
  p15_outsider: 'P15 · Melhor do pelotão de trás',
}

const LOGO_URL = 'https://app.beiraf1fanatics.com/logos/beira-f1.png'

// ─── Base HTML wrapper ─────────────────────────────────────────────────────────
function baseHtml(content: string, useLogo = false, lang: 'pt' | 'en' = 'pt'): string {
  const headerIcon = useLogo
    ? `<div style="margin-bottom:14px;display:inline-block;background:#fff;border-radius:50%;width:80px;height:80px;overflow:hidden;line-height:80px;border:3px solid #e10600;box-shadow:0 0 0 3px #1a0000;">
        <img src="${LOGO_URL}" width="72" height="72" alt="Beira F1 Fanatics" style="display:block;border-radius:50%;">
       </div>`
    : `<div style="font-size:32px;margin-bottom:8px;">🏎️</div>`

  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Beira F1 Fanatics</title>
</head>
<body style="margin:0;padding:0;background:#0a0a0a;font-family:'Segoe UI',Arial,sans-serif;color:#e5e7eb;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#0a0a0a;padding:32px 16px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">
        <!-- Header -->
        <tr>
          <td style="background:#111;border-radius:16px 16px 0 0;padding:28px 32px;text-align:center;border-bottom:3px solid #e10600;">
            ${headerIcon}
            <div style="color:#e10600;font-size:22px;font-weight:900;letter-spacing:1px;">BEIRA F1 FANATICS</div>
            <div style="color:#6b7280;font-size:12px;margin-top:4px;">${lang === 'en' ? 'Beira, Mozambique · 2026 Season' : 'Beira, Moçambique · Temporada 2026'}</div>
          </td>
        </tr>
        <!-- Content -->
        <tr>
          <td style="background:#111827;padding:32px;border-radius:0 0 16px 16px;">
            ${content}
          </td>
        </tr>
        <!-- Footer -->
        <tr>
          <td style="padding:20px 32px;text-align:center;">
            <div style="color:#4b5563;font-size:12px;">
              Beira F1 Fanatics · ${lang === 'en' ? 'Founded 27 Mar 2021' : 'Fundada 27 Mar 2021'}<br>
              <a href="https://app.beiraf1fanatics.com" style="color:#e10600;text-decoration:none;">app.beiraf1fanatics.com</a>
            </div>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`
}

// ─── Email 1: Prediction Confirmation ─────────────────────────────────────────
export async function sendPredictionConfirmation({
  toEmail,
  toName,
  gpNome,
  gpEmoji,
  prediction,
  isEdit,
}: {
  toEmail: string
  toName: string
  gpNome: string
  gpEmoji: string
  prediction: Record<string, string | null>
  isEdit: boolean
}) {
  const fields = Object.entries(FIELD_LABELS)
    .map(([key, label]) => {
      const val = prediction[key]
      if (!val) return ''
      return `
        <tr>
          <td style="padding:8px 12px;color:#9ca3af;font-size:13px;border-bottom:1px solid #1f2937;">${label}</td>
          <td style="padding:8px 12px;color:#f9fafb;font-size:13px;font-weight:700;border-bottom:1px solid #1f2937;">${val}</td>
        </tr>`
    })
    .filter(Boolean)
    .join('')

  const action = isEdit ? 'Previsão Editada' : 'Previsão Submetida'
  const actionColor = isEdit ? '#f59e0b' : '#10b981'
  const now = new Date().toLocaleString('pt-MZ', {
    timeZone: 'Africa/Maputo',
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })

  const html = baseHtml(`
    <div style="text-align:center;margin-bottom:28px;">
      <div style="display:inline-block;background:${actionColor}22;color:${actionColor};font-size:13px;font-weight:700;padding:6px 18px;border-radius:999px;border:1px solid ${actionColor}44;margin-bottom:16px;">
        ✅ ${action}
      </div>
      <div style="font-size:28px;margin-bottom:6px;">${gpEmoji}</div>
      <h1 style="margin:0;color:#f9fafb;font-size:22px;font-weight:900;">Grande Prémio ${gpNome}</h1>
      <p style="color:#6b7280;font-size:13px;margin-top:8px;">Olá <strong style="color:#f9fafb;">${toName}</strong> — as tuas previsões foram guardadas com sucesso!</p>
      <p style="color:#4b5563;font-size:12px;margin-top:4px;">${now} · Hora de Moçambique</p>
    </div>

    <table width="100%" cellpadding="0" cellspacing="0" style="background:#0f172a;border-radius:12px;overflow:hidden;margin-bottom:24px;">
      <tr style="background:#1e293b;">
        <td style="padding:10px 12px;color:#6b7280;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1px;">Pergunta</td>
        <td style="padding:10px 12px;color:#6b7280;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1px;">A tua resposta</td>
      </tr>
      ${fields}
    </table>

    <div style="background:#1e293b;border-radius:12px;padding:16px 20px;text-align:center;">
      <p style="margin:0;color:#9ca3af;font-size:13px;">
        Podes editar as tuas previsões até ao início da corrida.<br>
        <a href="https://app.beiraf1fanatics.com/predict" style="color:#e10600;font-weight:700;text-decoration:none;">Editar previsões →</a>
      </p>
    </div>
  `)

  return getResend().emails.send({
    from: FROM,
    to: toEmail,
    subject: `${isEdit ? '✏️ Editado' : '✅ Confirmado'} — F1 Play · GP ${gpNome}`,
    html,
  })
}

// ─── Email 2: Triatlo Results (all 3 leagues) ─────────────────────────────────
export async function sendTriatloResults({
  toEmail,
  toName,
  gpNome,
  gpEmoji,
  // Global ranking
  globalPosition,
  totalMembers,
  globalScore,
  // F1 Play
  playGpPts,
  playTotalPts,
  playPosition,
  playBreakdown,
  // Fantasy
  fantasyGpPts,
  fantasyTotalPts,
  fantasyPosition,
  // Predict
  predictGpPts,
  predictTotalPts,
  predictPosition,
  // Podium (global)
  podium,
}: {
  toEmail: string
  toName: string
  gpNome: string
  gpEmoji: string
  globalPosition: number
  totalMembers: number
  globalScore: number
  playGpPts: number
  playTotalPts: number
  playPosition: number
  playBreakdown: { label: string; acertou: boolean; pts: number; playerAnswer?: string; correctAnswer?: string }[]
  fantasyGpPts: number
  fantasyTotalPts: number
  fantasyPosition: number
  predictGpPts: number
  predictTotalPts: number
  predictPosition: number
  podium: { pos: number; nome: string; score: number }[]
}) {
  const medal = globalPosition === 1 ? '🥇' : globalPosition === 2 ? '🥈' : globalPosition === 3 ? '🥉' : `#${globalPosition}`

  function leagueCard(icon: string, name: string, color: string, gpPts: number, totalPts: number, pos: number) {
    if (totalPts === 0 && gpPts === 0) return `
      <td width="33%" style="padding:0 4px;">
        <div style="background:#0f172a;border-radius:12px;padding:14px 10px;text-align:center;border:1px solid #1f2937;">
          <div style="font-size:20px;">${icon}</div>
          <div style="color:#374151;font-size:11px;font-weight:700;margin-top:4px;">${name}</div>
          <div style="color:#374151;font-size:12px;margin-top:8px;">—</div>
          <div style="color:#374151;font-size:10px;">Não participou</div>
        </div>
      </td>`
    return `
      <td width="33%" style="padding:0 4px;">
        <div style="background:#0f172a;border-radius:12px;padding:14px 10px;text-align:center;border:1px solid ${color}44;">
          <div style="font-size:20px;">${icon}</div>
          <div style="color:${color};font-size:11px;font-weight:700;margin-top:4px;">${name}</div>
          <div style="color:#f9fafb;font-size:20px;font-weight:900;margin-top:6px;">+${gpPts}</div>
          <div style="color:#6b7280;font-size:10px;">este GP</div>
          <div style="color:${color};font-size:12px;font-weight:700;margin-top:6px;">${totalPts} total</div>
          <div style="color:#6b7280;font-size:10px;">#${pos} no ranking</div>
        </div>
      </td>`
  }

  const breakdownRows = playBreakdown.filter(b => b.pts > 0 || true).map(b => `
    <tr>
      <td style="padding:6px 12px;color:#9ca3af;font-size:11px;border-bottom:1px solid #1f2937;">${b.label}</td>
      <td style="padding:6px 12px;text-align:center;font-size:13px;border-bottom:1px solid #1f2937;">${b.acertou ? '✅' : '❌'}</td>
      <td style="padding:6px 12px;text-align:right;color:${b.acertou ? '#10b981' : '#4b5563'};font-weight:700;font-size:11px;border-bottom:1px solid #1f2937;">+${b.pts}</td>
    </tr>`).join('')

  const podiumRows = podium.map(p => `
    <tr>
      <td style="padding:8px 12px;color:#f9fafb;font-size:13px;border-bottom:1px solid #1f2937;">
        ${p.pos === 1 ? '🥇' : p.pos === 2 ? '🥈' : '🥉'} ${p.nome}
      </td>
      <td style="padding:8px 12px;text-align:right;color:#fbbf24;font-weight:900;font-size:13px;border-bottom:1px solid #1f2937;">${p.score.toFixed(1)} gpts</td>
    </tr>`).join('')

  const html = baseHtml(`
    <!-- Header -->
    <div style="text-align:center;margin-bottom:24px;">
      <div style="font-size:36px;margin-bottom:8px;">${gpEmoji}</div>
      <h1 style="margin:0;color:#f9fafb;font-size:22px;font-weight:900;">Resultados — GP ${gpNome}</h1>
      <p style="color:#6b7280;font-size:13px;margin-top:6px;">Olá <strong style="color:#f9fafb;">${toName}</strong>! Aqui estão os teus resultados completos.</p>
    </div>

    <!-- Global position card -->
    <div style="background:linear-gradient(135deg,#1e1a00,#0f172a);border:2px solid #fbbf24;border-radius:16px;padding:20px;text-align:center;margin-bottom:20px;">
      <div style="color:#fbbf24;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:2px;margin-bottom:8px;">🏆 Triatlo Ranking</div>
      <div style="font-size:52px;font-weight:900;color:#fbbf24;line-height:1;">${medal}</div>
      <div style="color:#9ca3af;font-size:13px;margin-top:6px;">${globalPosition}º de ${totalMembers} membros</div>
      <div style="color:#f9fafb;font-size:28px;font-weight:900;margin-top:8px;">${globalScore.toFixed(1)} <span style="font-size:14px;color:#6b7280;">gpts</span></div>
    </div>

    <!-- 3 Leagues -->
    <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:20px;">
      <tr>
        ${leagueCard('🎮', 'F1 PLAY', '#e10600', playGpPts, playTotalPts, playPosition)}
        ${leagueCard('💰', 'FANTASY', '#8b5cf6', fantasyGpPts, fantasyTotalPts, fantasyPosition)}
        ${leagueCard('🎯', 'PREDICT', '#0ea5e9', predictGpPts, predictTotalPts, predictPosition)}
      </tr>
    </table>

    <!-- Triatlo podium -->
    <h3 style="color:#fbbf24;font-size:13px;font-weight:700;margin:0 0 10px;text-transform:uppercase;letter-spacing:1px;">🏆 Pódio Triatlo</h3>
    <table width="100%" cellpadding="0" cellspacing="0" style="background:#0f172a;border-radius:12px;overflow:hidden;margin-bottom:20px;">
      ${podiumRows}
    </table>

    ${playBreakdown.length > 0 ? `
    <!-- F1 Play breakdown -->
    <h3 style="color:#e10600;font-size:13px;font-weight:700;margin:0 0 10px;text-transform:uppercase;letter-spacing:1px;">🎮 F1 Play — Detalhe</h3>
    <table width="100%" cellpadding="0" cellspacing="0" style="background:#0f172a;border-radius:12px;overflow:hidden;margin-bottom:20px;">
      <tr style="background:#1e293b;">
        <td style="padding:8px 12px;color:#6b7280;font-size:10px;font-weight:700;text-transform:uppercase;">Pergunta</td>
        <td style="padding:8px 12px;text-align:center;color:#6b7280;font-size:10px;font-weight:700;">Resultado</td>
        <td style="padding:8px 12px;text-align:right;color:#6b7280;font-size:10px;font-weight:700;">Pts</td>
      </tr>
      ${breakdownRows}
    </table>` : ''}

    <div style="text-align:center;">
      <a href="https://app.beiraf1fanatics.com/ranking" style="display:inline-block;background:#e10600;color:#fff;font-weight:700;font-size:14px;padding:12px 28px;border-radius:10px;text-decoration:none;">
        Ver Triatlo Ranking →
      </a>
    </div>
  `)

  return getResend().emails.send({
    from: FROM,
    to: toEmail,
    subject: `${medal} GP ${gpNome} — Os teus resultados Triatlo`,
    html,
  })
}

// ─── Email 3: Birthday Congratulations ────────────────────────────────────────
export async function sendBirthdayEmail({
  toEmail,
  toName,
  nickname,
  idade,
  membroDesde,
  totalPlayPts,
}: {
  toEmail: string
  toName: string
  nickname: string
  idade: number | null
  membroDesde: string | null
  totalPlayPts: number
}) {
  const idadeStr = idade ? `${idade} anos` : null
  const membroStr = membroDesde
    ? new Date(membroDesde).toLocaleDateString('pt-MZ', { year: 'numeric', month: 'long', timeZone: 'Africa/Maputo' })
    : null

  const html = baseHtml(`
    <!-- Birthday header -->
    <div style="text-align:center;margin-bottom:20px;">
      <div style="font-size:52px;margin-bottom:10px;line-height:1;">🎂</div>
      <div style="background:linear-gradient(135deg,#7f0000,#e10600,#ff6b35);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;font-size:34px;font-weight:900;letter-spacing:2px;line-height:1.1;">
        PARABÉNS!
      </div>
      <div style="color:#fbbf24;font-size:24px;font-weight:900;margin-top:8px;">${toName}! 🏎️</div>
      ${idadeStr ? `<div style="color:#6b7280;font-size:14px;margin-top:6px;">${idadeStr} de grandes momentos</div>` : ''}
    </div>

    <!-- FELIZ ANIVERSÁRIO destaque -->
    <div style="background:#1a0000;border:2px solid #e10600;border-radius:14px;padding:18px 24px;text-align:center;margin-bottom:22px;">
      <div style="font-size:20px;margin-bottom:6px;">🎉 🏁 🎉</div>
      <div style="color:#fbbf24;font-size:26px;font-weight:900;letter-spacing:3px;text-shadow:0 2px 8px rgba(251,191,36,0.3);">
        FELIZ ANIVERSÁRIO!
      </div>
    </div>

    <!-- Celebration banner -->
    <div style="background:linear-gradient(135deg,#1a0000,#1e1a00,#0f1f0f);border:2px solid #fbbf2466;border-radius:16px;padding:22px;text-align:center;margin-bottom:24px;">
      <div style="font-size:22px;margin-bottom:10px;">✨ 🎊 ✨ 🎊 ✨</div>
      <p style="color:#f9fafb;font-size:15px;font-weight:700;margin:0 0 8px;">
        De toda a Comunidade Beira F1 Fanatics,
      </p>
      <p style="color:#d1d5db;font-size:14px;margin:0;line-height:1.65;">
        desejamos-te um feliz aniversário cheio de velocidade,<br>
        adrenalina e muitos pódios esta temporada!
      </p>
    </div>

    <!-- Stats card -->
    <div style="background:#0f172a;border-radius:12px;overflow:hidden;margin-bottom:24px;">
      <div style="background:#1e293b;padding:10px 16px;">
        <span style="color:#6b7280;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1px;">🏎️ O teu percurso na liga</span>
      </div>
      <table width="100%" cellpadding="0" cellspacing="0">
        ${membroStr ? `
        <tr>
          <td style="padding:12px 16px;color:#9ca3af;font-size:13px;border-bottom:1px solid #1f2937;">Membro desde</td>
          <td style="padding:12px 16px;text-align:right;color:#f9fafb;font-size:13px;font-weight:700;border-bottom:1px solid #1f2937;">${membroStr}</td>
        </tr>` : ''}
        <tr>
          <td style="padding:12px 16px;color:#9ca3af;font-size:13px;border-bottom:1px solid #1f2937;">Nickname</td>
          <td style="padding:12px 16px;text-align:right;color:#e10600;font-size:13px;font-weight:900;border-bottom:1px solid #1f2937;">${nickname}</td>
        </tr>
        ${totalPlayPts > 0 ? `
        <tr>
          <td style="padding:12px 16px;color:#9ca3af;font-size:13px;">Pontos F1 Play</td>
          <td style="padding:12px 16px;text-align:right;color:#fbbf24;font-size:15px;font-weight:900;">${totalPlayPts} pts</td>
        </tr>` : ''}
      </table>
    </div>

    <!-- F1 birthday message -->
    <div style="background:#111827;border-left:4px solid #e10600;border-radius:4px 12px 12px 4px;padding:16px 20px;margin-bottom:24px;">
      <p style="color:#d1d5db;font-size:14px;margin:0;line-height:1.7;font-style:italic;">
        "Que este novo ano seja como uma corrida perfeita: com um bom passo na qualificação,
        uma estratégia imbatível e um pódio bem merecido! 🏆"
      </p>
    </div>

    <!-- CTA button -->
    <div style="text-align:center;">
      <a href="https://app.beiraf1fanatics.com" style="display:inline-block;background:#e10600;color:#fff;font-weight:700;font-size:14px;padding:14px 32px;border-radius:10px;text-decoration:none;letter-spacing:0.5px;">
        🏎️ Entrar na liga →
      </a>
    </div>
  `, true)

  return getResend().emails.send({
    from: FROM,
    to: toEmail,
    subject: `🎂 Parabéns, ${toName}! Feliz Aniversário da Beira F1 Fanatics 🏎️`,
    html,
  })
}

// ─── Build payload for batch sending ──────────────────────────────────────────
export function buildTriatloEmailPayload(params: Parameters<typeof sendTriatloResults>[0] & {
  playGpRanking: { pos: number; nome: string; pts: number; email: string }[]
  currentEmail: string
  isTest?: boolean
}) {
  const {
    toEmail, toName, gpNome, gpEmoji,
    globalPosition, totalMembers, globalScore,
    playGpPts, playTotalPts, playPosition, playBreakdown,
    fantasyGpPts, fantasyTotalPts, fantasyPosition,
    predictGpPts, predictTotalPts, predictPosition,
    podium, playGpRanking, currentEmail, isTest,
  } = params

  const medal = globalPosition === 1 ? '🥇' : globalPosition === 2 ? '🥈' : globalPosition === 3 ? '🥉' : `#${globalPosition}`

  const html = buildTriatloHtml({
    toName, gpNome, gpEmoji, medal,
    globalPosition, totalMembers, globalScore,
    playGpPts, playTotalPts, playPosition, playBreakdown,
    fantasyGpPts, fantasyTotalPts, fantasyPosition,
    predictGpPts, predictTotalPts, predictPosition,
    podium, playGpRanking, currentPlayerEmail: currentEmail,
  })

  const now = new Date().toLocaleTimeString('pt-MZ', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Maputo' })
  const subject = isTest
    ? `📧 [TESTE ${now}] ${medal} GP ${gpNome} — Os teus resultados Triatlo`
    : `${medal} GP ${gpNome} — Os teus resultados Triatlo`

  return {
    from: FROM,
    to: toEmail,
    subject,
    html,
  }
}

// ─── Shared HTML builder ───────────────────────────────────────────────────────
function buildTriatloHtml({
  toName, gpNome, gpEmoji, medal,
  globalPosition, totalMembers, globalScore,
  playGpPts, playTotalPts, playPosition, playBreakdown,
  fantasyGpPts, fantasyTotalPts, fantasyPosition,
  predictGpPts, predictTotalPts, predictPosition,
  podium, playGpRanking, currentPlayerEmail,
}: {
  toName: string; gpNome: string; gpEmoji: string; medal: string
  globalPosition: number; totalMembers: number; globalScore: number
  playGpPts: number; playTotalPts: number; playPosition: number
  playBreakdown: { label: string; acertou: boolean; pts: number; playerAnswer?: string; correctAnswer?: string }[]
  fantasyGpPts: number; fantasyTotalPts: number; fantasyPosition: number
  predictGpPts: number; predictTotalPts: number; predictPosition: number
  podium: { pos: number; nome: string; score: number }[]
  playGpRanking: { pos: number; nome: string; pts: number; email: string }[]
  currentPlayerEmail: string
}) {
  function leagueCard(icon: string, name: string, color: string, gpPts: number, totalPts: number, pos: number) {
    if (totalPts === 0 && gpPts === 0) return `
      <td width="33%" style="padding:0 4px;">
        <div style="background:#0f172a;border-radius:12px;padding:14px 10px;text-align:center;border:1px solid #1f2937;">
          <div style="font-size:20px;">${icon}</div>
          <div style="color:#374151;font-size:11px;font-weight:700;margin-top:4px;">${name}</div>
          <div style="color:#374151;font-size:12px;margin-top:8px;">—</div>
          <div style="color:#374151;font-size:10px;">Não participou</div>
        </div>
      </td>`
    return `
      <td width="33%" style="padding:0 4px;">
        <div style="background:#0f172a;border-radius:12px;padding:14px 10px;text-align:center;border:1px solid ${color}44;">
          <div style="font-size:20px;">${icon}</div>
          <div style="color:${color};font-size:11px;font-weight:700;margin-top:4px;">${name}</div>
          <div style="color:#f9fafb;font-size:20px;font-weight:900;margin-top:6px;">+${gpPts}</div>
          <div style="color:#6b7280;font-size:10px;">este GP</div>
          <div style="color:${color};font-size:12px;font-weight:700;margin-top:6px;">${totalPts} total</div>
          <div style="color:#6b7280;font-size:10px;">#${pos} no ranking</div>
        </div>
      </td>`
  }

  const breakdownRows = playBreakdown.map(b => {
    const pColor = b.acertou ? '#10b981' : '#f9fafb'
    return `
    <tr>
      <td style="padding:6px 10px;color:#9ca3af;font-size:11px;border-bottom:1px solid #1f2937;width:26%;">${b.label}</td>
      <td style="padding:6px 10px;color:${pColor};font-size:11px;font-weight:700;border-bottom:1px solid #1f2937;width:24%;">${b.playerAnswer || '—'}</td>
      <td style="padding:6px 10px;color:#fbbf24;font-size:11px;font-weight:700;border-bottom:1px solid #1f2937;width:24%;">${b.correctAnswer || '—'}</td>
      <td style="padding:6px 8px;text-align:center;font-size:12px;border-bottom:1px solid #1f2937;width:12%;">${b.acertou ? '✅' : '❌'}</td>
      <td style="padding:6px 8px;text-align:right;color:${b.acertou ? '#10b981' : '#4b5563'};font-weight:700;font-size:11px;border-bottom:1px solid #1f2937;width:14%;">+${b.pts}</td>
    </tr>`
  }).join('')

  const podiumRows = podium.map(p => `
    <tr>
      <td style="padding:8px 12px;color:#f9fafb;font-size:13px;border-bottom:1px solid #1f2937;">
        ${p.pos === 1 ? '🥇' : p.pos === 2 ? '🥈' : '🥉'} ${p.nome}
      </td>
      <td style="padding:8px 12px;text-align:right;color:#fbbf24;font-weight:900;font-size:13px;border-bottom:1px solid #1f2937;">${p.score.toFixed(1)} gpts</td>
    </tr>`).join('')

  return baseHtml(`
    <div style="text-align:center;margin-bottom:24px;">
      <div style="font-size:36px;margin-bottom:8px;">${gpEmoji}</div>
      <h1 style="margin:0;color:#f9fafb;font-size:22px;font-weight:900;">Resultados — GP ${gpNome}</h1>
      <p style="color:#6b7280;font-size:13px;margin-top:6px;">Olá <strong style="color:#f9fafb;">${toName}</strong>! Aqui estão os teus resultados completos.</p>
    </div>
    <div style="background:linear-gradient(135deg,#1e1a00,#0f172a);border:2px solid #fbbf24;border-radius:16px;padding:20px;text-align:center;margin-bottom:20px;">
      <div style="color:#fbbf24;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:2px;margin-bottom:8px;">🏆 Triatlo Ranking</div>
      <div style="font-size:52px;font-weight:900;color:#fbbf24;line-height:1;">${medal}</div>
      <div style="color:#9ca3af;font-size:13px;margin-top:6px;">${globalPosition}º de ${totalMembers} membros</div>
      <div style="color:#f9fafb;font-size:28px;font-weight:900;margin-top:8px;">${globalScore.toFixed(1)} <span style="font-size:14px;color:#6b7280;">gpts</span></div>
    </div>
    <h3 style="color:#fbbf24;font-size:13px;font-weight:700;margin:0 0 10px;text-transform:uppercase;letter-spacing:1px;">🏆 Pódio Triatlo</h3>
    <table width="100%" cellpadding="0" cellspacing="0" style="background:#0f172a;border-radius:12px;overflow:hidden;margin-bottom:20px;">
      ${podiumRows}
    </table>
    <h3 style="color:#9ca3af;font-size:13px;font-weight:700;margin:0 0 10px;text-transform:uppercase;letter-spacing:1px;">📊 Os teus pontos</h3>
    <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:20px;">
      <tr>
        ${leagueCard('🎮', 'F1 PLAY', '#e10600', playGpPts, playTotalPts, playPosition)}
        ${leagueCard('💰', 'FANTASY', '#8b5cf6', fantasyGpPts, fantasyTotalPts, fantasyPosition)}
        ${leagueCard('🎯', 'PREDICT', '#0ea5e9', predictGpPts, predictTotalPts, predictPosition)}
      </tr>
    </table>
    ${playBreakdown.length > 0 ? `
    <h3 style="color:#e10600;font-size:13px;font-weight:700;margin:0 0 10px;text-transform:uppercase;letter-spacing:1px;">🎮 F1 Play — Detalhe</h3>
    <table width="100%" cellpadding="0" cellspacing="0" style="background:#1c1a08;border:2px solid #fbbf2455;border-radius:12px;margin-bottom:10px;">
      <tr>
        <td style="padding:14px 18px;color:#9ca3af;font-size:13px;">Os teus pontos neste GP</td>
        <td style="padding:14px 18px;text-align:right;color:#fbbf24;font-size:28px;font-weight:900;line-height:1;">+${playGpPts} <span style="font-size:13px;color:#6b7280;font-weight:400;">pts</span></td>
      </tr>
    </table>
    <table width="100%" cellpadding="0" cellspacing="0" style="background:#0f172a;border-radius:12px;overflow:hidden;margin-bottom:20px;">
      <tr style="background:#1e293b;">
        <td style="padding:8px 10px;color:#6b7280;font-size:10px;font-weight:700;text-transform:uppercase;width:26%;">Pergunta</td>
        <td style="padding:8px 10px;color:#10b981;font-size:10px;font-weight:700;text-transform:uppercase;width:24%;">A tua resposta</td>
        <td style="padding:8px 10px;color:#fbbf24;font-size:10px;font-weight:700;text-transform:uppercase;width:24%;">Resposta correcta</td>
        <td style="padding:8px 8px;text-align:center;color:#6b7280;font-size:10px;width:12%;"></td>
        <td style="padding:8px 8px;text-align:right;color:#6b7280;font-size:10px;font-weight:700;text-transform:uppercase;width:14%;">Pts</td>
      </tr>
      ${breakdownRows}
    </table>` : ''}

    ${playGpRanking.length > 0 ? `
    <h3 style="color:#e10600;font-size:13px;font-weight:700;margin:0 0 10px;text-transform:uppercase;letter-spacing:1px;">🏁 F1 Play — Ranking do GP</h3>
    <table width="100%" cellpadding="0" cellspacing="0" style="background:#0f172a;border-radius:12px;overflow:hidden;margin-bottom:20px;">
      <tr style="background:#1e293b;">
        <td style="padding:8px 12px;color:#6b7280;font-size:10px;font-weight:700;text-transform:uppercase;width:36px;">#</td>
        <td style="padding:8px 12px;color:#6b7280;font-size:10px;font-weight:700;text-transform:uppercase;">Piloto</td>
        <td style="padding:8px 12px;text-align:right;color:#6b7280;font-size:10px;font-weight:700;text-transform:uppercase;">Pts GP</td>
      </tr>
      ${playGpRanking.map(r => {
        const isMe = r.email === currentPlayerEmail
        const rowBg   = isMe ? 'background:#1c1a08;' : ''
        const posColor = isMe ? '#fbbf24' : '#6b7280'
        const nameColor = isMe ? '#fbbf24' : '#f9fafb'
        const nameBold  = isMe ? 'font-weight:900;' : ''
        const ptsColor  = isMe ? '#fbbf24' : '#e10600'
        const medal = r.pos === 1 ? '🥇 ' : r.pos === 2 ? '🥈 ' : r.pos === 3 ? '🥉 ' : ''
        return `<tr style="${rowBg}">
          <td style="padding:7px 12px;color:${posColor};font-size:12px;font-weight:700;border-bottom:1px solid #1f2937;">${r.pos}º</td>
          <td style="padding:7px 12px;color:${nameColor};font-size:12px;${nameBold}border-bottom:1px solid #1f2937;">${medal}${r.nome}${isMe ? ' &larr; Tu' : ''}</td>
          <td style="padding:7px 12px;text-align:right;color:${ptsColor};font-size:13px;font-weight:900;border-bottom:1px solid #1f2937;">${r.pts}</td>
        </tr>`
      }).join('')}
    </table>` : ''}

    <div style="text-align:center;">
      <a href="https://app.beiraf1fanatics.com/ranking" style="display:inline-block;background:#e10600;color:#fff;font-weight:700;font-size:14px;padding:12px 28px;border-radius:10px;text-decoration:none;">
        Ver Triatlo Ranking →
      </a>
    </div>
  `)
}

// ─── Email 4: Christmas and New Year greetings (to every member, in their own language) ─────────────────────
const escHtml = (v: string) => v.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] as string))

const GREETINGS = {
  pt: {
    subject: '🎄 Feliz Natal e um Próspero Ano Novo — Beira F1 Fanatics 🏁',
    pre: 'Boas Festas da família Beira F1 Fanatics',
    merry: 'Feliz Natal',
    andNew: 'e um Próspero Ano Novo',
    p1: 'Antes de qualquer pódio, queremos dizer-te uma coisa simples: <strong style="color:#fbbf24;">obrigado</strong>. Obrigado por fazeres parte desta família que a Fórmula 1 nos deu — pelas previsões, pelas gargalhadas, pelas discussões amigáveis e por cada domingo de corrida vivido em conjunto.',
    p2: 'Neste Natal, desejamos que a tua mesa esteja cheia, a tua casa em paz e o teu coração agradecido. Que possas abraçar quem mais amas, recordar com carinho quem já não está e partilhar o que temos de melhor: tempo, saúde e união. Seja qual for a forma como celebras esta quadra, que seja com amor e gratidão.',
    quote: '“Na vida, como na F1, ninguém vence sozinho: por trás de cada pódio há uma equipa — e a melhor equipa é sempre a família.”',
    boxTitle: 'Boletim da Direcção de Corrida · Edição de Natal',
    notes: [
      ['🟡', '<strong>Bandeira amarela na sobremesa:</strong> reduzir a velocidade à terceira fatia de bolo.'],
      ['⚖️', '<strong>5 segundos de penalização</strong> a quem ultrapassar os limites da mesa (<em>track limits!</em>).'],
      ['🚗', '<strong>Safety Car em pista</strong> sempre que um familiar começar a explicar a estratégia de pneus a meio da ceia.'],
      ['🔧', '<strong>Pit stop obrigatório</strong> depois do almoço: troca de pneus (chinelos) e uma sesta de, no mínimo, 20 minutos.'],
      ['🏁', '<strong>Regime de parc fermé:</strong> ninguém mexe no último pastel sem autorização da direcção.'],
    ],
    champs: 'Os nossos campeões de 2026',
    champRows: [['Triatlo', 'Haris'], ['F1 Play', 'Amarildo'], ['F1 Fantasy', 'Remane'], ['F1 Predict', 'Haris']],
    champNote: 'Parabéns a todos — e a todos os que lutaram até à última volta!',
    lights: 'Rumo a 2027',
    lightsOut: 'LIGHTS OUT…',
    p3: 'A nossa grelha já está a aquecer os pneus para 2027: mais previsões, mais telemetria ao vivo, mais emoção — e a plataforma já fala português e inglês, para que ninguém fique de fora.',
    wish: 'Que 2027 te traga saúde, paz, união e prosperidade — a ti e a todos os que amas.',
    boas: 'Boas Festas! 🎄✨',
    regards: 'Com carinho,',
    role: 'Fundador · Beira F1 Fanatics',
    ps: '<strong>P.S.</strong> Sim, o campeão do Triatlo 2026 é quem está a escrever este email. Prometo ser humilde… até à primeira corrida de 2027. 🏆😉',
    cta: '🏎️ Visitar a plataforma →',
  },
  en: {
    subject: '🎄 Merry Christmas and a Prosperous New Year — Beira F1 Fanatics 🏁',
    pre: 'Season’s greetings from the Beira F1 Fanatics family',
    merry: 'Merry Christmas',
    andNew: 'and a Prosperous New Year',
    p1: 'Before any podium, we want to tell you something simple: <strong style="color:#fbbf24;">thank you</strong>. Thank you for being part of this family that Formula 1 gave us — for the predictions, the laughs, the friendly arguments and every race Sunday we lived together.',
    p2: 'This Christmas, we wish your table to be full, your home at peace and your heart grateful. May you hug the people you love most, remember fondly those who are no longer with us and share the best we have: time, health and togetherness. However you celebrate this season, may it be with love and gratitude.',
    quote: '“In life, as in F1, nobody wins alone: behind every podium there is a team — and the best team is always the family.”',
    boxTitle: 'Race Control Bulletin · Christmas Edition',
    notes: [
      ['🟡', '<strong>Yellow flag at dessert:</strong> slow down at the third slice of cake.'],
      ['⚖️', '<strong>5-second penalty</strong> for anyone exceeding the limits of the table (<em>track limits!</em>).'],
      ['🚗', '<strong>Safety Car on track</strong> whenever a relative starts explaining tyre strategy in the middle of dinner.'],
      ['🔧', '<strong>Mandatory pit stop</strong> after lunch: tyre change (slippers) and a nap of at least 20 minutes.'],
      ['🏁', '<strong>Parc fermé rules:</strong> nobody touches the last pastry without the stewards’ permission.'],
    ],
    champs: 'Our 2026 champions',
    champRows: [['Triathlon', 'Haris'], ['F1 Play', 'Amarildo'], ['F1 Fantasy', 'Remane'], ['F1 Predict', 'Haris']],
    champNote: 'Congratulations to all — and to everyone who fought until the last lap!',
    lights: 'Road to 2027',
    lightsOut: 'LIGHTS OUT…',
    p3: 'Our grid is already warming up the tyres for 2027: more predictions, more live telemetry, more excitement — and the platform now speaks Portuguese and English, so nobody is left out.',
    wish: 'May 2027 bring you health, peace, togetherness and prosperity — to you and to everyone you love.',
    boas: 'Happy Holidays! 🎄✨',
    regards: 'With warm wishes,',
    role: 'Founder · Beira F1 Fanatics',
    ps: '<strong>P.S.</strong> Yes, the 2026 Triathlon champion is the one writing this email. I promise to be humble… until the first race of 2027. 🏆😉',
    cta: '🏎️ Visit the platform →',
  },
} as const

export function buildSeasonGreetings(lang: 'pt' | 'en', name: string) {
  const c = GREETINGS[lang]
  const gold = '#d4af37'
  const html = baseHtml(`
    <!-- hidden preview text -->
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${c.pre}</div>

    <!-- Hero -->
    <div style="text-align:center;padding:10px 0 22px;">
      <div style="font-size:15px;letter-spacing:10px;color:${gold};margin-bottom:12px;">✦ ✦ ✦</div>
      <div style="font-size:46px;line-height:1;margin-bottom:10px;">🎄</div>
      <div style="font-family:Georgia,'Times New Roman',serif;color:#fef3c7;font-size:40px;font-weight:700;letter-spacing:1px;line-height:1.1;">${c.merry}</div>
      <div style="font-family:Georgia,'Times New Roman',serif;color:${gold};font-size:21px;font-style:italic;margin-top:8px;">${c.andNew}</div>
      <div style="margin:18px auto 0;width:140px;border-top:2px solid ${gold};"></div>
      <div style="color:#6b7280;font-size:12px;letter-spacing:4px;margin-top:10px;">2026  ·  2027</div>
    </div>

    <p style="color:#f9fafb;font-size:17px;font-weight:700;margin:6px 0 14px;">${escHtml(name)},</p>
    <p style="color:#d1d5db;font-size:15px;line-height:1.75;margin:0 0 14px;">${c.p1}</p>
    <p style="color:#d1d5db;font-size:15px;line-height:1.75;margin:0 0 20px;">${c.p2}</p>

    <!-- Quote -->
    <div style="border-left:4px solid ${gold};background:#0f172a;border-radius:4px 12px 12px 4px;padding:16px 20px;margin:0 0 26px;">
      <p style="color:#fef3c7;font-family:Georgia,'Times New Roman',serif;font-size:16px;font-style:italic;line-height:1.7;margin:0;">${c.quote}</p>
    </div>

    <!-- Race Control bulletin -->
    <div style="background:#0b0f19;border:1px solid #fbbf2455;border-radius:14px;overflow:hidden;margin:0 0 26px;">
      <div style="background:#1f1500;padding:11px 18px;border-bottom:1px solid #fbbf2455;">
        <span style="color:#fbbf24;font-size:12px;font-weight:800;letter-spacing:1.5px;text-transform:uppercase;">🚦 ${c.boxTitle}</span>
      </div>
      <table width="100%" cellpadding="0" cellspacing="0">
        ${c.notes.map(([icon, text], i) => `
        <tr>
          <td style="width:44px;padding:12px 0 12px 16px;font-size:20px;vertical-align:top;${i < c.notes.length - 1 ? 'border-bottom:1px solid #1f2937;' : ''}">${icon}</td>
          <td style="padding:12px 16px 12px 8px;color:#d1d5db;font-size:14px;line-height:1.6;${i < c.notes.length - 1 ? 'border-bottom:1px solid #1f2937;' : ''}">${text}</td>
        </tr>`).join('')}
      </table>
    </div>

    <!-- Champions -->
    <div style="background:linear-gradient(135deg,#1a1200,#111827);border:1px solid ${gold}88;border-radius:14px;padding:18px 20px;margin:0 0 26px;">
      <div style="text-align:center;color:${gold};font-size:12px;font-weight:800;letter-spacing:2px;text-transform:uppercase;margin-bottom:12px;">🏆 ${c.champs}</div>
      <table width="100%" cellpadding="0" cellspacing="0">
        ${c.champRows.map(([league, who]) => `
        <tr>
          <td style="padding:7px 0;color:#9ca3af;font-size:13px;border-bottom:1px solid #2a2a2a;">${league}</td>
          <td style="padding:7px 0;text-align:right;color:#fef3c7;font-size:15px;font-weight:800;border-bottom:1px solid #2a2a2a;">👑 ${who}</td>
        </tr>`).join('')}
      </table>
      <div style="text-align:center;color:#9ca3af;font-size:12px;margin-top:12px;font-style:italic;">${c.champNote}</div>
    </div>

    <!-- 2027 -->
    <div style="text-align:center;margin:0 0 8px;">
      <div style="color:#6b7280;font-size:12px;font-weight:700;letter-spacing:3px;text-transform:uppercase;">${c.lights}</div>
      <div style="font-size:26px;letter-spacing:6px;margin:10px 0 6px;">🔴🔴🔴🔴🔴</div>
      <div style="font-family:Georgia,'Times New Roman',serif;color:#f9fafb;font-size:22px;font-weight:700;letter-spacing:3px;">${c.lightsOut}</div>
    </div>
    <p style="color:#d1d5db;font-size:15px;line-height:1.75;margin:14px 0 18px;text-align:center;">${c.p3}</p>

    <!-- Wish and signature -->
    <p style="color:#f9fafb;font-size:16px;line-height:1.7;margin:0 0 6px;text-align:center;">${c.wish}</p>
    <p style="color:${gold};font-family:Georgia,'Times New Roman',serif;font-size:24px;font-weight:700;margin:6px 0 20px;text-align:center;">${c.boas}</p>

    <div style="text-align:center;margin-bottom:22px;">
      <div style="color:#9ca3af;font-size:14px;">${c.regards}</div>
      <div style="color:#f9fafb;font-family:Georgia,'Times New Roman',serif;font-size:19px;font-style:italic;margin-top:6px;">Harishkumar Naunitlal</div>
      <div style="color:#6b7280;font-size:12px;margin-top:2px;">${c.role}</div>
    </div>

    <div style="text-align:center;margin-bottom:22px;">
      <a href="https://app.beiraf1fanatics.com" style="display:inline-block;background:#e10600;color:#fff;font-weight:700;font-size:14px;padding:14px 32px;border-radius:10px;text-decoration:none;letter-spacing:0.5px;">${c.cta}</a>
    </div>

    <p style="color:#6b7280;font-size:12px;line-height:1.6;margin:0;text-align:center;border-top:1px solid #1f2937;padding-top:14px;">${c.ps}</p>
  `, true, lang)
  return { subject: c.subject, html }
}

export async function sendSeasonGreetings({ toEmail, toName, lang }: { toEmail: string; toName: string; lang: 'pt' | 'en' }) {
  const { subject, html } = buildSeasonGreetings(lang, toName)
  return getResend().emails.send({ from: FROM, to: toEmail, subject, html })
}
