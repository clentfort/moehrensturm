import { roadFX, ammunition, prompt } from './crossroads.js'
import { names, weather, empowered, talents, sheltered } from './expedition.js'
import { line, warnings } from './peril.js'
import { light, storm, glow } from './storm.js'
import { projectile, muzzle } from './weapons.js'
import { drawWorld } from './world.js'
import { drawSprite } from './sprites.js'
import { drawHUD } from './hud.js'
import { covered, tier, TIERS, BOSS_AT, strength } from './engine.js'
import { gateText, units, compact } from './format.js'

const ink = '#261a34',
  cream = '#fff8d8',
  gold = '#ffdb4a'
const pi = Math.PI,
  W = 384
const smallMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x))
const smooth = (p) => p * p * (3 - 2 * p)

// One local coordinate system per bridge: x across lanes, y towards the archer.
// Only the camera rotates; all lettering stays upright.
function view(s, h, top, bottom) {
  const cy = (h + top + 65 - bottom) / 2
  const full = h - top - bottom - 65
  const turn = s.phase === 'turn' ? smooth(clamp((s.turnTime - 0.18) / 1.15, 0, 1)) : 0
  const a = (((s.chapter % 4) + turn) * pi) / 2
  const side = Math.abs(Math.sin(a))
  const road = Math.round(264 + (Math.min(396, full - 76) - 264) * side)
  const length = full + (W - full) * side
  const start = -length / 2 + 24,
    end = length / 2 - (110 - 39 * side)
  const dx = road / s.lanes
  return {
    a,
    cy,
    road,
    side,
    start,
    end,
    dx,
    turn,
    x: (lane) => (lane - (s.lanes - 1) / 2) * dx,
    y: (p) => start + (end - start) * p,
    screen: (x, y) => [W / 2 + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)],
  }
}

export function aimedLane(s, h, top, bottom, x, y) {
  const v = view(s, h, top, bottom)
  const across = (x - W / 2) * Math.cos(v.a) + (y - v.cy) * Math.sin(v.a)
  return clamp(Math.floor(across / v.dx + s.lanes / 2), 0, s.lanes - 1)
}

function rect(c, x, y, w, h, color) {
  c.fillStyle = color
  c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h))
}
function label(c, text, x, y, size, color = cream, max = 345, stroke = 5) {
  c.font = `${size}px Jersey, monospace`
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.lineJoin = 'round'
  c.lineWidth = stroke
  c.strokeStyle = ink
  c.strokeText(text, Math.round(x), Math.round(y + 1), max)
  c.fillStyle = color
  c.fillText(text, Math.round(x), Math.round(y), max)
}
function shadow(c, x, y, size) {
  rect(c, x - size * 0.39, y + size * 0.28, size * 0.78, size * 0.15, '#2c173866')
  rect(c, x - size * 0.29, y + size * 0.43, size * 0.58, size * 0.05, '#2c17384d')
}
function sprite(c, kind, x, y, size, t, v = 0, flash = 0) {
  shadow(c, x, y, size)
  drawSprite(c, kind, Math.round(x), Math.round(y), size, t, v, flash)
}
function star(c, x, y, d, color) {
  rect(c, x - d, y - 1, d * 2, 2, color)
  rect(c, x - 1, y - d, 2, d * 2, color)
  rect(c, x - 2, y - 2, 4, 4, color)
}

