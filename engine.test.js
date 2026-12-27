import test from 'node:test';
import assert from 'node:assert/strict';
import { BOSS_AT, TIERS, covered, create, steer, step, tap, tier } from './engine.js';

const dt = 1 / 60;
const advance = (s, n) => {
  const events = [];
  for (let i = 0; i < n; i++) events.push(...step(s, dt));
  return events;
};
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, `${a} should be ${b}`);
const choose = (s, type) => steer(s, (s.gates.find((g) => g.type === type) ?? s.gates[0]).lane);

function until(s, predicate, limit) {
  for (let i = 0; i < 60 * limit && !predicate(s); i++) step(s, dt);
  assert.ok(predicate(s), 'state did not reach expected condition');
}

test('new state, tier boundaries, and deterministic serialized continuation', () => {
  const s = create();
  assert.deepEqual([s.elapsed, s.chapter, s.chapterTime, s.phase, s.lanes, s.width, s.player,
    s.target, s.power, s.hearts, s.kills, s.boss], [0, 0, 0, 'run', 3, 1, 1, 1, 1, 3, 0, null]);
  assert.deepEqual(covered(s), [1]);
  assert.deepEqual(TIERS, [1, 10, 100, 1_000, 10_000, 100_000]);
  TIERS.forEach((value, i) => {
    assert.equal(tier(value), i);
    if (i) assert.equal(tier(value - 1), i - 1);
  });
  assert.equal(tier(1e250), 5);
  advance(s, 180);
  const copy = JSON.parse(JSON.stringify(s));
  assert.deepEqual(copy, s);
  steer(s, -50);
  steer(copy, -50);
  assert.equal(s.target, 0);
  assert.deepEqual(advance(s, 120), advance(copy, 120));
  assert.deepEqual(copy, s);
  steer(s, 50);
  assert.equal(s.target, 2);
});

test('gate choice waits for the real player center, not width or steering target', () => {
  const s = create();
  advance(s, 2.2 * 60);
  assert.deepEqual(s.gates.map((gate) => gate.lane), [0, 2]);
  s.width = 3;
  advance(s, 215);
  assert.deepEqual(covered(s), [0, 1, 2]);
  steer(s, 0);
  const events = step(s, dt);
  assert.notEqual(s.player, s.target);
  assert.ok(!events.some((e) => e.type === 'gate'));
  assert.equal(s.power, 1);
  assert.deepEqual(s.gates, []);
});

test('parked player gets no automatic gate; early arrival at an existing gate works', () => {
  const s = create();
  steer(s, 0);
  advance(s, 2.2 * 60);
  assert.equal(s.player, 0);
  assert.ok(s.gates.every((g) => g.lane !== s.player));
  advance(s, 216);
  assert.equal(s.power, 1);
  s.power = 2;
  advance(s, 144);
  const gate = s.gates.find((g) => g.type === 'add');
  assert.ok(gate);
  steer(s, gate.lane);
  const events = advance(s, 216);
  assert.deepEqual(events.filter((e) => e.type === 'gate'), [
    { type: 'gate', lane: gate.lane, y: 1, gate, power: 2 + gate.value, width: 1 },
  ]);
  assert.ok(events.some((e) => e.type === 'tier' && e.tier === 1));
  assert.equal(s.power, 2 + gate.value);
  assert.deepEqual(s.gates, []);
});

test('bridge expands at 30s and 80s, offers repeat width choices, and edges remain reachable', () => {
  const s = create();
  s.elapsed = 180;
  advance(s, 30 * 60);
  assert.equal(s.lanes, 5);
  assert.equal(s.width, 1);
  until(s, (x) => x.gates.some((g) => g.type === 'wide'), 4);
  near(s.chapterTime, 32.4);
  assert.deepEqual(s.gates.map((g) => g.lane).sort((a, b) => a - b), [0, 4]);
  advance(s, 216); // deliberately miss the first one
  assert.equal(s.width, 1);
  advance(s, 144);
  choose(s, 'wide');
  near(s.chapterTime, 38.4);
  advance(s, 216);
  assert.equal(s.width, 3);
  assert.equal(s.player, s.target);
  assert.deepEqual(covered(s), s.player === 0 ? [0, 1, 2] : [2, 3, 4]);
  until(s, (x) => x.lanes === 7, 40);
  near(s.chapterTime, 80);
  until(s, (x) => x.gates.some((g) => g.type === 'wide'), 4);
  choose(s, 'wide');
  const edge = s.target;
  assert.ok(edge === 0 || edge === 6);
  advance(s, 216);
  near(s.chapterTime, 86);
  assert.equal(s.player, edge);
  assert.equal(s.width, 5);
  assert.deepEqual(covered(s), edge === 0 ? [0, 1, 2, 3, 4] : [2, 3, 4, 5, 6]);
});

