// Möhrensturm – score.js · original chip/orchestral score, 128 bpm, D minor / F major.
// bar() schedules exactly one bar from `when`; every event time derives from it. No timers, no global context.
const SPB = 60 / 128,
  STEP = SPB / 4,
  BAR = SPB * 4
const mtof = (m) => 440 * 2 ** ((m - 69) / 12)
const store = new WeakMap() // per-context cache: noise buffer, pulse waves, soft-clip curve

function res(c) {
  let r = store.get(c)
  if (r) return r
  const n = c.sampleRate | 0,
    nb = c.createBuffer(1, n, c.sampleRate),
    d = nb.getChannelData(0)
  for (let i = 0, s = 7; i < n; i++) {
    s = (s * 1664525 + 1013904223) >>> 0
    d[i] = s / 2147483648 - 1
  }
  const w = {}
  for (const [k, duty] of [
    ['p12', 0.125],
    ['p25', 0.25],
    ['p40', 0.4],
  ]) {
    // band-limited pulse waves
    const re = new Float32Array(40),
      im = new Float32Array(40)
    for (let h = 1; h < 40; h++) {
      re[h] = Math.sin(2 * Math.PI * h * duty) / (Math.PI * h)
      im[h] = (1 - Math.cos(2 * Math.PI * h * duty)) / (Math.PI * h)
    }
    w[k] = c.createPeriodicWave(re, im)
  }
  const curve = new Float32Array(513)
  for (let i = 0; i < 513; i++) curve[i] = Math.tanh(1.7 * (i / 256 - 1)) / Math.tanh(1.7)
  store.set(c, (r = { nb, w, curve }))
  return r
}

// ---------- voices ----------
function note(c, dst, t, d, m, o) {
  const R = res(c),
    f = mtof(m),
    e = t + d,
    r = o.r ?? 0.12,
    dets = o.det ? [-o.det, o.det] : [0]
  const g = c.createGain(),
    pk = Math.max((o.g ?? 0.1) * (dets.length > 1 ? 0.65 : 1), 1e-4)
  g.gain.setValueAtTime(1e-4, t)
  g.gain.exponentialRampToValueAtTime(pk, t + (o.a ?? 0.01))
  g.gain.exponentialRampToValueAtTime(Math.max(pk * (o.s ?? 0.6), 1e-4), e)
  g.gain.exponentialRampToValueAtTime(1e-4, e + r)
  g.connect(dst)
  for (const dt of dets) {
    const s = c.createOscillator()
    if (R.w[o.w]) s.setPeriodicWave(R.w[o.w])
    else s.type = o.w
    s.frequency.setValueAtTime(o.sl ? f * 2 ** (o.sl / 12) : f, t)
    if (o.sl) s.frequency.exponentialRampToValueAtTime(f, t + 0.07)
    if (dt) s.detune.value = dt
    s.connect(g)
    s.start(t)
    s.stop(e + r + 0.02)
  }
}
function hit(c, dst, t, d, v, off = 0) {
  // decaying noise burst
  const s = c.createBufferSource(),
    g = c.createGain()
  s.buffer = res(c).nb
  s.loop = true
  g.gain.setValueAtTime(v, t)
  g.gain.exponentialRampToValueAtTime(1e-4, t + d)
  s.connect(g)
  g.connect(dst)
  s.start(t, off % 0.85)
  s.stop(t + d + 0.02)
}
function kick(c, dst, t, v, f0, f1, len) {
  // also used for toms and snare body
  const o = c.createOscillator(),
    g = c.createGain()
  o.frequency.setValueAtTime(f0, t)
  o.frequency.exponentialRampToValueAtTime(f1, t + len * 0.35)
  g.gain.setValueAtTime(v, t)
  g.gain.exponentialRampToValueAtTime(1e-4, t + len)
  o.connect(g)
  g.connect(dst)
  o.start(t)
  o.stop(t + len + 0.02)
}
function sweep(c, dst, t, d, type, f0, f1, v0, v1) {
  // risers and storm rumble
  const s = c.createBufferSource(),
    f = c.createBiquadFilter(),
    g = c.createGain()
  s.buffer = res(c).nb
  s.loop = true
  f.type = type
  f.Q.value = 1.5
  f.frequency.setValueAtTime(f0, t)
  f.frequency.exponentialRampToValueAtTime(f1, t + d)
  g.gain.setValueAtTime(v0, t)
  g.gain.exponentialRampToValueAtTime(v1, t + d * 0.96)
  g.gain.linearRampToValueAtTime(0, t + d)
  s.connect(f)
  f.connect(g)
  g.connect(dst)
  s.start(t)
  s.stop(t + d + 0.02)
}

