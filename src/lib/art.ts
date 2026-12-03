export type ArtStyle = 'eye' | 'moon' | 'figure' | 'forest' | 'rings' | 'waves' | 'door' | 'skull'

interface ArtInput { id: string; style: ArtStyle; palette: [string, string, string]; seed: number }

function rng(seed: number) {
  let s = seed >>> 0
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296 }
}

const cache = new Map<string, string>()

export function artDataUrl(a: ArtInput, w = 640, h = 800): string {
  const key = `${a.id}-${w}x${h}`
  const hit = cache.get(key)
  if (hit) return hit
  const c = document.createElement('canvas')
  c.width = w; c.height = h
  const g = c.getContext('2d')!
  const r = rng(a.seed)
  const [c0, c1, c2] = a.palette

  const bg = g.createLinearGradient(0, 0, 0, h)
  bg.addColorStop(0, c0); bg.addColorStop(1, c1)
  g.fillStyle = bg; g.fillRect(0, 0, w, h)

  const cx = w / 2
  switch (a.style) {
    case 'eye': {
      g.fillStyle = '#e8dfd0'
      g.beginPath(); g.moveTo(w * .1, h * .5)
      g.quadraticCurveTo(cx, h * .18, w * .9, h * .5)
      g.quadraticCurveTo(cx, h * .82, w * .1, h * .5); g.fill()
      for (let i = 0; i < 40; i++) {
        const ang = r() * Math.PI * 2
        g.strokeStyle = 'rgba(140,20,20,.35)'; g.lineWidth = 1 + r() * 1.5
        g.beginPath(); g.moveTo(cx + Math.cos(ang) * 120, h * .5 + Math.sin(ang) * 60)
        g.lineTo(cx + Math.cos(ang) * 250, h * .5 + Math.sin(ang) * 110); g.stroke()
      }
      const ir = g.createRadialGradient(cx, h * .5, 10, cx, h * .5, 110)
      ir.addColorStop(0, c2); ir.addColorStop(1, '#3a1a08')
      g.fillStyle = ir; g.beginPath(); g.arc(cx, h * .5, 110, 0, 7); g.fill()
      g.fillStyle = '#000'; g.beginPath(); g.ellipse(cx, h * .5, 20, 62, 0, 0, 7); g.fill()
      g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.arc(cx - 36, h * .5 - 36, 12, 0, 7); g.fill()
      break
    }
    case 'moon': {
      for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(255,255,255,${r() * .7})`; g.fillRect(r() * w, r() * h * .6, 2, 2) }
      const m = g.createRadialGradient(cx - 30, h * .34 - 30, 20, cx, h * .34, 190)
      m.addColorStop(0, '#fff'); m.addColorStop(1, c2)
      g.fillStyle = m; g.beginPath(); g.arc(cx, h * .34, 170, 0, 7); g.fill()
      g.fillStyle = 'rgba(0,0,0,.12)'
      for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(cx + (r() - .5) * 230, h * .34 + (r() - .5) * 230, 10 + r() * 28, 0, 7); g.fill() }
      g.fillStyle = '#04060a'
      for (let i = 0; i < 14; i++) {
        const x = (i / 13) * w, th = 160 + r() * 220
        g.beginPath(); g.moveTo(x - 30, h); g.lineTo(x, h - th); g.lineTo(x + 30, h); g.fill()
      }
      break
    }
    case 'figure': {
      const halo = g.createRadialGradient(cx, h * .5, 20, cx, h * .5, 360)
      halo.addColorStop(0, 'rgba(159,214,201,.25)'); halo.addColorStop(1, 'transparent')
      g.fillStyle = halo; g.fillRect(0, 0, w, h)
      g.fillStyle = '#030305'
      g.beginPath(); g.moveTo(cx, h * .18)
      g.bezierCurveTo(cx + 90, h * .2, cx + 120, h * .4, cx + 200, h * .95)
      g.lineTo(cx - 200, h * .95)
      g.bezierCurveTo(cx - 120, h * .4, cx - 90, h * .2, cx, h * .18); g.fill()
      g.fillStyle = c2
      g.shadowColor = c2; g.shadowBlur = 24
      g.beginPath(); g.ellipse(cx - 24, h * .33, 8, 14, 0, 0, 7); g.fill()
      g.beginPath(); g.ellipse(cx + 24, h * .33, 8, 14, 0, 0, 7); g.fill()
      g.shadowBlur = 0
      break
    }
    case 'forest': {
      for (let layer = 0; layer < 4; layer++) {
        const shade = 20 + layer * 14
        g.fillStyle = `rgba(${shade},${shade + 20},${shade + 10},${.55 + layer * .1})`
        for (let i = 0; i < 12; i++) {
          const x = r() * w, tw = 10 + r() * 22 + layer * 6
          g.fillRect(x, h * (.1 - layer * .02), tw, h)
        }
        const fog = g.createLinearGradient(0, h * .5, 0, h)
        fog.addColorStop(0, 'transparent'); fog.addColorStop(1, 'rgba(122,154,126,.18)')
        g.fillStyle = fog; g.fillRect(0, 0, w, h)
      }
      break
    }
    case 'rings': {
      for (let i = 14; i > 0; i--) {
        g.strokeStyle = i % 3 === 0 ? c2 : 'rgba(232,224,208,.28)'; g.lineWidth = 2 + r() * 3
        g.beginPath()
        for (let t = 0; t <= 64; t++) {
          const ang = (t / 64) * Math.PI * 2, rad = i * 24 + Math.sin(ang * 5 + i) * 7 * r()
          const x = cx + Math.cos(ang) * rad, y = h * .48 + Math.sin(ang) * rad
          t ? g.lineTo(x, y) : g.moveTo(x, y)
        }
        g.closePath(); g.stroke()
      }
      g.fillStyle = '#000'; g.beginPath(); g.arc(cx, h * .48, 12, 0, 7); g.fill()
      break
    }
    case 'waves': {
      for (let l = 0; l < 9; l++) {
        const y0 = h * (.45 + l * .06)
        g.fillStyle = `rgba(${10 + l * 6},${40 + l * 10},${60 + l * 12},.85)`
        g.beginPath(); g.moveTo(0, h)
        for (let x = 0; x <= w; x += 8) g.lineTo(x, y0 + Math.sin(x * .02 + l * 1.3) * (10 + l * 2))
        g.lineTo(w, h); g.fill()
      }
      g.fillStyle = '#020405'
      g.beginPath(); g.moveTo(cx - 60, h * .52); g.lineTo(cx + 60, h * .52); g.lineTo(cx + 40, h * .56); g.lineTo(cx - 40, h * .56); g.fill()
      g.fillRect(cx - 2, h * .4, 4, h * .12)
      g.fillStyle = c2; g.beginPath(); g.moveTo(cx + 4, h * .41); g.lineTo(cx + 44, h * .5); g.lineTo(cx + 4, h * .5); g.fill()
      break
    }
    case 'door': {
      g.fillStyle = '#050403'; g.fillRect(0, 0, w, h)
      const glow = g.createRadialGradient(cx, h * .75, 5, cx, h * .75, 300)
      glow.addColorStop(0, 'rgba(242,200,121,.55)'); glow.addColorStop(1, 'transparent')
      g.fillStyle = glow; g.fillRect(0, 0, w, h)
      g.fillStyle = c1
      g.beginPath(); g.moveTo(cx - 120, h * .88); g.lineTo(cx - 120, h * .3); g.arc(cx, h * .3, 120, Math.PI, 0); g.lineTo(cx + 120, h * .88); g.fill()
      g.fillStyle = c2; g.fillRect(cx - 100, h * .875, 200, 5)
      g.fillStyle = '#d19a3d'; g.beginPath(); g.arc(cx + 80, h * .6, 7, 0, 7); g.fill()
      g.fillStyle = '#000'; g.beginPath(); g.ellipse(cx - 10, h * .9, 40, 9, 0, 0, 7); g.fill()
      break
    }
    case 'skull': {
      g.fillStyle = c2
      g.beginPath(); g.ellipse(cx, h * .4, 150, 175, 0, 0, 7); g.fill()
      g.fillRect(cx - 90, h * .5, 180, 130)
      g.fillStyle = '#050505'
      g.beginPath(); g.ellipse(cx - 62, h * .42, 42, 52, 0, 0, 7); g.fill()
      g.beginPath(); g.ellipse(cx + 62, h * .42, 42, 52, 0, 0, 7); g.fill()
      g.beginPath(); g.moveTo(cx, h * .5); g.lineTo(cx - 16, h * .58); g.lineTo(cx + 16, h * .58); g.fill()
      for (let i = -3; i <= 3; i++) g.fillRect(cx + i * 24 - 8, h * .64, 14, 44)
      break
    }
  }

  for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(255,255,255,${r() * .06})`; g.fillRect(r() * w, r() * h, 1.5, 1.5) }
  const v = g.createRadialGradient(cx, h / 2, h * .25, cx, h / 2, h * .75)
  v.addColorStop(0, 'transparent'); v.addColorStop(1, 'rgba(0,0,0,.65)')
  g.fillStyle = v; g.fillRect(0, 0, w, h)

  const url = c.toDataURL('image/jpeg', 0.9)
  cache.set(key, url)
  return url
}
