import { drawSprite } from './sprites.js'
import { BOSS_AT } from './engine.js'
import { compact } from './format.js'

const INK = '#271c38',
  IVORY = '#fff4cb',
  GOLD = '#ffce48',
  DEEP = '#120c1c'
const BIOMES = ['Grünfurt', 'Herbsthain', 'Frostbach', 'Mondmoor']
const BOSSES = ['König Glibber', 'Eisenkönig', 'Käpt’n Knochen', 'Sturmkönig']
const HEART = [
  '.ooo.ooo.',
  'oRWRoRRRo',
  'oRWRRRRRo',
  'oRRRRRRDo',
  '.oRRRRDo.',
  '..oRRDo..',
  '...oRo...',
  '....o....',
]
const SKULL = [
  '..WWWW..',
  '.WWWWWW.',
  'WWWWWWWW',
  'WKKWWKKW',
  'WKKWWKKW',
  '.WWKKWW.',
  '.WWWWWW.',
  '.W.WW.W.',
]
const FULL = { o: DEEP, R: '#e8283c', W: '#ffb0a8', D: '#a01430' }
const EMPTY = { o: DEEP, R: '#3d2f55', W: '#4b3b66', D: '#33284a' }
const clamp = (v) => Math.max(0, Math.min(1, v || 0))

let plate, key
export function drawHUD(ctx, s, t, top) {
  // Repaint the patterned backing, hearts and labels only on visible changes.
  const pct = Math.floor(63 * (s.boss ? s.boss.hp / s.boss.maxHp : s.chapterTime / BOSS_AT))
  const next = [
    top,
    s.power,
    s.exponent,
    s.hearts,
    s.chapter,
    !!s.boss,
    pct,
    Math.floor(t * 8),
    document.fonts.status,
  ].join('/')
  if (next !== key) {
    if (!plate || plate.height !== top + 65) {
      plate = document.createElement('canvas')
      plate.width = 384
      plate.height = top + 65
    }
    paint(plate.getContext('2d'), s, t, top)
    key = next
  }
  ctx.drawImage(plate, 0, 0)
}
function paint(ctx, s, t, top) {
  top = Math.round(top)
  const H = top + 65
  const R = (c, x, y, w, h) => {
    ctx.fillStyle = c
    ctx.fillRect(x, y, w, h)
  }
  const bmp = (rows, x, y, k, pal) =>
    rows.forEach((row, j) => [...row].forEach((ch, i) => pal[ch] && R(pal[ch], x + i * k, y + j * k, k, k)))
  const T = (str, x, y, c) => {
    ctx.fillStyle = DEEP
    ctx.fillText(str, x + 1, y + 2, x === 58 ? 83 : 158)
    ctx.fillStyle = c
    ctx.fillText(str, x, y, x === 58 ? 83 : 158)
  }

  ctx.save()
  ctx.imageSmoothingEnabled = false
  ctx.textAlign = 'left'
  ctx.textBaseline = 'middle'

  // plate: opaque plum, stair-cut bottom corners, bevels, gold trim
  R(INK, 0, 0, 384, H - 3)
  R(INK, 1, H - 3, 382, 1)
  R(INK, 2, H - 2, 380, 1)
  R(INK, 4, H - 1, 376, 1)
  R('#35264d', 0, 2, 384, H - 11)
  for (let y = 4, j = 0; y < H - 12; y += 4, j++)
    for (let x = (j % 2) * 4; x < 384; x += 8) R('#3d2d58', x, y, 2, 2)
  R('#6a5290', 0, 0, 384, 1)
  R('#4d3a70', 0, 1, 384, 1)
  R(IVORY, 0, H - 9, 384, 1)
  R(GOLD, 0, H - 8, 384, 2)
  R('#b8861f', 0, H - 6, 384, 1)
  R(DEEP, 0, H - 5, 384, 1)
  R(DEEP, 146, top + 9, 2, 44)
  R('#5b4580', 148, top + 9, 1, 44)

  // bunny medallion
  const mx = 6,
    my = top + 9
  R(GOLD, mx + 2, my, 40, 44)
  R(GOLD, mx, my + 2, 44, 40)
  R('#b8861f', mx + 2, my + 42, 40, 2)
  R('#b8861f', mx + 42, my + 2, 2, 40)
  R(IVORY, mx + 2, my, 40, 1)
  R(IVORY, mx, my + 2, 1, 40)
  R(INK, mx + 3, my + 3, 38, 38)
  R('#4a3470', mx + 4, my + 4, 36, 36)
  drawSprite(ctx, 'face', mx + 22, my + 22, 32, t)

  // power + hearts
  ctx.font = '33px Jersey'
  T(String(compact(s.power, s.exponent)), 58, top + 21, IVORY)
  for (let i = 0; i < 3; i++) {
    const x = 58 + i * 26,
      y = top + 35,
      f = clamp(s.hearts - i)
    bmp(HEART, x + 2, y, 2, EMPTY)
    if (f > 0) {
      ctx.save()
      ctx.beginPath()
      ctx.rect(x + 2, y, Math.round(18 * f), 16)
      ctx.clip()
      bmp(HEART, x + 2, y, 2, FULL)
      ctx.restore()
    }
    for (let j = 0; j < 4; j++)
      R(j < 4 * f ? (s.hearts <= 1 ? '#ff3e47' : '#ff8366') : DEEP, x + 6 * j, y + 17, 5, 3)
  }

  // stage name or boss name
  const boss = s.boss,
    ch = s.chapter | 0
  ctx.font = '23px Jersey'
  if (boss) {
    T(BOSSES[ch % 4], 156, top + 21, Math.floor(t * 4) % 2 ? '#ff8a78' : IVORY)
  } else {
    const name = BIOMES[ch % 4]
    T(name, 156, top + 21, GOLD)
    T(String(ch + 1), 156 + Math.ceil(ctx.measureText(name + ' ').width), top + 21, IVORY)
  }

  // progress / hp bar
  const p = clamp(boss ? boss.hp / boss.maxHp : s.chapterTime / BOSS_AT)
  const bx = 156,
    by = top + 37,
    bw = 130,
    bh = 14
  const col = boss ? ['#ff9a8a', '#e8283c', '#a01430'] : [IVORY, GOLD, '#c98a1e']
  R(DEEP, bx - 2, by - 2, bw + 4, bh + 4)
  R('#5b4580', bx - 1, by - 1, bw + 2, bh + 2)
  R('#1d1429', bx, by, bw, bh)
  R('#2b1f40', bx + 2, by + 2, bw - 4, bh - 4)
  for (let i = 1; i < 4; i++) R('#3d2d58', bx + 2 + Math.floor((i * (bw - 4)) / 4), by + 2, 1, bh - 4)
  const fw = Math.floor((p * (bw - 4)) / 2) * 2
  if (fw > 0) {
    R(col[1], bx + 2, by + 2, fw, bh - 4)
    R(col[0], bx + 2, by + 2, fw, 2)
    R(col[2], bx + 2, by + bh - 5, fw, 3)
    ctx.save()
    ctx.beginPath()
    ctx.rect(bx + 2, by + 2, fw, bh - 4)
    ctx.clip()
    ctx.globalAlpha = 0.4
    R(IVORY, bx + 2 + Math.floor((t * 50) % (fw + 24)) - 8, by + 2, 5, bh - 4)
    ctx.restore()
  }

  // skull goal icon (shakes when close)
  const shake = p > 0.85 ? Math.floor(t * 10) % 2 : 0
  bmp(SKULL, 298 + shake, top + 35, 2, { W: boss ? '#ffb0a8' : IVORY, K: INK })

  ctx.restore()
}
