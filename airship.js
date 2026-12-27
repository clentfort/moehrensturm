import { horizon } from './horizon.js'
import { drawSprite } from './sprites.js'
import { cargo } from './freight.js'
import { glow } from './storm.js'
import { FLIGHT_TIME } from './flight.js'

const skies = []
const ink = '#201634',
  gold = '#ffd45c',
  mint = '#84ffdc'
export function flightLane(y, h, top, bottom) {
  return Math.max(0, Math.min(2, Math.floor(((y - top - 148) / (h - top - bottom - 256)) * 3)))
}
function text(c, msg, x, y, size, color = '#fff6d8', width = 350) {
  c.font = `${size}px Jersey`
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.lineJoin = 'round'
  c.strokeStyle = ink
  c.lineWidth = 5
  c.strokeText(msg, x, y, width)
  c.fillStyle = color
  c.fillText(msg, x, y, width)
}
export function drawFlight(c, s, h, top, bottom, reduced) {
  const f = s.flight,
    t = f.age,
    b = h - bottom,
    biome = s.chapter % 4
  if (!skies[biome]) {
    const sky = document.createElement('canvas')
    sky.width = 192
    sky.height = 120
    horizon(sky.getContext('2d'), biome)
    skies[biome] = sky
  }
  c.save()
  const height = h - top - bottom - 256,
    lane = (l) => top + 148 + ((l + 0.5) * height) / 3
  const player = lane(f.lane)
  const rect = (x, y, w, h, col) => {
    c.fillStyle = col
    c.fillRect(Math.round(x), Math.round(y), w, h)
  }
  rect(0, 0, 384, h, ink)
  const skyH = b - top - 135,
    skyW = skyH * 1.6
  c.drawImage(skies[biome], Math.round(192 - skyW / 2 + (reduced ? 0 : (7 - t) * 11)), top + 65, skyW, skyH)
  rect(0, top + 65, 384, skyH, '#160d3045')
  for (let i = 0; i < 3; i++) {
    const y = lane(i) - height / 6
    rect(0, y, 384, height / 3, i === f.target ? '#fff9c22d' : '#2913342f')
    for (let j = 0; j < 390; j += 18) rect(j, y, 9, 2, '#fffada88')
  }
  for (let i = 0; i < 16; i++) {
    let x = 415 - ((i * 87 + (reduced ? 0 : t * 88)) % 480)
    rect(x, top + 152 + ((i * 79) % height), 12 + (i % 3) * 6, 2, '#fffde466')
  }
  for (let i = 0; i < 10; i++) {
    const x = i * 56 - (reduced ? 0 : (t * 146) % 56),
      y = b - 92
    rect(x, y, 54, 30, '#683b48')
    rect(x, y, 54, 4, '#ce8664')
    rect(x + 5, y + 7, 16, 5, '#995656')
    rect(x + 10, y - 19, 28, 21, ink)
    rect(x + 13, y - 16, 22, 18, '#8e5561')
    rect(x + 13, y - 16, 22, 4, '#f3a965')
  }
  rect(0, top + 63, 384, 68, '#1f1834f2')
  text(c, 'LUFTPOST', 76, top + 86, 28, gold)
  text(c, `${f.count}/20`, 165, top + 86, 21, '#ffeeab', 57)
  text(c, `${f.boxes}/3 Kisten`, 276, top + 86, 25, mint)
  rect(16, top + 110, 352, 6, '#534168')
  rect(16, top + 110, (352 * t) / FLIGHT_TIME, 6, gold)
  for (const item of f.cargo) {
    if (item.x > 415) continue
    const y = lane(item.lane),
      box = item.kind === 'crate'
    glow(c, item.x, y, 52, box ? '#5aff94' : '#ff163b', 0.75)
    if (!box) {
      // A flying roadblock: blasting its fuse sends the slats spinning.
      for (const d of [-1, 1]) {
        rect(item.x - 34, y + d * 18 - 6, 68, 12, ink)
        rect(item.x - 32, y + d * 18 - 4, 64, 8, '#a13836')
        for (let i = 0; i < 6; i++) rect(item.x - 32 + i * 11, y + d * 18 - 4, 6, 8, gold)
      }
    }
    cargo(c, item.x, y, item.kind, t, 62)
    if (item.x > 168)
      text(c, box ? 'Halten' : 'Feuer', Math.min(342, item.x), y - 38, 21, box ? mint : gold)
  }
  for (const shot of f.shots) {
    const y = lane(shot.lane)
    rect(shot.x - 29, y - 2, 27, 5, '#ffe86c')
    rect(shot.x - 13, y - 4, 15, 9, '#ff7b32')
    rect(shot.x - 4, y - 2, 8, 5, '#fffada')
  }
  glow(c, 38, player + 23, 45, '#ff8b21', 0.85)
  rect(9 + Math.sin(t * 26) * 6, player + 22, 49, 11, '#ff7728')
  rect(21, player + 24, 36, 6, '#fff68c')
  rect(26, player + 15, 73, 20, ink)
  rect(29, player + 18, 66, 12, '#dc453c')
  rect(30, player + 18, 63, 4, '#ffc85e')
  drawSprite(c, 'hero', 63, player - 8, 68, t)
  if (f.hold) {
    c.strokeStyle = mint
    c.lineWidth = 3
    c.beginPath()
    c.arc(61, player, 46, 0, Math.PI * 2)
    c.stroke()
    glow(c, 65, player, 61, '#38ffcf', 0.4)
  }
  rect(26, player + 41, 72, 8, ink)
  rect(28, player + 43, 68 * f.shield, 4, mint)
  for (const a of f.sparks) {
    const y = lane(a.lane),
      p = a.age / 0.55
    if (a.sound === 'kill') {
      glow(c, a.x, y, 95, '#ff5533', 1 - p)
      for (let j = 0; j < 5; j++) {
        c.save()
        c.translate(a.x + Math.cos(j * 2.52) * p * 86, y + Math.sin(j * 2.52) * p * 88 + p * p * 36)
        c.rotate(j + t * 8)
        rect(-12, -4, 24, 8, ink)
        rect(-10, -2, 20, 4, gold)
        c.restore()
      }
    }
    for (let i = 0; i < 14; i++) {
      const x = a.x + Math.sin(i * 4) * p * 62
      rect(x, y + Math.cos(i * 4) * p * 55, 10 - 8 * p, 10 - 8 * p, i % 2 ? gold : '#fffce5')
    }
    text(
      c,
      a.label,
      Math.max(66, Math.min(a.x, 312)),
      y - 24 - p * 32,
      28,
      a.sound === 'coin' ? mint : gold,
    )
  }
  rect(0, b - 65, 384, 65, ink)
  text(
    c,
    f.hold ? 'Fangfeld an · Kisten einsammeln' : 'Autofeuer · Minen sprengen',
    192,
    b - 46,
    25,
    f.hold ? mint : gold,
  )
  text(c, 'Hoch & runter ziehen · Loslassen feuert', 192, b - 18, 22)
  c.restore()
}
