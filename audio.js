import { bar } from './score.js'
let ctx = null,
  master = null,
  noise = null
const last = {}
const rnd = (a, b) => a + Math.random() * (b - a)

export function unlock() {
  try {
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return
    if (!ctx) {
      ctx = new AC()
      master = ctx.createGain()
      master.gain.value = 0.5
      const comp = ctx.createDynamicsCompressor()
      master.connect(comp)
      comp.connect(ctx.destination)
      const n = ctx.sampleRate
      noise = ctx.createBuffer(1, n, n)
      const d = noise.getChannelData(0)
      for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1
    }
    if (ctx.state !== 'running') {
      ctx.resume().catch(() => {})
      // iOS: a silent buffer played inside the gesture fully unlocks audio
      const s = ctx.createBufferSource()
      s.buffer = ctx.createBuffer(1, 1, 22050)
      s.connect(ctx.destination)
      s.start(0)
    }
  } catch (e) {}
}

// Tone: frequency sweep f0 -> f1 with soft attack and exponential decay.
function tone(f0, f1, dur, { type = 'square', vol = 0.2, delay = 0, att = 0.008, lp = 3000 } = {}) {
  const t = ctx.currentTime + delay
  const o = ctx.createOscillator()
  const g = ctx.createGain()
  const f = ctx.createBiquadFilter()
  o.type = type
  o.frequency.setValueAtTime(f0, t)
  o.frequency.exponentialRampToValueAtTime(Math.max(f1, 20), t + dur)
  f.type = 'lowpass'
  f.frequency.value = lp
  g.gain.setValueAtTime(0.0001, t)
  g.gain.linearRampToValueAtTime(vol, t + att)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o.connect(f)
  f.connect(g)
  g.connect(master)
  o.start(t)
  o.stop(t + dur + 0.05)
}

// Filtered noise burst with a sweeping band for airy textures.
function puff(f0, f1, dur, { vol = 0.15, q = 1, delay = 0, type = 'bandpass' } = {}) {
  const t = ctx.currentTime + delay
  const s = ctx.createBufferSource()
  const f = ctx.createBiquadFilter()
  const g = ctx.createGain()
  s.buffer = noise
  s.playbackRate.value = rnd(0.8, 1.2)
  f.type = type
  f.Q.value = q
  f.frequency.setValueAtTime(f0, t)
  f.frequency.exponentialRampToValueAtTime(Math.max(f1, 20), t + dur)
  g.gain.setValueAtTime(0.0001, t)
  g.gain.linearRampToValueAtTime(vol, t + 0.01)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  s.connect(f)
  f.connect(g)
  g.connect(master)
  s.start(t, rnd(0, 0.5), dur + 0.05)
}

// Play a short sequence of notes (Hz), gentle triangle/square mix.
function arp(notes, step, o = {}) {
  notes.forEach((n, i) =>
    tone(n, n * 0.995, step * 1.6, { type: 'triangle', vol: 0.16, delay: i * step, ...o }),
  )
}