// ---------- harmony ----------
const CH = {
  // r = bass root, v = pad/comp voicing
  Dm: { r: 38, v: [62, 65, 69, 72] },
  Bb: { r: 46, v: [62, 65, 70, 74] },
  F: { r: 41, v: [60, 65, 69, 72] },
  C: { r: 48, v: [60, 64, 67, 72] },
  Gm: { r: 43, v: [62, 67, 70, 74] },
  A: { r: 45, v: [61, 64, 69, 73] },
  Eb: { r: 39, v: [58, 63, 67, 70] },
  D: { r: 38, v: [62, 66, 69, 74] },
}
const PA = ['Dm', 'Bb', 'F', 'C', 'Dm', 'Bb', 'Gm', 'A'] // main progression
const PB = ['Bb', 'F', 'Gm', 'Dm', 'Bb', 'F', 'C', 'A'] // bridge progression
const SC = [0, 2, 4, 5, 7, 9, 10]
const up = (m) => (SC.includes((m + 1) % 12) ? m + 1 : m + 2) // diatonic-ish upper neighbour
const sh = (m, d) => m.map(([s, p, l]) => [s, p + d, l])
// The leitmotif: rise a fourth, a sixth/seventh, then fall by step (intervals 0 5 8 7 5 3 0), squeezed into 8 steps
const mini = (b, o = 0, mj = 0) => [
  [o, b, 1],
  [o + 1, b + 5, 1],
  [o + 2, b + (mj ? 9 : 8), 1],
  [o + 3, b + 7, 1],
  [o + 4, b + 5, 1],
  [o + 5, b + (mj ? 4 : 3), 1],
  [o + 6, b, 2],
]
// [step, midi, length in steps]; A = the leitmotif phrase over PA (call), B = bridge melody over PB
const A = [
  [
    [0, 69, 3],
    [3, 74, 3],
    [6, 77, 2],
    [8, 76, 3],
    [11, 74, 1],
    [12, 72, 2],
    [14, 69, 2],
  ],
  [
    [0, 74, 3],
    [3, 72, 3],
    [6, 70, 2],
    [8, 72, 4],
    [12, 70, 2],
    [14, 69, 2],
  ],
  [
    [0, 72, 3],
    [3, 77, 3],
    [6, 81, 2],
    [8, 79, 3],
    [11, 77, 1],
    [12, 76, 2],
    [14, 72, 2],
  ],
  [
    [0, 76, 4],
    [4, 74, 2],
    [6, 72, 2],
    [8, 67, 8],
  ],
  [
    [0, 69, 3],
    [3, 74, 3],
    [6, 77, 2],
    [8, 76, 3],
    [11, 74, 1],
    [12, 72, 2],
    [14, 69, 2],
  ],
  [
    [0, 77, 3],
    [3, 74, 3],
    [6, 70, 2],
    [8, 74, 3],
    [11, 77, 1],
    [12, 79, 4],
  ],
  [
    [0, 79, 3],
    [3, 77, 3],
    [6, 74, 2],
    [8, 70, 4],
    [12, 74, 2],
    [14, 77, 2],
  ],
  [
    [0, 76, 3],
    [3, 73, 3],
    [6, 76, 2],
    [8, 77, 4],
    [12, 76, 2],
    [14, 73, 2],
  ],
]
const B = [
  [
    [0, 74, 6],
    [6, 72, 2],
    [8, 70, 8],
  ],
  [
    [0, 69, 4],
    [4, 72, 4],
    [8, 77, 8],
  ],
  [
    [0, 74, 6],
    [6, 72, 2],
    [8, 70, 4],
    [12, 67, 4],
  ],
  [
    [0, 69, 8],
    [8, 74, 6],
    [14, 72, 2],
  ],
  [
    [0, 70, 3],
    [3, 74, 3],
    [6, 77, 2],
    [8, 79, 8],
  ],
  [
    [0, 77, 3],
    [3, 81, 3],
    [6, 84, 2],
    [8, 81, 4],
    [12, 79, 2],
    [14, 77, 2],
  ],
  [
    [0, 76, 3],
    [3, 79, 3],
    [6, 84, 2],
    [8, 83, 3],
    [11, 79, 1],
    [12, 76, 4],
  ],
  [
    [0, 81, 3],
    [3, 76, 3],
    [6, 73, 2],
    [8, 69, 2],
    [10, 73, 2],
    [12, 76, 4],
  ],
]

