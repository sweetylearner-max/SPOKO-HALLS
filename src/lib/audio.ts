// All sound is synthesised with the Web Audio API, so no audio files are needed.
class GalleryAudio {
  private ctx: AudioContext | null = null
  private master: GainNode | null = null
  private started = false
  private creakTimer: number | undefined
  muted = false

  start() {
    if (this.started) { this.ctx?.resume(); return }
    const Ctx = window.AudioContext || (window as any).webkitAudioContext
    if (!Ctx) return
    this.ctx = new Ctx()
    this.master = this.ctx.createGain()
    this.master.gain.value = this.muted ? 0 : 0.5
    this.master.connect(this.ctx.destination)
    this.started = true

    // low drone: two detuned sines
    ;[55, 55.7, 82.4].forEach((f, i) => {
      const o = this.ctx!.createOscillator(); const g = this.ctx!.createGain()
      o.type = i === 2 ? 'triangle' : 'sine'; o.frequency.value = f
      g.gain.value = i === 2 ? 0.015 : 0.05
      o.connect(g).connect(this.master!); o.start()
    })
    // wind: looped filtered noise
    const buf = this.ctx.createBuffer(1, this.ctx.sampleRate * 2, this.ctx.sampleRate)
    const d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
    const n = this.ctx.createBufferSource(); n.buffer = buf; n.loop = true
    const lp = this.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 380
    const lfo = this.ctx.createOscillator(); const lfoG = this.ctx.createGain()
    lfo.frequency.value = 0.07; lfoG.gain.value = 180; lfo.connect(lfoG).connect(lp.frequency); lfo.start()
    const ng = this.ctx.createGain(); ng.gain.value = 0.05
    n.connect(lp).connect(ng).connect(this.master); n.start()

    const creak = () => {
      this.creak()
      this.creakTimer = window.setTimeout(creak, 9000 + Math.random() * 14000)
    }
    this.creakTimer = window.setTimeout(creak, 7000)
  }

  stop() { window.clearTimeout(this.creakTimer) }

  setMuted(m: boolean) {
    this.muted = m
    if (this.master && this.ctx) this.master.gain.setTargetAtTime(m ? 0 : 0.5, this.ctx.currentTime, 0.1)
  }

  private tone(freq: number, dur: number, type: OscillatorType, vol: number, slideTo?: number) {
    if (!this.ctx || !this.master) return
    const t = this.ctx.currentTime
    const o = this.ctx.createOscillator(); const g = this.ctx.createGain()
    o.type = type; o.frequency.setValueAtTime(freq, t)
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur)
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.02)
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    o.connect(g).connect(this.master); o.start(t); o.stop(t + dur + 0.05)
  }

  creak() { this.tone(140 + Math.random() * 60, 1.6, 'sawtooth', 0.012, 70) }
  click() { this.tone(520, 0.12, 'sine', 0.08, 300) }
  open() { this.tone(196, 0.6, 'triangle', 0.08, 147) }
  candle() { this.tone(660, 0.9, 'sine', 0.05, 990); this.tone(330, 1.2, 'triangle', 0.04) }
  step() { this.tone(90, 0.12, 'sine', 0.05, 50) }
  success() { this.tone(392, 0.5, 'sine', 0.07); setTimeout(() => this.tone(523, 0.7, 'sine', 0.07), 150) }

  // Controlled scare: short, capped volume, no strobing.
  scare() {
    if (!this.ctx || !this.master) return
    this.tone(70, 0.7, 'sawtooth', 0.18, 30)
    this.tone(233, 0.6, 'square', 0.05, 220)
    this.tone(247, 0.6, 'square', 0.05, 233)
  }
}

export const audio = new GalleryAudio()
