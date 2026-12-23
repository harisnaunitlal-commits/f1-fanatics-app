import { createClient } from '@/lib/supabase/server'
import { createClient as createAdminClient } from '@supabase/supabase-js'
import { buildSeasonGreetings } from '@/lib/email'
import { Resend } from 'resend'
import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

const FROM = 'Beira F1 Fanatics <noreply@beiraf1fanatics.com>'

// Christmas / New Year email. mode "test" sends only to the admin who clicked; mode "all" sends to every active member
// in the language saved in their profile. Nothing is sent unless an admin presses the button.
export async function POST(req: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user?.email) return NextResponse.json({ error: 'Não autenticado.' }, { status: 401 })

  const { data: me } = await (supabase as any).from('members').select('is_admin').eq('email', user.email).single()
  if (!me?.is_admin) return NextResponse.json({ error: 'Acesso negado.' }, { status: 403 })

  const { mode } = await req.json().catch(() => ({ mode: 'test' }))
  const admin = createAdminClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { autoRefreshToken: false, persistSession: false } })

  let q = admin.from('members').select('email, nome_completo, nickname, language, activo').eq('activo', true).not('email', 'is', null)
  if (mode !== 'all') q = q.eq('email', user.email)
  const { data: members, error } = await q
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  const payloads = (members ?? []).map((m: any) => {
    const lang = m.language === 'en' ? 'en' : 'pt'
    const { subject, html } = buildSeasonGreetings(lang, m.nome_completo?.split(' ')[0] ?? m.nickname)
    return { from: FROM, to: m.email as string, subject: mode === 'all' ? subject : '[TESTE] ' + subject, html }
  })
  if (payloads.length === 0) return NextResponse.json({ sent: 0, total: 0 })

  // Resend accepts up to 100 emails per batch
  const resend = new Resend(process.env.RESEND_API_KEY!)
  let sent = 0
  const errors: string[] = []
  for (let i = 0; i < payloads.length; i += 100) {
    const chunk = payloads.slice(i, i + 100)
    const { data, error: e } = await resend.batch.send(chunk)
    if (e) errors.push(e.message)
    else sent += (data as any)?.data?.length ?? chunk.length
  }
  return NextResponse.json({ sent, total: payloads.length, mode: mode === 'all' ? 'all' : 'test', errors })
}
