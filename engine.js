import { fly, takeOff } from './flight.js';
import {
  regiment, arm, projectiles, encounter, travel, addChoices, talents, takeTalent, sheltered, empowered,
} from './expedition.js';

// Deterministic simulation. All mutable state lives in s so a JSON round trip
// preserves both the game and its future random sequence.
export const BOSS_AT = 145;
export const TIERS = Object.freeze([1, 10, 100, 1_000, 10_000, 100_000]);

const GATE_TRAVEL = 3.6;
const GATE_PERIOD = 6;
const TURN_DURATION = 1.5;
const SURVIVAL_AT = 180;
const MAX_HEARTS = 3;
const EPS = 1e-8;
const SHOT_START = 0.985;
const SHOT_END = 0.45;
const SHOT_SPEED = 2.55;
const KINDS = [
  { speed: 0.31, hp: 1 }, // common
  { speed: 0.45, hp: 1 }, // runner
  { speed: 0.24, hp: 3.8 }, // tank
  { speed: 0.36, hp: 1.8 }, // elite
];

const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
const reached = (time, goal) => time + EPS >= goal;

export function tier(power) {
  for (let i = TIERS.length - 1; i > 0; i--) {
    if (power >= TIERS[i]) return i;
  }
  return 0;
}

export function create(seed = 19231) {
  return {
    elapsed: 0, chapter: 0, chapterTime: 0, phase: 'run', turnTime: 0,
    lanes: 3, width: 1, player: 1, target: 1, power: 1, exponent: 0, hearts: MAX_HEARTS,
    volley: null, fork: null, convoy: null, route: null, buff: null, bestiary: 0,
    kills: 0, enemies: [], shots: [], gates: [], boss: null,
    _rng: clamp(Math.trunc(seed) || 1, 1, 2147483646),
    _nextId: 1,
    _spawns: 0, _spawnAt: 0.1, _fireAt: 0,
    _gateAt: 2.2, _gateNumber: 0,
    _hurtAt: -100, _healedAt: -100, _rushAt: 6, _guardUntil: 0,
    _tapAt: -100, _tapped: false,
  };
}

export function steer(s, lane) {
  if (s.phase !== 'run' || !Number.isFinite(lane)) return;
  if (s.flight) { s.flight.target = clamp(Math.round(lane), 0, 2); return; }
  const target = clamp(Math.round(lane), 0, s.lanes - 1);
  s.target = target;
  if (s.convoy) s.convoy.armed = true;
}

export function covered(s) {
  const start = clamp(Math.round(s.player) - Math.floor(s.width / 2), 0, s.lanes - s.width);
  return Array.from({ length: s.width }, (_, i) => start + i);
}

// Taps block during the wind-up. Each queues a small hit, with a
// cooldown so high pointer-event rates don't skip the boss fight.
export function tap(s) {
  if (s.phase !== 'boss' || s._tapped || !reached(s.elapsed - s._tapAt, s.boss.windup > 0 ? 0.07 : 0.24)) return false;
  s._tapAt = s.elapsed;
  s._tapped = true;
  return true;
}

function random(s) {
  s._rng = s._rng * 48271 % 2147483647;
  return s._rng / 2147483647;
}

// Keep the numbers used in combat within floating-point range. A chapter
// only changes the common unit at its boundary, never while shots are flying.
const chapterScale = (s) => 10 ** clamp(4.5 * s.chapter - s.exponent, 0, 150);
const progress = (s) => Math.min(1, s.chapterTime / BOSS_AT);
const spawnSpeed = (s) => 1 + 0.24 * progress(s) + Math.min(0.14, 0.025 * s.chapter);

// A squad shares a collision front. Wounds thin its ranks, and shattering
// the captain takes the remaining soldiers with it. Old saves have solo slimes.
export const strength = e => Math.ceil((e.members ?? 1) * (e.hp / e.maxHp));
const pace = e => (e.pace ?? KINDS[e.kind].speed) * (e.charger && e.y > .63 ? 1.28 : 1);