// ---------- bass & drum patterns ----------
const BP = [
  [
    [0, 0, 3],
    [3, 0, 2],
    [6, 12, 1],
    [8, 7, 2],
    [10, 0, 2],
    [12, 12, 1],
    [13, 7, 1],
    [14, 0, 1],
  ], // forest: bouncy
  [
    [0, 0, 2],
    [2, 7, 1],
    [4, 12, 2],
    [7, 7, 1],
    [8, 0, 2],
    [10, 7, 1],
    [12, 12, 2],
    [14, 7, 1],
  ], // autumn: walking
  [
    [0, 0, 6],
    [6, 7, 2],
    [8, 12, 4],
    [12, 7, 2],
    [14, 0, 1],
  ], // frost/relaxed: spacious
  Array.from({ length: 16 }, (_, i) => [i, i % 8 > 5 ? 12 : 0, 1]), // midnight/boss: driving 16ths
  [
    [0, 0, 2],
    [3, 0, 1],
    [4, 0, 2],
    [7, 0, 1],
    [8, 0, 2],
    [11, 0, 1],
    [12, 0, 2],
    [14, 0, 2],
  ], // intro: march
  [[0, 0, 16]], // final chord
]
const DR = [
  // [kick, snare, hat]; x = full, g = ghost
  ['x.......x.......', '................', '..x...x...x...x.'],
  ['x.....x...x.....', '....x.......x...', 'x.x.x.x.x.x.x.x.'],
  ['x..x..x...x..x..', '....x.......x..g', 'xxxxxxxxxxxxxxxx'],
  ['x..x..x.x..x..x.', '....x.......x.xg', 'xxxxxxxxxxxxxxxx'],
  ['x..xx.x.x..xx.x.', '....x.......x.xx', 'xxxxxxxxxxxxxxxx'],
  ['x...x...x...x...', '....x.......x...', 'xxxxxxxxxxxxxxxx'],
  ['x...x...x...x...', '................', '................'],
]

// ---------- instrumentation ----------
const BIO = [
  // x = biome flavour: tw birdsong, tm autumn toms (+swing), ar harp arps, cl clap layer
  {
    lead: 'p25',
    lf: 6000,
    bell: 'triangle',
    pad: 'triangle',
    bass: 'triangle',
    bp: 0,
    hat: 8000,
    sw: 0,
    kf: 130,
    ov: 0,
    det: 0,
    x: 'tw',
  },
  {
    lead: 'sawtooth',
    lf: 2400,
    bell: 'square',
    pad: 'sawtooth',
    bass: 'sawtooth',
    bp: 1,
    hat: 6500,
    sw: 0.22,
    kf: 120,
    ov: 0,
    det: 0,
    x: 'tm',
  },
  {
    lead: 'sine',
    lf: 9000,
    bell: 'sine',
    pad: 'sine',
    bass: 'sine',
    bp: 2,
    hat: 11000,
    sw: 0,
    kf: 105,
    ov: 0.5,
    det: 0,
    x: 'ar',
  },
  {
    lead: 'p12',
    lf: 4500,
    bell: 'p25',
    pad: 'p40',
    bass: 'square',
    bp: 3,
    hat: 7500,
    sw: 0,
    kf: 160,
    ov: 0,
    det: 8,
    x: 'cl',
  },
]
const LD = {
  chip: { g: 0.12, a: 0.01, r: 0.1, s: 0.55 },
  flute: { w: 'sine', g: 0.17, a: 0.06, r: 0.2, s: 0.8 },
  bell: { g: 0.13, a: 0.003, r: 0.5, s: 0.15 },
  brass: { w: 'sawtooth', g: 0.11, a: 0.05, r: 0.1, s: 0.8, lf: 1800 },
  fan: { w: 'sawtooth', g: 0.12, a: 0.02, r: 0.15, s: 0.8, lf: 3200 },
}
const BF = { sine: 2500, triangle: 2500, sawtooth: 650, square: 800 }
const BG = { sine: 0.4, triangle: 0.38, sawtooth: 0.2, square: 0.14 }
const PG = { sine: 0.05, triangle: 0.045, sawtooth: 0.026, p40: 0.03 }
const AR = [0, 1, 2, 3, 2, 1, 3, 2]

