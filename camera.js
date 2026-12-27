// The ground is a trapezoid. Simulation coordinates stay in lanes and fractions
// of the trip; projection and touch picking share the same width at each depth.
const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x))
const smooth = (p) => p * p * (3 - 2 * p)
export function view(s, h, top, bottom) {
  const cy = (h + top + 65 - bottom) / 2
  const full = h - top - bottom - 65
  const turn = s.phase === 'turn' ? smooth(clamp((s.turnTime - 0.18) / 1.15, 0, 1)) : 0
  const a = (((s.chapter % 4) + turn) * Math.PI) / 2
  const side = Math.abs(Math.sin(a))
  const depth = !s.flat && s.phase !== 'turn'
  const width = 384 + (full - 384) * side
  const length = full + (384 - full) * side
  const road = Math.round(
    depth ? Math.min(width - 32, 346 + side * 158) : 264 + (Math.min(396, full - 76) - 264) * side,
  )
  const start = -length / 2 + (depth ? Math.min(184, length * 0.235) : 24)
  const end = length / 2 - (110 - 39 * side)
  const dx = road / s.lanes
  const far = depth ? (s.lanes === 7 ? 0.64 : s.lanes === 5 ? 0.53 : 0.4) : 1
  const scaleAt = (y) => far + (1 - far) * clamp((y - start) / (end - start), 0, 1.22)
  const y = (p) => start + (end - start) * (depth ? p * (0.79 + 0.21 * p) : p)
  const x = (lane, p = 1) => (lane - (s.lanes - 1) / 2) * dx * scaleAt(y(p))
  return {
    a,
    cy,
    road,
    side,
    start,
    end,
    dx,
    turn,
    x,
    y,
    depth,
    length,
    width,
    scaleAt,
    screen: (x, y) => [192 + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)],
  }
}
export function aimedLane(s, h, top, bottom, x, y) {
  const v = view(s, h, top, bottom)
  const across = (x - 192) * Math.cos(v.a) + (y - v.cy) * Math.sin(v.a)
  const along = -(x - 192) * Math.sin(v.a) + (y - v.cy) * Math.cos(v.a)
  const span = v.dx * v.scaleAt(Math.min(v.end, along))
  return clamp(Math.floor(across / span + s.lanes / 2), 0, s.lanes - 1)
}
