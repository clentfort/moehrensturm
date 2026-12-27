// Möhrensturm — the river and timberwork, painted at 1/2 logical resolution.
// A fixed shoreline atlas per season keeps scrolling to a few nearest-neighbor blits.
const P = '#271c38';
const SIZE = 256, TALL = 768, DECK = 240, RAIL = 8, PIX = 2;
const worlds = [], bridges = new Map();
const colors = [
  {water:['#215d68','#267984','#288b8e','#319f9b','#48b6a5','#69cbb1','#acedd1'],
   bank:['#25434b','#416554','#646952','#8a8861','#4d7447','#5c8a47','#749d47','#8aab4e'],
   leaf:['#233d3b','#285548','#3e7950','#599b51','#86bc53','#b6d266'],
   leaf2:['#283d41','#316047','#507e46','#799f43','#a4bc4c','#d2d36e'],
   pine:['#26373f','#285044','#306c53','#478854','#65a75c','#9cbd69'],
   stone:['#354c50','#527471','#779089','#98b3a1'], pad:['#315e54','#4b8c5c','#6eb56d'],
   tuft:['#527041','#446946','#a7ba61'], flora:['#fff1c0','#f7a5a9','#dbbbf8','#f8c460'],
   wood:['#603742','#875041','#a6603c','#af6d42','#b77546','#bd7e49','#ca8a50','#d79b5e','#f2bf7c','#fbe5ac']},
  {water:['#245562','#286d7a','#2e8290','#3d929c','#59a6aa','#80bdba','#c5e1cf'],
   bank:['#38414c','#755b4d','#8a674e','#ad8b59','#856742','#ab8049','#bf9452','#cda756'],
   leaf:['#4b2d42','#814039','#b25430','#d97735','#f1a749','#ffcf69'],
   leaf2:['#503b3c','#80513c','#a97837','#d3a048','#e9c451','#f6dd79'],
   pine:['#433540','#695040','#926344','#b78248','#cc9a48','#eabd66'],
   stone:['#4b4951','#6b7778','#8e9690','#b6b5a2'], pad:['#5c6349','#8c8a4a','#b9ac58'],
   tuft:['#855b43','#916842','#edbc67'], flora:['#fff1b7','#fed182','#e78b5e','#a54f50'],
   wood:['#653944','#884d3d','#a15a38','#ab6339','#b76c3e','#be7542','#cd854b','#db9257','#f6bb75','#ffe1a0']},
  {water:['#305975','#3a7289','#4f8d9f','#62a5b2','#7ec0ca','#a7d8d9','#e3ffff'],
   bank:['#526784','#708fa6','#8fb3c1','#b6d0d5','#a5bfcf','#b9d1da','#d2e3e5','#dceceb'],
   leaf:['#304059','#43627a','#679393','#a0bdc6','#c9dee0','#f2f7e9'],
   leaf2:['#343e59','#4b677e','#77959f','#a8c6cf','#dcf0eb','#f6f9ed'],
   pine:['#30415a','#405f75','#688d99','#93b3c0','#d3e8e8','#f8f8e9'],
   stone:['#526076','#657f93','#a9bccd','#dcebed'], pad:['#769bad','#96b6c6','#c7e2e7'],
   tuft:['#8daaba','#6c8c9d','#edf8ef'], flora:['#fff9e9','#d0bfee','#c8ebf1','#f4e3a9'],
   wood:['#5d4352','#7d5658','#9b6a57','#aa785e','#b07b60','#b88467','#c69171','#d0a180','#e7c2a0','#fff0d3']},
  {water:['#212c56','#273e6a','#2b517c','#326688','#40839f','#6ab2bd','#c0f5da'],
   bank:['#232b4b','#353858','#47485d','#646575','#314453','#3a555e','#426668','#52766f'],
   leaf:['#262c47','#34435b','#38586c','#477b7d','#66a18e','#9ac19a'],
   leaf2:['#302a46','#423b58','#5a5777','#72728e','#8d919e','#b9aeb6'],
   pine:['#212642','#293853','#3b5765','#4a7274','#669291','#84b19c'],
   stone:['#2c3457','#455679','#647695','#93a4ad'], pad:['#254d64','#396d79','#53969d'],
   tuft:['#364b60','#2c3f59','#6b9989'], flora:['#c9e7fc','#b789ca','#9cace8','#ffe799'],
   wood:['#3b2b48','#554057','#675060','#705767','#785d6b','#816771','#8f7278','#a07f82','#c9a298','#e0c3ab']},
];

