import { strip } from './vista.js'
import { glow } from './storm.js'
import { names, empowered } from './expedition.js'

const ink = '#20162e',
  white = '#fff6d8',
  gold = '#ffdc54'
function r(c, x, y, w, h, col) {
  c.fillStyle = col
  c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h))
}
function word(c, x, y, text, size, width, col = white) {
  c.font = `${size}px Jersey`
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.lineJoin = 'round'
  c.lineWidth = 4
  c.strokeStyle = ink
  c.strokeText(text, x, y + 1, width)
  c.fillStyle = col
  c.fillText(text, x, y, width)
}
function board(c, x, y, w, h, body, edge) {
  const a = Math.round(x - w / 2),
    b = Math.round(y - h / 2)
  r(c, a - 3, b, w + 6, h + 4, ink)
  r(c, a, b - 3, w, h + 10, ink)
  r(c, a, b, w, h, body)
  r(c, a, b, w, 3, edge)
  r(c, a, b + h - 4, w, 4, '#200d304d')
  for (const p of [a + 3, a + w - 6]) for (const q of [b + 4, b + h - 8]) r(c, p, q, 3, 3, edge)
}

// The river opens up between the two bridge decks. The centre ends at a
// barricade; its crossing is a separate, timed escape room.
function split(c, s, v, t) {
  const f = s.fork,
    front = v.y(f.y),
    mid = v.dx * 0.48
  const left = f.left === 'ice',
    origin = v.start
  for (const sign of [-1, 1]) {
    const cold = sign === -1 ? left : !left
    const center = (sign * (v.road / 2 + mid)) / 2,
      width = v.road / 2 - mid
    const color = cold ? '#57eaff' : '#ff6234'
    strip(c, v, center - width / 2, center + width / 2, origin, front, cold ? '#327dda66' : '#e32c254d')
    const rail = sign * (mid - 5)
    strip(c, v, rail - 8, rail + 8, origin, front, ink)
    strip(c, v, rail - 5, rail + 5, origin, front, '#8e4a36')
    strip(c, v, rail - 4, rail, origin, front, '#eead63')
    for (let i = front - 11; i > origin; i -= 55) {
      const post = rail * v.scaleAt(i)
      r(c, post - 9, i - 9, 18, 18, ink)
      r(c, post - 6, i - 6, 12, 12, '#8e4a36')
      r(c, post - 4, i - 4, 8, 7, '#ffc075')
      glow(c, post, i, 22, color, 0.6)
    }
    for (let y = front - 25; y > v.start; y -= 88) {
      for (let j = 0; j < 5; j++)
        for (const a of [-1, 1]) r(c, center * v.scaleAt(y) - 4 + a * j * 4, y + j * 3, 8, 4, color + 'a0')
    }
    const sy = Math.min(Math.max(v.start + 28, front - 28), v.y(0.58))
    c.save()
    c.translate(center * Math.max(0.78, v.scaleAt(sy)), sy)
    c.rotate(-v.a)
    const w = Math.min(109, width - 4)
    board(c, 0, 0, w, 64, cold ? '#127cab' : '#ae3125', cold ? '#76f5ff' : '#ffbe53')
    word(c, 0, -12, cold ? 'Eisfurt' : 'Glutpass', 25, w - 12)
    word(c, 0, 12, cold ? 'Volles Leben' : 'Risiko ×2', 21, w - 10, cold ? '#afffff' : '#ffe396')
    c.restore()
  }
  strip(c, v, -mid + 10, mid - 10, origin, front, '#143047')
  for (let i = 0; i < 32; i++) {
    const y = front - ((t * 65 + i * 49) % 900)
    if (y < origin) continue
    const x = Math.sin(i * 37) * (mid - 14)
    r(c, x - 4, y, 8, 3, i % 3 ? '#3c899f' : '#7bc6c5')
  }
  c.save()
  c.translate(0, front - 10)
  c.rotate(-v.a)
  board(c, 0, 0, 32, 28, '#cc3041', '#ff9773')
  for (let i = -3; i <= 3; i++) for (const sign of [-1, 1]) r(c, i * 3 - 2, sign * i * 3 - 2, 5, 5, white)
  c.restore()
}
function wall(c, s, v, t) {
  const y = v.y(0.52)
  r(c, -v.road / 2, v.start - 80, v.road, y - v.start + 80, '#160d31aa')
  for (let i = 0; i < 6; i++) {
    for (let j = 0; j < v.road; j += 36) {
      const x = j - v.road / 2 - (i % 2) * 18
      r(c, x, y - i * 17, 36, 17, ink)
      r(c, x + 1, y - i * 17, 34, 14, ['#605477', '#826783', '#67577e'][(j / 36 + i * 11) % 3])
      r(c, x + 2, y - i * 17, 30, 2, '#ac8c9a')
    }
  }
  if (s.route.aim >= 0 && s.route.progress > 0) {
    const x = v.x(s.route.aim, 0.52)
    const base = v.x(s.route.aim)
    strip(c, v, base - 4, base + 4, y, v.end, '#ffb8258c')
    strip(c, v, base - 1, base + 1, y, v.end, '#fff8ab')
    glow(c, x, y, 64, '#ffd12a', s.route.progress * 0.75)
  }
  for (const lane of [0, (s.lanes - 1) / 2, s.lanes - 1]) {
    const x = v.x(lane, 0.52),
      locked = s.route.locks.includes(lane)
    c.save()
    c.translate(x, y)
    c.rotate(-v.a)
    if (locked) {
      glow(c, 0, 0, 52, '#ffb229', 0.55 + 0.18 * Math.sin(t * 7))
      r(c, -14, -32, 28, 30, ink)
      r(c, -10, -28, 20, 20, '#f8eaca')
      r(c, -5, -22, 10, 15, ink)
      if (s.route.aim === lane) {
        r(c, -21, 23, 42, 7, ink)
        r(c, -19, 25, 38 * s.route.progress, 3, gold)
      }
      board(c, 0, 0, 38, 28, '#f88b22', gold)
      r(c, -4, -7, 8, 8, ink)
      r(c, -2, 0, 4, 7, ink)
    } else {
      board(c, 0, 0, 32, 24, '#1c9b57', '#a3e967')
      word(c, 0, 1, 'OK', 19, 25)
    }
    c.restore()
  }
}
function rings(c, s, v, t) {
  const list = s.gates.filter((g) => g.y >= -0.025)
  for (let j = 1; j < list.length; j++) {
    const a = list[j - 1],
      b = list[j]
    for (let i = 1; i < 6; i++) {
      const u = i / 6
      r(
        c,
        v.x(a.lane + (b.lane - a.lane) * u, a.y + (b.y - a.y) * u) - 2,
        v.y(a.y + (b.y - a.y) * u) - 2,
        4,
        4,
        '#fff78ec4',
      )
    }
  }
  for (const g of list) {
    const x = v.x(g.lane, g.y),
      y = v.y(g.y),
      w = (v.side > 0.5 ? 33 : Math.min(48, v.dx + 1)) * (0.48 + 0.52 * v.scaleAt(y))
    c.save()
    c.translate(x, y)
    c.rotate(-v.a)
    const hot = s.convoy.armed && g === list[0] && Math.abs(s.player - g.lane) < 0.53
    glow(c, 0, 0, w, g.id % 5 === 4 ? '#ff8140' : '#ffe54b', hot ? 0.84 : 0.35)
    board(c, 0, 0, w, w * 0.69, hot ? '#42c945' : '#f29a19', hot ? '#e4ff8a' : '#ffe77c')
    word(c, 0, 1, '+1', w * 0.72, w - 5, white)
    if ((g.id + t * 2) % 3 < 0.5) {
      r(c, w / 2 - 5, -w * 0.31, 11, 3, white)
      r(c, w / 2 - 1, -w * 0.31 - 4, 3, 11, white)
    }
    c.restore()
  }
}

