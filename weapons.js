import { drawSprite } from './sprites.js'

import { glow } from './storm.js'
const TAU = Math.PI * 2
// palettes per rank: [dark, mid, hot]
const P = [
  ['#ff4a12', '#ff9a1f', '#ffe9a0'],
  ['#ffa000', '#ffe040', '#fffbd6'],
  ['#ff3a1a', '#ff8a1a', '#fff0b0'],
  ['#8a1cff', '#ff40e0', '#d8fcff'],
  ['#1f58ff', '#30d8ff', '#ffffff'],
  ['#ff3b6b', '#ffe84a', '#ffffff'],
]
const RAINBOW = ['#ff3b6b', '#ffa02e', '#ffe84a', '#4aff7a', '#3ad2ff', '#9a5cff']
const fr = (v) => v - Math.floor(v)
const hash = (n) => fr(Math.sin(n * 127.1 + 311.7) * 43758.5453) // deterministic noise, no Math.random

function halo(c, x, y, r, color, a) {
  c.globalAlpha = 1
  glow(c, x, y, r, color, a)
}
function px(c, x, y, w, h, col, a = 1) {
  // chunky 2px-grid pixel
  c.globalAlpha = a
  c.fillStyle = col
  c.fillRect(Math.round(x / 2) * 2, Math.round(y / 2) * 2, w, h)
}
function disc(c, x, y, r, col, a = 1) {
  for (let j = -r; j <= r; j += 2) {
    const w = 2 * Math.round(Math.sqrt(r * r - j * j) / 2)
    px(c, x - w, y + j, w * 2, 2, col, a)
  }
}
function streak(c, x, y, L, t, w, p) {
  // tapered flickering fire streak, hot core
  for (let d = 0; d < L; d += 4) {
    const f = d / L,
      ww = Math.max(2, 2 * Math.round((w * (1 - f * 0.85) * (0.8 + 0.2 * Math.sin(t * 40 - d * 0.4))) / 2))
    px(c, x - ww / 2, y + d, ww, 4, f < 0.35 ? p[1] : p[0], 1 - f * 0.85)
    if (f < 0.6) px(c, x - ww / 4, y + d, Math.max(2, 2 * Math.round(ww / 4)), 4, p[2], 1 - f)
  }
}
function embers(c, x, y, t, L, n, spread, cols, seed = 0) {
  // flying bits drifting down the trail
  for (let i = 0; i < n; i++) {
    const p = fr(t * (1.2 + hash(i + seed) * 1.5) + hash(i * 3 + seed)),
      z = p < 0.4 ? 4 : 2
    px(
      c,
      x + (hash(i + 50 + seed) - 0.5) * spread * (0.3 + p) + Math.sin(t * 12 + i) * 2,
      y + p * L,
      z,
      z,
      cols[i % cols.length],
      1 - p,
    )
  }
}