const tau = Math.PI * 2;
const mod = (x, n) => ((x % n) + n) % n;
const range = (r, a, b) => a + Math.floor(r() * (b + 1 - a));
function random(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ seed >>> 15, seed | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function canvas(w, h) {
  const c = typeof OffscreenCanvas === 'function' ? new OffscreenCanvas(w, h) : document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}
function box(c, color, x, y, w = 1, h = 1) {
  if (w <= 0 || h <= 0) return;
  c.fillStyle = color;
  c.fillRect(Math.round(x), Math.round(y), w, h);
}
// Scan-convert the hand-designed sprite masks instead of antialiasing diagonals.
function stamp(c, color, mask, x, y, w, h) {
  if (w < 1 || h < 1) return;
  c.fillStyle = color;
  x = Math.round(x); y = Math.round(y);
  w = Math.round(w); h = Math.round(h);
  const hits = [];
  for (let sy = 0; sy < h; sy++) {
    hits.length = 0;
    const fy = (sy + .5) * 16 / h;
    for (let i = 0, j = mask.length - 2; i < mask.length; j = i, i += 2) {
      const yi = mask[i + 1], yj = mask[j + 1];
      if ((yi > fy) !== (yj > fy)) hits.push(mask[i] + (fy - yi) * (mask[j] - mask[i]) / (yj - yi));
    }
    hits.sort((a, b) => a - b);
    for (let i = 0; i + 1 < hits.length; i += 2) {
      const a = Math.round(hits[i] * w / 16), b = Math.round(hits[i + 1] * w / 16);
      if (b > a) c.fillRect(x + a, y + sy, b - a, 1);
    }
  }
}
const SHADOW = [0,7,3,3,8,1,13,3,16,7,16,10,12,14,7,16,3,14,0,10];
const CROWN = [0,7,2,7,2,4,4,4,4,2,7,2,7,0,11,0,11,2,14,2,14,5,16,5,16,12,14,12,14,14,11,14,11,16,5,16,5,14,2,14,2,12,0,12];
const CLUMP = [0,7,2,7,2,4,5,4,5,1,11,1,11,3,14,3,14,6,16,6,16,11,12,11,12,15,7,15,7,13,3,13,3,11,0,11];
const SPRUCE = [7,0,9,0,9,3,11,6,13,8,11,8,14,11,16,12,16,14,13,14,13,16,9,15,7,16,3,15,0,15,0,13,3,10,1,10,4,7,3,7,6,4];
const SNOWCAP = [7,0,10,0,10,3,13,5,15,9,14,12,11,10,9,13,7,11,4,16,1,14,0,11,3,7,5,4];
const ROCK = [0,9,2,4,5,4,5,1,11,1,14,5,16,10,14,14,10,16,4,16,2,13,0,13];
const PAD = [0,6,2,2,6,0,10,0,14,3,11,7,16,7,16,12,12,16,5,16,1,13,0,10];
const PATCH = [0,6,2,6,2,3,6,3,6,0,11,0,11,2,14,2,14,5,16,5,16,11,13,11,13,14,9,14,9,16,6,16,6,13,2,13,2,11,0,11];

function stone(c, x, y, w, h, m, wet) {
  const a = x - (w >> 1), b = y - h + 2;
  stamp(c, wet ? m.water[0] : m.bank[1], SHADOW, a-1, y-2, w+3, 5);
  stamp(c, P, ROCK, a, b, w, h);
  stamp(c, m.stone[0], ROCK, a+1, b+1, w-2, h-2);
  stamp(c, m.stone[1], ROCK, a+1, b+1, w-3, h-4);
  stamp(c, m.stone[2], PATCH, a+2, b+1, w-5, Math.max(2, h-6));
  box(c, m.stone[3], a+(w >> 2), b+2, Math.max(1, w >> 2));
  if (w > 10) box(c, m.bank[6], a+2, b+(h>>1), 3);
  if (wet) box(c, m.water[4], a-2, y+1, w+2);
}
function tuft(c, x, y, m, r, bloom) {
  box(c, m.tuft[0], x-2,y+2,6);
  box(c, m.tuft[1], x-1,y,1,2);
  box(c, m.tuft[1], x+1,y-2,1,4);
  box(c, m.tuft[1], x+3,y-1,1,3);
  box(c, m.tuft[2], x,y-2);
  box(c, m.tuft[2], x+2,y,1,2);
  if (bloom) {
    const color = m.flora[range(r,0,3)];
    box(c, color, x-2,y-1,2);
    box(c, color, x,y-3,3);
    box(c, m.flora[0], x+1,y-4);
    if (r() < .7) box(c, color, x+3,y-2,2);
  }
}
function reed(c,x,y,m) {
  box(c,m.water[4],x-4,y+1,11);
  box(c,m.water[0],x-2,y,7);
  box(c,m.bank[4],x-2,y-5,1,5);
  box(c,m.bank[4],x+4,y-8,1,7);
  box(c,m.tuft[2],x-1,y-3,1,3);
  box(c,m.tuft[2],x+2,y-7,1,7);
  box(c,m.tuft[1],x+1,y-12,1,9);
  box(c,m.wood[2],x+1,y-13,2,4);
  box(c,m.wood[8],x+1,y-13,1,2);
}
function lily(c,x,y,m,r,bloom) {
  const w = range(r,6,12), h = range(r,4,7);
  stamp(c,m.water[0],PAD,x,y+1,w,h);
  stamp(c,m.pad[0],PAD,x,y,w,h);
  stamp(c,m.pad[1],PAD,x,y,w-1,h-1);
  box(c,m.pad[2],x+2,y+1,w>>2);
  if (bloom) {
    const a = x+(w>>1)-1, b = y+1;
    box(c, m.bank[0], a-2,b,6,2);
    box(c, m.flora[1], a-1,b-1,5,2);
    box(c, m.flora[0], a,b-2,3);
    box(c, m.flora[3], a+1,b-1);
  }
}
function ice(c,x,y,m,r) {
  const w = range(r,6,12), h = range(r,3,7);
  stamp(c,m.water[1],ROCK,x,y+1,w,h);
  stamp(c,m.water[4],ROCK,x,y,w,h);
  stamp(c,m.water[5],ROCK,x,y,w-1,h-1);
  box(c,m.water[6],x+2,y+1,w>>2);
}
function blossom(c,x,y,m) {
  box(c,m.flora[1], x,y,3);
  box(c,m.flora[1], x+1,y-1,1,3);
  box(c,m.flora[0], x+1,y);
}
function tree(c,x,y,w,h,m,kind,r,season) {
  const a = kind === 2 ? m.pine : kind === 1 ? m.leaf2 : m.leaf;
  const l = x-(w>>1), top = y-h;
  stamp(c,m.bank[1],SHADOW,l+4,y-8,w+5,14);
  stamp(c,m.bank[0],SHADOW,x-7,y-4,17,7);
  stamp(c,P,ROCK,x-5,y-7,11,10);
  box(c,m.wood[0],x-3,y-13,7,15);
  box(c,m.wood[4],x-3,y-14,4,15);
  box(c,m.wood[7],x-3,y-6,1,5);
  box(c,m.wood[3],x-5,y,3);
  if (kind === 2) {
    for (let j = 0; j < 3; j++) {
      const ww = w - j * Math.round(w*.22), hh = Math.round(h*(.55 - j*.025));
      const xx = x-(ww>>1), yy = top+Math.round(h * (.36 - j*.18));
      stamp(c,P,SPRUCE,xx,yy,ww,hh);
      stamp(c,a[1],SPRUCE,xx+1,yy+1,ww-2,hh-3);
      stamp(c,a[2],SPRUCE,xx+1,yy+1,ww-6,hh-5);
      stamp(c,a[3],SNOWCAP,xx+2,yy+1,ww-8,hh-8);
      stamp(c,a[4],SNOWCAP,xx+3+j,yy+1,ww-11,Math.round(hh*.5));
      if (season === 2) stamp(c,a[5],SNOWCAP,xx+3+j,yy+1,ww-13,Math.round(hh*.3));
    }
  } else {
    const hh = h-7;
    stamp(c,P,CROWN,l,top+3,w,hh-3);
    stamp(c,a[0],CROWN,l+1,top+1,w-2,hh-2);
    stamp(c,a[1],CROWN,l+1,top,w-4,hh-4);
    for (const [ox,oy,sx,sy] of [[.5,.43,.47,.54],[.06,.39,.53,.52],[.45,.16,.51,.55],[.03,.12,.52,.52],[.23,0,.53,.53]]) {
      const xx = l+Math.round(ox*w)+range(r,-1,1), yy = top+Math.round(oy*hh)+range(r,-1,1);
      const ww = Math.round(sx*w), ht = Math.round(sy*hh);
      stamp(c,a[1],CLUMP,xx,yy+1,ww,ht);
      stamp(c,a[2],CLUMP,xx,yy,ww-1,ht-1);
      stamp(c,a[3],CLUMP,xx+1,yy+1,ww-4,ht-5);
      stamp(c,a[4],CLUMP,xx+2,yy+1,Math.round(ww*.57),Math.round(ht*.44));
      box(c,a[5],xx+4,yy+2,Math.max(1,ww>>3));
      box(c,a[2],xx+ww-6,yy+(ht>>1),3,2);
      box(c,a[4],xx+1,yy+(ht>>1),2);
      if (kind === 1 && (season === 0 || season === 3) && r()<.28) blossom(c,xx+4,yy+ht-5,m);
    }
  }
}

function shoreTile(m, season, left) {
  const tile = canvas(SIZE, TALL), c = tile.getContext('2d');
  const r = random(left ? 21016 : 73007), dx = q => left ? SIZE-1-q : q;
  const shore = new Int16Array(TALL), curls = new Float32Array(SIZE * 4);
  const phase = left ? 1.4 : 4.7;
  for (let q = 0; q < SIZE; q++) {
    curls[q*4] = Math.sin(q*.44); curls[q*4+1] = Math.sin(q*.18);
    curls[q*4+2] = Math.cos(q*.085); curls[q*4+3] = Math.sin(q*.053);
  }
  for (let y = 0; y < TALL; y++) {
    const u = y * tau / TALL;
    shore[y] = Math.round(23+7*Math.sin(3*u+phase)+4*Math.cos(8*u+phase)+2*Math.sin(24*u+phase));
    const cy = Math.cos(9*u+phase), sy = Math.sin(17*u), light = Math.sin(6*u+phase);
    const field = Math.sin(5*u+phase), curl = Math.cos(17*u+phase);
    let last = '', start = 0;
    for (let q = 0; q <= SIZE; q++) {
      const d = q - shore[y], k = q*4;
      let color;
      if (q === SIZE) color = '';
      else if (d < 0) {
        const v = curls[k]*cy + curls[k+1]*sy + curls[k+2]*light;
        color = m.water[q < (left ? 9 : 11) ? (v > .8 ? 2 : 1) : d >= -1 ? 4 : d >= -4 ? (v>.5 ? 4 : 3) : v > 1.21 ? 3 : v > -.27 ? 2 : 1];
      } else if (d < 2) color = m.bank[0];
      else if (d < 5) color = m.bank[d >= 4 ? 3 : 2];
      else if (d < 7) color = m.bank[4];
      else {
        const v = curls[k+1]*.27*curl + curls[k+2]*field + curls[k+3]*light;
        color = m.bank[v > .99 ? 7 : v > -.4 ? 6 : v > -1.32 ? 5 : 4];
      }
      if (color !== last) {
        if (q) box(c,last,left?SIZE-q:start,y,q-start);
        start = q; last = color;
      }
    }
  }

  // Tiny decorations can straddle the join. Tall sprites are sorted and
  // painted across neighboring periods too, so no foliage gets chopped in half.
  const boundary = (y) => shore[mod(y,TALL)];
  function wrap(y, draw) {
    draw(y);
    if (y < 42) draw(y+TALL);
    if (y >= TALL-42) draw(y-TALL);
  }
  const glints = [];
  for (let i=0; i<680; i++) {
    const y = range(r,0,TALL-1), edge = boundary(y);
    const q = range(r,0,edge-5), x = dx(q), w = range(r,2,8);
    const a = left ? x-w+1 : x;
    if (q+w >= edge-3) continue;
    const light = r();
    box(c,m.water[light < .36 ? 1 : light < .89 ? 3 : 4],a,y,w);
    if (light >= .89) {
      wrap(y, yy => {
        box(c,m.water[3],a-2,yy-1,w+3);
        box(c,m.water[5],a+(w>>2),yy,w>>1);
        if (w>5) box(c,m.water[4],a-3,yy,2);
      });
    }
    if (light > .92 && q > RAIL+1) glints.push([x,y,r()*8,r()]);
  }
  for (let i=0; i<1250; i++) {
    const y = range(r,0,TALL-1), edge = boundary(y), q = i<400 ? range(r,edge+4,edge+48) : range(r,edge+7,SIZE-1);
    const x = dx(q), w = range(r,2,9), h = range(r,2,6);
    const light = r(), seed = range(r,1,400000), flower=r()<.25 && season!==2;
    wrap(y, yy => {
      stamp(c,m.bank[light < .72 ? 5 : 7],PATCH,x-(w>>1),yy-1,w,h);
      if (light > .86) tuft(c,x,yy,m,random(seed),flower);
      if (season === 1 && light < .22) box(c,m.leaf[3],x,yy,2);
      if (season === 2 && light < .22) box(c,m.flora[0],x,yy,3);
    });
  }
  for (let j=0; j<38; j++) {
    const y = range(r,0,TALL-1), q = boundary(y)+range(r,4,j<24?50:140), x = dx(q);
    const w=range(r,5,14), h=range(r,4,10);
    wrap(y,yy => stone(c,x,yy,w,h,m,false));
  }
  for (let j=0; j<35; j++) {
    const y = range(r,0,TALL-1), q = boundary(y)-range(r,0,4);
    const w = range(r,5,13), h = range(r,4,9), aquatic = r();
    wrap(y, yy => {
      if (aquatic<.49 || season===2) stone(c,dx(q),yy,w,h,m,true);
      else reed(c,dx(q),yy,m);
    });
    if (aquatic>.6 && q>18) {
      for (let k=0; k<2; k++) {
        const x = dx(q-range(r,5,9)), off=range(r,1,7)+k*5, seed=range(r,1,400000), bloom=r()<.45;
        wrap(y+off, yy => {
          if (season===2) ice(c,x-4,yy,m,random(seed));
          else lily(c,x-4,yy,m,random(seed),bloom);
        });
      }
    }
  }
  // Deliberate pockets of open meadow between the stands of trees.
  const trees = [];
  for (let y=0;y<TALL;y+=49) {
    const yy = mod(y+range(r,-12,12),TALL), q=boundary(yy)+range(r,7,18);
    const n = r()<.66 ? 2 : 1;
    for (let j=0;j<n;j++) {
      trees.push([dx(q+j*range(r,13,24)),mod(yy+j*range(r,4,14),TALL),range(r,22,34),range(r,25,37),range(r,0,2),range(r,1,400000)]);
    }
  }
  for (let q=55;q<SIZE+20;q+=24) {
    for (let y=0;y<TALL;y+=32) {
      const yy=mod(y+range(r,-12,13),TALL);
      const meadow = Math.sin(yy*tau/TALL*5+phase+q*.09) + Math.cos(yy*tau/TALL*3+q*.04);
      if (r() < (q > 148 ? .1 : meadow > .38 ? .73 : .25)) continue;
      trees.push([dx(q+range(r,-10,10)),yy,range(r,23,42),range(r,27,42),r()<.4?2:range(r,0,1),range(r,1,400000)]);
    }
  }
  trees.sort((a,b) => a[1]-b[1]);
  for (const shift of [-TALL,0,TALL]) {
    for (const [x,y,w,h,kind,seed] of trees) {
      if (y+shift > -12 && y+shift < TALL+46) tree(c,x,y+shift,w,h,m,kind,random(seed),season);
    }
  }
  return {tile,glints};
}

function bridge(w, m, season) {
  const key = `${w}/${season}`;
  if (bridges.has(key)) {
    const saved=bridges.get(key);
    bridges.delete(key); bridges.set(key,saved);
    return saved;
  }
  const tile=canvas(w,DECK), c=tile.getContext('2d'), r=random(32052), a=m.wood;
  // Each board gets its own end joints, broad growth rings and two hand-forged nails.
  for (let y=0; y<DECK;) {
    const target = range(r,10,17);
    const h = DECK-y-target<8 ? DECK-y : target;
    box(c,a[1],0,y,w,h);
    for (let x=0;x<w;) {
      let n=range(r,32,89);
      if (x===0 && w>70) n=range(r,26,74);
      if (w-x-n<8) n=w-x;
      const hue=range(r,3,5);
      box(c,a[hue],x,y+1,n-1,h-2);
      box(c,a[hue+2],x,y+1,n-1,1);
      box(c,a[hue-1],x+1,y+h-2,n-2);
      box(c,a[2],x+n-1,y+1,1,h-2);
      for (let k=0;k<Math.ceil(n/3);k++) {
        const p=range(r,1,n-1), q=range(r,3,Math.max(3,h-3)), l=Math.min(range(r,3,23),n-p-1);
        box(c,a[hue+(r()<.69?1:-1)],x+p,y+q,l);
        if (l>12) box(c,a[hue],x+p-1,y+q-1,Math.floor(l*.68));
      }
      if (n>24 && h>8 && r()<.56) {
        const xx=x+range(r,10,n-12), yy=y+range(r,4,h-4);
        box(c,a[hue+1],xx-7,yy-2,12);
        box(c,a[hue-1],xx-4,yy-1,7);
        box(c,a[hue-2],xx-1,yy,3);
        box(c,a[hue-1],xx-2,yy+1,5);
        box(c,a[hue+1],xx-5,yy+2,12);
      }
      for (const z of [x+2,x+n-4]) if (z>=x && z<x+n-1 && h>=7) {
        box(c,a[1],z,y+3,1,2);
        box(c,a[2],z,y+h-4);
        box(c,a[7],z,y+3);
      }
      x+=n;
    }
    y+=h;
  }
  // Soft wooden edge rebate; all of the raised structure is outside this deck.
  box(c,a[2],0,0,1,DECK);
  box(c,a[6],1,0,1,DECK);
  box(c,a[2],w-1,0,1,DECK);
  bridges.set(key,tile);
  if (bridges.size > 8) bridges.delete(bridges.keys().next().value);
  return tile;
}
function railTile(m, left, season) {
  const tile=canvas(RAIL,TALL), c=tile.getContext('2d'), a=m.wood;
  // Squared stringer, sunny bevel, dark side. Posts show end grain and lashings.
  const x = left ? 1 : 0;
  box(c,P,x,0,7,TALL);
  box(c,a[1],x+1,0,5,TALL);
  box(c,a[4],x+1,0,4,TALL);
  box(c,a[7],x+1,0,1,TALL);
  const r=random(left?1281:3282);
  for (let y=6;y<TALL;y+=range(r,8,18)) box(c,a[5],x+3,y,1,range(r,3,8));
  for (let y=12;y<TALL-15;y+=48) {
    box(c,P,0,y,8,14);
    box(c,a[3],1,y+1,6,12);
    box(c,a[6],1,y+1,4,10);
    box(c,season===2 ? m.flora[0]:a[8],1,y+1,5,1);
    box(c,a[7],1,y+2,1,3);
    box(c,a[5],3,y+3,2);
    box(c,a[2],1,y+6,6,1);
    box(c,a[8],1,y+7,6,1);
    box(c,a[5],1,y+8,6,1);
    box(c,a[9],1,y+9,4,1);
    box(c,a[2],3,y+11,1,2);
  }
  return tile;
}
function seasonArt(season) {
  if (!worlds[season]) {
    const m=colors[season];
    worlds[season] = {
      left: shoreTile(m,season,true), right: shoreTile(m,season,false),
      railL: railTile(m,true,season), railR: railTile(m,false,season),
    };
  }
  return worlds[season];
}
function repeat(c, tile, x, width, height, scroll, from=0, across=tile.width) {
  const period=tile.height*PIX, start=mod(scroll,period)-period;
  for (let y=start;y<height;y+=period) c.drawImage(tile,from,0,across,tile.height,x,y,width,period);
}
function waterLight(c, side, x, edge, width, h, scroll, t, m) {
  const span=TALL*PIX, phase=mod(scroll,span)-span;
  for (const [gx,gy,tick,rate] of side.glints) {
    if ((gx*PIX+x < 2) || (gx*PIX+x > width-2) || Math.abs(gx*PIX+x-edge)<RAIL*PIX+2) continue;
    const blink=mod(t*(.45+rate*.22)+tick,1);
    if (blink>.26) continue;
    for (let y=gy*PIX+phase;y<h;y+=span) {
      if (y < -4) continue;
      const sx=x+gx*PIX;
      box(c,m.water[blink<.14?6:5],sx-2,y,6,2);
      if (blink<.088) box(c,m.water[6],sx,y-2,2,6);
    }
  }
}

/** Draw a scrolling local view; caller owns the orientation transform. */
export function drawWorld(ctx,width,height,road,lanes,scroll,t,biome) {
  if (width<=0 || height<=0 || road<=0) return;
  const season = mod(biome|0,colors.length), m=colors[season], art=seasonArt(season);
  const l=(width-road)/2, r=l+road, side=SIZE*PIX, offset=Math.round(scroll);
  ctx.save();
  ctx.beginPath(); ctx.rect(0,0,width,height); ctx.clip();
  ctx.imageSmoothingEnabled=false;
  // An opaque undercoat prevents hairline transparency at fractional/rotated joins.
  ctx.fillStyle=m.water[2]; ctx.fillRect(0,0,width,height);
  // The deep forest band continues if an extra-wide rotation overscan is needed.
  for (let i=0;i<l-side;i+=96*PIX) {
    repeat(ctx,art.left.tile,l-side-(i+96*PIX),96*PIX,height,offset+i/2,0,96);
    repeat(ctx,art.right.tile,r+side+i,96*PIX,height,offset-i/2,SIZE-96,96);
  }
  repeat(ctx,art.left.tile,l-side,side,height,offset);
  repeat(ctx,art.right.tile,r,side,height,offset);
  waterLight(ctx,art.left,l-side,l,width,height,offset,t,m);
  waterLight(ctx,art.right,r,r,width,height,offset,t,m);
  repeat(ctx,bridge(Math.max(1,Math.ceil(road/PIX)),m,season),l,road,height,offset);
  repeat(ctx,art.railL,l-RAIL*PIX,RAIL*PIX,height,offset);
  repeat(ctx,art.railR,r,RAIL*PIX,height,offset);

  // Broken, faded markings stay off the edges and disappear in single-lane mode.
  ctx.fillStyle=m.wood[9];
  ctx.globalAlpha*=.47;
  for (let j=1;j<lanes;j++) {
    const x=Math.round(l+road*j/lanes)-1;
    for (let y=mod(offset+21,86)-86;y<height;y+=86) {
      ctx.fillRect(x,y,2,9);
      ctx.fillRect(x,y+11,2,5);
      ctx.fillRect(x,y+16,1,2);
    }
  }
  ctx.restore();
}
