import { strip } from './vista.js'
const INK = '#241735',
  RED = '#ff3344',
  GOLD = '#ffc450',
  CREAM = '#fff4cb',
  PLUM = '#3a1030'
const px = Math.round

function threats(s, v) {
  const out = []
  for (let l = 0; l < s.lanes; l++) {
    let e = null
    for (const o of s.enemies) if (o.lane === l && (!e || o.y > e.y)) e = o
    if (e && e.y >= (e.raider ? 0.4 : 0.66))
      out.push({ l, y: e.y, r: e.raider, u: e.y + (e.raider ? 1 : 0) })
  }
  return out.sort((a, b) => b.u - a.u)
}

function chevron(c, cx, y) {
  for (let i = 0; i < 4; i++) {
    c.fillRect(cx - 12 + i * 3, y + i * 3, 3, 3)
    c.fillRect(cx + 9 - i * 3, y + i * 3, 3, 3)
  }
}

export function line(c, s, v, t, reduced) {
  const half = px(v.road / 2),
    y0 = v.end + 10,
    h = 10
  const pulse = reduced ? 0.5 : 0.5 + 0.5 * Math.sin(t * 8)
  const hot = threats(s, v)
  c.save()
  // barricade body, gold caution stripes, rims
  c.fillStyle = INK
  c.fillRect(-half, y0, half * 2, h)
  c.fillStyle = GOLD
  for (let x = -half - 8; x < half; x += 16)
    for (let j = 0; j < 3; j++) {
      const sx = Math.max(x + j * 2, -half),
        ex = Math.min(x + j * 2 + 8, half)
      if (ex > sx) c.fillRect(sx, y0 + 2 + j * 2, ex - sx, 2)
    }
  c.fillStyle = INK
  c.fillRect(-half, y0, half * 2, 2)
  c.fillRect(-half, y0 + h - 2, half * 2, 2)
  c.fillStyle = CREAM
  c.fillRect(-half, y0 - 2, half * 2, 2)
  c.fillStyle = INK
  c.fillRect(-half, y0 - 4, half * 2, 2)
  c.fillRect(-half, y0 + h, half * 2, 3)
  // danger lanes
  for (const d of hot) {
    const cx = px(v.x(d.l)),
      w = px(v.dx),
      x0 = cx - (w >> 1)
    const top = px(v.y(d.y)) + 14,
      bot = y0 - 4
    if (bot > top) {
      c.globalAlpha = 0.1 + 0.14 * pulse + (d.r ? 0.06 : 0)
      c.fillStyle = RED
      strip(c, v, x0 + 2, x0 + w - 2, top, bot, RED)
      c.globalAlpha = 0.5 + 0.4 * pulse
      for (let y = top; y < bot; y += 8) {
        c.fillRect((x0 + 2) * v.scaleAt(y), y, 2, 4)
        c.fillRect((x0 + w - 4) * v.scaleAt(y), y, 2, 4)
      }
      const off = reduced ? 0 : (t * 70) % 22
      c.fillStyle = d.r ? CREAM : RED
      for (let y = top - 22 + off; y < bot - 10; y += 22) {
        if (y < top) continue
        c.globalAlpha = Math.min(1, (bot - y) / 60 + 0.35) * (0.7 + 0.3 * pulse)
        chevron(c, cx * v.scaleAt(y), px(y))
      }
    }
    // barrier hit-light
    c.globalAlpha = 0.55 + 0.35 * pulse
    c.fillStyle = RED
    c.fillRect(x0, y0, w, h)
    c.globalAlpha = 1
    c.fillStyle = CREAM
    c.fillRect(x0, y0 - 2, w, 2)
    c.fillStyle = INK
    c.fillRect(x0, y0 + h - 2, w, 2)
  }
  c.restore()
}

const ICON = [
  [3, 2, 11, 5],
  [4, 7, 9, 5],
  [4, 15, 9, 4],
]
function shape(c, ox, oy, g, col) {
  c.fillStyle = col
  for (const [x, y, w, h] of ICON) c.fillRect(x + ox - g, y + oy - g, w + g * 2, h + g * 2)
}

export function warnings(c, s, v, t, reduced) {
  const top = threats(s, v).slice(0, 3)
  if (!top.length) return
  c.save()
  for (const d of top) {
    const bob = reduced ? 0 : Math.round(Math.sin(t * 6 + d.l) * 2)
    c.save()
    c.translate(px(v.x(d.l)), px(v.end - 45) + bob)
    c.rotate(-v.a)
    c.translate(-8, -10)
    shape(c, 2, 2, 2, PLUM)
    shape(c, 0, 0, 2, CREAM)
    shape(c, 0, 0, 1, INK)
    shape(c, 0, 0, 0, RED)
    c.fillStyle = CREAM
    c.fillRect(5, 3, 2, 6)
    c.restore()
  }
  c.restore()
}
