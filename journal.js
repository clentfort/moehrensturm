import { drawSprite } from './sprites.js'

const entries = [
  ['Spießgoblin', 'Rückt in dichten Reihen an. Ein Treffer in der Mitte erwischt auch seine Nachbarn.'],
  [
    'Käpt’n Knochen',
    'Zielt mit der Pistole. Folge der roten Linie und fang die Kugel mit einem Schuss ab.',
  ],
  ['Eisenhorn', 'Der Schild schluckt den ersten Streiftreffer. Ziele direkt auf den Ritter.'],
  ['Irrlicht', 'Lädt am Stab eine violette Kugel auf. Ein Torblitz kann den Zauber unterbrechen.'],
  ['Knallkürbis', 'Schleudert brennende Bomben. Ziele auf die Lunte, bevor die Bombe durchbricht.'],
  ['Frostwolf', 'Seine Armbrust ist schneller als die Kanonen. Wechsle früh auf seine Spur.'],
  ['Keilerkönig', 'Schwingt die goldene Axt und stürmt auf den letzten Metern vor.'],
  ['Laufkanone', 'Der Rückstoß erklärt ihre kurzen Beine. Jede Kanonenkugel kostet ein halbes Herz.'],
]
const medals = [
  ['Goldrausch', 'Alle 20 Tore in einer Serie', 'perfect'],
  ['Ausbrecher', 'Die Mauer knacken', 'breakout'],
  ['Königsmörder', 'Einen Boss besiegen', 'win'],
  ['Weltenbummler', 'Beide Abzweige sehen', 'both'],
]

export function record(book, s, event) {
  book.units = (book.units || 0) | (s.bestiary || 0)
  book.bridge = Math.max(book.bridge || 1, s.chapter + 1)
  book.kills = Math.max(book.kills || 0, s.kills)
  if (!event || !['tally', 'breakout', 'win', 'branch'].includes(event.type)) return
  const fresh = medals.filter(([, , id]) => !book[id])
  if (event.type === 'tally' && event.count === 20) book.perfect = true
  if (event.type === 'breakout' || event.type === 'win') book[event.type] = true
  if (event.type === 'branch') {
    book[event.route] = true
    book.both = book.ice && book.fire
  }
  return fresh.find(([, , id]) => book[id])?.[0]
}

export function openBook(book) {
  const dialog = document.querySelector('#journal'),
    grid = dialog.querySelector('#bestiary')
  const found = (i) => Boolean(book.units & (1 << i))
  const list = entries.map((_, i) => i).filter(found)
  dialog.querySelector('#records').textContent =
    `Brücke ${book.bridge || 1} · ${(book.kills || 0).toLocaleString('de-DE')} besiegt · ${list.length}/8 Arten`
  const large = dialog.querySelector('#entry canvas').getContext('2d')
  const select = (i) => {
    for (const [j, el] of [...grid.children].entries()) el.setAttribute('aria-pressed', String(i === j))
    const [name, info] = found(i)
      ? entries[i]
      : ['Unbekannt', 'Besiege diesen Anführer, um seinen Eintrag freizuschalten.']
    dialog.querySelector('h3').textContent = name
    dialog.querySelector('#entry span').textContent = info
    large.clearRect(0, 0, 96, 96)
    if (found(i)) drawSprite(large, 'soldier', 48, 48, 96, 0, i)
    else drawSprite(large, 'face', 48, 48, 86, 0)
  }
  grid.replaceChildren()
  entries.forEach(([name], i) => {
    const b = document.createElement('button')
    b.setAttribute('aria-label', found(i) ? name : `Unbekannt ${i + 1}`)
    if (found(i)) {
      const c = document.createElement('canvas')
      c.width = c.height = 64
      b.append(c)
      drawSprite(c.getContext('2d'), 'soldier', 32, 32, 64, 0, i)
    } else b.textContent = '?'
    b.onclick = () => select(i)
    grid.append(b)
  })
  select(list[0] ?? 0)
  dialog.querySelector('#medals').replaceChildren(
    ...medals.map(([name, task, key]) => {
      const el = document.createElement(book[key] ? 'b' : 'div'),
        sub = document.createElement('small')
      el.textContent = (book[key] ? '★ ' : '☆ ') + name
      sub.textContent = task
      el.append(sub)
      return el
    }),
  )
  dialog.querySelector('#close').onclick = () => dialog.close()
  dialog.showModal()
}