function carrot(c, x, y, t, L, p) {
  halo(c, x, y + 4, 22, p[1], 0.55 + 0.15 * Math.sin(t * 30))
  halo(c, x, y + L * 0.35, 14, p[0], 0.4)
  streak(c, x, y + 8, Math.max(0, L - 8), t, 14, p)
  embers(c, x, y + 8, t, Math.max(0, L - 8), 7, 24, p)
  c.globalAlpha = 1
  drawSprite(c, 'shot', x, y, 24, t)
}
function twin(c, x, y, t, L, p) {
  for (const s of [-1, 1]) {
    const bx = x + s * 7,
      by = y + (s > 0 ? 6 : 0),
      l = Math.max(0, L - (by - y) - 6)
    halo(c, bx, by + 4, 16, p[1], 0.55)
    streak(c, bx, by + 6, l, t, 8, p)
    embers(c, bx, by + 6, t, l, 4, 12, p, s * 7)
    c.globalAlpha = 1
    drawSprite(c, 'shot', bx, by, 16, t + s * 0.3)
  }
  px(c, x - 4, y + 8, 8, 2, p[2], 0.5 + 0.5 * Math.sin(t * 45)) // crackle between barrels
}
function rocket(c, x, y, t, L, p) {
  const F = Math.max(0, L - 10),
    R = '#ff3a1a',
    D = '#c81e12'
  halo(c, x, y + 10, 26, p[1], 0.55)
  for (let i = 0; i < 6; i++) {
    // smoke puffs
    const q = fr(t * 3.2 + i / 6),
      s = 2 * Math.round((4 + q * 8) / 2)
    px(
      c,
      x + Math.sin(i * 5 + t * 5) * (2 + q * 7) - s / 2,
      y + 10 + q * F,
      s,
      s,
      i % 2 ? '#8a8a98' : '#5c5c6c',
      (1 - q) * 0.6,
    )
  }
  streak(c, x, y + 10, F, t, 10, p)
  embers(c, x, y + 10, t, F, 8, 22, p, 3)
  px(c, x - 2, y + 10, 4, 4 + 2 * Math.round(Math.sin(t * 50) + 1), p[2])
  px(c, x - 2, y - 12, 4, 4, R)
  px(c, x - 4, y - 8, 8, 4, R)
  px(c, x - 4, y - 4, 8, 12, '#d8dce8')
  px(c, x - 4, y - 4, 2, 12, '#ffffff')
  px(c, x + 2, y - 4, 2, 12, '#8890a8')
  px(c, x - 2, y - 2, 4, 4, '#30d8ff')
  px(c, x - 8, y + 2, 4, 8, D)
  px(c, x + 4, y + 2, 4, 8, D)
  px(c, x - 2, y + 8, 4, 2, '#444444')
}
function plasma(c, x, y, t, L, p) {
  for (const s of [-1, 1])
    for (let d = 10; d < L; d += 6) {
      // double-helix orb trail
      const f = d / L,
        o = s * Math.sin(t * 14 - d * 0.22) * 7 * (1 - f * 0.4),
        z = 2 * Math.round((6 * (1 - f) + 2) / 2)
      if (s > 0) halo(c, x, y + d, z * 2, p[0], 0.45 * (1 - f))
      px(c, x + o - z / 2, y + d - z / 2, z, z, f < 0.5 ? p[1] : p[0], 1 - f)
    }
  const r = Math.round(3 + Math.sin(t * 22)) * 2
  halo(c, x, y, 26, p[1], 0.9)
  disc(c, x, y, r, p[0])
  disc(c, x, y, r - 2, p[1])
  disc(c, x, y, Math.max(2, r - 4), p[2])
  for (let i = 0; i < 4; i++) {
    const a = t * 9 + (i * TAU) / 4
    px(c, x + Math.cos(a) * (r + 5), y + Math.sin(a) * (r + 5) * 0.6, 4, 4, p[2])
  }
  embers(c, x, y + 8, t, Math.max(0, L - 8), 6, 18, p, 9)
}
function bolt(c, x, y, L, t, seed, amp, col, w, a) {
  // jagged lightning anchored at both ends
  const n = Math.floor(t * 28)
  let prev = 0
  for (let d = 0; d < L; d += 6) {
    const o = (hash(seed + n * 7.3 + d) - 0.5) * 2 * amp * Math.sin((d / L) * Math.PI)
    px(c, x + Math.min(prev, o) - w / 2, y + d, Math.abs(o - prev) + w, 6, col, a)
    prev = o
  }
}
function arc(c, x, y, t, L, p) {
  const n = Math.floor(t * 28)
  halo(c, x, y + L * 0.4, 16, p[0], 0.4)
  halo(c, x, y, 24, p[1], 0.85)
  bolt(c, x, y, L, t, 1, 12, p[0], 6, 0.55)
  bolt(c, x, y, L, t, 1, 12, p[1], 4, 0.9)
  bolt(c, x, y, L, t, 1, 12, p[2], 2, 1)
  bolt(c, x, y, L * 0.7, t, 4, 13, p[1], 2, 0.8) // forked branch
  disc(c, x, y, 6, p[0])
  disc(c, x, y, 4, p[1])
  disc(c, x, y, 2, p[2])
  for (let i = 0; i < 5; i++) {
    // crackling spokes, new shape every flicker step
    const a = hash(i + n) * TAU,
      len = 2 * Math.round(2 + hash(i + n + 9) * 2)
    for (let s = 4; s < 4 + len; s += 2)
      px(c, x + Math.cos(a) * s, y + Math.sin(a) * s, 2, 2, s > len ? p[1] : p[2])
  }
  embers(c, x, y, t, L, 5, 26, p, 2)
}
function prism(c, x, y, t, L) {
  const k = Math.floor(t * 12),
    R = RAINBOW
  halo(c, x, y, 30, R[k % 6], 0.8)
  halo(c, x, y + 14, 22, R[(k + 3) % 6], 0.55)
  const helix = (front) => {
    for (let i = 0; i < 6; i++)
      for (let d = 8; d < L; d += 4) {
        const f = d / L,
          ph = d * 0.14 - t * 16 + (i * TAU) / 6
        if (Math.cos(ph) > 0 === front)
          px(
            c,
            x + Math.sin(ph) * 11 * (1 - f * 0.4) - (front ? 2 : 1),
            y + d,
            front ? 4 : 2,
            4,
            R[i],
            1 - f * 0.85,
          )
      }
  }
  helix(false)
  for (let d = 4; d < L; d += 4) {
    const f = d / L,
      w = 2 * Math.round(3 * (1 - f * 0.7))
    px(c, x - w, y + d, w * 2, 4, '#ffffff', 1 - f * 0.75)
  }
  helix(true)
  const fl = 8 + 2 * Math.round(2 * Math.sin(t * 25))
  px(c, x - 14, y - 1, 28, 2, R[(k + 2) % 6], 0.7)
  px(c, x - 1, y - 12 - fl, 2, fl, '#ffffff', 0.9)
  for (let j = -12; j <= 12; j += 2) {
    // prismatic diamond head
    const w = 12 - Math.abs(j),
      v = 8 - Math.abs(j)
    px(c, x - w, y + j, w * 2, 2, R[k % 6])
    if (v > 0) px(c, x - v, y + j, v * 2, 2, '#ffffff')
  }
  for (let i = 0; i < 6; i++) {
    const a = t * 6 + (i * TAU) / 6
    px(c, x + Math.cos(a) * 14, y + Math.sin(a) * 8, 2, 2, R[i])
  }
  embers(c, x, y + 10, t, Math.max(0, L - 10), 10, 28, R, 5)
}

