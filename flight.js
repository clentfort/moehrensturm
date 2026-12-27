// A short salvage flight after the first successful gold trail on each bridge.
// Flight time counts towards the safety net, but the road's clocks are frozen.
export const FLIGHT_TIME = 14
export function takeOff(s, count) {
  const flip = s.chapter % 2
  s.flight = {
    age: 0,
    lane: 1,
    target: 1,
    hold: false,
    shield: 1,
    boxes: 0,
    down: 0,
    fireAt: 0,
    shots: [],
    sparks: [],
    count,
    cargo: [0, 1, 1, 2, 2, 0].map((lane, i) => ({
      kind: i % 2 ? 'mine' : 'crate',
      lane: flip ? 2 - lane : lane,
      x: 425 + i * 218,
    })),
  }
}
export function fly(s, dt, real, events) {
  const f = s.flight
  f.age += dt
  f.shield = Math.min(1, f.shield + dt * 0.22)
  f.lane += Math.max(-real * 6, Math.min(real * 6, f.target - f.lane))
  if (!f.hold && f.age >= f.fireAt && f.age < 12.5) {
    f.shots.push({ lane: f.lane, x: 82 })
    f.fireAt = f.age + 0.29
    events.push({ type: 'shot' })
  }
  for (const spark of f.sparks) spark.age += dt
  f.sparks = f.sparks.filter((a) => a.age < 0.55)
  for (const b of f.shots) b.x += dt * 370
  for (const item of f.cargo) {
    item.x -= dt * 120
    if (item.x > 405) continue
    const mine = item.kind === 'mine'
    const hit = f.shots.find((b) => Math.abs(b.x - item.x) < 26 && Math.abs(item.lane - b.lane) < 0.23)
    const grab = item.x >= 46 && item.x <= 99 && Math.abs(f.lane - item.lane) < 0.35
    if (!grab && !hit) continue
    item.done = true
    if (hit) hit.x = 500
    let sound = 'clang',
      label = 'Zerplatzt!'
    if (mine && hit) {
      sound = 'kill'
      label = 'BUMM!'
      f.down++
    } else if (grab && !mine && f.hold) {
      f.boxes++
      label = '+1 Kiste'
      sound = 'coin'
    } else if (grab && mine) {
      if (f.shield >= 1) {
        label = 'Schild!'
        f.shield = 0
      } else if (f.boxes) {
        f.boxes--
        label = '−1 Kiste'
      } else label = 'Treffer!'
    }
    f.sparks.push({ x: item.x, lane: item.lane, age: 0, label, sound })
    events.push({ type: sound })
  }
  f.cargo = f.cargo.filter((a) => !a.done && a.x > -32)
  f.shots = f.shots.filter((a) => a.x < 304)
  if (f.age >= FLIGHT_TIME - 1e-8) {
    const boxes = f.boxes
    s.hearts = Math.min(3, s.hearts + 0.5 * boxes)
    if (boxes === 3) {
      s.power *= 2
      s._reserve = Math.ceil(s.power / 2)
    }
    s.kills += f.down
    s.flight = null
    events.push({ type: 'landing', boxes, lane: s.player, y: 1 })
  }
}
