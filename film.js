import { drawSprite } from './sprites.js'
import { logo } from './logo.js'

const W = 192,
  H = 352,
  O = '#3b1d4a',
  D = '#1c0d28',
  BT = 60 / 128
const R = Math.round,
  S = Math.sin,
  Co = Math.cos,
  PI = Math.PI
const cl = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v),
  lerp = (a, b, k) => a + (b - a) * k
const eio = (k) => ((k = cl(k)), k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2),
  eo = (k) => 1 - Math.pow(1 - cl(k), 3)
const hs = (n) => {
  n = S(n * 127.1 + 311.7) * 43758.5453
  return n - Math.floor(n)
}
const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
let C = null,
  B,
  b

function mk(w, h, f) {
  const v =
    typeof OffscreenCanvas !== 'undefined'
      ? new OffscreenCanvas(w, h)
      : Object.assign(document.createElement('canvas'), { width: w, height: h })
  const x = v.getContext('2d')
  x.imageSmoothingEnabled = false
  f && f(x, w, h)
  return v
}
function rc(c, x, y, w, h, col) {
  c.fillStyle = col
  c.fillRect(R(x), R(y), R(w), R(h))
}
function disc(c, x, y, r, col) {
  c.fillStyle = col
  x = R(x)
  y = R(y)
  r = Math.max(0, R(r))
  for (let j = -r; j <= r; j++) {
    const w = R(Math.sqrt(r * r - j * j))
    c.fillRect(x - w, y + j, w * 2 + 1, 1)
  }
}
function line(c, x0, y0, x1, y1, col, w = 1) {
  c.fillStyle = col
  const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0)) | 0
  for (let i = 0; i <= n; i++)
    c.fillRect(R(x0 + ((x1 - x0) * i) / n - w / 2), R(y0 + ((y1 - y0) * i) / n - w / 2), w, w)
}
function ring(c, x, y, r, col, n = 48) {
  c.fillStyle = col
  for (let i = 0; i < n; i++) {
    const a = (i / n) * PI * 2
    c.fillRect(R(x + Co(a) * r), R(y + S(a) * r), 2, 2)
  }
}
function star(c, x, y, s, col) {
  rc(c, x - s, y, s * 2 + 1, 1, col)
  rc(c, x, y - s, 1, s * 2 + 1, col)
  rc(c, x - 1, y - 1, 3, 3, '#fff')
}
function sky(h, st) {
  return mk(W, h, (x) => {
    const d = x.createImageData(W, h),
      s = st.map(rgb)
    for (let y = 0; y < h; y++) {
      const f = (y / (h - 1)) * (s.length - 1),
        i = Math.min(s.length - 2, f | 0),
        fr = f - i
      for (let X = 0; X < W; X++) {
        const q = fr > (BY[(y & 3) * 4 + (X & 3)] + 0.5) / 16 ? s[i + 1] : s[i],
          o = (y * W + X) * 4
        d.data[o] = q[0]
        d.data[o + 1] = q[1]
        d.data[o + 2] = q[2]
        d.data[o + 3] = 255
      }
    }
    x.putImageData(d, 0, 0)
  })
}
function tuft(c, x, y, s) {
  if (s > 2) {
    disc(c, x - s, y - s, s + 1, O)
    disc(c, x + s, y - s, s + 1, O)
    disc(c, x, y - s * 2, s + 1, O)
  }
  rc(c, x - s, y - 1, s * 2, Math.max(1, s * 0.8), '#ff8a2a')
  disc(c, x - s, y - s, s, '#2f8a4a')
  disc(c, x + s, y - s, s, '#3f9a4a')
  disc(c, x, y - s * 2, s, '#4fb04a')
  if (s > 1) disc(c, x - s * 0.4, y - s * 2.4, s * 0.45, '#a8e860')
}
function cloud(c, x, y, s, top, bot) {
  const p = [
    [-1.2, 0.2, 0.7],
    [1.2, 0.3, 0.6],
    [0, 0, 1],
    [-0.5, -0.5, 0.7],
    [0.6, -0.4, 0.6],
  ]
  for (const q of p) disc(c, x + q[0] * s, y + q[1] * s, q[2] * s + 1, O)
  for (const q of p) disc(c, x + q[0] * s, y + q[1] * s, q[2] * s, bot)
  for (const q of p) disc(c, x + q[0] * s, y + q[1] * s - 2, q[2] * s - 2, top)
}

