import {soldier} from './battalion.js';
// Möhrensturm sprite atlas. Shapes are filled on an integer grid; canvases are
// made lazily and shared by every instance of a sprite, including its hit mask.
const colors = {
  k: '#271c38', ink: '#422844',
  white: '#fff8e9', snow: '#fffef5', fur: '#ded4ee', shade: '#a59ac7',
  pink: '#ff9db7', rose: '#de638b', blush: '#ffc6d1',
  red: '#e34259', scar: '#9e254e', silk: '#ff7680',
  seed: '#fff1aa', gold: '#ffce67', amber: '#ee973e', ochre: '#ad5735',
  oat: '#ffac50', carrot: '#f97739', rusty: '#ba4342', zest: '#ffe080',
  leaf: '#8dda6a', lime: '#c9f484', fern: '#3e9973', pine: '#2b5961',
  wood: '#95543d', plank: '#cf8052', bark: '#59354a',
  steel: '#7589a9', dark: '#4e5077', ice: '#b5e3dd', cyan: '#68dbd7', aqua: '#449faf',
  dusk: '#51275f', grape: '#713389', jam: '#9947ad', violet: '#bb64ce', lilac: '#df95ef', bubble: '#f6c2f4',
  berry: '#a62c70', punch: '#e84f92', gum: '#ff80b6', candy: '#ffc1db',
};
const rgba = Object.fromEntries(Object.entries(colors).map(([name, hex]) => [name,
  [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16), 255]]));

// Inclusive, aliased polygon edges deliberately remain full pixels at slopes.
function grid(n) {
  const pixels = Array(n * n).fill(null);
  function d(c, ...xy) {
    for (let i = 0; i < xy.length; i += 2) {
      const x = xy[i], y = xy[i + 1];
      if (x >= 0 && y >= 0 && x < n && y < n) pixels[y * n + x] = c;
    }
  }
  function r(c, x, y, w, h = 1) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) d(c, i, j);
  }
  function l(c, x, y, a, b) {
    if (![x,y,a,b].every(Number.isInteger)) throw new Error(`Invalid sprite coordinates: ${x},${y},${a},${b}`);
    const dx = Math.abs(a - x), sx = x < a ? 1 : -1;
    const dy = -Math.abs(b - y), sy = y < b ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      d(c, x, y);
      if (x === a && y === b) break;
      const e = err * 2;
      if (e >= dy) { err += dy; x += sx; }
      if (e <= dx) { err += dx; y += sy; }
    }
  }
  function border(c, xy) {
    for (let i = 0; i < xy.length; i += 2) {
      const j = (i + 2) % xy.length;
      l(c, xy[i], xy[i + 1], xy[j], xy[j + 1]);
    }
  }
  function p(c, ...xy) {
    for (let y = 0; y < n; y++) {
      const crossings = [];
      for (let i = 0; i < xy.length; i += 2) {
        const j = (i + 2) % xy.length;
        if ((xy[i + 1] > y) !== (xy[j + 1] > y)) {
          crossings.push(xy[i] + (xy[j] - xy[i]) * (y - xy[i + 1]) / (xy[j + 1] - xy[i + 1]));
        }
      }
      crossings.sort((a, b) => a - b);
      for (let i = 0; i + 1 < crossings.length; i += 2) {
        const x = Math.ceil(crossings[i]);
        r(c, x, y, Math.floor(crossings[i + 1]) - x + 1);
      }
    }
    border(c, xy);
  }
  function o(c, ...xy) { p(c, ...xy); border('k', xy); }
  return { pixels, d, r, l, p, o };
}

const bounce = [0, -1, 0, 1];

function rabbit(g, f) {
  const { p, o, l, d, r } = g;
  const a = bounce[f];
  // Little kicking boots and a billowing scarf sit behind the white silhouette.
  o('shade', 7, 22, 10, 21, 12, 24 + a, 11, 26 + a, 7, 26 + a, 6, 25 + a);
  o('shade', 15, 21, 18, 21, 20, 25 - a, 19, 26 - a, 16, 26 - a);
  d('fur', 8, 24 + a, 18, 24 - a);
  o('red', 9, 15, 12, 17, 7, 22, 3, 22 + a, 1, 23 + a, 2, 20 + a, 1, 19 + a, 5, 19 + a);
  l('silk', 3, 20 + a, 6, 20);
  o('white', 9, 16, 17, 16, 21, 20, 19, 24, 16, 25, 10, 25, 7, 23, 7, 20);
  p('fur', 16, 18, 20, 20, 18, 23, 16, 24, 10, 24, 10, 22);
  o('white', 6, 20, 8, 20, 10, 22, 8, 24, 5, 23, 5, 21);
  o('fur', 13, 9, 14, 4 - a, 17, 1 - a, 20, 2 - a, 19, 6 - a, 17, 11);
  p('rose', 16, 8, 17, 4 - a, 19, 3 - a, 18, 7, 17, 9);
  o('white', 8, 10, 6, 5 + a, 6, 2 + a, 8, 1 + a, 10, 2 + a, 12, 6 + a, 12, 11);
  p('pink', 8, 3 + a, 9, 4 + a, 10, 6 + a, 10, 9, 9, 8, 8, 6 + a);
  d('snow', 7, 3 + a, 7, 4 + a);
  o('white', 7, 12, 9, 9, 15, 8, 18, 9, 21, 12, 21, 14, 23, 15, 22, 17, 18, 19, 11, 19, 7, 16);
  p('fur', 8, 14, 10, 16, 14, 17, 20, 17, 18, 18, 12, 18, 9, 16);
  l('snow', 10, 10, 14, 9);
  r('k', 18, 12, 2, 3); d('snow', 18, 12); d('rose', 22, 15);
  l('pink', 18, 16, 19, 16);
  o('red', 8, 16, 12, 18, 19, 17, 19, 20, 14, 21, 9, 20, 7, 18);
  l('silk', 9, 18, 12, 19); l('scar', 14, 20, 17, 19);
  // Crossbow: diagonal wooden stock, gold lugs and a loaded vertical bolt.
  o('wood', 18, 22, 22, 15, 25, 16, 22, 23, 20, 24);
  l('plank', 20, 22, 23, 17);
  o('amber', 17, 16, 18, 14, 23, 12, 26, 13, 27, 16, 25, 16, 23, 14, 20, 15, 19, 17);
  d('zest', 20, 14, 22, 13, 25, 14);
  o('carrot', 23, 9, 25, 12, 25, 14, 24, 15, 22, 14, 22, 12);
  d('oat', 23, 12); d('leaf', 24, 15, 23, 16);
  o('white', 19, 19, 21, 18, 22, 20, 21, 22, 19, 22, 18, 21);
  d('fur', 20, 21);
}

