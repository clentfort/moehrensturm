import { create, step, steer, tap, tier, TIERS } from './engine.js'
import { renderer, title } from './scene.js'
import { aimedLane } from './camera.js'
import { flightLane } from './airship.js'
import { dialogue, cue } from './dialogue.js'
import { compact, units } from './format.js'
import { logo } from './logo.js'
import { play, unlock, soundtrack, silence, sleep } from './audio.js'
import { cinema } from './cinema.js'
import { weather } from './expedition.js'
import { record, openBook } from './journal.js'

const $ = (selector) => document.querySelector(selector)
const frame = $('#frame'),
  canvas = $('#game'),
  ctx = canvas.getContext('2d', { alpha: false })
const sound = $('#sound'),
  start = $('#start'),
  pause = $('#pause')
const music = $('#music'),
  journal = $('#journal'),
  timeline = $('#timeline')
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
state.exponent ??= 0
if (state.flight) state.flight.hold = false
const speeds = [0.55, 0.75, 1]
state.speed = speeds.includes(state.speed) ? state.speed : 0.75
const chapters = saved?.chapters ?? {}
let stories = saved?.stories ?? true
let storyID = saved?.storyID ?? null,
  storyPage = saved?.storyPage ?? 0
let mode = !saved?.game ? 'title' : state.phase === 'dead' ? 'dead' : 'paused'
let musical = saved?.music ?? enabled,
  seen = saved?.seen ?? false
const book = saved?.book || {}
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const narration = $('#narration')
let movieTime = 0,
  backTo,
  launch = false,
  movieStart,
  useClock
let height,
  top,
  bottom,
  scale,
  scene = renderer(ctx)
let pointer = null,
  lastPoint,
  last = 0,
  time = 0,
  pending = 0,
  saveTime = 0,
  restart = 0
