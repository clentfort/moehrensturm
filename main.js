import { create, step, steer, tap, tier, TIERS } from './engine.js'
import { renderer, title, aimedLane } from './scene.js'
import { compact, units } from './format.js'
import { logo } from './logo.js'
import { play, unlock } from './audio.js'

const $ = (selector) => document.querySelector(selector)
const frame = $('#frame'),
  canvas = $('#game'),
  ctx = canvas.getContext('2d', { alpha: false })
const sound = $('#sound'),
  start = $('#start'),
  pause = $('#pause')
const key = 'moehrensturm.v1'
let saved,
  persistent = true
try {
  saved = JSON.parse(localStorage.getItem(key))
} catch {
  persistent = false
}
let state = saved?.game || create(),
  enabled = saved?.sound ?? true
let mode = !saved?.game ? 'title' : state.phase === 'dead' ? 'dead' : 'paused'
let height,
  top,
  bottom,
  scale,
  scene = renderer(ctx)
let pointer = null,
  last = 0,
  time = 0,
  pending = 0,
  saveTime = 0,
  restart = 0
const dt = 1 / 60
function save() {
  try {
    localStorage.setItem(key, JSON.stringify({ game: mode === 'title' ? null : state, sound: enabled }))
    persistent = true
  } catch {
    persistent = false
  }
}
function fx(type) {
  if (enabled) play(type)
}
function refresh() {
  frame.dataset.mode = mode
  sound.setAttribute('aria-pressed', String(enabled))
  if (mode === 'play' || mode === 'title') return
  const dead = mode === 'dead',
    rank = tier(state.power)
  $('h2').textContent = dead ? 'Plattgematscht!' : 'Pause'
  $('#stats').textContent = `Brücke ${state.chapter + 1} · ${state.kills.toLocaleString('de-DE')} besiegt`
  $('#instructions').textContent = dead
    ? 'Rote Spuren sofort verteidigen! Ein Tor heilt ein Herz.'
    : state.boss
      ? 'Sobald der Boss ausholt: dreimal schnell tippen, um den Schlag zu blocken.'
      : 'Jeder Durchbruch kostet ein Viertelherz. Rote Sprinter kosten ein ganzes Herz! Tore heilen dich.'
  $('#save').textContent = persistent ? 'Auf diesem Gerät gespeichert' : 'Speichern nicht verfügbar'
  $('#start span').textContent = dead ? 'Nochmal' : 'Weiter'
  $('#caption').textContent = dead
    ? 'Ein neuer Hase steht bereit'
    : `${units[rank]} · ${compact(state.power, state.exponent)} Stärke` +
      (rank + 1 < TIERS.length ? ` · ${units[rank + 1]} ab ${compact(TIERS[rank + 1])}` : '')
}
function resize() {
  const box = frame.getBoundingClientRect()
  scale = 384 / box.width
  height = scale * box.height
  const style = getComputedStyle(frame)
  top = Math.round(parseFloat(style.getPropertyValue('--top')) * scale) || 0
  bottom = Math.round(parseFloat(style.getPropertyValue('--bottom')) * scale) || 0
  canvas.width = 768
  canvas.height = Math.round(height * 2)
  ctx.scale(2, 2)
  ctx.imageSmoothingEnabled = false
  draw(0)
}
function begin() {
  if (mode === 'play') return
  if (enabled) unlock()
  if (mode === 'dead') {
    const elapsed = state.elapsed
    state = create(Math.floor(1 + Math.random() * 1e9))
    state.elapsed = elapsed
    scene = renderer(ctx)
  }
  mode = 'play'
  last = performance.now()
  restart = 0
  pending = 0
  refresh()
  save()
  fx('start')
}
function hold() {
  if (mode === 'title' || mode === 'paused') return
  if (mode === 'play') {
    mode = 'paused'
    pointer = null
    fx('pause')
  }
  restart = 0
  save()
  refresh()
}
function aim(e) {
  const box = frame.getBoundingClientRect()
  steer(
    state,
    aimedLane(state, height, top, bottom, (e.clientX - box.left) * scale, (e.clientY - box.top) * scale),
  )
}
function boost() {
  if (tap(state)) fx('tap')
}
canvas.addEventListener('pointerdown', (e) => {
  if (mode !== 'play' || !e.isPrimary || e.button !== 0) return
  if (state.boss) {
    boost()
    return
  }
  pointer = e.pointerId
  canvas.setPointerCapture(pointer)
  aim(e)
})
canvas.addEventListener('pointermove', (e) => {
  if (e.pointerId === pointer && mode === 'play') aim(e)
})
canvas.addEventListener('lostpointercapture', () => {
  pointer = null
})
canvas.addEventListener('contextmenu', (e) => e.preventDefault())
start.onclick = begin
pause.onclick = hold
sound.onclick = () => {
  enabled = !enabled
  if (enabled) {
    unlock()
    fx('gate')
  }
  save()
  refresh()
}
window.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.altKey || e.metaKey) return
  if (e.key === 'Escape' || e.key.toLowerCase() === 'p') {
    if (!e.repeat) mode === 'play' ? hold() : mode === 'paused' && begin()
    return
  }
  if (e.key === ' ' || e.key === 'Enter') {
    if (e.target instanceof HTMLButtonElement) return
    e.preventDefault()
    mode === 'play' ? boost() : begin()
    return
  }
  if (mode !== 'play') return
  const direction = { ArrowLeft: 0, a: 0, ArrowUp: 1, w: 1, ArrowRight: 2, d: 2, ArrowDown: 3, s: 3 }[e.key]
  if (direction !== undefined) {
    e.preventDefault()
    const relative = (direction - (state.chapter % 4) + 4) % 4
    if (relative % 2 === 0) steer(state, state.target + relative - 1)
  }
})
document.addEventListener('visibilitychange', () => {
  if (document.hidden) hold()
  last = 0
})
window.addEventListener('pagehide', hold)
function draw(delta) {
  if (mode === 'title') title(ctx, height, time, top, bottom)
  else scene.draw(state, height, time, delta, top, bottom)
}
function frameTick(now) {
  const delta = last ? Math.max(0, Math.min(0.2, (now - last) / 1000)) : 0
  last = now
  if (mode === 'play' || mode === 'title') {
    time += delta
    if (mode === 'play') {
      pending += delta
      while (pending >= dt && mode === 'play') {
        pending -= dt
        for (const e of step(state, dt)) {
          scene.event(state, height, top, bottom, e)
          fx(e.type)
          if (e.type === 'dead') {
            pointer = null
            mode = 'dead'
            restart = 5
            save()
            refresh()
          }
        }
      }
      saveTime += delta
      if (saveTime >= 2) {
        saveTime = 0
        save()
      }
    }
    draw(delta)
  } else if (mode === 'dead' && restart > 0) {
    restart -= delta
    $('#caption').textContent = `Nächster Versuch in ${Math.ceil(restart)} …`
    if (restart <= 0) begin()
  }
  requestAnimationFrame(frameTick)
}
logo($('#logo').getContext('2d'))
refresh()
resize()
new ResizeObserver(resize).observe(frame)
document.fonts.ready.then(() => draw(0))
requestAnimationFrame(frameTick)