// Miniature pilot shared by the vehicles, sitting behind each cockpit rim.
function rider(g, x, y, f) {
  const P = (name, c, xy) => g[name](c, ...xy.map((v, i) => v + (i % 2 ? y : x)));
  const a = bounce[f];
  P('o', 'white', [0, 6, -1, 2 + a, 0, 0 + a, 2, 0 + a, 3, 4, 5, 4, 6, 0 - a, 8, 0 - a, 9, 2 - a, 8, 6, 10, 8, 10, 10, 8, 12, 1, 12, -1, 10, -1, 8]);
  P('l', 'pink', [1, 2 + a, 2, 4]); P('l', 'rose', [7, 2 - a, 7, 4]);
  P('p', 'fur', [0, 9, 3, 10, 9, 9, 8, 11, 2, 11]);
  P('o', 'red', [-1, 10, 2, 11, 7, 10, 9, 11, 8, 13, 0, 13, -2, 12]);
  P('d', 'k', [8, 8]); P('d', 'silk', [1, 12, 2, 12]);
}

function chariot(g, f) {
  const { p, o, r, l, d } = g;
  for (const x of [3, 26]) {
    o('bark', x + 1, 12, x + 4, 12, x + 6, 15, x + 6, 27, x + 4, 30, x + 1, 30, x - 1, 27, x - 1, 15);
    r('wood', x, 15, 3, 12);
    for (let y = 15 + f; y < 28; y += 4) r('plank', x, y, 4);
    r('gold', x, 21, 2, 2); d('ochre', x + 2, 22);
  }
  o('wood', 6, 11, 12, 9, 21, 9, 27, 11, 27, 25, 23, 31, 10, 31, 6, 27);
  o('amber', 16, 1, 20, 5, 24, 13, 25, 23, 21, 27, 12, 27, 8, 23, 9, 14, 12, 6);
  p('carrot', 16, 3, 19, 6, 23, 14, 23, 22, 21, 24, 17, 21, 14, 14);
  l('zest', 15, 5, 11, 13); r('rusty', 18, 9, 3); r('oat', 12, 13, 3);
  o('bark', 11, 19, 15, 16, 20, 16, 23, 19, 23, 26, 11, 26);
  rider(g, 12, 14, f);
  o('gold', 7, 22, 12, 25, 22, 25, 26, 22, 26, 27, 23, 31, 10, 31, 7, 28);
  p('amber', 8, 26, 12, 28, 22, 28, 25, 26, 24, 29, 22, 30, 11, 30);
  l('seed', 12, 26, 21, 26); d('zest', 8, 24, 25, 24);
  o('fern', 16, 26, 17, 26, 19, 28, 20, 32, 18, 31, 17, 29, 16, 31, 13, 32, 14, 28);
  d('lime', 16, 28, 15, 29, 18, 28);
}

function tank(g, f) {
  const { p, o, r, l, d } = g;
  for (const x of [2, 26]) {
    o('dark', x + 1, 8, x + 5, 8, x + 7, 11, x + 7, 30, x + 5, 33, x + 1, 33, x - 1, 29, x - 1, 12);
    r('steel', x, 12, 4, 17); r('dusk', x + 4, 12, 1, 18);
    for (let y = 11 + f; y <= 31; y += 4) {
      r('k', x, y, 6);
      r('ice', x + 1, y + 1, 2);
    }
  }
  o('ochre', 8, 10, 12, 7, 24, 7, 28, 10, 28, 29, 24, 33, 11, 33, 7, 29);
  o('gold', 8, 11, 12, 8, 23, 8, 27, 11, 27, 25, 24, 29, 11, 29, 8, 26);
  p('amber', 9, 20, 15, 22, 26, 18, 26, 25, 23, 28, 11, 28, 9, 25);
  l('seed', 10, 13, 12, 10); r('seed', 13, 9, 5);
  o('bark', 9, 25, 13, 24, 22, 24, 26, 26, 24, 30, 11, 30);
  rider(g, 13, 20, f);
  o('amber', 10, 15, 12, 12, 24, 12, 27, 15, 26, 21, 23, 25, 13, 25, 9, 22);
  p('ochre', 10, 20, 13, 22, 22, 22, 26, 18, 25, 21, 23, 24, 13, 24);
  d('seed', 11, 17, 12, 15, 24, 15, 25, 17, 13, 22, 23, 22);
  o('carrot', 17, 1, 19, 1, 21, 5, 22, 12, 22, 17, 20, 20, 16, 20, 14, 18, 14, 12, 15, 5);
  p('rusty', 19, 3, 20, 5, 21, 12, 21, 17, 19, 19, 16, 19, 18, 16);
  l('oat', 17, 4, 16, 11); r('rusty', 16, 9, 3); r('zest', 15, 14, 3);
  o('fern', 14, 17, 17, 17, 18, 19, 21, 17, 22, 18, 20, 21, 16, 21);
  d('lime', 16, 18, 20, 19);
  r('k', 8, 27, 3, 3); r('ice', 9, 28, 2); r('k', 25, 27, 3, 3); r('cyan', 25, 28, 2);
}