function spawn(s) {
  const p = progress(s);
  const firstWave = s._spawns === 0;
  const charge = s._spawns % 8 < 3;
  const count = charge ? s.lanes : s.lanes - Math.floor(random(s) * (s.lanes === 3 ? 2 : 3));
  const first = Math.floor(random(s) * (s.lanes - count + 1));
  const baseHp = chapterScale(s) * 1.68 ** Math.floor(Math.max(0, s.chapterTime - 6) / 6);
  // Synchronized marches keep ranks together, with fast skirmishers pulling ahead.
  const columns = s.lanes === 3 ? 3 : 2;
  const rows = s.lanes === 7 ? 3 : 4;
  for (let lane = first; lane < first + count; lane++) {
    const r = firstWave ? 1 : random(s);
    const kind = r < 0.12 * p ? 3 : r < 0.04 + 0.24 * p ? 2 : r < 0.25 + 0.26 * p ? 1 : 0;
    const hp = Math.round(baseHp * KINDS[kind].hp);
    const y = (firstWave ? 0.21 : 0) + .014 * Math.sin(s._spawns + lane * 1.7);
    const unit = regiment(s, lane, kind);
    const e = { id: s._nextId++, lane, y, kind, unit, hp, maxHp: hp, flash: 0,
      shield: unit === 2 && s.chapterTime > 12, charger: unit === 6 && s.chapterTime > 12,
      pace: 0.237 + KINDS[kind].speed * .09, columns, members: 1 + columns * rows };
    s.enemies.push(e);
    arm(s, e);
  }
  s._spawns++;
  s._spawnAt = s.chapterTime + (charge ? 0.62 : 0.81) - .18*p;
}

// A runner breaks formation on an uncovered flank. It shrugs off splash,
// but a single direct shot or the discharge from a gate stops it.
function rush(s, events) {
  const active = covered(s);
  const open = Array.from({length:s.lanes}, (_,i)=>i).filter(i=>!active.includes(i));
  const lane = open[Math.floor(random(s) * open.length)] ?? 0;
  s.enemies.push({id:s._nextId++, lane, y:0, kind:1, hp:1, maxHp:1, flash:0,
    raider:true, pace:0.39, members:1});
  s._rushAt = s.chapterTime + 4.5 - progress(s) * 2.25 - Math.min(.7, s.chapter*.25) + random(s)*.65;
  events.push({type:'alarm',lane,y:0,raider:true});
}

function expandBridge(s) {
  if (s.volley) s.volley.lane++;
  s.lanes += 2;
  s.player++;
  s.target++;
  for (const list of [s.enemies, s.shots, s.gates]) {
    for (const item of list) item.lane++;
  }
  // New outer lanes get an advance warning before their first width choice.
  s._gateAt = (s.lanes === 5 ? 36 : 86) - GATE_TRAVEL;
}

function addGates(s) {
  const n = s._gateNumber++;
  const outside = s.lanes - 1;
  const progressSlot = Math.max(0, Math.round((s.chapterTime - 2.2) / GATE_PERIOD));
  const wantWide = s.width < s.lanes - 2;
  const growth = wantWide
    ? { type: 'wide', value: 2 }
    : { type: 'add', exponent: s.exponent, value: Math.max(Math.round(4 * chapterScale(s) * 1.91 ** progressSlot), Math.floor(s.power * 0.6)) };
  const multiplier = n % 3 === 1 ? 3 : 2;
  const a = n % 2 === 0 ? 0 : outside;
  const unoccupied = (lane) => Math.round(s.player) === lane
    ? (lane === 0 ? 1 : outside - 1)
    : lane;
  s.gates = [
    { lane: unoccupied(a), y: 0, ...growth },
    { lane: unoccupied(outside - a), y: 0, type: 'mul', value: multiplier },
  ];
  if (n > 1 || s.chapter > 0) addChoices(s, random);
  s._gateAt += GATE_PERIOD;
}

function heal(s) {
  if (s.hearts < MAX_HEARTS) {
    s.hearts = Math.min(MAX_HEARTS, s.hearts + 1);
    s._healedAt = s.elapsed;
  }
}