function init() {
  C = {}
  B = mk(W, H)
  b = B.getContext('2d')
  C.logo = mk(124, 59, (x) => logo(x))
  C.sh = mk(124, 59)
  C.sky = sky(420, ['#2b1a52', '#5a2f7a', '#a8497f', '#f07a6a', '#ffb35c', '#ffe08a'])
  C.storm = sky(352, ['#0b0818', '#1a1434', '#2a2150', '#3b3366', '#2a2a50'])
  C.mtn = mk(W, 150, (x) => {
    const f = (i) => 40 + 18 * S(i * 0.045 + 1) + 10 * S(i * 0.13) + 4 * S(i * 0.37)
    for (let i = 0; i < W; i++) {
      const t1 = R(f(i))
      rc(x, i, t1 - 1, 1, 1, O)
      rc(x, i, t1, 1, 150, f(i + 1) - f(i) > 0 ? '#6a5aa6' : '#8a78c0')
      if (f(i + 1) <= f(i)) rc(x, i, t1, 1, 2, '#ffc890')
      if (t1 < 34) rc(x, i, t1, 1, 3 + (i % 3), '#fff0ea')
      const t2 = R(80 + 12 * S(i * 0.06 + 3) + 7 * S(i * 0.19))
      rc(x, i, t2 - 1, 1, 1, O)
      rc(x, i, t2, 1, 150, '#5a4a92')
      rc(x, i, t2, 1, 2, '#f09a80')
      rc(x, i, t2 + 18 + ((i * 7) % 5), 1, 150, '#4a3c80')
    }
  })
  const ht = (i) => 25 + 10 * S(i * 0.05) + 5 * S(i * 0.17)
  C.ht = ht
  C.hills = mk(W, 140, (x) => {
    for (let i = 0; i < W; i++) {
      const t = R(ht(i))
      rc(x, i, t - 1, 1, 1, O)
      rc(x, i, t, 1, 140, '#4fae4a')
      rc(x, i, t, 1, 2, '#d8f070')
      rc(x, i, t + 40 + (i % 4 < 2 ? 1 : 0), 1, 140, '#3a8a48')
      rc(x, i, t + 70, 1, 140, '#2a6a44')
    }
    for (let k = 0; k < 22; k++) {
      const tx = hs(k) * W,
        ty = ht(tx) + 6 + hs(k + 9) * 60,
        r = 2 + hs(k + 3) * 3
      disc(x, tx, ty, r + 1, O)
      disc(x, tx, ty, r, '#2a7a44')
      disc(x, tx - 1, ty - 1, r * 0.6, '#7cd05a')
    }
    for (let k = 0; k < 4; k++) {
      const hx = 20 + k * 45 + hs(k + 30) * 10,
        hy = ht(hx) + 18 + k * 6
      rc(x, hx - 1, hy - 5, 10, 9, O)
      rc(x, hx, hy - 4, 8, 7, '#f6e6c8')
      rc(x, hx + 5, hy - 4, 3, 7, '#b8a8d0')
      rc(x, hx - 2, hy - 8, 12, 4, O)
      rc(x, hx - 1, hy - 7, 10, 3, '#d0484a')
      rc(x, hx + 2, hy - 1, 2, 3, '#ffd070')
    }
  })
  C.land = mk(W, 90, (x) => {
    rc(x, 0, 0, W, 90, '#5fb84a')
    for (let y = 0; y < 90; y++) {
      const cx = 96 + 40 * S(y * 0.06 + 1),
        w = 8 + y * 0.35
      rc(x, cx - w - 2, y, w * 2 + 4, 1, O)
      rc(x, cx - w - 1, y, w * 2 + 2, 1, '#e8d090')
      rc(x, cx - w, y, w * 2, 1, '#3d78c8')
      rc(x, cx - w * 0.4, y, w * 0.8, 1, y % 5 < 2 ? '#ffb070' : '#6fb4e8')
    }
  })
  C.field = mk(W, 230, (x) => {
    rc(x, 0, 0, W, 230, '#9a5a3c')
    let y = 0
    for (let r = 0; y < 240; r++) {
      const g = 3 + r * 1.3
      y += g
      rc(x, 0, y, W, 1, '#6a3428')
      rc(x, 0, y + 1, W, R(g * 0.3) + 1, '#c27a4e')
      const sp = 6 + r * 2.2,
        sz = 1 + r * 0.35
      for (let X = (r * 7) % sp; X < W + sp; X += sp) tuft(x, X, y, sz)
    }
  })
  C.bridge = mk(W, 110, (x) => {
    for (let p = 0; p < 4; p++) {
      const px = p * 64 - 10
      rc(x, px, 33, 22, 77, O)
      rc(x, px + 1, 33, 20, 77, '#5a5486')
      rc(x, px + 1, 33, 5, 77, '#7a74a0')
      for (let y = 40; y < 110; y += 7) rc(x, px + 1, y, 20, 1, '#3e3868')
    }
    for (let p = 0; p < 3; p++) {
      const ax = p * 64 + 33
      for (let X = -21; X <= 21; X++) {
        const yy = R(47 - Math.sqrt(441 - X * X) * 0.6)
        rc(x, ax + X, 33, 1, yy - 33, '#6a6490')
        rc(x, ax + X, yy, 1, 1, O)
      }
    }
    rc(x, 0, 20, W, 14, O)
    rc(x, 0, 21, W, 12, '#8a84a8')
    rc(x, 0, 21, W, 2, '#c8c0d8')
    for (let i = 0; i < W; i += 12) {
      rc(x, i, 12, 9, 9, O)
      rc(x, i + 1, 13, 7, 7, '#9a94b8')
      rc(x, i + 1, 13, 7, 2, '#d0c8e0')
    }
    for (let i = 0; i < W; i += 8) rc(x, i + (i % 16 ? 4 : 0), 27, 1, 6, '#5a5486')
  })
  C.cliff = mk(W, 150, (x) => {
    for (let i = 0; i < W; i++) {
      const d = Math.abs(i - 96),
        t = R(12 + d * 0.7 + 4 * S(i * 0.4) + d * d * 0.002)
      rc(x, i, t - 1, 1, 1, O)
      rc(x, i, t, 1, 150, '#3a3462')
      rc(x, i, t, 1, 2, i < 96 ? '#ffb070' : '#6a5aa0')
      if (i < 96) rc(x, i, t + 2, 1, 6 + (i % 5), '#5a4a7a')
      rc(x, i, t + 30 + ((i * 3) % 7), 1, 150, '#2a2448')
    }
  })
}