function airship(g, f) {
  const { p, o, r, l, d } = g;
  // Engines and propellers sit level with the sides of the gondola.
  for (const x of [5, 32]) {
    if (f % 2) {
      o('ice', x - 1, 18, x + 1, 18, x + 1, 27, x - 1, 27);
    } else {
      o('ice', x - 4, 21, x + 4, 21, x + 4, 23, x - 4, 23);
    }
    o('gold', x - 2, 22, x + 2, 22, x + 3, 24, x + 2, 27, x - 2, 27, x - 3, 25);
    d('seed', x - 1, 23); r('ochre', x - 1, 26, 3);
  }
  o('wood', 6, 24, 12, 22, 25, 22, 31, 24, 29, 27, 8, 27);
  o('amber', 11, 17, 26, 17, 26, 27, 29, 29, 28, 33, 24, 36, 13, 36, 9, 33, 8, 30, 11, 27);
  p('ochre', 10, 31, 15, 33, 25, 33, 28, 31, 27, 33, 24, 35, 13, 35);
  rider(g, 14, 21, f);
  l('bark', 10, 31, 13, 27); l('bark', 27, 31, 24, 27);
  o('carrot', 17, 1, 20, 1, 25, 4, 29, 9, 30, 15, 28, 21, 23, 25, 14, 25, 9, 21, 7, 16, 8, 9, 12, 4);
  p('rusty', 22, 4, 27, 8, 29, 14, 28, 19, 26, 22, 22, 24, 15, 24, 12, 22, 19, 22, 23, 19, 24, 14);
  p('oat', 16, 3, 19, 2, 15, 7, 13, 13, 13, 19, 15, 22, 12, 21, 9, 17, 9, 12, 12, 6);
  p('white', 16, 4, 13, 10, 12, 16, 12, 19, 10, 17, 10, 13, 12, 8);
  l('gold', 19, 4, 17, 7); d('seed', 17, 8);
  l('rusty', 14, 12, 20, 12); r('oat', 15, 13, 3); l('rusty', 19, 17, 24, 17);
  o('fern', 16, 22, 18, 25, 20, 22, 23, 21, 23, 26, 21, 29, 16, 29, 13, 26, 13, 22);
  l('leaf', 14, 23, 16, 26); l('lime', 21, 24, 20, 26);
  o('wood', 8, 30, 13, 32, 24, 32, 29, 30, 28, 33, 24, 35, 13, 35, 9, 33);
  d('gold', 13, 33, 16, 34, 21, 34, 24, 33);
  p('red', 17, 35, 21, 35, 22 + bounce[f], 37, 19, 36, 17, 37);
}

function mech(g, f) {
  const { p, o, r, l, d } = g;
  for (const [x, a] of [[6, bounce[f]], [22, -bounce[f]]]) {
    o('steel', x + 2, 23, x + 8, 23, x + 8, 32 + a, x + 10, 34 + a, x + 8, 36 + a, x + 1, 36 + a, x, 34 + a, x, 28);
    p('white', x + 1, 28, x + 6, 27, x + 6, 31 + a, x + 2, 33 + a, x + 1, 32 + a);
    r('dark', x + 2, 35 + a, 6); r('cyan', x + 2, 31 + a, 3);
  }
  o('shade', 11, 14, 25, 14, 29, 20, 27, 28, 22, 32, 14, 32, 9, 27, 8, 20);
  p('white', 11, 17, 23, 16, 25, 21, 22, 27, 18, 30, 14, 28, 11, 25, 10, 20);
  o('dark', 15, 23, 22, 23, 24, 25, 23, 28, 19, 30, 15, 28, 13, 26);
  o('aqua', 18, 24, 21, 24, 22, 26, 20, 28, 17, 28, 16, 26);
  r('cyan', 17, 25, 4); d('snow', 18, 25);
  o('fur', 4, 14, 9, 13, 12, 16, 12, 21, 9, 24, 4, 23, 1, 20, 1, 17);
  o('shade', 27, 14, 32, 13, 35, 16, 36, 20, 33, 24, 28, 24, 25, 21, 25, 17);
  p('white', 3, 17, 6, 14, 8, 14, 10, 16, 10, 18, 3, 19);
  p('white', 28, 16, 32, 14, 34, 16, 34, 18, 28, 19);
  o('carrot', 4, 12, 6, 12, 8, 17, 9, 24, 8, 29, 4, 30, 2, 27, 2, 19);
  p('rusty', 6, 16, 8, 23, 7, 28, 5, 29, 5, 24); l('oat', 4, 17, 3, 23); r('zest', 3, 20, 2);
  o('gold', 31, 16, 33, 15, 35, 17, 36, 22, 36, 28, 33, 31, 30, 29, 29, 24, 29, 20);
  p('ochre', 33, 17, 35, 20, 35, 28, 33, 29, 32, 27);
  l('seed', 31, 19, 30, 23); r('cyan', 30, 24, 2); d('ice', 30, 25);
  o('fur', 11, 12, 9, 7, 9, 2, 11, 0, 14, 2, 16, 7, 21, 7, 23, 2, 26, 1, 28, 3, 27, 8, 25, 12, 28, 15, 26, 20, 23, 22, 14, 22, 10, 19, 9, 15);
  p('white', 10, 3, 11, 1, 13, 3, 15, 8, 17, 9, 22, 8, 24, 3, 26, 2, 25, 8, 23, 11, 27, 15, 21, 17, 11, 16, 11, 14, 13, 12);
  l('rose', 11, 3, 13, 8); l('pink', 25, 4, 24, 8);
  o('dark', 11, 15, 15, 13, 22, 13, 26, 15, 25, 18, 21, 20, 15, 20, 12, 18);
  r('aqua', 13, 16, 11, 2); r('cyan', 14, 15, 3, 2); r('cyan', 21, 15, 3, 2);
  d('snow', 14, 15, 21, 15); d('gold', 17, 21, 20, 21);
}

