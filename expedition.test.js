import test from 'node:test'
import assert from 'node:assert/strict'
import { create, step } from './engine.js'
import { travel, encounter, arm, projectiles, LOCK_TIME } from './expedition.js'

const heal = (s) => {
  s.hearts = Math.min(3, s.hearts + 1)
}
const noDamage = () => assert.fail('unexpected damage')
const fixed = (value) => () => value

test('fork encounter opens at slot 7 and picks the left route from the rng', () => {
  for (const [roll, left] of [
    [0.4, 'fire'],
    [0.6, 'ice'],
  ]) {
    const s = create()
    s.chapterTime = 2.2 + 6 * 7
    s.enemies = [{ id: 1 }]
    const gateAt = s._gateAt
    const events = []
    assert.equal(encounter(s, events, fixed(roll)), true)
    assert.deepEqual(s.fork, { y: 0, left })
    assert.equal(s._gateAt, gateAt + 6)
    assert.deepEqual(s.enemies, [])
    assert.equal(events[0].type, 'fork')
  }
  const plain = create()
  plain.chapterTime = 2.2 + 6 * 3
  assert.equal(encounter(plain, [], fixed(0.1)), false)
  assert.equal(plain.fork, null)
})

test('fork resolves by player position: left, right and centre lock', () => {
  const cases = [
    { player: 0, left: 'fire', type: 'fire', power: 10, hearts: 2 },
    { player: 2, left: 'fire', type: 'ice', power: 5, hearts: 3 },
    { player: 0, left: 'ice', type: 'ice', power: 5, hearts: 3 },
    { player: 2, left: 'ice', type: 'fire', power: 10, hearts: 2 },
    { player: 1, left: 'fire', type: 'dead', power: 5, hearts: 1 },
  ]
  for (const c of cases) {
    const s = create()
    s.chapterTime = 10
    s.hearts = 1
    s.power = 5
    s.player = c.player
    s.fork = { y: 0.999, left: c.left }
    const events = []
    travel(s, 0.1, events, heal, noDamage)
    assert.equal(s.fork, null)
    assert.equal(s.route.type, c.type)
    assert.equal(s.power, c.power)
    assert.equal(s.hearts, c.hearts)
    assert.equal(events.at(-1).type, 'branch')
    assert.equal(events.at(-1).route, c.type)
    assert.equal(s.route.until, 10 + (c.type === 'dead' ? LOCK_TIME : 13.6))
    if (c.type === 'fire') assert.equal(s._reserve, 5)
  }
})

test('lock route escapes after holding each lock, and leaving a lock resets progress', () => {
  const s = create()
  s.power = 4
  s.hearts = 2
  s.chapterTime = 10
  s.route = { type: 'dead', until: 15.5, locks: [0, 1, 2], aim: -1, progress: 0 }
  const events = []
  s.player = 0
  travel(s, 0.2, events, heal, noDamage)
  assert.ok(Math.abs(s.route.progress - 0.2 / 0.36) < 1e-9)
  s.player = 1
  travel(s, 0.1, events, heal, noDamage)
  assert.equal(s.route.aim, 1)
  assert.ok(Math.abs(s.route.progress - 0.1 / 0.36) < 1e-9)
  assert.deepEqual(s.route.locks, [0, 1, 2])
  for (const lane of [0, 1, 2]) {
    s.player = lane
    travel(s, 0.4, events, heal, noDamage)
  }
  assert.deepEqual(
    events.map((e) => e.type),
    ['unlock', 'unlock', 'unlock', 'breakout'],
  )
  assert.equal(s.route, null)
  assert.equal(s._rushAt, s.chapterTime + 2.6)
  assert.equal(s.power, 12)
  assert.equal(s._reserve, 6)
  assert.equal(s.hearts, 3)
})

test('lock failure costs one heart when the route times out with locks remaining', () => {
  const s = create()
  s.chapterTime = 1
  s.player = 1
  s.route = { type: 'dead', until: 1, locks: [0, 1, 2], aim: -1, progress: 0 }
  s._rushAt = 0
  const events = step(s, 0.1)
  assert.equal(s._rushAt, s.chapterTime + 2.6)
  assert.ok(!s.enemies.some((e) => e.raider))
  assert.equal(s.route, null)
  assert.equal(s.hearts, 2)
  assert.equal(s.phase, 'run')
  const hurt = events.find((e) => e.type === 'hurt')
  assert.equal(hurt.amount, 1)
  assert.equal(hurt.lane, 1)
})

test('volley arms only on eligible captains after its timer, then telegraphs and fires', () => {
  const s = create()
  const enemy = { id: 5, lane: 1, y: 0.2, unit: 3, hp: 1 }
  s.chapterTime = 1
  arm(s, enemy)
  assert.equal(s.volley, null)
  s.chapterTime = 2
  s._volleyAt = 1.5
  arm(s, { ...enemy, unit: 0 })
  assert.equal(s.volley, null)
  arm(s, enemy)
  assert.deepEqual(s.volley, { lane: 1, owner: 5, y: 0.2, unit: 3, charge: 1.04 })
  assert.equal(s._volleyAt, 2 + 4.7)
  arm(s, { ...enemy, id: 6, lane: 2 })
  assert.equal(s.volley.owner, 5)
  const fire = create()
  fire.chapterTime = 2
  fire._volleyAt = 1.5
  fire.route = { type: 'fire' }
  arm(fire, enemy)
  assert.equal(fire._volleyAt, 2 + 2.35)
  s.enemies = [enemy]
  const events = []
  projectiles(s, 0.5, events, noDamage)
  projectiles(s, 0.5, events, noDamage)
  assert.deepEqual(events, [])
  projectiles(s, 0.5, events, noDamage)
  assert.deepEqual(
    events.map((e) => e.type),
    ['cannon'],
  )
})

test('volley is interrupted by killing its owner, parried by a shot, or lands damage', () => {
  const make = (unit = 3) => {
    const s = create()
    s.enemies = [{ id: 5, lane: 1, y: 0.2, unit, hp: 1 }]
    s.volley = { lane: 1, owner: 5, y: 0.2, unit, charge: 0.3 }
    return s
  }
  const killed = make()
  killed.enemies[0].hp = 0
  projectiles(killed, 0.1, [], noDamage)
  assert.equal(killed.volley, null)

  const parried = make()
  parried.volley.charge = 0
  parried.shots = [
    { lane: 1, y: 0.25 },
    { lane: 0, y: 0.25 },
  ]
  const events = []
  projectiles(parried, 0.1, events, noDamage)
  assert.equal(parried.volley, null)
  assert.deepEqual(parried.shots, [{ lane: 0, y: 0.25 }])
  assert.equal(events[0].type, 'parry')

  for (const [unit, amount] of [
    [3, 0.25],
    [7, 0.5],
  ]) {
    const hit = make(unit)
    Object.assign(hit.volley, { charge: 0, y: 0.99 })
    const dealt = []
    projectiles(hit, 0.1, [], (_s, lane, a) => dealt.push([lane, a]))
    assert.deepEqual(dealt, [[1, amount]])
    assert.equal(hit.volley, null)
  }
  const guarded = make()
  Object.assign(guarded.volley, { charge: 0, y: 0.99 })
  guarded.chapterTime = 2
  guarded.buff = { type: 'guard', until: 10 }
  projectiles(guarded, 0.1, [], noDamage)
  assert.equal(guarded.volley, null)
})
