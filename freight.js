const N = 32,
  P = '#3a1238',
  cache = {}

function buf() {
  const g = new Array(N * N).fill(null)
  const s = (x, y, c) => {
    x = Math.round(x)
    y = Math.round(y)
    if (x >= 1 && y >= 1 && x < N - 1 && y < N - 1) g[y * N + x] = c
  }
  const r = (x, y, w, h, c) => {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) s(x + i, y + j, c)
  }
  const d = (cx, cy, R, c) => {
    for (let y = -R; y <= R; y++)
      for (let x = -R; x <= R; x++) if (x * x + y * y <= R * R + R * 0.8) s(cx + x, cy + y, c)
  }
  return { g, s, r, d }
}

function bake(g) {
  const o = g.slice()
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      if (g[y * N + x]) continue
      for (let j = -1; j <= 1; j++)
        for (let i = -1; i <= 1; i++) {
          const X = x + i,
            Y = y + j
          if (X >= 0 && Y >= 0 && X < N && Y < N && g[Y * N + X] && g[Y * N + X] !== P) o[y * N + x] = P
        }
    }
  const cv = document.createElement('canvas')
  cv.width = cv.height = N
  const k = cv.getContext('2d')
  for (let y = 0; y < N; y++) {
    let x = 0
    while (x < N) {
      const c = o[y * N + x]
      let e = x + 1
      while (e < N && o[y * N + e] === c) e++
      if (c) {
        k.fillStyle = c
        k.fillRect(x, y, e - x, 1)
      }
      x = e
    }
  }
  return cv
}

function crate(f) {
  const { g, s, r } = buf(),
    sway = [0, 1, 0, -1][f]
  ;[
    [6, 7],
    [11, 5],
    [16, 6],
    [21, 5],
  ].forEach(([cx, ty], i) => {
    const h = 15 - ty,
      w = i % 2 ? sway : -sway
    r(cx, ty, 4, h, '#ff7a12')
    r(cx, ty, 1, h, '#ffb347')
    r(cx + 3, ty, 1, h, '#d94e0a')
    for (let y = ty + 2; y < 15; y += 3) s(cx + 2, y, '#d94e0a')
    s(cx, ty, '#fff3d0')
    r(cx + 1, ty - 1, 2, 1, '#3ecf4a')
    s(cx + 1 + w, ty - 2, '#3ecf4a')
    s(cx + 1 + w, ty - 3, '#9cffc8')
    s(cx - 1 + w, ty - 2, '#2a9e3a')
    s(cx + 3 + w, ty - 2, '#3ecf4a')
    s(cx + 4 + w, ty - 3, '#9cffc8')
  })
  r(3, 14, 26, 16, '#e8a531')
  r(3, 14, 26, 1, '#ffd864')
  r(3, 15, 26, 1, '#f2bb45')
  for (const y of [20, 25]) {
    r(3, y, 26, 1, '#b86f1c')
    r(5, y + 1, 22, 1, '#f6c24a')
  }
  r(3, 29, 26, 1, '#a65e17')
  r(3, 14, 2, 16, '#c97f22')
  r(3, 14, 1, 16, '#ffd864')
  r(27, 14, 2, 16, '#a65e17')
  ;[
    [9, 18],
    [18, 17],
    [13, 23],
    [22, 23],
    [8, 27],
    [19, 28],
  ].forEach(([x, y]) => {
    s(x, y, '#c97f22')
    s(x + 1, y, '#c97f22')
  })
  s(6, 17, '#fff')
  s(7, 17, '#c8ffe6')
  s(6, 18, '#9cffc8')
  r(6, 22, 3, 1, '#9cffc8')
  s(6, 22, '#fff')
  for (const cx of [8, 20]) {
    r(cx, 13, 4, 5, '#9aa7b8')
    r(cx, 13, 4, 1, '#e8f0ff')
    s(cx, 14, '#e8f0ff')
    r(cx + 3, 14, 1, 4, '#5b6478')
    r(cx + 1, 15, 2, 1, '#5b6478')
    s(cx + 1, 16, '#5b6478')
  }
  const [sx, sy] = [
    [26, 9],
    [4, 10],
    [27, 21],
    [14, 2],
  ][f]
  s(sx, sy, '#fff')
  s(sx - 1, sy, '#9cffc8')
  s(sx + 1, sy, '#9cffc8')
  s(sx, sy - 1, '#9cffc8')
  s(sx, sy + 1, '#9cffc8')
  return g
}

