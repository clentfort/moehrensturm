import { episodes } from './episodes.js'
import { drawSprite } from './sprites.js'
import { horizon } from './horizon.js'

const cast = {
  Hase: ['face', 0],
  Glibber: ['boss', 0],
  Narr: ['boss', 1],
  Eisenkönig: ['boss', 2],
  Sturmkönig: ['boss', 3],
  'Käpt’n Knochen': ['soldier', 1],
  Frostwolf: ['soldier', 5],
}
const chapters = ['Die letzte Ernte', 'Gezinkte Karten', 'Flaschenpost', 'Das Siegel']
export function cue(s, e) {
  if (e.type === 'tally' && s.flight) return 'flight'
  if (e.type === 'fork') return 'fork'
  if (e.type === 'branch' && e.route === 'dead') return 'dead'
  if (e.type === 'boss' || e.type === 'win') return e.type + (s.chapter % 4)
  if (e.type === 'runway' && s.chapterTime < 26 && s.chapter % 4) return 'chapter' + (s.chapter % 4)
}

export function dialogue(root, reduced, finish) {
  const c = root.querySelector('canvas').getContext('2d')
  const next = root.querySelector('#next'),
    words = root.querySelector('#words')
  let lines, index, elapsed, speaker, line, scene, tile, lastFrame, printed
  function page() {
    ;[speaker, line] = lines[index]
    elapsed = 0
    printed = 0
    lastFrame = -1
    root.querySelector('#speaker').textContent = speaker
    root.querySelector('#number').textContent = `${index + 1} / ${lines.length}`
    words.textContent = ''
    root.querySelector('#spoken').textContent = speaker + ': ' + line
    tick(0)
  }
  function start(id, s, resume) {
    lines = episodes[id]
    index = lines[resume] ? resume : 0
    scene = id
    const place = s.chapter % 4
    root.querySelector('#chapter').textContent =
      id === 'flight' ? 'Sonderflug · Luftpost' : `${place + 1}  ·  ${chapters[place]}`
    tile = document.createElement('canvas')
    tile.width = 192
    tile.height = 120
    horizon(tile.getContext('2d'), place)
    page()
    next.focus({ preventScroll: true })
  }
  function advance() {
    if (printed < line.length) {
      printed = line.length
      words.textContent = line
      return
    }
    if (++index === lines.length) finish(scene)
    else page()
  }
  function tick(dt) {
    elapsed += dt
    const n = reduced ? line.length : Math.max(printed, Math.min(line.length, Math.floor(elapsed * 36)))
    if (n !== printed) {
      words.textContent = line.slice(0, n)
      printed = n
    }
    const frame = reduced ? 0 : Math.floor(elapsed * 10)
    if (frame === lastFrame) return
    lastFrame = frame
    const t = frame / 10,
      hero = speaker === 'Hase'
    const guest = lines.find(([name]) => name !== 'Hase')[0]
    c.imageSmoothingEnabled = false
    c.drawImage(tile, 0, 0, 384, 240)
    c.fillStyle = '#180d3155'
    c.fillRect(0, 0, 384, 240)
    c.fillStyle = '#382443'
    c.fillRect(0, 204, 384, 36)
    c.fillStyle = '#ffa642'
    c.fillRect(0, 205, 384, 4)
    for (const front of [false, true]) {
      const bunny = hero === front
      const [kind, variant] = cast[front ? speaker : bunny ? 'Hase' : guest]
      const size = front ? 174 : 109,
        x = bunny ? 98 : 285,
        y = front ? 143 : 168
      c.globalAlpha = front ? 1 : 0.64
      c.fillStyle = '#271838'
      c.fillRect(x - size * 0.39, 205, size * 0.78, 12)
      drawSprite(c, kind, x, y + (front ? Math.sin(7 * t) * 4 : 0), size, t, variant)
      c.globalAlpha = 1
      if (front) {
        c.fillStyle = '#ffdf55'
        for (let i = 0; i < 5; i++) c.fillRect(x - 13 + 3 * i, 24 + 4 * i, 26 - i * 6, 5)
      }
    }
  }
  next.onclick = advance
  root.querySelector('#pass').onclick = () => finish(scene)
  return { start, tick, advance, page: () => index, skip: () => finish(scene) }
}