const sounds = {
  start: () => arp([392, 523, 659, 784], 0.08),
  pause: () => {
    tone(523, 392, 0.12, { type: 'triangle', vol: 0.15 })
    tone(392, 330, 0.16, { type: 'triangle', vol: 0.12, delay: 0.09 })
  },
  shot: () => {
    const p = rnd(0.85, 1.2)
    tone(rnd(500, 640) * p, rnd(240, 320) * p, 0.09, { type: 'triangle', vol: 0.1, lp: 2200 })
    puff(rnd(2200, 3200), rnd(900, 1300), 0.1, { vol: 0.07, q: 0.8 })
  },
  hit: () => {
    tone(rnd(300, 360), 170, 0.07, { type: 'square', vol: 0.08, lp: 1500 })
    puff(1400, 600, 0.06, { vol: 0.06, q: 1.2 })
  },
  kill: () => {
    const p = rnd(0.95, 1.1)
    tone(420 * p, 140 * p, 0.2, { type: 'square', vol: 0.12, lp: 1800 })
    tone(620 * p, 880 * p, 0.12, { type: 'triangle', vol: 0.1, delay: 0.05 })
    puff(1800, 400, 0.16, { vol: 0.1, q: 0.7 })
  },
  alarm: () => {
    tone(480, 760, 0.17, { type: 'triangle', vol: 0.23 })
    tone(600, 930, 0.17, { type: 'triangle', vol: 0.23, delay: 0.16 })
  },
  rescue: () => {
    puff(400, 2000, 0.4, { vol: 0.2 })
    tone(86, 520, 0.65, { type: 'triangle', vol: 0.3 })
  },
  block: () => tone(310, 1010, 0.3, { type: 'triangle', vol: 0.24 }),
  intercept: () => tone(540, 1150, 0.14, { type: 'triangle', vol: 0.19 }),
  heartbeat: () => {
    tone(140, 46, 0.18, { type: 'sine', vol: 0.29 })
    tone(112, 38, 0.22, { type: 'sine', vol: 0.22, delay: 0.15 })
  },
  hurt: () => {
    tone(330, 150, 0.28, { type: 'sawtooth', vol: 0.1, lp: 1100 })
    puff(700, 200, 0.2, { vol: 0.08, type: 'lowpass' })
  },
  gate: () => {
    // Electrical crack, followed by a low thunder tail under the pickup sound.
    puff(5900, 670, 0.13, { vol: 0.21, q: 0.55 })
    puff(430, 85, 0.56, { vol: 0.34, type: 'lowpass', delay: 0.026 })
    tone(153, 43, 0.32, { type: 'triangle', vol: 0.25 })
    arp([440, 554, 659], 0.06, { vol: 0.14 })
  },
  coin: () => {
    tone(740, 1100, 0.11, { type: 'triangle', vol: 0.23 })
    tone(1480, 1490, 0.18, { type: 'sine', vol: 0.075, delay: 0.045 })
  },
  jackpot: () => arp([587, 880, 1175, 1479], 0.063),
  runway: () => arp([294, 440, 587, 880], 0.1),
  tally: () => arp([880, 1175, 880, 1319], 0.065),
  cannon: () => {
    puff(1800, 230, 0.31, { vol: 0.22 })
    tone(205, 52, 0.36, { type: 'sawtooth', lp: 680, vol: 0.14 })
  },
  clang: () => tone(480, 237, 0.11, { type: 'triangle', vol: 0.1 }),
  parry: () => {
    tone(1150, 770, 0.21, { type: 'triangle', vol: 0.22 })
    puff(6200, 1400, 0.07)
  },
  fork: () => {
    tone(200, 340, 0.53, { type: 'triangle', vol: 0.26 })
    tone(260, 430, 0.46, { type: 'triangle', vol: 0.18, delay: 0.12 })
  },
  branch: () => puff(100, 2500, 0.52, { vol: 0.21, q: 0.65 }),
  unlock: () => {
    tone(1050, 350, 0.07, { vol: 0.15 })
    tone(1370, 1410, 0.13, { type: 'sine', delay: 0.07 })
  },
  breakout: () => {
    puff(260, 80, 0.72, { type: 'lowpass', vol: 0.5 })
    arp([392, 587, 784, 988], 0.09)
  },
  tier: () => arp([523, 659, 784, 1047], 0.07),
  boss: () => {
    tone(110, 80, 0.7, { type: 'sawtooth', vol: 0.14, lp: 600, att: 0.08 })
    tone(165, 82, 0.7, { type: 'triangle', vol: 0.12, att: 0.08, delay: 0.05 })
    puff(300, 90, 0.6, { vol: 0.1, type: 'lowpass' })
  },
  tap: () => tone(700, 560, 0.04, { type: 'triangle', vol: 0.1 }),
  win: () => arp([523, 659, 784, 659, 784, 1047, 1319], 0.09, { vol: 0.17 }),
  turn: () => {
    tone(380, 760, 0.14, { type: 'triangle', vol: 0.1 })
    puff(1200, 2600, 0.12, { vol: 0.04, q: 1 })
  },
  dead: () => arp([392, 330, 262, 196], 0.14, { vol: 0.15, lp: 1400 }),
}

// Minimum ms between plays of each frequent sound.
const gap = { shot: 70, hit: 50, kill: 60, tap: 40, hurt: 150, turn: 100 }

export function play(type) {
  try {
    if (!ctx || ctx.state !== 'running' || !sounds[type]) return
    const now = performance.now()
    if (now - (last[type] || 0) < (gap[type] || 0)) return
    last[type] = now
    sounds[type]()
  } catch (e) {}
}

// Feed one bar ahead of the audio clock. Changes are quantized so a fork or a
// boss can replace the arrangement without interrupting the beat.
let bus,
  origin,
  next = 0,
  index = 0,
  theme,
  broken = false
export function sleep() {
  silence()
  if (ctx?.state === 'running') ctx.suspend().catch(() => {})
}
export function silence() {
  if (!bus) return
  const old = bus
  old.gain.setTargetAtTime(0, ctx.currentTime, 0.018)
  setTimeout(() => old.disconnect(), 130)
  bus = null
}
export function soundtrack(mode, biome) {
  if (!ctx || ctx.state !== 'running' || broken) return
  const now = ctx.currentTime
  if (!bus) {
    bus = ctx.createGain()
    bus.gain.value = mode === 'intro' ? 0.95 : 0.36
    bus.connect(ctx.destination)
    theme = mode
    origin = next = now + 0.025
    index = 0
  }
  const position = Math.max(0, now - origin)
  if (now + 0.24 < next) return position
  if (theme !== mode) {
    theme = mode
    index = 0
  }
  if (mode === 'intro' && index >= 16) return position
  next = Math.max(now + 0.005, next)
  try {
    bar(ctx, bus, next, index++, mode, biome)
    next += 1.875
    return position
  } catch (error) {
    // Lack of a Web Audio feature must never freeze the game loop.
    console.warn('Musik nicht verfügbar', error)
    broken = true
    silence()
  }
}