test('shots prioritize the nearest threat and rows can be hit with splash', () => {
  const s = create();
  s.enemies = [
    { id: 20, lane: 1, y: 0.74, kind: 0, hp: 1, maxHp: 1, flash: 0 },
    { id: 21, lane: 1, y: 0.8, kind: 2, hp: 3, maxHp: 3, flash: 0 },
  ];
  s.shots = [{ lane: 1, y: 0.81 }];
  assert.ok(step(s, dt).some((e) => e.type === 'hit' && e.id === 21));
  assert.deepEqual(s.enemies.map((e) => e.hp), [1, 2]);
  const firstWave = advance(create(), 300);
  assert.ok(firstWave.some((e) => e.type === 'kill' && e.splash));
  assert.ok(firstWave.filter((e) => e.type === 'kill').every((e) => e.y >= 0.35));
});

test('idle can lose before three cumulative minutes, but restarts eventually become safe', () => {
  let s = create();
  const deaths = [];
  let maxEnemies = 0;
  for (let i = 0; i < 60 * 420; i++) {
    const events = step(s, dt);
    maxEnemies = Math.max(maxEnemies, s.enemies.length);
    if (s.elapsed >= 180) {
      assert.ok(s.hearts > 0);
      assert.ok(!events.some((e) => e.type === 'dead'));
    }
    if (s.phase !== 'dead') continue;
    assert.equal(s.hearts, 0);
    assert.ok(events.some((e) => e.type === 'dead'));
    deaths.push(s.elapsed);
    const ended = s.elapsed;
    assert.deepEqual(step(s, dt), []);
    assert.equal(s.elapsed, ended);
    s = create(19231 + deaths.length);
    s.elapsed = ended;
  }
  assert.ok(deaths.length > 0 && deaths.length < 15);
  assert.ok(deaths[0] > 12 && deaths.at(-1) < 180);
  assert.ok(maxEnemies >= 15, 'later rows should fill the bridge');
  assert.ok(s.chapter >= 1);
  assert.equal(s.power, 1);
  assert.ok(s.hearts > 0);
});

test('defending threatened lanes and collecting gates can sustain multiple chapters', () => {
  for (const seed of [3, 19231, 1234567]) {
    const s = create(seed);
    let peakWidth = 1;
    let tiers = 0;
    for (let i = 0; i < 60 * 350; i++) {
      if (i%24===0) {
        if (s.boss) tap(s);
        else if(s.gates.length && s.gates[0].y>.78) choose(s, 'wide');
        else {
          const front=s.enemies.slice().sort((a,b)=>b.y-a.y)[0];
          if(front?.y>.58) steer(s,front.lane);
        }
      }
      const events = step(s, dt);
      peakWidth = Math.max(peakWidth, s.width);
      tiers += events.filter((e) => e.type === 'tier').length;
      assert.notEqual(s.phase, 'dead');
    }
    assert.equal(tiers, 5);
    assert.ok(s.chapter >= 2 && s.power > 1e9 && s.kills > 900);
    assert.equal(peakWidth, 5);
  }
});

test('boss has a timed floor, strong shots and taps help, and turn resets formation only', () => {
  function fight(power, tapping) {
    const s = create();
    s.elapsed = 180;
    s.power = power;
    const events = advance(s, BOSS_AT * 60);
    near(s.chapterTime, BOSS_AT);
    assert.deepEqual(events.filter((e) => e.type === 'boss').map((e) => e.lane), [0]);
    assert.equal(s.phase, 'boss');
    assert.deepEqual(covered(s), [0]);
    assert.deepEqual([s.player, s.target, s.enemies.length, s.gates.length], [0, 0, 0, 0]);
    assert.ok(s.boss.hp > 0 && s.boss.hp === s.boss.maxHp);
    s.hearts = 3;
    const keptPower = s.power;
    let won = false;
    for (let i = 0; i < 24 * 60 && s.phase === 'boss'; i++) {
      if (tapping && tap(s)) assert.equal(tap(s), false);
      const events = step(s, dt);
      if (events.some((e) => e.type === 'win')) {
        assert.equal(events.at(-1).type, 'turn');
        won = true;
      }
    }
    assert.ok(won && s.phase === 'turn');
    const duration = s.chapterTime - BOSS_AT;
    assert.ok(duration >= 10 && duration <= 24);
    assert.equal(tap(s), false);
    assert.equal(s.turnTime, 0);
    advance(s, 89);
    assert.equal(s.phase, 'turn');
    advance(s, 1);
    assert.equal(s.chapter, 1);
    assert.equal(s.phase, 'run');
    assert.deepEqual([s.lanes, s.width, s.player, s.target, s.chapterTime, s.turnTime], [3, 1, 1, 1, 0, 0]);
    if(tapping) assert.equal(s.power, keptPower);
    else assert.ok(s.power >= keptPower/2);
    assert.equal(s.boss, null);
    return duration;
  }
  const idle = fight(1, false);
  const strong = fight(1e30, false);
  const tapped = fight(1e30, true);
  assert.ok(tapped < strong && strong < idle);
});

