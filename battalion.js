export function soldier(g, f, kind) {
  const K = '#23182f',
    SH = '#7a5226'
  const R = (c, x, y, w, h = 1) => g.r(c, x, y, w, h)
  const D = (c, ...a) => g.d(c, ...a)
  const L = (c, a, b, cc, d) => g.l(c, a, b, cc, d)
  const B = (c, x, y, w, h) => {
    R(K, x - 1, y - 1, w + 2, h + 2)
    R(c, x, y, w, h)
  }
  const S = (c, hi, sh, x, y, w, h) => {
    B(c, x, y, w, h)
    R(hi, x, y, w - 1, 1)
    R(hi, x, y, 1, h - 1)
    R(sh, x + 1, y + h - 1, w - 1, 1)
    R(sh, x + w - 1, y + 1, 1, h - 1)
  }
  const P = (c, ...p) => {
    g.p(c, ...p)
    for (let i = 0; i < p.length; i += 2) {
      const j = (i + 2) % p.length
      L(K, p[i], p[i + 1], p[j], p[j + 1])
    }
  }
  const eye = (x, y, c, s) => {
    R(c, x, y, 2, 2)
    D(K, s > 0 ? x + 1 : x, y + 1)
    D('#ffffff', s > 0 ? x : x + 1, y)
    if (s > 0) L(K, x - 1, y - 2, x + 2, y - 1)
    else L(K, x - 1, y - 1, x + 2, y - 2)
  }
  f = f & 3
  kind = kind & 7
  const b = f & 1 ? -1 : 0,
    lu = f == 1 ? 1 : 0,
    ru = f == 3 ? 1 : 0,
    sw = [0, 1, 2, 1][f]
  if (kind !== 3) {
    R(SH, 9, 29, 14, 2)
    R(SH, 7, 30, 18, 1)
  }
  switch (kind) {
    case 0: {
      // goblin pikeman
      const sk = '#5fbf3a',
        hi = '#a6e65e',
        sh = '#2f7a2a',
        le = '#8a5a2c',
        lh = '#b47e40',
        ls = '#5a3818'
      S(le, lh, ls, 11, 23 - lu, 3, 5)
      S('#4a2e1a', '#6a4a2e', '#2e1a0e', 10, 27 - lu, 4, 2)
      S(le, lh, ls, 18, 23 - ru, 3, 5)
      S('#4a2e1a', '#6a4a2e', '#2e1a0e', 18, 27 - ru, 4, 2)
      const sy = 5 - sw
      R(K, 24, sy, 3, 29 - sy)
      R('#b8843a', 25, sy, 1, 28 - sy)
      P('#d6dee8', 23, sy, 25, sy - 3, 27, sy)
      D('#ffffff', 25, sy - 2)
      D('#d8343a', 24, sy + 1, 26, sy + 1, 24, sy + 2, 26, sy + 3)
      S(le, lh, ls, 10, 16 + b, 12, 8)
      L(ls, 11, 16 + b, 20, 22 + b)
      R('#4a2e1a', 10, 21 + b, 12, 1)
      D('#f2c14e', 16, 21 + b, 17, 21 + b)
      D('#c8c8d0', 12, 18 + b, 19, 18 + b)
      S(sk, hi, sh, 7, 17 + b, 3, 6)
      S(sk, hi, sh, 22, 16 + b, 3, 4)
      R(K, 22, 19 + b, 5, 4)
      R(sk, 23, 20 + b, 3, 2)
      D(hi, 23, 20 + b)
      P(sk, 10, 8 + b, 2, 4 + b, 10, 12 + b)
      P(sk, 21, 8 + b, 29, 4 + b, 21, 12 + b)
      L('#e07a7a', 4, 5 + b, 9, 8 + b)
      L('#e07a7a', 27, 5 + b, 22, 8 + b)
      S(sk, hi, sh, 9, 5 + b, 14, 10)
      S('#6a4424', '#8f5f30', '#452a12', 9, 3 + b, 14, 3)
      D('#c8c8d0', 12, 4 + b, 16, 4 + b, 20, 4 + b)
      R(sh, 9, 7 + b, 14, 1)
      eye(12, 9 + b, '#ffe14a', 1)
      eye(18, 9 + b, '#ffe14a', -1)
      R(sh, 15, 11 + b, 2, 1)
      D(K, 15, 11 + b, 16, 11 + b)
      R(K, 12, 13 + b, 8, 1)
      D('#ffffff', 13, 12 + b, 18, 12 + b)
      D(sh, 10, 12 + b, 21, 10 + b)
      break
    }
    case 1: {
      // skeletal pirate
      const bn = '#ece6cf',
        bh = '#ffffff',
        bs = '#a99f86',
        co = '#c8343a',
        ch = '#ee5a54',
        cs = '#8a1e2a'
      S(bn, bh, bs, 12, 23 - lu, 2, 4)
      S('#3a2a30', '#5a4650', '#1e1418', 11, 26 - lu, 4, 3)
      S(bn, bh, bs, 18, 23 - ru, 2, 4)
      S('#3a2a30', '#5a4650', '#1e1418', 17, 26 - ru, 4, 3)
      S(co, ch, cs, 9, 15 + b, 14, 9)
      R(K, 8, 22 + b, 2, 2)
      R(K, 22, 22 + b, 2, 2)
      R('#2a1c2e', 14, 15 + b, 4, 8)
      for (let i = 0; i < 3; i++) R(bn, 14, 16 + b + i * 2, 4, 1)
      R(bs, 15, 16 + b, 2, 6)
      D('#f2c14e', 11, 17 + b, 11, 19 + b, 20, 17 + b, 20, 19 + b)
      R('#3a2a4a', 9, 21 + b, 14, 1)
      D('#f2c14e', 16, 21 + b)
      S(co, ch, cs, 6, 16 + b, 3, 6)
      R('#f2e6b0', 6, 21 + b, 3, 1)
      R(bn, 6, 22 + b, 3, 2)
      D(K, 7, 23 + b)
      const ay = sw
      S(co, ch, cs, 23, 16 + b - ay, 3, 4)
      R(bn, 24, 20 + b - ay, 2, 2)
      R(K, 23, 18 + b - ay, 8, 3)
      R('#8a92a8', 24, 19 + b - ay, 6, 1)
      D('#ffffff', 24, 19 + b - ay)
      R(K, 22, 20 + b - ay, 4, 4)
      R('#7a4a22', 23, 21 + b - ay, 2, 2)
      D('#f2c14e', 25, 18 + b - ay)
      if (f == 2) {
        D('#ffffff', 31, 19 + b - ay)
        R('#ffe14a', 29, 17 + b - ay, 2, 1)
        R('#ffe14a', 29, 21 + b - ay, 2, 1)
        D('#ff8a20', 30, 16 + b - ay, 30, 22 + b - ay, 31, 18 + b - ay, 31, 20 + b - ay)
      }
      S(bn, bh, bs, 10, 6 + b, 12, 8)
      S(bn, bh, bs, 12, 14 + b, 8, 2)
      D(K, 13, 14 + b, 15, 14 + b, 17, 14 + b, 19, 14 + b)
      D('#f2c14e', 16, 15 + b)
      R(K, 12, 8 + b, 3, 3)
      R(K, 17, 8 + b, 3, 3)
      D('#ff3a3a', 13, 9 + b, 18, 9 + b)
      D('#ffb0a0', 13, 9 + b)
      L(K, 11, 7 + b, 14, 8 + b)
      L(K, 20, 7 + b, 17, 8 + b)
      D(K, 15, 11 + b, 16, 11 + b)
      L(bs, 11, 12 + b, 13, 13 + b)
      D(bs, 20, 10 + b)
      R(K, 5, 4 + b, 22, 3)
      R('#3a2a4a', 6, 5 + b, 20, 1)
      R('#f2c14e', 6, 4 + b, 20, 1)
      D(K, 4, 3 + b, 27, 3 + b)
      S('#3a2a4a', '#5a4a70', '#241830', 9, 1 + b, 14, 3)
      D('#ffffff', 15, 2 + b, 16, 2 + b)
      D(K, 15, 3 + b, 16, 3 + b)
      D('#f2c14e', 10, 1 + b, 21, 1 + b)
      break
    }
    case 2: {
      // horned dark knight
      const st = '#4a5068',
        hi = '#8a92b0',
        sh = '#2a2e40',
        bo = '#e8dcc0'
      S(st, hi, sh, 10, 23 - lu, 5, 4)
      S(sh, st, K, 9, 27 - lu, 6, 2)
      S(st, hi, sh, 17, 23 - ru, 5, 4)
      S(sh, st, K, 17, 27 - ru, 6, 2)
      S(st, hi, sh, 7, 13 + b, 18, 11)
      R(sh, 7, 20 + b, 18, 1)
      R('#5b2a1a', 7, 21 + b, 18, 1)
      D('#f2c14e', 16, 21 + b)
      P('#a01e2a', 13, 15 + b, 19, 15 + b, 16, 19 + b)
      D('#ff5a5a', 15, 16 + b)
      D(hi, 9, 15 + b, 9, 17 + b, 23, 15 + b)
      const hy = 10 - sw * 2
      S(st, hi, sh, 24, 15 + b, 4, 6)
      R(K, 25, hy, 3, 23 + b - hy)
      R('#6a4424', 26, hy + 1, 1, 22 + b - hy)
      S('#5a6078', '#9aa2c0', '#30344a', 24, hy - 4, 6, 5)
      D('#c8d0e0', 23, hy - 2, 30, hy - 2, 26, hy - 5, 27, hy + 1)
      D(K, 22, hy - 2, 31, hy - 2, 26, hy - 6)
      R(K, 24, 19 + b, 5, 4)
      R(hi, 25, 20 + b, 3, 2)
      S(st, hi, sh, 4, 11 + b, 6, 4)
      S(st, hi, sh, 22, 11 + b, 6, 4)
      D('#c8d0e0', 6, 10 + b, 25, 10 + b)
      P(bo, 10, 5 + b, 6, 5 + b, 3, 1 + b, 7, 3 + b, 10, 3 + b)
      P(bo, 21, 5 + b, 25, 5 + b, 28, 1 + b, 24, 3 + b, 21, 3 + b)
      D('#b8a888', 6, 4 + b, 25, 4 + b)
      S(st, hi, sh, 10, 3 + b, 12, 10)
      R(hi, 15, 3 + b, 2, 4)
      R(K, 11, 8 + b, 10, 2)
      R('#ff2a2a', 12, 8 + b, 2, 1)
      R('#ff2a2a', 18, 8 + b, 2, 1)
      D('#ffd0c0', 12, 8 + b, 19, 8 + b)
      L(K, 11, 6 + b, 14, 7 + b)
      L(K, 20, 6 + b, 17, 7 + b)
      D(K, 13, 11 + b, 15, 11 + b, 17, 11 + b, 19, 11 + b)
      D('#ff2a2a', 13, 9 + b, 18, 9 + b)
      S(st, hi, sh, 1, 12 + b, 12, 17)
      R('#7a1e2a', 3, 14 + b, 8, 13)
      R('#a83440', 3, 14 + b, 1, 12)
      R('#4e1018', 4, 26 + b, 7, 1)
      R('#f2c14e', 6, 16 + b, 2, 8)
      R('#f2c14e', 4, 18 + b, 6, 2)
      D('#fff0a0', 6, 16 + b, 4, 18 + b)
      D(hi, 2, 13 + b, 11, 13 + b, 2, 27 + b, 11, 27 + b)
      break
    }
    case 3: {
      // turquoise wraith mage
      const by = [0, -1, -2, -1][f],
        tq = '#2fd6c4',
        hi = '#9ff5ea',
        sh = '#178a8f',
        dk = '#0e5a66',
        pl = '#d8fff8'
      R(SH, 11, 29, 10, 1)
      for (let i = 0; i < 6; i++) {
        const x = 7 + i * 3,
          h = 2 + ((i + f) & 1) * 2
        R(K, x, 25 + by, 3, h + 1)
        R(i < 3 ? sh : dk, x, 25 + by, 2, h)
      }
      P(tq, 10, 12 + by, 22, 12 + by, 25, 26 + by, 7, 26 + by)
      L(hi, 10, 13 + by, 8, 25 + by)
      L(sh, 22, 13 + by, 24, 25 + by)
      P(dk, 14, 14 + by, 18, 14 + by, 20, 26 + by, 12, 26 + by)
      D('#ffe066', 16, 17 + by, 16, 20 + by, 16, 23 + by, 15, 22 + by, 17, 22 + by)
      R(K, 4, 6 + by, 3, 24)
      R('#6a4a8a', 5, 7 + by, 1, 22)
      D('#9a7ac0', 5, 8 + by, 5, 12 + by)
      const og = f & 1 ? '#ffffff' : '#fff6b0'
      S('#ffe066', og, '#e09a20', 3, 3 + by, 5, 4)
      D('#ffffff', 4, 4 + by)
      if (f & 1) {
        D('#fff6b0', 1, 5 + by, 9, 5 + by, 5, 1 + by, 2, 2 + by, 8, 2 + by, 2, 8 + by, 8, 8 + by)
      }
      P(tq, 10, 14 + by, 5, 18 + by, 7, 21 + by, 11, 18 + by)
      R(K, 3, 17 + by, 5, 4)
      R(pl, 4, 18 + by, 3, 2)
      P(tq, 22, 14 + by, 27, 20 + by, 24, 22 + by, 21, 18 + by)
      D(pl, 26, 21 + by, 27, 22 + by, 25, 22 + by)
      D(hi, 28 - f, 18 + by, 29, 16 + by - (f & 1))
      P(tq, 10, 13 + by, 11, 6 + by, 16, 2 + by, 21, 6 + by, 22, 13 + by)
      L(hi, 11, 7 + by, 15, 3 + by)
      L(sh, 21, 7 + by, 17, 3 + by)
      P('#0a1a24', 13, 13 + by, 13, 8 + by, 16, 6 + by, 19, 8 + by, 19, 13 + by)
      L('#7dfff0', 13, 9 + by, 15, 10 + by)
      L('#7dfff0', 19, 9 + by, 17, 10 + by)
      D('#ffffff', 15, 10 + by, 17, 10 + by, 14, 10 + by, 18, 10 + by)
      R('#7dfff0', 15, 12 + by, 2, 1)
      D(dk, 16, 12 + by)
      D(hi, 9 + f, 10 + by, 23 - f, 8 + by)
      break
    }
    case 4: {
      // pumpkin bombardier
      const or = '#f28a1e',
        oh = '#ffc04a',
        os = '#b0500e',
        vs = '#5a3a7a',
        vh = '#7c58a0',
        vd = '#3a2450',
        gl = f & 1 ? '#fff27a' : '#ffc030'
      S('#4a3a5a', '#6a5a80', '#2a2038', 12, 24 - lu, 3, 3)
      S('#3a2a20', '#5a4a3a', '#1e140e', 11, 27 - lu, 4, 2)
      S('#4a3a5a', '#6a5a80', '#2a2038', 18, 24 - ru, 3, 3)
      S('#3a2a20', '#5a4a3a', '#1e140e', 17, 27 - ru, 4, 2)
      S(vs, vh, vd, 10, 17 + b, 12, 7)
      L('#8a5a2c', 10, 17 + b, 21, 23 + b)
      D('#2e2a44', 12, 18 + b, 15, 20 + b, 18, 22 + b)
      D('#f2c14e', 21, 18 + b)
      R('#4a2e1a', 10, 22 + b, 12, 1)
      S(vs, vh, vd, 7, 18 + b, 3, 5)
      R('#8a5a2c', 7, 23 + b, 3, 1)
      const byy = 13 - sw * 2,
        yt = byy - 3 + b
      S(vs, vh, vd, 22, byy + 4 + b, 3, 18 - byy)
      B('#2e2a44', 24, yt, 5, 5)
      D(K, 24, yt, 28, yt, 24, yt + 4, 28, yt + 4)
      D('#7a7aa8', 25, yt + 1, 26, yt + 1, 25, yt + 2)
      L('#c8a060', 27, yt - 1, 28, yt - 3)
      D(gl, 29, yt - 4)
      D('#ff8a20', 28, yt - 4, 29, yt - 3, 30, yt - 4)
      if (f & 1) D('#ffffff', 30, yt - 5)
      R(K, 22, yt + 3, 3, 3)
      R('#8a5a2c', 23, yt + 4, 1, 1)
      S(or, oh, os, 7, 5 + b, 18, 12)
      D(K, 7, 5 + b, 24, 5 + b, 7, 16 + b, 24, 16 + b)
      R(os, 12, 6 + b, 1, 10)
      R(os, 19, 6 + b, 1, 10)
      R(oh, 9, 6 + b, 2, 1)
      S('#4a8a2a', '#7cc04a', '#2a5a1a', 15, 2 + b, 2, 3)
      D('#7cc04a', 18, 3 + b, 19, 2 + b)
      P(gl, 9, 8 + b, 14, 10 + b, 13, 12 + b, 10, 12 + b)
      P(gl, 22, 8 + b, 17, 10 + b, 18, 12 + b, 21, 12 + b)
      D('#ffffff', 11, 10 + b, 20, 10 + b)
      D(gl, 15, 12 + b, 16, 12 + b)
      R(K, 9, 13 + b, 14, 3)
      R(gl, 10, 14 + b, 12, 1)
      D(or, 12, 14 + b, 15, 14 + b, 18, 14 + b, 13, 13 + b, 19, 13 + b)
      break
    }
    case 5: {
      // frost wolf archer
      const fu = '#4f8fe0',
        hi = '#a8d4ff',
        sh = '#2a4f9a',
        wh = '#eaf6ff',
        wd = '#9a6a34',
        tw = f & 1
      P(fu, 20, 22 + b, 27, 17 + tw, 29, 20 + tw, 22, 25 + b)
      D(wh, 27, 18 + tw)
      S(fu, hi, sh, 11, 23 - lu, 3, 4)
      R(wh, 10, 27 - lu, 5, 1)
      R(K, 10, 28 - lu, 5, 1)
      S(fu, hi, sh, 18, 23 - ru, 3, 4)
      R(wh, 17, 27 - ru, 5, 1)
      R(K, 17, 28 - ru, 5, 1)
      S('#6a4a3a', '#8f6a50', '#432c20', 10, 15 + b, 12, 9)
      P(wh, 13, 15 + b, 19, 15 + b, 16, 19 + b)
      S('#bfe8ff', '#ffffff', '#7ab0e0', 7, 14 + b, 4, 3)
      S('#bfe8ff', '#ffffff', '#7ab0e0', 21, 14 + b, 4, 3)
      P(fu, 9, 6 + b, 10, 1 + b, 14, 4 + b)
      P(fu, 22, 6 + b, 21, 1 + b, 17, 4 + b)
      S(fu, hi, sh, 9, 4 + b, 14, 10)
      D(sh, 10, 3 + b, 21, 3 + b)
      P(fu, 9, 9 + b, 6, 12 + b, 9, 13 + b)
      P(fu, 22, 9 + b, 25, 12 + b, 22, 13 + b)
      R(sh, 10, 6 + b, 12, 1)
      eye(11, 7 + b, '#fff26a', 1)
      eye(19, 7 + b, '#fff26a', -1)
      S(wh, '#ffffff', '#b8d4ec', 13, 10 + b, 6, 5)
      R(K, 15, 10 + b, 2, 1)
      D('#6a7aa0', 15, 10 + b)
      R(K, 14, 12 + b, 4, 2)
      D('#ffffff', 14, 12 + b, 17, 12 + b)
      D('#e05a6a', 15, 13 + b, 16, 13 + b)
      const ft = sw > 0 ? 1 : 0,
        cy = 18 + b
      L(K, 6, cy + 1, 6, cy + 4 - ft)
      L(K, 26, cy + 1, 26, cy + 4 - ft)
      R(K, 6, cy, 21, 3)
      R(wd, 7, cy + 1, 19, 1)
      D('#c8945a', 8, cy + 1)
      L('#eaeaea', 7, cy + 3 - ft, 15, cy + 3 + ft)
      L('#eaeaea', 25, cy + 3 - ft, 17, cy + 3 + ft)
      R(K, 15, cy - 2, 3, 9)
      R(wd, 16, cy - 1, 1, 7)
      if (f != 2) {
        D('#cfe8ff', 16, cy - 2)
        D('#ffffff', 16, cy - 1)
        D('#d8343a', 15, cy + 5, 17, cy + 5)
      } else {
        D('#ffffff', 16, cy - 3, 15, cy - 4, 17, cy - 4)
        D('#bff6ff', 14, cy - 3, 18, cy - 3, 16, cy - 5)
      }
      R(K, 7, cy + 2, 3, 3)
      R(wh, 8, cy + 3, 1, 1)
      R(K, 15, cy + 6, 3, 3)
      R(wh, 16, cy + 7, 1, 1)
      break
    }
    case 6: {
      // golden boar berserker
      const go = '#e0a82e',
        hi = '#ffe07a',
        sh = '#9a6a14',
        st = '#cfd6e0',
        rd = '#d8402a'
      S(go, hi, sh, 11, 24 - lu, 4, 3)
      R(K, 11, 27 - lu, 4, 2)
      R('#4a3a30', 12, 27 - lu, 2, 1)
      S(go, hi, sh, 17, 24 - ru, 4, 3)
      R(K, 17, 27 - ru, 4, 2)
      R('#4a3a30', 18, 27 - ru, 2, 1)
      P('#7a4a22', 9, 20 + b, 23, 20 + b, 24, 25 + b, 8, 25 + b)
      D('#a06a34', 10, 21 + b, 13, 22 + b, 18, 21 + b)
      D(K, 10, 25 + b, 14, 25 + b, 18, 25 + b, 22, 25 + b)
      S(go, hi, sh, 9, 14 + b, 14, 7)
      L(sh, 11, 17 + b, 15, 18 + b)
      L(sh, 20, 17 + b, 16, 18 + b)
      D(sh, 16, 19 + b)
      D(rd, 11, 15 + b, 12, 16 + b, 20, 15 + b, 19, 16 + b)
      R('#4a2e1a', 9, 20 + b, 14, 1)
      D('#e8e8e8', 15, 20 + b, 16, 20 + b)
      S(go, hi, sh, 6, 15 + b, 4, 7)
      R('#5a3818', 6, 19 + b, 4, 1)
      B(go, 6, 22 + b, 4, 2)
      const ay = 8 - sw * 2
      R(K, 24, ay + b, 3, 27 - ay)
      R('#7a4a22', 25, ay + 1 + b, 1, 25 - ay)
      D('#a06a34', 25, ay + 4 + b)
      P(st, 25, ay + b, 22, ay - 3 + b, 22, ay + 5 + b, 25, ay + 3 + b)
      P(st, 27, ay + b, 30, ay - 3 + b, 30, ay + 5 + b, 27, ay + 3 + b)
      L('#ffffff', 22, ay - 2 + b, 22, ay + 4 + b)
      L('#8a92a8', 30, ay - 2 + b, 30, ay + 4 + b)
      S(go, hi, sh, 22, 15 + b, 3, 4)
      B(go, 24, 18 + b, 3, 2)
      D(hi, 24, 18 + b)
      P(go, 9, 5 + b, 6, 2 + b, 11, 3 + b)
      P(go, 22, 5 + b, 25, 2 + b, 20, 3 + b)
      S(go, hi, sh, 9, 3 + b, 14, 11)
      R(K, 14, 1 + b, 4, 3)
      R(rd, 15, 1 + b, 2, 2)
      D('#ff7a50', 15, 1 + b)
      D(K, 13, 2 + b, 18, 2 + b)
      R(sh, 10, 6 + b, 12, 1)
      eye(11, 7 + b, '#ff3030', 1)
      eye(19, 7 + b, '#ff3030', -1)
      S('#f0b48a', '#ffd8b0', '#c07a5a', 13, 9 + b, 6, 4)
      R(K, 14, 10 + b, 1, 2)
      R(K, 17, 10 + b, 1, 2)
      R(K, 13, 13 + b, 6, 1)
      L(K, 12, 13 + b, 9, 10 + b)
      L('#fff8e0', 12, 12 + b, 10, 10 + b)
      L(K, 19, 13 + b, 22, 10 + b)
      L('#fff8e0', 19, 12 + b, 21, 10 + b)
      break
    }
    case 7: {
      // clockwork walking cannon
      const br = '#d4a034',
        hi = '#ffe08a',
        sh = '#8a5f16',
        cu = '#c0602a',
        ir = '#3a3a4a'
      S(cu, '#e08a50', K, 8, 21, 3, 3)
      S(br, hi, sh, 7, 24 - lu, 4, 3)
      D(K, 9, 24 - lu)
      S(ir, '#6a6a80', K, 5, 27 - lu, 6, 2)
      S(cu, '#e08a50', K, 21, 21, 3, 3)
      S(br, hi, sh, 21, 24 - ru, 4, 3)
      D(K, 22, 24 - ru)
      S(ir, '#6a6a80', K, 21, 27 - ru, 6, 2)
      const gear = (cx, cy) => {
        B('#b08a2a', cx - 2, cy - 2, 5, 5)
        D(K, cx, cy)
        if (f & 1) D(K, cx, cy - 3, cx, cy + 3, cx - 3, cy, cx + 3, cy)
        else D(K, cx - 3, cy - 3, cx + 3, cy - 3, cx - 3, cy + 3, cx + 3, cy + 3)
        D(hi, cx - 1, cy - 1)
      }
      gear(4, 15 + b)
      gear(27, 15 + b)
      S(ir, '#6a6a80', K, 22, 2 + b, 3, 6)
      R('#6a6a80', 21, 2 + b, 5, 1)
      D('#c8c8d8', 22 + (f & 1), 0, 24 - (f & 1), 1)
      S(br, hi, sh, 6, 9 + b, 20, 13)
      D(K, 6, 9 + b, 25, 9 + b, 6, 21 + b, 25, 21 + b)
      R(cu, 6, 11 + b, 20, 1)
      R(cu, 6, 19 + b, 20, 1)
      for (let i = 0; i < 5; i++) D(hi, 8 + i * 4, 20 + b)
      S(br, hi, sh, 10, 3 + b, 12, 6)
      R(cu, 10, 8 + b, 12, 1)
      eye(12, 5 + b, '#ff3a2a', 1)
      eye(18, 5 + b, '#ff3a2a', -1)
      D(K, 15, 7 + b, 16, 7 + b)
      B('#6a6a80', 12, 12 + b, 8, 7)
      D(K, 12, 12 + b, 19, 12 + b, 12, 18 + b, 19, 18 + b)
      R(ir, 13, 13 + b, 6, 5)
      D('#9a9ab0', 13, 13 + b, 14, 13 + b)
      const mc = f == 2 ? '#ffe14a' : K
      R(K, 14, 14 + b, 4, 3)
      R(mc, 15, 14 + b, 2, 3)
      if (f == 2) {
        D('#ffffff', 15, 15 + b, 16, 15 + b)
        D('#ff8a20', 14, 14 + b, 17, 16 + b)
        D('#fff7b0', 11, 15 + b, 20, 15 + b, 16, 11 + b, 15, 20 + b, 11, 11 + b, 20, 19 + b)
      }
      D(hi, 8, 13 + b, 8, 16 + b, 23, 13 + b)
      R(sh, 23, 14 + b, 1, 4)
      break
    }
  }
}