function ultimate(g, f) {
  const { p, o, r, l, d } = g;
  const a = bounce[f];
  for (const s of [1, -1]) {
    const X = (x) => s === 1 ? x : 39 - x;
    const P = (name, color, ...xy) => g[name](color, ...xy.map((v, i) => i % 2 ? v : X(v)));
    P('o', 'ochre', 15, 16, 10, 12, 8, 9, 3, 6 + a, 2, 11 + a, 5, 16, 1, 14 + a, 1, 19 + a, 5, 23, 2, 22 + a, 4, 28, 9, 32, 14, 32, 18, 26);
    P('p', 'gold', 13, 17, 9, 13, 4, 8 + a, 4, 12 + a, 9, 19, 2, 16 + a, 2, 19 + a, 9, 26, 4, 24 + a, 6, 28, 11, 31, 15, 27);
    P('l', 'seed', 4, 9 + a, 10, 16); P('l', 'seed', 3, 18 + a, 8, 22);
    P('l', 'amber', 6, 27, 11, 30); P('d', 'white', 6, 11 + a, 11, 19);
  }
  o('red', 14, 21, 24, 21, 29, 30, 29, 38 + Math.min(a, 0), 24, 36, 21, 39, 19, 36, 15, 38 - Math.max(a, 0), 10, 38, 11, 29);
  p('scar', 24, 24, 26, 28, 28, 36, 24, 34, 21, 37, 20, 34, 20, 27);
  l('silk', 14, 28, 12, 35);
  o('gold', 15, 21, 23, 21, 27, 26, 25, 32, 21, 36, 17, 36, 13, 32, 12, 26);
  o('fur', 15, 23, 23, 23, 25, 27, 23, 31, 19, 33, 15, 31, 14, 27);
  p('white', 16, 24, 22, 24, 23, 28, 19, 30, 16, 28);
  o('gold', 18, 26, 20, 24, 22, 26, 20, 29); d('snow', 20, 26);
  o('gold', 12, 13, 10, 7, 10, 2, 12, 0, 15, 2, 17, 8, 20, 9, 22, 6, 24, 2, 27, 1, 29, 4, 28, 8, 25, 13, 28, 17, 26, 22, 22, 24, 15, 24, 11, 21, 10, 17);
  p('white', 11, 3, 12, 2, 14, 4, 16, 10, 18, 10, 16, 13, 12, 12, 12, 8);
  p('white', 25, 4, 27, 3, 27, 6, 25, 10, 23, 12, 21, 11);
  l('rose', 12, 4, 14, 9); l('rose', 26, 5, 24, 9);
  o('white', 13, 16, 16, 14, 20, 15, 24, 14, 26, 17, 25, 21, 21, 23, 16, 22, 12, 20);
  p('shade', 22, 17, 25, 16, 25, 20, 22, 22, 17, 22, 15, 21);
  o('red', 17, 13, 20, 10, 23, 13, 20, 17); d('zest', 20, 12, 19, 13); d('snow', 15, 17, 16, 16);
  r('k', 23, 17, 1, 3); d('silk', 24, 20);
  // Carrot lance with an emerald collar, offset from the crest.
  o('wood', 30, 14, 32, 14, 32, 27, 30, 32, 28, 30, 29, 23);
  l('gold', 30, 25, 29, 29);
  o('carrot', 33, 4, 35, 7, 35, 14, 33, 18, 30, 18, 28, 16, 28, 13, 30, 8);
  p('rusty', 34, 8, 34, 14, 32, 17, 30, 17, 32, 14); l('zest', 32, 8, 30, 12); r('oat', 30, 13, 2);
  o('fern', 28, 16, 31, 18, 34, 16, 35, 18, 32, 20, 29, 20, 27, 18);
  d('lime', 29, 18, 33, 18); o('white', 28, 23, 30, 22, 32, 24, 31, 26, 28, 26, 27, 25);
}

function goo(g, f, isPink = false) {
  const { p, o, l, d, r } = g;
  const a = bounce[f];
  const base = isPink ? 'punch' : 'jam', low = isPink ? 'berry' : 'grape';
  const hi = isPink ? 'gum' : 'violet', glint = isPink ? 'candy' : 'lilac';
  const peak = isPink
    ? [4, 12, 3, 5 + a, 7, 7 + a, 9, 10, 14, 8 + a, 18, 9, 22, 5 - a, 24, 5 - a, 23, 12]
    : [4, 14, 6, 10 + a, 10, 8 + a, 13, 5 + a, 17, 5 + a, 20, 7 + a, 22, 11];
  o(base, 2, 19, ...peak, 24, 14, 25, 19, 27, 21, 26, 24, 23, 25, 20, 24, 17, 26, 10, 26, 7, 24, 3, 24, 1, 22);
  p(low, 3, 20, 6, 22, 11, 23, 17, 23, 22, 21, 24, 17, 24, 20, 26, 21, 25, 23, 23, 24, 20, 23, 17, 25, 10, 25, 7, 23, 3, 23, 2, 22);
  p(hi, 4, 17, 7, 12, 10, 11, 14, 8 + a, 17, 8 + a, 20, 11, 18, 12, 13, 12, 10, 14, 6, 16, 5, 19);
  l(glint, 8, 12, 10, 11); l(glint, 13, 9 + a, 16, 7 + a);
  d(glint, 5, 16, 4, 18, 23, 19); d(hi, 5, 22, 6, 22, 9, 23, 23, 22);
  if (isPink) {
    l(glint, 5, 7 + a, 7, 9 + a); d('berry', 21, 10, 22, 9 - a);
    d('pink', 6, 19, 21, 19); r('gum', 12, 24, 2);
    p('k', 10, 19, 13, 20, 17, 20, 20, 18, 19, 21, 16, 23, 12, 22);
    d('white', 12, 20, 18, 20); d('silk', 15, 22, 16, 22);
  } else {
    p('k', 10, 21, 13, 19, 16, 19, 19, 21, 19, 22, 16, 21, 12, 22, 10, 22);
    d('white', 12, 20, 17, 20);
  }
  p('k', 6, 13, 12, 15, 13, 17, 11, 19, 8, 18, 7, 16);
  p('k', 15, 16, 20, 12, 21, 14, 20, 18, 17, 19, 15, 18);
  l('gold', 8, 15, 11, 17); d('seed', 8, 16, 9, 16);
  l('gold', 17, 17, 20, 14); d('seed', 19, 16, 18, 17);
}