function sun(c, x, y, t) {
  c.globalAlpha = 0.18
  disc(c, x, y, 46, '#ffe8a0')
  c.globalAlpha = 0.3
  disc(c, x, y, 30, '#fff0b0')
  c.globalAlpha = 1
  disc(c, x, y, 19, '#ffd060')
  disc(c, x, y, 16, '#fff2b0')
  disc(c, x - 4, y - 4, 6, '#fffbe8')
}
function rays(c, x, y, t, col, a, n = 12, len = 420) {
  c.globalAlpha = a
  c.fillStyle = col
  for (let i = 0; i < n; i += 2) {
    const a0 = t * 0.15 + (i / n) * PI * 2,
      a1 = a0 + PI / n
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(x + Co(a0) * len, y + S(a0) * len)
    c.lineTo(x + Co(a1) * len, y + S(a1) * len)
    c.fill()
  }
  c.globalAlpha = 1
}
function windmill(c, x, y, t) {
  for (let j = 0; j < 30; j++) {
    const w = R(4 + j * 0.2)
    rc(c, x - w - 1, y - 30 + j, w * 2 + 2, 1, O)
    rc(c, x - w, y - 30 + j, w, 1, '#f6e2c0')
    rc(c, x, y - 30 + j, w, 1, '#a89cc8')
  }
  rc(c, x - 2, y - 6, 4, 6, '#5a3a4a')
  for (let j = 0; j < 7; j++) rc(c, x - j - 1, y - 37 + j, j * 2 + 3, 1, j ? '#d0484a' : O)
  const a = t * 1.6
  for (let k = 0; k < 4; k++) {
    const an = a + (k * PI) / 2,
      ex = x + Co(an) * 24,
      ey = y - 32 + S(an) * 24
    line(c, x, y - 32, ex, ey, O, 3)
    line(
      c,
      x + Co(an + 0.25) * 6,
      y - 32 + S(an + 0.25) * 6,
      ex + Co(an + 0.25) * -1,
      ey + S(an + 0.2) * 3,
      '#f0dcb0',
      2,
    )
    line(c, x, y - 32, ex, ey, '#8a5a4a', 1)
  }
  disc(c, x, y - 32, 2, O)
}
function bigCarrot(c, x, y, t, wind) {
  const fr = [-1.05, -0.55, -0.1, 0.4, 0.9]
  for (let pass = 0; pass < 3; pass++)
    fr.forEach((a0, f) => {
      const L = 80 + hs(f) * 40
      for (let k = 0; k < L; k += 4) {
        const sw = (S(t * (2 + wind * 6) + f + k * 0.05) * (0.06 + wind * 0.12) * k) / 40,
          an = a0 * (0.6 + (k / L) * 0.5) + sw - PI / 2,
          px = x + Co(an) * k,
          py = y + S(an) * k * 1.0,
          r = (k < 12 ? 2 : 4 - (k / L) * 2) + (k % 8 ? 0 : 1.5)
        if (pass == 0) disc(c, px, py, r + 1, O)
        else if (pass == 1) {
          disc(c, px, py, r, f % 2 ? '#2f8a4a' : '#3fa04a')
          if (k % 8 == 0) {
            const s = k % 16 ? 1 : -1
            disc(c, px + s * 6, py + 2, 3, O)
            disc(c, px + s * 6, py + 2, 2, '#4fb04a')
          }
        } else disc(c, px - 1, py - 1, r * 0.45, '#b8f06a')
      }
    })
  for (let j = 0; j < 34; j++) {
    const w = R(30 * Math.sqrt(1 - Math.pow(j / 34, 1.6)))
    rc(c, x - w - 1, y + j, w * 2 + 2, 1, O)
    rc(c, x - w, y + j, w * 2, 1, '#ff8a2a')
    rc(c, x + w * 0.4, y + j, w * 0.6, 1, '#c8504a')
    rc(c, x - w, y + j, w * 0.3, 1, '#ffc070')
    if (j % 7 == 3) rc(c, x - w * 0.6, y + j, w * 0.9, 1, '#d8602a')
  }
  rc(c, x - 30, y, 60, 2, '#ffd090')
}
function scarf(c, x, y, len, w, t, dir) {
  for (let p = 0; p < 2; p++)
    for (let i = 0; i < len; i++) {
      const py = y + S(i * 0.16 - t * 11) * i * 0.16 + i * 0.1,
        th = w * (1 - (i / len) * 0.35),
        px = x + dir * i
      if (!p) {
        rc(c, px, py - th / 2 - 1, 2, th + 2, O)
        if (i > len - 5) rc(c, px, py + th / 2, 2, 4 + (i % 2) * 3, O)
      } else {
        rc(c, px, py - th / 2, 2, th, '#d8283a')
        rc(c, px, py - th / 2, 2, 2, '#ff6a5a')
        rc(c, px, py + th / 2 - 2, 2, 2, '#8a1838')
        if (i > len - 5) rc(c, px, py + th / 2, 1, 3 + (i % 2) * 3, '#ff6a5a')
      }
    }
}
function rain(c, t, n, col, sp, dx = 0.4) {
  c.fillStyle = col
  for (let i = 0; i < n; i++) {
    const x = R(((hs(i) * 260 + t * sp * dx) % 260) - 40),
      y = R(((hs(i + 50) * 400 + t * sp) % 400) - 30)
    c.fillRect(x, y, 1, 3)
    c.fillRect(x + 1, y + 3, 1, 3)
  }
}
function bolt(c, x, y, y1, seed, k) {
  if (k <= 0) return
  let px = x,
    py = y
  const p = []
  for (let i = 0; py < y1 && i < 60; i++) {
    const nx = px + (hs(seed + i) - 0.5) * 22,
      ny = py + 6 + hs(seed + i * 1.7) * 10
    p.push([px, py, nx, ny])
    if (hs(seed + i * 3) > 0.82) p.push([nx, ny, nx + (hs(i + seed) - 0.5) * 40, ny + 20])
    px = nx
    py = ny
  }
  c.globalAlpha = k * 0.22
  disc(c, px, py, 26, '#8fd8ff')
  c.globalAlpha = k
  for (const q of p) line(c, q[0], q[1], q[2], q[3], '#6fb8ff', 3)
  for (const q of p) line(c, q[0], q[1], q[2], q[3], '#ffffff', 1)
  c.globalAlpha = 1
}
function boom(c, x, y, a, s = 1) {
  if (a < 0 || a > 1) return
  const r = s * (4 + 16 * Math.sqrt(a))
  if (a < 0.65) {
    disc(c, x, y, r + 1, O)
    disc(c, x, y, r, '#ff5a2a')
    disc(c, x, y - 1, r * 0.72, '#ffb040')
    disc(c, x, y - 2, r * 0.42 * (1 - a), '#fff6c0')
  } else {
    c.globalAlpha = (1 - a) / 0.35
    disc(c, x, y - r * 0.3, r * 0.8, '#5a3a6a')
    disc(c, x - 2, y - r * 0.4, r * 0.5, '#7a5a8a')
    c.globalAlpha = 1
  }
  for (let i = 0; i < 8; i++) {
    const an = i * 0.785 + s * 3,
      d = r * 1.3 * a + 3
    rc(c, x + Co(an) * d, y + S(an) * d - a * a * 8, 2, 2, i & 1 ? '#ffe080' : '#ff8a2a')
  }
}
function speed(c, cx, cy, t, col, n = 40, r0 = 60) {
  c.fillStyle = col
  for (let i = 0; i < n; i++) {
    const a = hs(i) * PI * 2,
      r = r0 + ((t * 400 + hs(i + 7) * 300) % 260),
      l = 8 + hs(i + 3) * 20
    for (let k = 0; k < l; k += 2) c.fillRect(R(cx + Co(a) * (r + k)), R(cy + S(a) * (r + k)), 1, 1)
  }
}
function sprite(k, x, y, s, t, v = 0, f = 0) {
  drawSprite(b, k, R(x), R(y), R(s), t, v, f)
}
function stormBg(c, t, shift = 0) {
  c.drawImage(C.storm, 0, 0)
  for (let i = 0; i < 9; i++) {
    const x = ((i * 37 + t * (6 + (i % 3) * 4) + shift) % 280) - 44,
      y = 40 + (i % 4) * 24 + S(t + i) * 3
    cloud(c, x, y, 14 + (i % 3) * 4, '#3e3470', '#241c44')
  }
}
function horde(c, t, t0, seed, dy, hx, hy) {
  for (let i = 0; i < 20; i++) {
    const col = i % 5,
      row = (i / 5) | 0,
      ex = 24 + col * 36 + (row & 1) * 16 + S(t * 3 + i) * 5,
      ey = 70 + row * 42 + (t - t0) * dy + S(t * 8 + i) * 2,
      td = t0 + 0.25 + hs(i + seed) * 1.6
    if (t < td) sprite(i % 3 ? 'soldier' : 'enemy', ex, ey, i % 4 ? 26 : 22, t, i % 3 ? (i + seed) % 8 : 0)
    else boom(c, ex, ey, (t - td) / 0.55, 1 + (i % 2) * 0.4)
  }
  for (let k = 0; k < 34; k++) {
    const ts = t0 + k * 0.055
    if (t < ts) continue
    const ay = hy - 14 - (t - ts) * 460
    if (ay < -20) continue
    sprite('shot', hx + ((k % 3) - 1) * 9 + (hs(k + seed) - 0.5) * 4, ay, 15, t)
  }
  c.globalAlpha = 0.5 + 0.5 * S(t * 40)
  disc(c, hx, hy - 18, 5, '#fff2a0')
  c.globalAlpha = 1
}