const dt = 1 / 60
const speech = dialogue($('#story'), reduced.matches, finishScene)
function showScene(id) {
  if (!id || !stories || chapters[id] || mode !== 'play') return
  if (storyID !== id) storyPage = 0
  storyID = id
  mode = 'story'
  pointer = null
  if (state.flight) state.flight.hold = false
  pending = 0
  silence()
  refresh()
  speech.start(id, state, storyPage)
  save()
}
function finishScene(id) {
  if (mode !== 'story') return
  chapters[id] = true
  storyID = null
  storyPage = 0
  mode = 'play'
  last = performance.now()
  if (enabled || musical) unlock()
  refresh()
  save()
  draw(0)
}
$('#pace').onclick = () => {
  state.speed = speeds[(speeds.indexOf(state.speed) + 1) % speeds.length]
  refresh()
  save()
}
$('#camera').onclick = () => {
  state.flat = !state.flat
  draw(0)
  refresh()
  save()
}
$('#stories').onclick = () => {
  stories = !stories
  if (!stories) storyID = null
  refresh()
  save()
}
function save() {
  try {
    const page = mode === 'intro' ? backTo : mode
    if (mode === 'story') storyPage = speech.page()
    record(book, state)
    localStorage.setItem(
      key,
      JSON.stringify({
        game: page === 'title' ? null : state,
        sound: enabled,
        music: musical,
        seen,
        book,
        chapters,
        stories,
        storyID,
        storyPage,
      }),
    )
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
  music.setAttribute('aria-pressed', String(musical))
  if (mode === 'play' || mode === 'title' || mode === 'intro' || mode === 'story') return
  $('#pace').textContent = `Tempo\n${Math.round(state.speed * 100)} %`
  $('#camera').textContent = `Kamera\n${state.flat ? 'Oben' : 'Schulter'}`
  $('#stories').textContent = `Dialoge\n${stories ? 'An' : 'Aus'}`
  const dead = mode === 'dead',
    rank = tier(state.power)
  $('h2').textContent = dead ? 'Plattgematscht!' : 'Pause'
  $('#stats').textContent = `Brücke ${state.chapter + 1} · ${state.kills.toLocaleString('de-DE')} besiegt`
  $('#instructions').textContent = dead
    ? 'Rote Spuren sofort verteidigen! Ein Tor heilt ein Herz.'
    : state.flight
      ? 'Hoch und runter ziehen. Halten fängt Kisten, loslassen feuert auf Minen.'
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
  // Render the actual pixel grid; CSS scales it once for high-DPI phones.
  canvas.width = 384
  canvas.height = Math.round(height)
  ctx.imageSmoothingEnabled = false
  draw(0)
}
function startFilm(andPlay = false) {
  if (mode === 'play' || mode === 'intro') return
  if (musical || enabled) unlock()
  backTo = mode
  launch = andPlay
  mode = 'intro'
  movieTime = 0
  restart = 0
  silence()
  refresh()
  draw(0)
  useClock = musical
  movieStart = last = performance.now()
}
function finishFilm() {
  if (mode !== 'intro') return
  silence()
  mode = backTo
  seen = true
  narration.textContent = ''
  if (launch) begin()
  else {
    save()
    refresh()
    draw(0)
  }
}
function begin() {
  if (mode === 'play') return
  if (!seen && mode !== 'dead' && !reduced.matches) {
    startFilm(true)
    return
  }
  if (enabled || musical) unlock()
  if (mode === 'dead') {
    const { elapsed, flat, speed } = state
    state = create(Math.floor(1 + Math.random() * 1e9))
    Object.assign(state, { elapsed, flat, speed })
    scene = renderer(ctx)
  }
  mode = 'play'
  last = performance.now()
  restart = 0
  pending = 0
  refresh()
  save()
  fx('start')
  showScene(storyID || (state.chapter === 0 && state.chapterTime < 1 ? 'opening' : null))
}
function hold() {
  silence()
  if (mode === 'title' || mode === 'paused' || mode === 'intro') return
  if (mode === 'play' || mode === 'story') {
    if (mode === 'story') storyPage = speech.page()
    if (state.flight) state.flight.hold = false
    mode = 'paused'
    pointer = null
    fx('pause')
  }
  restart = 0
  save()
  refresh()
}
function aim(e) {
  lastPoint = { clientX: e.clientX, clientY: e.clientY }
  const box = frame.getBoundingClientRect()
  if (state.flight) {
    state.flight.hold = true
    steer(state, flightLane((e.clientY - box.top) * scale, height, top, bottom))
    return
  }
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
  if (state.flight) state.flight.hold = false
  pointer = null
})
canvas.addEventListener('contextmenu', (e) => e.preventDefault())
$('#replay').onclick = () => startFilm(false)
$('#skip').onclick = finishFilm
$('#book').onclick = () => {
  restart = 0
  record(book, state)
  openBook(book)
}
music.onclick = () => {
  musical = !musical
  if (musical) unlock()
  save()
  refresh()
}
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
  if (e.ctrlKey || e.altKey || e.metaKey || journal.open) return
  if (mode === 'story') {
    if (['Escape', 'Enter', ' '].includes(e.key)) {
      e.preventDefault()
      if (!e.repeat) e.key === 'Escape' ? speech.skip() : speech.advance()
    }
    return
  }
  if (mode === 'play' && state.flight) {
    if (['ArrowLeft', 'ArrowRight', 'a', 'd'].includes(e.key)) {
      e.preventDefault()
      return
    }
    if (['ArrowUp', 'ArrowDown', 'w', 's'].includes(e.key)) {
      e.preventDefault()
      steer(state, state.flight.target + (['ArrowUp', 'w'].includes(e.key) ? -1 : 1))
      return
    }
    if (e.key === ' ') {
      e.preventDefault()
      state.flight.hold = true
      return
    }
  }
  if (mode === 'intro') {
    if (!e.repeat && ['Escape', 'Enter', ' '].includes(e.key)) {
      e.preventDefault()
      finishFilm()
    }
    return
  }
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
window.addEventListener('keyup', (e) => {
  if (state.flight && e.key === ' ') state.flight.hold = false
})
function background() {
  if (mode === 'intro') {
    mode = backTo
    narration.textContent = ''
    refresh()
    draw(0)
  }
  hold()
  sleep()
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) background()
  last = 0
})
window.addEventListener('pagehide', background)
function draw(delta) {
  if (mode === 'intro') {
    const caption = cinema(ctx, movieTime, 384, height, reduced.matches)
    if (narration.textContent !== caption) narration.textContent = caption
    timeline.style.transform = `scaleX(${movieTime / 30})`
  } else if (mode === 'title') title(ctx, height, time, top, bottom)
  else scene.draw(state, height, time, delta, top, bottom)
}
function frameTick(now) {
  const delta = last ? Math.max(0, Math.min(0.2, (now - last) / 1000)) : 0
  last = now
  if (document.hidden) {
    last = 0
    requestAnimationFrame(frameTick)
    return
  }
  if (mode === 'story') {
    speech.tick(delta)
  } else if (mode === 'intro') {
    // Follow Web Audio, but never block the movie on a denied audio session.
    const clock = useClock ? soundtrack('intro', 0) : undefined
    if (clock !== undefined) {
      movieTime = clock
      movieStart = now - clock * 1000
    } else if (!useClock || now - movieStart > 500) {
      if (useClock) {
        silence()
        useClock = false
        movieStart = now - movieTime * 1000
      }
      movieTime = Math.max(0, (now - movieStart) / 1000)
    }
    if (movieTime >= 30) finishFilm()
    else draw(delta)
  } else if (mode === 'play' || mode === 'title') {
    time += delta
    if (mode === 'play') {
      if (musical)
        soundtrack(state.boss ? 'boss' : state.convoy || state.flight ? 'rush' : 'run', weather(state))
      pending += delta
      while (pending >= dt && mode === 'play') {
        pending -= dt
        const airborne = !!state.flight
        const events = step(state, dt, state.speed)
        if (airborne !== !!state.flight && pointer !== null) aim(lastPoint)
        let episode
        for (const e of events) {
          episode ||= cue(state, e)
          const medal = record(book, state, e)
          if (medal) scene.award(medal)
          scene.event(state, height, top, bottom, e)
          fx(e.type)
          if (e.type === 'dead') {
            pointer = null
            silence()
            mode = 'dead'
            restart = 5
            save()
            refresh()
          }
        }
        if (episode) showScene(episode)
      }
      saveTime += delta
      if (saveTime >= 2) {
        saveTime = 0
        save()
      }
    }
    draw(delta)
  } else if (mode === 'dead' && restart > 0) {
    const previous = Math.ceil(restart)
    restart -= delta
    if (previous !== Math.ceil(restart) && restart > 0)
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