// Floating enamel power-up signs; their posts point at the collecting lane.
function gate(c, g, x, y, dx, t, a = 0, chosen = false) {
  const wide = g.type === 'wide',
    text = gateText(g)
  const palette = {
    guard: ['#00e7bc', '#118f8c', '#abffe4'],
    salvo: ['#ff8150', '#bb2738', '#ffdd8f'],
    frost: ['#84d7ff', '#305ad8', '#d5fdff'],
  }
  const colors =
    palette[g.type] ||
    (wide
      ? ['#cd57ff', '#742edf', '#ffcbff']
      : g.type === 'mul'
        ? ['#30caff', '#1670ec', '#a1faff']
        : ['#93ed3b', '#29ae4d', '#e4ff91'])
  const w = Math.round(clamp(dx - 7, 33, 80)),
    h = Math.round(clamp(w * 0.74, 36, 54))
  const half = Math.floor(w / 2),
    hh = Math.floor(h / 2)
  c.save()
  c.translate(Math.round(x), Math.round(y))
  rect(c, -half, -4, w, 10, '#351c3a55')
  for (const sign of [-1, 1]) {
    const px = sign * (half - 5)
    rect(c, px - 4, -hh, 8, hh + 7, ink)
    rect(c, px - 2, -hh, 4, hh + 4, colors[0])
    rect(c, px - 6, 3, 12, 4, ink)
  }
  c.translate(0, -hh - 7 + Math.round(Math.sin(4 * t) * 2))
  c.rotate(-a)
  function block(pad, off, color) {
    rect(c, -half - pad + 4, -hh - pad + off, w + pad * 2 - 8, h + pad * 2, color)
    rect(c, -half - pad, -hh - pad + 4 + off, w + pad * 2, h + pad * 2 - 8, color)
  }
  block(3, 3, ink)
  block(3, 0, chosen ? '#fffbd2' : ink)
  block(0, 0, colors[1])
  rect(c, -half + 2, -hh + 3, w - 4, hh - 1, colors[0])
  rect(c, -half + 4, -hh, w - 8, 4, colors[2])
  rect(c, -half + 2, -hh + 4, 3, hh - 4, colors[2])
  rect(c, half - 5, 4, 3, hh - 8, colors[0])
  label(c, text, 0, wide ? -4 : 0, talents.includes(g.type) ? 26 : Math.min(h * 1.04, 49), '#fff', w - 8, 4)
  if (wide) label(c, 'SPUREN', 0, hh - 5, 15, cream, w + 2, 3)
  if (w > 58) star(c, half - 4, -hh + 3, 4 + Math.sin(4 * t) * 2, '#fff')
  c.restore()
}

function arrow(c, x, y, dir, alpha = 1) {
  c.save()
  c.translate(x, y)
  c.scale(dir, 1)
  c.globalAlpha = alpha
  for (let i = 0; i < 5; i++) {
    const d = Math.abs(2 - i)
    rect(c, -d * 4 - 4, i * 4 - 14, 16, 12, ink)
  }
  for (let i = 0; i < 5; i++) rect(c, -Math.abs(2 - i) * 4, i * 4 - 10, 8, 4, '#fff9c1')
  c.restore()
}

export function title(c, h, t, top, bottom) {
  drawWorld(c, W, h, 264, 3, smallMotion ? 0 : t * 18, t, 0)
  const usable = h - bottom - top * 0.55
  const y = (p) => top * 0.55 + usable * p
  // Pennant-shaped vanguard, with smaller troops behind its captains.
  for (let row = 0; row < 4; row++) {
    const n = 9 - (row % 2)
    for (let i = 0; i < n; i++) {
      const pos = i - (n - 1) / 2,
        x = 192 + pos * 28
      const py = y(0.32 + row * 0.026 + 0.006 * (4 - Math.abs(pos)))
      sprite(
        c,
        row % 2 ? 'soldier' : 'enemy',
        x,
        py,
        27 + row * 2,
        t + row * 0.4 + i * 0.15,
        row % 2 ? (i + row) % 8 : i % 2,
      )
    }
  }
  for (let i = -1; i <= 1; i++)
    sprite(
      c,
      'soldier',
      192 + i * 79,
      y(0.448 - Math.abs(i) * 0.024),
      i === 0 ? 61 : 54,
      t + i * 0.4,
      i === 0 ? 2 : i === 1 ? 4 : 0,
    )
  const heroY = y(0.704)
  for (let j = 0; j < 2; j++) {
    const p = (t * 1.3 + j * 0.5) % 1,
      py = heroY - 38 - (heroY - 38 - y(0.46)) * p
    c.save()
    c.globalAlpha = Math.min(1, (1 - p) * 6, p * 8)
    projectile(c, 192, Math.round(py), t, 0, heroY - py)
    c.restore()
  }
  gate(c, { type: 'add', value: 4 }, 104, y(0.59), 88, t)
  gate(c, { type: 'mul', value: 2 }, 280, y(0.59), 88, t + 0.5)
  for (const dir of [-1, 1]) arrow(c, 192 + dir * (60 + Math.sin(t * 5) * 4), heroY, dir)
  sprite(c, 'hero', 192, heroY, 74, t)
  for (let i = 0; i < 8; i++) {
    const x = 192 + Math.sin(i * 31.7) * (i % 2 ? 54 : 92)
    const p = (i / 8 + t * 0.45) % 1
    if (p < 0.5) star(c, x, y(0.12 + 0.18 * p) + Math.sin(i) * 46, Math.sin(p * 2 * pi) * 6, cream)
  }
}

