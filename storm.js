// Light pools are stamped, not blurred per frame, even in a full barrage.
const pools = new Map()
export function glow(c, x, y, r, color, alpha) {
  if (alpha <= 0) return
  if (!pools.has(color)) {
    const tile = document.createElement('canvas')
    tile.width = tile.height = 96
    const g = tile.getContext('2d'),
      grad = g.createRadialGradient(48, 48, 0, 48, 48, 48)
    grad.addColorStop(0, color)
    grad.addColorStop(0.4, color + '80')
    grad.addColorStop(1, color + '00')
    g.fillStyle = grad
    g.fillRect(0, 0, 96, 96)
    pools.set(color, tile)
  }
  c.save()
  c.globalAlpha *= alpha
  c.globalCompositeOperation = 'lighter'
  c.drawImage(pools.get(color), x - r, y - r, 2 * r, 2 * r)
  c.restore()
}

// A complete dusk/night/dawn passes roughly every 36 seconds. Lamps follow
// the moving rails in bridge coordinates, including after a quarter turn.
export function light(c, s, v, t, scroll, w, h) {
  const night = s.boss ? 0.92 : 0.5 - 0.5 * Math.cos((s.chapterTime * Math.PI) / 18)
  c.save()
  c.fillStyle = `rgba(18,13,65,${night * 0.72 + 0.04})`
  c.fillRect(-w / 2, -h / 2, w, h)
  const flame = night ** 0.6
  c.globalAlpha = flame
  for (const sign of [-1, 1]) {
    const x = sign * (v.road / 2 + 9)
    for (let y = Math.round(scroll % 168) - v.end - 336; y < v.end + 250; y += 168) {
      const flicker = Math.sin((y - scroll) * 0.16 + t * 16)
      glow(c, x, y, 83 + 6 * flicker, '#ff6817', 0.5)
      glow(c, x, y, 29, '#ffc434', 0.7)
      c.fillStyle = '#271930'
      c.fillRect(x - 5, y + 3, 10, 7)
      c.fillRect(x - 7, y + 3, 14, 3)
      c.fillStyle = '#ff7522'
      c.fillRect(x - 5, y - 6, 10, 10)
      c.fillRect(x - 3 + flicker * 2, y - 13, 6, 9)
      c.fillStyle = '#fff387'
      c.fillRect(x - 3, y - 4, 6, 8)
      c.fillRect(x, y - 8, 3, 7)
      c.fillRect(x + 5 * flicker, y - 22 + 5 * flicker, 2, 3)
    }
  }
  for (let i = 0; i < 25; i++) {
    const p = (t * 0.28 + i * 0.33) % 1,
      x = Math.sin(i * 37 + Math.sin(t + i) * 0.15) * v.road * 0.74
    const y = v.end - ((i * 73 + t * 22) % (v.end - v.start + 110)) + 50
    c.globalAlpha = flame * Math.sin(p * Math.PI)
    c.fillStyle = '#fff998'
    c.fillRect(x, y, 3, 3)
    glow(c, x, y, 10, '#ffc141', 0.7)
  }
  c.restore()
  glow(c, v.x(s.player), v.end, 106, '#ffb03f', 0.08 + night * 0.3)
  if (s.boss) glow(c, 0, v.y(s.boss.y), 160, '#f037a3', 0.52)
}

function strike(c, e, p) {
  const { x, y, from } = e
  const dx = x - from[0],
    dy = y - from[1],
    len = Math.hypot(dx, dy)
  c.save()
  c.translate(...from)
  c.rotate(Math.atan2(dy, dx))
  c.beginPath()
  c.moveTo(0, 0)
  const n = Math.max(4, Math.round(len / 17))
  for (let j = 1; j < n; j++) {
    const a = 47 * j + e.seed + Math.floor(p * 4) * 14,
      offset = Math.sin(a * 1.56) * 12 + Math.cos(a) * 6
    const u = (j * len) / n
    c.lineTo(u, offset)
    if (j % 5 === 3) {
      c.lineTo(u + 14, offset * 2)
      c.lineTo(u + 11, offset * 1.5)
      c.lineTo(u + 35, offset * 3)
      c.moveTo(u, offset)
    }
  }
  c.lineTo(len, 0)
  c.lineJoin = 'bevel'
  for (const [w, color] of [
    [15, '#6544ff55'],
    [7, '#31caff9b'],
    [2.5, '#eeffff'],
  ]) {
    c.lineWidth = w
    c.strokeStyle = color
    c.stroke()
  }
  c.restore()
}

export function storm(reduced) {
  const effects = []
  let energy = 0,
    shade = 0,
    wait = 0
  function add(e, x, y, from) {
    const blast = e.type === 'win' || e.type === 'tier' || e.type === 'boss'
    const power = e.type === 'gate' || e.type === 'hurt'
    const bolt = e.bolt || e.tap
    if (blast || power) {
      energy = blast ? 10 : 6
      shade = blast ? 0.48 : 0.29
    } else if (wait <= 0 && (e.tap || (e.type === 'kill' && !e.splash))) {
      energy = Math.max(energy, e.tap ? 3.5 : 2.1)
      wait = 0.22
    }
    if (!blast && !power && !bolt && e.type !== 'kill' && e.type !== 'hit') return
    const color = bolt
      ? '#70eaff'
      : e.type === 'hurt'
        ? '#ff5256'
        : blast
          ? '#ffe976'
          : e.type === 'kill'
            ? '#ff9941'
            : '#fff4ba'
    const radius = blast ? 125 : power ? 80 : bolt ? 55 : e.type === 'kill' ? 39 : 23
    const duration = blast ? 0.65 : power ? 0.44 : bolt ? 0.33 : 0.24
    effects.push({ x, y, from, bolt, radius, color, duration, age: 0, seed: Math.random() * 100 })
    if (effects.length > 50) effects.shift()
  }
  function camera(c, dt) {
    wait -= dt
    energy *= Math.exp(-dt * 13)
    shade *= Math.exp(-dt * 5)
    if (reduced || energy < 0.18) return
    c.translate((Math.random() * 2 - 1) * energy, (Math.random() * 2 - 1) * energy)
  }
  function draw(c, h, dt) {
    c.save()
    if (!reduced && shade > 0.01) {
      c.fillStyle = `rgba(18,12,56,${shade})`
      c.fillRect(0, 0, 384, h)
    }
    for (let i = effects.length - 1; i >= 0; i--) {
      const e = effects[i],
        p = e.age / e.duration
      if (p >= 1) {
        effects.splice(i, 1)
        continue
      }
      e.age += dt
      c.globalAlpha = (1 - p) * (reduced ? 0.35 : 1)
      const { x, y, radius: r, color } = e
      if (e.bolt) strike(c, e, reduced ? 0 : p)
      glow(c, x, y, r * 1.45, color, 0.76)
      c.strokeStyle = color
      c.lineWidth = 1 + 3 * (1 - p)
      c.beginPath()
      c.arc(x, y, r * Math.sqrt(p + 0.02), 0, Math.PI * 2)
      c.stroke()
      c.save()
      c.fillStyle = '#fffddc'
      c.translate(x, y)
      c.rotate(e.seed)
      for (let j = 0; j < 7; j++) {
        c.rotate((Math.PI * 2) / 7)
        c.fillRect(r * p * 0.78, -1.5, (1 - p) * r * (j % 2 ? 0.54 : 0.3), 3)
      }
      c.restore()
    }
    c.restore()
  }
  return { add, camera, draw }
}