function brute(g, f) {
  const { p, o, l, d, r } = g;
  goo(g, f);
  const a = bounce[f];
  o('dark', 4, 8, 8, 4 + a, 10, 3 + a, 19, 3 + a, 23, 6 + a, 25, 11, 23, 16, 20, 18, 15, 17, 12, 18, 7, 17, 4, 14);
  p('steel', 5, 9, 9, 5 + a, 12, 4 + a, 17, 4 + a, 20, 5 + a, 19, 8, 15, 10, 11, 10, 8, 13, 5, 12);
  l('ice', 7, 8, 10, 5 + a); r('steel', 20, 12, 4); d('ice', 12, 5 + a, 13, 5 + a);
  o('gold', 5, 10, 10, 10, 14, 12, 19, 10, 24, 10, 24, 13, 21, 15, 16, 16, 14, 18, 12, 16, 7, 14, 5, 13);
  p('ochre', 6, 12, 13, 14, 14, 16, 16, 14, 23, 12, 21, 14, 15, 16, 14, 17, 12, 15, 7, 13);
  r('seed', 7, 11, 3); d('seed', 19, 11, 20, 11);
  d('seed', 9, 16, 10, 16, 11, 17, 17, 17, 18, 16, 19, 16);
  o('fur', 4, 9, 2, 6, 2, 2 + a, 4, 5, 6, 6, 7, 9, 6, 11);
  o('shade', 22, 6, 25, 5, 26, 2 + a, 27, 3 + a, 27, 7, 25, 10, 23, 11, 21, 9);
  d('white', 3, 6, 4, 7, 5, 8); d('fur', 25, 7, 26, 5);
  o('steel', 2, 15, 6, 17, 7, 19, 6, 23, 3, 23, 0, 21, 0, 18);
  o('dark', 23, 16, 27, 17, 27, 21, 25, 23, 21, 23, 21, 20);
  d('ice', 2, 17, 4, 18, 23, 18); d('gold', 3, 21, 24, 21);
}

function flier(g, f) {
  const { p, o, l, d, r } = g;
  const a = [0, -3, -1, 3][f];
  for (const s of [1, -1]) {
    const P = (name, c, ...xy) => g[name](c, ...xy.map((v, i) => i % 2 ? v : s === 1 ? v : 27 - v));
    P('o', 'dusk', 9, 13, 6, 9 + a, 3, 6 + a, 0, 5 + a, 1, 12 + a, 0, 18 + a, 4, 16 + a, 5, 20 + a, 7, 17 + a, 10, 21);
    P('p', 'jam', 1, 7 + a, 5, 10 + a, 8, 14, 8, 17, 6, 16 + a, 5, 18 + a, 4, 14 + a, 1, 16 + a, 2, 12 + a);
    P('l', 'rose', 2, 9 + a, 7, 15); P('d', 'pink', 2, 8 + a);
  }
  o('grape', 7, 15, 9, 8, 11, 10, 16, 10, 19, 8, 21, 15, 21, 20, 23, 22, 21, 24, 18, 24, 16, 26, 11, 26, 9, 24, 6, 24, 5, 22, 7, 20);
  p('violet', 8, 14, 9, 11, 12, 12, 17, 11, 19, 12, 19, 15, 18, 16, 12, 16, 9, 19, 8, 21, 7, 22);
  l('lilac', 10, 13, 13, 12); d('bubble', 11, 12);
  p('jam', 8, 22, 12, 23, 16, 23, 20, 21, 21, 22, 19, 23, 16, 25, 11, 25, 10, 23);
  p('k', 8, 16, 12, 17, 13, 19, 11, 20, 9, 19); p('k', 15, 17, 19, 15, 20, 17, 19, 19, 16, 20, 15, 19);
  d('cyan', 9, 17, 10, 18, 11, 18, 16, 18, 17, 17, 18, 17);
  d('ice', 9, 17, 18, 17);
  r('k', 11, 21, 6, 2); d('white', 11, 21, 16, 21); d('rose', 13, 22, 14, 22);
}

function sovereignGoo(g, f, theme) {
  const { p, o, r, l, d } = g;
  const a = bounce[f];
  const [base, dark, hi, gleam] = theme;
  o(base, 2, 35, 4, 32, 6, 24, 11, 18 + a, 14, 16 + a, 24, 13 + a, 33, 16 + a, 39, 20 + a, 42, 26, 43, 32, 46, 36, 46, 41, 43, 43, 38, 43, 34, 41, 30, 44, 25, 45, 17, 44, 14, 42, 10, 43, 5, 42, 2, 40, 1, 38);
  p(dark, 3, 36, 7, 39, 11, 39, 15, 38, 23, 41, 30, 40, 36, 37, 40, 36, 41, 29, 42, 33, 45, 37, 45, 40, 42, 42, 38, 42, 34, 40, 29, 43, 24, 44, 17, 43, 14, 41, 10, 42, 6, 41, 3, 39);
  p(hi, 4, 34, 7, 27, 10, 21 + a, 16, 17 + a, 24, 15 + a, 33, 17 + a, 37, 21, 31, 23, 22, 22, 16, 23, 12, 27, 10, 33, 6, 36, 4, 37);
  p(gleam, 7, 28, 10, 23, 13, 21 + a, 15, 21 + a, 14, 23, 10, 26, 8, 30, 7, 30);
  l(hi, 5, 38, 8, 40); l(base, 19, 42, 25, 43); l(base, 37, 40, 42, 41);
  d(gleam, 6, 33, 38, 27, 40, 30); d(hi, 39, 38, 42, 37, 10, 41);
  r(hi, 9, 34, 2); d(hi, 36, 36, 37, 35);
}

function lordEyes(g, y, iris = 'gold') {
  const { p, l, d } = g;
  p('k', 10, y, 13, y, 21, y + 3, 22, y + 5, 21, y + 8, 18, y + 9, 14, y + 8, 11, y + 5);
  p('k', 25, y + 4, 34, y, 37, y, 36, y + 5, 33, y + 8, 29, y + 9, 26, y + 7);
  p(iris, 12, y + 2, 20, y + 5, 19, y + 7, 15, y + 7, 13, y + 5);
  p(iris, 27, y + 5, 35, y + 2, 34, y + 5, 32, y + 7, 29, y + 7);
  l('white', 13, y + 3, 15, y + 4); l('white', 33, y + 4, 34, y + 3);
  l('k', 18, y + 5, 18, y + 7); l('k', 30, y + 5, 30, y + 7);
  d('snow', 17, y + 5, 29, y + 5);
}

