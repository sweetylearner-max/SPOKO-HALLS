import { useMemo, useState, type FormEvent } from 'react'
import { motion } from 'framer-motion'
import type { Artwork } from '../data/artworks'
import { artDataUrl } from '../lib/art'
import { submitEnquiry } from '../lib/supabase'
import { audio } from '../lib/audio'

interface Props { art: Artwork; lit: boolean; candles: number; onLight: () => void; onClose: () => void }

export default function ArtworkPage({ art, lit, candles, onLight, onClose }: Props) {
  const img = useMemo(() => artDataUrl(art, 800, 1000), [art])
  const [form, setForm] = useState({ name: '', email: '', message: '' })
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')

  const send = async (e: FormEvent) => {
    e.preventDefault(); setState('sending')
    try { await submitEnquiry({ artwork_id: art.id, ...form }); audio.success(); setState('sent') }
    catch { setState('error') }
  }

  return (
    <motion.div className="fixed inset-0 z-40 overflow-y-auto bg-crypt/95 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label={art.title}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-8 md:grid-cols-2 md:py-14">
        <button className="btn justify-self-start md:col-span-2" onClick={() => { audio.click(); onClose() }}>Back to the hall</button>
        <img src={img} alt={`${art.title} by ${art.artist}`} className="w-full border border-bone/20 shadow-[0_0_60px_rgba(209,154,61,.12)]" />
        <div>
          <h2 className="text-3xl md:text-4xl">{art.title}</h2>
          <p className="mt-2 text-xl text-ash">{art.artist}, {art.year}</p>
          <p className="mt-1 text-ash">{art.medium}</p>
          <p className="mt-6 max-w-prose text-xl leading-relaxed">{art.description}</p>
          <p className="mt-6 font-display text-2xl text-ember">{art.price}</p>

          <button className={`btn mt-6 ${lit ? 'text-ember border-ember' : ''}`} onClick={onLight} disabled={lit} aria-pressed={lit}>
            <span className={lit ? 'flicker' : ''}>🕯️</span> {lit ? 'Candle lit' : 'Light a candle'}
          </button>
          <span className="ml-4 text-ash">{candles} {candles === 1 ? 'candle burns' : 'candles burn'} for this piece</span>

          <form onSubmit={send} className="mt-10 space-y-3">
            <h3 className="text-xl">Enquire about this piece</h3>
            {state === 'sent' ? (
              <p className="text-ember" role="status">Thank you. The gallery will write to you soon.</p>
            ) : (
              <>
                <label className="block"><span className="sr-only">Your name</span>
                  <input required className="field" placeholder="Your name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
                <label className="block"><span className="sr-only">Email</span>
                  <input required type="email" className="field" placeholder="Email address" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
                <label className="block"><span className="sr-only">Message</span>
                  <textarea rows={4} className="field" placeholder="Tell us what draws you to it" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} /></label>
                {state === 'error' && <p className="text-blood" role="alert">Your enquiry did not send. Check your connection and try again.</p>}
                <button className="btn btn-solid" disabled={state === 'sending'}>{state === 'sending' ? 'Sending' : 'Send enquiry'}</button>
              </>
            )}
          </form>
        </div>
      </div>
    </motion.div>
  )
}
