// Special encounters occupy slots in the normal gate schedule. All timers,
// including shots in flight, live in the save, never in the rendering layer.
export const TRACK_TIME = 2.45
export const FORK_TIME = 4
export const LOCK_TIME = 5.5
export const talents = ['frost', 'guard', 'salvo']
export const names = {
  ice: 'Eisfurt',
  fire: 'Glutpass',
  dead: 'Sackgasse',
  frost: 'Eiszeit',
  guard: 'Schutzschild',
  salvo: 'Schnellfeuer',
}
export const empowered = (s, type) => s.buff?.type === type && s.buff.until > s.chapterTime
export const sheltered = (s) => s.convoy || s.fork || s.route?.type === 'dead'
export const weather = (s) =>
  s.route?.type === 'ice' ? 2 : s.route?.type === 'fire' ? 1 : s.route?.type === 'dead' ? 3 : s.chapter % 4

function emptyDeck(s) {
  s.enemies = []
  s.shots = []
  s.volley = null
  s.gates = []
}
function startRun(s, events, random) {
  emptyDeck(s)
  const mirror = random(s) < 0.5
  const span = s.lanes - 1
  const held = s.lanes === 3 ? 4 : s.lanes === 5 ? 3 : 2
  const phase = Math.floor(random(s) * span)
  s.convoy = { collected: 0, index: 0 }
  // Snake around the full deck. Neighbours are never more than a lane apart.
  for (let i = 0; i < 20; i++) {
    const pos = (Math.floor(i / held) + phase) % (2 * span)
    const lane = Math.min(pos, 2 * span - pos)
    s.gates.push({
      lane: mirror ? span - lane : lane,
      y: (-i * 0.36) / TRACK_TIME,
      type: 'ring',
      value: 1,
      id: i,
    })
  }
  events.push({ type: 'runway', lane: s.player, y: 1 })
}

// Called only between ordinary gate rows, not when a row is moving.
export function encounter(s, events, random) {
  const slot = Math.round((s.chapterTime - 2.2) / 6)
  const remix = s.chapter % 2
  if ([2, 10, remix ? 20 : 19].includes(slot)) {
    startRun(s, events, random)
    s._gateAt += 12
    return true
  }
  if (slot === 7 || slot === (remix ? 16 : 15)) {
    emptyDeck(s)
    s.fork = { y: 0, left: random(s) < 0.5 ? 'fire' : 'ice' }
    s._gateAt += 6
    events.push({ type: 'fork', lane: s.player, y: 1 })
    return true
  }
  return false
}

export function addChoices(s, random) {
  const hard = s.route?.type === 'fire'
  const free = Array.from({ length: s.lanes }, (_, i) => i).filter(
    (i) => Math.round(s.player) !== i && !s.gates.some((g) => g.lane === i),
  )
  const extra = hard || s.route?.type === 'ice' || s._gateNumber % 3 !== 1
  if (!extra || !free.length) return
  if (hard) s.gates.find((g) => g.type === 'mul').value += 2
  const pick = () => free.splice(Math.floor(random(s) * free.length), 1)[0]
  const type = s.route?.type === 'ice' ? 'guard' : talents[Math.floor(random(s) * 3)]
  s.gates.push({ lane: pick(), y: 0, type, value: 1 })
  if (free.length > 0 && s.lanes >= 5 && (hard || random(s) < 0.55)) {
    s.gates.push({ lane: pick(), y: 0, type: type === 'salvo' ? 'frost' : 'salvo', value: 1 })
  }
}

export function takeTalent(s, type) {
  s.buff = { type, until: s.chapterTime + 9 }
  // None of the utility gates is an economic dead end.
  s.power = Math.ceil(s.power * 1.5)
  if (type === 'guard') s.hearts = 3
}

function runTrack(s, dt, events, heal) {
  const run = s.convoy
  for (const g of s.gates) g.y += dt / TRACK_TIME
  const first = s.gates[0]
  if (first.y < 1 - 1e-8) return
  s.gates.shift()
  run.index++
  if (run.armed && Math.abs(s.player - first.lane) < 0.53) {
    run.collected++
    s.power += 1
    const bonus = run.collected % 5 === 0
    if (bonus) {
      s.power *= 2
      heal(s)
    }
    s._reserve = Math.ceil(s.power / 2)
    events.push({ type: bonus ? 'jackpot' : 'coin', lane: first.lane, y: 1, count: run.collected })
  }
  if (!s.gates.length) {
    events.push({ type: 'tally', count: run.collected, lane: s.player, y: 1 })
    s.convoy = null
    s._rushAt = s.chapterTime + 2.6
  }
}

