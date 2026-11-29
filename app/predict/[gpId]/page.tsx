export const dynamic = 'force-dynamic'

import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import { isDeadlinePassed, isBeforeFP1 } from '@/lib/scoring'
import PredictForm from './PredictForm'
import { getEffectiveGpConfig } from '@/lib/gp-config'
import QualifyingLocked from '@/components/QualifyingLocked'
import { getGpHistory } from '@/lib/gp-history'
import { getT } from '@/lib/i18n/server'
import { gpName } from '@/lib/i18n'

export default async function PredictGpPage({ params }: { params: { gpId: string } }) {
  const { t, lang } = await getT()
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user?.email) redirect('/auth/login')

  const gpId = parseInt(params.gpId)
  if (isNaN(gpId)) notFound()

  const { data: gp } = await (supabase as any)
    .from('gp_calendar').select('*').eq('id', gpId).single()
  if (!gp) notFound()

  if (isDeadlinePassed(gp.deadline_play)) {
    const [{ data: existing }, config] = await Promise.all([
      (supabase as any).from('predictions').select('*').eq('member_email', user.email).eq('gp_id', gpId).single(),
      getEffectiveGpConfig(supabase, gpId, gp.round),
    ])
    if (!existing) {
      return (
        <div className="max-w-lg mx-auto mt-16 text-center">
          <div className="text-5xl mb-4">🏁</div>
          <h1 className="text-2xl font-bold mb-2">{t('pg.closedTitle')}</h1>
          <p className="text-gray-400">
            {t('pg.closedBody', { flag: gp.emoji_bandeira ?? '', gp: gpName(lang, gp.nome) })}
          </p>
          <a href="/predict" className="btn-primary inline-block mt-6">{t('common.seeOtherGps')}</a>
        </div>
      )
    }
    return <PredictForm gp={gp} userEmail={user.email} existing={existing} config={config} readOnly={true} />
  }

  if (isBeforeFP1((gp as any).qualifying_start)) {
    const qualStart: string | null = (gp as any).qualifying_start ?? null
    if (!qualStart) {
      return (
        <div className="max-w-lg mx-auto mt-16 text-center">
          <div className="text-5xl mb-4">🔒</div>
          <h1 className="text-2xl font-bold mb-2">{t('pg.notOpenTitle')}</h1>
          <a href="/predict" className="btn-primary inline-block mt-6">{t('common.seeOtherGps')}</a>
        </div>
      )
    }
    return <QualifyingLocked gpEmoji={gp.emoji_bandeira} gpNome={gp.nome} qualifyingStart={qualStart} />
  }

  const [{ data: existing }, config, history] = await Promise.all([
    (supabase as any).from('predictions').select('*').eq('member_email', user.email).eq('gp_id', gpId).single(),
    getEffectiveGpConfig(supabase, gpId, gp.round),
    getGpHistory(gpId),
  ])

  return <PredictForm gp={gp} userEmail={user.email} existing={existing} config={config} history={history} />
}