function formation(c, s, v, t) {
  const primary = tier(s.power),
    size = clamp(v.dx * 0.91, 38, primary ? 72 : 60)
  const x = v.x(s.player),
    y = v.end
  const count = Math.min(
    9,
    Math.floor(s.power / (primary === 5 ? 10 ** Math.floor(Math.log10(s.power)) : TIERS[primary])),
  )
  // Extra units trail the leader in ranks until they combine into the next vehicle.
  for (let i = count - 2; i >= 0; i--) {
    const row = Math.floor(i / 4),
      col = i % 4,
      n = Math.min(4, count - 1 - 4 * row)
    const spacing = 24,
      half = ((n - 1) * spacing) / 2,
      limit = v.road / 2 - 12 - half
    const xx = clamp(x, -limit, limit) + col * spacing - half
    const yy = y + size * 0.37 + 10 + row * 20 - v.side * 2
    sprite(c, 'hero', xx, yy, 22, t + col * 0.25, primary)
  }
  if (s.width > 1)
    for (const lane of covered(s)) {
      if (Math.abs(s.player - lane) < 0.56) continue
      sprite(c, 'hero', v.x(lane), y + 9, Math.min(36, size * 0.68), t + lane, 0)
    }
  sprite(c, 'hero', x, y, size, t, primary)
}

function army(c, s, v, t) {
  // Back-to-front marching blocks. The captain stays on the collision line;
  // rows behind him are physical squad strength, not background scenery.
  const pitch = (v.end - v.start) * 0.039
  const groups = s.enemies.slice().sort((a, b) => Number(!!a.raider) - Number(!!b.raider) || a.y - b.y)
  for (const e of groups) {
    const x = v.x(e.lane),
      y = v.y(e.y),
      cols = e.columns || 1
    const count = Math.max(0, strength(e) - 1)
    const size = Math.min(v.dx * 0.86, [42, 38, 47, 42][e.kind], pitch * 1.12 + 19)
    const spacing = Math.min(v.dx / cols, Math.max(20, pitch * 1.52))
    const step = Math.min(pitch, spacing * 0.81)
    const d = Math.min(spacing * 1.14, step * 1.59 + v.side * 4, 32)
    for (let j = count - 1; j >= 0; j--) {
      const row = Math.floor(j / cols),
        col = j % cols
      const phase = e.id * 0.38 + row * 0.54 + col * 0.25
      const xx = x + (col - (cols - 1) / 2) * spacing + Math.sin(phase + t * 4) * 2
      const yy = y - size * 0.39 - step * (row + 0.4) + Math.sin(phase + t * 7) * 1.6
      if (yy < v.start - 26) continue
      drawSprite(
        c,
        e.unit != null && (j + e.id) % 3 !== 0 ? 'soldier' : 'enemy',
        Math.round(xx),
        Math.round(yy),
        d,
        t + phase,
        e.unit != null && (j + e.id) % 3 !== 0 ? e.unit : e.kind,
        e.flash * 0.65,
      )
    }
    if (e.unit === 6 && e.charger && e.y > 0.63) {
      glow(c, x, y, 32, '#ff8533', 0.48)
      for (const d of [-1, 1]) rect(c, x + d * 9, y - 30, 2, 18, '#ffcf68')
    }
    if (e.raider) {
      glow(c, x, y, 48, '#ff1500', 0.85)
      for (let j = 0; j < 4; j++) {
        rect(c, x - 13 + 7 * j, y - 35 - (j % 2) * 8, 5, 30, j % 2 ? '#ffcd57' : '#ff343c')
      }
      sprite(c, 'enemy', x, y, size * 1.14, t * 1.8, e.kind, e.flash)
      c.save()
      c.translate(x, y)
      c.rotate(-v.a)
      for (const sign of [-1, 1]) {
        rect(c, sign * 18 - 3, -14, 5, 28, '#ff3538')
        rect(c, sign * 14 - 6, -16, 11, 4, '#fff093')
        rect(c, sign * 14 - 6, 13, 11, 4, '#fff093')
      }
      c.restore()
    } else
      sprite(
        c,
        e.unit != null ? 'soldier' : 'enemy',
        x,
        y,
        size * 1.12,
        t + e.id * 0.47,
        e.unit ?? e.kind,
        e.flash,
      )
    if (e.hp < e.maxHp) {
      rect(c, x - 13, y - size * 0.56, 26, 5, ink)
      rect(c, x - 12, y - size * 0.56 + 1, (24 * e.hp) / e.maxHp, 3, '#ff5b64')
    }
  }
}

