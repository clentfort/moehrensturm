import { drawWorld } from './world.js'
import { horizon } from './horizon.js'
import { glow } from './storm.js'

function surface(width, height) {
  const tile = document.createElement('canvas')
  tile.width = Math.ceil(width)
  tile.height = Math.ceil(height)
  const c = tile.getContext('2d', { alpha: false })
  c.imageSmoothingEnabled = false
  return c
}
const plates = new Map()
// Project the existing hand-painted shore and wood once, rather than doing
// hundreds of resampled strips each frame. Lamps and lane dashes still move.
function backdrop(v, biome) {
  const w = Math.ceil(v.width) + 48,
    h = Math.ceil(v.length) + 48
  const key = [w, h, v.road, v.dx, biome].join('/')
  if (plates.has(key)) return plates.get(key)
  const c = surface(w, h),
    sky = surface(192, 120)
  horizon(sky, biome)
  const seam = Math.round(h / 2 + v.start)
  c.drawImage(sky.canvas, 0, 0, w, seam + 10)
  const source = surface(w / v.scaleAt(v.start), (h - seam) * 2 + 8)
  drawWorld(source, source.canvas.width, source.canvas.height, v.road, 1, 0, 0, biome)
  let sy = 0
  for (let i = seam; i < h; i += 2) {
    const scale = v.scaleAt(i - h / 2),
      span = w / scale
    c.drawImage(
      source.canvas,
      (source.canvas.width - span) / 2,
      Math.floor(sy),
      span,
      Math.ceil(2 / scale),
      0,
      i,
      w,
      2,
    )
    sy += 2 / scale
  }
  if (plates.size >= 3) plates.delete(plates.keys().next().value)
  plates.set(key, c.canvas)
  return c.canvas
}
export function strip(c, v, left, right, from, to, color) {
  const a = v.scaleAt(from),
    b = v.scaleAt(to)
  c.beginPath()
  c.moveTo(left * a, from)
  c.lineTo(right * a, from)
  c.lineTo(right * b, to)
  c.lineTo(left * b, to)
  c.closePath()
  c.fillStyle = color
  c.fill()
}
export function landscape(c, v, s, biome, t, scroll) {
  const bg = backdrop(v, biome)
  c.drawImage(bg, -bg.width / 2, -bg.height / 2)
  const night = s.boss ? 0.83 : 0.5 - 0.5 * Math.cos((s.chapterTime * Math.PI) / 18)
  c.fillStyle = `rgba(18,13,65,${night * 0.57})`
  c.fillRect(-bg.width / 2, -bg.height / 2, bg.width, bg.height)
  // Vanishing lane markings, posts and lamps follow the same projection as enemies.
  for (let j = 1; j < s.lanes; j++)
    strip(c, v, v.x(j - 0.5) - 1, v.x(j - 0.5) + 1, v.start, bg.height / 2, '#ffdea338')
  for (let i = 0; i < 24; i++) {
    const p = (scroll % 144) - 72 + i * 72
    if (p < 0) continue
    const y = v.y(p / (v.end - v.start)),
      z = v.scaleAt(y)
    if (y > bg.height / 2 + 25) break
    for (let j = 1; j < s.lanes; j++) {
      c.fillStyle = '#ffdf9888'
      c.fillRect(Math.round(v.x(j - 0.5) * z) - 1, Math.round(y), 2, 18 * z)
    }
    if (i % 2 === 0) continue
    for (const dir of [-1, 1]) {
      const x = dir * (v.road / 2 + 8) * z
      c.save()
      c.translate(Math.round(x), Math.round(y))
      c.scale(z, z)
      c.fillStyle = '#28192f'
      c.fillRect(-8, -33, 16, 36)
      c.fillRect(-11, -37, 22, 10)
      c.fillStyle = '#965039'
      c.fillRect(-5, -28, 10, 26)
      c.fillStyle = '#efaa57'
      c.fillRect(-5, -25, 3, 21)
      c.fillStyle = '#ffd078'
      c.fillRect(-9, -36, 18, 3)
      const f = Math.sin(t * 12 + p - scroll)
      glow(c, 0, -44, 55 + 4 * f, '#ff7522', 0.4 + night * 0.49)
      c.fillStyle = '#ff781b'
      c.fillRect(-6, -53, 12, 16)
      c.fillRect(-3 + f * 2, -59, 6, 8)
      c.fillStyle = '#fff692'
      c.fillRect(-3, -48, 6, 11)
      c.fillRect(f * 5, -66, 3, 4)
      c.restore()
    }
  }
  glow(c, v.x(s.player), v.end, 94, '#ffad42', 0.15 + night * 0.25)
}