function mine(f) {
  const { g, s, r, d } = buf(),
    flap = [-2, 0, 2, 0][f]
  for (const side of [-1, 1])
    for (let k = 0; k < 7; k++) {
      const x = side < 0 ? 8 - k : 23 + k
      const top = 11 + Math.round((flap * k) / 6) - (k >> 1),
        h = Math.max(2, 7 - k)
      r(x, top, 1, h, '#2a1830')
      s(x, top, '#ff3b4e')
      s(x, top + h - 1, '#5a2a4a')
      if (k % 2) s(x, top + 1, '#7a1a30')
    }
  r(13, 7, 6, 2, '#2a1830')
  r(14, 7, 2, 1, '#5a2a4a')
  r(15, 4, 2, 3, '#9aa7b8')
  r(16, 4, 1, 3, '#5b6478')
  if (f % 2 === 0) {
    s(16, 2, '#fff')
    s(15, 2, '#ffee55')
    s(17, 2, '#ffee55')
    s(16, 1, '#ffee55')
    s(16, 3, '#ff8a00')
    if (f === 0) {
      s(14, 1, '#ffb020')
      s(18, 3, '#ffb020')
    }
  } else s(16, 3, '#ff6a00')
  d(16, 17, 9, '#9c0f2a')
  d(15, 16, 8, '#e8203a')
  d(13, 13, 3, '#ff5a6e')
  s(12, 12, '#fff')
  s(13, 11, '#fff')
  s(12, 11, '#fff')
  s(11, 13, '#ffd0d8')
  for (let y = 14; y <= 19; y++)
    for (let x = 7; x <= 25; x++)
      if ((x - 16) ** 2 + (y - 17) ** 2 <= 88) s(x, y, y === 14 ? '#4a3050' : '#241428')
  s(9, 16, '#9aa7b8')
  s(23, 16, '#9aa7b8')
  s(9, 17, '#5b6478')
  s(23, 17, '#5b6478')
  const glow = ['#ffee55', '#ffb020', '#ff6a00', '#ffb020'][f]
  d(16, 17, 2, '#ff2a00')
  r(15, 16, 3, 3, glow)
  s(16, 17, '#fff')
  s(15, 16, '#fff')
  ;[' ### ', '#####', '#.#.#', '#####', '.#.#.'].forEach((row, j) => {
    for (let i = 0; i < 5; i++) {
      const ch = row[i]
      if (ch === '#') s(14 + i, 20 + j, j === 0 && i === 1 ? '#fff' : '#f4eee0')
      else if (ch === '.') s(14 + i, 20 + j, P)
    }
  })
  return g
}

function tile(kind, f) {
  const key = kind + f
  return cache[key] || (cache[key] = bake(kind === 'mine' ? mine(f) : crate(f)))
}

export function cargo(c, x, y, kind, t, size) {
  const sz = Math.max(48, Math.min(70, size || 56))
  const isMine = kind === 'mine'
  const f = Math.floor(t * (isMine ? 10 : 6)) & 3
  const bob = Math.sin(t * (isMine ? 5 : 3)) * sz * (isMine ? 0.05 : 0.04)
  const smooth = c.imageSmoothingEnabled
  c.imageSmoothingEnabled = false
  c.drawImage(
    tile(isMine ? 'mine' : 'crate', f),
    Math.round(x - sz / 2),
    Math.round(y - sz / 2 + bob),
    sz,
    sz,
  )
  c.imageSmoothingEnabled = smooth
}