function updateGates(s, dt, events) {
  if (s.gates.length) {
    for (const gate of s.gates) gate.y = Math.min(1, gate.y + dt / GATE_TRAVEL);
    if (reached(s.gates[0].y, 1)) {
      // The formation's coverage and steering target don't count: only the
      // actual center at contact. It's fine to arrive early and wait.
      const gate = s.gates.find((g) => Math.abs(s.player - g.lane) <= 0.38);
      if (gate) {
        gate.y = 1;
        const before = tier(s.power);
        if (talents.includes(gate.type)) takeTalent(s, gate.type);
        else if (gate.type === 'wide') s.width = Math.min(s.lanes, s.width + gate.value);
        else if (gate.type === 'add') s.power += gate.value;
        else s.power *= gate.value;
        s._reserve = Math.max(1, Math.ceil(s.power / 2));
        heal(s);
        events.push({ type: 'gate', lane: gate.lane, y: 1, gate, power: s.power, width: s.width });
        // The pickup discharges into the foremost squad of every lane.
        for (let lane = 0; lane < s.lanes; lane++) {
          let front;
          for (const e of s.enemies) if (e.lane === lane && (!front || e.y > front.y)) front = e;
          if (front) {
            hitEnemy(s, front, front.hp, events, true, true);
            events.at(-1).bolt = true;
          }
        }
        const after = tier(s.power);
        if (after > before) events.push({ type: 'tier', lane: gate.lane, y: 1, tier: after });
      }
      s.gates = [];
    }
  }
  if (!s.gates.length && reached(s.chapterTime, s._gateAt)
      && s._gateAt + GATE_TRAVEL < BOSS_AT - 1 && !encounter(s, events, random)) addGates(s);
}

function updateFire(s, events) {
  const interval = (0.255 - 0.014 * tier(s.power)) * (empowered(s, 'salvo') ? .48 : 1)
    * (s.phase === 'run' && reached(s.elapsed, SURVIVAL_AT) ? 0.82 : 1);
  if (reached(s.chapterTime, s._fireAt)) {
    for (const lane of covered(s)) {
      s.shots.push({ lane, y: SHOT_START });
      events.push({ type: 'shot', lane, y: SHOT_START });
    }
    s._fireAt = Math.max(s.chapterTime, s._fireAt) + interval;
  }
  return interval;
}

function hitEnemy(s, enemy, damage, events, splash = false, pierce = false) {
  if (enemy.shield && splash && !pierce && enemy.y < .85) {
    enemy.shield = false;
    enemy.flash = .85;
    events.push({ type: 'clang', lane: enemy.lane, y: enemy.y });
    return;
  }
  const before = strength(enemy);
  enemy.hp = Math.max(0, enemy.hp - damage);
  enemy.flash = 1;
  const { id, kind, lane, y } = enemy;
  const dead = enemy.hp === 0;
  const lost = before - strength(enemy);
  s.kills += lost;
  events.push({ type: dead ? 'kill' : 'hit', id, kind, lane, y, splash, lost });
  if (dead && enemy.unit != null) {
    s.bestiary = (s.bestiary ?? 0) | (1 << enemy.unit);
  }
  if (dead && enemy.raider && !splash) events.push({type:'intercept',lane,y});
}

function takeDamage(s,lane,amount,events) {
  const beforeHearts=s.hearts;
  s.hearts = Math.max(0, s.hearts - amount);
  s._hurtAt = s.elapsed;
  events.push({type:'hurt',lane,y:1,amount,hearts:s.hearts});
  if(s.hearts > 0) {
    // A broken heart repels the next rank. This buys a reaction window
    // without ignoring any squad that actually crossed the line.
    if (Math.ceil(beforeHearts) > Math.ceil(s.hearts)) {
      for(const e of s.enemies) if(e.y < 1 && e.y>.68) e.y-=.19;
    }
    return;
  }
  if(!reached(s.elapsed,SURVIVAL_AT)) {
    s.phase='dead';
    events.push({type:'dead',lane,y:1});
    return;
  }
  // The last line can break, but never end a protected run. Even a long
  // unattended stretch cannot cost more than half the last earned strength.
  const before=s.power;
  s._reserve ??= Math.ceil(before/2);
  s.power=Math.max(s._reserve, Math.ceil(before*.75));
  s.hearts=1;
  s._guardUntil=s.elapsed+4;
  events.push({type:'rescue',lane:s.player,y:1,loss:before-s.power});
}

