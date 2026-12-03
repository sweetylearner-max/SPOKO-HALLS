import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

export const supabase = url && key ? createClient(url, key) : null
export const backendLive = Boolean(supabase)

const LS = (k: string) => `spoko:${k}`
const read = <T,>(k: string, fallback: T): T => {
  try { return JSON.parse(localStorage.getItem(LS(k)) || '') as T } catch { return fallback }
}
const write = (k: string, v: unknown) => { try { localStorage.setItem(LS(k), JSON.stringify(v)) } catch { /* ignore */ } }

export async function getCandleCounts(): Promise<Record<string, number>> {
  const local = read<Record<string, number>>('candle-counts', {})
  if (!supabase) return local
  const { data, error } = await supabase.from('candle_counts').select('artwork_id,total')
  if (error || !data) return local
  const out: Record<string, number> = {}
  data.forEach((r: { artwork_id: string; total: number }) => { out[r.artwork_id] = r.total })
  return out
}

export const getLitCandles = () => read<string[]>('lit', [])

export async function lightCandle(artworkId: string): Promise<void> {
  const lit = getLitCandles()
  if (lit.includes(artworkId)) return
  write('lit', [...lit, artworkId])
  if (supabase) await supabase.from('candles').insert({ artwork_id: artworkId })
  else {
    const counts = read<Record<string, number>>('candle-counts', {})
    counts[artworkId] = (counts[artworkId] || 0) + 1
    write('candle-counts', counts)
  }
}

export interface EnquiryInput { artwork_id: string; name: string; email: string; message: string }
export async function submitEnquiry(e: EnquiryInput): Promise<void> {
  if (supabase) {
    const { error } = await supabase.from('enquiries').insert(e)
    if (error) throw new Error(error.message)
  } else write('enquiries', [...read<EnquiryInput[]>('enquiries', []), e])
}

export interface ApplicationInput { name: string; email: string; portfolio_url: string; medium: string; statement: string }
export async function submitApplication(a: ApplicationInput): Promise<void> {
  if (supabase) {
    const { error } = await supabase.from('applications').insert(a)
    if (error) throw new Error(error.message)
  } else write('applications', [...read<ApplicationInput[]>('applications', []), a])
}