export function roadFX(c, s, v, t) {
  if (s.fork) split(c, s, v, t)
  else if (s.route?.type === 'dead') wall(c, s, v, t)
  else if (s.convoy) rings(c, s, v, t)
  if (s.route?.type === 'fire' || s.route?.type === 'ice' || empowered(s, 'frost')) {
    const ice = s.route?.type === 'ice' || empowered(s, 'frost')
    for (let i = 0; i < 52; i++) {
      const p = (t * (0.13 + (i % 4) * 0.025) + i * 0.401) % 1
      const x = Math.sin(47 * i) * v.road * 0.65 + Math.sin(6 * p + i) * 12
      const y = v.y(ice ? p : 1 - p)
      if (!ice && i % 4 === 0) glow(c, x, y, 17, '#ff6a0a', 0.6)
      r(c, x, y, 2 + (i % 3), ice ? 3 : 6, ice ? '#e3ffffb0' : i % 2 ? '#ffac34' : '#ff5b15')
    }
  }
}
export function ammunition(c, s, v, t) {
  const shell = s.volley
  if (!shell) return
  const x = v.x(shell.lane, shell.y),
    y = v.y(shell.y)
  c.save()
  c.translate(x, y)
  c.rotate(-Math.atan2(v.x(shell.lane) - x, v.end - y))
  const color = { 1: '#ff7434', 3: '#bd60ff', 4: '#ff8743', 5: '#50eeff', 7: '#ff3212' }[shell.unit]
  if (shell.charge > 0) {
    for (let i = 23; i < v.end - y; i += 12) r(c, -1, i, 3, 7, '#ff6747b3')
    glow(c, 0, 9, 38, color, 1.12 - shell.charge)
    r(c, -3, 10, 6, 6, white)
  } else {
    glow(c, 0, 0, 29, color, 0.92)
    for (let i = 0; i < 6; i++) r(c, Math.sin(i + t * 24) * 4 - 3, -i * 6, 7, 5, color + '9b')
    if (shell.unit === 5 || shell.unit === 1) {
      r(c, -3, -12, 6, 21, ink)
      r(c, -1, -11, 2, 20, white)
      for (let i = 0; i < 4; i++) r(c, -8 + i * 2, i * 3, 16 - 4 * i, 4, color)
    } else {
      c.rotate(t * 7)
      r(c, -8, -11, 16, 22, ink)
      r(c, -11, -7, 22, 14, ink)
      r(c, -7, -7, 14, 14, color)
      r(c, -4, -4, 8, 8, '#fff387')
      r(c, -2, -2, 4, 4, '#fff')
    }
  }
  c.restore()
}
export function prompt(s) {
  if (s.convoy)
    return s.convoy.armed
      ? `Möhrenrausch  ${s.convoy.collected}/20   ·   5 für ×2`
      : 'Tippe auf die +1-Spur!'
  if (s.fork) return 'Seite wählen · Mitte gesperrt'
  if (s.route?.type === 'dead')
    return `Auf die Schlösser zielen!  ${Math.ceil((s.route.until - s.chapterTime) / (s.speed || 1))} s`
  if (s.buff && empowered(s, s.buff.type))
    return names[s.buff.type] + '  ' + Math.ceil((s.buff.until - s.chapterTime) / (s.speed || 1)) + ' s'
  if (s.route) return s.route.type === 'ice' ? 'Eisfurt · Zeitlupe' : 'Glutpass · Doppelte Beute'
  if (s.volley && s.chapterTime < 13) return 'Schieß das Geschoss ab!'
  return ''
}