function runShots(s, dt, events) {
  const protectedRun = reached(s.elapsed, SURVIVAL_AT);
  const speed = spawnSpeed(s) * (empowered(s, 'frost') ? .54 : 1)
    * (s.route?.type === 'ice' ? .78 : s.route?.type === 'fire' ? 1.09 : 1);
  for (const enemy of s.enemies) enemy.flash = Math.max(0, enemy.flash - dt * 5.5);
  projectiles(s, dt, events, takeDamage);
  if (s.phase === 'dead') return;
  for (const shot of s.shots) {
    const nextY = Math.max(SHOT_END, shot.y - dt * SHOT_SPEED);
    let target;
    for (const e of s.enemies) {
      if (e.lane !== shot.lane || e.hp <= 0) continue;
      if (e.y <= shot.y + 0.025 && e.y + dt * speed * pace(e) >= nextY - 0.025
          && (!target || target.y < e.y)) target = e;
    }
    if (target) {
      hitEnemy(s, target, Math.max(s.power, protectedRun ? target.maxHp * 0.58 : 0), events);
      if (target.hp === 0) {
        for (const e of s.enemies) {
          if (!e.raider && e.hp > 0 && Math.abs(e.lane - target.lane) <= 1 && Math.abs(e.y - target.y) < 0.13) {
            hitEnemy(s, e, Math.max(1, s.power * 0.68, protectedRun ? e.maxHp * 0.55 : 0), events, true);
          }
        }
      }
    }
    shot.y = target ? -1 : nextY;
  }
  s.shots = s.shots.filter((shot) => shot.y > SHOT_END);
  for (const e of s.enemies) {
    if (e.hp <= 0) continue;
    e.y += dt * speed * pace(e);
    if ((s.elapsed < s._guardUntil || empowered(s, 'guard')) && e.y >= .7) {
      hitEnemy(s, e, e.hp, events, true, true);
    } else if (e.y >= 1) {
      takeDamage(s,e.lane,e.raider ? 1 : .25,events);
      if(s.phase==='dead') break;
    }
  }
  s.enemies = s.enemies.filter((e) => e.hp > 0 && e.y < 1);
  if (s.elapsed - Math.max(s._hurtAt, s._healedAt) >= 10) heal(s);
}

function beginBoss(s, events) {
  s.phase = 'boss';
  // The first boss arrives before the permanent safety net. Give new players
  // enough health to learn the block timing even after a close escape.
  if (s.chapter === 0) s.hearts = MAX_HEARTS;
  s.volley = s.fork = s.convoy = s.route = s.buff = null;
  s.lanes = s.width = 1;
  s.player = s.target = 0;
  s.enemies = [];
  s.shots = [];
  s.gates = [];
  const maxHp = 180_000 * chapterScale(s);
  s.boss = { y: 0.13, hp: maxHp, maxHp, flash: 0, windup:0, nextSlam:BOSS_AT+3 };
  s._fireAt = s.chapterTime;
  events.push({ type: 'boss', lane: 0, y: s.boss.y });
}