function royalslime(g, f) {
  const { p, o, r, l, d } = g;
  const a = bounce[f];
  sovereignGoo(g, f, ['jam', 'grape', 'violet', 'lilac']);
  // Fur-tipped royal ermine on slime shoulders.
  o('scar', 5, 19, 11, 15, 15, 16, 15, 21, 9, 27, 3, 28, 2, 25);
  o('scar', 34, 16, 40, 17, 44, 20, 45, 25, 43, 28, 37, 27, 33, 22);
  o('fur', 4, 24, 7, 23, 10, 24, 9, 27, 5, 29, 1, 28, 2, 26);
  o('fur', 39, 24, 42, 23, 46, 25, 47, 28, 44, 29, 40, 27);
  l('white', 3, 26, 7, 24); l('white', 41, 24, 44, 25);
  d('ink', 5, 27, 8, 25, 42, 26, 45, 27);
  lordEyes(g, 23 + Math.max(a, 0));
  p('k', 14, 36, 18, 33, 22, 34, 26, 34, 29, 33, 33, 35, 35, 39, 30, 37, 25, 39, 20, 39, 15, 40);
  p('berry', 16, 38, 20, 36, 26, 36, 30, 35, 32, 37, 27, 38, 22, 38);
  r('white', 18, 35, 3, 2); r('fur', 27, 35, 3, 2);
  d('pink', 10, 33, 11, 33, 36, 33, 37, 33);
  o('amber', 8, 8 + a, 12, 8 + a, 17, 13 + a, 21, 7 + a, 24, 3 + a, 27, 7 + a, 31, 13 + a, 36, 8 + a, 40, 8 + a, 39, 15 + a, 36, 22 + a, 11, 22 + a, 9, 17 + a);
  p('gold', 10, 10 + a, 13, 11 + a, 17, 15 + a, 22, 8 + a, 24, 5 + a, 26, 9 + a, 27, 15 + a, 31, 15 + a, 38, 10 + a, 35, 18 + a, 12, 18 + a);
  r('ochre', 13, 19 + a, 23, 2); r('seed', 13, 18 + a, 22);
  for (const [x, y] of [[9, 7], [24, 3], [39, 7]]) {
    o('gold', x, y - 2 + a, x + 2, y + a, x, y + 2 + a, x - 2, y + a);
    d('white', x, y + a);
  }
  o('aqua', 24, 10 + a, 29, 14 + a, 28, 18 + a, 24, 21 + a, 19, 18 + a, 19, 14 + a);
  p('cyan', 24, 12 + a, 27, 14 + a, 25, 17 + a, 21, 18 + a, 20, 15 + a);
  d('snow', 23, 14 + a, 22, 15 + a); d('red', 14, 16 + a, 34, 16 + a); d('silk', 13, 15 + a, 33, 15 + a);
}

function jester(g, f) {
  const { p, o, r, l, d } = g;
  const a = bounce[f];
  sovereignGoo(g, f, ['punch', 'berry', 'gum', 'candy']);
  lordEyes(g, 23, 'lime');
  o('ink', 10, 32, 15, 34, 20, 33, 26, 33, 33, 34, 37, 31, 36, 36, 32, 39, 25, 41, 19, 41, 13, 38);
  p('punch', 16, 38, 20, 36, 26, 37, 30, 36, 32, 38, 25, 40, 19, 40);
  p('white', 12, 34, 16, 35, 20, 34, 27, 34, 33, 35, 35, 34, 33, 36, 27, 36, 20, 36, 16, 37, 14, 36);
  d('shade', 16, 36, 21, 35, 28, 35, 33, 35);
  d('seed', 8, 31, 9, 30, 38, 31, 39, 29); d('candy', 7, 33, 39, 33);
  o('fern', 8, 9 + a, 13, 5 + a, 18, 6 + a, 23, 13, 25, 22, 14, 25, 8, 20, 9, 16, 6, 15 + a, 3, 17 + a, 3, 12 + a);
  p('leaf', 5, 12 + a, 11, 8 + a, 15, 7 + a, 19, 9 + a, 15, 10 + a, 12, 15, 15, 20, 13, 23, 9, 20, 10, 15, 6, 14 + a, 4, 15 + a);
  l('lime', 6, 12 + a, 11, 9 + a);
  o('berry', 18, 20, 18, 12, 20, 6 - a, 25, 1 - a, 30, 1 - a, 33, 4 - a, 33, 8 - a, 30, 7 - a, 27, 8 - a, 27, 13, 31, 20, 28, 24, 20, 24);
  p('gum', 19, 13, 21, 7 - a, 25, 3 - a, 30, 2 - a, 32, 4 - a, 26, 5 - a, 24, 9, 24, 14, 27, 19, 24, 22, 20, 21);
  l('candy', 22, 7 - a, 25, 4 - a);
  o('dark', 28, 17, 32, 10, 37, 8 + a, 42, 9 + a, 45, 13 + a, 45, 19 + a, 42, 17 + a, 40, 15 + a, 37, 16, 38, 20, 35, 24, 29, 25, 27, 22);
  p('aqua', 29, 18, 33, 11, 37, 9 + a, 41, 10 + a, 43, 13 + a, 38, 12 + a, 35, 13, 33, 18, 34, 21, 31, 24, 28, 22);
  l('cyan', 33, 12, 37, 10 + a);
  for (const [x, y] of [[4, 17 + a], [33, 8 - a], [44, 20 + a]]) {
    o('gold', x - 2, y - 1, x, y - 2, x + 2, y - 1, x + 2, y + 1, x, y + 2, x - 2, y + 1);
    d('seed', x - 1, y); d('ochre', x + 1, y + 1);
  }
  o('gold', 12, 22, 17, 21, 23, 22, 28, 21, 35, 22, 34, 25, 24, 26, 14, 25);
  d('amber', 16, 23, 23, 24, 32, 23); d('white', 19, 23, 26, 23);
}

