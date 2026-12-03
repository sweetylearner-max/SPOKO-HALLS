import { useState, type FormEvent } from 'react'
import { motion } from 'framer-motion'
import { submitApplication } from '../lib/supabase'
import { audio } from '../lib/audio'

export default function ApplyPage({ onClose }: { onClose: () => void }) {
  const [f, setF] = useState({ name: '', email: '', portfolio_url: '', medium: '', statement: '' })
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value })

  const send = async (e: FormEvent) => {
    e.preventDefault(); setState('sending')
    try { await submitApplication(f); audio.success(); setState('sent') } catch { setState('error') }
  }

  return (
    <motion.div className="fixed inset-0 z-40 overflow-y-auto bg-crypt" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="mx-auto max-w-xl px-5 py-10">
        <button className="btn" onClick={onClose}>Back</button>
        <h2 className="mt-8 text-3xl">Exhibit in the Halls</h2>
        <p className="mt-3 text-xl text-ash">We show work that is strange, surreal, gothic or beautifully unconventional. Tell us about yours.</p>
        {state === 'sent' ? (
          <p className="mt-10 text-xl text-ember" role="status">Application received. We review every submission and will reply by email.</p>
        ) : (
          <form onSubmit={send} className="mt-8 space-y-4">
            <input required className="field" placeholder="Artist name" value={f.name} onChange={set('name')} aria-label="Artist name" />
            <input required type="email" className="field" placeholder="Email address" value={f.email} onChange={set('email')} aria-label="Email address" />
            <input className="field" placeholder="Portfolio link" value={f.portfolio_url} onChange={set('portfolio_url')} aria-label="Portfolio link" />
            <input className="field" placeholder="Main medium (oil, ink, digital...)" value={f.medium} onChange={set('medium')} aria-label="Main medium" />
            <textarea required rows={5} className="field" placeholder="Artist statement" value={f.statement} onChange={set('statement')} aria-label="Artist statement" />
            {state === 'error' && <p className="text-blood" role="alert">Your application did not send. Check your connection and try again.</p>}
            <button className="btn btn-solid" disabled={state === 'sending'}>{state === 'sending' ? 'Sending' : 'Send application'}</button>
          </form>
        )}
      </div>
    </motion.div>
  )
}
