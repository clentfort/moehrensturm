export function horizon(c, biome) {
  const PAL = [
    {
      sky: ['#3f8fe0', '#59a8ea', '#7cc2f0', '#a3d8f2', '#c8ecf0', '#eaf7e2'],
      orb: { x: 146, y: 26, r: 7, core: '#fff4b8', glow: '#ffe070' },
      rays: 1,
      cl: ['#9cc4e8', '#e8f4fa', '#ffffff'],
      mt: ['#7f9fd0', '#5f86b5', '#f0f6ff'],
      sh: '#2a2a78',
      hill: ['#4e9c58', '#2c7a46', '#8ccc5c'],
      pine: ['#1c5438', '#4ca85a', '#3a2418'],
      st: ['#2e2a4e', '#524670', '#8a78a8'],
      roof: ['#4a2070', '#8a48b0'],
      win: '#ffe27a',
      wat: ['#2f8ea8', '#46b0bc', '#72d2c8', '#d4f8ec'],
      birds: 1,
    },
    {
      sky: ['#3a1f4f', '#7a2a5a', '#c4403f', '#ef7a35', '#ffb040', '#ffdf80'],
      orb: { x: 62, y: 60, r: 11, core: '#fff0a0', glow: '#ffb040' },
      rays: 1,
      cl: ['#6a2c5a', '#e8603c', '#ffc470'],
      mt: ['#5a2450', '#3c1a42', '#ff9a50'],
      sh: '#40104a',
      hill: ['#5a2a3e', '#3a1c32', '#a04a3a'],
      pine: ['#1c0f26', '#7a4040', '#1a0c18'],
      st: ['#1c1030', '#3c2250', '#c8604a'],
      roof: ['#2a0c30', '#a03a58'],
      win: '#ffc850',
      wat: ['#6a2646', '#b03c38', '#f06a30', '#ffd070'],
      fx: '#ffb040',
      birds: 1,
    },
    {
      sky: ['#0b1640', '#14265c', '#1f3c7a', '#3560a0', '#5a88bc', '#8db4d4'],
      orb: { x: 140, y: 24, r: 7, core: '#f4f8ff', glow: '#9cc4f0' },
      stars: 40,
      aurora: 1,
      cl: ['#2a4478', '#6c92c4', '#cfe4f8'],
      mt: ['#3d5c92', '#2a4272', '#e8f4ff'],
      sh: '#0b1640',
      hill: ['#5e82ae', '#9cbcd6', '#e4f2f8'],
      pine: ['#1c4660', '#bfe0e8', '#2a2030'],
      st: ['#1c2650', '#3a4e80', '#8aa4d0'],
      roof: ['#233a80', '#6a90d0'],
      win: '#ffe6a0',
      wat: ['#2b5a8c', '#3f7ab0', '#6eaad0', '#d8f0fa'],
      fx: '#ffffff',
    },
    {
      sky: ['#150a2a', '#241044', '#3a1a5c', '#52246e', '#6e3080', '#8a4090'],
      orb: { x: 56, y: 26, r: 6, core: '#c8b0e8', glow: '#7a48a8' },
      stars: 14,
      bolt: 1,
      cl: ['#1a0c30', '#3c2460', '#8a5ca8'],
      mt: ['#3a2060', '#261444', '#7a5ab0'],
      sh: '#0c0620',
      hill: ['#2c1c4c', '#1c1236', '#4a3478'],
      pine: ['#0c0820', '#2c1c58', '#100818'],
      st: ['#100a22', '#2a1c48', '#5a4490'],
      roof: ['#180c34', '#4a3290'],
      win: '#ffd860',
      wat: ['#1c1044', '#2e1c64', '#483088', '#a078d8'],
    },
  ]
  const p = PAL[biome] || PAL[0],
    o = p.orb,
    st = p.st,
    wat = p.wat,
    win = p.win
  let seed = 11 + biome * 5
  const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const r = (x, y, w, h, col) => {
    c.fillStyle = col
    c.fillRect(Math.round(x), Math.round(y), w, h)
  }
  const A = (a) => {
    c.globalAlpha = a
  }
  const disc = (cx, cy, rad, col) => {
    for (let dy = -rad; dy <= rad; dy++) {
      const w = Math.round(Math.sqrt(rad * rad + rad * 0.6 - dy * dy))
      r(cx - w, cy + dy, 2 * w + 1, 1, col)
    }
  }
  const line = (pts) => {
    const a = []
    for (let x = 0; x < 192; x++) {
      let i = 0
      while (i < pts.length - 2 && pts[i + 1][0] <= x) i++
      const [P, Q] = [pts[i], pts[i + 1]]
      a.push(Math.round(P[1] + (Q[1] - P[1]) * Math.max(0, Math.min(1, (x - P[0]) / (Q[0] - P[0])))))
    }
    return a
  }
  const ridge = (ys, base, col, hi, cap, lim) => {
    for (let x = 0; x < 192; x++) {
      const y = ys[x]
      r(x, y, 1, base - y, col)
      if (hi) r(x, y, 1, 1, hi)
      if (x && y > ys[x - 1]) {
        A(0.2)
        r(x, y + 1, 1, Math.min(7, base - y), p.sh)
        A(1)
      }
      if (lim && y < lim) r(x, y, 1, ((lim - y) >> 1) + 1 + (x % 3 ? 0 : 1), cap)
    }
  }
  const pine = (x, y, h, d, l, t) => {
    r(x, y - 1, 1, 2, t)
    for (let i = 0; i < h; i++) {
      const half = ((i * 0.4) | 0) + (i % 3 === 2 ? 1 : 0),
        yy = y - h + i
      r(x - half, yy, 2 * half + 1, 1, d)
      if (half) r(x - half, yy, (half + 1) >> 1, 1, l)
    }
  }
  const grove = (ys, x0, x1, hmin, hmax, gap, d, l) => {
    for (let x = x0; x < x1; x += gap + ((rnd() * 3) | 0))
      pine(x, ys[x] + 2, hmin + ((rnd() * (hmax - hmin + 1)) | 0), d, l, p.pine[2])
  }
  const banner = (x, y, len, ph) => {
    for (let i = 0; i < len; i++) {
      const w = Math.round(Math.sin(i * 0.8 + ph * 1.7)),
        h = i > len - 3 ? 2 : 3
      r(x + i, y + w, 1, h, '#d4203c')
      r(x + i, y + w, 1, 1, '#ff5a70')
      r(x + i, y + w + h - 1, 1, 1, '#8a1030')
    }
  }
  const hang = (x, y, len, ph) => {
    for (let j = 0; j < len; j++) {
      const w = Math.round(Math.sin(j * 0.7 + ph * 1.7))
      if (j >= len - 2) {
        r(x + w, y + j, 1, 1, '#8a1030')
        r(x + w + 2, y + j, 1, 1, '#8a1030')
      } else {
        r(x + w, y + j, 3, 1, j < 2 ? '#f8c460' : '#d4203c')
        r(x + w, y + j, 1, 1, j < 2 ? '#fff0a0' : '#ff5a70')
      }
    }
    r(x + 1 + Math.round(Math.sin(len * 0.35 + ph * 1.7)), y + (len >> 1), 1, 2, '#f8c460')
  }
  const lit = (x, y, w, h) => {
    A(0.22)
    disc(x, y + 1, 4, win)
    A(1)
    r(x, y, w, h, win)
  }
  const tower = (x, w, top, bot, rf, ph) => {
    const xm = x + (w >> 1)
    r(x, top, w, bot - top, st[1])
    r(x, top, 1, bot - top, st[2])
    r(x + w - 2, top, 2, bot - top, st[0])
    A(0.5)
    for (let y = top + 5; y < bot; y += 4)
      for (let xx = x + 1 + ((y >> 2) & 1) * 2; xx < x + w - 2; xx += 4) r(xx, y, 2, 1, st[0])
    A(1)
    r(x - 1, top, w + 2, 2, st[0])
    r(x - 1, top, w + 2, 1, st[2])
    if (ph & 1) lit(xm - 1, top + 6, 1, 3)
    else r(xm - 1, top + 6, 1, 3, st[0])
    for (let i = 0; i < rf; i++) {
      const hw = Math.max(1, Math.round((((w + 3) / 2) * (i + 1)) / rf)),
        wd = 2 * hw + (w & 1),
        l = xm - hw
      r(l, top - rf + i, wd, 1, p.roof[0])
      r(l, top - rf + i, Math.max(1, (wd * 0.45) | 0), 1, p.roof[1])
    }
    r(x - 2, top - 1, w + 4, 1, p.roof[0])
    r(xm, top - rf - 4, 1, 5, '#1a1226')
    banner(xm + 1, top - rf - 4, 6, ph)
  }

  // sky bands with dithered seams
  const bh = 13
  p.sky.forEach((col, i) => r(0, i * bh, 192, i === 5 ? 120 - 65 : bh, col))
  for (let i = 0; i < 5; i++)
    for (let dy = 0; dy < 3; dy++)
      for (let x = 0; x < 192; x++) {
        if (dy === 0 ? x % 4 === 0 : dy === 1 ? x % 2 === (i & 1) : x % 4 !== 1)
          r(x, (i + 1) * bh - 3 + dy, 1, 1, p.sky[i + 1])
      }
  for (let i = 0; i < (p.stars || 0); i++) {
    const x = (rnd() * 192) | 0,
      y = (rnd() * 50) | 0
    r(x, y, 1, 1, '#fff')
    if (i % 6 === 0) {
      A(0.5)
      r(x - 1, y, 3, 1, '#fff')
      r(x, y - 1, 1, 3, '#fff')
      A(1)
    }
  }
  if (p.aurora)
    for (let k = 0; k < 3; k++)
      for (let x = 0; x < 192; x += 2) {
        const y = 8 + k * 7 + Math.round(Math.sin(x / 17 + k * 2) * 4)
        A(0.16)
        r(x, y, 2, 3, '#5ef0b0')
        A(0.09)
        r(x, y + 3, 2, 5, '#5ef0b0')
        A(1)
      }
  if (p.bolt) {
    const B = [
      [34, 0],
      [30, 10],
      [35, 12],
      [28, 26],
      [33, 28],
      [26, 44],
    ]
    for (let i = 0; i < B.length - 1; i++)
      for (let y = B[i][1]; y < B[i + 1][1]; y++) {
        const x = Math.round(B[i][0] + ((B[i + 1][0] - B[i][0]) * (y - B[i][1])) / (B[i + 1][1] - B[i][1]))
        A(0.22)
        r(x - 1, y, 3, 1, '#c8a0f0')
        A(1)
        r(x, y, 1, 1, '#f0e4ff')
      }
  }
  // sun or moon with halo and rays
  for (let k = 3; k > 0; k--) {
    A(0.12)
    disc(o.x, o.y, o.r + k * 5, o.glow)
  }
  A(1)
  disc(o.x, o.y, o.r + 1, o.glow)
  disc(o.x, o.y, o.r, o.core)
  if (p.rays)
    for (let a = 0; a < 12; a++)
      for (let d = o.r + 4; d < o.r + 9 + (a & 1) * 3; d++) {
        A(0.55)
        r(
          o.x + Math.round(Math.cos((a * Math.PI) / 6) * d),
          o.y + Math.round(Math.sin((a * Math.PI) / 6) * d),
          1,
          1,
          o.glow,
        )
        A(1)
      }
  else {
    A(0.25)
    r(o.x - 3, o.y - 2, 2, 2, o.glow)
    r(o.x + 1, o.y + 2, 3, 2, o.glow)
    r(o.x - 1, o.y + 3, 2, 1, o.glow)
    A(1)
  }
  // cloud clusters
  const cloud = (x, y, sc) => {
    const puffs = [
      [-12, 3, 4],
      [-6, 0, 6],
      [2, -2, 7],
      [10, 1, 5],
      [15, 3, 3],
    ].map(([a, b, d]) => [Math.round(a * sc), Math.round(b * sc), Math.round(d * sc)])
    c.save()
    c.beginPath()
    c.rect(0, 0, 192, y + Math.round(6 * sc))
    c.clip()
    puffs.forEach(([a, b, d]) => disc(x + a, y + b + 1, d, p.cl[0]))
    puffs.forEach(([a, b, d]) => disc(x + a, y + b, d, p.cl[1]))
    puffs.slice(1, 4).forEach(([a, b, d]) => disc(x + a - 1, y + b - 2, Math.max(1, d - 3), p.cl[2]))
    r(x - Math.round(14 * sc), y + Math.round(6 * sc) - 2, Math.round(32 * sc), 2, p.cl[0])
    c.restore()
  }
  ;[
    [20, 56, 26],
    [132, 58, 30],
    [84, 52, 18],
  ].forEach(([x, y, w]) => {
    r(x, y, w, 1, p.cl[1])
    r(x + 3, y + 1, w - 6, 1, p.cl[0])
  })
  ;[
    [24, 22, 1.2],
    [62, 38, 0.8],
    [106, 14, 1],
    [152, 34, 1.1],
    [178, 12, 0.7],
    [8, 46, 0.7],
    [124, 48, 0.6],
  ].forEach(([x, y, s]) => cloud(x, y, s))
  if (p.birds)
    [
      [118, 30],
      [125, 27],
      [131, 31],
    ].forEach(([x, y]) => {
      r(x, y, 1, 1, '#2a2040')
      r(x + 1, y + 1, 1, 1, '#2a2040')
      r(x + 2, y, 1, 1, '#2a2040')
    })
  // mountains, haze, hills and pines
  ridge(
    line([
      [0, 60],
      [10, 52],
      [18, 58],
      [30, 40],
      [38, 50],
      [46, 46],
      [58, 62],
      [70, 56],
      [80, 66],
      [96, 70],
      [112, 64],
      [122, 52],
      [130, 58],
      [144, 36],
      [152, 46],
      [160, 42],
      [172, 56],
      [184, 48],
      [192, 58],
    ]),
    90,
    p.mt[0],
    null,
    p.mt[2],
    52,
  )
  A(0.3)
  r(0, 62, 192, 18, p.sky[5])
  A(1)
  ridge(
    line([
      [0, 74],
      [14, 66],
      [26, 72],
      [40, 64],
      [54, 76],
      [70, 80],
      [96, 82],
      [122, 80],
      [140, 70],
      [156, 64],
      [168, 72],
      [180, 66],
      [192, 74],
    ]),
    92,
    p.mt[1],
    null,
    p.mt[2],
    70,
  )
  if (biome === 1)
    for (let i = 0; i < 9; i++) {
      r(155 + (i % 3 ? 0 : 1) + (i > 4 ? 1 : 0), 65 + i, 1, 1, '#ff7a2a')
      r(40 + (i % 2) - (i > 5 ? 1 : 0), 65 + i, 1, 1, '#ff9a40')
    }
  const back = line([
    [0, 82],
    [24, 78],
    [48, 84],
    [72, 88],
    [96, 90],
    [120, 88],
    [146, 83],
    [170, 78],
    [192, 82],
  ])
  ridge(back, 102, p.hill[0], p.hill[2])
  grove(back, 0, 54, 7, 9, 4, p.pine[0], p.pine[1])
  grove(back, 140, 192, 7, 9, 4, p.pine[0], p.pine[1])
  const front = line([
    [0, 88],
    [14, 84],
    [34, 90],
    [50, 96],
    [64, 100],
    [128, 100],
    [142, 96],
    [158, 90],
    [178, 84],
    [192, 88],
  ])
  ridge(front, 102, p.hill[1], p.hill[2])
  grove(front, 1, 56, 11, 15, 6, p.pine[0], p.pine[1])
  grove(front, 138, 192, 11, 15, 6, p.pine[0], p.pine[1])
  // river
  r(0, 100, 192, 6, wat[0])
  r(0, 106, 192, 6, wat[1])
  r(0, 112, 192, 8, wat[2])
  ;[
    [105, 1],
    [111, 2],
  ].forEach(([y, n]) => {
    for (let x = 0; x < 192; x += 2) {
      r(x, y, 1, 1, wat[n])
      r(x + 1, y + 1, 1, 1, wat[n - 1])
    }
  })
  for (let i = 0; i < 26; i++) {
    const y = 102 + ((rnd() * 17) | 0),
      x = (rnd() * 190) | 0,
      len = 2 + ((y - 100) >> 2)
    A(0.75)
    r(x, y, len, 1, wat[3])
    A(0.4)
    r(x + 1, y + 1, len, 1, wat[0])
    A(1)
  }
  A(0.5)
  for (let y = 102; y < 120; y += 2) {
    const w = 3 + ((rnd() * 5) | 0)
    r(o.x + Math.round(Math.sin(y * 1.3) * 2) - (w >> 1), y, w, 1, o.core)
  }
  A(0.35)
  for (let y = 102; y < 117; y++)
    if (y % 3) r(80 + Math.round(Math.sin(y * 1.1) * 2), y, 32 - ((y - 102) >> 1), 1, st[1])
  A(0.55)
  r(94 + Math.round(Math.sin(2) * 2), 105, 3, 1, win)
  A(0.6)
  r(0, 100, 192, 1, wat[3])
  A(1)
  // castle crag
  const m = line([
    [0, 103],
    [54, 103],
    [66, 96],
    [76, 91],
    [86, 90],
    [106, 90],
    [116, 91],
    [126, 96],
    [138, 103],
    [192, 103],
  ])
  for (let x = 54; x < 139; x++) {
    r(x, m[x], 1, 103 - m[x], st[0])
    r(x, m[x], 1, 2, p.hill[1])
    r(x, m[x], 1, 1, p.hill[2])
    if (x % 5 === 0) r(x, m[x] + 4 + (x % 3), 2, 1, st[1])
  }
  tower(63, 8, 78, 98, 9, 5)
  tower(124, 8, 72, 98, 9, 6)
  tower(74, 10, 64, 90, 11, 3)
  tower(108, 10, 56, 90, 12, 4)
  tower(88, 16, 46, 88, 14, 0)
  A(0.18)
  disc(96, 60, 8, win)
  A(1)
  r(94, 57, 4, 6, win)
  r(95, 56, 2, 1, win)
  r(95, 59, 2, 1, '#8a5a2a')
  r(96, 57, 1, 6, '#8a5a2a')
  r(92, 64, 8, 1, st[2])
  lit(91, 70, 1, 2)
  lit(100, 74, 1, 2)
  hang(95, 66, 11, 3)
  tower(84, 6, 58, 90, 8, 1)
  tower(102, 6, 52, 90, 8, 2)
  // curtain wall and gate
  r(72, 86, 49, 17, st[1])
  r(72, 86, 49, 1, st[2])
  r(72, 86, 1, 17, st[2])
  r(118, 86, 3, 17, st[0])
  r(72, 102, 49, 1, st[0])
  for (let x = 72; x < 121; x += 4) {
    r(x, 83, 2, 3, st[1])
    r(x, 83, 2, 1, st[2])
    r(x + 1, 84, 1, 2, st[0])
  }
  A(0.5)
  for (let y = 90; y < 102; y += 4)
    for (let x = 74 + ((y >> 2) & 1) * 3; x < 118; x += 6) r(x, y, 3, 1, st[0])
  A(1)
  r(91, 93, 11, 10, '#0c0818')
  r(92, 92, 9, 1, '#0c0818')
  r(93, 91, 7, 1, '#0c0818')
  r(90, 92, 1, 11, st[2])
  r(102, 92, 1, 11, st[0])
  r(96, 90, 1, 1, st[2])
  A(0.6)
  for (let x = 92; x < 101; x += 2) r(x, 93, 1, 6, '#6a5a7a')
  A(1)
  ;[88, 104].forEach((x) => {
    A(0.25)
    disc(x, 95, 3, '#ffb040')
    A(1)
    r(x, 94, 1, 2, '#ffd060')
  })
  lit(80, 91, 1, 3)
  lit(112, 91, 1, 3)
  hang(82, 88, 10, 0)
  hang(110, 88, 10, 2)
  // drifting embers or snow
  if (p.fx)
    for (let i = 0; i < 14; i++) {
      A(0.8)
      r((rnd() * 192) | 0, 30 + ((rnd() * 62) | 0), 1, 1, p.fx)
    }
  A(1)
}