function chooseRoute(s, events, heal) {
  const center = (s.lanes - 1) / 2
  const left = s.fork.left
  const type =
    Math.round(s.player) === center ? 'dead' : s.player < center ? left : left === 'ice' ? 'fire' : 'ice'
  const duration = type === 'dead' ? LOCK_TIME : 13.6
  const last = s.lanes - 1
  s.route = { type, until: s.chapterTime + duration, locks: [0, center, last], aim: -1, progress: 0 }
  s.fork = null
  if (type === 'dead') {
    s._gateAt += 6
  } else {
    heal(s)
    if (type === 'ice') s.hearts = 3
    else {
      s.power *= 2
      s._reserve = Math.ceil(s.power / 2)
    }
  }
  s._rushAt = s.chapterTime + 3
  events.push({ type: 'branch', route: type, lane: s.player, y: 1 })
}

export function travel(s, dt, events, heal, damage) {
  if (s.route && s.chapterTime >= s.route.until) {
    if (s.route.type === 'dead') {
      if (s.route.locks.length) damage(s, s.player, 1, events)
      s._rushAt = s.chapterTime + 2.6
    }
    s.route = null
  }
  if (s.convoy) runTrack(s, dt, events, heal)
  else if (s.fork) {
    s.fork.y += dt / FORK_TIME
    if (s.fork.y >= 1 - 1e-8) chooseRoute(s, events, heal)
  } else if (s.route?.type === 'dead') {
    const locks = s.route.locks
    const i = locks.findIndex((lane) => Math.abs(s.player - lane) < 0.36)
    const aim = locks[i] ?? -1
    if (aim !== s.route.aim) {
      s.route.progress = 0
      s.route.aim = aim
    }
    if (aim < 0) return
    s.route.progress += dt / 0.36
    if (s.route.progress >= 1) {
      const lane = locks.splice(i, 1)[0]
      events.push({ type: 'unlock', lane, y: 0.52 })
      if (!locks.length) {
        heal(s)
        s.power *= 3
        s._reserve = Math.ceil(s.power / 2)
        events.push({ type: 'breakout', lane, y: 0.52 })
        s._rushAt = s.chapterTime + 2.6
        s.route = null
      }
    }
  }
}

// Captains have regional regiments and actual weapons. A volley is telegraphed
// before it leaves the weapon; killing its owner interrupts the cast.
const bands = [
  [0, 1, 2, 4, 0, 6],
  [4, 6, 1, 7, 2, 4],
  [5, 2, 3, 7, 5, 0],
  [3, 1, 7, 6, 3, 5],
]
export function regiment(s, lane, kind) {
  const band = bands[weather(s)]
  const unit = band[(s._spawns + lane + Math.floor(s.chapterTime / 12)) % band.length]
  if (kind === 3) return 3
  if (kind === 2) return (s._spawns + lane) % 2 === 0 ? 2 : 7
  return unit
}
export function arm(s, enemy) {
  if (s.chapterTime < (s._volleyAt ?? 9) || ![1, 3, 4, 5, 7].includes(enemy.unit) || s.volley) return
  s.volley = { lane: enemy.lane, owner: enemy.id, y: enemy.y, unit: enemy.unit, charge: 1.04 }
  s._volleyAt = s.chapterTime + (s.route?.type === 'fire' ? 2.35 : 4.7)
}
export function projectiles(s, dt, events, damage) {
  const v = s.volley
  if (!v) return
  if (v.charge > 0) {
    const shooter = s.enemies.find((e) => e.id === v.owner && e.hp > 0)
    if (!shooter) {
      s.volley = null
      return
    }
    v.y = shooter.y
    v.charge -= dt
    if (v.charge <= 0) events.push({ type: 'cannon', lane: v.lane, y: v.y })
    return
  }
  v.y += dt * (v.unit === 5 ? 0.58 : 0.47)
  const i = s.shots.findIndex((b) => b.lane === v.lane && Math.abs(b.y - v.y) <= 0.062)
  if (i >= 0) {
    s.shots.splice(i, 1)
    s.volley = null
    events.push({ type: 'parry', lane: v.lane, y: v.y })
    return
  }
  if (v.y >= 1) {
    s.volley = null
    if (s.elapsed >= (s._guardUntil ?? 0) && !empowered(s, 'guard'))
      damage(s, v.lane, v.unit === 7 ? 0.5 : 0.25, events)
  }
}
