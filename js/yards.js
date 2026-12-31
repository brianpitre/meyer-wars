const Yards = (() => {
  const LAYER = { brick: 0, shingle: 1, bark: 2, wood: 3, lawn: 4, turf: 5, stucco: 6, metal: 7, concrete: 8, asphalt: 9, clay: 10, plain: 11, straw: 12, litter: 13, siding: 14, gray: 15 }, LAYERS = 16, MEAN = [];
  const SPAN = { brick: [2.4, 1.8], shingle: [2.4, 1.68], siding: [2.4, 1.2] };
  const surfaces = () => Paintbox.stack(LAYERS, MEAN, ({ put, marks, at, ridge, A, B, C, D, S }) => {
    const pickOf = (list, h) => list[Math.floor(h * list.length)], mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
    const REDS = ['#83483B', '#8D5142', '#774237', '#965D4C', '#7F473C', '#894D41', '#6E3E34', '#905846'].map(hexRGB), MUD = ['#A09483', '#918677', '#AFA28E', '#988B7B', '#877E74'].map(hexRGB), MORTAR = hexRGB('#C4B196');
    put(LAYER.brick, (x, y) => {
      const wob = (at(C, x, y) - .5) * 2.6, ch = S / 24, bw = S / 12, row = Math.floor(y / ch), X = x + (row & 1 ? bw / 2 : 0), col = Math.floor(X / bw) % 12, fx = X % bw, fy = y - row * ch, e = Math.min(fx, bw - fx, fy, ch - fy) + wob * .5, h = hash2(col + 7, row + 31), h2 = hash2(col + 71, row + 5), h3 = hash2(col + 19, row + 83);
      const muddy = h + (at(D, col * 43 + 21, row * 21 + 10) - .5) * 1.1 > .61, n = at(A, x * 2, y * 2 + 40), f = at(C, x * 2 + 9, y * 2), s = at(B, x * 3 + 30, y * 3 + 11) * .7 + at(C, x + 60, y + 90) * .3, cover = muddy ? smooth(.34, .50, s) * .92 : h3 < .30 ? smooth(.52, .62, s) * .80 : smooth(.68, .80, s) * .30, on = smooth(.7, 1.9, e);
      let c = mix(pickOf(REDS, h2).map(q => q * (h3 > .86 ? .72 : 1)), pickOf(MUD, h2), cover); const dark = smooth(.54, .68, at(B, x * 5 + 77, y * 4 + 13) * .55 + at(C, x * 2 + 77, y * 2) * .45) * cover * .46, white = smooth(.54, .66, at(B, x * 6 + 201, y * 4 + 55) * .5 + at(C, x * 2 + 201, y * 2 + 55) * .5) * cover * .66; c = mix(c, [226, 217, 200], white); const v = (1 + (n - .5) * .26 + (f - .5) * .22) * (1 - dark), m = MORTAR.map(q => q * (.92 + (f - .5) * .26)); c = mix(m, c.map(q => q * v), on);
      return [...c, lerp(.22, .70 + (h2 - .5) * .22 + (n - .5) * .18 - dark * .1, on)];
    });
    const SHING = ['#7B7063', '#7F7467', '#776C5F', '#82776A', '#796E61'].map(hexRGB), rows = Array.from({ length: 12 }, (_, row) => { const cut = Array.from({ length: 9 }, (_, i) => .55 + hash2(i + row * 13, row + 3)), sum = cut.reduce((a, b) => a + b), shift = hash2(row, 99) * S; return Array.from({ length: S }, (_, x) => { let q = ((x + shift) % S) / S * sum, k = 0; while (k < 8 && q > cut[k]) q -= cut[k++]; return { up: hash2(k * 5 + 2, row + 19) < .5, edge: Math.min(q, cut[k] - q) / sum * S, c: pickOf(SHING, hash2(k * 7 + 1, row + 57)) }; }); });
    put(LAYER.shingle, (x, y) => {
      const rh = S / 12, row = Math.floor(y / rh), t = (y - row * rh) / rh, a = rows[row][x], over = rows[(row + 1) % 12][x], f = at(C, x * 2, y * 2), g = hash2(x + 3, y + 7), n = at(D, x, y * 2), v = 1 + (f - .5) * .18 + (g - .5) * .26 + (n - .5) * .14 + (a.up ? .02 : -.02), dash = over.up ? smooth(.77, .83, t) * .58 : smooth(.92, .97, t) * .50, w = v * (1 - dash) * (1 - smooth(1.5, .2, a.edge) * .34 * (1 - dash));
      return [a.c[0] * w, a.c[1] * w, a.c[2] * w, clamp(.80 - t * .52 + (a.up ? .10 : 0) - dash * .3 + (g - .5) * .12)];
    });
    put(LAYER.bark, (x, y) => {
      const w = (at(A, x, y) - .5) * 46, k = smooth(.76, 1, y / S), long = (x, y) => lerp(ridge(at(B, x, y)), ridge(at(B, x, y + (S >> 1))), k), a = long(x * 3 + w, y >> 1), b = long(x * 5 + 60 + w, (y >> 1) + 90), f = at(C, x * 2, y), n = at(D, x, y);
      const groove = smooth(.72, .98, a) * .8 + smooth(.8, .99, b) * .45, v = 150 + (n - .5) * 52 + (f - .5) * 48 - groove * 56;
      return [v * 1.04, v * .98, v * .90, .8 - groove * .75 + (f - .5) * .25];
    });
    put(LAYER.gray, (x, y) => {
      const n = at(A, x * 2, y), f = at(C, x * 2, y), g = at(C, x + 40, y * 2 + 9), d = at(D, x, y), crack = smooth(.86, .99, ridge(at(B, x * 3 + (n - .5) * 60, y))) * smooth(.38, .60, g), pale = smooth(.54, .66, at(B, x * 2 + 90, y * 2 + 30) * .7 + g * .3), v = 142 + (n - .5) * 58 + (f - .5) * 46 - crack * 58;
      return [lerp(v * 1.03, 196 + (f - .5) * 40, pale * .62), lerp(v * .975, 192 + (f - .5) * 40, pale * .62), lerp(v * .93, 182 + (f - .5) * 40, pale * .62), clamp(.60 + (n - .5) * .5 + (f - .5) * .5 - crack * .5 + (d - .5) * .1)];
    });
    put(LAYER.stucco, (x, y) => { const n = at(D, x, y), f = at(C, x * 2, y * 2), g = hash2(x, y), run = at(B, x * 3, y >> 2), v = 184 + (n - .5) * 18 + (f - .5) * 10 + (g - .5) * 9 + (run - .5) * 14; return [v, v, v, .5 + (f - .5) * .14 + (g - .5) * .07]; });
    put(LAYER.metal, (x, y) => { const n = at(D, x, y), scratch = smooth(.975, 1, ridge(at(B, x, y * 7))) * smooth(.5, .7, at(D, x + 70, y + 9)), v = 186 + (n - .5) * 30 + scratch * 26; return [v, v, v, .5 + scratch * .1]; });
    put(LAYER.plain, (x, y) => { const f = at(C, x, y), n = at(D, x, y), v = 186 + (f - .5) * 10 + (n - .5) * 14; return [v, v, v, .5]; });
    put(LAYER.concrete, (x, y) => {
      const n = at(A, x, y), big = at(D, x, y), f = at(C, x * 2, y * 2), g = hash2(x >> 1, y >> 1), g2 = hash2(x, y), stone = g > .90 ? 1 : 0, pit = g < .012 ? 1 : 0, stain = smooth(.55, .78, big), v = 176 + (n - .5) * 42 + (f - .5) * 26 + (g2 - .5) * 14 + stone * 7 - pit * 12 - stain * 17;
      return [v * 1.01, v * .985, v * (.935 - stain * .02), .58 + (f - .5) * .3 + stone * .04 - pit * .05];
    });
    put(LAYER.asphalt, (x, y) => {
      const G = 4, k = S / G, gx = Math.floor(x / G), gy = Math.floor(y / G); let best = 9, id = 0;
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const a = (gx + i + k) % k, b = (gy + j + k) % k, d = Math.hypot((gx + i + .15 + .7 * hash2(a, b)) * G - x - .5, (gy + j + .15 + .7 * hash2(a + 517, b)) * G - y - .5) / (.62 + .62 * hash2(a, b + 911)); if (d < best) { best = d; id = a * 1000 + b; } }
      const on = smooth(3.1, 1.5, best), t = hash2(id, 3), warm = hash2(id, 8), n = at(D, x, y), m = at(A, x, y), v = lerp(98, 122 + t * 58, on) + (n - .5) * 18 + (m - .5) * 20;
      return [v * (1 + (warm - .5) * .08), v * .985, v * (.965 - (warm - .5) * .07), lerp(.30, .55 + t * .2, on)];
    });
    put(LAYER.clay, (x, y) => { const n = at(A, x, y), f = at(C, x, y), d = at(D, x + 60, y), peb = smooth(.70, .76, at(C, x + 111, y + 57)), crack = smooth(.955, .995, ridge(at(B, x, y + 20))) * smooth(.45, .65, d), v = 1 + (n - .5) * .55 + (f - .5) * .24 + peb * .24 - crack * .42; return [172 * v, 98 * v + peb * 14, 66 * v + peb * 16, .45 + (n - .5) * .5 + peb * .4 - crack * .4]; });
    put(LAYER.siding, (x, y) => { const h = S / 8, row = Math.floor(y / h), t = (y - row * h) / h, n = at(B, x >> 1, y * 3), f = at(C, x, y), v = (196 + (n - .5) * 18 + (f - .5) * 10) * (1 - smooth(.90, 1, t) * .55 + smooth(.12, 0, t) * .05); return [v, v, v * .985, clamp(.78 - t * .5 - smooth(.9, 1, t) * .2)]; });
    const blades = (x, wrap, r, n, colors, [short, long], [thin, thick], lean = 1.45, dark = .30) => { for (let i = 0; i < n; i++) { const a = r() < .8 ? r.in(-lean, lean) : r() * TAU, l = r.in(short, long), c = r.pick(colors), w = r.in(thin, thick), bend = r.in(-5, 5); wrap(r() * S, r() * S, long + 4, y => { y.rotate(a); y.lineCap = 'round'; y.strokeStyle = `rgba(34,24,10,${dark})`; y.lineWidth = w + .8; y.beginPath(); y.moveTo(1.4, 1.4); y.quadraticCurveTo(bend + 1.4, -l * .5, 1.4, -l + 1.4); y.stroke(); y.strokeStyle = c; y.lineWidth = w; y.beginPath(); y.moveTo(0, 0); y.quadraticCurveTo(bend, -l * .5, 0, -l); y.stroke(); }); } };
    const patches = (x, wrap, r, n, colors, lo, hi) => { for (let i = 0; i < n; i++) { const s = r.in(lo, hi), c = r.pick(colors), a = r() * 3; wrap(r() * S, r() * S, hi + 4, y => { const g = y.createRadialGradient(0, 0, 0, 0, 0, s); g.addColorStop(0, `rgba(${c},.34)`); g.addColorStop(1, `rgba(${c},0)`); y.rotate(a); y.scale(1, .65); y.fillStyle = g; y.fillRect(-s, -s, s * 2, s * 2); }); } };
    marks(LAYER.lawn, '#8F7850', (x, wrap) => { const r = seeded(4); patches(x, wrap, r, 300, ['88,68,44', '170,142,100', '104,82,52', '122,116,66', '150,124,84', '96,74,50'], 9, 58); blades(x, wrap, r, 15000, ['#B39A6E', '#C0A87C', '#A48A5D', '#917A4F', '#CBB68B', '#857047', '#B59F72', '#A98F61', '#8C864F', '#9C8156'], [4, 11], [.6, 1.35], Math.PI, .20); });
    marks(LAYER.turf, '#5C7A34', (x, wrap) => { const r = seeded(6); patches(x, wrap, r, 260, ['60,88,34', '108,138,62', '74,102,42', '122,140,66', '88,116,50'], 9, 56); blades(x, wrap, r, 15000, ['#6F9440', '#82A64E', '#5E8336', '#94B45E', '#507430', '#789C46', '#8FAA58', '#688C3C'], [5, 13], [.6, 1.4], Math.PI, .20); }, .95);
    marks(LAYER.straw, '#5E3A20', (x, wrap) => { const r = seeded(9); blades(x, wrap, r, 4200, ['#A5673A', '#BC7F4C', '#8C5229', '#C99663', '#774320', '#B07344', '#965A30', '#D3A677'], [34, 92], [1.0, 2.1], Math.PI, .42); });
    marks(LAYER.litter, '#4A3721', (x, wrap) => {
      const r = seeded(15), dry = ['#8A6A44', '#9C7C54', '#745534', '#AC8D62', '#66492C', '#84694A', '#B79A70', '#7A5B3A', '#5A4028'];
      patches(x, wrap, r, 150, ['30,20,10', '100,76,46'], 14, 40); blades(x, wrap, r, 700, ['#9A6236', '#B0774A', '#80502B'], [30, 74], [.9, 1.7], Math.PI, .3);
      for (let i = 0; i < 560; i++) { const a = r() * TAU, l = r.in(16, 40), w = l * r.in(.34, .6), c = r() < .04 ? '#71803A' : r.pick(dry), k = r.in(-.4, .4); wrap(r() * S, r() * S, 34, y => { y.rotate(a); Paintbox.fallen(y, l, w, c, k); }); }
      for (let i = 0; i < 30; i++) { const a = r() * TAU, l = r.in(24, 80), b = r.in(-12, 12); wrap(r() * S, r() * S, 60, y => { y.rotate(a); y.lineCap = 'round'; y.strokeStyle = 'rgba(20,13,6,.5)'; y.lineWidth = 4; y.beginPath(); y.moveTo(-l / 2, 3); y.quadraticCurveTo(0, b + 3, l / 2, 3); y.stroke(); y.strokeStyle = '#87704F'; y.lineWidth = 2.4; y.beginPath(); y.moveTo(-l / 2, 0); y.quadraticCurveTo(0, b, l / 2, 0); y.stroke(); }); }
    });
    marks(LAYER.wood, '#B49873', (x, wrap) => {
      const r = seeded(21);
      for (let i = 0; i < 760; i++) { const y = r() * S, l = r.in(60, 330), w = r.in(.6, 2.6), b = r.in(-5, 5), c = r() < .62 ? `rgba(84,58,32,${r.in(.12, .42)})` : `rgba(226,200,160,${r.in(.10, .3)})`; wrap(r() * S, y, 340, q => { q.strokeStyle = c; q.lineWidth = w; q.beginPath(); q.moveTo(-l / 2, 0); q.quadraticCurveTo(0, b, l / 2, 0); q.stroke(); }); }
      for (let i = 0; i < 6; i++) wrap(r() * S, r() * S, 60, q => { for (let k = 6; k > 0; k--) { q.strokeStyle = `rgba(74,48,24,${.50 - k * .06})`; q.lineWidth = 2; q.beginPath(); q.ellipse(0, 0, k * 5.6, k * 2.6, 0, 0, TAU); q.stroke(); } q.fillStyle = 'rgba(58,36,17,.7)'; q.beginPath(); q.ellipse(0, 0, 6, 3.4, 0, 0, TAU); q.fill(); });
    });
  });
  const LEAF = {
    pineA: [0, 0, 512, 512], pineB: [512, 0, 512, 512], leafA: [1024, 0, 512, 512], leafB: [1536, 0, 512, 512],
    box: [1024, 512, 512, 512], cypress: [1536, 512, 512, 512],
    red: [0, 1024, 512, 512], tan: [512, 1024, 512, 256], green: [512, 1280, 512, 256], strap: [1024, 1024, 512, 512], reed: [1536, 1024, 256, 1024], spray: [1792, 1024, 256, 512], bush: [1792, 1536, 256, 512],
    far: [0, 1536, 1024, 512], holly: [1024, 1536, 512, 256], pink: [1024, 1792, 512, 256],
  };
  function leaves(size) {
    const r = seeded(177), { tone, blade } = Paintbox.brushes(r);
    const fork = (x, l, w, deep, color, tip, wide = .55) => {
      x.strokeStyle = color; x.lineWidth = w; x.lineCap = 'round'; const b = r.in(-.16, .16) * l; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(b, -l * .5, 0, -l); x.stroke();
      if (deep <= 0) { x.save(); x.translate(0, -l); tip(x); x.restore(); return; }
      for (const s of [-1, 1]) { x.save(); x.translate(0, -l * r.in(.72, 1)); x.rotate(s * r.in(wide * .5, wide * 1.2)); fork(x, l * r.in(.60, .84), w * .66, deep - 1, color, tip, wide); x.restore(); }
      if (r() < .75) { x.save(); x.translate(0, -l); x.rotate(r.in(-.2, .2)); fork(x, l * r.in(.6, .85), w * .7, deep - 1, color, tip, wide); x.restore(); }
    };
    const clump = (x, w, h, n, fill, put) => { x.translate(0, -h / 2); for (let i = 0; i < n; i++) { const f = i / n, a = r() * TAU, d = Math.sqrt(r()) * (1 - f * .10) * fill, px = Math.cos(a) * d * w * .46, py = Math.sin(a) * d * h * .46; x.save(); x.translate(px, py); put(x, f, a, d); x.restore(); } };
    const needles = (x, n, l, spread, lo, hi, f) => { for (let i = 0; i < n; i++) { const a = r.in(-spread, spread), q = l * r.in(.72, 1.05), v = clamp(f * .65 + r() * .45), b = r.in(-.10, .10) * q; x.save(); x.rotate(a); x.strokeStyle = tone(lo, hi, v); x.lineWidth = r.in(1.5, 2.7); x.lineCap = 'round'; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(b, -q * .55, b * .4, -q); x.stroke(); x.restore(); } };
    const pine = (x, w, h, n, lo, hi) => {
      x.save(); x.translate(0, -h / 2); for (let i = 0; i < 7; i++) { const a = r() * TAU, l = w * r.in(.22, .36); x.strokeStyle = '#5B4531'; x.lineWidth = r.in(3, 6); x.lineCap = 'round'; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(Math.cos(a + .3) * l * .5, Math.sin(a + .3) * l * .5, Math.cos(a) * l, Math.sin(a) * l); x.stroke(); } x.restore();
      clump(x, w, h, n, .76, (y, f, a, d) => { y.rotate(a + Math.PI / 2 + r.in(-.7, .7)); needles(y, 24, w * .165, .95, lo, hi, f); });
    };
    const leafy = (x, w, h, n, lo, hi, [short, long], shape, twigs, fill = .92) => {
      x.save(); x.translate(0, -h / 2); for (let i = 0; i < twigs; i++) { const a = r() * TAU, l = w * r.in(.24, .44); x.strokeStyle = '#6B5744'; x.lineCap = 'round'; x.lineWidth = r.in(2, 5); x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(Math.cos(a + .4) * l * .5, Math.sin(a + .4) * l * .5, Math.cos(a) * l, Math.sin(a) * l); x.stroke(); } x.restore();
      clump(x, w, h, n, fill, (y, f, a) => { const l = r.in(short, long); y.rotate(a + Math.PI / 2 + r.in(-1.3, 1.3)); const v = clamp(f * .7 + r() * .35); blade(y, l, l * shape, tone(lo, hi, v), tone(shadeHex(lo, .08), shadeHex(hi, .14), v), { fold: .12, rib: l > 24 }); });
    };
    const tight = (x, w, h, n, lo, hi, [short, long], shape, shine, [dull, bright]) => clump(x, w, h, n, .99, (y, f) => {
      const l = r.in(short, long), v = clamp(f * .60 + r() * .46 - .06); y.rotate(r() * TAU); blade(y, l, l * shape, tone(lo, hi, v * .72), tone(lo, hi, v), { fold: .12, rib: l > 22 });
      if (r() < shine * (.35 + f)) { y.fillStyle = `rgba(206,212,196,${r.in(dull, bright)})`; y.beginPath(); y.ellipse(l * .09, -l * .52, l * .10, l * .28, .12, 0, TAU); y.fill(); }
    });
    const tuft = (x, w, h, n, colors, reach) => { for (let i = 0; i < n; i++) { const f = i / n, px = r.in(-.40, .40) * w, lean = r.in(-.55, .55), l = h * r.in(.35, reach) * (1 - Math.abs(px / w) * .5), wd = r.in(3.5, 7), ex = px + lean * l * .8; if (Math.abs(ex) > w * .48) continue; const c = r.pick(colors), g = x.createLinearGradient(0, 0, 0, -l); g.addColorStop(0, shadeHex(c, -.42)); g.addColorStop(.6, shadeHex(c, -.05 + f * .06)); g.addColorStop(1, shadeHex(c, .18)); x.fillStyle = g; x.beginPath(); x.moveTo(px - wd / 2, 0); x.quadraticCurveTo(px + lean * l * .18 - wd * .3, -l * .6, ex, -l); x.quadraticCurveTo(px + lean * l * .18 + wd * .5, -l * .55, px + wd / 2, 0); x.fill(); } };
    const draw = {
      pineA(x, w, h) { pine(x, w, h, 62, '#1D3A1B', '#5F8440'); },
      pineB(x, w, h) { pine(x, w, h, 46, '#26441F', '#77994B'); },
      leafA(x, w, h) { leafy(x, w, h, 330, '#23461A', '#6F9E42', [26, 46], .56, 9); },
      leafB(x, w, h) { leafy(x, w, h, 300, '#2C5220', '#82AE50', [16, 30], .55, 12, .96); },
      spray(x, w, h) { x.save(); for (const [a, l] of [[-.62, .74], [-.30, .88], [0, .94], [.30, .88], [.62, .74]]) { x.save(); x.rotate(a); x.strokeStyle = '#6B5744'; x.lineWidth = 3.4; x.lineCap = 'round'; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(r.in(-12, 12), -h * l * .5, 0, -h * l); x.stroke(); const n = 34; for (let i = 0; i < n; i++) { const t = lerp(.10, 1, i / (n - 1)), v = r(); x.save(); x.translate(r.in(-26, 26) * (1.15 - t * .6), -h * l * t); x.rotate((i & 1 ? 1 : -1) * r.in(.35, 1.35)); const q = r.in(26, 44); blade(x, q, q * .56, tone('#23461A', '#5F8E3A', v), tone('#33591F', '#7BAA49', v), { fold: .12, rib: true }); x.restore(); } x.restore(); } x.restore(); },
      twig(x, w, h) {
        const shoot = (l, wide, deep) => {
          const bow = r.in(-.09, .09) * l, at = t => [bow * 4 * t * (1 - t), -l * t]; x.lineCap = 'round'; x.strokeStyle = r.pick(deep > 1 ? ['#80736A', '#8A7D72'] : ['#8C7F74', '#988A7D', '#7F7269']);
          for (let i = 0; i < 8; i++) { x.lineWidth = lerp(wide, wide * .42, i / 7); x.beginPath(); x.moveTo(...at(i / 8)); x.lineTo(...at((i + 1) / 8)); x.stroke(); }
          if (deep) { const n = deep > 1 ? 9 : 4; for (let i = 0; i < n; i++) { const t = lerp(.14, .92, (i + r()) / n); x.save(); x.translate(...at(t)); x.rotate((i & 1 ? 1 : -1) * r.in(.42, .82)); shoot(l * (1 - t * .5) * r.in(.27, .42), wide * .60, deep - 1); x.restore(); } }
          x.save(); x.translate(...at(1)); x.fillStyle = r() < .6 ? '#A98F7C' : '#8E7466'; x.beginPath(); x.ellipse(0, -2, 1.9, 4.2, r.in(-.4, .4), 0, TAU); x.fill(); x.restore();
        };
        for (const [a, l] of [[-.42, .76], [-.13, .92], [.14, .95], [.43, .74]]) { x.save(); x.rotate(a); shoot(h * l, 4.4, 2); x.restore(); }
      },
      box(x, w, h) { tight(x, w, h, 1500, '#161A10', '#666A4D', [9, 18], .62, .16, [.10, .34]); },
      cypress(x, w, h) { clump(x, w * .9, h * .8, 150, .92, (y, f) => { y.translate(0, 40); y.rotate(r.in(-.5, .5)); const v = clamp(f * .7 + r() * .35), l = r.in(56, 92); for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { y.save(); y.translate(0, -l * i / 9); y.rotate(s * .62); y.strokeStyle = tone('#24451C', '#86A646', v + i * .02); y.lineWidth = 5.2 * (1 - i / 13); y.lineCap = 'round'; y.beginPath(); y.moveTo(0, 0); y.lineTo(0, -l * .30 * (1 - i / 12)); y.stroke(); y.restore(); } }); },
      red(x, w, h) { x.save(); leafy(x, w, h, 470, '#4A1020', '#B2354E', [18, 34], .62, 8, .95); x.restore(); clump(x, w, h, 36, .80, y => { y.rotate(r() * TAU); y.strokeStyle = r() < .5 ? '#E0477F' : '#F277A2'; y.lineWidth = 2; for (let k = 0; k < 7; k++) { y.rotate(.9); y.beginPath(); y.moveTo(0, 0); y.quadraticCurveTo(3, -7, 0, -13); y.stroke(); } }); },
      tan(x, w, h) { tuft(x, w, h, 90, ['#8FA452', '#9DAF60', '#7F9447', '#AEBB74', '#76893F', '#B3AC70'], .92); },
      green(x, w, h) { tuft(x, w, h, 90, ['#6C9340', '#7FA54E', '#5B8234', '#92B360', '#749A46', '#8CA858'], .95); },
      strap(x, w, h) { for (let i = 0; i < 74; i++) { const f = i / 74, px = r.in(-.10, .10) * w, lean = r.in(-1, 1), l = h * r.in(.55, .95), wd = r.in(8, 13), ex = px + lean * w * .43, drop = Math.abs(lean) * l * .42, c = tone('#27451D', '#7C9C48', f * .6 + r() * .4), g = x.createLinearGradient(0, 0, 0, -l); g.addColorStop(0, shadeHex(c, -.45)); g.addColorStop(.6, c); g.addColorStop(1, shadeHex(c, .15)); x.fillStyle = g; x.beginPath(); x.moveTo(px - wd / 2, 0); x.quadraticCurveTo(px + lean * w * .14 - wd * .5, -l * .95, ex, -l + drop); x.quadraticCurveTo(px + lean * w * .16 + wd * .6, -l * .86, px + wd / 2, 0); x.fill(); } },
      reed(x, w, h) { for (let i = 0; i < 30; i++) { const px = r.in(-.26, .26) * w, lean = r.in(-.22, .22), l = h * r.in(.5, .97), wd = r.in(8, 14), c = r.pick(['#8FA04C', '#7C9444', '#A6AE62', '#6F8A3E', '#7B8443', '#A89A58']), ex = clamp(px + lean * w, -w * .46, w * .46), g = x.createLinearGradient(0, 0, 0, -l); g.addColorStop(0, shadeHex(c, -.4)); g.addColorStop(1, shadeHex(c, .1)); x.fillStyle = g; x.beginPath(); x.moveTo(px - wd / 2, 0); x.quadraticCurveTo(px - wd * .5, -l * .6, ex, -l); x.quadraticCurveTo(px + wd * .7, -l * .55, px + wd / 2, 0); x.fill(); }
        for (let i = 0; i < 5; i++) { const px = r.in(-.26, .26) * w, l = h * r.in(.72, .93), ex = px + r.in(-.1, .1) * w; x.strokeStyle = '#A08A57'; x.lineWidth = 5; x.beginPath(); x.moveTo(px, 0); x.quadraticCurveTo(px, -l * .5, ex, -l); x.stroke(); x.strokeStyle = '#5B3820'; x.lineWidth = 17; x.lineCap = 'round'; x.beginPath(); x.moveTo(ex, -l + 8); x.lineTo(ex, -l - 0 + 82); x.stroke(); } },
      bush(x, w, h) { for (let i = 0; i < 9; i++) { x.save(); x.rotate(r.in(-.26, .26)); fork(x, h * .23, 4.5, 2, '#75624C', y => { for (let k = 0; k < 5; k++) { y.save(); y.rotate(r.in(-1.5, 1.5)); const l = r.in(20, 38), v = r(); blade(y, l, l * .55, tone('#46601F', '#93AC4C', v), tone('#58742B', '#B2C76C', v)); y.restore(); } }, .34); x.restore(); } },
      holly(x, w, h) { x.scale(2, 1); tight(x, w / 2, h, 620, '#12160C', '#596242', [17, 31], .58, .42, [.25, .80]); },
      pink(x, w, h) { x.scale(2, 1); clump(x, w / 2, h, 330, .97, (y, f) => { if (r() < .30) { const l = r.in(16, 26); y.rotate(r() * TAU); blade(y, l, l * .5, tone('#33471F', '#6F8442', r()), tone('#435A28', '#8CA057', r())); return; } const s = r.in(8, 13), c = r.pick(['#C04A86', '#D9669C', '#E07FAE', '#B73F78', '#CF5A93']); for (let k = 0; k < 5; k++) { y.rotate(TAU / 5); y.fillStyle = shadeHex(c, -.18 + f * .28 + r.in(-.05, .05)); y.beginPath(); y.ellipse(0, -s * .72, s * .50, s * .74, 0, 0, TAU); y.fill(); } }); },
      far(x, w, h) {
        for (let i = 0; i < 80; i++) { const f = i / 80, px = lerp(-.47, .47, r()) * w, kind = r(), top = h * lerp(.95, .45, f) * r.in(.72, 1), wd = w * r.in(.035, .065); x.save(); x.translate(px, 0);
          if (kind < .42) { const lo = tone('#23381F', '#3C5530', f), hi = tone('#4C6B37', '#6E8C48', f); x.strokeStyle = '#5A4838'; x.lineWidth = 4; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -top * .92); x.stroke(); for (let k = 0; k < 90; k++) { const t = Math.sqrt(r()), y = -top * lerp(1, .30, t), q = wd * (.25 + t) * r.in(-1, 1); x.strokeStyle = tone(lo, hi, r()); x.lineWidth = r.in(2, 5); x.beginPath(); x.moveTo(q * .4, y); x.lineTo(q, y + r.in(-9, 5)); x.stroke(); } }
          else { for (let k = 0; k < 200; k++) { const a = r() * TAU, d = Math.sqrt(r()), y = -top * .62 + Math.sin(a) * d * top * .36, q = Math.cos(a) * d * wd * 1.5; x.fillStyle = tone(tone('#2A4A1E', '#3C6229', f), tone('#5F8A3B', '#7FA850', f), r()); x.beginPath(); x.ellipse(q, y, r.in(3, 7), r.in(2, 5), r() * 3, 0, TAU); x.fill(); } }
          x.restore(); }
      },
    };
    return Paintbox.cutOuts(size, LEAF, draw, '#7C7F4C');
  }
  const DAY = { sun: [-.495, .737, .459], span: 80, land: 164, fogAmt: .0011, sunCol: [5.1, 4.6, 3.75], skyCol: [.76, .92, 1.26], gndCol: [.94, .80, .62], fogCol: [.27, .90, 3.15], fogSun: [1.5, 1.45, 1.3], heaven: [.080, .37, 2.25], toe: [.002, .002, .003] };
  const NIGHT = { night: true, see: 22, sun: DAY.sun, span: DAY.span, land: DAY.land, fogAmt: .0034, sunCol: [.20, .29, .48], skyCol: [.033, .052, .098], gndCol: [.019, .023, .029], fogCol: [.014, .024, .050], fogSun: [.07, .10, .17], heaven: [.008, .017, .050], toe: [.001, .002, .004] };
  return { DAY, NIGHT, LAYER, MEAN, SPAN, LEAF: Paintbox.spots(LEAF), surfaces, leaves };
})();