// ---------- arrangement plans ----------
const INTRO = [
  { s: ['F'], m: A[2], lead: 'flute', pad: 0.6, arp: 1, tweet: 1 }, // 0-3 sunrise over the carrot fields
  {
    s: ['C'],
    m: [
      [0, 79, 4],
      [4, 76, 4],
      [8, 74, 3],
      [11, 72, 1],
      [12, 74, 4],
    ],
    lead: 'flute',
    pad: 0.75,
    arp: 1,
    tweet: 1,
  },
  { s: ['Dm'], m: A[0], lead: 'flute', pad: 0.9, arp: 1, bp: 2, bg: 0.6 },
  {
    s: ['Bb'],
    m: [
      [0, 74, 6],
      [6, 72, 2],
      [8, 77, 8],
    ],
    lead: 'flute',
    arp: 1,
    bp: 2,
    bg: 0.7,
    rumble: 0.25,
    toms: [
      [12, 92, 0.3],
      [14, 92, 0.4],
    ],
  },
  { s: ['Dm'], m: sh(A[0], -12), lead: 'brass', drum: 6, bp: 4, rumble: 0.5 }, // 4-6 the storm army marches in
  { s: ['Eb'], m: sh(A[0], -11), lead: 'brass', drum: 6, bp: 4, rumble: 0.6, fill: 'tom' },
  {
    s: ['A'],
    m: [
      [0, 69, 2],
      [2, 68, 2],
      [4, 67, 2],
      [6, 66, 2],
      [8, 65, 4],
      [12, 64, 2],
      [14, 61, 2],
    ],
    lead: 'brass',
    drum: 6,
    bp: 4,
    rumble: 0.8,
    fill: 'roll',
    riser: 1,
  },
  { s: ['Dm'], m: A[0], lead: 'bell', pad: 0.7, bp: 2, bg: 0.6, toms: [[0, 80, 0.5]] }, // 7-9 the white rabbit rises
  { s: ['Bb'], m: B[4], lead: 'chip', dbl: 0.6, drum: 1, bp: 0, comp: 1 },
  {
    s: [
      ['F', 0, 8],
      ['C', 8, 8],
    ],
    m: [
      [0, 77, 3],
      [3, 81, 3],
      [6, 84, 2],
      [8, 83, 3],
      [11, 79, 1],
      [12, 84, 4],
    ],
    lead: 'chip',
    dbl: 0.6,
    drum: 2,
    bp: 0,
    comp: 1,
    fill: 'roll',
    riser: 1,
  },
  {
    s: ['Dm'],
    m: [...mini(69), ...mini(69, 8)],
    lead: 'chip',
    dbl: 0.6,
    drum: 2,
    bp: 3,
    comp: 2,
    crash: 1,
  }, // 10-13 manic fight
  { s: ['Bb'], m: [...mini(70, 0, 1), ...mini(70, 8, 1)], lead: 'chip', dbl: 0.6, drum: 3, bp: 3, comp: 2 },
  {
    s: ['Gm'],
    m: [...mini(67), ...mini(79, 8)],
    lead: 'chip',
    dbl: 0.7,
    drum: 4,
    bp: 3,
    comp: 2,
    fill: 'tom',
  },
  {
    s: ['A'],
    m: [...mini(69), ...mini(81, 8)],
    lead: 'chip',
    dbl: 0.8,
    drum: 4,
    bp: 3,
    comp: 2,
    fill: 'roll',
    riser: 1,
  },
  {
    s: [
      ['Bb', 0, 8],
      ['A', 8, 8],
    ],
    m: [
      [0, 77, 3],
      [3, 81, 3],
      [6, 86, 2],
      [8, 85, 3],
      [11, 81, 1],
      [12, 79, 2],
      [14, 76, 2],
    ],
    lead: 'fan',
    dbl: 0.8,
    pad: 1.1,
    drum: 3,
    bp: 0,
    crash: 1,
    fill: 'roll',
  }, // 14 title fanfare
  { s: ['D'], m: [[0, 86, 16]], lead: 'bell', fin: 1, hit: 1, crash: 1, pad: 0.9, bp: 5 }, // 15 final chord (silent by 30 s)
]
const BC = ['Dm', 'Dm', 'Bb', 'A', 'Dm', 'Eb', 'Gm', 'A', 'Dm', 'Bb', 'Eb', 'A', 'Dm', 'Gm', 'Eb', 'A']
const BB = { Dm: [69, 0], Bb: [70, 1], Eb: [75, 1], A: [69, 0], Gm: [67, 0] }
const RC = ['Bb', 'C', 'Dm', 'Dm', 'Bb', 'C', 'A', 'A']
const RB = { Bb: [70, 1], C: [72, 1], Dm: [69, 0], A: [69, 1] }
const chordOf = (n) => (n >> 3 === 2 ? PB : PA)[n & 7]

