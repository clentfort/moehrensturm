export const units = ['Hase', 'Möhrenwagen', 'Rübenpanzer', 'Luftschiff', 'Hasen-Mech', 'Möhren-Titan']
export function compact(n, offset = 0) {
  if (offset || n >= 1e15) {
    const [digits, exp] = n.toExponential(1).split('e')
    return digits.replace('.0', '').replace('.', ',') + 'e' + (+exp + offset)
  }
  if (n < 10000) return String(Math.round(n))
  const exp = Math.floor(Math.log10(n) / 3) * 3
  const suffix = { 3: 'k', 6: 'M', 9: 'G', 12: 'T' }[exp]
  return String(Math.floor((n / 10 ** exp) * 10) / 10).replace('.', ',') + suffix
}
export function gateText(g) {
  if (['guard', 'frost', 'salvo'].includes(g.type))
    return { guard: 'Schild', frost: 'Eis', salvo: 'Feuer' }[g.type]
  if (g.type === 'wide') return '+2'
  return (g.type === 'mul' ? '×' : '+') + compact(g.value, g.exponent)
}