function bridge(c, s, h, t, v, scroll, shotAge) {
  const { road, a, cy, dx, x, y, end, side, turn } = v
  c.save()
  c.translate(W / 2, cy)
  c.rotate(a)
  // Extend scenery behind the HUD and beyond all four corners during turns.
  const diagonal = s.phase === 'turn'
  const ww = diagonal ? 2 * Math.ceil(Math.hypot(h, W) / 2) + 120 : side > 0.5 ? h + 180 : W + 32
  const hh = diagonal ? ww : side > 0.5 ? W + 32 : h + 180
  c.save()
  c.translate(-ww / 2, -hh / 2)
  drawWorld(c, ww, hh, road, s.lanes, scroll, t, (weather(s) + (turn > 0.5 ? 1 : 0)) % 4)
  c.restore()
  light(c, s, v, t, scroll, ww, hh)
  if (s.phase === 'run') {
    const active = sheltered(s) ? [Math.round(s.player)] : covered(s)
    const left = x(active[0]) - dx / 2,
      right = left + dx * active.length
    rect(c, left, -hh / 2, right - left, hh / 2 + end, '#fff09135')
    for (const edge of [left, right - 2]) rect(c, edge, -hh / 2, 2, hh / 2 + end, '#ffffb780')
    line(c, s, v, t, smallMotion)
    if (s.elapsed < s._guardUntil || empowered(s, 'guard')) {
      rect(c, -road / 2, y(0.7) - 3, road, 6, '#86ffff')
      rect(c, -road / 2, y(0.7) + 3, road, end - y(0.7), '#29d8ff52')
    }
    if (s.chapter === 0 && s.chapterTime < 4)
      for (const dir of [-1, 1]) {
        if (s.player + dir >= 0 && s.player + dir < 3)
          arrow(c, x(s.player) + dir * (51 + Math.sin(6 * t) * 5), end, dir, 0.9)
      }
  }
  roadFX(c, s, v, t)
  army(c, s, v, t)
  ammunition(c, s, v, t)
  if (s.boss) {
    const maxSize = 140 - 28 * side
    const pos = Math.min(end - 0.86 * maxSize, y(s.boss.y)) + Math.sin(t * 4) * 6
    if (s.boss.windup > 0) {
      glow(c, 0, pos, 160, '#ff1700', 0.85)
      c.strokeStyle = '#ff533f'
      c.lineWidth = 7
      c.beginPath()
      c.arc(0, pos, maxSize * 0.57, -pi / 2, (2 * pi * s.boss.windup) / 1.8 - pi / 2)
      c.stroke()
      rect(c, -22, pos, 44, end - pos, '#ff22423d')
    }
    sprite(c, 'boss', 0, pos, maxSize, t, s.chapter % 4, s.boss.flash * 0.46)
  }
  const rank = tier(s.power)
  for (const b of s.shots) {
    const by = y(b.y)
    projectile(c, x(b.lane), by, t, rank, end - by)
  }
  if (shotAge < 0.2) for (const lane of covered(s)) muzzle(c, x(lane), end - 23, t, rank, shotAge)
  if (s.phase === 'boss') glow(c, 0, end, 56, '#ffa82c', 0.22)
  if (!s.convoy)
    for (const g of s.gates) gate(c, g, x(g.lane), y(g.y), dx, t, a, Math.abs(s.player - g.lane) < 0.4)
  formation(c, s, v, t)
  if (s.phase === 'run') warnings(c, s, v, t, smallMotion)
  c.restore()
}