function plan(mode, i, bio) {
  if (mode === 'intro') return { ...INTRO[Math.min(i, 15)], sw: 0 }
  if (mode === 'boss') {
    // 16-bar dramatic cycle: pedal D, tritone-tinged chords, 16th bass, brass motif
    const n = i % 16,
      ch = BC[n],
      [b, mj] = BB[ch]
    return {
      s: [ch],
      nx: BC[(n + 1) % 16],
      m: [...mini(b, 0, mj), ...mini(b + (n & 2 ? 7 : 0), 8, mj)],
      lead: 'fan',
      dbl: 0.7,
      pad: 1.1,
      drum: 4,
      bp: 3,
      bg: 0.9,
      comp: 2,
      crash: n % 4 === 0,
      fill: n % 8 === 7 ? 'roll' : n % 4 === 3 ? 'tom' : 0,
      riser: n % 8 === 7,
      rumble: 0.3,
      sw: 0,
    }
  }
  if (mode === 'rush') {
    // 8-bar bright loot run: motif in two keys, sparkling 16th harp, four-on-the-floor
    const n = i % 8,
      ch = RC[n],
      [b, mj] = RB[ch]
    return {
      s: [ch],
      nx: RC[(n + 1) & 7],
      m: [...mini(b, 0, mj), ...mini(b + (mj ? 7 : 5), 8, mj)],
      lead: 'chip',
      dbl: 0.6,
      pad: 0.8,
      arp: 2,
      drum: 5,
      bp: 0,
      crash: n % 4 === 0,
      fill: n === 7 ? 'roll' : n === 3 ? 'tom' : 0,
      riser: n === 7,
      sw: 0,
    }
  }
  const n = i % 32,
    sec = n >> 3,
    k = n & 7 // run: 32-bar loop = call / answer / relax+build / climax
  const P = { s: [chordOf(n)], nx: chordOf((n + 1) % 32), lead: 'chip', bp: bio.bp, bg: 1, sw: bio.sw }
  if (sec === 0)
    Object.assign(P, {
      m: A[k],
      drum: k < 4 ? 1 : 2,
      comp: k > 3 ? 1 : 0,
      crash: k === 0,
      fill: k === 7 ? 'tom' : 0,
    })
  if (sec === 1)
    Object.assign(P, {
      m: A[k],
      orn: 1,
      lead: k & 1 ? 'bell' : 'chip',
      oct: k & 1 ? 12 : 0,
      drum: 2,
      comp: 1,
      fill: k === 7 ? 'roll' : k === 3 ? 'tom' : 0,
    })
  if (sec === 2)
    Object.assign(P, {
      m: B[k],
      lead: k < 4 ? 'flute' : 'chip',
      drum: k < 4 ? 0 : k < 6 ? 1 : 2,
      arp: k < 4 ? 1 : 0,
      bp: k < 4 ? 2 : bio.bp,
      bg: k < 4 ? 0.8 : 1,
      pad: k < 4 ? 1.3 : 1,
      comp: k > 5 ? 1 : 0,
      fill: k === 7 ? 'roll' : 0,
      riser: k > 5,
    })
  if (sec === 3)
    Object.assign(P, {
      m: A[k],
      orn: k > 4,
      dbl: 0.7,
      drum: 3,
      comp: 2,
      crash: k === 0 || k === 4,
      fill: k === 7 ? 'roll' : k === 3 ? 'tom' : 0,
      riser: k === 7,
    })
  if (bio.x === 'tw' && sec && sec < 3 && !(k & 1)) P.tweet = 1
  if (bio.x === 'ar' && sec === 1) P.arp = 1
  if (bio.x === 'cl' && sec > 1 && P.drum > 1) P.clap = 1
  if (bio.x === 'tm' && sec && k & 1)
    P.toms = [
      [10, 130, 0.35],
      [11, 105, 0.3],
    ]
  return P
}