const FX = [carrot, twin, rocket, plasma, arc, prism]
// A volley shares one animated tile per rank and frame. Clip the tail while
// leaving the muzzle instead of repainting every spark for every projectile.
const trails = new Map()
export function projectile(c, x, y, t, rank, travel) {
  const frame = Math.floor(t * 24) % 24
  const key = rank * 24 + frame
  let tile = trails.get(key)
  if (!tile) {
    tile = document.createElement('canvas')
    tile.width = 80
    tile.height = 132
    FX[rank](tile.getContext('2d'), 40, 36, frame / 24, 70, P[rank])
    trails.set(key, tile)
  }
  const height = Math.min(132, 47 + Math.max(0, Math.round(travel)))
  c.drawImage(tile, 0, 0, 80, height, x - 40, y - 36, 80, height)
}

export function muzzle(c, x, y, t, rank, age) {
  rank = Math.max(0, Math.min(5, rank | 0))
  const k = 1 - age / (0.12 + rank * 0.02)
  if (k <= 0) return
  const p = P[rank],
    seed = Math.floor((t - age) * 100),
    n = Math.round((5 + rank * 1.5) * k),
    u = 1 - k
  c.save()
  halo(c, x, y - 2, 16 + rank * 2, p[1], 0.85 * k)
  if (rank < 3)
    for (let i = 0; i < 4; i++) {
      // tapering smoke puffs
      const s = 2 * Math.round((3 + u * 8 + i) / 2)
      px(
        c,
        x + (hash(seed + i) - 0.5) * 16 * (0.3 + u) - s / 2,
        y - 4 - u * (14 + i * 4),
        s,
        s,
        i % 2 ? '#8a8a98' : '#5c5c6c',
        k * 0.6,
      )
    }
  else
    for (let i = 0, N = 8 + rank * 2; i < N; i++) {
      // expanding energy ring
      const a = (i / N) * TAU + u * 2,
        r = 5 + u * (10 + rank * 2),
        s = k > 0.5 ? 4 : 2
      px(
        c,
        x + Math.cos(a) * r,
        y + Math.sin(a) * r * 0.6,
        s,
        s,
        rank === 5 ? RAINBOW[i % 6] : p[1 + (i % 2)],
        k,
      )
    }
  const arm = (dx, dy, len) => {
    for (let i = 0; i < len; i++) {
      const s = i < 2 ? 4 : 2
      px(
        c,
        x + dx * i * 2 - s / 2,
        y + dy * i * 2 - s / 2,
        s,
        s,
        i < 2 ? p[2] : i < len * 0.6 ? p[1] : p[0],
        k,
      )
    }
  }
  arm(0, -1, Math.round(n * 1.4))
  arm(-1, 0, n)
  arm(1, 0, n)
  arm(0, 1, n >> 1)
  if (rank >= 2)
    for (const [a, b] of [
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1],
    ])
      arm(a, b, Math.round(n * (rank > 2 ? 0.8 : 0.6)))
  px(c, x - 3, y - 3, 6, 6, p[2], k)
  for (let i = 0; i < 3 + rank; i++) {
    // flying sparks
    const a = -Math.PI / 2 + (hash(seed + i * 5) - 0.5) * 2.4,
      r = 6 + u * (14 + hash(seed + i + 20) * 16)
    px(c, x + Math.cos(a) * r, y + Math.sin(a) * r, 2, 2, rank === 5 ? RAINBOW[i % 6] : p[1 + (i % 2)], k)
  }
  c.restore()
}