test('far-future enemy health, gate rewards and power stay finite', () => {
  const s = create();
  s.elapsed = 180;
  s.chapter = 10_000;
  s.power = 1e279;
  // Include two 14-second cargo flights earned on the gold trails.
  for (let i = 0; i < 60 * 378; i++) {
    if (s.gates.length) choose(s, 'mul');
    step(s, dt);
    if (i % 60 !== 0) continue;
    const values = [s.power, ...s.enemies.map((e) => e.hp), ...s.gates.map((g) => g.value)];
    if (s.boss) values.push(s.boss.hp, s.boss.maxHp);
    assert.ok(values.every((n) => Number.isFinite(n) && n > 0));
  }
  assert.equal(s.chapter, 10_002);
  assert.ok(s.power < 1e120);
  assert.ok(Math.log10(s.power) + s.exponent > 280, 'gate gains continue beyond the old cap');
});

test('marching ranks take losses; a gate strikes the front of each occupied lane', () => {
  const s = create();
  advance(s, 90);
  assert.ok(s.enemies.reduce((n,e)=>n+e.members,0) >= 70);
  // Park two formations in each lane just before pickup.
  s.enemies=[];
  s.shots=[];
  s._fireAt=50;
  s.gates=[{type:'mul',lane:1,y:.999,value:2}];
  for(let lane=0;lane<3;lane++) for(let i=0;i<2;i++) {
    s.enemies.push({id:lane*2+i,lane,y:.2+i*.5,kind:0,members:13,hp:3,maxHp:5,flash:0});
  }
  const before=s.kills;
  const hits=step(s,dt).filter(e=>e.bolt);
  assert.deepEqual(hits.map(e=>e.id),[1,3,5]);
  assert.equal(s.kills-before,24);
  assert.equal(s.enemies.length,3);
});

test('every breach hurts, even back to back, and a runner costs a full heart', () => {
  const s=create();
  for(const [raider,cost] of [[false,.25],[false,.25],[true,1]]){
    const before = s.hearts;
    s.enemies=[{lane:0,y:.999,kind:1,hp:1,maxHp:1,raider,flash:0}];
    const events=step(s,dt);
    assert.equal(s.hearts,before-cost);
    assert.equal(events.find(e=>e.type==='hurt').amount,cost);
  }
});

test('the same lethal breach at 180s triggers emergency defense instead of ending the run', () => {
  for(const elapsed of [179,180]) {
    const s=create();s.hearts=.25;s.power=100;s.elapsed=elapsed-dt;
    s.enemies=[{lane:0,y:.999,kind:1,hp:1,maxHp:1,flash:0}];
    const events=step(s,dt);
    if(elapsed<180) assert.equal(s.phase,'dead');
    else {
      assert.equal(s.phase,'run');assert.equal(s.power,75);
      assert.ok(events.some(e=>e.type==='rescue'));
      advance(s,60*90);
      assert.equal(s.power,50);
      assert.ok(s.hearts>0);
    }
  }
});

test('boss slams are announced and can be blocked with three quick taps',()=>{
  const s=create(); s.chapterTime=BOSS_AT-dt;step(s,dt);
  until(s,s=>s.boss.windup>0,4);
  const exposed=structuredClone(s);
  for(let i=0;i<3;i++){assert.ok(tap(s));advance(s,7)}
  assert.equal(s.boss.windup,0);
  advance(s,110);advance(exposed,110);
  assert.equal(s.hearts,3);assert.equal(exposed.hearts,2);
});