function s1(c, t) {
  const cam = 208 * eio((t - 0.4) / 4.8),
    sy = 190 - 62 * eo(t / 6.5)
  c.drawImage(C.sky, 0, R(-cam * 0.25 - 20))
  rays(c, 96, sy - cam * 0.25, t, '#fff0b0', 0.12)
  sun(c, 96, sy - cam * 0.25, t)
  for (let i = 0; i < 5; i++)
    cloud(c, ((i * 53 + t * 5) % 260) - 34, 40 + i * 17 - cam * 0.3, 9 + (i % 2) * 4, '#ffd6a0', '#d07890')
  for (let i = 0; i < 4; i++) {
    const bx = ((t * 22 + i * 30) % 240) - 20,
      by = 90 + i * 9 + S(t * 6 + i) * 3 - cam * 0.3
    rc(c, bx, by, 2, 1, O)
    rc(c, bx + 2, by + 1, 2, 1, O)
    rc(c, bx + 4, by, 2, 1, O)
  }
  c.drawImage(C.mtn, 0, R(150 - cam * 0.45))
  const hy = R(232 - cam * 0.65)
  c.drawImage(C.hills, 0, hy)
  windmill(c, 150, hy + R(C.ht(150)) + 2, t)
  const ly = R(318 - cam * 0.85)
  c.drawImage(C.land, 0, ly)
  for (let i = 0; i < 14; i++) {
    const y = (i * 6.3 + t * 9) % 90,
      cx = 96 + 40 * S(y * 0.06 + 1) + (hs(i) - 0.5) * (8 + y * 0.5)
    if ((t * 4 + i) % 2 < 1) rc(c, cx, ly + y, 2, 1, '#fff6d0')
  }
  const fy = R(360 - cam)
  c.drawImage(C.field, 0, fy)
  const k = S(t * 2.4) * 1.5
  tuft(c, 96 + k, fy + 112, 6)
  if (t > 3.6) {
    const g = cl((t - 3.6) * 2) * (0.5 + 0.5 * S(t * 9))
    c.globalAlpha = g
    star(c, 103, fy + 96, 4, '#fff6c0')
    c.globalAlpha = 1
  }
  for (let i = 0; i < 10; i++) {
    c.globalAlpha = 0.6
    rc(c, hs(i) * W + S(t + i) * 12, (hs(i + 4) * H - t * 8 + 400) % H, 1, 1, '#fff0b0')
  }
  c.globalAlpha = 1
}
function s1b(c, t) {
  const l = t - 6.3
  c.drawImage(C.sky, 0, -200, W, 550)
  c.drawImage(C.hills, 0, 208)
  c.globalAlpha = 0.25
  for (let i = 0; i < 9; i++)
    disc(
      c,
      hs(i) * W,
      140 + hs(i + 5) * 90 + S(t + i) * 4,
      8 + hs(i + 2) * 14,
      i % 2 ? '#ffe8a0' : '#ff9a70',
    )
  c.globalAlpha = 1
  rc(c, 0, 250, W, 20, '#4f8a44')
  rc(c, 0, 250, W, 2, '#c8e070')
  for (let i = 0; i < W; i += 9) tuft(c, i + ((i * 3) % 5), 262, 3)
  disc(c, 96, 470, 170, O)
  disc(c, 96, 471, 168, '#8a4a32')
  disc(c, 80, 465, 160, '#a85c3c')
  for (let i = 0; i < 40; i++)
    rc(c, 20 + hs(i) * 150, 300 + hs(i + 8) * 50, 2 + (i % 2), 1, i % 3 ? '#6a3428' : '#d08a5a')
  const wind = cl((l - 0.6) * 2)
  bigCarrot(c, 96, 292, t, wind)
  const dy = cl(l * 0.8) * 40
  disc(c, 74 - dy * 0.3, 218 + dy, 3, O)
  disc(c, 74 - dy * 0.3, 218 + dy, 2, '#a8e0ff')
  rc(c, 73 - dy * 0.3, 217 + dy, 1, 1, '#fff')
  c.globalAlpha = 0.35 + 0.15 * S(t * 3)
  disc(c, 30, 70, 26, '#fff0b0')
  disc(c, 70, 130, 8, '#ffd080')
  disc(c, 110, 190, 5, '#ffb0a0')
  c.globalAlpha = 1
  if (l > 0.7) {
    const k = eio((l - 0.7) / 0.5)
    c.globalAlpha = 0.62
    rc(c, 0, 0, W, H * k * 1.1, '#1a1030')
    c.globalAlpha = 1
  }
}
function s2(c, t) {
  const l = t - 7.5,
    ky = lerp(260, 140, eio(l / 2.4))
  stormBg(c, t)
  bolt(c, 40, 20, 150, 3, cl(1 - Math.abs(l - 0.9) * 6))
  bolt(c, 160, 10, 160, 9, cl(1 - Math.abs(l - 2.3) * 6))
  c.globalAlpha = 0.3
  disc(c, 96, ky, 84, '#9a3ad0')
  c.globalAlpha = 1
  sprite('boss', 96, ky, 180, t, 0)
  c.drawImage(C.mtn, 0, 150)
  c.globalAlpha = 0.55
  rc(c, 0, 150, W, 150, '#160c2a')
  c.globalAlpha = 1
  rc(c, 0, 238, W, 114, '#1e2a50')
  for (let i = 0; i < 20; i++) rc(c, hs(i) * W, 250 + hs(i + 3) * 100, 6 + hs(i) * 10, 1, '#3a5a8a')
  for (let i = 0; i < 12; i++) {
    const x = ((i * 22 + l * 26) % 250) - 30
    sprite('soldier', x, 207 + (S(t * 10 + i) > 0 ? -1 : 0), 26, t, i % 8)
  }
  c.drawImage(C.bridge, 0, 200)
  for (let i = 0; i < 4; i++) {
    const tx = 12 + i * 48
    rc(c, tx, 207, 2, 6, '#5a3a2a')
    c.globalAlpha = 0.3
    disc(c, tx + 1, 204, 7, '#ff9040')
    c.globalAlpha = 1
    disc(c, tx + 1, 204 + S(t * 20 + i), 2, '#ffd060')
  }
  rain(c, t, 90, '#7a8ac8', 300)
  for (let i = 0; i < 10; i++) {
    const a = (t * 3 + hs(i)) % 1
    ring(c, hs(i + 20) * W, 300 + hs(i + 4) * 40, a * 5, '#6a8ac0', 10)
  }
}
function s2b(c, t) {
  const l = t - 10.3,
    st = (l / BT) % 1 < 0.15 ? 2 : 0
  stormBg(c, t, 40)
  bolt(c, 150, 0, 140, 21, cl(1 - Math.abs(l - 0.95) * 6))
  bolt(c, 30, 0, 170, 33, cl(1 - Math.abs(l - 2.35) * 6))
  const kz = 200 + l * 16
  c.globalAlpha = 0.25
  disc(c, 96, 150, 110, '#9a3ad0')
  c.globalAlpha = 1
  sprite('boss', 96, 150 + st, kz, t, 0)
  rc(c, 0, 232, W, 120, '#2a2240')
  rc(c, 0, 232, W, 2, '#4a4070')
  for (let i = 0; i < 14; i++) {
    const x = ((i * 18 - l * 20) % 260) + 30
    sprite('soldier', x, 222, 22, t, (i + 3) % 8)
  }
  c.globalAlpha = 0.45
  rc(c, 0, 212, W, 22, '#160c2a')
  c.globalAlpha = 1
  rc(c, 0, 262, W, 90, '#1e1630')
  for (let i = 0; i < 8; i++) rc(c, hs(i) * W, 275 + i * 8, 20 + hs(i) * 20, 2, '#4a3c70')
  for (let i = 0; i < 6; i++) {
    const x = ((i * 62 - l * 56) % 372) + 200 - 80,
      v = [0, 2, 6, 4, 1, 7][i]
    sprite('soldier', x, 280 + (S(t * 12 + i) > 0 ? -2 : 0) + st, 84, t, v)
  }
  rain(c, t, 120, '#8a9ad8', 360, 0.5)
}
function s3a(c, t) {
  stormBg(c, t)
  sprite('boss', 96, 110, 70, t, 0)
  c.globalAlpha = 0.6
  rc(c, 0, 60, W, 100, '#1a1030')
  c.globalAlpha = 0.22
  c.fillStyle = '#ffc070'
  c.beginPath()
  c.moveTo(30, 0)
  c.lineTo(64, 0)
  c.lineTo(128, 250)
  c.lineTo(70, 250)
  c.fill()
  c.globalAlpha = 1
  c.drawImage(C.cliff, 0, 232)
  scarf(b, 100, 206, 30, 5, t, 1)
  sprite('hero', 96, 214, 58, t, 0)
  for (let i = 0; i < 24; i++) {
    const x = W - ((t * 180 + hs(i) * 300) % 300),
      y = hs(i + 5) * H
    rc(c, x, y, 6, 1, i % 3 ? '#8a7ac0' : '#7cd05a')
  }
  rain(c, t, 40, '#6a7ab8', 300)
}
function s3b(c, t) {
  const l = t - 15,
    p = cl((l - 1) / 0.8)
  c.drawImage(C.storm, 0, 0)
  rays(c, 96, 180, t * 3, p > 0 ? '#ffb040' : '#5a2050', 0.5 + p * 0.3, 16, 300)
  c.globalAlpha = p * 0.45
  disc(c, 96, 180, 70 + p * 30, '#ffd060')
  c.globalAlpha = 1
  for (let i = 0; i < 3; i++) if (p > 0) ring(c, 96, 180, ((l * 90 + i * 40) % 120) + 20, '#ffe8a0', 64)
  speed(c, 96, 180, t, '#c8b8ff', 50, 95)
  scarf(b, 108, 236, 95, 14, t * 1.3, 1)
  scarf(b, 100, 240, 70, 10, t * 1.5 + 0.5, 1)
  const fl = p > 0 && (l / BT) % 1 < 0.2 ? 0.35 : 0
  sprite('face', 96, 180 + S(t * 2) * 2, 162, t, 0, fl)
  for (let i = 0; i < 30 && p > 0; i++) {
    const a = i * 0.9 + t,
      r = 110 - ((t * 120 + i * 9) % 100)
    rc(c, 96 + Co(a) * r, 180 + S(a) * r, 2, 2, i % 2 ? '#fff0a0' : '#ffb040')
  }
}
function s3c(c, t) {
  const l = t - 16.875
  c.drawImage(C.sky, 0, -240, W, 592)
  c.drawImage(C.mtn, 0, 245)
  if (l < 0.95) {
    rays(c, 96, 176, t, '#fff0b0', 0.25)
    rc(c, 80, 140, 32, 220, O)
    rc(c, 82, 140, 28, 220, '#9a5a3a')
    rc(c, 82, 140, 6, 220, '#c88a5a')
    for (let s = -1; s < 2; s += 2)
      (line(c, 96, 170, 96 + s * 90, 150 + s * 0, O, 7), line(c, 96, 170, 96 + s * 88, 150, '#ff8a2a', 4))
    const pull = eo((l - 0.2) / 0.3)
    line(c, 8, 150, 96, 170 + pull * 40, '#f6e6c8', 1)
    line(c, 184, 150, 96, 170 + pull * 40, '#f6e6c8', 1)
    const ay = lerp(-80, 150, eio(l / 0.47))
    sprite('shot', 96, ay, 120, t)
    if (l > 0.47) {
      const k = cl((l - 0.47) * 4)
      for (let i = 0; i < 10; i++) {
        const a = i * 0.63
        rc(c, 96 + Co(a) * k * 40, 200 + S(a) * k * 30, 2, 2, '#ffe080')
      }
    }
  } else {
    const q = l - 0.95
    speed(c, 96, 140, t, '#fff2c0', 60, 40)
    c.globalAlpha = 0.3 + 0.2 * S(t * 30)
    disc(c, 96, 150, 40 + q * 20, '#ffd060')
    c.globalAlpha = 1
    scarf(b, 104, 224, 40, 7, t, 1)
    sprite('hero', 96, 214, 118, t, 0, cl(0.3 - q))
    star(c, 96, 140 - q * 8, R(4 + q * 8), '#fff6c0')
  }
}
function s4(c, t) {
  const l = t - 18.75,
    cut = (l / (4 * BT)) | 0,
    u = l - cut * 4 * BT,
    ev = cl(1 - u / 0.4),
    sc = (t * 80) % 64
  rc(c, 0, 0, W, H, '#4a7a3a')
  for (let y = -64; y < H; y += 64)
    for (let x = 0; x < W; x += 48) {
      rc(c, x + (y % 128 ? 0 : 24), y + sc, 20, 8, '#5a8a44')
      rc(c, x + 10, y + sc + 30, 6, 4, '#3a5a3a')
    }
  for (let i = 0; i < 10; i++) rc(c, hs(i) * W, (hs(i + 3) * H + t * 80) % H, 3, 2, '#8a5a3a')
  if (cut == 0) {
    const hx = 96 + S(t * 3) * 40
    horde(c, t, 18.75, 1, 30, hx, 272)
    sprite('hero', hx, 280, 42, t, 0)
  } else if (cut == 1) {
    const hx = 96 + S(t * 4) * 30
    horde(c, t, 20.625, 7, 60, hx, 262)
    for (let i = 0; i < 3; i++) {
      const tb = 20.9 + i * 0.5
      if (t > tb && t < tb + 0.25) bolt(c, 40 + i * 55, 0, 90 + i * 30, i * 11 + 40, 1 - (t - tb) * 4)
    }
    sprite('hero', hx, 272, 60, t, 1, ev)
  } else if (cut == 2) {
    const tk = u < 2 * BT,
      hx = 96 + S(t * 5) * 24
    horde(c, t, 22.5, 13, 50, hx, 262)
    for (let i = 0; i < 5; i++) {
      const ts = 22.6 + i * 0.33,
        a = (t - ts) / 0.55
      boom(c, 30 + hs(i + 3) * 130, 90 + hs(i + 7) * 110, a, 2)
    }
    sprite('hero', hx, 272, 64, t, tk ? 2 : 4, tk ? ev : cl(1 - (u - 2 * BT) / 0.4))
    if (!tk) {
      line(b, hx - 10, 250, hx - 10, 0, '#ff3a5a', 3)
      line(b, hx + 10, 250, hx + 10, 0, '#ff3a5a', 3)
      line(b, hx - 10, 250, hx - 10, 0, '#fff', 1)
      line(b, hx + 10, 250, hx + 10, 0, '#fff', 1)
    }
  } else {
    c.drawImage(C.storm, 0, 0)
    const my = lerp(340, 262, eo(u / 0.6)),
      bw = 8 + 3 * S(t * 30)
    sprite('boss', 96, 110, 150, t, 0, 0.16 + 0.14 * S(u * 15))
    if (u > 0.5) {
      rc(c, 96 - bw - 2, 0, bw * 2 + 4, my - 30, O)
      rc(c, 96 - bw, 0, bw * 2, my - 30, '#ffb020')
      rc(c, 96 - bw / 2, 0, bw, my - 30, '#fff6c0')
      for (let i = 0; i < 6; i++)
        boom(c, 50 + hs(i + 40) * 92, 70 + hs(i + 41) * 80, (u - 0.6 - i * 0.18) / 0.5, 1.6)
    }
    c.globalAlpha = 0.35
    disc(c, 96, my, 40, '#ffe080')
    c.globalAlpha = 1
    for (let i = 0; i < 20; i++) {
      const a = hs(i) * PI * 2,
        r = (t * 60 + i * 13) % 70
      rc(c, 96 + Co(a) * r, my + S(a) * r, 2, 2, '#fff0a0')
    }
    sprite('hero', 96, my, 92, t, 5, ev)
  }
  if (ev > 0) ring(c, 96, 272, (1 - ev) * 90, '#fff6c0', 56)
}
function s5(c, t) {
  const l = t - 26.25
  c.drawImage(C.sky, 0, -150)
  rays(c, 96, 110, t, '#fff2b0', 0.22, 16)
  c.globalAlpha = 0.4
  disc(c, 96, 110, 70, '#ffe08a')
  c.globalAlpha = 1
  c.drawImage(C.mtn, 0, 180)
  c.drawImage(C.hills, 0, 232)
  windmill(c, 30, 232 + R(C.ht(30)), t)
  c.drawImage(C.field, 0, 290)
  const fy = lerp(420, 238, eo((l - 0.35) / 0.6))
  scarf(b, 112, fy + 44, 70, 11, t, 1)
  sprite('face', 96, fy + S(t * 3) * 2, 112, t, 0)
  const k = cl((l - 0.15) / 0.45),
    s = k < 1 ? lerp(3.6, 1.45, eio(k)) : 1.45 + 0.12 * S((l - 0.6) * 14) * Math.exp(-(l - 0.6) * 4)
  const sh = C.sh.getContext('2d')
  sh.globalCompositeOperation = 'source-over'
  sh.clearRect(0, 0, 124, 59)
  sh.drawImage(C.logo, 0, 0)
  sh.globalCompositeOperation = 'source-atop'
  const sx = (((l - 1) * 160) % 400) - 60
  sh.globalAlpha = 0.7
  sh.fillStyle = '#fff'
  sh.beginPath()
  sh.moveTo(sx, 0)
  sh.lineTo(sx + 14, 0)
  sh.lineTo(sx - 6, 59)
  sh.lineTo(sx - 20, 59)
  sh.fill()
  sh.globalAlpha = 1
  if (l > 0.15) {
    const w = R(124 * s),
      h = R(59 * s)
    c.drawImage(C.sh, R(96 - w / 2), R(112 - h / 2), w, h)
  }
  for (let i = 0; i < 26; i++) {
    const x = hs(i) * W + S(t * 2 + i) * 8,
      y = ((hs(i + 9) * H + l * (40 + hs(i) * 40)) % (H + 20)) - 10
    if (i % 2) {
      rc(c, x, y, 2, 4, O)
      rc(c, x, y, 1, 3, '#ff8a2a')
      rc(c, x, y - 1, 2, 1, '#5fcf4a')
    } else if ((t * 3 + i) % 1 < 0.5) star(c, x, y, 2, '#fff6c0')
  }
}