function ironlord(g, f) {
  const { p, o, r, l, d } = g;
  const a = bounce[f];
  sovereignGoo(g, f, ['grape', 'dusk', 'jam', 'violet']);
  lordEyes(g, 25, 'oat');
  o('k', 16, 37, 20, 34, 27, 34, 32, 37, 32, 40, 27, 38, 21, 38, 16, 40);
  r('fur', 19, 36, 3, 2); r('white', 26, 36, 3, 2);
  o('dark', 4, 26, 9, 27, 13, 34, 11, 40, 8, 42, 2, 39, 0, 34, 1, 30);
  o('dark', 38, 27, 43, 26, 46, 29, 47, 34, 45, 39, 40, 41, 36, 39, 35, 33);
  p('steel', 2, 31, 5, 28, 8, 29, 11, 34, 6, 33, 3, 36, 1, 34);
  p('steel', 37, 34, 39, 29, 43, 28, 45, 30, 46, 33, 41, 32);
  d('gold', 3, 36, 7, 38, 41, 37, 44, 35);
  o('dark', 7, 18, 9, 12, 14, 8 + a, 20, 6 + a, 27, 6 + a, 34, 8 + a, 39, 12, 41, 19, 40, 26, 33, 27, 25, 30, 22, 30, 14, 27, 7, 26);
  p('steel', 8, 19, 11, 13, 16, 10 + a, 21, 8 + a, 27, 8 + a, 31, 10 + a, 30, 17, 25, 22, 17, 22, 12, 19, 9, 22);
  p('aqua', 23, 9 + a, 26, 9 + a, 31, 13, 29, 18, 24, 22, 20, 17, 20, 13);
  l('ice', 10, 18, 13, 13); l('ice', 15, 12, 19, 10 + a); l('cyan', 24, 11 + a, 21, 14);
  o('ochre', 8, 20, 16, 20, 24, 24, 32, 20, 40, 20, 40, 25, 34, 25, 26, 30, 22, 30, 14, 26, 8, 25);
  l('gold', 9, 21, 15, 21); l('gold', 16, 22, 23, 25); l('gold', 25, 25, 32, 21); l('gold', 33, 21, 39, 21);
  d('seed', 10, 22, 37, 22, 23, 27);
  for (const s of [1, -1]) {
    const P = (name, c, ...xy) => g[name](c, ...xy.map((v, i) => i % 2 ? v : s === 1 ? v : 47 - v));
    P('o', 'fur', 10, 20, 6, 19, 3, 14, 2, 7 + a, 4, 2 + a, 6, 8 + a, 9, 11, 13, 12, 16, 15, 15, 18);
    P('p', 'white', 3, 8 + a, 4, 5 + a, 5, 9 + a, 8, 12, 14, 14, 14, 16, 10, 16, 6, 14, 4, 12);
    P('l', 'shade', 6, 13, 9, 15); P('l', 'shade', 5, 14, 8, 17);
    P('p', 'ochre', 11, 14, 14, 15, 15, 16, 13, 18, 10, 19, 9, 18);
    P('d', 'gold', 12, 15, 11, 16);
  }
  d('ice', 9, 28, 6, 31, 39, 29); d('lilac', 14, 40, 33, 41);
}

function stormlord(g, f) {
  const { p, o, r, l, d } = g;
  const a = bounce[f];
  sovereignGoo(g, f, ['aqua', 'pine', 'cyan', 'ice']);
  o('dusk', 3, 30, 6, 21, 11, 14, 15, 11, 18, 8, 23, 4 + a, 26, 6 + a, 31, 11, 36, 12, 41, 18, 45, 29, 43, 35, 39, 38, 36, 35, 37, 30, 35, 24, 31, 21, 26, 23, 18, 22, 14, 23, 10, 27, 11, 35, 8, 39, 4, 37);
  p('grape', 4, 30, 8, 21, 12, 16, 16, 13, 19, 9, 23, 6 + a, 26, 8 + a, 26, 12, 33, 14, 39, 19, 40, 24, 35, 20, 30, 17, 25, 18, 21, 17, 16, 20, 11, 22, 7, 32, 6, 37, 5, 36);
  l('violet', 8, 24, 12, 18); l('violet', 13, 17, 17, 14); l('lilac', 19, 12, 22, 9 + a);
  l('gold', 6, 35, 8, 27); l('gold', 9, 26, 11, 23); l('amber', 12, 22, 15, 21);
  l('amber', 35, 21, 39, 26); l('ochre', 39, 27, 40, 35);
  lordEyes(g, 25, 'cyan');
  p('k', 15, 36, 19, 35, 23, 37, 28, 36, 33, 35, 32, 39, 28, 41, 22, 42, 17, 40);
  p('aqua', 19, 39, 23, 38, 26, 39, 29, 38, 27, 40, 22, 41);
  d('white', 17, 36, 18, 37, 30, 37, 31, 36);
  o('amber', 23, 11, 28, 13, 30, 17, 29, 21, 24, 25, 19, 22, 16, 18, 17, 14);
  o('aqua', 23, 13, 27, 15, 28, 18, 25, 22, 22, 22, 18, 18, 19, 15);
  p('cyan', 23, 14, 26, 16, 25, 19, 22, 21, 19, 18, 20, 15);
  p('ice', 23, 15, 22, 17, 25, 17, 22, 20, 22, 18, 20, 18);
  d('snow', 21, 16); d('seed', 18, 14, 25, 23, 27, 14);
  // Arcing motes blink in sequence rather than introducing semitransparent pixels.
  const x = [4, 8, 37, 42][f], y = [14, 10, 11, 16][f];
  d('aqua', x - 1, y, x + 1, y, x, y - 2, x, y + 2);
  d('ice', x, y, x, y - 1, x, y + 1);
  d('cyan', f < 2 ? 40 : 6, f % 2 ? 11 : 17);
}

