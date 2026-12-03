import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ARTWORKS } from './data/artworks'
import { audio } from './lib/audio'
import { getCandleCounts, getLitCandles, lightCandle } from './lib/supabase'
import ArtworkPage from './components/ArtworkPage'
import ApplyPage from './components/ApplyPage'
import JumpScare from './components/JumpScare'
import { MAX_ANGLE } from './lib/constants'

const Gallery3D = lazy(() => import('./components/Gallery3D'))
type View = 'landing' | 'gallery'
const SCARE_AT = [3, 6] // artwork indexes that can trigger a scare (once each)
const MAX_SCARES = 2
const COOLDOWN_MS = 45_000

export default function App() {
  const [view, setView] = useState<View>('landing')
  const [consent, setConsent] = useState(false)
  const [scaresOn, setScaresOn] = useState(false)
  const [muted, setMuted] = useState(false)
  const [near, setNear] = useState(0)
  const [openId, setOpenId] = useState<string | null>(null)
  const [applying, setApplying] = useState(false)
  const [scare, setScare] = useState(false)
  const [lit, setLit] = useState<string[]>(getLitCandles())
  const [counts, setCounts] = useState<Record<string, number>>({})

  const target = useRef(0)
  const scaresShown = useRef(0)
  const lastScare = useRef(0)
  const fired = useRef<Set<number>>(new Set())
  const drag = useRef<{ x: number; t: number } | null>(null)

  useEffect(() => { getCandleCounts().then(setCounts) }, [])

  const move = useCallback((d: number) => {
    target.current = Math.max(-MAX_ANGLE, Math.min(MAX_ANGLE, target.current + d))
    audio.step()
  }, [])

  // keyboard walking
  useEffect(() => {
    if (view !== 'gallery' || openId || applying) return
    const k = (e: KeyboardEvent) => {
      if (['ArrowRight', 'd', 'D'].includes(e.key)) move(0.12)
      else if (['ArrowLeft', 'a', 'A'].includes(e.key)) move(-0.12)
      else if (e.key === 'Enter') setOpenId(ARTWORKS[near].id)
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [view, openId, applying, near, move])

  const onNear = useCallback((i: number) => {
    setNear(i)
    if (!scaresOn || !SCARE_AT.includes(i) || fired.current.has(i)) return
    const now = Date.now()
    if (scaresShown.current >= MAX_SCARES || now - lastScare.current < COOLDOWN_MS) return
    fired.current.add(i); scaresShown.current++; lastScare.current = now
    window.setTimeout(() => { audio.scare(); setScare(true) }, 600)
  }, [scaresOn])

  const enter = (withScares: boolean) => {
    audio.start(); audio.open()
    setScaresOn(withScares); setConsent(false); setView('gallery')
  }

  const toggleMute = () => { const m = !muted; setMuted(m); audio.setMuted(m) }

  const light = async (id: string) => {
    audio.candle()
    setLit((l) => [...l, id])
    setCounts((c) => ({ ...c, [id]: (c[id] || 0) + 1 }))
    await lightCandle(id)
  }

  const art = ARTWORKS.find((a) => a.id === openId)

  return (
    <div className="grain relative h-full overflow-hidden bg-crypt">
      {view === 'landing' && (
        <main className="relative flex h-full flex-col items-center justify-center px-6 text-center">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(209,154,61,.12),transparent_60%)]" />
          <motion.h1 className="text-5xl tracking-[.18em] sm:text-7xl" initial={{ opacity: 0, letterSpacing: '.5em' }} animate={{ opacity: 1, letterSpacing: '.18em' }} transition={{ duration: 2.2 }}>
            SPOKO-HALLS
          </motion.h1>
          <p className="mt-6 max-w-xl text-2xl italic text-ash">Where art finds its dark side. Discover. Exhibit. Collect.</p>
          <div className="mt-12 flex flex-wrap justify-center gap-4">
            <button className="btn btn-solid" onClick={() => setConsent(true)}>Enter the gallery</button>
            <button className="btn" onClick={() => setApplying(true)}>Apply to exhibit</button>
          </div>
        </main>
      )}

      {view === 'gallery' && (
        <div
          className="relative h-full touch-none select-none"
          onPointerDown={(e) => { drag.current = { x: e.clientX, t: target.current } }}
          onPointerMove={(e) => { if (drag.current) target.current = Math.max(-MAX_ANGLE, Math.min(MAX_ANGLE, drag.current.t - (e.clientX - drag.current.x) * 0.004)) }}
          onPointerUp={() => (drag.current = null)}
          onPointerLeave={() => (drag.current = null)}
          onWheel={(e) => move(e.deltaY * 0.0006)}
        >
          <Suspense fallback={<p className="absolute inset-0 grid place-items-center text-ash">Lighting the lanterns...</p>}>
            <Gallery3D target={target} lit={lit} onNear={onNear} onOpen={(id) => { audio.open(); setOpenId(id) }} />
          </Suspense>

          <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-4">
            <button className="btn pointer-events-auto bg-crypt/70" onClick={() => setView('landing')}>Leave</button>
            <div className="pointer-events-auto flex gap-2">
              <button className="btn bg-crypt/70" onClick={toggleMute} aria-pressed={muted}>{muted ? 'Sound off' : 'Sound on'}</button>
              <button className="btn bg-crypt/70" onClick={() => setScaresOn(!scaresOn)} aria-pressed={scaresOn}>{scaresOn ? 'Scares on' : 'Scares off'}</button>
              <button className="btn hidden bg-crypt/70 sm:block" onClick={() => setApplying(true)}>Apply to exhibit</button>
            </div>
          </div>

          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center gap-3 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <div className="pointer-events-auto bg-crypt/75 px-5 py-3 text-center backdrop-blur" aria-live="polite">
              <p className="font-display text-lg">{ARTWORKS[near].title}</p>
              <p className="text-ash">{ARTWORKS[near].artist}</p>
              <button className="btn mt-2 !py-1.5" onClick={() => { audio.open(); setOpenId(ARTWORKS[near].id) }}>View artwork</button>
            </div>
            <div className="pointer-events-auto flex gap-3">
              <button className="btn bg-crypt/70" onClick={() => move(-0.2)} aria-label="Walk left">Left</button>
              <button className="btn bg-crypt/70" onClick={() => move(0.2)} aria-label="Walk right">Right</button>
            </div>
            <p className="hidden text-sm text-ash sm:block">Drag, scroll or use A and D to walk. Click a painting to look closer.</p>
          </div>
        </div>
      )}

      {/* entry and content warning */}
      <AnimatePresence>
        {consent && (
          <motion.div className="fixed inset-0 z-50 grid place-items-center bg-black/80 p-5" role="dialog" aria-modal="true" aria-label="Content notice"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="max-w-md border border-bone/25 bg-slab p-7 text-center">
              <h2 className="text-2xl">Before you enter</h2>
              <p className="mt-4 text-xl">The gallery has dim lighting, loud-ish sound and a few jump scares. Choose how you want to walk through.</p>
              <div className="mt-6 flex flex-col gap-3">
                <button className="btn btn-solid" onClick={() => enter(false)}>Enter gently, no scares</button>
                <button className="btn" onClick={() => enter(true)}>Enter with scares</button>
                <button className="text-ash underline" onClick={() => setConsent(false)}>Not now</button>
              </div>
              <p className="mt-4 text-sm text-ash">You can switch scares and sound at any time from the top bar.</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {art && (
          <ArtworkPage key={art.id} art={art} lit={lit.includes(art.id)} candles={counts[art.id] || 0}
            onLight={() => light(art.id)} onClose={() => setOpenId(null)} />
        )}
        {applying && <ApplyPage key="apply" onClose={() => setApplying(false)} />}
      </AnimatePresence>

      <JumpScare show={scare} onDone={() => setScare(false)} />
    </div>
  )
}
