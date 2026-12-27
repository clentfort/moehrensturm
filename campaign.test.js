import { test } from 'node:test'
import assert from 'node:assert/strict'
import { create, steer, step, BOSS_AT } from './engine.js'
import { record } from './journal.js'

const dt = 1 / 60
function play(s, frames, before = () => {}) {
  const events = []
  for (let i = 0; i < frames; i++) {
    before(s)
    events.push(...step(s, dt))
  }
  return events
}

function startRun() {
  const s = create()
  s.elapsed = 180
  play(s, 14.2 * 60)
  assert.equal(s.gates.length, 20)
  assert.ok(s.gates.every((g) => g.type === 'ring' && g.value === 1))
  return s
}

test('a perfect run pays twenty additions and four doubles, and unlocks the medal', () => {
  const s = startRun(),
    book = {}
  const initial = s.power
  const all = play(s, 10 * 60, (s) => {
    if (s.convoy) steer(s, s.gates[0].lane)
  })
  assert.equal(all.filter((e) => e.type === 'coin').length, 16)
  assert.equal(all.filter((e) => e.type === 'jackpot').length, 4)
  assert.equal(all.find((e) => e.type === 'tally').count, 20)
  assert.equal(s.power, initial * 16 + 150)
  assert.equal(s.convoy, null)
  const badges = all.map((e) => record(book, s, e)).filter(Boolean)
  assert.deepEqual(badges, ['Goldrausch'])
  assert.equal(book.perfect, true)
  assert.equal(record(book, s, { type: 'tally', count: 20 }), undefined)
})

test('a saved snake resumes identically, including future rewards and the next route', () => {
  const s = startRun()
  const follow = (x) => {
    if (x.convoy) steer(x, x.gates[0].lane)
  }
  play(s, 5 * 60, follow)
  assert.ok(s.convoy.collected > 0)
  const copy = JSON.parse(JSON.stringify(s))
  assert.deepEqual(play(s, 34 * 60, follow), play(copy, 34 * 60, follow))
  assert.deepEqual(s, copy)
})

test('parked player cannot harvest a train of +1s', () => {
  const s = startRun()
  const before = s.power
  const events = play(s, 10 * 60)
  assert.equal(events.find((e) => e.type === 'tally').count, 0)
  assert.equal(s.power, before)
})

test('utility gates apply timed powers and an immediate boost', () => {
  for (const type of ['guard', 'frost', 'salvo']) {
    const s = create()
    s.hearts = 1
    s.power = 10
    s.gates = [{ lane: 1, type, value: 1, y: 0.999 }]
    step(s, dt)
    assert.equal(s.buff.type, type)
    assert.equal(s.buff.until, s.chapterTime + 9)
    assert.equal(s.power, 15)
    assert.equal(s.hearts, type === 'guard' ? 3 : 2)
  }
})

test('old saves with unarmed enemies and ordinary gates can keep playing', () => {
  const s = create()
  s.elapsed = 190
  s.enemies = [{ kind: 1, id: 82, lane: 1, hp: 1, maxHp: 1, y: 0.77, flash: 0 }]
  s.gates = [{ type: 'add', lane: 1, y: 0.999, value: 5 }]
  play(s, 60)
  assert.equal(s.power, 6)
  assert.ok(s.kills > 0)
  assert.ok(s.enemies.some((e) => Number.isInteger(e.unit)))
})

test('a wounded beginner can learn the first boss block before protection kicks in', () => {
  const s = create()
  s.elapsed = s.chapterTime = BOSS_AT - dt
  s.hearts = 0.25
  step(s, dt)
  assert.equal(s.phase, 'boss')
  assert.equal(s.hearts, 3)
  play(s, 10 * 60)
  assert.equal(s.hearts, 1)
  assert.equal(s.phase, 'boss')
  assert.ok(s.elapsed < 180)
})
