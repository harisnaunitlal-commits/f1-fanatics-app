export const dynamic = 'force-dynamic'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import GreetingsPanel from './GreetingsPanel'

export default async function GreetingsAdminPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user?.email) redirect('/auth/login')

  const { data: me } = await (supabase as any).from('members').select('is_admin').eq('email', user.email).single()
  if (!me?.is_admin) redirect('/')

  const { data: members } = await (supabase as any).from('members').select('language').eq('activo', true).not('email', 'is', null)
  const en = (members ?? []).filter((m: any) => m.language === 'en').length
  const total = (members ?? []).length

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <a href="/admin" className="text-gray-500 hover:text-white text-sm">← Admin</a>
        <h1 className="text-2xl font-bold mt-2">🎄 Saudações de Natal e Ano Novo</h1>
        <p className="text-gray-400 text-sm mt-1">Email de Boas Festas para todos os membros, na língua que cada um escolheu no perfil.</p>
      </div>
      <GreetingsPanel total={total} pt={total - en} en={en} />
    </div>
  )
}
