import { film } from './film.js'

const captions = [
  [1.1, 4.7, 'In Grünfurt war Erntetag.'],
  [7.95, 10.25, 'König Glibber verlangte Tribut.'],
  [10.5, 12.95, 'Die ganze Ernte.'],
  [13.32, 14.96, 'Ein Hase sagte:'],
  [15.4, 16.8, '»Nö.«'],
]
// An explicit replay in reduced-motion mode shows a narrated storyboard.
const stills = [
  [0, 2.4],
  [4.7, 5.6],
  [6.3, 6.8],
  [7.5, 9.5],
  [10.3, 12],
  [13.125, 14],
  [15, 15.7],
  [16.875, 17.6],
  [18.75, 19.5],
  [20.625, 21.6],
  [22.5, 23.2],
  [24.375, 25.5],
  [26.25, 28.5],
]
let screen
// The same low-resolution animation is used for live playback and the video
// master. Captions are drawn at display resolution, clear of the skip button.
export function cinema(ctx, t, w, h, reduced = false) {
  if (!screen) {
    screen = document.createElement('canvas')
    screen.width = 192
    screen.height = 352
  }
  film(screen.getContext('2d'), reduced ? stills.filter(([a]) => a <= t).at(-1)[1] : t)
  const scale = Math.min(w / 192, h / 352)
  const y = (h - 352 * scale) / 2
  ctx.save()
  ctx.fillStyle = '#160e24'
  ctx.fillRect(0, 0, w, h)
  ctx.imageSmoothingEnabled = false
  ctx.drawImage(screen, (w - 192 * scale) / 2, y, 192 * scale, 352 * scale)
  let caption = ''
  for (const [a, b, text] of captions) {
    if (t < a || t >= b) continue
    caption = text
    const big = text === '»Nö.«'
    ctx.globalAlpha = Math.min(1, (t - a) * 8, (b - t) * 8)
    ctx.font = `${scale * (big ? 26 : 15)}px Jersey,monospace`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.lineJoin = 'round'
    ctx.lineWidth = scale * 3
    ctx.strokeStyle = '#211532'
    ctx.fillStyle = big ? '#ffde56' : '#fff7dd'
    ctx.strokeText(text, w / 2, y + scale * 303, scale * 177)
    ctx.fillText(text, w / 2, y + scale * 302, scale * 177)
  }
  ctx.restore()
  return caption
}
