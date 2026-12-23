'use client'

import { useState } from 'react'

export default function GreetingsPanel({ total, pt, en }: { total: number; pt: number; en: number }) {
  const [busy, setBusy] = useState<'test' | 'all' | null>(null)
  const [msg, setMsg] = useState('')
  const [error, setError] = useState('')
  const [sentAll, setSentAll] = useState(false)

  async function send(mode: 'test' | 'all') {
    if (mode === 'all' && !confirm(`Enviar o email de Natal a ${total} membros (${pt} em português, ${en} em inglês)? Não dá para desfazer.`)) return
    setBusy(mode); setMsg(''); setError('')
    const res = await fetch('/api/admin/send-greetings', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mode }) })
    const data = await res.json().catch(() => ({}))
    if (!res.ok || data.error) setError(data.error ?? 'Erro ao enviar.')
    else {
      setMsg(mode === 'all' ? `✅ ${data.sent} de ${data.total} emails enviados.` : '✅ Teste enviado para o teu email.')
      if (mode === 'all') setSentAll(true)
      if (data.errors?.length) setError(data.errors.join(' · '))
    }
    setBusy(null)
  }

  return (
    <div className="card space-y-4">
      <div className="grid grid-cols-3 gap-3 text-center">
        <div className="bg-black/20 rounded-lg py-3"><div className="text-2xl font-black">{total}</div><div className="text-xs text-gray-500">membros activos</div></div>
        <div className="bg-black/20 rounded-lg py-3"><div className="text-2xl font-black">{pt}</div><div className="text-xs text-gray-500">em português</div></div>
        <div className="bg-black/20 rounded-lg py-3"><div className="text-2xl font-black">{en}</div><div className="text-xs text-gray-500">em inglês</div></div>
      </div>
      <div className="flex flex-wrap gap-3">
        <button onClick={() => send('test')} disabled={busy !== null} className="btn-secondary text-sm py-2 px-4 disabled:opacity-50">
          {busy === 'test' ? '📧 A enviar...' : '🧪 Enviar teste para mim'}
        </button>
        <button onClick={() => send('all')} disabled={busy !== null || sentAll} className="text-sm py-2 px-4 rounded-lg bg-yellow-600 hover:bg-yellow-500 text-white font-bold disabled:opacity-50 transition-colors">
          {busy === 'all' ? '📧 A enviar...' : sentAll ? '✅ Enviado a todos' : `🎄 Enviar a todos (${total})`}
        </button>
      </div>
      {msg && <div className="bg-green-900/20 border border-green-700/30 rounded-lg px-4 py-3 text-green-400 text-sm font-bold">{msg}</div>}
      {error && <div className="bg-red-900/20 border border-red-700/30 rounded-lg px-4 py-3 text-red-400 text-sm">⚠️ {error}</div>}
      <p className="text-xs text-gray-600">O teste vai só para o teu email, com "[TESTE]" no assunto.</p>
    </div>
  )
}