function wipe(c, k) {
  if (k <= 0) return
  c.fillStyle = D
  for (let y = 0; y < H; y += 16)
    for (let x = 0; x < W; x += 16) {
      const d = (Math.abs(x + 8 - 96) + Math.abs(y + 8 - 176)) / 272,
        s = R(cl(k * 2 - d) * 16)
      if (s > 0) c.fillRect(x + 8 - s / 2, y + 8 - s / 2, s, s)
    }
}

export function film(c, t) {
  if (!C) init()
  t = cl(t, 0, 30)
  b.setTransform(1, 0, 0, 1, 0, 0)
  b.globalAlpha = 1
  b.globalCompositeOperation = 'source-over'
  b.imageSmoothingEnabled = false
  rc(b, 0, 0, W, H, D)
  let z = 1,
    fx = 96,
    fy = 176,
    rot = 0,
    sx = 0,
    sy = 0
  if (t < 6.3) {
    s1(b, t)
    if (t > 5) {
      z = 1 + 1.6 * eio((t - 5) / 1.3)
      fy = lerp(176, 262, eio((t - 5) / 1.3))
    }
  } else if (t < 7.5) {
    s1b(b, t)
    z = 1 + 0.08 * (t - 6.3)
  } else if (t < 10.3) {
    s2(b, t)
    z = 1 + 0.05 * (t - 7.5)
  } else if (t < 13.125) {
    s2b(b, t)
    z = 1.04 + 0.03 * (t - 10.3)
    sx = R(S(t * 50) * (((t - 10.3) / BT) % 1 < 0.15 ? 2 : 0))
  } else if (t < 15) {
    s3a(b, t)
    z = 1 + 0.06 * (t - 13.125)
    fy = lerp(176, 200, eio((t - 13.125) / 1.8))
  } else if (t < 16.875) {
    s3b(b, t)
    z = 1.02 + 0.05 * (t - 15)
    if (t > 16) {
      sx = R(S(t * 70))
      sy = R(Co(t * 60))
    }
  } else if (t < 18.75) {
    s3c(b, t)
    z = t < 17.825 ? 1 + 0.1 * eo((t - 16.875) * 2) : 1.12 - 0.06 * (t - 17.825)
  } else if (t < 26.25) {
    s4(b, t)
    const cut = ((t - 18.75) / (4 * BT)) | 0
    z = 1.05
    if (cut == 1) ((rot = -0.12), (z = 1.25))
    if (cut == 2) ((rot = 0.08), (z = 1.18))
    if (cut == 3) z = 1.05 + 0.04 * S(t * 4)
    sx = R(S(t * 47) * 1.5)
    sy = R(Co(t * 53) * 1.5)
  } else {
    s5(b, t)
    z = 1 + 0.04 * cl(1 - (t - 26.25))
  }
  c.setTransform(1, 0, 0, 1, 0, 0)
  c.globalAlpha = 1
  c.imageSmoothingEnabled = false
  c.fillStyle = D
  c.fillRect(0, 0, W, H)
  c.translate(96 + sx, 176 + sy)
  c.rotate(rot)
  c.scale(z, z)
  c.drawImage(B, -fx, -fy)
  c.setTransform(1, 0, 0, 1, 0, 0)
  for (const tb of [7.5, 13.125, 18.75, 26.25]) {
    const d = Math.abs(t - tb)
    if (d < 0.18) wipe(c, 1 - d / 0.18)
  }
  if (t < 0.4) wipe(c, 1 - t / 0.4)
}
