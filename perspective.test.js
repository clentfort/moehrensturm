import { test } from 'node:test'
import assert from 'node:assert/strict'
import { view, aimedLane } from './camera.js'
import { step, create, steer, BOSS_AT } from './engine.js'
import { takeOff } from './flight.js'
import { cue } from './dialogue.js'
import { episodes } from './episodes.js'

const dt = 1 / 60
test('lane picking round-trips at all depths and quarter turns in both camera modes', () => {
  for (const height of [590, 831, 939])
    for (const chapter of [0, 1, 2, 3])
      for (const lanes of [3, 5, 7])
        for (const flat of [true, false]) {
          const s = { ...create(), chapter, lanes, flat }
          const v = view(s, height, 33, 12)
          for (const depth of [0, 0.15, 0.5, 0.75, 1])
            for (let i = 0; i < lanes; i++) {
              const [x, y] = v.screen(v.x(i, depth), v.y(depth))
              assert.equal(aimedLane(s, height, 33, 12, x, y), i)
            }
        }
})
test('slow motion buys more time to react, but not slower steering or delayed rescue', () => {
  for (const speed of [0.55, 0.75, 1]) {
    const s = create()
    steer(s, 2)
    for (let i = 0; i < 6; i++) step(s, dt, speed)
    assert.equal(s.player, 2)
    assert.ok(Math.abs(s.chapterTime - 0.1 * speed) < 1e-8)
    assert.ok(Math.abs(s.elapsed - 0.1) < 1e-8)
    s.elapsed = 180 - dt
    s.hearts = 0.25
    s.enemies = [{ id: 1, hp: 3, maxHp: 3, lane: 0, y: 0.999, kind: 0, flash: 0 }]
    const events = step(s, dt, speed)
    assert.ok(events.some((e) => e.type === 'rescue'))
    assert.equal(s.phase, 'run')
  }
})
test('alternating fire and catch salvages a full load, doubles power and preserves the road clock', () => {
  const s = create()
  s.hearts = 1
  s.power = 7
  s.chapterTime = 23.5
  takeOff(s, 8)
  for (let i = 0; i < 1120; i++) {
    const f = s.flight
    const item = f.cargo[0]
    steer(s, item?.lane ?? 1)
    f.hold = item?.kind === 'crate'
    const events = step(s, dt, 0.75)
    if (!s.flight) assert.equal(events[0].boxes, 3)
  }
  assert.equal(s.flight, null)
  assert.equal(s.power, 14)
  assert.equal(s.hearts, 2.5)
  assert.equal(s.chapterTime, 23.5)
  assert.ok(s.elapsed > 18)
})
test('shooting breaks a crate; a mine consumes a shield which recharges', () => {
  const s = create()
  takeOff(s, 5)
  const f = s.flight
  f.cargo = [{ kind: 'crate', x: 110, lane: 1 }]
  step(s, dt)
  assert.equal(f.boxes, 0)
  assert.equal(f.cargo.length, 0)
  f.hold = true
  f.cargo = [{ kind: 'mine', x: 95, lane: 1 }]
  step(s, dt)
  assert.equal(f.shield, 0)
  for (let i = 0; i < 300; i++) step(s, dt)
  assert.equal(f.shield, 1)
})
test('the first gold trail earns a flight at five pickups, never just for waiting', () => {
  for (const count of [0, 4, 5, 20]) {
    const s = create()
    s.chapterTime = 23.47
    s.convoy = { collected: count, index: 19 }
    s.gates = [{ lane: 2, type: 'ring', y: 0.999 }]
    const e = step(s, dt).find((e) => e.type === 'tally')
    assert.equal(!!s.flight, count >= 5)
    assert.equal(cue(s, e), count >= 5 ? 'flight' : undefined)
    if (s.flight) {
      const copy = JSON.parse(JSON.stringify(s))
      for (let i = 0; i < 700; i++) {
        step(s, dt)
        step(copy, dt)
      }
      assert.deepEqual(s, copy)
    }
  }
})
test('all recurring boss scenes have dialogue and do not depend on the absolute chapter', () => {
  for (let chapter = 0; chapter < 8; chapter++) {
    const s = create()
    s.chapter = chapter
    s.chapterTime = BOSS_AT - dt
    for (const e of step(s, dt)) if (e.type === 'boss') assert.ok(episodes[cue(s, e)].length >= 2)
    assert.ok(episodes[cue(s, { type: 'win' })].length >= 2)
  }
})