// ---------- the bar ----------
export function bar(ctx, out, when, index, mode, biome) {
  const c = ctx,
    bio = BIO[biome & 3],
    P = plan(mode, index | 0, bio)
  const bus = c.createGain(),
    shp = c.createWaveShaper(),
    mg = c.createGain() // soft clip keeps peak <= .45
  shp.curve = res(c).curve
  mg.gain.value = 0.45
  bus.connect(shp)
  shp.connect(mg)
  mg.connect(out)
  const ld = LD[P.lead],
    lw = P.lead === 'bell' ? bio.bell : ld.w || bio.lead
  const fl = (type, f, q = 0.7) => {
    const x = c.createBiquadFilter()
    x.type = type
    x.frequency.value = f
    x.Q.value = q
    x.connect(bus)
    return x
  }
  const hF = fl('highpass', bio.hat),
    sn = fl('bandpass', 1900, 0.8),
    lp = fl('lowpass', ld.lf ?? bio.lf),
    bf = fl('lowpass', BF[bio.bass]),
    pd = fl('lowpass', 3200)
  const segs = P.s.map((x) => (typeof x === 'string' ? [x, 0, 16] : x))
  const hAt = (s) => CH[(segs.find((x) => s >= x[1] && s < x[1] + x[2]) || segs[0])[0]]
  const T = (s) => when + s * STEP + (s & 1 ? P.sw * STEP : 0)
  const nt = (dst, t, d, m, o) =>
    note(c, dst, t, P.fin ? Math.min(d, 0.8) : d, m, P.fin ? { ...o, r: 0.9 } : o)
  const snare = (t, v) => {
    hit(c, sn, t, 0.16, 0.5 * v, t - when)
    kick(c, bus, t, 0.3 * v, 230, 150, 0.1)
  }
  const clap = (t) => {
    ;[0, 0.011, 0.022].forEach((o) => hit(c, sn, t + o, 0.05, 0.25, o * 90))
    hit(c, sn, t + 0.03, 0.12, 0.15, 0.4)
  }
  const crash = (t) => hit(c, hF, t, 1.5, 0.12, 0.3)

  // harmony: pad + bass per chord segment
  for (const [nm, s0, len] of segs) {
    const h = CH[nm],
      t0 = when + s0 * STEP
    for (const v of h.v)
      nt(pd, t0, len * STEP + 0.05, v, {
        w: bio.pad,
        g: PG[bio.pad] * (P.pad ?? 1),
        a: 0.1,
        r: 0.3,
        s: 0.8,
        det: bio.pad === 'sawtooth' || bio.pad === 'p40' ? 6 : 0,
      })
    if (P.bp == null) continue
    const bo = { w: bio.bass, g: BG[bio.bass] * (P.bg ?? 1), a: 0.006, r: 0.07, s: 0.7 }
    for (const [s, o, l] of BP[P.bp])
      if (s >= s0 && s < s0 + len && !(s === 15 && P.nx))
        nt(bf, when + s * STEP, l * STEP * 0.9, h.r + o, bo)
    if (P.nx && s0 + len === 16) {
      const nr = CH[P.nx].r
      nt(bf, when + 15 * STEP, STEP * 0.8, nr + (nr >= h.r ? -1 : 1), bo)
    } // chromatic approach
  }
  // melody (+ optional ornaments and octave doubling)
  let mel = P.m || []
  if (P.orn)
    mel = mel.flatMap(([s, m, l]) =>
      l < 3
        ? [[s, m, l]]
        : [
            [s, m, 1],
            [s + 1, up(m), 1],
            [s + 2, m, l - 2],
          ],
    )
  for (const [s, m, l] of mel) {
    const t = when + s * STEP,
      m2 = m + (P.oct || 0)
    nt(lp, t, l * STEP * 0.94, m2, {
      w: lw,
      g: ld.g,
      a: ld.a,
      r: ld.r,
      s: ld.s,
      det: P.lead === 'chip' ? bio.det : 0,
    })
    const dbl = P.dbl || (P.lead !== 'bell' && bio.ov)
    if (dbl)
      nt(lp, t, l * STEP * 0.9, m2 + 12, {
        w: P.dbl ? 'p25' : 'sine',
        g: ld.g * dbl * 0.5,
        a: ld.a,
        r: ld.r,
        s: ld.s,
      })
  }
  // off-beat chord stabs
  if (P.comp)
    (P.comp === 1 ? [2, 6, 10, 14] : [3, 6, 9, 11, 14]).forEach((s, j) =>
      nt(bus, T(s), STEP * 0.7, hAt(s).v[1 + (j % 3)], {
        w: bio.bell,
        g: 0.045,
        a: 0.004,
        r: 0.05,
        s: 0.4,
      }),
    )
  // harp: 8th-note ring (arp 1) or 16th sparkle (arp 2)
  if (P.arp)
    for (let s = 0; s < 16; s += P.arp === 2 ? 1 : 2) {
      const q = P.arp === 2
      nt(bus, T(s), q ? STEP * 0.8 : 0.4, hAt(s).v[AR[(q ? s : s / 2) % 8]] + 12, {
        w: bio.bell,
        g: q && s % 4 ? 0.03 : 0.045,
        a: 0.002,
        r: q ? 0.06 : 0.3,
        s: 0.3,
      })
    }
  if (P.tweet)
    [
      [9, 0],
      [10, 5],
      [12, 2],
    ].forEach(([s, o]) =>
      nt(bus, when + s * STEP, 0.08, 93 + o + (index % 4) * 2, {
        w: 'sine',
        g: 0.04,
        a: 0.01,
        r: 0.04,
        sl: 6,
      }),
    )
  // drums
  const D = DR[P.drum],
    dv = P.drum === 0 ? 0.55 : 1,
    roll = P.fill === 'roll',
    tom = P.fill === 'tom'
  if (D)
    for (let s = 0; s < 16; s++) {
      const t = T(s),
        [k, sd, h] = [D[0][s], D[1][s], D[2][s]]
      if (k !== '.' && !(s >= 12 && (roll || tom))) kick(c, bus, t, 0.85 * dv, bio.kf, 45, 0.32)
      if (sd !== '.' && !(roll && s >= 8) && !(tom && s >= 12)) {
        snare(t, sd === 'x' ? 1 : 0.35)
        if (P.clap && sd === 'x') clap(t)
      }
      if (h !== '.')
        hit(
          c,
          hF,
          t,
          P.drum > 1 && s % 8 === 6 ? 0.1 : 0.03,
          (s % 4 === 0 ? 0.1 : s % 2 === 0 ? 0.07 : 0.045) * (P.drum === 0 ? 1.2 : 1),
          s * 7.3,
        )
    }
  if (roll) for (let s = 8; s < 16; s++) snare(T(s), 0.25 + (s - 8) * 0.09)
  if (tom) [200, 165, 135, 105].forEach((f, j) => kick(c, bus, T(12 + j), 0.7, f, f * 0.55, 0.25))
  ;(P.toms || []).forEach(([s, f, v]) => kick(c, bus, T(s), v, f, f * 0.55, 0.3))
  if (P.hit) kick(c, bus, when, 0.8, 110, 45, 0.34)
  if (P.fin)
    [74, 78, 81, 86, 90, 93].forEach((m, j) =>
      nt(bus, when + j * STEP * 0.5, 0.5, m, { w: bio.bell, g: 0.06, a: 0.003, r: 0.9, s: 0.2 }),
    )
  if (P.crash) crash(when)
  if (P.riser) sweep(c, bus, when, BAR, 'bandpass', 400, 7000, 0.03, 0.5)
  if (P.rumble) sweep(c, bus, when, BAR, 'lowpass', 90, 420, P.rumble * 0.3, P.rumble)
}