function shot(g, f) {
  const { p, o, l, d, r } = g;
  const a = bounce[f];
  o('carrot', 10, 1, 11, 1, 13, 4, 14, 8, 15, 13, 13, 16, 8, 16, 6, 14, 7, 9, 8, 5);
  p('rusty', 12, 4, 13, 8, 14, 13, 12, 15, 8, 15, 11, 13, 12, 9);
  l('zest', 10, 4, 8, 10); l('oat', 8, 11, 7, 13);
  r('rusty', 9, 8, 3); r('oat', 10, 9, 2);
  r('rusty', 7, 12, 3); d('zest', 8, 13);
  o('fern', 8, 15, 10, 16, 13, 15, 15 + a, 17, 15 + a, 20, 12, 18, 12, 21, 10, 21, 9, 18, 6 + a, 20, 6 + a, 17);
  d('lime', 8 + a, 17, 10, 17); l('leaf', 11, 18, 11, 20); d('leaf', 13 + a, 17);
  if (f % 2 === 0) d('zest', 4, 15, 17, 16);
}

function portrait(g, f) {
  const { p, o, l, d, r } = g;
  const a = bounce[f];
  o('white', 7, 12, 4, 9, 3, 5 + a, 4, 2 + a, 7, 1 + a, 9, 3 + a, 10, 7, 10, 12);
  p('pink', 5, 4 + a, 7, 3 + a, 8, 5, 8, 10, 6, 8);
  l('snow', 4, 5 + a, 5, 3 + a);
  o('fur', 13, 12, 13, 7, 15, 2 - a, 18, 1 - a, 20, 3 - a, 20, 6, 18, 10, 16, 12);
  p('rose', 15, 10, 15, 6, 17, 3 - a, 18, 3 - a, 18, 6, 17, 9);
  l('white', 15, 5, 16, 3 - a);
  o('scar', 8, 17, 17, 17, 19, 20, 22, 21, 21, 23, 16, 22, 6, 23, 4, 22, 5, 19);
  p('red', 5, 21, 8, 19, 16, 19, 18, 20, 16, 22, 7, 22);
  l('silk', 6, 21, 9, 21); d('silk', 19, 21, 20, 22);
  o('white', 5, 13, 7, 10, 10, 9, 15, 9, 19, 11, 21, 14, 21, 17, 18, 20, 14, 21, 9, 21, 5, 19, 3, 17, 3, 15);
  p('fur', 4, 16, 6, 18, 9, 19, 15, 19, 18, 18, 20, 15, 20, 17, 17, 20, 9, 20, 5, 18);
  l('snow', 7, 12, 10, 10); d('snow', 11, 10, 12, 10);
  r('pink', 5, 16, 2); r('pink', 17, 16, 2);
  if (f === 3) {
    l('k', 7, 15, 8, 14); l('k', 15, 14, 16, 15);
  } else {
    r('k', 7, 13, 2, 3); r('k', 15, 13, 2, 3); d('snow', 7, 13, 15, 13);
  }
  r('rose', 11, 16, 2); d('k', 12, 17, 11, 18, 13, 18); d('snow', 9, 17, 15, 17, 12, 19);
}

const atlas = {
  soldier: Array.from({length:8},(_,id)=>[32,(g,f)=>soldier(g,f,id)]),
  hero: [[28, rabbit], [34, chariot], [36, tank], [38, airship], [38, mech], [40, ultimate]],
  enemy: [[28, goo], [28, (g, f) => goo(g, f, true)], [28, brute], [28, flier]],
  boss: [[48, royalslime], [48, jester], [48, ironlord], [48, stormlord]],
  shot: [[22, shot]],
  face: [[24, portrait]],
};
const cache = new Map();
const fps = { soldier: 8, hero: 8, enemy: 9, boss: 6, shot: 12, face: 3 };

function makeFrame(n, paint, f) {
  const g = grid(n);
  paint(g, f);
  // Two adjacent tiles: normal and solid-white with the exact same silhouette.
  const page = typeof OffscreenCanvas === 'function'
    ? new OffscreenCanvas(n * 2, n)
    : Object.assign(document.createElement('canvas'), { width: n * 2, height: n });
  const ctx = page.getContext('2d');
  const data = ctx.createImageData(n * 2, n);
  for (let i = 0; i < g.pixels.length; i++) {
    if (!g.pixels[i]) continue;
    const offset = (Math.floor(i / n) * n * 2 + i % n) * 4;
    const key=g.pixels[i];
    if(!rgba[key]) {
      if(!/^#[a-fA-F0-9]{6}$/.test(key))throw new Error('Invalid sprite color '+key);
      rgba[key]=[1,3,5].map(k=>parseInt(key.slice(k,k+2),16)).concat(255);
    }
    data.data.set(rgba[key], offset);
    data.data.set([255, 255, 255, 255], offset + n * 4);
  }
  ctx.putImageData(data, 0, 0);
  return page;
}

/** Draw a centered, nearest-neighbor sprite. x/y/size are canvas logical units;
 * time is elapsed seconds; flash is a white tint in [0,1]. Hero and carrot aim
 * toward -y; slime faces target +y. Context transform and alpha are preserved.
 */
export function drawSprite(ctx, kind, x, y, size, t, variant = 0, flash = 0) {
  if (!Object.hasOwn(atlas, kind) || !(size > 0)) return;
  const arts = atlas[kind];
  const index = Number.isInteger(variant) && variant >= 0 && variant < arts.length ? variant : 0;
  const [n, paint] = arts[index];
  // A portrait should wink occasionally, not every animation cycle.
  const step = Math.floor((Number.isFinite(t) ? t : 0) * fps[kind]);
  const f = kind === 'face' ? (step % 17 === 16 ? 3 : (step % 2 + 2) % 2) : (step % 4 + 4) % 4;
  const key = `${kind}/${index}/${f}`;
  let page = cache.get(key);
  if (!page) {
    page = makeFrame(n, paint, f);
    cache.set(key, page);
  }
  const left = x - size / 2, top = y - size / 2;
  const white = Math.max(0, Math.min(1, flash)) || 0;
  if (!white && !ctx.imageSmoothingEnabled) {
    ctx.drawImage(page, 0, 0, n, n, left, top, size, size);
    return;
  }
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  if (white !== 1) ctx.drawImage(page, 0, 0, n, n, left, top, size, size);
  if (white > 0) {
    ctx.globalAlpha *= white;
    ctx.drawImage(page, n, 0, n, n, left, top, size, size);
  }
  ctx.restore();
}
