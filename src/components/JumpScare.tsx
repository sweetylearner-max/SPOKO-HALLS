import { useEffect, useMemo } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { artDataUrl } from '../lib/art'

// Safe scare: no strobing/flashing, capped length, dismissible by click or Escape,
// and a gentler fade-only version when the visitor prefers reduced motion.
export default function JumpScare({ show, onDone }: { show: boolean; onDone: () => void }) {
  const reduce = useReducedMotion()
  const img = useMemo(() => artDataUrl({ id: 'scare', style: 'skull', palette: ['#000', '#120000', '#e9e2d0'], seed: 666 }, 800, 800), [])
  useEffect(() => {
    if (!show) return
    const t = window.setTimeout(onDone, 1400)
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onDone()
    window.addEventListener('keydown', k)
    return () => { window.clearTimeout(t); window.removeEventListener('keydown', k) }
  }, [show, onDone])
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          role="alert" aria-label="Scare. Press Escape or tap to dismiss."
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 cursor-pointer"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduce ? 0.6 : 0.12 }}
          onClick={onDone}
        >
          <motion.img src={img} alt="" className="max-h-[85vh] max-w-[90vw]"
            initial={{ scale: reduce ? 1 : 0.8 }} animate={{ scale: reduce ? 1 : 1.12 }} transition={{ duration: 1.2, ease: 'easeOut' }} />
        </motion.div>
      )}
    </AnimatePresence>
  )
}
