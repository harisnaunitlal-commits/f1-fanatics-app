'use client'

import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { useI18n } from '@/components/LangProvider'

export default function SignOutButton() {
  const router = useRouter()
  const { t } = useI18n()
  const supabase = createClient()

  async function signOut() {
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  return (
    <button onClick={signOut} className="btn-secondary text-sm py-2 px-4">
      {t('pr.signOut')}
    </button>
  )
}