export function renderer(c) {
  const effect = storm(smallMotion)
  let medal,
    medalTime = 0
  let losses = []
  let particles = [],
    shotAge = 1,
    hurt = 0,
    notice = '',
    ttl = 0,
    scroll = 0
  function burst(x, y, n, palette) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 2 * pi,
        speed = (30 + Math.random() * 115) * (smallMotion ? 0.3 : 1)
      particles.push({
        x,
        y,
        vx: Math.cos(a) * speed,
        vy: Math.sin(a) * speed - 34,
        color: palette[i % palette.length],
        r: 3 + Math.random() * 5,
        life: 0.25 + Math.random() * 0.38,
      })
    }
  }
  function tell(text, duration = 1.3) {
    notice = text
    ttl = duration
  }
  function event(s, h, top, bottom, e) {
    if (e.type === 'heartbeat') return
    if (e.type === 'shot') {
      shotAge = 0
      return
    }
    const v = view(s, h, top, bottom)
    const big = e.boss || e.type === 'win'
    const by = big ? Math.min(v.end - 0.86 * (140 - 28 * v.side), v.y(e.y)) : v.y(e.y)
    const [x, y] = v.screen(big ? Math.random() * 44 - 22 : v.x(e.lane), by)
    effect.add(e, x, y, v.screen(v.x(s.player), v.end - 24))
    const sparks = [gold, cream, '#ff922d', '#fff']
    switch (e.type) {
      case 'runway':
        tell('Möhrenrausch!', 1.35)
        break
      case 'coin':
        burst(x, y, 7, sparks)
        break
      case 'tally':
        tell(`${e.count}/20  ·  ${e.count === 20 ? 'Perfekt!' : 'Möhren'}`, 1.8)
        break
      case 'jackpot':
        burst(x, y, 24, sparks)
        tell(`${e.count} Tore! ×2`, 0.74)
        break
      case 'fork':
        tell('Weggabelung!', 0.85)
        break
      case 'branch':
        tell(names[e.route] + '!', 1.1)
        break
      case 'breakout':
        tell('Ausbruch! ×3', 1.45)
        burst(x, y, 46, sparks)
        break
      case 'clang':
      case 'unlock':
      case 'parry':
        burst(x, y, 20, sparks)
        break
      case 'kill':
        burst(x, y, 10, ['#a05cec', '#e4b7ff', '#6b409e', cream])
        for (let i = 0; i < Math.min(e.lost - 1, 8); i++) {
          const offset = (Math.random() - 0.5) * v.dx * 0.82
          const [sx, sy] = v.screen(v.x(e.lane) + offset, by - (0.04 + 0.014 * i) * (v.end - v.start))
          burst(sx, sy, 2, ['#d578f2', '#fff6bd'])
        }
        break
      case 'hit':
        burst(x, y, e.tap ? 14 : 5, sparks)
        break
      case 'alarm':
        if (e.raider && s.chapter === 0 && s.chapterTime < 20 && ttl <= 0) tell('Sprinter abfangen!', 1.15)
        break
      case 'block':
        tell('Geblockt!', 0.95)
        break
      case 'intercept':
        if (!ttl || notice === 'Sprinter abfangen!') tell('Abgefangen!', 0.65)
        break
      case 'rescue':
        tell(e.loss ? 'Notwehr! −' + compact(e.loss, s.exponent) + ' Stärke' : 'Notwehr!', 2)
        burst(x, y, 36, ['#33d8ff', cream])
        break
      case 'hurt':
        losses.push({
          x: clamp(x, 50, 334),
          y:
            clamp(y, top + 128, h - 72) -
            (losses.filter((l) => Math.abs(l.x - x) < 85 && l.age < 0.5).length % 3) * 25,
          age: 0,
          heavy: e.amount === 1,
          half: e.amount === 0.5,
        })
        hurt = smallMotion ? 0.06 : e.amount === 1 ? 0.26 : 0.14
        burst(x, y, 12, ['#ff5c51', '#ffbb81'])
        break
      case 'gate':
        burst(x, y, 28, sparks)
        tell(
          names[e.gate.type] ||
            (e.gate.type === 'wide' ? `${e.width} Spuren Feuer!` : gateText(e.gate) + ' Stärke'),
          1,
        )
        break
      case 'tier':
        tell(units[e.tier] + '!', 1.8)
        break
      case 'boss':
        tell('Boss! Schnell tippen!', 2.6)
        break
      case 'win':
        burst(x, y, 72, sparks)
        tell('Brücke erobert!', 1.45)
        break
    }
  }
  function draw(s, h, t, dt, top, bottom) {
    const v = view(s, h, top, bottom)
    c.save()
    effect.camera(c, dt)
    scroll += dt * (s.convoy ? 144 : s.phase === 'run' ? 48 : 11)
    bridge(c, s, h, t, v, scroll, shotAge)
    shotAge += dt
    effect.draw(c, h, dt)
    c.restore()
    particles = particles.filter((p) => {
      p.life -= dt
      p.x += p.vx * dt
      p.y += p.vy * dt
      p.vy += dt * 240
      const d = Math.round(p.r * Math.min(1, p.life * 5))
      if (d > 0) rect(c, p.x, p.y, d, d, p.color)
      return p.life > 0
    })
    if (hurt > 0) {
      c.save()
      c.globalAlpha = hurt
      rect(c, 0, 0, W, h, '#ff2232')
      c.restore()
    }
    if (s.hearts <= 1 && s.phase !== 'dead') {
      const a = smallMotion
        ? 0.42
        : 0.43 + 0.15 * Math.sin((2 * pi * (s.elapsed - (s._nextBeat || 0))) / (0.57 + 0.38 * s.hearts))
      for (let i = 0; i < 10; i++) {
        c.strokeStyle = `rgba(255,24,51,${a * (1 - i / 10)})`
        c.lineWidth = 3
        c.strokeRect(i * 3, top + 62 + i * 3, 384 - i * 6, h - top - 62 - i * 6)
      }
    }
    losses = losses.filter((l) => {
      l.age += dt
      c.save()
      c.globalAlpha = clamp((1 - l.age) * 3, 0, 1)
      label(
        c,
        l.heavy ? '−1 Herz' : l.half ? '−0,5 Herz' : '−0,25 Herz',
        l.x,
        l.y - 32 - l.age * 53,
        l.heavy ? 33 : 27,
        '#ff8278',
        96,
      )
      c.restore()
      return l.age < 1
    })
    hurt -= dt
    ttl -= dt
    const clock = s.chapterTime
    let hint = ''
    if (s.phase === 'run') {
      if (clock < 2.1)
        hint = s.chapter
          ? v.side > 0.5
            ? 'Hoch und runter ziehen'
            : 'Links und rechts ziehen'
          : 'Zieh auf eine Spur'
      else if (s.chapter === 0 && clock < 5.55) hint = 'Fang ein Tor mit dem Hasen!'
      else if ((clock >= 30 && clock < 32.3) || (clock >= 80 && clock < 82.3))
        hint = `Jetzt ${s.lanes} Spuren!`
      else if (s.gates.some((g) => g.type === 'wide')) hint = 'Lila Tor: breiter feuern!'
      else if (clock > BOSS_AT - 4) hint = 'Der Boss kommt!'
    }
    if (s.phase === 'boss' && ttl <= 0) hint = 'Tippen für Extraschaden'
    if (s.hearts <= 1 && ttl <= 0 && s.phase === 'run')
      hint =
        s.elapsed < s._guardUntil
          ? 'Schutz · ' + Math.ceil(s._guardUntil - s.elapsed) + ' s'
          : 'Kritisch! Tor heilt ein Herz'
    hint = prompt(s) || hint
    if (s.boss?.windup > 0) {
      ttl = 0
      hint = `Blocken! ${3 - s.boss.blocks}× tippen`
      rect(c, 44, h - bottom - 47, 296, 7, ink)
      rect(c, 46, h - bottom - 45, (292 * s.boss.windup) / 1.8, 3, '#ff503e')
    }
    if (ttl > 0 || hint) {
      const y = s.phase === 'turn' ? v.cy : h - bottom - 23
      label(c, ttl > 0 ? notice : hint, 192, y, ttl > 0 ? 35 : 25, ttl > 0 ? gold : cream)
    }
    drawHUD(c, s, t, top)
    if (medalTime > 0) {
      medalTime -= dt
      c.save()
      c.globalAlpha = clamp(medalTime * 3, 0, 1)
      rect(c, 80, top + 73, 224, 40, ink)
      rect(c, 82, top + 75, 220, 36, '#653556')
      rect(c, 82, top + 75, 220, 3, gold)
      star(c, 101, top + 94, 8, gold)
      star(c, 283, top + 94, 8, gold)
      label(c, medal, 192, top + 94, 29, gold, 160, 4)
      c.restore()
    }
  }
  return {
    draw,
    event,
    award(name) {
      medal = name
      medalTime = 2.2
    },
  }
}