function updateBoss(s, dt, events) {
  const boss = s.boss;
  if (reached(s.chapterTime, boss.nextSlam ?? BOSS_AT+3)) {
    boss.nextSlam=s.chapterTime+5;
    boss.windup=1.8;
    boss.blocks=0;
    events.push({type:'alarm',lane:0,y:boss.y});
  }
  if (boss.windup > 0) {
    if (s._tapped && ++boss.blocks === 3) {
      boss.windup=0;
      events.push({type:'block',lane:0,y:boss.y});
    } else {
      boss.windup=Math.max(0,boss.windup-dt);
      if (!boss.windup) {
        takeDamage(s,0,1,events);
        if (s.phase==='dead') return;
      }
    }
  }
  const interval = updateFire(s, events);
  boss.y = Math.min(0.79, boss.y + dt * 0.081);
  boss.flash = Math.max(0, boss.flash - dt * 5.5);
  const advantage = Math.min(1, Math.log10(1 + 3 * s.power / boss.maxHp) / 2);
  // A minimum background rate resolves the encounter even after an idle run.
  let damage = boss.maxHp * dt / 24;
  for (const shot of s.shots) {
    shot.y -= dt * SHOT_SPEED;
    if (shot.y <= boss.y + 0.035) {
      shot.y = -1;
      damage += boss.maxHp * interval * (0.001 + 0.042 * advantage);
      boss.flash = 1;
      events.push({ type: 'hit', lane: 0, y: boss.y, boss: true });
    }
  }
  s.shots = s.shots.filter((shot) => shot.y >= 0);
  if (s._tapped) {
    s._tapped = false;
    damage += boss.maxHp * 0.0036;
    boss.flash = 1;
    events.push({ type: 'hit', lane: 0, y: boss.y, boss: true, tap: true });
  }
  boss.hp = Math.max(0, boss.hp - damage);
  if (boss.hp === 0) {
    s.kills++;
    s.phase = 'turn';
    s.turnTime = 0;
    s.shots = [];
    s.boss = null;
    s.hearts = MAX_HEARTS;
    events.push({ type: 'win', lane: 0, y: boss.y });
    events.push({ type: 'turn', lane: 0, y: 1 });
  }
}

function nextChapter(s) {
  s.chapter++;
  while (s.power >= 1e120) {
    s.power /= 1e100;
    s.exponent += 100;
    if(s._reserve) s._reserve=Math.max(1, s._reserve/1e100);
  }
  s.chapterTime = 0;
  s.phase = 'run';
  s.turnTime = 0;
  s.lanes = 3;
  s.width = 1;
  s.player = s.target = 1;
  s._spawns = 0;
  s._spawnAt = 0.1;
  s._fireAt = 0;
  s._gateAt = 2.2;
  s._gateNumber = 0;
  s._rushAt = 4;
  s._volleyAt = 1.5;
}

// Advance one fixed timestep (dt in seconds) and return only this step's events.
export function step(s, dt, paceFactor = 1) {
  const events = [];
  if (s.phase === 'dead' || !Number.isFinite(dt) || dt <= 0) return events;
  const real = dt;
  s.elapsed += real;
  dt *= paceFactor;
  if (s.flight) {
    const before = tier(s.power);
    fly(s, dt, real, events);
    if (tier(s.power) > before) events.push({ type: 'tier', lane: s.player, y: 1, tier: tier(s.power) });
    return events;
  }
  s.chapterTime += dt;
  if(s.hearts<=1 && s.elapsed >= (s._nextBeat ?? 0)) {
    s._nextBeat=s.elapsed+.57+.38*s.hearts;
    events.push({type:'heartbeat',lane:s.player,y:1});
  }
  if (s.phase === 'turn') {
    s.turnTime = Math.min(TURN_DURATION, s.turnTime + dt);
    if (reached(s.turnTime, TURN_DURATION)) nextChapter(s);
  } else if (s.phase === 'boss') {
    updateBoss(s, dt, events);
  } else if (reached(s.chapterTime, BOSS_AT)) {
    beginBoss(s, events);
  } else {
    if ((s.lanes === 3 && reached(s.chapterTime, 30))
        || (s.lanes === 5 && reached(s.chapterTime, 80))) expandBridge(s);
    s.player += clamp(s.target - s.player, -10 * real, 10 * real);
    if (!sheltered(s)) updateGates(s, dt, events);
    const before = tier(s.power);
    travel(s, dt, events, heal, takeDamage);
    if (tier(s.power) > before) events.push({ type: 'tier', lane: s.player, y: 1, tier: tier(s.power) });
    const trail = events.find(e => e.type === 'tally');
    if (trail && trail.count >= 5 && s.chapterTime < 26) {
      takeOff(s, trail.count);
      return events;
    }
    if (sheltered(s) || s.phase === 'dead') return events;
    if (reached(s.chapterTime, s._spawnAt)) spawn(s);
    if (reached(s.chapterTime,s._rushAt ?? 6) && s.chapterTime < BOSS_AT-3) rush(s,events);
    updateFire(s, events);
    runShots(s, dt, events);
  }
  return events;
}
